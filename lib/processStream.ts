import type { ChildProcess } from "child_process";
import { spawnManaged, removeProcess, killProcess } from "./processManager";
import { SSE_HEADERS, sseEvent } from "./sse";

/**
 * How long to wait for remaining output once a program has ended. Something it
 * started in the background can keep the output open for as long as it runs.
 */
const OUTPUT_GRACE_MS = 500;

/** Stop a runaway print loop before it floods the browser. */
const MAX_OUTPUT_BYTES = 10 * 1024 * 1024;

/**
 * Optional time limit for programs and terminal commands, in minutes.
 * There is none by default: a GUI app is meant to stay open until it's closed.
 * It always stops when the user presses Stop or the page goes away.
 */
function runTimeoutMs(): number {
	const minutes = Number(process.env.RUN_TIMEOUT_MINUTES);
	return minutes > 0 ? minutes * 60_000 : 0;
}

interface StreamedProcess {
	command: string;
	args: string[];
	cwd: string;
	env: NodeJS.ProcessEnv;
	windowsVerbatimArguments?: boolean;
	/** Extra fields for the exit event, read once the process has ended. */
	exitDetails?: () => object;
	/** Runs exactly once, after the process has ended. */
	cleanup?: () => void;
}

/** Runs a process and streams started / output / exit (or error) events. */
export function streamProcess(options: StreamedProcess): Response {
	const { command, args, cwd, env, exitDetails, cleanup, windowsVerbatimArguments } = options;
	const processId = crypto.randomUUID();
	const timeoutMs = runTimeoutMs();

	const stream = new ReadableStream<Uint8Array>({
		start(controller) {
			const encoder = new TextEncoder();
			let ended = false;
			const send = (event: string, data: object) => {
				try {
					controller.enqueue(encoder.encode(sseEvent(event, data)));
				} catch {
					// The browser has disconnected; cancel() stops the process
				}
			};
			const notice = (text: string) =>
				send("output", { stream: "system", text: `\n[NuGenPyForge] ${text}\n` });
			const end = (event: string, data: object) => {
				if (ended) return; // a failed spawn emits both "error" and "close"
				ended = true;
				removeProcess(processId);
				send(event, data);
				try {
					controller.close();
				} catch {
					// Already closed
				}
				try {
					cleanup?.();
				} catch (error) {
					console.error("Could not remove temporary files:", error);
				}
			};

			let proc: ChildProcess;
			try {
				proc = spawnManaged(
					processId,
					command,
					args,
					{ cwd, env, windowsVerbatimArguments, stdio: ["ignore", "pipe", "pipe"] },
					{
						timeoutMs,
						onTimeout: () =>
							notice(`Stopped after ${timeoutMs / 60_000} minutes (RUN_TIMEOUT_MINUTES).`),
					},
				);
			} catch (error) {
				// Some impossible commands fail at once, without an "error" event
				end("error", { message: error instanceof Error ? error.message : String(error) });
				return;
			}
			send("started", { processId });

			let outputBytes = 0;
			for (const name of ["stdout", "stderr"] as const) {
				const source = proc[name]!;
				source.setEncoding("utf-8"); // never splits a multi-byte character
				source.on("data", (text: string) => {
					if (outputBytes > MAX_OUTPUT_BYTES) return;
					outputBytes += Buffer.byteLength(text);
					if (outputBytes > MAX_OUTPUT_BYTES) {
						notice(`Output limit reached (${MAX_OUTPUT_BYTES / 1024 / 1024} MB). Process stopped.`);
						killProcess(processId);
						return;
					}
					send("output", { stream: name, text });
				});
			}

			proc.on("error", (error) => end("error", { message: error.message }));
			const exit = (code: number | null) => end("exit", { code: code ?? 1, ...exitDetails?.() });
			proc.on("close", exit);
			proc.on("exit", (code) => {
				setTimeout(() => {
					exit(code);
					proc.stdout!.destroy();
					proc.stderr!.destroy();
				}, OUTPUT_GRACE_MS).unref();
			});
		},
		cancel() {
			killProcess(processId);
		},
	});

	return new Response(stream, { headers: { ...SSE_HEADERS, "X-Process-Id": processId } });
}
