import type { OutputLine } from "@/lib/stores/executionStore";
import { readSse } from "@/lib/sse";

export interface ProcessCallbacks {
	onStarted: (processId: string) => void;
	onOutput: (line: OutputLine) => void;
	/** `cwd` is set by the terminal: the directory the shell ended up in. */
	onExit: (code: number, details: { processId: string | null; cwd?: string }) => void;
	onError: (message: string) => void;
}

/**
 * POST to a route that runs a process and relay its output. Exactly one of
 * onExit / onError is called at the end.
 */
export async function runRemoteProcess(
	url: string,
	body: object,
	serverName: string,
	{ onStarted, onOutput, onExit, onError }: ProcessCallbacks,
): Promise<void> {
	let response: Response;
	try {
		response = await fetch(url, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body),
		});
	} catch {
		onError(`Failed to connect to ${serverName} server`);
		return;
	}

	if (!response.ok || !response.body) {
		const text = await response.text().catch(() => "");
		let message = text;
		try {
			message = JSON.parse(text).error ?? text;
		} catch {
			// Not JSON: show the text as it is
		}
		onError(message || `HTTP ${response.status}`);
		return;
	}

	let processId: string | null = null;
	try {
		for await (const { event, data } of readSse(response.body)) {
			if (event === "started") {
				processId = data.processId as string;
				onStarted(processId);
			} else if (event === "output") {
				onOutput({
					text: data.text as string,
					stream: data.stream as OutputLine["stream"],
					timestamp: Date.now(),
				});
			} else if (event === "exit") {
				onExit(data.code as number, { processId, cwd: data.cwd as string | undefined });
				return;
			} else if (event === "error") {
				onError(data.message as string);
				return;
			}
		}
	} catch {
		// Reported below: the stream ended without an exit event
	}
	onError("Connection lost during execution");
}
