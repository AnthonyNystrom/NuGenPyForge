/**
 * Merge freshly generated code into a file the user may have edited.
 *
 * Generated code lives in named regions. On every designer sync the regions are
 * replaced; everything else in the file belongs to the user and is preserved.
 *
 *   # @NgPyForge:config-begin / -end   module-level setup (Kivy window size)
 *   # @NgPyForge:forms-begin  / -end   imports of the project's other forms
 *   # @NgPyForge:setup-begin  / -end   window size and icon
 *   # @NgPyForge:widget-begin / -end   widget creation
 *   # @NgPyForge:user-section          event handlers start here
 *
 * Three things outside the regions are also maintained:
 *   - top-level imports: names the new code needs are added, never removed
 *   - handler stubs: added to the form's class when missing, and given the
 *     parameters they are now called with
 *   - handlers the user has not touched: updated (or removed) to match the
 *     Event Editor. "Not touched" means identical to `previousGenerated`.
 */

import { compatibleParameters } from "./generators/handlers";
import { continuations } from "./pythonSource";

export const WIDGET_BEGIN = "        # @NgPyForge:widget-begin";
export const WIDGET_END = "        # @NgPyForge:widget-end";
export const USER_CODE_MARKER = "    # @NgPyForge:user-section";

export type RegionName = "config" | "forms" | "setup" | "widget";

/** Wrap lines in a region that is regenerated on every designer sync. */
export function region(name: RegionName, body: string[], indent = ""): string[] {
	return [
		`${indent}# @NgPyForge:${name}-begin`,
		...body,
		`${indent}# @NgPyForge:${name}-end`,
	];
}

/** Whether a file has the markers the designer needs to update it. */
export function isDesignerManaged(code: string): boolean {
	return /^\s*# @NgPyForge:(widget-begin|user-section)$/m.test(code);
}

export function mergeGeneratedWithUserCode(
	existingCode: string | undefined,
	newCode: string,
	previousGenerated?: string,
): string {
	if (!existingCode || !existingCode.trim()) return newCode;

	const existing = existingCode.split(/\r\n?|\n/);
	const fresh = newCode.split("\n");
	let lines = existing;
	const oldWidgets = findRegion(lines, "widget");
	const newWidgets = findRegion(fresh, "widget");

	if (oldWidgets && newWidgets) {
		lines = replaceWidgetRegion(lines, fresh, previousGenerated?.split("\n"));
	} else {
		// Files from before region markers only have the user-section marker:
		// take everything above it from the new code, everything below from the user.
		const oldUser = lines.indexOf(USER_CODE_MARKER);
		const newUser = fresh.indexOf(USER_CODE_MARKER);
		if (newUser < 0) return newCode;
		// No markers at all: this is hand-written code (or the user removed the
		// markers), so there is nothing here the designer may replace.
		if (oldUser < 0) return existingCode;
		lines = [...fresh.slice(0, newUser + 1), ...lines.slice(oldUser + 1)];
	}

	lines = replaceSetupRegion(lines, fresh);
	lines = replaceConfigRegion(lines, fresh);
	lines = replaceFormsRegion(lines, fresh);
	lines = mergeImports(lines, existing, fresh);
	lines = addOptionalImports(lines, fresh);
	lines = repairLegacyCode(lines);
	lines = mergeHandlers(lines, fresh, previousGenerated?.split("\n"));
	return lines.join("\n");
}

// ── Regions ──────────────────────────────────────────────────────────────────

interface Range {
	/** Index of the first line (the begin marker for regions). */
	start: number;
	/** Index just past the last line. */
	end: number;
}

function findRegion(lines: string[], name: RegionName): Range | null {
	const start = lines.findIndex((l) => l.trim() === `# @NgPyForge:${name}-begin`);
	if (start < 0) return null;
	const length = lines
		.slice(start)
		.findIndex((l) => l.trim() === `# @NgPyForge:${name}-end`);
	return length < 0 ? null : { start, end: start + length + 1 };
}

function splice(lines: string[], range: Range, replacement: string[]): string[] {
	return [...lines.slice(0, range.start), ...replacement, ...lines.slice(range.end)];
}

function replaceWidgetRegion(lines: string[], fresh: string[], previous: string[] = []): string[] {
	const target = findRegion(lines, "widget")!;
	const source = findRegion(fresh, "widget")!;
	// Older files declare checkbox/radio variables in __init__, where the user may
	// have given them an initial value. Don't overwrite those.
	const before = lines.slice(0, target.start).join("\n");
	const body = fresh.slice(source.start, source.end).filter((line) => {
		const variable = line.match(/^ {8}self\.(\w+) = c?tk\.(?:Boolean|String)Var\(\)$/);
		return !variable || !new RegExp(`^ {8}self\\.${variable[1]} = `, "m").test(before);
	});

	// Older versions kept settings such as `self.link_1_url` that are no longer
	// generated. Handlers in this file may still read them.
	const rest = [...lines.slice(0, target.start), ...lines.slice(target.end)].join("\n");
	const generated = [...previous, ...body].join("\n");
	const settings = lines.slice(target.start, target.end).filter((line) => {
		const name = line.match(/^ {8}self\.(\w+) = (?:-?[\d.]+|True|False|"[^"]*"|list\([^()]*\([^()]*\)\))$/)?.[1];
		return (
			name &&
			new RegExp(`\\bself\\.${name}\\b`).test(rest) &&
			!new RegExp(`^\\s*self\\.${name}\\s*=[^=]`, "m").test(generated)
		);
	});
	return splice(lines, target, [body[0], ...settings, ...body.slice(1)]);
}

/** Lines that set the window size in files generated before the setup region existed. */
const LEGACY_SIZE_LINE = [
	/^ {8}self\.(root\.)?geometry\("\d+x\d+"\)$/,
	/^ {8}self\.setGeometry\(100, 100, \d+, \d+\)$/,
];
/** Last line of a constructor call that carries the size; the region goes after it. */
const LEGACY_SIZE_ANCHOR = [
	/^ {25}size=\(.*\)\)$/,
	/^ {8}self\.window = toga\.Window\(.*\)$/,
	/^ {8}super\(\).__init__\(title=.*\*\*kwargs\)$/,
];

function replaceSetupRegion(lines: string[], fresh: string[]): string[] {
	const source = findRegion(fresh, "setup");
	if (!source) return lines;
	const body = fresh.slice(source.start, source.end);

	const target = findRegion(lines, "setup");
	if (target) return splice(lines, target, body);

	const limit = findRegion(lines, "widget")?.start ?? lines.length;
	const inPreamble = (patterns: RegExp[]) =>
		lines.findIndex((l, i) => i < limit && patterns.some((p) => p.test(l)));

	const sizeLine = inPreamble(LEGACY_SIZE_LINE);
	const anchor = sizeLine >= 0 ? sizeLine : inPreamble(LEGACY_SIZE_ANCHOR);
	if (anchor < 0) return lines; // the user rewrote the constructor; leave it alone

	const updated = splice(
		lines,
		{ start: sizeLine >= 0 ? anchor : anchor + 1, end: anchor + 1 },
		body,
	);
	return removeLegacyIconBlock(updated);
}

function removeLegacyIconBlock(lines: string[]): string[] {
	const setup = findRegion(lines, "setup")!;
	const start = lines.findIndex(
		(l, i) => i >= setup.end && l === "        # Set Window Icon (including taskbar)",
	);
	if (start < 0) return lines;
	const length = lines
		.slice(start)
		.findIndex((l) => l === '            print(f"Failed to set icon: {e}")');
	return length < 0 ? lines : splice(lines, { start, end: start + length + 1 }, []);
}

function replaceConfigRegion(lines: string[], fresh: string[]): string[] {
	const source = findRegion(fresh, "config");
	if (!source) return lines;
	const body = fresh.slice(source.start, source.end);

	const target = findRegion(lines, "config");
	if (target) return splice(lines, target, body);

	const start = lines.indexOf("from kivy.config import Config");
	if (start < 0) return lines;
	let end = start + 1;
	while (end < lines.length && /^Config\.set\('graphics', '(width|height)',/.test(lines[end])) end++;
	return splice(lines, { start, end }, body);
}

function replaceFormsRegion(lines: string[], fresh: string[]): string[] {
	const source = findRegion(fresh, "forms");
	const body = source ? fresh.slice(source.start, source.end) : [];

	const target = findRegion(lines, "forms");
	if (target) return splice(lines, target, body);

	const legacy = lines.indexOf("# Other forms in this project");
	if (legacy >= 0) {
		// The user's own imports may follow, so take out only what is a form.
		let end = legacy + 1;
		while (end < lines.length && body.includes(lines[end])) end++;
		return splice(lines, { start: legacy, end }, body);
	}
	if (!source) return lines;
	const at = importInsertionPoint(lines);
	return splice(lines, { start: at, end: at }, ["", ...body]);
}

// ── Imports ──────────────────────────────────────────────────────────────────

interface ImportStatement extends Range {
	/** Module for `from module import ...`; null for `import ...`. */
	module: string | null;
	/** Imported names, including any `as` alias. */
	names: string[];
}

/** Index of the line that starts the form's class. */
function formClass(lines: string[]): number {
	const marker = lines.findIndex((l) => /^\s*# @NgPyForge:(widget-begin|user-section)\s*$/.test(l));
	const classes = (l: string) => /^class\s/.test(l);
	const before = lines.slice(0, Math.max(0, marker)).findLastIndex(classes);
	const start = before >= 0 ? before : lines.findIndex(classes);
	return start < 0 ? lines.length : start;
}

/**
 * Module-level import statements above the form's class. Indented imports
 * belong to the block they sit in and must never be moved.
 */
function topLevelImports(lines: string[]): ImportStatement[] {
	const statements: ImportStatement[] = [];
	const limit = formClass(lines);
	const inside = continuations(lines);
	for (let i = 0; i < limit; i++) {
		if (inside[i]) continue;
		const from = lines[i].match(/^from\s+(\S+)\s+import\s+(.*)$/);
		const plain = lines[i].match(/^import\s+(.*)$/);
		if (!from && !plain) continue;

		let text = stripComment(from ? from[2] : plain![1]);
		let end = i + 1;
		const open = text.includes("(") && !text.includes(")");
		while (end < lines.length && (open ? !text.includes(")") : text.endsWith("\\"))) {
			text = `${text.replace(/\\$/, "")} ${stripComment(lines[end])}`;
			end++;
		}
		statements.push({
			start: i,
			end,
			module: from ? from[1] : null,
			names: text.replace(/[()]/g, "").split(",").map((n) => n.trim()).filter(Boolean),
		});
		i = end - 1;
	}
	return statements;
}

function stripComment(text: string): string {
	return text.replace(/#.*$/, "").trim();
}

function importInsertionPoint(lines: string[]): number {
	const generated = findRegion(lines, "forms");
	const last = topLevelImports(lines)
		.filter((s) => !generated || s.start < generated.start || s.start >= generated.end)
		.pop();
	if (last) {
		// Keep a region intact when its last line is the anchor.
		const config = findRegion(lines, "config");
		return config && last.start > config.start && last.start < config.end ? config.end : last.end;
	}
	return lines[0]?.startsWith("#!") ? 1 : 0;
}

function mergeImports(lines: string[], existing: string[], fresh: string[]): string[] {
	const formModules = new Set(formImports(fresh).concat(formImports(existing)));
	const available = new Set<string>();
	const binding = qtBinding(existing);
	// Qt 6 moved some classes to another module, so there only the name counts.
	const key = (module: string | null, name: string) =>
		binding && module?.startsWith(`${binding}.`) ? `${binding}:${name}` : `${module ?? ""}:${name}`;
	for (const s of topLevelImports(lines)) {
		for (const name of s.names) available.add(key(s.module, name));
	}

	const additions: string[] = [];
	const generated = topLevelImports(fresh).map((s) => forBinding(s, binding));
	for (const s of [...generated, ...topLevelImports(existing)]) {
		if (s.module && formModules.has(s.module)) continue; // owned by the forms region
		const missing = s.names.filter((name) => !available.has(key(s.module, name)));
		if (missing.length === 0) continue;
		missing.forEach((name) => available.add(key(s.module, name)));
		if (s.module) additions.push(`from ${s.module} import ${missing.join(", ")}`);
		else additions.push(...missing.map((name) => `import ${name}`));
	}
	if (additions.length === 0) return lines;

	const at = importInsertionPoint(lines);
	return splice(lines, { start: at, end: at }, additions);
}

/** "PySide6" or "PyQt6" when the user moved the file from PyQt5 to that library. */
function qtBinding(lines: string[]): string | null {
	const libraries = topLevelImports(lines).map((s) => s.module?.split(".")[0]);
	if (libraries.includes("PyQt5")) return null;
	return libraries.find((name) => name === "PySide6" || name === "PyQt6") ?? null;
}

function forBinding(statement: ImportStatement, binding: string | null): ImportStatement {
	return binding && statement.module
		? { ...statement, module: statement.module.replace(/^PyQt5\b/, binding) }
		: statement;
}

/**
 * Generated code imports optional packages in a module-level `try` block.
 * Add the ones whose imports the file doesn't have in any form.
 */
function addOptionalImports(lines: string[], fresh: string[]): string[] {
	const binding = qtBinding(lines);
	const limit = formClass(fresh);
	for (let start = 0; start < limit; start++) {
		if (fresh[start] !== "try:") continue;
		let end = start + 1;
		while (end < limit && /^(\s|except\b|else:|finally:)/.test(fresh[end])) end++;
		const block = fresh
			.slice(start, end)
			.map((line) => (binding ? line.replace(/\bPyQt5\b/g, binding) : line));
		const present = new Set(lines.map((l) => l.trim()));
		const first = block.find((l) => /^\s+(from|import)\s/.test(l));
		if (!first || present.has(first.trim())) continue;
		const at = importInsertionPoint(lines);
		lines = splice(lines, { start: at, end: at }, block);
	}
	return lines;
}

/** Lines that earlier versions generated outside the regions and that don't work everywhere. */
function repairLegacyCode(lines: string[]): string[] {
	const attention = "    frame.RequestUserAttention()"; // crashes on Linux
	return lines.filter((line) => line !== attention);
}

/** Modules imported by the forms region (or its pre-region equivalent). */
function formImports(lines: string[]): string[] {
	const generated = findRegion(lines, "forms");
	const start = generated ? generated.start : lines.indexOf("# Other forms in this project");
	if (start < 0) return [];
	const modules: string[] = [];
	for (let i = start + 1; i < lines.length; i++) {
		if (generated ? i >= generated.end : !/^(from|#)/.test(lines[i])) break;
		const match = lines[i].match(/^from (\w+) import \w+$/);
		if (match) modules.push(match[1]);
	}
	return modules;
}

// ── Event handlers ───────────────────────────────────────────────────────────

/** The part of the form's class that holds handlers: user-section to end of class. */
function handlerSection(lines: string[]): Range | null {
	const start = lines.indexOf(USER_CODE_MARKER);
	if (start < 0) return null;
	const inside = continuations(lines);
	let end = start + 1;
	while (end < lines.length && (inside[end] || !/^[^\s#]/.test(lines[end]))) end++;
	while (end > start + 1 && !inside[end - 1] && /^(\s*|#.*)$/.test(lines[end - 1])) end--;
	return { start, end };
}

/** Methods defined at class level (4-space indent), keyed by name. */
function methodsIn(lines: string[], within: Range): Map<string, Range> {
	const methods = new Map<string, Range>();
	const inside = continuations(lines);
	for (let i = within.start; i < within.end; i++) {
		const match = inside[i] ? null : lines[i].match(/^ {4}(?:async )?def (\w+)\(/);
		if (!match) continue;
		let end = i + 1;
		while (end < within.end && (inside[end] || /^( {5,}|\t|\s*$)/.test(lines[end]))) end++;
		while (end > i + 1 && lines[end - 1].trim() === "") end--;
		methods.set(match[1], { start: i, end });
	}
	return methods;
}

/** The lines of a method in the form's handler section, or null. */
export function methodSource(code: string, name: string): string[] | null {
	const lines = code.split(/\r\n?|\n/);
	const section = handlerSection(lines);
	const method = section && methodsIn(lines, section).get(name);
	return method ? lines.slice(method.start, method.end) : null;
}

function mergeHandlers(lines: string[], fresh: string[], previous?: string[]): string[] {
	const freshSection = handlerSection(fresh);
	if (!freshSection) return lines;
	const wanted = methodsIn(fresh, freshSection);
	const text = (source: string[], r: Range) => source.slice(r.start, r.end).join("\n");

	const previousSection = previous && handlerSection(previous);
	if (previous && previousSection) {
		const obsolete: string[] = [];
		for (const [name, before] of methodsIn(previous, previousSection)) {
			const section = handlerSection(lines);
			const current = section && methodsIn(lines, section).get(name);
			if (!current || text(lines, current) !== text(previous, before)) continue; // edited by the user
			const replacement = wanted.get(name);
			if (replacement) {
				lines = splice(lines, current, fresh.slice(replacement.start, replacement.end));
			} else {
				obsolete.push(name);
			}
		}
		lines = removeUnreferenced(lines, obsolete);
	}

	lines = updateParameters(lines, fresh, wanted);
	const formEnd = handlerSection(lines)?.end ?? lines.length;
	const defined = methodsIn(lines, { start: Math.min(formClass(lines), formEnd), end: formEnd });
	const missing = [...wanted].filter(([name]) => !defined.has(name));
	if (missing.length === 0) return lines;

	const blocks = missing.flatMap(([, r]) => ["", ...fresh.slice(r.start, r.end)]);
	const section = handlerSection(lines);
	const entry = lines.findIndex((l) => l.startsWith("if __name__"));
	const at = section ? section.end : entry >= 0 ? entry : lines.length;
	return splice(lines, { start: at, end: at }, section ? blocks : [...blocks, "", ""]);
}

/** Handlers may have been written when events passed less than they do now. */
function updateParameters(lines: string[], fresh: string[], wanted: Map<string, Range>): string[] {
	const signature = /^( {4}(?:async )?def \w+\()(.*)(\)\s*(?:->[^:]*)?:.*)$/;
	const section = handlerSection(lines);
	if (!section) return lines;
	const result = [...lines];
	for (const [name, { start }] of methodsIn(lines, section)) {
		const called = wanted.has(name) && fresh[wanted.get(name)!.start].match(signature);
		const own = lines[start].match(signature);
		if (!called || !own || /^ {4}@/.test(lines[start - 1])) continue;
		result[start] = `${own[1]}${compatibleParameters(own[2], called[2])}${own[3]}`;
	}
	return result;
}

/**
 * Remove methods that nothing outside the removed set mentions. Generated
 * handlers may call each other (a timer's start/tick), so they go together.
 */
function removeUnreferenced(lines: string[], names: string[]): string[] {
	const without = (removed: string[]) =>
		removed.reduce((code, name) => {
			const section = handlerSection(code);
			const range = section && methodsIn(code, section).get(name);
			return range ? splice(code, range, []) : code;
		}, lines);

	let removable = names;
	for (;;) {
		const result = without(removable);
		const rest = result.join("\n");
		const unused = removable.filter((name) => !new RegExp(`\\b${name}\\b`).test(rest));
		if (unused.length === removable.length) return result;
		removable = unused;
	}
}
