import { runRemoteProcess, type ProcessCallbacks } from "@/lib/processClient";
import type { ProjectFile } from "@/lib/buildHelpers";

export async function executeTerminalCommand(
	command: string,
	workingDirectory: string | undefined,
	callbacks: ProcessCallbacks,
): Promise<void> {
	await runRemoteProcess(
		"/api/terminal/execute",
		{ command, workingDirectory },
		"terminal",
		callbacks,
	);
}

/** Copies the project to its folder on disk, where terminal commands run. */
export async function syncProjectDirectory(
	projectId: string,
	files: ProjectFile[],
): Promise<string> {
	const response = await fetch("/api/project/temp-directory", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ projectId, files }),
	});
	const data = await response.json();
	if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
	return data.directory;
}
