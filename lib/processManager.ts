import { ChildProcess, execSync } from "child_process";

const activeProcesses = new Map<string, ChildProcess>();
const processTimers = new Map<string, ReturnType<typeof setTimeout>>();

const DEFAULT_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

export function registerProcess(id: string, proc: ChildProcess, timeoutMs = DEFAULT_TIMEOUT_MS) {
	// If this id is being reused (e.g. a multi-phase build registers pip then
	// PyInstaller under the same processId), clear the previous timer so it
	// doesn't leak and fire against the new process.
	const existing = processTimers.get(id);
	if (existing) clearTimeout(existing);

	activeProcesses.set(id, proc);

	// Auto-kill after timeout to prevent runaway processes
	const timer = setTimeout(() => {
		killProcess(id);
	}, timeoutMs);
	processTimers.set(id, timer);
}

export function getProcess(id: string): ChildProcess | undefined {
	return activeProcesses.get(id);
}

export function removeProcess(id: string) {
	const timer = processTimers.get(id);
	if (timer) clearTimeout(timer);
	processTimers.delete(id);
	activeProcesses.delete(id);
}

export function killProcess(id: string): boolean {
	// Clear the auto-kill timer so it doesn't fire later against a reused id.
	const timer = processTimers.get(id);
	if (timer) clearTimeout(timer);
	processTimers.delete(id);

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
