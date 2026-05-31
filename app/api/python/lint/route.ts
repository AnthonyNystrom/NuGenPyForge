import { NextRequest, NextResponse } from "next/server";
import { execFile } from "child_process";
import { writeFileSync, mkdtempSync, rmSync } from "fs";
import { join, basename } from "path";
import { tmpdir } from "os";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

interface RuffDiagnostic {
	code: string;
	message: string;
	location: {
		row: number;
		column: number;
	};
	end_location: {
		row: number;
		column: number;
	};
	fix?: unknown;
}

interface CodeMirrorDiagnostic {
	from: number;
	to: number;
	severity: "error" | "warning" | "info";
	message: string;
	source: string;
}

function lineColumnToOffset(
	code: string,
	line: number,
	column: number,
): number {
	const lines = code.split("\n");
	let offset = 0;
	for (let i = 0; i < line - 1 && i < lines.length; i++) {
		offset += lines[i].length + 1; // +1 for newline
	}
	return offset + Math.max(0, column - 1);
}

function ruffSeverityToCodeMirror(code: string): "error" | "warning" | "info" {
	// Syntax errors and critical issues
	if (
		code.startsWith("E9") || // Syntax errors
		code.startsWith("F8") || // Undefined names
		code === "invalid-syntax" || // Direct syntax errors
		code.startsWith("E999") // Other runtime errors
	) {
		return "error";
	}
	// Warning codes: W, some F codes
	if (code.startsWith("W") || code.startsWith("F")) {
		return "warning";
	}
	// Everything else is info
	return "info";
}

export async function POST(request: NextRequest) {
	const startTime = Date.now();
	let body: { code?: string; pythonPath?: string; fileName?: string; projectFiles?: Record<string, string> };

	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
	}

	const { code, fileName, projectFiles } = body;

	if (!code || typeof code !== "string") {
		return NextResponse.json(
			{ error: "Missing or invalid 'code' field", diagnostics: [] },
			{ status: 400 },
		);
	}

	// Skip linting for very small code snippets
	if (code.trim().length < 10) {
		return NextResponse.json({
			diagnostics: [],
			lintTime: Date.now() - startTime,
		});
	}

	let tempDir: string;
	let scriptPath: string;

	try {
		tempDir = mkdtempSync(join(tmpdir(), "nugenpyforge-lint-"));
		// Use the actual filename if provided, otherwise fall back to script.py
		const targetFileName = fileName || "script.py";
		scriptPath = join(tempDir, targetFileName);
		writeFileSync(scriptPath, code, "utf-8");

		// Write project files alongside so Ruff can resolve cross-file imports
		if (projectFiles && typeof projectFiles === "object") {
			for (const [name, content] of Object.entries(projectFiles)) {
				// Reject any name with path separators or traversal — only flat
				// .py filenames are written into the temp dir.
				if (basename(name) !== name) continue;
				if (name !== targetFileName && name.endsWith(".py") && typeof content === "string") {
					writeFileSync(join(tempDir, name), content, "utf-8");
				}
			}
		}
	} catch (err) {
		console.error("Failed to write temp file for linting:", err);
		return NextResponse.json({
			error: "Failed to write temp file",
			diagnostics: [],
		});
	}

	let ruffOutput = "";
	try {
		// Run ruff with JSON output using execFile (no shell) so paths with
		// spaces and backslashes (Windows) are handled correctly.
		// Note: ruff exits with non-zero when it finds issues, so we catch that.
		//
		// Rule selection: only report problems that matter for a visual GUI
		// builder — `F` (Pyflakes: undefined names, unused imports/vars, real
		// correctness issues) and `E9` (syntax/runtime errors). We intentionally
		// skip cosmetic pycodestyle nits (E4 multiple-imports, E7 one-line
		// statements, etc.) so valid generated/example code isn't flagged.
		const { stdout } = await execFileAsync(
			"ruff",
			["check", "--select", "E9,F", "--output-format=json", "--quiet", scriptPath],
			{ timeout: 5000 },
		);
		ruffOutput = stdout;
	} catch (error: unknown) {
		// Ruff exits with code 1 when it finds linting issues
		// This is expected behavior, not an error
		if (
			error &&
			typeof error === "object" &&
			"stdout" in error &&
			typeof error.stdout === "string"
		) {
			ruffOutput = error.stdout;
		} else {
			// Real error (timeout, ruff not found, etc.)
			throw error;
		}
	}

	// Parse ruff output
	let ruffDiagnostics: RuffDiagnostic[] = [];
	try {
		ruffDiagnostics = JSON.parse(ruffOutput || "[]");
	} catch {
		// If parsing fails, return empty diagnostics
		console.warn("Failed to parse ruff output:", ruffOutput);
		ruffDiagnostics = [];
	}

	try {

		// Transform to CodeMirror format
		const diagnostics: CodeMirrorDiagnostic[] = ruffDiagnostics.map((d) => {
			const from = lineColumnToOffset(code, d.location.row, d.location.column);
			const to = lineColumnToOffset(
				code,
				d.end_location.row,
				d.end_location.column,
			);

			return {
				from,
				to: Math.max(from + 1, to), // Ensure to > from
				severity: ruffSeverityToCodeMirror(d.code),
				message: `${d.code}: ${d.message}`,
				source: "ruff",
			};
		});

		// Cleanup temp files (recursive — handles any nested dirs)
		try {
			rmSync(tempDir, { recursive: true, force: true });
		} catch {
			// Ignore cleanup errors
		}

		return NextResponse.json({
			diagnostics,
			lintTime: Date.now() - startTime,
		});
	} catch (error: unknown) {
		// Cleanup on error
		try {
			rmSync(tempDir, { recursive: true, force: true });
		} catch {
			// Ignore cleanup errors
		}

		// Check if ruff is not installed
		if (
			error &&
			typeof error === "object" &&
			"code" in error &&
			error.code === "ENOENT"
		) {
			console.warn("Ruff not found. Linting disabled.");
			return NextResponse.json({
				error: "Ruff not installed",
				diagnostics: [],
			});
		}

		// Timeout or other errors
		console.error("Linting error:", error);
		return NextResponse.json({
			error: "Linting failed",
			diagnostics: [],
		});
	}
}
