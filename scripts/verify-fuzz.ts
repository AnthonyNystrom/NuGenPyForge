/**
 * Fuzz / property-based runtime test.
 *
 * Generates random-but-valid-by-construction projects (see lib/randomProject.ts)
 * and asserts each RUNS — imports its framework, builds every widget, reaches the
 * event loop — without a startup crash. On failure: save a replayable repro
 * (seed + project JSON + generated .py + traceback) and auto-shrink to the minimal
 * widget/property/form combo that still reproduces the same exception.
 *
 * Usage:
 *   npm run verify:gui -- fuzz [--count N] [--seed S] [--framework fw]
 *                              [--timeout ms] [--switch]
 *   Replay one failing project:  --seed <printed-seed> --count 1
 * That runs it in Docker on a virtual screen. Elsewhere it only starts with
 * --show-windows, because it opens a window for every form.
 */
import { writeFileSync, mkdtempSync, rmSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
	compileCheck,
	forEachParallel,
	PARALLEL_RUNS,
	pythonHasFrameworks,
	requireInvisibleWindows,
	resolvePython,
	runFile,
	shouldUseXvfb,
} from "./lib/runtimeRunner";
import { makeRng, randomProject, FRAMEWORKS, type RandomProject } from "./lib/randomProject";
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

// ─── args ────────────────────────────────────────────────────────────────────
function arg(name: string): string | undefined {
	const i = process.argv.indexOf(`--${name}`);
	return i >= 0 ? process.argv[i + 1] : undefined;
}
const flag = (name: string) => process.argv.includes(`--${name}`);

const COUNT = Number(arg("count") ?? 200);
const BASE_SEED = Number(arg("seed") ?? (Date.now() & 0xffffffff)) >>> 0;
const TIMEOUT = Number(arg("timeout") ?? 2500);
const FW_FILTER = arg("framework") as Framework | undefined;
// --switch: take each generated design and re-target EVERY framework (proves a
// design that runs in X still runs after switching to Y).
const SWITCH = flag("switch");
const SHRINK_BUDGET = Number(arg("shrink-budget") ?? 80);
const FAIL_DIR = join(process.cwd(), "scripts", ".fuzz-failures");

const seedForProject = (base: number, i: number) => (base + i * 2654435761) >>> 0;

// ─── generation (one-way sibling imports, exactly as the app does) ───────────
interface GenFile {
	fileName: string;
	code: string;
	isMain: boolean;
}
function generateProjectFiles(p: RandomProject): GenFile[] {
	const gen = GENERATORS[p.framework];
	const siblings = p.forms.map((f) => ({
		className: f.form.className,
		pyFileName: f.form.pyFileName,
	}));
	return p.forms.map((f) => {
		const others = siblings.filter((s) => s.className !== f.form.className);
		const code = gen(f.widgets, {
			className: f.form.className,
			windowTitle: f.form.name,
			windowSize: f.form.canvasSize ?? p.canvasSize,
			includeComments: false,
			isMainForm: f.form.isMain,
			siblingForms: f.form.isMain ? others : undefined,
		});
		return { fileName: f.form.pyFileName, code, isMain: f.form.isMain };
	});
}

// ─── run helpers ─────────────────────────────────────────────────────────────
const sig = (detail: string) => detail.replace(/0x[0-9a-f]+/gi, "0x…").slice(0, 160);

let PY = "";
let USE_XVFB = false;

/** Write all files, compile-check then run one target file. */
async function runOneFile(p: RandomProject, fileName: string) {
	const files = generateProjectFiles(p);
	const dir = mkdtempSync(join(tmpdir(), "ngpf-fz-"));
	try {
		for (const f of files) writeFileSync(join(dir, f.fileName), f.code, "utf-8");
		// Cheap syntax check first (no window); only launch the GUI if it compiles.
		const c = await compileCheck(PY, dir, fileName);
		if (!c.ok) return c;
		return await runFile(PY, dir, fileName, { useXvfb: USE_XVFB, timeoutMs: TIMEOUT });
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

/** Compile-check then run every form; return the first failing file or null. */
async function runProject(p: RandomProject): Promise<{ fileName: string; detail: string } | null> {
	const files = generateProjectFiles(p);
	const dir = mkdtempSync(join(tmpdir(), "ngpf-fz-"));
	try {
		for (const f of files) writeFileSync(join(dir, f.fileName), f.code, "utf-8");
		// Pass 1: syntax-check all files (no windows) — catches the SyntaxError class cheaply.
		for (const f of files) {
			const c = await compileCheck(PY, dir, f.fileName);
			if (!c.ok) return { fileName: f.fileName, detail: c.detail };
		}
		// Pass 2: run each (opens a window) — catches runtime/construction errors.
		for (const f of files) {
			const r = await runFile(PY, dir, f.fileName, { useXvfb: USE_XVFB, timeoutMs: TIMEOUT });
			if (!r.ok) return { fileName: f.fileName, detail: r.detail };
		}
		return null;
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

const clone = (p: RandomProject): RandomProject => JSON.parse(JSON.stringify(p));

// ─── auto-shrink to a minimal reproducing project ───────────────────────────
async function shrink(orig: RandomProject, failFile: string, signature: string): Promise<RandomProject> {
	let best = clone(orig);
	let shrinkRuns = 0;
	/** Does this reduced project still fail `failFile` with the same exception? */
	const reproduces = async (p: RandomProject) => {
		if (shrinkRuns >= SHRINK_BUDGET) return false;
		shrinkRuns++;
		const r = await runOneFile(p, failFile);
		return !r.ok && sig(r.detail) === signature;
	};

	// 1. Drop secondary forms (never the failing one).
	for (const f of [...best.forms]) {
		if (f.form.pyFileName === failFile || f.form.isMain) continue;
		const trial = clone(best);
		trial.forms = trial.forms.filter((x) => x.form.pyFileName !== f.form.pyFileName);
		if (await reproduces(trial)) best = trial;
	}

	const formIdx = best.forms.findIndex((f) => f.form.pyFileName === failFile);
	if (formIdx < 0) return best;

	// 2. Drop widgets (with descendants) from the failing form, greedily.
	let changed = true;
	while (changed && shrinkRuns < SHRINK_BUDGET) {
		changed = false;
		const widgets = best.forms[formIdx].widgets;
		for (const w of widgets) {
			const removeIds = new Set<string>([w.id]);
			// include descendants
			let grew = true;
			while (grew) {
				grew = false;
				for (const c of widgets) {
					if (c.parentId && removeIds.has(c.parentId) && !removeIds.has(c.id)) {
						removeIds.add(c.id);
						grew = true;
					}
				}
			}
			const trial = clone(best);
			trial.forms[formIdx].widgets = trial.forms[formIdx].widgets.filter(
				(x) => !removeIds.has(x.id),
			);
			if (await reproduces(trial)) {
				best = trial;
				changed = true;
				break;
			}
		}
	}

	// 3. Drop individual property overrides from remaining widgets.
	for (const w of best.forms[formIdx].widgets) {
		for (const key of Object.keys(w.props ?? {})) {
			if (shrinkRuns >= SHRINK_BUDGET) break;
			const trial = clone(best);
			const tw = trial.forms[formIdx].widgets.find((x) => x.id === w.id)!;
			delete (tw.props as Record<string, unknown>)[key];
			if (await reproduces(trial)) best = trial;
		}
	}

	return best;
}

// ─── main ────────────────────────────────────────────────────────────────────
async function main() {
	requireInvisibleWindows();
	PY = resolvePython(arg("python") ?? process.env.PYFORGE_PYTHON);
	USE_XVFB = shouldUseXvfb();

	console.log(`\nFuzz runtime test`);
	console.log(`  python:   ${PY}`);
	console.log(`  count:    ${COUNT}`);
	console.log(`  seed:     ${BASE_SEED}  (replay a fail with --seed <printed> --count 1)`);
	console.log(`  timeout:  ${TIMEOUT}ms${USE_XVFB ? "  (headless via xvfb-run)" : ""}`);
	if (FW_FILTER) console.log(`  framework: ${FW_FILTER}`);
	if (!pythonHasFrameworks(PY)) {
		console.log(`  ⚠ not all 6 GUI frameworks import in this python — expect import failures.`);
	}
	console.log("");

	const failures: {
		seed: number;
		framework: Framework;
		failFile: string;
		detail: string;
		minimal: RandomProject;
	}[] = [];
	const byFramework: Record<string, { pass: number; fail: number }> = {};

	let runTotal = 0;
	let done = 0;
	const indexes = Array.from({ length: COUNT }, (_, i) => i);
	await forEachParallel(indexes, PARALLEL_RUNS, async (i) => {
		const seed = seedForProject(BASE_SEED, i);
		const base = randomProject(makeRng(seed), FW_FILTER ? { framework: FW_FILTER } : {});
		// Same design, re-targeted to every framework in --switch mode.
		const candidates = SWITCH ? FRAMEWORKS.map((fw) => ({ ...base, framework: fw })) : [base];

		for (const project of candidates) {
			runTotal++;
			byFramework[project.framework] ??= { pass: 0, fail: 0 };
			const fail = await runProject(project);
			if (!fail) {
				byFramework[project.framework].pass++;
				continue;
			}

			byFramework[project.framework].fail++;
			const signature = sig(fail.detail);
			console.log(
				`  ✗ FAIL #${failures.length + 1}  seed=${seed}  ${project.framework}${SWITCH ? " (switch)" : ""}  ${fail.fileName}\n      ${fail.detail}`,
			);
			const minimal = await shrink(project, fail.fileName, signature);
			const wcount = minimal.forms.reduce((n, f) => n + f.widgets.length, 0);
			console.log(`      shrunk → ${minimal.forms.length} form(s), ${wcount} widget(s)`);

			// Persist repro (framework in the dir name so switch-mode variants don't collide).
			const slug = `seed-${seed}${SWITCH ? `-${project.framework}` : ""}`;
			const dir = join(FAIL_DIR, slug);
			mkdirSync(dir, { recursive: true });
			writeFileSync(join(dir, "original.json"), JSON.stringify(project, null, 2));
			writeFileSync(join(dir, "minimal.json"), JSON.stringify(minimal, null, 2));
			writeFileSync(join(dir, "traceback.txt"), fail.detail + "\n");
			for (const f of generateProjectFiles(minimal)) {
				writeFileSync(join(dir, `minimal_${f.fileName}`), f.code);
			}
			console.log(`      repro saved: ${join("scripts/.fuzz-failures", slug)}`);

			failures.push({ seed, framework: project.framework, failFile: fail.fileName, detail: fail.detail, minimal });
		}
		done++;
		if (done % 25 === 0) process.stdout.write(`  …${done}/${COUNT}\n`);
	});

	// ─── report ────────────────────────────────────────────────────────────────
	console.log(`\n━━ Summary ━━`);
	console.table(
		(FW_FILTER ? [FW_FILTER] : FRAMEWORKS)
			.filter((f) => byFramework[f])
			.map((f) => ({ Framework: f, Pass: byFramework[f].pass, Fail: byFramework[f].fail })),
	);
	console.log(`Total: ${runTotal}${SWITCH ? ` (${COUNT} designs × ${FRAMEWORKS.length} frameworks)` : ""}, Passed: ${runTotal - failures.length}, Failed: ${failures.length}`);

	if (failures.length) {
		console.log(`\nFailures (replay with --seed <seed> --count 1):`);
		for (const f of failures) {
			console.log(`  ✗ seed=${f.seed}  ${f.framework}/${f.failFile}: ${f.detail}`);
		}
		console.log(`\n(repro artifacts kept in scripts/.fuzz-failures/)`);
		process.exitCode = 1;
	} else {
		console.log(`\nAll ${runTotal} runs started cleanly. ✓`);
	}
}

main().catch((e) => {
	console.error(e);
	process.exitCode = 1;
});
