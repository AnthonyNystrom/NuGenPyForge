import { OutputLine } from "@/lib/stores/executionStore";

interface TerminalCallbacks {
	onStarted: (processId: string) => void;
	onOutput: (line: OutputLine) => void;
	onExit: (code: number) => void;
	onError: (message: string) => void;
}

export async function executeTerminalCommand(
	command: string,
	workingDirectory: string | undefined,
	callbacks: TerminalCallbacks,
): Promise<void> {
	const { onStarted, onOutput, onExit, onError } = callbacks;

	let response: Response;
	try {
		response = await fetch("/api/terminal/execute", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ command, workingDirectory }),
		});
	} catch {
		onError("Failed to connect to terminal server");
		return;
	}

	if (!response.ok || !response.body) {
		const text = await response.text().catch(() => "Unknown error");
		onError(`HTTP ${response.status}: ${text}`);
		return;
	}

	const reader = response.body.getReader();
	const decoder = new TextDecoder();
	let buffer = "";

	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;

			buffer += decoder.decode(value, { stream: true });
			const blocks = buffer.split("\n\n");
			buffer = blocks.pop() || "";

			for (const block of blocks) {
				if (!block.trim()) continue;

				const eventMatch = block.match(/^event:\s*(\w+)/m);
				const dataMatch = block.match(/^data:\s*(.+)/m);
				if (!eventMatch || !dataMatch) continue;

				const event = eventMatch[1];
				let data: Record<string, unknown>;
				try {
					data = JSON.parse(dataMatch[1]);
				} catch {
					continue;
				}

				switch (event) {
					case "started":
						onStarted(data.processId as string);
						break;
					case "output":
						onOutput({
							text: data.text as string,
							stream: data.stream as "stdout" | "stderr",
							timestamp: Date.now(),
						});
						break;
					case "exit":
						onExit(data.code as number);
						break;
					case "error":
						onError(data.message as string);
						break;
				}
			}
		}
	} catch {
		onError("Connection lost during execution");
	}
}
