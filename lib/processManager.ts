import { spawn, spawnSync, type ChildProcess, type SpawnOptions } from "child_process";

/**
 * Tracks every process the IDE spawns so it can be stopped — reliably, along
 * with anything it started itself.
 *
 * On macOS/Linux each process leads its own process group, so a signal reaches
 * grandchildren too (a shell running Python, PyInstaller's workers, …).
 */

interface Entry {
	proc: ChildProcess;
	timer?: ReturnType<typeof setTimeout>;
	stopping?: boolean;
}

const IS_WINDOWS = process.platform === "win32";
/** How long a process may take to react to SIGTERM before it gets SIGKILL. */
const KILL_GRACE_MS = 2000;

// Route handlers are bundled separately, so module state isn't guaranteed to be
// shared between /execute and /kill. globalThis is.
const shared = globalThis as typeof globalThis & { __ngpfProcesses?: Map<string, Entry> };
const entries = (shared.__ngpfProcesses ??= installExitHandlers(new Map<string, Entry>()));

export interface ManagedOptions {
	/** Stop the process after this long. 0 or undefined = no limit. */
	timeoutMs?: number;
	/** Called just before a timed-out process is stopped, so callers can say why. */
	onTimeout?: () => void;
}

/** Spawn a process that `killProcess(id)` can stop together with its children. */
export function spawnManaged(
	id: string,
	command: string,
	args: string[],
	options: SpawnOptions,
	{ timeoutMs, onTimeout }: ManagedOptions = {},
): ChildProcess {
	const proc = spawn(command, args, { windowsHide: true, ...options, detached: !IS_WINDOWS });

	const previous = entries.get(id); // multi-phase builds reuse one id
	if (previous?.timer) clearTimeout(previous.timer);

	const entry: Entry = { proc };
	if (timeoutMs) {
		entry.timer = setTimeout(() => {
			onTimeout?.();
			killProcess(id);
		}, timeoutMs);
	}
	entries.set(id, entry);
	return proc;
}

/** Forget a process that has exited. */
export function removeProcess(id: string): void {
	const entry = entries.get(id);
	if (entry?.timer) clearTimeout(entry.timer);
	entries.delete(id);
}

/** Stop a process and its children. Returns false if the id is unknown. */
export function killProcess(id: string): boolean {
	const entry = entries.get(id);
	if (!entry?.proc.pid) return false;
	if (entry.timer) clearTimeout(entry.timer);
	if (entry.stopping) return true;
	entry.stopping = true;

	const { pid } = entry.proc;
	if (IS_WINDOWS) {
		spawn("taskkill", ["/pid", String(pid), "/T", "/F"], { stdio: "ignore", windowsHide: true })
			.on("error", () => entry.proc.kill());
		return true;
	}

	signalGroup(pid, "SIGTERM");
	setTimeout(() => signalGroup(pid, "SIGKILL"), KILL_GRACE_MS).unref();
	return true;
}

/** Signals a process group. A group that has already gone is not an error. */
function signalGroup(pid: number, signal: NodeJS.Signals): void {
	try {
		process.kill(-pid, signal);
	} catch {
		// ESRCH: every process in the group has exited
	}
}

/**
 * Detached groups don't receive the terminal's Ctrl+C, so take them down with
 * the server instead of leaving windows and scripts running.
 */
function installExitHandlers(map: Map<string, Entry>): Map<string, Entry> {
	const killAll = () => {
		for (const { proc } of map.values()) {
			if (!proc.pid) continue;
			if (IS_WINDOWS) {
				spawnSync("taskkill", ["/pid", String(proc.pid), "/T", "/F"], { stdio: "ignore" });
			} else {
				signalGroup(proc.pid, "SIGKILL");
			}
		}
	};
	process.once("exit", killAll);
	for (const signal of ["SIGINT", "SIGTERM"] as const) {
		// Next.js shuts down gracefully, which waits for open output streams.
		// Only listen alongside it: a lone listener would stop Node from exiting.
		if (process.listenerCount(signal) > 0) process.once(signal, killAll);
	}
	return map;
}
