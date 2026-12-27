import { NextRequest, NextResponse } from "next/server";
import { mkdtempSync, rmSync, writeFileSync } from "fs";
import { join } from "path";
import { tmpdir } from "os";
import { checkRateLimit } from "@/lib/rateLimit";
import { runRuff } from "@/lib/ruff";

interface RuffDiagnostic {
	/** Null for syntax errors in some Ruff versions. */
	code: string | null;
	message: string;
	location: { row: number; column: number };
	end_location: { row: number; column: number };
}

interface Diagnostic {
	from: number;
	to: number;
	severity: "error" | "warning" | "info";
	message: string;
	source: string;
}

/** Ruff counts characters; the editor counts UTF-16 units (an emoji is two). */
function toOffset(lines: string[], { row, column }: { row: number; column: number }): number {
	let offset = 0;
	for (let i = 0; i < row - 1 && i < lines.length; i++) offset += lines[i].length + 1;
	return offset + [...(lines[row - 1] ?? "")].slice(0, column - 1).join("").length;
}

function severity(code: string): Diagnostic["severity"] {
	// Code that can't run: syntax errors and undefined names
	if (code === "invalid-syntax" || code.startsWith("E9") || /^F82[123]$/.test(code)) return "error";
	return code.startsWith("F") || code.startsWith("W") ? "warning" : "info";
}

/** Only plain .py names: anything with a path could be written outside the temp folder. */
function isPlainPythonName(name: unknown): name is string {
	return typeof name === "string" && /^[^/\\\0:]+\.py$/.test(name);
}

/**
 * Lints one file. When Ruff can't run, the response has an `error` alongside
 * the empty `diagnostics`, so "couldn't check" never looks like "no problems".
 */
export async function POST(request: NextRequest) {
	const startTime = Date.now();

	if (!checkRateLimit("python-lint", 120, 60_000)) {
		return NextResponse.json(
			{ error: "Rate limit exceeded. Try again shortly.", diagnostics: [] },
			{ status: 429 },
		);
	}

	let body: {
		code?: string;
		pythonPath?: string;
		fileName?: string;
		projectFiles?: Record<string, string>;
	};
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON body", diagnostics: [] }, { status: 400 });
	}

	const { code, pythonPath, fileName, projectFiles } = body;
	if (!code || typeof code !== "string") {
		return NextResponse.json(
			{ error: "Missing or invalid 'code' field", diagnostics: [] },
			{ status: 400 },
		);
	}

	let tempDir: string | undefined;
	try {
		tempDir = mkdtempSync(join(tmpdir(), "nugenpyforge-lint-"));
		const target = isPlainPythonName(fileName) ? fileName : "script.py";

		// Sibling files let Ruff tell the project's own modules from packages
		for (const [name, content] of Object.entries(projectFiles ?? {})) {
			if (isPlainPythonName(name) && typeof content === "string") {
				writeFileSync(join(tempDir, name), content, "utf-8");
			}
		}
		const scriptPath = join(tempDir, target);
		writeFileSync(scriptPath, code, "utf-8");

		// F (undefined names, unused imports, …) and E9 (syntax errors) are real
		// problems. Style rules would only flag valid generated code.
		// Generated files import what the next widget may need. New ones say so with
		// a "ruff: noqa" line; the ones made by earlier versions don't have it.
		const ignored = /^\s*# @NgPyForge:/m.test(code) ? ["--ignore", "F401"] : [];
		const output = await runRuff(
			["check", "--isolated", "--no-cache", "--select", "E9,F", ...ignored, "--output-format=json", "--quiet", scriptPath],
			typeof pythonPath === "string" ? pythonPath : undefined,
		);

		const lines = code.split("\n");
		const diagnostics = (JSON.parse(output || "[]") as RuffDiagnostic[]).map((d): Diagnostic => {
			const rule = d.code ?? "invalid-syntax";
			const from = toOffset(lines, d.location);
			return {
				from,
				to: Math.max(from + 1, toOffset(lines, d.end_location)),
				severity: severity(rule),
				message: `${rule}: ${d.message}`,
				source: "ruff",
			};
		});
		return NextResponse.json({ diagnostics, lintTime: Date.now() - startTime });
	} catch (error) {
		console.error("Linting failed:", error);
		return NextResponse.json({
			error: error instanceof Error ? error.message : "Linting failed",
			diagnostics: [],
		});
	} finally {
		if (tempDir) rmSync(tempDir, { recursive: true, force: true });
	}
}
