import { runRemoteProcess, type ProcessCallbacks } from "@/lib/processClient";
import type { ProjectFile } from "@/lib/buildHelpers";

export async function executeCode(
	code: string,
	pythonPath: string,
	callbacks: ProcessCallbacks,
	options?: { files?: ProjectFile[]; mainFile?: string },
): Promise<void> {
	const body = options?.files
		? { files: options.files, mainFile: options.mainFile || "main.py", pythonPath }
		: { code, pythonPath };
	await runRemoteProcess("/api/python/execute", body, "execution", callbacks);
}
