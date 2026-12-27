/**
 * Seeded, valid-by-construction random project generator for the fuzz harness.
 *
 * Every project it produces is one a user could actually build in the designer:
 * only framework-supported widgets, property values within each PropertyDefinition's
 * type/range/options, valid container nesting (acyclic, container-only parents), and
 * 1 main + 0..N secondary forms. So a runtime failure reflects a REAL user-reachable
 * state — a generator/capability bug — not an impossible input.
 *
 * Deterministic: same seed → same project (replay failures with --seed).
 */
import { getWidgetDefinitions } from "../../lib/types/definitions";
import { isWidgetSupported } from "../../lib/widgetCapabilities";
import { migrateWidgetLayouts } from "../../lib/migration/layoutMigration";
import { toPyClassName, toPyIdentifier } from "../../lib/pythonNames";
import type {
	Framework,
	Widget,
	WidgetType,
	PropertyDefinition,
	FormWithWidgets,
} from "../../lib/types";

export const FRAMEWORKS: Framework[] = [
	"tkinter",
	"customtkinter",
	"pyqt",
	"kivy",
	"toga",
	"wxpython",
];

// Containers may parent other widgets (mirrors widgetStore CONTAINER_TYPES).
const CONTAINER_TYPES = new Set([
	"frame",
	"labelframe",
	"notebook",
	"scrollframe",
	"panedwindow",
]);

// ─── Seeded PRNG (mulberry32) ────────────────────────────────────────────────
export type Rng = () => number;
export function makeRng(seed: number): Rng {
	let a = seed >>> 0;
	return function () {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
const int = (r: Rng, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T>(r: Rng, xs: T[]): T => xs[Math.floor(r() * xs.length)];
const chance = (r: Rng, p: number) => r() < p;

// Messy, user-plausible names that are NOT valid Python identifiers — used to
// exercise the identifier sanitization (rename + form names + generator backstop).
const MESSY_NAMES = [
	"my button", "Save As", "2nd", "class", "def", "import", "my-widget",
	"button #1", "café", "  ", "", "lambda", "print", "123abc", "name.with.dots",
	"UPPER CASE", "tab\tname", "return",
];
/** Sometimes return a messy name, else a safe default — to test sanitization. */
const maybeMessyName = (r: Rng, fallback: string) =>
	chance(r, 0.3) ? pick(r, MESSY_NAMES) : fallback;

// ─── Random valid property value honoring PropertyDefinition.type ────────────
function randomString(r: Rng): string {
	const words = ["Hello", "World", "Item", "Label", "OK", "Cancel", "Value", "Test", "Data"];
	let s = pick(r, words);
	if (chance(r, 0.3)) s += ` ${pick(r, words)}`;
	// Occasionally include realistic chars that exercise the generator's string
	// escaping (a user could type these in a label/title) — but nothing like a
	// filesystem path that only makes sense in a structured field.
	if (chance(r, 0.12)) s += ` "${pick(r, words)}"`;
	if (chance(r, 0.08)) s += ` (x=${int(r, 0, 9)})`;
	return s;
}
function randomHex(r: Rng): string {
	const h = () => int(r, 0, 255).toString(16).padStart(2, "0");
	return `#${h()}${h()}${h()}`;
}
function randomValueForProp(r: Rng, prop: PropertyDefinition): unknown {
	switch (prop.type) {
		case "text":
			return randomString(r);
		case "number": {
			const lo = typeof prop.min === "number" ? prop.min : 0;
			const hi = typeof prop.max === "number" ? prop.max : 100;
			return lo <= hi ? int(r, lo, hi) : lo;
		}
		case "color":
			return randomHex(r);
		case "select": {
			const opts = prop.options ?? [];
			return opts.length ? pick(r, opts).value : prop.defaultValue;
		}
		case "boolean":
			return chance(r, 0.5);
		case "array":
			return Array.from({ length: int(r, 1, 3) }, () => randomString(r));
		case "image":
			return prop.defaultValue; // skip — user-asset paths aren't generator bugs
		default:
			return prop.defaultValue;
	}
}

// ─── Random widget ───────────────────────────────────────────────────────────
function supportedTypes(framework: Framework): WidgetType[] {
	const defs = getWidgetDefinitions(framework);
	return (Object.keys(defs) as WidgetType[]).filter((t) => isWidgetSupported(framework, t));
}

// Text properties that are NOT free-form display strings — a real user enters a
// constrained value here (a valid method name, a font/cursor name, a dimension),
// so feeding them random prose is not a user-reachable state. We leave these at
// their (valid) default. [Generator-hardening for junk input is tracked separately.]
const SKIP_TEXT_KEYS = new Set([
	// handler / identifier props (the Event editor produces valid method names)
	"command", "callback", "handler", "validateCommand",
	"onClick", "onChange", "onSelect", "onClose", "onSubmit", "onToggle",
	// Python-identifier props (used verbatim as a variable / attribute name)
	"variable", "textvariable", "textVariable",
	// dimension / format-specific text props
	"text_size", "textSize", "scrollRegion", "scrollregion", "cursor",
	"fontFamily", "fontName", "font_name", "font",
]);
// Text props that expect a comma-separated list — give a realistic one.
const COMMA_LIST_KEYS = new Set(["columns", "headings", "sections", "values", "items", "options", "menus"]);

function shouldRandomize(key: string, type: string): "skip" | "comma-list" | "value" {
	if (type === "text") {
		if (/^on[A-Z]/.test(key) || SKIP_TEXT_KEYS.has(key)) return "skip";
		if (COMMA_LIST_KEYS.has(key)) return "comma-list";
	}
	return "value";
}

function randomWidget(
	r: Rng,
	framework: Framework,
	type: WidgetType,
	name: string,
	canvas: { width: number; height: number },
): Widget {
	const defs = getWidgetDefinitions(framework);
	const def = defs[type];
	const size = {
		width: Math.max(20, (def?.defaultSize?.width ?? 100) + int(r, -10, 40)),
		height: Math.max(16, (def?.defaultSize?.height ?? 30) + int(r, -6, 30)),
	};
	const position = {
		x: int(r, 0, Math.max(0, canvas.width - size.width)),
		y: int(r, 0, Math.max(0, canvas.height - size.height)),
	};

	const props: Record<string, unknown> = { ...(def?.defaultProps ?? {}) };
	for (const prop of def?.properties ?? []) {
		// Skip layout-category props (handled by the layout system) and only
		// override a random subset of the rest with valid values.
		if (prop.category === "layout") continue;
		if (!chance(r, 0.55)) continue;
		const mode = shouldRandomize(prop.key, prop.type);
		if (mode === "skip") continue; // leave the valid default
		if (mode === "comma-list") {
			props[prop.key] = Array.from({ length: int(r, 2, 3) }, (_, i) => `Col${i + 1}`).join(",");
			continue;
		}
		props[prop.key] = randomValueForProp(r, prop);
	}

	return {
		id: `id_${name}`,
		type,
		name,
		position,
		size,
		// layout filled in by migrateWidgetLayouts below
		props,
		zIndex: 1,
	} as unknown as Widget;
}

// ─── Random form (widgets + container nesting) ───────────────────────────────
function randomFormWidgets(
	r: Rng,
	framework: Framework,
	canvas: { width: number; height: number },
): Widget[] {
	const types = supportedTypes(framework);
	if (types.length === 0) return [];
	const containerTypes = types.filter((t) => CONTAINER_TYPES.has(t));

	const count = int(r, 1, 12);
	const widgets: Widget[] = [];
	for (let i = 0; i < count; i++) {
		// Bias a few widgets toward containers so nesting gets exercised.
		const type =
			containerTypes.length && chance(r, 0.2) ? pick(r, containerTypes) : pick(r, types);
		// Sometimes give widgets messy (invalid-identifier) names to exercise the
		// generator's normalizeWidgetNames backstop.
		const w = randomWidget(r, framework, type, maybeMessyName(r, `w${i}`), canvas);
		w.id = `w_${i}`; // unique id regardless of (possibly duplicate) display name
		widgets.push(w);
	}

	// Acyclic container nesting: a widget may be parented only to an EARLIER
	// container widget (index < own index) → no cycles by construction.
	for (let i = 1; i < widgets.length; i++) {
		const earlierContainers = widgets
			.slice(0, i)
			.filter((w) => CONTAINER_TYPES.has(w.type));
		if (earlierContainers.length && chance(r, 0.35)) {
			widgets[i].parentId = pick(r, earlierContainers).id;
		}
	}

	return migrateWidgetLayouts(widgets);
}

// ─── Random project ──────────────────────────────────────────────────────────
export interface RandomProject {
	framework: Framework;
	canvasSize: { width: number; height: number };
	forms: FormWithWidgets[];
}

export function randomProject(
	r: Rng,
	opts: { framework?: Framework } = {},
): RandomProject {
	const framework = opts.framework ?? pick(r, FRAMEWORKS);
	const canvasSize = {
		width: int(r, 320, 1000),
		height: int(r, 240, 760),
	};

	const secondaryCount = int(r, 0, 3);
	const forms: FormWithWidgets[] = [];

	// Main form.
	forms.push({
		form: {
			id: "form_main",
			name: "Main",
			className: "MainWindow",
			isMain: true,
			canvasSize,
			pyFileName: "main.py",
		},
		widgets: randomFormWidgets(r, framework, canvasSize),
	});

	// Secondary forms. Names may be messy; derive className/pyFileName through the
	// SAME sanitizers the app uses (addFormToProject), with dedup, so class def +
	// filename + cross-form imports stay valid and consistent.
	const usedClasses = new Set(["MainWindow"]);
	const usedFiles = new Set(["main.py"]);
	for (let i = 1; i <= secondaryCount; i++) {
		const displayName = maybeMessyName(r, `Dialog${i}`);
		let className = toPyClassName(displayName, "Form");
		for (let n = 2; usedClasses.has(className); n++) className = `${toPyClassName(displayName, "Form")}${n}`;
		usedClasses.add(className);
		const base = toPyIdentifier(displayName, "form");
		let pyFileName = `${base}.py`;
		for (let n = 2; usedFiles.has(pyFileName); n++) pyFileName = `${base}_${n}.py`;
		usedFiles.add(pyFileName);
		forms.push({
			form: {
				id: `form_${i}`,
				name: displayName || `Dialog${i}`,
				className,
				isMain: false,
				canvasSize,
				pyFileName,
			},
			widgets: randomFormWidgets(r, framework, canvasSize),
		});
	}

	return { framework, canvasSize, forms };
}
