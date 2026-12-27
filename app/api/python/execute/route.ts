import { NextRequest, NextResponse } from "next/server";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "fs";
import { delimiter, dirname, join } from "path";
import { tmpdir } from "os";
import type { ProjectFile } from "@/lib/buildHelpers";
import { InvalidPathError, resolveInside, writeProjectFiles } from "@/lib/serverFiles";
import { streamProcess } from "@/lib/processStream";
import { getSafeEnv } from "@/lib/safeEnv";
import { checkRateLimit } from "@/lib/rateLimit";

/** Runs a project (`files` + `mainFile`) or a single snippet (`code`). */
export async function POST(request: NextRequest) {
	if (!checkRateLimit("python-execute", 20, 60_000)) {
		return NextResponse.json(
			{ error: "Rate limit exceeded. Try again shortly." },
			{ status: 429 },
		);
	}

	let body: { code?: string; files?: ProjectFile[]; mainFile?: string; pythonPath?: string };
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
	}

	const { code, files, mainFile = "main.py", pythonPath } = body;

	if (!Array.isArray(files) && (!code || typeof code !== "string")) {
		return NextResponse.json({ error: "Missing or invalid 'code' field" }, { status: 400 });
	}
	if (!pythonPath || typeof pythonPath !== "string") {
		return NextResponse.json({ error: "Missing or invalid 'pythonPath' field" }, { status: 400 });
	}

	let runDir: string | undefined;
	const cleanup = () => {
		if (runDir) rmSync(runDir, { recursive: true, force: true, maxRetries: 3 });
	};

	let scriptPath: string;
	try {
		runDir = mkdtempSync(join(tmpdir(), "nugenpyforge-"));
		if (Array.isArray(files)) {
			writeProjectFiles(runDir, files);
			scriptPath = resolveInside(runDir, mainFile);
			if (!existsSync(scriptPath)) {
				cleanup();
				return NextResponse.json({ error: `File not found: ${mainFile}` }, { status: 400 });
			}
		} else {
			scriptPath = join(runDir, "script.py");
			writeFileSync(scriptPath, code!, "utf-8");
		}
	} catch (error) {
		cleanup();
		return NextResponse.json(
			{ error: error instanceof Error ? error.message : "Failed to write project files" },
			{ status: error instanceof InvalidPathError ? 400 : 500 },
		);
	}

	const env = getSafeEnv({ PYTHONUNBUFFERED: "1", PYTHONIOENCODING: "utf-8" });
	if (dirname(scriptPath) !== runDir) {
		// Python only puts the script's own folder on sys.path. Let files in
		// subfolders import modules from the project root as well.
		env.PYTHONPATH = [runDir, env.PYTHONPATH].filter(Boolean).join(delimiter);
	}

	return streamProcess({ command: pythonPath, args: [scriptPath], cwd: runDir, env, cleanup });
}
