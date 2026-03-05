import { ChildProcess, execSync } from "child_process";

const activeProcesses = new Map<string, ChildProcess>();

export function registerProcess(id: string, proc: ChildProcess) {
	activeProcesses.set(id, proc);
}

export function getProcess(id: string): ChildProcess | undefined {
	return activeProcesses.get(id);
}

export function removeProcess(id: string) {
	activeProcesses.delete(id);
}

export function killProcess(id: string): boolean {
	const proc = activeProcesses.get(id);
	if (!proc || !proc.pid) return false;

	if (process.platform === "win32") {
		// On Windows, use taskkill to kill the process tree.
		// SIGTERM/SIGKILL signals don't exist on Windows.
		try {
			execSync(`taskkill /pid ${proc.pid} /T /F`, { stdio: "ignore" });
		} catch {
			// Process may already be dead
		}
	} else {
		proc.kill("SIGTERM");
		setTimeout(() => {
			if (!proc.killed) proc.kill("SIGKILL");
		}, 2000);
	}

	activeProcesses.delete(id);
	return true;
}
