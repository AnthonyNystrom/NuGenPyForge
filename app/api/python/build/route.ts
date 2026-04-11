import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import {
	writeFileSync,
	mkdtempSync,
	mkdirSync,
	rmSync,
	existsSync,
	statSync,
} from "fs";
import { join, dirname, resolve, basename } from "path";
import { tmpdir } from "os";
import { v4 as uuidv4 } from "uuid";
import { registerProcess, removeProcess } from "@/lib/processManager";
import { getSafeEnv } from "@/lib/safeEnv";
import { checkRateLimit } from "@/lib/rateLimit";

interface BuildFile {
	path: string;
	content: string;
	isBinary?: boolean;
}

interface BuildRequest {
	files: BuildFile[];
	mainFile: string;
	pythonPath: string;
	appName: string;
	options?: {
		oneFile?: boolean;
		windowed?: boolean;
		iconBase64?: string; // data URL for app icon
		additionalImports?: string[];
	};
}

function sseEvent(event: string, data: object): string {
	return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

function safeFileName(name: string): string {
	return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 64) || "app";
}

export async function POST(request: NextRequest) {
	if (!checkRateLimit("python-build", 3, 60_000)) {
		return NextResponse.json(
			{ error: "Rate limit exceeded. Try again shortly." },
			{ status: 429 },
		);
	}

	let body: BuildRequest;
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
	}

	const { files, mainFile, pythonPath, appName, options } = body;

	if (!Array.isArray(files) || files.length === 0) {
		return NextResponse.json(
			{ error: "Missing or empty 'files' field" },
			{ status: 400 },
		);
	}
	if (!mainFile || typeof mainFile !== "string") {
		return NextResponse.json(
			{ error: "Missing 'mainFile' field" },
			{ status: 400 },
		);
	}
	if (!pythonPath || typeof pythonPath !== "string") {
		return NextResponse.json(
			{ error: "Missing 'pythonPath' field" },
			{ status: 400 },
		);
	}
	if (!appName || typeof appName !== "string") {
		return NextResponse.json(
			{ error: "Missing 'appName' field" },
			{ status: 400 },
		);
	}

	const processId = uuidv4();
	const cleanAppName = safeFileName(appName);

	// Create build workspace
	let workDir: string;
	try {
		workDir = mkdtempSync(join(tmpdir(), "nugenpyforge-build-"));
	} catch (err) {
		return NextResponse.json(
			{ error: `Failed to create build workspace: ${err}` },
			{ status: 500 },
		);
	}

	// Write all project files
	try {
		for (const file of files) {
			const filePath = join(workDir, file.path);
			const resolved = resolve(filePath);
			if (!resolved.startsWith(resolve(workDir))) {
				rmSync(workDir, { recursive: true, force: true });
				return NextResponse.json(
					{ error: "Invalid file path" },
					{ status: 400 },
				);
			}
			const fileDir = dirname(filePath);
			if (fileDir !== workDir && !existsSync(fileDir)) {
				mkdirSync(fileDir, { recursive: true });
			}
			if (file.isBinary && file.content.includes(";base64,")) {
				const base64Data = file.content.split(";base64,")[1];
				writeFileSync(filePath, Buffer.from(base64Data, "base64"));
			} else {
				writeFileSync(filePath, file.content, "utf-8");
			}
		}
	} catch (err) {
		rmSync(workDir, { recursive: true, force: true });
		return NextResponse.json(
			{ error: `Failed to write project files: ${err}` },
			{ status: 500 },
		);
	}

	// Write icon if provided
	let iconPath: string | null = null;
	if (options?.iconBase64 && options.iconBase64.includes(";base64,")) {
		try {
			const base64Data = options.iconBase64.split(";base64,")[1];
			const ext =
				process.platform === "darwin" ? "icns"
				: process.platform === "win32" ? "ico"
				: "png";
			iconPath = join(workDir, `${cleanAppName}.${ext}`);
			writeFileSync(iconPath, Buffer.from(base64Data, "base64"));
		} catch {
			iconPath = null;
		}
	}

	const scriptPath = join(workDir, mainFile);
	if (!existsSync(scriptPath)) {
		rmSync(workDir, { recursive: true, force: true });
		return NextResponse.json(
			{ error: `Main file not found: ${mainFile}` },
			{ status: 400 },
		);
	}

	// Build PyInstaller args
	const pyiArgs: string[] = [
		"-m",
		"PyInstaller",
		"--name",
		cleanAppName,
		"--noconfirm",
		"--clean",
		"--distpath",
		join(workDir, "dist"),
		"--workpath",
		join(workDir, "build"),
		"--specpath",
		workDir,
	];

	if (options?.oneFile) pyiArgs.push("--onefile");
	else pyiArgs.push("--onedir");

	if (options?.windowed) pyiArgs.push("--windowed");

	if (iconPath) {
		pyiArgs.push("--icon", iconPath);
	}

	if (Array.isArray(options?.additionalImports)) {
		// Valid Python module names: must start with letter/underscore,
		// followed by letters, digits, underscores, or dots (for submodules).
		const VALID_MODULE = /^[a-zA-Z_][a-zA-Z0-9_]*(\.[a-zA-Z_][a-zA-Z0-9_]*)*$/;
		for (const mod of options.additionalImports) {
			if (typeof mod === "string" && VALID_MODULE.test(mod)) {
				pyiArgs.push("--hidden-import", mod);
			}
		}
	}

	pyiArgs.push(scriptPath);

	const stream = new ReadableStream({
		start(controller) {
			const encoder = new TextEncoder();

			const proc = spawn(pythonPath, pyiArgs, {
				cwd: workDir,
				env: getSafeEnv({ PYTHONUNBUFFERED: "1" }),
			});

			registerProcess(processId, proc, 15 * 60 * 1000); // 15 min timeout for builds
			controller.enqueue(
				encoder.encode(sseEvent("started", { processId, workDir })),
			);

			proc.stdout.on("data", (data: Buffer) => {
				try {
					controller.enqueue(
						encoder.encode(
							sseEvent("output", { stream: "stdout", text: data.toString() }),
						),
					);
				} catch {
					/* stream closed */
				}
			});

			proc.stderr.on("data", (data: Buffer) => {
				try {
					controller.enqueue(
						encoder.encode(
							sseEvent("output", { stream: "stderr", text: data.toString() }),
						),
					);
				} catch {
					/* stream closed */
				}
			});

			proc.on("close", (exitCode: number | null) => {
				removeProcess(processId);

				let outputPath: string | null = null;
				let outputSize: number | null = null;
				if (exitCode === 0) {
					try {
						const distDir = join(workDir, "dist");
						if (options?.oneFile) {
							// Find the executable in dist/
							const exeName =
								process.platform === "win32"
									? `${cleanAppName}.exe`
									: cleanAppName;
							const candidate = join(distDir, exeName);
							if (existsSync(candidate)) {
								outputPath = candidate;
								outputSize = statSync(candidate).size;
							}
						} else {
							// One-dir build: dist/<name>/
							const dirCandidate = join(distDir, cleanAppName);
							if (existsSync(dirCandidate)) {
								outputPath = dirCandidate;
							}
						}
					} catch {
						/* ignore */
					}
				}

				try {
					controller.enqueue(
						encoder.encode(
							sseEvent("exit", {
								code: exitCode ?? 1,
								outputPath,
								outputSize,
								workDir,
							}),
						),
					);
					controller.close();
				} catch {
					/* stream already closed */
				}

				// On success, keep workDir so the user can find their built app.
				// On failure, clean up the workspace to prevent disk leaks.
				if (exitCode !== 0) {
					try {
						rmSync(workDir, { recursive: true, force: true });
					} catch {
						/* ignore cleanup errors */
					}
				}
			});

			proc.on("error", (err: Error) => {
				removeProcess(processId);
				try {
					controller.enqueue(
						encoder.encode(
							sseEvent("error", {
								message: err.message,
								hint: err.message.includes("ENOENT")
									? "Python not found at the configured path."
									: undefined,
							}),
						),
					);
					controller.close();
				} catch {
					/* stream already closed */
				}
				rmSync(workDir, { recursive: true, force: true });
			});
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
