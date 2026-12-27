/**
 * Turns the code a user (or a prebuilt snippet) attached to an event into a
 * method of the form's class. Shared by all generators.
 *
 * Two kinds of code arrive here:
 *   - a body:   `print("hi")`, possibly with imports and local helper functions
 *   - methods:  `def on_b_click(self): …`, possibly preceded by helper functions
 *
 * Whatever comes in, the result defines a method called `name` that accepts the
 * arguments the framework passes, and is never empty.
 */
import { isReservedName, normalizeWidgetNames, toPyIdentifier } from "@/lib/pythonNames";
import { continuations, indentCode as indent } from "@/lib/pythonSource";
import type { Framework, Widget } from "@/lib/types";

export interface HandlerOptions {
	/** Parameter list the framework's callback needs, e.g. "self, event=None". */
	params: string;
	/** Statements for a method without code of its own. Defaults to a stub with a docstring. */
	defaultBody?: string[];
	/** Statements to run before the user's code (only when the code is a body). */
	prologue?: string[];
	/** Declare the method `async` when its body awaits something (Toga). */
	allowAsync?: boolean;
}

/** Method name from a widget's `command` property: "save", "self.save" and "save()" all mean `save`. */
export function commandName(value: unknown): string {
	const text = typeof value === "string" ? value.trim() : "";
	return text ? toPyIdentifier(text.replace(/^self\./, "").replace(/\(.*\)\s*$/, ""), "") : "";
}

/** What closes the window, in a main form and in any other. */
const CLOSE: Record<Framework, { event: string; main: string; other: string }> = {
	tkinter: { event: "click", main: "self.root.destroy()", other: "self.root.destroy()" },
	customtkinter: { event: "click", main: "self.destroy()", other: "self.destroy()" },
	pyqt: { event: "clicked", main: "self.close()", other: "self.close()" },
	kivy: { event: "press", main: "self.stop()", other: "self.dismiss()" },
	toga: { event: "press", main: "self.exit()", other: "self.window.close()" },
	wxpython: { event: "click", main: "self.Close()", other: "self.Close()" },
};
const CLOSING_COMMAND = /^(self\.)?((root|window|main_window|app)\.)?(close|destroy|quit|exit|stop|dismiss)(\(\))?$/i;

/** `command`s that name a method of the toolkit: its own must not be replaced by an empty one. */
function withoutBuiltInCommand(widget: Widget, framework: Framework, isMain: boolean): Widget {
	const { command } = widget.props as Record<string, unknown>;
	const name = commandName(command);
	if (!name || typeof command !== "string") return widget;
	const isBuiltIn = isReservedName(name, framework, isMain);

	const [, , , target] = command.trim().match(CLOSING_COMMAND) ?? [];
	if (widget.type === "button" && CLOSING_COMMAND.test(command.trim()) && (isBuiltIn || target)) {
		const { event, main, other } = CLOSE[framework];
		const handler = `on_${widget.name}_${event}`;
		return {
			...widget,
			props: { ...widget.props, command: "" },
			events: { ...widget.events, [handler]: widget.events?.[handler] || (isMain ? main : other) },
		};
	}
	return isBuiltIn ? { ...widget, props: { ...widget.props, command: `${name}_command` } } : widget;
}

/**
 * Valid, unique widget names, with the event keys following the rename
 * (`on_my button_click` → `on_my_button_click`), and commands that can be methods.
 */
export function normalizeWidgets(
	widgets: Widget[],
	framework: Framework,
	{ isMainForm }: { isMainForm?: boolean },
): Widget[] {
	return normalizeWidgetNames(widgets, framework, isMainForm !== false).map((renamed, i) => {
		const widget = withoutBuiltInCommand(renamed, framework, isMainForm !== false);
		if (!widget.events) return widget;
		const oldPrefix = `on_${widgets[i].name}_`;
		const events = Object.entries(widget.events).map(([key, code]) => [
			key.startsWith(oldPrefix)
				? `on_${widget.name}_${key.slice(oldPrefix.length).replace(/\W+/g, "_") || "event"}`
				: toPyIdentifier(key, "handler"),
			code,
		]);
		return { ...widget, events: Object.fromEntries(events) };
	});
}

/** Event suffixes of a widget: `{ click: "on_button_1_click" }`. */
export function widgetEvents(widget: Widget): [event: string, handler: string][] {
	const prefix = `on_${widget.name}_`;
	return Object.keys(widget.events ?? {})
		.filter((key) => key.startsWith(prefix))
		.map((key) => [key.slice(prefix.length), key]);
}

/** Class-level lines (indented by 4) defining the method `name`. */
export function handlerMethod(
	name: string,
	code: string | undefined,
	options: HandlerOptions,
): string[] {
	const source = dedent(code ?? "");
	if (!hasStatement(source)) {
		const body = options.defaultBody ?? stubBody(name);
		return [`    def ${name}(${options.params}):`, ...indent([...source, ...body], 8)];
	}

	const chunks = topLevelChunks(source);
	const methods = chunks.filter((chunk) => isMethod(chunk, name));
	const main =
		methods.find((chunk) => defName(chunk) === name) ??
		methods.findLast((chunk) => defName(chunk).startsWith("on_")) ??
		(methods.length === 1 && chunks.at(-1) === methods[0] ? methods[0] : undefined);

	if (!main) {
		const isAsync = options.allowAsync && source.some((l) => /(^|[^\w.])await\s/.test(l));
		return [
			`    ${isAsync ? "async " : ""}def ${name}(${options.params}):`,
			...indent([...(options.prologue ?? []), ...source], 8),
		];
	}

	// Loose statements and plain functions around the method would run (or be
	// unreachable by name) at class level, so they move into the method.
	const loose = chunks.filter((chunk) => !methods.includes(chunk) && hasStatement(chunk));
	const others = methods.filter((chunk) => chunk !== main);
	return [
		...indent(completeMethod(main, name, options.params, loose.flat()), 4),
		...others.flatMap((chunk) => ["", ...indent(completeMethod(chunk), 4)]),
	];
}

function stubBody(name: string): string[] {
	return ['"""', `Handle ${name} event`, "TODO: Implement your logic here", '"""', "pass"];
}

const DEF = /^(async\s+)?def\s+(\w+)\s*\((.*)$/;

function defLine(chunk: string[]): number {
	return chunk.findIndex((l) => DEF.test(l));
}

function defName(chunk: string[]): string {
	return chunk[defLine(chunk)].match(DEF)![2];
}

/** A top-level function that takes `self`, or that is called like the handler. */
function isMethod(chunk: string[], name: string): boolean {
	const line = chunk.find((l) => l.trim() && !/^\s*(#|@)/.test(l));
	const def = line?.match(DEF);
	return Boolean(def && (def[2] === name || /^self\b/.test(def[3].trim())));
}

/** Give a method its final name and parameters, and make sure it has a body. */
function completeMethod(
	chunk: string[],
	name?: string,
	params?: string,
	preamble: string[] = [],
): string[] {
	const at = defLine(chunk);
	const signature = chunk[at].match(/^((?:async\s+)?def\s+)(\w+)(\s*)\((.*)\)(\s*(?:->[^:]*)?:)(.*)$/);
	const lines = [...chunk];
	if (signature) {
		const [, keyword, oldName, , oldParams, colon, rest] = signature;
		const newParams = params ? acceptArguments(oldParams, params) : oldParams;
		lines[at] = `${keyword}${name ?? oldName}(${newParams})${colon}${rest}`;
		if (rest.trim() && !rest.trim().startsWith("#")) return lines; // one-line method
	}
	// The signature may span lines; the body starts after the line that ends it.
	const end = signature ? at : lines.findIndex((l, i) => i >= at && /:\s*(#.*)?$/.test(l));
	const body = lines.slice(end + 1);
	const width = body.find((l) => l.trim())?.match(/^\s*/)?.[0].length || 4;
	const complete = hasStatement(body) ? body : [...body, `${" ".repeat(width)}pass`];
	const docstring = /^\s*("""|''').*\1\s*$/.test(complete[0]) ? complete.splice(0, 1) : [];
	return [...lines.slice(0, end + 1), ...docstring, ...indent(preamble, width), ...complete];
}

/**
 * The parameter list to give a method that is in the user's file already, for
 * calls that pass what `needed` declares. Returns `own` when it is fine as it is.
 */
export function compatibleParameters(own: string, needed: string): string {
	const count = (list: string) => {
		const all = list.split(",").map((p) => p.trim()).filter(Boolean);
		const positional = all.filter((p) => !p.startsWith("*") && p !== "/");
		return {
			most: all.some((p) => /^\*\w/.test(p)) ? Infinity : positional.length,
			least: positional.filter((p) => !p.includes("=")).length,
		};
	};
	if (/[[({]/.test(own) || !/^\s*self\b/.test(own)) return own;
	const mine = count(own);
	const theirs = count(needed.replace(/,?\s*\*\w+/g, ""));
	return mine.most >= theirs.most && mine.least <= theirs.least ? own : acceptArguments(own, needed);
}

/** Adjust a user's parameter list so that the framework's call can't fail on it. */
function acceptArguments(own: string, needed: string): string {
	const split = (list: string) => list.split(",").map((p) => p.trim()).filter(Boolean);
	const mine = split(own);
	const theirs = split(needed);
	if (mine.length === 0) return needed;
	if (mine[0] !== "self") mine.unshift("self");
	if (/[[({]/.test(own)) return mine.join(", ");
	if (mine.length === 1) return needed;

	const optional = theirs.filter((p) => p.startsWith("*"));
	const required = theirs.slice(1).filter((p) => !p.startsWith("*") && !p.includes("="));
	const result = mine.map((p, i) =>
		i === 0 || i <= required.length || p.startsWith("*") || p.includes("=") ? p : `${p}=None`,
	);
	for (const star of optional) {
		const isKeyword = star.startsWith("**");
		const present = result.some((p) => (isKeyword ? p.startsWith("**") : /^\*(?!\*)/.test(p)));
		if (present) continue;
		const beforeKeywords = result.findIndex((p) => p.startsWith("**"));
		if (isKeyword || beforeKeywords < 0) result.push(star);
		else result.splice(beforeKeywords, 0, star);
	}
	return result.join(", ");
}

/** Split into top-level statements, each with the indented lines (and comments/decorators) that go with it. */
function topLevelChunks(lines: string[]): string[][] {
	const chunks: string[][] = [];
	let lead: string[] = []; // comments and decorators waiting for the statement they precede
	const inside = continuations(lines);
	for (const [i, line] of lines.entries()) {
		const topLevel = /^\S/.test(line) && !inside[i];
		if (topLevel && /^[#@]/.test(line)) lead.push(line);
		else if (topLevel && !/^(else|elif|except|finally|[)\]}])/.test(line)) {
			chunks.push([...lead, line]);
			lead = [];
		} else if (chunks.length > 0 && lead.length === 0) chunks[chunks.length - 1].push(line);
		else if (chunks.length > 0) {
			// An unindented comment in the middle of an indented block belongs to that block.
			chunks[chunks.length - 1].push(...lead, line);
			lead = [];
		} else if (line.trim()) chunks.push([line]);
	}
	if (lead.length > 0) chunks.push(lead);
	return chunks;
}

function hasStatement(lines: string[]): boolean {
	return lines.some((l) => l.trim() && !l.trim().startsWith("#"));
}

function dedent(code: string): string[] {
	const lines = code.replace(/\r\n?/g, "\n").split("\n");
	while (lines.length > 0 && !lines[0].trim()) lines.shift();
	while (lines.length > 0 && !lines.at(-1)!.trim()) lines.pop();
	const inside = continuations(lines);
	const spaced = lines.map((l, i) =>
		inside[i] === "string" ? l : l.replace(/^[ \t]+/, (margin) => margin.replace(/\t/g, "    ")),
	);
	const margins = spaced.filter((l, i) => l.trim() && !inside[i]).map((l) => l.match(/^ */)![0].length);
	const margin = margins.length > 0 ? Math.min(...margins) : 0;
	return spaced.map((l, i) => {
		if (inside[i] === "string") return l;
		const cut = Math.min(margin, l.match(/^ */)![0].length);
		return inside[i + 1] === "string" ? l.slice(cut) : l.slice(cut).trimEnd();
	});
}
