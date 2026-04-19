import { NextRequest, NextResponse } from "next/server";
import { execFile } from "child_process";
import { promisify } from "util";
import { getSafeEnv } from "@/lib/safeEnv";
import { checkRateLimit } from "@/lib/rateLimit";

const execFileAsync = promisify(execFile);

/**
 * Probe the selected Python environment for the tooling the Build Wizard needs.
 *
 * Returns:
 *   pyinstaller    — { installed, version }
 *   zipAvailable   — system `zip` binary (used for auto-zip post-build)
 *
 * Deliberately fast (all checks run in parallel, each `--version`) so the modal
 * can call this on open without blocking the UI.
 */
export async function POST(request: NextRequest) {
	if (!checkRateLimit("python-preflight", 60, 60_000)) {
		return NextResponse.json(
			{ error: "Rate limit exceeded. Try again shortly." },
			{ status: 429 },
		);
	}

	let body: { pythonPath?: string };
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
	}

	const { pythonPath } = body;
	if (!pythonPath || typeof pythonPath !== "string") {
		return NextResponse.json(
			{ error: "Missing 'pythonPath' field" },
			{ status: 400 },
		);
	}

	const env = getSafeEnv();

	async function probePyInstaller() {
		try {
			const { stdout } = await execFileAsync(
				pythonPath!,
				["-m", "PyInstaller", "--version"],
				{ env, timeout: 10_000 },
			);
			return { installed: true, version: stdout.trim() };
		} catch {
			return { installed: false, version: null };
		}
	}

	async function probeZip() {
		try {
			await execFileAsync("zip", ["-v"], { env, timeout: 5_000 });
			return true;
		} catch {
			return false;
		}
	}

	const [pyinstaller, zipAvailable] = await Promise.all([
		probePyInstaller(),
		probeZip(),
	]);

	// The build host OS matters for feature availability: PyInstaller splash
	// screens only ship on Windows and Linux — macOS builds silently skip the
	// option, so the modal disables the control when this reports "darwin".
	return NextResponse.json({
		pyinstaller,
		zipAvailable,
		hostPlatform: process.platform,
		hostArch: process.arch,
		splashSupported: process.platform !== "darwin",
	});
}
