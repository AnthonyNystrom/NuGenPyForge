import { OutputLine } from "@/lib/stores/executionStore";

interface ExecutionCallbacks {
	onStarted: (processId: string) => void;
	onOutput: (line: OutputLine) => void;
	onExit: (code: number) => void;
	onError: (message: string) => void;
}

interface FileEntry {
	path: string;
	content: string;
	isBinary?: boolean;
}

export async function executeCode(
	code: string,
	pythonPath: string,
	callbacks: ExecutionCallbacks,
	options?: {
		files?: FileEntry[];
		mainFile?: string;
	},
): Promise<void> {
	const { onStarted, onOutput, onExit, onError } = callbacks;

	let response: Response;
	try {
		const body = options?.files
			? {
					files: options.files,
					mainFile: options.mainFile || "main.py",
					pythonPath,
				}
			: { code, pythonPath };

		response = await fetch("/api/python/execute", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body),
		});
	} catch {
		onError("Failed to connect to execution server");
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
