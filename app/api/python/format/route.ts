import { NextRequest, NextResponse } from "next/server";
import { execFile } from "child_process";
import { writeFileSync, readFileSync, unlinkSync, mkdtempSync, rmdirSync } from "fs";
import { join } from "path";
import { tmpdir } from "os";
import { promisify } from "util";
import { checkRateLimit } from "@/lib/rateLimit";
import { getSafeEnv } from "@/lib/safeEnv";

const execFileAsync = promisify(execFile);

/**
 * Format Python code using `ruff format`. Returns the formatted source.
 *
 * If Ruff is not installed or formatting fails, returns the original
 * code unchanged with `formatted: false` so the editor can leave the
 * document untouched.
 */
export async function POST(request: NextRequest) {
	if (!checkRateLimit("python-format", 30, 60_000)) {
		return NextResponse.json(
			{ error: "Rate limit exceeded. Try again shortly." },
			{ status: 429 },
		);
	}

	let body: { code?: string };
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
	}

	const { code } = body;
	if (!code || typeof code !== "string") {
		return NextResponse.json(
			{ error: "Missing or invalid 'code' field" },
			{ status: 400 },
		);
	}

	let tempDir: string;
	let scriptPath: string;
	try {
		tempDir = mkdtempSync(join(tmpdir(), "nugenpyforge-format-"));
		scriptPath = join(tempDir, "script.py");
		writeFileSync(scriptPath, code, "utf-8");
	} catch (err) {
		console.error("Failed to write temp file for formatting:", err);
		return NextResponse.json(
			{ error: "Failed to write temp file", code, formatted: false },
			{ status: 500 },
		);
	}

	try {
		await execFileAsync("ruff", ["format", "--quiet", scriptPath], {
			timeout: 5000,
			env: getSafeEnv(),
		});
		const formatted = readFileSync(scriptPath, "utf-8");
		return NextResponse.json({ code: formatted, formatted: true });
	} catch (err: unknown) {
		// Ruff not installed, formatting failed, or syntax error — return original
		const isMissing =
			err && typeof err === "object" && "code" in err && err.code === "ENOENT";
		console.warn(
			isMissing
				? "Ruff not found — format request ignored"
				: "Ruff format error:",
			err,
		);
		return NextResponse.json({
			code,
			formatted: false,
			error: isMissing ? "Ruff not installed" : "Format failed",
		});
	} finally {
		try {
			unlinkSync(scriptPath);
			rmdirSync(tempDir);
		} catch {
			// Ignore cleanup errors
		}
	}
}
