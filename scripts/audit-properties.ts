/**
 * Property coverage audit.
 *
 * For each (framework, widget, property) triple, this script:
 *  1. Generates code with the property set to a unique sentinel value
 *  2. Generates code WITHOUT the property
 *  3. Diffs the two outputs
 *  4. Reports the property as "live" (output differs) or "ghost" (output identical)
 *
 * "Ghost" properties are exposed in the UI but have no effect on generated code —
 * users can change them but nothing happens. They are confusing and should either
 * be wired up or removed from the widget definition.
 *
 * Run with:  npm run audit:properties
 *
 * Exit code is 0 always — this is a report, not a gate. Use the JSON output
 * to track regressions.
 */

import { getWidgetDefinitions } from "../lib/types/definitions";
import { shouldIncludeProperty } from "../lib/generators/propertyCategories";
import { generateTkinterCode } from "../lib/generators/tkinter";
import { generateCustomTkinterCode } from "../lib/generators/customtkinter";
import { generatePyQtCode } from "../lib/generators/pyqt";
import { generateKivyCode } from "../lib/generators/kivy";
import { generateTogaCode } from "../lib/generators/toga";
import { generateWxPythonCode } from "../lib/generators/wxpython";
import type { Framework, Widget, PropertyDefinition, WidgetType } from "../lib/types";
import { isWidgetSupported } from "../lib/widgetCapabilities";
import { v4 as uuidv4 } from "uuid";

const FRAMEWORKS: Framework[] = [
	"tkinter",
	"customtkinter",
	"pyqt",
	"kivy",
	"toga",
	"wxpython",
];

const generators: Record<Framework, (widgets: Widget[], options: any) => string> = {
	tkinter: generateTkinterCode,
	customtkinter: generateCustomTkinterCode,
	pyqt: generatePyQtCode,
	kivy: generateKivyCode,
	toga: generateTogaCode,
	wxpython: generateWxPythonCode,
};

// Properties that are intentionally NOT generated as constructor/setter args.
// These are processed via separate machinery (style sheets, layout managers,
// event bindings, etc.) so the simple "does the value appear in output" test
// would mark them as ghost when they're really fine.
//
// We track them so the report can categorize them as "intentional" rather
// than "ghost".
const INTENTIONALLY_EXCLUDED: ReadonlySet<string> = new Set([
	// Identification
	"id",
	"name",
	"type",
	// Layout — handled by place/grid/pack
	"x",
	"y",
	"width",
	"height",
	"position",
	"size",
	"layout",
	"zIndex",
	"sizerProportion",
	"sizerFlag",
	"sizerBorder",
	"sizerAlign",
	"sizerOrientation",
	"packDirection",
	"packPadding",
	"packFlex",
	"packAlignment",
	// Events — handled separately
	"events",
	"onClick",
	"onChange",
	"onSubmit",
	// Container content — handled by child widgets
	"children",
	"items",
	"tabs",
	"columns",
	"data",
	"rows",
]);

interface PropertyAuditResult {
	framework: Framework;
	widgetType: WidgetType;
	propertyKey: string;
	propertyType: string;
	status: "live" | "ghost" | "excluded" | "unsupported";
	note?: string;
}

interface FrameworkSummary {
	framework: Framework;
	total: number;
	live: number;
	ghost: number;
	excluded: number;
	unsupported: number;
	coverage: string;
}

/** Generate a sentinel value of the right type for a property. */
function sentinelFor(prop: PropertyDefinition, salt: number): unknown {
	switch (prop.type) {
		case "text":
			return `__NGPF_AUDIT_${salt}__`;
		case "number":
			// Use a distinctive 4-digit number unlikely to collide with defaults
			return 7000 + (salt % 1000);
		case "color":
			// Distinctive hex code
			return `#abcd${(salt % 256).toString(16).padStart(2, "0")}`;
		case "boolean":
			// Flip from default
			return prop.defaultValue === true ? false : true;
		case "select":
			// Pick an option different from the default if possible
			if (prop.options && prop.options.length > 0) {
				const def = String(prop.defaultValue ?? "");
				const alt = prop.options.find((o) => String(o.value) !== def);
				return alt?.value ?? prop.options[0].value;
			}
			return `__NGPF_AUDIT_${salt}__`;
		case "array":
			return [`__NGPF_AUDIT_${salt}__`];
		case "image":
			return `__NGPF_AUDIT_IMG_${salt}__`;
		default:
			return `__NGPF_AUDIT_${salt}__`;
	}
}

/** Check whether a sentinel value appears in the generated code. */
function sentinelAppears(prop: PropertyDefinition, value: unknown, code: string): boolean {
	if (typeof value === "string") {
		return code.includes(value);
	}
	if (typeof value === "number") {
		return code.includes(String(value));
	}
	if (typeof value === "boolean") {
		// Booleans render as True/False in Python, but they could also flip another
		// flag. We do a strict check: did the Python truth/false token appear in
		// a way that wasn't there before? Caller should diff outputs instead.
		return false;
	}
	if (Array.isArray(value)) {
		return value.some((v) => typeof v === "string" && code.includes(v));
	}
	return false;
}

function buildBaseWidget(
	widgetType: WidgetType,
	defaultProps: Record<string, unknown>,
): Widget {
	return {
		id: uuidv4(),
		type: widgetType,
		name: `audit_widget`,
		position: { x: 50, y: 50 },
		size: { width: 100, height: 30 },
		layout: { type: "place" } as any,
		props: { ...defaultProps },
		zIndex: 1,
	};
}

function generateForFramework(
	framework: Framework,
	widget: Widget,
): string {
	return generators[framework]([widget], {
		className: "AuditForm",
		windowTitle: "Audit",
		windowSize: { width: 400, height: 300 },
		includeComments: false,
		isMainForm: true,
	});
}

function auditProperty(
	framework: Framework,
	widgetType: WidgetType,
	prop: PropertyDefinition,
	defaultProps: Record<string, unknown>,
	salt: number,
): PropertyAuditResult {
	// Skip framework-incompatible widgets
	if (!isWidgetSupported(framework, widgetType)) {
		return {
			framework,
			widgetType,
			propertyKey: prop.key,
			propertyType: prop.type,
			status: "unsupported",
		};
	}

	// Skip intentionally excluded properties
	if (INTENTIONALLY_EXCLUDED.has(prop.key)) {
		return {
			framework,
			widgetType,
			propertyKey: prop.key,
			propertyType: prop.type,
			status: "excluded",
			note: "intentionally handled outside generator (layout / event / id)",
		};
	}

	// If the framework's shouldIncludeProperty would skip this prop, treat
	// it as intentionally excluded (e.g., bgColor on PyQt — handled via stylesheet,
	// or size_hint_x on Kivy — overridden by absolute positioning)
	if (!shouldIncludeProperty(prop.key, framework)) {
		return {
			framework,
			widgetType,
			propertyKey: prop.key,
			propertyType: prop.type,
			status: "excluded",
			note: "framework-specific handling (stylesheet / Pack style / canvas)",
		};
	}

	// Build a baseline widget with default props (no audit prop)
	const baselineProps = { ...defaultProps };
	delete baselineProps[prop.key];
	const baselineWidget = buildBaseWidget(widgetType, baselineProps);

	let baselineCode = "";
	try {
		baselineCode = generateForFramework(framework, baselineWidget);
	} catch (e) {
		return {
			framework,
			widgetType,
			propertyKey: prop.key,
			propertyType: prop.type,
			status: "ghost",
			note: `baseline generation crashed: ${(e as Error).message.slice(0, 80)}`,
		};
	}

	// Build a probed widget with the sentinel value
	const sentinel = sentinelFor(prop, salt);
	const probedProps = { ...defaultProps, [prop.key]: sentinel };
	const probedWidget = buildBaseWidget(widgetType, probedProps);

	let probedCode = "";
	try {
		probedCode = generateForFramework(framework, probedWidget);
	} catch (e) {
		return {
			framework,
			widgetType,
			propertyKey: prop.key,
			propertyType: prop.type,
			status: "ghost",
			note: `probed generation crashed: ${(e as Error).message.slice(0, 80)}`,
		};
	}

	// Compare: does adding this prop change the generated code at all?
	const codeChanged = probedCode !== baselineCode;
	if (!codeChanged) {
		return {
			framework,
			widgetType,
			propertyKey: prop.key,
			propertyType: prop.type,
			status: "ghost",
			note: "value has no effect on generated code",
		};
	}

	// For text/image sentinels, also verify the actual value made it into the output.
	// This catches cases where the generator emits a placeholder but ignores the value.
	// NOTE: `color` is intentionally excluded — some frameworks convert hex to a native
	// representation (e.g. Kivy hex → RGBA float tuple), so the literal hex won't appear
	// even when the color is correctly applied. The `codeChanged` check above already
	// proves the color value affects the output.
	if ((prop.type === "text" || prop.type === "image") && typeof sentinel === "string") {
		if (!sentinelAppears(prop, sentinel, probedCode)) {
			return {
				framework,
				widgetType,
				propertyKey: prop.key,
				propertyType: prop.type,
				status: "ghost",
				note: "code changed but sentinel value not present",
			};
		}
	}

	return {
		framework,
		widgetType,
		propertyKey: prop.key,
		propertyType: prop.type,
		status: "live",
	};
}

function runAudit(): { results: PropertyAuditResult[]; summaries: FrameworkSummary[] } {
	const results: PropertyAuditResult[] = [];
	let salt = 0;

	for (const framework of FRAMEWORKS) {
		const definitions = getWidgetDefinitions(framework);
		for (const [widgetType, definition] of Object.entries(definitions)) {
			for (const prop of definition.properties) {
				results.push(
					auditProperty(
						framework,
						widgetType as WidgetType,
						prop,
						definition.defaultProps as Record<string, unknown>,
						salt++,
					),
				);
			}
		}
	}

	const summaries: FrameworkSummary[] = FRAMEWORKS.map((framework) => {
		const fw = results.filter((r) => r.framework === framework);
		const live = fw.filter((r) => r.status === "live").length;
		const ghost = fw.filter((r) => r.status === "ghost").length;
		const excluded = fw.filter((r) => r.status === "excluded").length;
		const unsupported = fw.filter((r) => r.status === "unsupported").length;
		const total = fw.length;
		const denom = live + ghost; // exclude intentionally-excluded and unsupported
		const coverage =
			denom > 0 ? `${Math.round((live / denom) * 100)}%` : "n/a";
		return { framework, total, live, ghost, excluded, unsupported, coverage };
	});

	return { results, summaries };
}

// ─── Main ──────────────────────────────────────────────────────────────────

const { results, summaries } = runAudit();

const RESET = "\x1b[0m";
const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const DIM = "\x1b[2m";

console.log(`\n${"━".repeat(70)}\n PROPERTY COVERAGE AUDIT\n${"━".repeat(70)}\n`);

console.log("Framework summary (live = property affects generated code, ghost = ignored):\n");
console.table(
	summaries.map((s) => ({
		Framework: s.framework,
		"Live ✓": s.live,
		"Ghost ✗": s.ghost,
		Excluded: s.excluded,
		Unsupported: s.unsupported,
		Coverage: s.coverage,
	})),
);

const ghosts = results.filter((r) => r.status === "ghost");
console.log(`\n${RED}Ghost properties (UI shows them but generator ignores them):${RESET}\n`);

// Group ghosts by framework → widget
const grouped: Record<string, Record<string, string[]>> = {};
for (const g of ghosts) {
	grouped[g.framework] ??= {};
	grouped[g.framework][g.widgetType] ??= [];
	grouped[g.framework][g.widgetType].push(g.propertyKey);
}

for (const [framework, widgets] of Object.entries(grouped)) {
	const widgetCount = Object.keys(widgets).length;
	const propCount = Object.values(widgets).reduce((s, p) => s + p.length, 0);
	console.log(`  ${YELLOW}${framework}${RESET} (${widgetCount} widgets, ${propCount} ghost properties)`);
	for (const [widget, props] of Object.entries(widgets)) {
		console.log(`    ${widget}: ${props.join(", ")}`);
	}
}

const totalGhosts = ghosts.length;
const totalLive = results.filter((r) => r.status === "live").length;
const overallCoverage =
	totalLive + totalGhosts > 0
		? Math.round((totalLive / (totalLive + totalGhosts)) * 100)
		: 0;

console.log(`\n${"━".repeat(70)}`);
console.log(
	`Overall: ${GREEN}${totalLive} live${RESET} + ${RED}${totalGhosts} ghost${RESET} = ${overallCoverage}% coverage`,
);
console.log(`${DIM}(excluded and unsupported properties not counted)${RESET}\n`);

// Always exit 0 — this is a report, not a gate.
process.exit(0);
