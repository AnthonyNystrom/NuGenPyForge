/**
 * Property coverage audit: does every property the Property panel offers change
 * the generated code?
 *
 * Each property of each widget is set to several valid values. It is "live"
 * when they lead to different code — with the widget's default properties or,
 * for one that only matters together with another (an image's position, a
 * disabled colour), with one other property changed as well. Otherwise it is a
 * "ghost": the user can edit it and nothing happens. Choices that produce the
 * same code as another choice are listed separately.
 *
 * Run with: npm run audit:properties [-- --framework=tkinter,pyqt]
 * Exits with 1 when there are ghosts that EXPECTED doesn't explain.
 */
import { GENERATORS } from "../lib/formCodegen";
import type { Framework, PropertyDefinition, Widget, WidgetType } from "../lib/types";
import { getWidgetDefinitions } from "../lib/types/definitions";
import { isWidgetSupported } from "../lib/widgetCapabilities";

/** Position, size and name are not read from the props. */
const NOT_PROPS = new Set(["x", "y", "width", "height", "id", "name"]);

/** Ghosts that are right as they are: "framework.widget.property" → why. */
const EXPECTED: Record<string, string> = {
	"wxpython.radio.variable": "groups radio buttons, so it only shows with two of them",
};

const PIXEL =
	"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

/** Text properties that need a certain format; anything else is free text. */
const TEXT_VALUES: Record<string, unknown[]> = {
	filetypes: ["*.txt", "*.png *.jpg"],
	scrollregion: ["0,0,300,300", "0,0,500,500"],
	cursor: ["hand2", "watch"],
	command: ["save_file", "open_file"],
	variable: ["choice_a", "choice_b"],
	url: ["https://example.com/a", "https://example.com/b"],
	columns: ["A, B", "C, D, E"],
	values: ["A, B", "C, D, E"],
	fontFamily: ["Courier New", "Times New Roman"],
	geometry: ["300x200", "500x400"],
	validators: ["Email", "MinLength(3)"],
	fileTypes: ["png, jpg", "txt"],
	minDate: ["2024-01-31", "2025-06-01"],
	maxDate: ["2030-01-31", "2031-06-01"],
};

function probeValues(prop: PropertyDefinition): unknown[] {
	switch (prop.type) {
		case "number":
			return [1, 2, 3, 7, 20, 45, 120, 0, -1];
		case "color":
			return ["#ab12cd", "#12cdab"];
		case "boolean":
			return [true, false];
		case "select":
			return (prop.options ?? []).map((option) => option.value);
		case "array":
			return [["First"], ["Second", "Third"]];
		case "image":
			return [PIXEL, "picture.png"];
		default:
			return TEXT_VALUES[prop.key] ?? ["First text", "Second text"];
	}
}

type Layout = Widget["layout"];
const LAYOUTS: Layout[] = [
	{ type: "place", x: 50, y: 50, width: 100, height: 30 },
	{ type: "pack", side: "top" },
	{ type: "grid", row: 0, column: 0 },
];

function generate(framework: Framework, type: WidgetType, props: Widget["props"], layout: Layout): string {
	const widget: Widget = {
		id: "w",
		type,
		name: "audit_widget",
		position: { x: 50, y: 50 },
		size: { width: 100, height: 30 },
		layout,
		props,
		zIndex: 1,
	};
	return GENERATORS[framework]([widget], {
		className: "AuditForm",
		windowTitle: "Audit",
		windowSize: { width: 400, height: 300 },
		includeComments: false,
		isMainForm: true,
	});
}

/** Defaults first, then with one other property changed, then in other layouts. */
function* contexts(defaults: Widget["props"], properties: PropertyDefinition[], key: string): Generator<[Widget["props"], Layout]> {
	yield [defaults, LAYOUTS[0]];
	for (const other of properties) {
		if (other.key === key) continue;
		const values = other.type === "select" || other.type === "boolean" ? probeValues(other) : probeValues(other).slice(0, 1);
		for (const value of values) yield [{ ...defaults, [other.key]: value }, LAYOUTS[0]];
	}
	yield [defaults, LAYOUTS[1]];
	yield [defaults, LAYOUTS[2]];
}

interface Audit {
	status: "live" | "ghost";
	/** Choices that lead to the same code as another one. */
	same: unknown[][];
}

function audit(framework: Framework, type: WidgetType, prop: PropertyDefinition): Audit {
	const definition = getWidgetDefinitions(framework)[type];
	const values = probeValues(prop);
	for (const [props, layout] of contexts(definition.defaultProps, definition.properties, prop.key)) {
		const byCode = new Map<string, unknown[]>();
		for (const value of values) {
			const code = generate(framework, type, { ...props, [prop.key]: value }, layout);
			byCode.set(code, [...(byCode.get(code) ?? []), value]);
		}
		if (byCode.size < 2) continue;
		return { status: "live", same: prop.type === "select" ? [...byCode.values()].filter((group) => group.length > 1) : [] };
	}
	return { status: "ghost", same: [] };
}

const only = process.argv.find((a) => a.startsWith("--framework="))?.split("=")[1].split(",");
const summary: Record<string, unknown>[] = [];
const ghosts: string[] = [];
const expected: string[] = [];
const same: string[] = [];

for (const framework of (Object.keys(GENERATORS) as Framework[]).filter((fw) => !only || only.includes(fw))) {
	const count = { live: 0, ghost: 0, expected: 0 };
	for (const [type, definition] of Object.entries(getWidgetDefinitions(framework))) {
		if (!isWidgetSupported(framework, type as WidgetType)) continue;
		const missing: string[] = [];
		for (const prop of definition.properties.filter((p) => !NOT_PROPS.has(p.key))) {
			const result = audit(framework, type as WidgetType, prop);
			const id = `${framework}.${type}.${prop.key}`;
			if (result.status === "live") count.live++;
			else if (EXPECTED[id]) {
				count.expected++;
				expected.push(`${id}: ${EXPECTED[id]}`);
			} else {
				count.ghost++;
				missing.push(prop.key);
			}
			for (const group of result.same) same.push(`${id}: ${group.map(String).join(" = ")}`);
		}
		if (missing.length > 0) ghosts.push(`${framework}.${type}: ${missing.join(", ")}`);
	}
	const coverage = Math.round((count.live / Math.max(1, count.live + count.ghost)) * 100);
	summary.push({ Framework: framework, Live: count.live, Ghost: count.ghost, Expected: count.expected, Coverage: `${coverage}%` });
}

console.log("Properties that change the generated code (live) or don't (ghost):");
console.table(summary);
const print = (title: string, lines: string[]) => {
	if (lines.length > 0) console.log(`\n${title}\n${lines.map((line) => `  ${line}`).join("\n")}`);
};
print("Ghosts:", ghosts);
print("Without effect on purpose:", expected);
print("Choices that produce the same code:", same);
process.exitCode = ghosts.length > 0 ? 1 : 0;
