/** Parts of a generated class that look the same in several frameworks. */

/** A method of the form's class. */
export interface Handler {
	name: string;
	/** Class-level lines, as `handlerMethod` returns them. */
	lines: string[];
}

/** Indent statements to the level of a method body. */
export function indent(lines: string[]): string[] {
	return lines.map((line) => (line ? `        ${line}` : ""));
}

/**
 * The event handlers of a form: first the ones the generated code needs, then the
 * user's. A user's method replaces a generated one of the same name.
 */
export function handlerSection(defaults: Handler[], custom: Handler[]): string[] {
	const seen = new Set(custom.map(({ name }) => name));
	const generated = defaults.filter(({ name }) => !seen.has(name) && seen.add(name));
	const written = [...new Map(custom.map((handler) => [handler.name, handler])).values()];
	const block = (title: string, handlers: Handler[]) =>
		handlers.flatMap(({ lines }, i) => ["", ...(i === 0 ? [`    # ${title}`] : []), ...lines]);
	return [...block("Event handlers", generated), ...block("Custom event handlers", written)];
}
