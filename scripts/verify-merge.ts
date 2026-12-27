/**
 * Verifies the path every designer edit takes: regenerate, then merge into a
 * file that already exists (lib/codeMerge.ts).
 *
 *   1. Untouched file: merging design B into design A's file must equal
 *      generating B from scratch, for every framework and widget type.
 *   2. Edited file: user code survives, untouched generated code still updates.
 *   3. Typical edits users make, and files of earlier versions, survive.
 *   4. Everything produced compiles (one batched Python run).
 *
 * Run with: npx tsx scripts/verify-merge.ts
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { mergeGeneratedWithUserCode as merge } from "../lib/codeMerge";
import { GENERATORS } from "../lib/formCodegen";
import { getWidgetDefinitions } from "../lib/types/definitions";
import type { Framework, GeneratorOptions, Widget, WidgetType } from "../lib/types";
import { OFFERED_EVENTS } from "./lib/offeredEvents";

const FRAMEWORKS = Object.keys(GENERATORS) as Framework[];
const ICON =
	"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

let checks = 0;
const failures: string[] = [];
const sources: Record<string, string> = {};

function check(name: string, ok: boolean, detail = "") {
	checks++;
	if (!ok) failures.push(detail ? `${name}\n      ${detail}` : name);
}

function widget(framework: Framework, type: string, n = 1, events?: Record<string, string>): Widget {
	const def = getWidgetDefinitions(framework)[type];
	const { width, height } = def.defaultSize;
	return {
		id: `${type}-${n}`,
		type: type as WidgetType,
		name: `${type}_${n}`,
		position: { x: 10, y: 10 * n },
		size: { width, height },
		layout: { type: "place", x: 10, y: 10 * n, width, height },
		props: { ...def.defaultProps },
		zIndex: n,
		events,
	};
}

function options(overrides: Partial<GeneratorOptions> = {}): GeneratorOptions {
	return {
		className: "MainWindow",
		windowTitle: "Demo",
		windowSize: { width: 800, height: 600 },
		includeComments: true,
		isMainForm: true,
		...overrides,
	};
}

/** Imports only ever accumulate, so compare them as "all present", the rest exactly. */
function split(code: string) {
	const flat = code.replace(/^(from \S+ import) \(([^)]*)\)/gm, (_, head, names) =>
		`${head} ${names.replace(/\s+/g, " ").trim().replace(/,$/, "")}`);
	const imports = new Set<string>();
	const body: string[] = [];
	for (const line of flat.split("\n")) {
		const from = line.match(/^from (\S+) import (.*)$/);
		const plain = line.match(/^import (.*)$/);
		if (from) from[2].split(",").forEach((n) => imports.add(`${from[1]}:${n.trim()}`));
		else if (plain) imports.add(`:${plain[1].trim()}`);
		else if (line.trim() && !/^\s*#(?! @NgPyForge)/.test(line)) body.push(line); // comments are cosmetic
	}
	return { imports, body };
}

/** Header comments and docstrings are written once, so skip everything above the imports. */
function sameProgram(merged: string, fresh: string): string | null {
	const a = split(merged);
	const b = split(fresh);
	const missing = [...b.imports].filter((i) => !a.imports.has(i));
	if (missing.length) return `missing imports: ${missing.join(", ")}`;
	const start = (body: string[]) => body.findIndex((l) => /^(class |# @NgPyForge)/.test(l));
	const left = a.body.slice(start(a.body));
	const right = b.body.slice(start(b.body));
	const at = right.findIndex((l, i) => l !== left[i]);
	if (at >= 0) return `expected "${right[at]}", got "${left[at]}"`;
	return left.length > right.length ? `extra line "${left[right.length]}"` : null;
}

/** Sorts the methods: merging keeps the order a file has. */
function sortMethods(code: string): string {
	const [head, ...methods] = code.split(/^(?= {4}(?:async )?def )/m);
	const last = methods.pop() ?? "";
	const end = last.search(/^\S/m); // the main block
	const tail = end < 0 ? "" : last.slice(end);
	return [head, ...[...methods, end < 0 ? last : last.slice(0, end)].sort(), tail].join("");
}

function untouched(name: string, before: string, after: string, order = (code: string) => code) {
	const merged = merge(before, after, before);
	const problem = sameProgram(order(merged), order(after));
	check(name, problem === null, problem ?? "");
	check(`${name}: merging twice changes nothing`, merge(merged, after, after) === merged);
	sources[name] = merged;
}

for (const fw of FRAMEWORKS) {
	const generate = GENERATORS[fw];
	const empty = generate([], options());
	const types = Object.keys(getWidgetDefinitions(fw));
	const button = widget(fw, "button");

	// ── 1. untouched files ────────────────────────────────────────────────
	for (const type of types) {
		const one = generate([widget(fw, type)], options());
		untouched(`${fw}: add ${type}`, empty, one);
		untouched(`${fw}: remove ${type}`, one, empty);
	}
	// Everything an event needs has to come and go with it
	for (const type of types) {
		const events = OFFERED_EVENTS[fw](type);
		if (events.length === 0) continue;
		const handlers = Object.fromEntries(events.map((event) => [`on_${type}_1_${event}`, "print('event')"]));
		const without = generate([widget(fw, type)], options());
		const with_ = generate([widget(fw, type, 1, handlers)], options());
		untouched(`${fw}: add all events of ${type}`, without, with_, sortMethods);
		untouched(`${fw}: remove all events of ${type}`, with_, without, sortMethods);
	}
	const all = generate(types.map((t, i) => widget(fw, t, i + 1)), options());
	untouched(`${fw}: add every widget`, empty, all);

	const variants: Record<string, string> = {
		"resize window": generate([button], options({ windowSize: { width: 1234, height: 987 } })),
		"set icon": generate([button], options({ icon: ICON })),
		"add form": generate([button], options({ siblingForms: [{ className: "Dialog", pyFileName: "dialog.py" }] })),
	};
	const base = generate([button], options());
	for (const [change, code] of Object.entries(variants)) {
		untouched(`${fw}: ${change}`, base, code);
		untouched(`${fw}: undo ${change}`, code, base);
	}
	check(`${fw}: resize reaches the code`, /1234/.test(variants["resize window"]));

	const secondary = options({ className: "Dialog", isMainForm: false });
	const event = (body: string) => [widget(fw, "button", 1, { on_button_1_click: body })];
	untouched(`${fw}: add event to secondary form`, generate([button], secondary), generate(event("print('hi')"), secondary));

	untouched(`${fw}: resize secondary form`, generate([button], secondary), generate([button], { ...secondary, windowSize: { width: 321, height: 123 } }));

	// ── 2. events and user edits ──────────────────────────────────────────
	const v1 = generate(event("print('one')"), options());
	const v2 = generate(event("print('two')"), options());
	untouched(`${fw}: add event`, base, v1);
	untouched(`${fw}: change event code`, v1, v2);
	untouched(`${fw}: remove event`, v1, base);

	const edited = v1
		.replace("print('one')", "print('mine')")
		.replace(/^(import |from )/m, "import json\nfrom os import path\n$1")
		.replace("    # @NgPyForge:user-section", "    # @NgPyForge:user-section\n    def helper(self):\n        return json.dumps({'a': 1})\n");
	const kept = merge(edited, generate([...event("print('two')"), widget(fw, "label", 2)], options()), v1);
	check(`${fw}: keeps an edited handler`, kept.includes("print('mine')") && !kept.includes("print('two')"));
	check(`${fw}: keeps user methods and imports`, /def helper\(self\):\n {8}return json/.test(kept) && /^import json$/m.test(kept) && /^from os import path$/m.test(kept));
	check(`${fw}: still adds new widgets`, kept.includes("label_2"));
	sources[`${fw}: edited file`] = kept;
}

// ── 3. what users do to their files ──────────────────────────────────────────

for (const fw of FRAMEWORKS) {
	const generate = GENERATORS[fw];
	const click = (body = "print('one')") => ({ on_button_1_click: body });
	const one = generate([widget(fw, "button", 1, click())], options());
	const next = generate(
		[widget(fw, "button", 1, click()), widget(fw, "button", 2, { on_button_2_click: "print('two')" })],
		options(),
	);
	const mine = "    # @NgPyForge:user-section\n    def helper(self):\n        return 42\n";
	const withHelper = one.replace("    # @NgPyForge:user-section\n", mine);
	const inClass = (method: string) =>
		one.replace(/\n+((def main\(\):|if __name__)[\s\S]*)$/, (_, entry) => `\n\n${method}\n\n${entry}`);
	const beforeClass = (code: string) => withHelper.replace(/^(?=class MainWindow)/m, `${code}\n\n\n`);

	const edits: Record<string, string> = {
		"Windows line endings": withHelper.replace(/\n/g, "\r\n"),
		"imports of another toolkit": withHelper.replace(/^(import |from )/m, "import customtkinter\nfrom PyQt6 import QtCore\n$1"),
		"imports in a try block": beforeClass("try:\n    import numpy as np\nexcept ImportError:\n    np = None"),
		"a function above the imports": withHelper.replace(/^(# @NgPyForge:config-begin|import |from )/m, "def early():\n    return 1\n\n\n$1"),
		"another class above the form": beforeClass("class Model:\n    def on_button_2_click(self):\n        pass"),
		"a string at the left margin": inClass('    def helper(self):\n        sql = """\nSELECT *\n    def fake(self):\nFROM t\n"""\n        return sql'),
		"a list at the left margin": inClass("    def helper(self):\n        numbers = [\n1,\n2,\n]\n        return numbers"),
	};
	for (const [edit, code] of Object.entries(edits)) {
		const name = `${fw}: ${edit}`;
		const merged = merge(code, next, one);
		sources[name] = merged;
		check(`${name}: keeps the user's method`, /def helper\(self\):/.test(merged));
		check(`${name}: updates the design`, /self\.button_2 = /.test(merged));
		check(`${name}: adds the handler to the form`, merged.lastIndexOf("def on_button_2_click(") > merged.indexOf("class MainWindow"));
		check(`${name}: merging twice changes nothing`, merge(merged, next, next) === merged);
		for (const line of code.replace(/\r/g, "").split("\n").filter((l) => /^(import|from|SELECT|FROM|1,|def early|class Model)/.test(l))) {
			check(`${name}: keeps "${line}"`, merged.split("\n").includes(line));
		}
		if (/left margin/.test(edit)) {
			const body = code.slice(code.indexOf("def helper"), code.search(/^ {8}return (sql|numbers)$/m));
			check(`${name}: keeps the method in one piece`, merged.includes(body));
		}
	}

	// Handlers of earlier versions took fewer arguments than events pass.
	const short = one.replace(/(def on_button_1_click)\([^)]*\)/, "$1(self)").replace("print('one')", "print('mine')");
	const updated = merge(short, next, one);
	check(
		`${fw}: a handler gets the parameters it is called with`,
		updated.match(/def on_button_1_click\(.*/)?.[0] === one.match(/def on_button_1_click\(.*/)?.[0] && updated.includes("print('mine')"),
		updated.match(/def on_button_1_click\(.*/)?.[0],
	);

	// The list of forms had no end marker, so imports of the user can follow it.
	const forms = { siblingForms: [{ className: "Dialog", pyFileName: "dialog.py" }] };
	const design = [widget(fw, "button")];
	const legacy = generate(design, options()).replace(
		/^(?=class MainWindow)/m,
		"# Other forms in this project\nfrom dialog import Dialog\nfrom helpers import Helper\n\n",
	);
	const withForms = merge(legacy, generate(design, options(forms)), generate(design, options(forms)));
	check(`${fw}: keeps imports after the list of forms`, /^from helpers import Helper$/m.test(withForms));
	check(`${fw}: imports a form once`, withForms.match(/^from dialog import Dialog$/gm)?.length === 1);

	// Code at the left margin inside a string must arrive as it was typed.
	const text = 'sql = """\nSELECT 1\n\tFROM t\n"""';
	for (const [kind, body] of Object.entries({
		body: `${text}\nprint(sql)`,
		method: `def on_button_1_click(self, event=None):\n    ${text}\n    print(sql)`,
	})) {
		const code = generate([widget(fw, "button", 1, click(body))], options());
		sources[`${fw}: multi-line string in a ${kind}`] = code;
		check(`${fw}: multi-line string in a ${kind}`, code.includes(text));
	}
}

// Settings that older Kivy files read in their handlers
{
	const generate = GENERATORS.kivy;
	const design = [widget("kivy", "hyperlink")];
	const now = generate(design, options());
	const old = now
		.replace(/( {8})# @NgPyForge:widget-end/, '$1self.hyperlink_1_url = "https://a.b"\n$&')
		.replace(/webbrowser\.open\(.*\)/, "webbrowser.open(self.hyperlink_1_url)");
	const merged = merge(old, now, now);
	check("kivy: keeps a setting an old handler reads", merged.split("self.hyperlink_1_url").length === 3);
	check("kivy: keeps that setting on the next merge", merge(merged, now, now) === merged);
}

// Files the user moved to another Qt library, as the header of the file explains
for (const library of ["PySide6", "PyQt6"]) {
	const design = [widget("pyqt", "button")];
	const moved = GENERATORS.pyqt(design, options()).replace(/PyQt5/g, library);
	const more = GENERATORS.pyqt([...design, widget("pyqt", "table", 2), widget("pyqt", "webview", 3)], options());
	const merged = merge(moved, more, GENERATORS.pyqt(design, options()));
	check(`pyqt: a ${library} file stays one`, !/^\s*from PyQt5/m.test(merged) && merged.includes(`from ${library}.QtWebEngineWidgets import`));
}

// A window size with a position, or a computed one, is the user's.
for (const fw of ["tkinter", "customtkinter", "pyqt"] as const) {
	const custom = { tkinter: 'self.root.geometry("800x600+300+200")', customtkinter: "self.geometry(SIZE)", pyqt: "self.setGeometry(300, 200, 800, 600)" }[fw];
	const now = GENERATORS[fw]([widget(fw, "button")], options());
	const old = now.replace(/ {8}# @NgPyForge:setup-begin[\s\S]*# @NgPyForge:setup-end/, `        ${custom}`);
	check(`${fw}: keeps a window position`, merge(old, now, now).includes(custom));
}

// ── 4. compile ───────────────────────────────────────────────────────────────
const dir = mkdtempSync(join(tmpdir(), "ngpf-merge-"));
try {
	const input = join(dir, "sources.json");
	writeFileSync(input, JSON.stringify(sources));
	const program =
		"import json,sys\nfor n,c in json.load(open(sys.argv[1],encoding='utf-8')).items():\n" +
		" try: compile(c,n,'exec')\n except SyntaxError as e: print(json.dumps([n,f'{type(e).__name__}: {e.msg} (line {e.lineno})']))\n";
	const python = process.env.PYFORGE_PYTHON ?? (process.platform === "win32" ? "python" : "python3");
	const output = execFileSync(python, ["-c", program, input], { encoding: "utf-8" });
	const broken = new Map<string, string>(output.trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)));
	for (const name of Object.keys(sources)) check(`${name}: compiles`, !broken.has(name), broken.get(name));
} finally {
	rmSync(dir, { recursive: true, force: true });
}

console.log(`Merge checks: ${checks - failures.length}/${checks} passed`);
for (const failure of failures.slice(0, 40)) console.log(`  ✗ ${failure}`);
if (failures.length > 40) console.log(`  … ${failures.length - 40} more`);
process.exitCode = failures.length ? 1 : 0;
