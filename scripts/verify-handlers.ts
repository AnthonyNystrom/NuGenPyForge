/**
 * Runs generated event code instead of only reading it.
 *
 * Every widget × event the Event Editor offers, every prebuilt handler and a
 * set of awkward designs is generated, handed to a Python probe that builds the
 * window without showing it, and — where the probe can simulate the event —
 * fires it and checks that the handler ran.
 *
 * Run with: npx tsx scripts/verify-handlers.ts [--quick] [--framework=tkinter]
 *
 * Probes live in scripts/lib/handler-probes/<framework>.py. They read a JSON
 * list of cases and print one JSON line { id, ok, error?, fired? } per case;
 * fired is null when the probe can't simulate the event.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";

import { generateEventHandlerCode, getHandlersForWidget } from "../lib/eventHandlers";
import { GENERATORS } from "../lib/formCodegen";
import { projectTemplates } from "../lib/templates";
import type { Framework, Widget, WidgetType } from "../lib/types";
import { getWidgetDefinitions } from "../lib/types/definitions";
import { isWidgetSupported } from "../lib/widgetCapabilities";
import { OFFERED_EVENTS } from "./lib/offeredEvents";
import { resolvePython, withoutBrowser } from "./lib/runtimeRunner";

interface Case {
	id: string;
	code: string;
	className: string;
	isMain: boolean;
	/** Method the class must have. */
	expect: string | null;
	fire: { widget: string; event: string } | null;
	/** The handler only has to run without an error; it doesn't report a hit. */
	noHit?: boolean;
}

interface Result {
	id: string;
	ok: boolean;
	error?: string;
	fired?: boolean | null;
}

const quick = process.argv.includes("--quick");
const only = process.argv.find((a) => a.startsWith("--framework="))?.split("=")[1].split(",");
const PIXEL =
	"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
/** Events of the prebuilt handlers that aren't for a widget's main one. */
const HANDLER_EVENTS: Record<string, string[]> = {
	"text-key-press": ["key_press", "key_down"],
	"listbox-double-click": ["double_click", "itemDoubleClicked", "listbox_dclick", "activate", "touch_down"],
	"treeview-expand": ["expand", "itemExpanded"],
	"canvas-draw": ["configure", "resize", "drag"],
	"table-sort": ["table_sort", "sectionClicked", "grid_label_left_click", "activate", "touch_down"],
	"frame-configure": ["configure", "resize", "size"],
	"entry-focus-lost": ["focus_out", "blur", "editingFinished"],
};
/** Widgets the prebuilt handlers expect besides their own. */
const HANDLER_TARGETS: Record<string, string> = {
	data_table: "table",
	notebook_widget: "notebook",
	progress_bar: "progressbar",
	text_widget: "textarea",
	target_widget: "textarea",
	value_label: "label",
};
/** HITS is a list the probe puts into the module's globals. */
const HIT = "HITS.append(1)";

function widget(framework: Framework, type: string, name: string, extra: Partial<Widget> = {}): Widget {
	const def = getWidgetDefinitions(framework)[type];
	const { width, height } = def?.defaultSize ?? { width: 120, height: 30 };
	return {
		id: name,
		type: type as WidgetType,
		name,
		position: { x: 20, y: 20 },
		size: { width, height },
		layout: { type: "place", x: 20, y: 20, width, height },
		zIndex: 1,
		...extra,
		props: { ...def?.defaultProps, ...extra.props },
	};
}

function build(framework: Framework, id: string, widgets: Widget[], rest: Partial<Case> = {}): Case {
	const className = rest.className ?? "MainWindow";
	const isMain = rest.isMain ?? true;
	const code = GENERATORS[framework](widgets, {
		className,
		windowTitle: "Probe",
		windowSize: { width: 640, height: 480 },
		includeComments: true,
		isMainForm: isMain,
	});
	return { id, code, className, isMain, expect: rest.expect ?? null, fire: rest.fire ?? null, noHit: rest.noHit };
}

function casesFor(framework: Framework): Case[] {
	const cases: Case[] = [];
	const types = Object.keys(getWidgetDefinitions(framework)).filter((t) => isWidgetSupported(framework, t as WidgetType));

	for (const type of types) {
		cases.push(build(framework, `${type}: no events`, [widget(framework, type, "w1")]));
		const events = OFFERED_EVENTS[framework](type);
		for (const [i, event] of events.entries()) {
			if (quick && i > 1) break;
			const handler = `on_w1_${event}`;
			// Timers fire quickly, and dialogs offer the answer the event is about.
			const props = type === "timer" ? { interval: 1, running: true } : {};
			cases.push(
				build(framework, `${type}.${event}`, [widget(framework, type, "w1", { events: { [handler]: HIT }, props })], {
					expect: handler,
					fire: { widget: "w1", event },
				}),
			);
		}
		// All events at once: they share command options and bindings.
		const all = Object.fromEntries(events.map((event) => [`on_w1_${event}`, HIT]));
		cases.push(build(framework, `${type}: every event`, [widget(framework, type, "w1", { events: all })]));
		if (events.length === 0) continue;
		for (const handler of getHandlersForWidget(type)) {
			if (quick) break;
			const event = HANDLER_EVENTS[handler.id]?.find((name) => events.includes(name)) ?? events[0];
			const name = `on_w1_${event}`;
			// Handlers that report every error to the user must not hide it from this test.
			const code = generateEventHandlerCode(handler, "w1", framework).replaceAll("except Exception", "except KeyboardInterrupt");
			const targets = Object.entries(HANDLER_TARGETS)
				.filter(([target, kind]) => code.includes(target) && types.includes(kind))
				.map(([target, kind]) => widget(framework, kind, target));
			cases.push(
				build(framework, `${type} + "${handler.name}"`, [widget(framework, type, "w1", { events: { [name]: code } }), ...targets], {
					expect: name,
					fire: { widget: "w1", event },
					noHit: true,
				}),
			);
		}
	}

	// ── Handler code as people write it ─────────────────────────────────────
	const buttonEvent = OFFERED_EVENTS[framework]("button")[0];
	const buttonHandler = `on_w1_${buttonEvent}`;
	const bodies: Record<string, string> = {
		"comment only": "# TODO: write this later",
		"helper function in the body": `def double(x):\n    return x * 2\n${HIT}\nprint(double(2))`,
		"method under another name": `def on_something_else(self, *args, **kwargs):\n    ${HIT}`,
		"helper before the method": `import re\ndef valid(text):\n    return bool(re.match(".", text))\n\ndef ${buttonHandler}(self, *args, **kwargs):\n    if valid("a"):\n        ${HIT}`,
		"indented body": `    if True:\n        ${HIT}\n    else:\n        pass`,
	};
	for (const [name, code] of Object.entries(bodies)) {
		cases.push(
			build(framework, `button code: ${name}`, [widget(framework, "button", "w1", { events: { [buttonHandler]: code } })], {
				expect: buttonHandler,
				fire: code.includes(HIT) ? { widget: "w1", event: buttonEvent } : null,
			}),
		);
	}

	// ── Awkward designs ─────────────────────────────────────────────────────
	const size = { width: 100, height: 30 };
	const nasty = `it's "quoted" \\ <b>&`;
	const designs: Record<string, Widget[]> = {
		"pack and grid mixed": [
			widget(framework, "button", "a", { layout: { type: "pack", side: "top" } }),
			widget(framework, "button", "b", { layout: { type: "pack", side: "left" } }),
			widget(framework, "label", "c", { layout: { type: "grid", row: 0, column: 1 } }),
		],
		"grid": [0, 1, 2].map((i) =>
			widget(framework, "button", `g${i}`, { layout: { type: "grid", row: i, column: i, padx: 4, sticky: "nsew" } }),
		),
		"uploaded images": [
			widget(framework, "button", "a", { props: { image: PIXEL, icon: PIXEL, imageSrc: PIXEL } }),
			widget(framework, "label", "b", { props: { image: PIXEL, pixmap: PIXEL, imageSrc: PIXEL } }),
			widget(framework, "image", "c", { props: { imageSrc: PIXEL }, size }),
			widget(framework, "image", "d", { props: { imageSrc: "missing file.png" }, size }),
		],
		"quotes in every text": types
			.filter((t) => t !== "menubar" || framework !== "toga")
			.map((t, i) => {
				const def = getWidgetDefinitions(framework)[t];
				const props = Object.fromEntries(
					def.properties.filter((p) => p.type === "text" && !/command|variable|geometry|url/i.test(p.key)).map((p) => [p.key, nasty]),
				);
				return widget(framework, t, `t${i}`, { props });
			}),
		"command and variable typed as code": [
			widget(framework, "button", "a", { props: { command: "save()" } }),
			widget(framework, "checkbox", "b", { props: { command: "self.save", variable: "my var" } }),
			widget(framework, "radio", "c", { props: { variable: "self.choice" } }),
		],
		"empty lists": types
			.filter((t) => ["combobox", "listbox", "optionmenu", "segmentedbutton", "checklistbox"].includes(t))
			.map((t, i) => widget(framework, t, `e${i}`, { props: { values: [], items: [] } as never })),
		"every widget": types.map((t, i) => widget(framework, t, `w${i}`)),
	};
	for (const [name, widgets] of Object.entries(designs)) cases.push(build(framework, `design: ${name}`, widgets));
	const secondary = types.map((t, i) => widget(framework, t, `w${i}`));
	cases.push(build(framework, "design: every widget in a second form", secondary, { className: "Dialog", isMain: false }));

	for (const template of projectTemplates.filter((t) => t.framework === framework)) {
		if (quick || !template.widgets) continue;
		cases.push(build(framework, `template: ${template.name}`, template.widgets));
	}
	return cases;
}

function runShard(python: string, framework: Framework, cases: Case[], file: string): Promise<Result[]> {
	writeFileSync(file, JSON.stringify(cases));
	return new Promise((resolve) => {
		const probe = join(__dirname, "lib", "handler-probes", `${framework}.py`);
		const { command, args, env } = withoutBrowser(python, [probe, file]);
		const child = spawn(command, args, { cwd: tmpdir(), env, stdio: ["ignore", "pipe", "pipe"] });
		const timer = setTimeout(() => child.kill("SIGKILL"), 180_000);
		let stdout = "";
		let stderr = "";
		child.stdout.on("data", (d) => (stdout += d));
		child.stderr.on("data", (d) => (stderr += d));
		child.on("error", (error) => (stderr += error.message));
		// A clipboard helper started by a toolkit can outlive the probe and keep its output open.
		child.on("exit", () =>
			setTimeout(() => {
				child.stdout.destroy();
				child.stderr.destroy();
			}, 1000).unref(),
		);
		child.on("close", (code) => {
			clearTimeout(timer);
			const results = new Map<string, Result>();
			for (const line of stdout.split("\n")) {
				if (!line.startsWith('{"id"')) continue; // handlers may print, too
				const result = JSON.parse(line) as Result;
				results.set(result.id, result);
			}
			const reason = stderr.trim().split("\n").at(-1) || `probe ended with code ${code}`;
			let crashed = false;
			resolve(
				cases.map(({ id }) => {
					const result = results.get(id);
					if (result) return result;
					const error = crashed ? "not run: the probe had crashed" : `probe crashed: ${reason}`;
					crashed = true;
					return { id, ok: false, error };
				}),
			);
		});
	});
}

async function main() {
	const python = resolvePython(process.env.PYFORGE_PYTHON);
	const frameworks = (Object.keys(GENERATORS) as Framework[]).filter((fw) => !only || only.includes(fw));
	const dir = mkdtempSync(join(tmpdir(), "ngpf-handlers-"));
	let failures = 0;
	try {
		for (const framework of frameworks) {
			if (!existsSync(join(__dirname, "lib", "handler-probes", `${framework}.py`))) {
				console.log(`${framework}: no probe`);
				failures++;
				continue;
			}
			const started = Date.now();
			const cases = casesFor(framework);
			const shards = Math.max(1, Math.min(6, availableParallelism() - 2, Math.ceil(cases.length / 25)));
			const parts = Array.from({ length: shards }, (_, i) => cases.filter((_, j) => j % shards === i));
			const results = (
				await Promise.all(parts.map((part, i) => runShard(python, framework, part, join(dir, `${framework}-${i}.json`))))
			).flat();

			const broken = results.filter((r) => !r.ok);
			const noHit = new Set(cases.filter((c) => c.noHit).map((c) => c.id));
			const silent = results.filter((r) => r.ok && r.fired === false && !noHit.has(r.id));
			const fired = results.filter((r) => r.fired === true).length;
			const unknown = cases.filter((c) => c.fire && results.find((r) => r.id === c.id && r.ok && r.fired == null)).length;
			failures += broken.length + silent.length;
			console.log(
				`${framework}: ${results.length - broken.length}/${results.length} built, ${fired} events ran their handler, ` +
					`${silent.length} didn't, ${unknown} can't be simulated (${((Date.now() - started) / 1000).toFixed(0)}s)`,
			);
			const groups = new Map<string, string[]>();
			for (const r of broken) groups.set(r.error ?? "failed", [...(groups.get(r.error ?? "failed") ?? []), r.id]);
			if (silent.length > 0) groups.set("handler did not run", silent.map((r) => r.id));
			for (const [error, ids] of groups) {
				console.log(`  ✗ ${error}\n      ${ids.slice(0, 8).join(", ")}${ids.length > 8 ? ` … ${ids.length - 8} more` : ""}`);
			}
		}
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
	process.exitCode = failures ? 1 : 0;
}

main();
