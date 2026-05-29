import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import fs from "fs/promises";
import path from "path";
import os from "os";

// In-memory session storage (will be replaced with proper session management in Electron)
// Maps sessionId -> tempDir path
const sessionDirectories = new Map<string, string>();
const sessionLastUsed = new Map<string, number>();

// Clean up sessions idle for more than 1 hour
function cleanupStaleSessions() {
	const now = Date.now();
	const ONE_HOUR = 60 * 60 * 1000;
	for (const [id, lastUsed] of sessionLastUsed.entries()) {
		if (now - lastUsed > ONE_HOUR) {
			const dir = sessionDirectories.get(id);
			if (dir) {
				fs.rm(dir, { recursive: true, force: true }).catch(() => {});
			}
			sessionDirectories.delete(id);
			sessionLastUsed.delete(id);
		}
	}
}

// Run cleanup every 30 minutes
setInterval(cleanupStaleSessions, 30 * 60 * 1000);

export async function POST(request: NextRequest) {
	try {
		const body = await request.json();
		const { code, pythonPath, sessionId } = body;

		if (!code || typeof code !== "string") {
			return NextResponse.json({ error: "Code is required" }, { status: 400 });
		}

		// Generate or retrieve session ID
		const effectiveSessionId = sessionId || generateSessionId();

		// Get or create temporary directory for this session
		let tempDir: string;
		if (sessionDirectories.has(effectiveSessionId)) {
			tempDir = sessionDirectories.get(effectiveSessionId)!;
		} else {
			tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "pydesigner-repl-"));
			sessionDirectories.set(effectiveSessionId, tempDir);
		}

		// Track session activity for cleanup
		sessionLastUsed.set(effectiveSessionId, Date.now());

		// Use provided Python path or default
		const pythonCmd = pythonPath || "python3";

		const scriptPath = path.join(tempDir, "repl_exec.py");

		// Write Python script that preserves session state
		// Note: In Electron, we'll use a persistent Python process instead
		// Use forward slashes in the Python string — Python handles them on all platforms
		const sessionFilePath = path.join(tempDir, "session.pkl").replace(/\\/g, "/");
		// Pass the user's code as base64 to avoid any quote/backslash/newline
		// escaping bugs (a stray triple-quote or backslash would otherwise break
		// out of the embedded string literal).
		const codeB64 = Buffer.from(code, "utf-8").toString("base64");
		const script = `
import sys
import json
import traceback
import pickle
import os
import base64

# Restore session globals from previous executions
globals_dict = {}
session_file = "${sessionFilePath}"

if os.path.exists(session_file):
    try:
        with open(session_file, "rb") as f:
            globals_dict = pickle.load(f)
    except Exception:
        pass

# Execute user code (decoded from base64 — see route handler)
code = base64.b64decode("${codeB64}").decode("utf-8")

try:
    # Capture stdout
    from io import StringIO
    old_stdout = sys.stdout
    sys.stdout = StringIO()

    # Execute code
    exec(code, globals_dict)

    # Get output
    output = sys.stdout.getvalue()
    sys.stdout = old_stdout

    # Save session state
    with open(session_file, "wb") as f:
        pickle.dump(globals_dict, f)

    result = {
        "output": output,
        "error": None,
        "sessionId": "${effectiveSessionId}"
    }
    print(json.dumps(result))

except Exception as e:
    sys.stdout = old_stdout
    result = {
        "output": None,
        "error": traceback.format_exc(),
        "sessionId": "${effectiveSessionId}"
    }
    print(json.dumps(result))
`;

		await fs.writeFile(scriptPath, script);

		// Execute the script using spawn (safer than exec - no shell interpolation)
		const { stdout, stderr } = await new Promise<{ stdout: string; stderr: string }>((resolve, reject) => {
			const proc = spawn(pythonCmd, [scriptPath], {
				timeout: 10000,
			});
			let stdoutBuf = "";
			let stderrBuf = "";
			proc.stdout.on("data", (d) => { stdoutBuf += d.toString(); });
			proc.stderr.on("data", (d) => { stderrBuf += d.toString(); });
			proc.on("close", () => resolve({ stdout: stdoutBuf, stderr: stderrBuf }));
			proc.on("error", reject);
		});

		// Clean up temp files (but keep session.pkl)
		await fs.unlink(scriptPath).catch(() => {});

		// Parse result
		try {
			const result = JSON.parse(stdout.trim().split("\n").pop() || "{}");
			return NextResponse.json(result);
		} catch (parseError) {
			// If JSON parsing fails, return raw output
			return NextResponse.json({
				output: stdout,
				error: stderr || null,
				sessionId: effectiveSessionId,
			});
		}
	} catch (error: any) {
		console.error("REPL execution error:", error);

		// Handle timeout
		if (error.killed) {
			return NextResponse.json(
				{
					output: null,
					error: "Execution timeout (10s limit)",
					sessionId: null,
				},
				{ status: 500 }
			);
		}

		return NextResponse.json(
			{
				output: null,
				error: process.env.NODE_ENV === "development"
					? (error.message || "Unknown error occurred")
					: "Execution failed",
				sessionId: null,
			},
			{ status: 500 }
		);
	}
}

export async function DELETE(request: NextRequest) {
	try {
		const { sessionId } = await request.json();
		if (!sessionId) {
			return NextResponse.json({ error: "sessionId is required" }, { status: 400 });
		}
		const dir = sessionDirectories.get(sessionId);
		if (dir) {
			await fs.rm(dir, { recursive: true, force: true }).catch(() => {});
			sessionDirectories.delete(sessionId);
			sessionLastUsed.delete(sessionId);
		}
		return NextResponse.json({ success: true });
	} catch (error: any) {
		return NextResponse.json({ error: error.message }, { status: 500 });
	}
}

function generateSessionId(): string {
	const { randomBytes } = require("crypto");
	return `repl-${randomBytes(16).toString("hex")}`;
}
