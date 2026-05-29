import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import { tmpdir } from "os";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";
import { getSafeEnv } from "@/lib/safeEnv";
import { checkRateLimit } from "@/lib/rateLimit";
import { registerProcess, removeProcess, killProcess } from "@/lib/processManager";

function sseEvent(event: string, data: object): string {
	return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

export async function POST(request: NextRequest) {
	let body: {
		command: string;
		workingDirectory?: string;
	};

	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
	}

	if (!checkRateLimit("terminal-execute", 30, 60_000)) {
		return NextResponse.json(
			{ error: "Rate limit exceeded. Try again shortly." },
			{ status: 429 },
		);
	}

	const { command, workingDirectory } = body;

	if (!command || typeof command !== "string") {
		return NextResponse.json(
			{ error: "Missing or invalid 'command' field" },
			{ status: 400 },
		);
	}

	const processId = uuidv4();
	const cwd = workingDirectory || tmpdir();

	const stream = new ReadableStream({
		start(controller) {
			const encoder = new TextEncoder();

			// Determine shell based on platform — respect SHELL env on Unix
			const shell = process.platform === "win32"
				? "cmd.exe"
				: (process.env.SHELL || "/bin/bash");
			const shellArgs =
				process.platform === "win32" ? ["/c", command] : ["-c", command];

			const proc = spawn(shell, shellArgs, {
				cwd,
				env: getSafeEnv(),
				shell: false,
			});

			registerProcess(processId, proc);
			controller.enqueue(encoder.encode(sseEvent("started", { processId })));

			proc.stdout.on("data", (data: Buffer) => {
				const text = data.toString();
				try {
					controller.enqueue(
						encoder.encode(sseEvent("output", { stream: "stdout", text })),
					);
				} catch {
					// Stream already closed
				}
			});

			proc.stderr.on("data", (data: Buffer) => {
				const text = data.toString();
				try {
					controller.enqueue(
						encoder.encode(sseEvent("output", { stream: "stderr", text })),
					);
				} catch {
					// Stream already closed
				}
			});

			proc.on("close", (exitCode: number | null) => {
				removeProcess(processId);
				try {
					controller.enqueue(
						encoder.encode(sseEvent("exit", { code: exitCode ?? 1 })),
					);
					controller.close();
				} catch {
					// Stream already closed
				}
			});

			proc.on("error", (err: Error) => {
				removeProcess(processId);
				try {
					controller.enqueue(
						encoder.encode(sseEvent("error", { message: err.message })),
					);
					controller.close();
				} catch {
					// Stream already closed
				}
			});
		},
		// Client disconnected: kill the spawned shell process so it doesn't linger.
		cancel() {
			killProcess(processId);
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
