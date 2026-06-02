/**
 * Runtime smoke test for every gallery example.
 *
 * Unlike verify:multiform (which only `py_compile`s — i.e. parses — the
 * generated code), this harness actually RUNS each example: it imports the GUI
 * framework, constructs every widget, binds events, and enters the event loop.
 * A startup crash (ImportError, bad widget kwarg, event-binding error) surfaces
 * as a Python traceback on stderr → FAIL. An example that reaches the event loop
 * is killed by the timeout → PASS ("starts clean").
 *
 * Each example gets its OWN isolated temp dir with ALL its forms written in,
 * so multi-form imports (main → secondary) resolve correctly.
 *
 * Scope/limitation: this verifies STARTUP/construction, not interaction-time
 * logic inside event handlers (those only fire on user clicks).
 *
 * Usage:
 *   npx tsx scripts/verify-runtime.ts [--python /path/to/python] [--timeout 3000]
 *   PYFORGE_PYTHON=/opt/anaconda3/bin/python npx tsx scripts/verify-runtime.ts
 *
 * In Docker/Linux without a display, the harness auto-wraps each run with
 * `xvfb-run -a` so GUI apps render against a virtual X server.
 */
import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { resolvePython, shouldUseXvfb, pythonHasFrameworks, runFile } from "./lib/runtimeRunner";
import { projectTemplates } from "../lib/templates";
import { generateTkinterCode } from "../lib/generators/tkinter";
import { generateCustomTkinterCode } from "../lib/generators/customtkinter";
import { generatePyQtCode } from "../lib/generators/pyqt";
import { generateKivyCode } from "../lib/generators/kivy";
import { generateTogaCode } from "../lib/generators/toga";
import { generateWxPythonCode } from "../lib/generators/wxpython";
import type { Framework } from "../lib/types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const GENERATORS: Record<Framework, (widgets: any[], opts: any) => string> = {
	tkinter: generateTkinterCode,
	customtkinter: generateCustomTkinterCode,
	pyqt: generatePyQtCode,
	kivy: generateKivyCode,
	toga: generateTogaCode,
	wxpython: generateWxPythonCode,
};

const ALL_FRAMEWORKS: Framework[] = [
	"tkinter",
	"customtkinter",
	"pyqt",
	"kivy",
	"toga",
	"wxpython",
];

// ─── CLI args ──────────────────────────────────────────────────────────────
function arg(name: string): string | undefined {
	const i = process.argv.indexOf(`--${name}`);
	return i >= 0 ? process.argv[i + 1] : undefined;
}
const TIMEOUT_MS = Number(arg("timeout") ?? process.env.PYFORGE_TIMEOUT ?? 3000);

// ─── Build examples as groups of files sharing one isolated dir ──────────────
interface ExampleFile {
	fileName: string;
	code: string;
	run: boolean; // run this file standalone?
}
interface ExampleGroup {
	label: string;
	framework: Framework;
	files: ExampleFile[];
}

function buildGroups(): ExampleGroup[] {
	const groups: ExampleGroup[] = [];

	for (const tpl of projectTemplates as unknown as Array<Record<string, unknown>>) {
		const fw = tpl.framework as Framework;
		if (!GENERATORS[fw]) continue;
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const forms = tpl.forms as any[] | undefined;
		const size = tpl.canvasSize ?? { width: 800, height: 600 };
		const name = String(tpl.name ?? tpl.id ?? "template");

		if (forms && forms.length > 0) {
			// Multi-form: one-way imports — only the MAIN form gets sibling
			// imports; secondaries get none (mirrors verify-multiform.ts).
			const siblingForms = forms.map((o) => ({
				className: o.form.className,
				pyFileName: o.form.pyFileName,
			}));
			const files: ExampleFile[] = forms.map((fwm) => {
				const otherSiblings = siblingForms.filter(
					(s) => s.className !== fwm.form.className,
				);
				const code = GENERATORS[fw](fwm.widgets, {
					className: fwm.form.className,
					windowTitle: name,
					windowSize: size,
					includeComments: false,
					isMainForm: fwm.form.isMain,
					siblingForms: fwm.form.isMain ? otherSiblings : undefined,
				});
				return { fileName: fwm.form.pyFileName, code, run: true };
			});
			groups.push({ label: `${name} / ${fw}`, framework: fw, files });
		} else {
			// Single-form template. Skip blank/empty canvases (nothing to run).
			const widgets = (tpl.widgets as unknown[]) ?? [];
			if (widgets.length === 0) continue;
			const code = GENERATORS[fw](widgets, {
				className: "MainWindow",
				windowTitle: name,
				windowSize: size,
				includeComments: false,
				isMainForm: true,
				siblingForms: [],
			});
			groups.push({
				label: `${name} / ${fw}`,
				framework: fw,
				files: [{ fileName: "main.py", code, run: true }],
			});
		}
	}

	return groups;
}

// ─── Main ────────────────────────────────────────────────────────────────────
async function main() {
	const py = resolvePython(arg("python") ?? process.env.PYFORGE_PYTHON);
	const useXvfb = shouldUseXvfb();

	console.log(`\nRuntime smoke test`);
	console.log(`  python:  ${py}`);
	console.log(`  timeout: ${TIMEOUT_MS}ms${useXvfb ? "  (headless via xvfb-run)" : ""}`);
	if (!pythonHasFrameworks(py)) {
		console.log(
			`  ⚠ warning: not all 6 GUI frameworks import in this python — some examples will fail on import.`,
		);
	}

	const groups = buildGroups();
	const runCount = groups.reduce((n, g) => n + g.files.filter((f) => f.run).length, 0);
	console.log(`  examples: ${groups.length}  (runnable files: ${runCount})\n`);

	const results: { label: string; framework: Framework; ok: boolean; detail: string }[] = [];

	for (const g of groups) {
		// Fresh isolated dir per example, with ALL its forms written in.
		const dir = mkdtempSync(join(tmpdir(), "ngpf-rt-"));
		for (const f of g.files) writeFileSync(join(dir, f.fileName), f.code, "utf-8");

		for (const f of g.files.filter((x) => x.run)) {
			const label = g.files.length > 1 ? `${g.label} / ${f.fileName}` : g.label;
			process.stdout.write(`  • ${label} … `);
			const r = await runFile(py, dir, f.fileName, { useXvfb, timeoutMs: TIMEOUT_MS });
			results.push({ label, framework: g.framework, ...r });
			console.log(r.ok ? `PASS (${r.detail})` : `FAIL — ${r.detail}`);
		}
		rmSync(dir, { recursive: true, force: true });
	}

	const failed = results.filter((r) => !r.ok);
	console.log(`\n━━ Summary ━━`);
	console.log(
		`Total: ${results.length}, Passed: ${results.length - failed.length}, Failed: ${failed.length}`,
	);
	if (failed.length) {
		console.log(`\nFailures:`);
		for (const f of failed) console.log(`  ✗ ${f.label}: ${f.detail}`);
		process.exitCode = 1;
	}

	const exercised = new Set(results.map((r) => r.framework));
	const missing = ALL_FRAMEWORKS.filter((f) => !exercised.has(f));
	if (missing.length) console.log(`\nNote: no samples for: ${missing.join(", ")}`);
}

main().catch((e) => {
	console.error(e);
	process.exitCode = 1;
});
