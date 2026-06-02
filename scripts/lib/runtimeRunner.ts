/**
 * Shared runtime-run primitives for the GUI smoke tests
 * (scripts/verify-runtime.ts and scripts/verify-fuzz.ts).
 *
 * A generated example/project is "OK" if it imports its framework, constructs
 * every widget, binds events, and reaches the event loop without throwing.
 * We run it with a timeout; a Python exception during startup prints a
 * traceback on stderr (the gold signal) → FAIL. Reaching the event loop →
 * killed by the timeout → PASS.
 */
import { spawn, execFileSync } from "node:child_process";
import { join } from "node:path";
import { existsSync } from "node:fs";

export const TRACEBACK_MARKER = "Traceback (most recent call last)";

/** Does this python import all six GUI frameworks? */
export function pythonHasFrameworks(py: string): boolean {
	try {
		execFileSync(
			py,
			["-c", "import tkinter, customtkinter, PyQt5, kivy, toga, wx"],
			{ stdio: "ignore", timeout: 20000 },
		);
		return true;
	} catch {
		return false;
	}
}

/**
 * Resolve a python interpreter that has the GUI frameworks installed.
 * Honors an explicit path (arg/env), else scans common conda / Docker-venv
 * locations, else falls back to `python3`.
 */
export function resolvePython(explicit?: string): string {
	if (explicit) return explicit;
	const home = process.env.HOME ?? "";
	const candidates = [
		"/opt/anaconda3/bin/python",
		`${home}/anaconda3/bin/python`,
		`${home}/miniconda3/bin/python`,
		`${home}/miniforge3/bin/python`,
		"/opt/pyforge-venv/bin/python", // Docker image venv
		"python3",
	];
	for (const c of candidates) {
		if ((c === "python3" || existsSync(c)) && pythonHasFrameworks(c)) return c;
	}
	return candidates.find((c) => c === "python3" || existsSync(c)) ?? "python3";
}

/** Headless on Linux with no display and xvfb-run available. */
export function shouldUseXvfb(): boolean {
	if (process.platform !== "linux" || process.env.DISPLAY) return false;
	try {
		execFileSync("which", ["xvfb-run"], { stdio: "ignore" });
		return true;
	} catch {
		return false;
	}
}

export interface RunResult {
	ok: boolean;
	/** Last traceback line on failure, else a short status detail. */
	detail: string;
	/** Full captured stderr (used for shrink signature matching). */
	stderr: string;
}

/**
 * Cheap syntax check via `py_compile` — no GUI window, instant. Catches the
 * whole SyntaxError class without launching the app (and makes shrinking those
 * failures fast). Resolves (never rejects).
 */
export function compileCheck(py: string, dir: string, fileName: string): Promise<RunResult> {
	return new Promise((resolve) => {
		const child = spawn(py, ["-m", "py_compile", join(dir, fileName)], { cwd: dir });
		let stderr = "";
		child.stderr.on("data", (d: Buffer) => (stderr += d.toString()));
		child.on("error", (err) =>
			resolve({ ok: false, detail: `spawn error: ${err.message}`, stderr }),
		);
		child.on("close", (code) => {
			if (code === 0) {
				resolve({ ok: true, detail: "compiles", stderr });
			} else {
				const lines = stderr.trim().split("\n").filter(Boolean);
				resolve({
					ok: false,
					detail: (lines[lines.length - 1] || "compile failed").trim().slice(0, 200),
					stderr,
				});
			}
		});
	});
}

/**
 * Run a single generated python file in `dir`. Resolves (never rejects).
 * The file's sibling forms must already be written into `dir`.
 */
export function runFile(
	py: string,
	dir: string,
	fileName: string,
	opts: { useXvfb?: boolean; timeoutMs?: number } = {},
): Promise<RunResult> {
	const { useXvfb = false, timeoutMs = 3000 } = opts;
	const path = join(dir, fileName);
	return new Promise((resolve) => {
		const cmd = useXvfb ? "xvfb-run" : py;
		const args = useXvfb ? ["-a", py, path] : [path];
		const child = spawn(cmd, args, {
			cwd: dir,
			env: { ...process.env, PYTHONUNBUFFERED: "1" },
		});
		let stderr = "";
		child.stderr.on("data", (d: Buffer) => (stderr += d.toString()));
		child.stdout.on("data", () => {});

		let killed = false;
		const timer = setTimeout(() => {
			killed = true;
			child.kill("SIGTERM");
			setTimeout(() => child.kill("SIGKILL"), 1500);
		}, timeoutMs);

		child.on("error", (err) => {
			clearTimeout(timer);
			resolve({ ok: false, detail: `spawn error: ${err.message}`, stderr });
		});

		child.on("close", () => {
			clearTimeout(timer);
			if (stderr.includes(TRACEBACK_MARKER)) {
				const lines = stderr.trim().split("\n").filter(Boolean);
				resolve({
					ok: false,
					detail: lines[lines.length - 1].trim().slice(0, 200),
					stderr,
				});
			} else {
				resolve({ ok: true, detail: killed ? "reached event loop" : "ran clean", stderr });
			}
		});
	});
}
