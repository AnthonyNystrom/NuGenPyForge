import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import {
	writeFileSync,
	unlinkSync,
	mkdtempSync,
	rmdirSync,
	mkdirSync,
	readdirSync,
	statSync,
} from "fs";
import { join, dirname, resolve, sep } from "path";
import { tmpdir } from "os";
import { v4 as uuidv4 } from "uuid";
import { registerProcess, removeProcess, killProcess } from "@/lib/processManager";
import { getSafeEnv } from "@/lib/safeEnv";
import { checkRateLimit } from "@/lib/rateLimit";

function sseEvent(event: string, data: object): string {
	return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

function cleanupTempDir(dir: string): void {
	try {
		const items = readdirSync(dir);
		for (const item of items) {
			const fullPath = join(dir, item);
			const stat = statSync(fullPath);
			if (stat.isDirectory()) {
				cleanupTempDir(fullPath);
			} else {
				unlinkSync(fullPath);
			}
		}
		rmdirSync(dir);
	} catch {
		// Ignore cleanup errors
	}
}

export async function POST(request: NextRequest) {
	if (!checkRateLimit("python-execute", 20, 60_000)) {
		return NextResponse.json(
			{ error: "Rate limit exceeded. Try again shortly." },
			{ status: 429 },
		);
	}

	let body: {
		code?: string;
		files?: Array<{ path: string; content: string; isBinary?: boolean }>;
		mainFile?: string;
		pythonPath?: string;
	};
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
	}

	const { code, files, mainFile, pythonPath } = body;

	// Support both legacy single-file and new multi-file execution
	const isMultiFile = files && Array.isArray(files);

	if (!isMultiFile && (!code || typeof code !== "string")) {
		return NextResponse.json(
			{ error: "Missing or invalid 'code' field" },
			{ status: 400 },
		);
	}

	if (!pythonPath || typeof pythonPath !== "string") {
		return NextResponse.json(
			{ error: "Missing or invalid 'pythonPath' field" },
			{ status: 400 },
		);
	}

	const processId = uuidv4();
	let tempDir: string;
	let scriptPath: string;

	try {
		tempDir = mkdtempSync(join(tmpdir(), "nugenpyforge-"));

		if (isMultiFile) {
			// Multi-file execution: create full directory structure
			for (const file of files!) {
				const filePath = join(tempDir, file.path);
				const resolved = resolve(filePath);
				const base = resolve(tempDir);
				// Require a path separator boundary so a sibling dir sharing the
				// prefix (e.g. "<base>-evil") can't pass the check.
				if (resolved !== base && !resolved.startsWith(base + sep)) {
					return NextResponse.json(
						{ error: "Invalid file path" },
						{ status: 400 },
					);
				}
				const fileDir = dirname(filePath);

				// Create directories if needed
				if (fileDir !== tempDir) {
					mkdirSync(fileDir, { recursive: true });
				}

				// Write file content (binary or text)
				if (file.isBinary && file.content.includes(";base64,")) {
					// Extract base64 data from data URL and write as binary
					const base64Data = file.content.split(";base64,")[1];
					writeFileSync(filePath, Buffer.from(base64Data, "base64"));
				} else {
					writeFileSync(filePath, file.content, "utf-8");
				}
			}

			// Main file is the entry point
			scriptPath = join(tempDir, mainFile || "main.py");
		} else {
			// Legacy single-file execution
			scriptPath = join(tempDir, "script.py");
			writeFileSync(scriptPath, code!, "utf-8");
		}
	} catch (err) {
		return NextResponse.json(
			{ error: `Failed to write temp files: ${err}` },
			{ status: 500 },
		);
	}

	// Cap total streamed output so a runaway print loop can't flood the client
	// with gigabytes before the 5-minute process timeout fires.
	const MAX_OUTPUT_BYTES = 10 * 1024 * 1024; // 10 MB

	const stream = new ReadableStream({
		start(controller) {
			const encoder = new TextEncoder();

			const proc = spawn(pythonPath, [scriptPath], {
				cwd: tempDir,
				env: getSafeEnv({ PYTHONUNBUFFERED: "1" }),
			});

			registerProcess(processId, proc);
			controller.enqueue(
				encoder.encode(sseEvent("started", { processId })),
			);

			let outputBytes = 0;
			let capped = false;

			const forwardOutput = (streamName: "stdout" | "stderr", data: Buffer) => {
				if (capped) return;
				outputBytes += data.length;
				if (outputBytes > MAX_OUTPUT_BYTES) {
					capped = true;
					try {
						controller.enqueue(
							encoder.encode(
								sseEvent("output", {
									stream: "system",
									text: `\n[NGPF] Output limit reached (${MAX_OUTPUT_BYTES / (1024 * 1024)} MB) — process terminated.\n`,
								}),
							),
						);
					} catch {
						// Stream already closed
					}
					// Kill the child; its `close` handler emits the exit event and cleans up.
					killProcess(processId);
					return;
				}
				try {
					controller.enqueue(
						encoder.encode(
							sseEvent("output", { stream: streamName, text: data.toString() }),
						),
					);
				} catch {
					// Stream already closed
				}
			};

			proc.stdout.on("data", (data: Buffer) => forwardOutput("stdout", data));
			proc.stderr.on("data", (data: Buffer) => forwardOutput("stderr", data));

			proc.on("close", (exitCode: number | null) => {
				try {
					controller.enqueue(
						encoder.encode(
							sseEvent("exit", { code: exitCode ?? 1 }),
						),
					);
					controller.close();
				} catch {
					// Stream already closed
				}

				removeProcess(processId);

				// Clean up temp directory recursively
				cleanupTempDir(tempDir);
			});

			proc.on("error", (err: Error) => {
				try {
					controller.enqueue(
						encoder.encode(
							sseEvent("error", { message: err.message }),
						),
					);
					controller.close();
				} catch {
					// Stream already closed
				}

				removeProcess(processId);

				// Clean up temp directory recursively
				cleanupTempDir(tempDir);
			});
		},
		// Client disconnected (tab closed, reload, fetch aborted): kill the
		// spawned process and clean up so it doesn't run to completion orphaned.
		cancel() {
			killProcess(processId);
			cleanupTempDir(tempDir);
		},
	});

	return new Response(stream, {
		headers: {
			"Content-Type": "text/event-stream",
			"Cache-Control": "no-cache",
			Connection: "keep-alive",
			"X-Process-Id": processId,
		},
	});
}
