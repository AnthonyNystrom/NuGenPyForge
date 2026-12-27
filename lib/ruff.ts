import { execFile } from "child_process";
import { getSafeEnv } from "./safeEnv";

const TIMEOUT_MS = 10_000;

export class RuffError extends Error {
	constructor(
		readonly reason: "missing" | "timeout" | "failed",
		message: string,
	) {
		super(message);
	}
}

interface Result {
	code: number | string | null | undefined;
	killed: boolean;
	stdout: string;
	stderr: string;
}

function run(command: string, args: string[]): Promise<Result> {
	return new Promise((resolve) => {
		execFile(
			command,
			args,
			{ timeout: TIMEOUT_MS, env: getSafeEnv(), maxBuffer: 16 * 1024 * 1024, windowsHide: true },
			(error, stdout, stderr) =>
				resolve({ code: error ? error.code : 0, killed: !!error?.killed, stdout, stderr }),
		);
	});
}

/**
 * Runs Ruff from PATH, or else as a module of the selected Python environment.
 * Exit code 1 means "found problems", which is a normal result.
 */
export async function runRuff(args: string[], pythonPath?: string): Promise<string> {
	let result = await run("ruff", args);
	if (result.code === "ENOENT" && pythonPath) {
		result = await run(pythonPath, ["-m", "ruff", ...args]);
		if (result.stderr.includes("No module named")) result.code = "ENOENT";
	}

	if (result.code === "ENOENT") {
		throw new RuffError("missing", "Ruff is not installed. Install it with: pip install ruff");
	}
	if (result.killed) throw new RuffError("timeout", "Ruff took too long and was stopped");
	if (result.code !== 0 && result.code !== 1) {
		throw new RuffError("failed", result.stderr.trim() || "Ruff failed");
	}
	return result.stdout;
}
