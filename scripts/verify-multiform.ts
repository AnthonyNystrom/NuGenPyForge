/**
 * Verification script: feeds each multi-form example through its generator
 * and checks that the produced Python code satisfies key invariants.
 *
 * Run with: npx tsx scripts/verify-multiform.ts
 */

import { multiFormExamples } from "../lib/examples/multiFormExamples";
import { generateTkinterCode } from "../lib/generators/tkinter";
import { generateCustomTkinterCode } from "../lib/generators/customtkinter";
import { generatePyQtCode } from "../lib/generators/pyqt";
import { generateKivyCode } from "../lib/generators/kivy";
import { generateTogaCode } from "../lib/generators/toga";
import { generateWxPythonCode } from "../lib/generators/wxpython";
import type { Framework, ProjectTemplate, FormWithWidgets } from "../lib/types";

const generators: Record<Framework, any> = {
	tkinter: generateTkinterCode,
	customtkinter: generateCustomTkinterCode,
	pyqt: generatePyQtCode,
	kivy: generateKivyCode,
	toga: generateTogaCode,
	wxpython: generateWxPythonCode,
};

interface CheckResult {
	name: string;
	pass: boolean;
	detail?: string;
}

function generateForExample(
	example: ProjectTemplate,
): Map<string, { code: string; isMain: boolean }> {
	const generator = generators[example.framework];
	const out = new Map<string, { code: string; isMain: boolean }>();

	const forms = example.forms || [];
	const siblingForms = forms.map((fw) => ({
		className: fw.form.className,
		pyFileName: fw.form.pyFileName,
	}));

	for (const fw of forms) {
		const otherSiblings = siblingForms.filter(
			(s) => s.className !== fw.form.className,
		);
		const code = generator(fw.widgets, {
			className: fw.form.className,
			windowTitle: fw.form.name,
			windowSize: fw.form.canvasSize,
			includeComments: true,
			isMainForm: fw.form.isMain,
			// One-way: only main form gets sibling imports
			siblingForms: fw.form.isMain ? otherSiblings : undefined,
		});
		out.set(fw.form.pyFileName, { code, isMain: fw.form.isMain });
	}

	return out;
}

function checkExample(example: ProjectTemplate): CheckResult[] {
	const results: CheckResult[] = [];
	const files = generateForExample(example);

	const mainFile = Array.from(files.entries()).find(([, f]) => f.isMain);
	const secondaryFiles = Array.from(files.entries()).filter(
		([, f]) => !f.isMain,
	);

	if (!mainFile) {
		results.push({ name: "Has main form", pass: false });
		return results;
	}

	const [mainName, mainFile_] = mainFile;
	const mainCode = mainFile_.code;

	// Check 1: Main form imports each secondary form
	for (const [secName, secFile] of secondaryFiles) {
		const moduleName = secName.replace(/\.py$/, "");
		const expectedImport = `from ${moduleName} import`;
		const found = mainCode.includes(expectedImport);
		results.push({
			name: `Main imports ${moduleName}`,
			pass: found,
			detail: found ? undefined : `Expected '${expectedImport}' in ${mainName}`,
		});
	}

	// Check 2: Secondary forms do NOT import main
	for (const [secName, secFile] of secondaryFiles) {
		const mainModule = mainName.replace(/\.py$/, "");
		const forbidden = `from ${mainModule} import`;
		const found = secFile.code.includes(forbidden);
		results.push({
			name: `${secName} does NOT import main`,
			pass: !found,
			detail: found ? `Found unexpected '${forbidden}' in ${secName}` : undefined,
		});
	}

	// Check 3: Both files have an __main__ block
	const mainHasEntry = mainCode.includes(`if __name__ == "__main__"`);
	results.push({
		name: `${mainName} has __main__ entry point`,
		pass: mainHasEntry,
	});
	for (const [secName, secFile] of secondaryFiles) {
		const has = secFile.code.includes(`if __name__ == "__main__"`);
		results.push({
			name: `${secName} has __main__ entry point`,
			pass: has,
		});
	}

	// Check 4: Main form button event handler is preserved in generated code
	// (The handler code we put in the example should appear somewhere in the output)
	const handlerSnippet = "Open the settings dialog";
	const hasHandler =
		mainCode.includes(handlerSnippet) ||
		mainCode.includes("SettingsDialog") ||
		mainCode.includes("settings_dialog");
	results.push({
		name: "Main form references SettingsDialog",
		pass: hasHandler,
		detail: hasHandler
			? undefined
			: "SettingsDialog reference not found in main code",
	});

	// Check 5: Class names exist as expected
	const expectedMainClass = "MainWindow";
	const hasMainClass =
		mainCode.includes(`class ${expectedMainClass}`) ||
		mainCode.includes(`class ${expectedMainClass}(`);
	results.push({
		name: `Main class '${expectedMainClass}' defined`,
		pass: hasMainClass,
	});

	for (const [secName, secFile] of secondaryFiles) {
		const has =
			secFile.code.includes(`class SettingsDialog`) ||
			secFile.code.includes(`class SettingsDialog(`);
		results.push({
			name: `Secondary class 'SettingsDialog' defined in ${secName}`,
			pass: has,
		});
	}

	return results;
}

// ─── Python syntax check (uses py_compile) ────────────────────────────────

import { execSync } from "node:child_process";
import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function checkPythonSyntax(
	files: Map<string, { code: string; isMain: boolean }>,
): CheckResult[] {
	const results: CheckResult[] = [];
	const dir = mkdtempSync(join(tmpdir(), "ngpf-verify-"));
	try {
		for (const [name, file] of files) {
			writeFileSync(join(dir, name), file.code);
		}
		for (const [name] of files) {
			try {
				execSync(`python3 -m py_compile "${join(dir, name)}"`, {
					stdio: "pipe",
				});
				results.push({ name: `${name} parses as valid Python`, pass: true });
			} catch (e: any) {
				const stderr = e.stderr?.toString() || e.message;
				results.push({
					name: `${name} parses as valid Python`,
					pass: false,
					detail: stderr.split("\n").slice(0, 5).join("\n"),
				});
			}
		}
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
	return results;
}

// ─── Run checks ────────────────────────────────────────────────────────────

let totalChecks = 0;
let totalPassed = 0;
let totalFailed = 0;

for (const example of multiFormExamples) {
	console.log(`\n━━ ${example.framework.toUpperCase()}: ${example.name} ━━`);
	const results = checkExample(example);

	// Add Python syntax check
	const files = generateForExample(example);
	const syntaxResults = checkPythonSyntax(files);
	results.push(...syntaxResults);

	for (const r of results) {
		totalChecks++;
		const icon = r.pass ? "✓" : "✗";
		const color = r.pass ? "\x1b[32m" : "\x1b[31m";
		console.log(`  ${color}${icon}\x1b[0m ${r.name}`);
		if (!r.pass && r.detail) {
			console.log(`     → ${r.detail}`);
		}
		if (r.pass) totalPassed++;
		else totalFailed++;
	}
}

console.log(`\n━━ Summary ━━`);
console.log(`Total: ${totalChecks}, Passed: ${totalPassed}, Failed: ${totalFailed}`);
process.exit(totalFailed === 0 ? 0 : 1);
