import { NextRequest, NextResponse } from "next/server";
import { execFile } from "child_process";
import { existsSync } from "fs";
import { dirname, join } from "path";
import { promisify } from "util";
import { checkRateLimit } from "@/lib/rateLimit";
import { getSafeEnv } from "@/lib/safeEnv";

const execFileAsync = promisify(execFile);

export const maxDuration = 900;

const INSTALL_TIMEOUT_MS = 15 * 60_000;

/**
 * A requirement such as `Pillow`, `uvicorn[standard]` or `numpy>=1.26,<3`.
 * It can't start with "-", so it is never read as a pip or conda option.
 */
const REQUIREMENT =
	/^[a-z0-9][a-z0-9._-]*(\[[a-z0-9._-]+(,[a-z0-9._-]+)*\])?((===?|[<>!~]=|[<>])[a-z0-9.*+!_-]+(,(===?|[<>!~]=|[<>])[a-z0-9.*+!_-]+)*)?$/i;

/** Conda pins a version with a single "=", as in `pyqt=5`. */
const CONDA_REQUIREMENT = /^[a-z0-9][a-z0-9._-]*=[a-z0-9.*_]+$/i;

/**
 * Finds conda for an environment, whether or not it is on the PATH. The
 * environment is conda's own folder or one inside its "envs" folder.
 */
function findConda(prefix: string): string {
	const executable = process.platform === "win32" ? join("Scripts", "conda.exe") : join("bin", "conda");
	return [prefix, dirname(dirname(prefix))].map((root) => join(root, executable)).find((path) => existsSync(path)) ?? "conda";
}

export async function POST(request: NextRequest) {
	if (!checkRateLimit("install-package", 5, 60_000)) {
		return NextResponse.json(
			{ success: false, error: "Rate limit exceeded. Try again shortly." },
			{ status: 429 },
		);
	}

	let body: { packageName?: string; pythonPath?: string; useConda?: boolean };
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ success: false, error: "Invalid JSON body" }, { status: 400 });
	}

	const { packageName, useConda } = body;
	const pythonPath = body.pythonPath || "python3";
	const isValid =
		typeof packageName === "string" &&
		(REQUIREMENT.test(packageName) || (useConda && CONDA_REQUIREMENT.test(packageName)));
	if (!isValid) {
		return NextResponse.json({ success: false, error: "Invalid package name" }, { status: 400 });
	}

	const env = getSafeEnv();
	try {
		let command = pythonPath;
		let args = ["-m", "pip", "install", packageName];

		if (useConda) {
			// Install into the environment the user selected, not into conda's base
			const { stdout } = await execFileAsync(
				pythonPath,
				["-c", "import sys; print(sys.prefix)"],
				{ env, timeout: 15_000 },
			);
			const prefix = stdout.trim();
			if (!existsSync(join(prefix, "conda-meta"))) {
				return NextResponse.json(
					{ success: false, error: "The selected Python is not a conda environment. Use pip." },
					{ status: 400 },
				);
			}
			command = findConda(prefix);
			args = ["install", "-y", "-p", prefix, "-c", "conda-forge", packageName];
		}

		const { stdout, stderr } = await execFileAsync(command, args, {
			env,
			timeout: INSTALL_TIMEOUT_MS,
			maxBuffer: 32 * 1024 * 1024,
		});
		return NextResponse.json({
			success: true,
			output: stdout + stderr,
			message: `Successfully installed ${packageName}`,
		});
	} catch (error) {
		console.error("Package installation error:", error);
		const { code, killed, stdout = "", stderr = "", message } = error as Error & {
			code?: string | number;
			killed?: boolean;
			stdout?: string;
			stderr?: string;
		};
		const output = stderr || stdout;
		// pip puts the reason on its "ERROR:" lines
		const reason = output.split("\n").filter((line) => line.startsWith("ERROR:")).pop();
		return NextResponse.json(
			{
				success: false,
				error: killed
					? "Installation took too long and was stopped"
					: code === "ENOENT"
						? `${useConda ? "conda" : pythonPath} was not found`
						: (reason ?? message),
				output,
			},
			{ status: 500 },
		);
	}
}
