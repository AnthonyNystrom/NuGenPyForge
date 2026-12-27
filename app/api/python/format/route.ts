import { NextRequest, NextResponse } from "next/server";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "fs";
import { join } from "path";
import { tmpdir } from "os";
import { checkRateLimit } from "@/lib/rateLimit";
import { RuffError, runRuff } from "@/lib/ruff";

/**
 * Format Python code using `ruff format`. Returns the formatted source.
 *
 * If Ruff is not installed or the code has a syntax error, returns the original
 * code with `formatted: false` so the editor can leave the document untouched.
 */
export async function POST(request: NextRequest) {
	if (!checkRateLimit("python-format", 30, 60_000)) {
		return NextResponse.json(
			{ error: "Rate limit exceeded. Try again shortly." },
			{ status: 429 },
		);
	}

	let body: { code?: string; pythonPath?: string };
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
	}

	const { code, pythonPath } = body;
	if (!code || typeof code !== "string") {
		return NextResponse.json({ error: "Missing or invalid 'code' field" }, { status: 400 });
	}

	let tempDir: string | undefined;
	try {
		tempDir = mkdtempSync(join(tmpdir(), "nugenpyforge-format-"));
		const scriptPath = join(tempDir, "script.py");
		writeFileSync(scriptPath, code, "utf-8");
		await runRuff(
			["format", "--no-cache", "--quiet", scriptPath],
			typeof pythonPath === "string" ? pythonPath : undefined,
		);
		return NextResponse.json({ code: readFileSync(scriptPath, "utf-8"), formatted: true });
	} catch (error) {
		return NextResponse.json({
			code,
			formatted: false,
			error:
				error instanceof RuffError && error.reason !== "failed"
					? error.message
					: "Format failed. Check the code for syntax errors.",
		});
	} finally {
		if (tempDir) rmSync(tempDir, { recursive: true, force: true });
	}
}
