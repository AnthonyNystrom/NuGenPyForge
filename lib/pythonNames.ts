/**
 * Convert arbitrary user-entered names (widget names, form names) into VALID
 * Python identifiers / class names, so generated code always compiles no matter
 * what a user types. Used both at the input boundary (rename / add-form) and as
 * a generator backstop for legacy/imported projects.
 */

/** Python reserved words (3.x) + a few builtins that must not be shadowed as identifiers. */
const PYTHON_KEYWORDS = new Set<string>([
	"False", "None", "True", "and", "as", "assert", "async", "await", "break",
	"class", "continue", "def", "del", "elif", "else", "except", "finally", "for",
	"from", "global", "if", "import", "in", "is", "lambda", "nonlocal", "not", "or",
	"pass", "raise", "return", "try", "while", "with", "yield", "match", "case",
	// common builtins worth avoiding as variable names in generated code
	"self", "print", "list", "dict", "set", "str", "int", "float", "type", "id",
]);

/**
 * Sanitize to a valid snake_case-ish Python identifier.
 * - strips/replaces invalid characters with `_`
 * - prefixes `_` if it would start with a digit
 * - appends `_` if the result collides with a Python keyword
 * - returns `fallback` if nothing usable remains
 */
export function toPyIdentifier(raw: string, fallback = "widget"): string {
	let s = (raw ?? "").trim();
	// Replace any run of non-identifier chars with a single underscore.
	s = s.replace(/[^A-Za-z0-9_]+/g, "_");
	// Collapse repeats and trim edge underscores.
	s = s.replace(/_+/g, "_").replace(/^_+|_+$/g, "");
	if (s.length === 0) return fallback;
	if (/^[0-9]/.test(s)) s = `_${s}`;
	if (PYTHON_KEYWORDS.has(s)) s = `${s}_`;
	return s;
}

/**
 * Sanitize to a valid PascalCase Python class name.
 * Same identifier rules, but each `_`-separated segment is capitalized and the
 * separators removed (e.g. "my form" → "MyForm", "2nd" → "Form2nd").
 */
export function toPyClassName(raw: string, fallback = "Form"): string {
	const ident = toPyIdentifier(raw, "");
	if (!ident) return fallback;
	const pascal = ident
		.split("_")
		.filter(Boolean)
		.map((seg) => seg.charAt(0).toUpperCase() + seg.slice(1))
		.join("");
	if (pascal.length === 0) return fallback;
	let result = /^[0-9]/.test(pascal) ? `${fallback}${pascal}` : pascal;
	if (PYTHON_KEYWORDS.has(result)) result = `${result}_`;
	return result;
}

/** True when `name` is already a valid Python identifier and not a keyword. */
export function isValidPyIdentifier(name: string): boolean {
	return /^[A-Za-z_][A-Za-z0-9_]*$/.test(name) && !PYTHON_KEYWORDS.has(name);
}

/**
 * Return a NEW array of widgets whose `name` is a valid, UNIQUE Python
 * identifier. Used as a generator backstop so legacy/imported/odd names can
 * never emit `self.<invalid>` or collide (two `self.x`). Widget identity is by
 * `id` (and parentId), so renaming the display-level `name` is safe.
 */
export function normalizeWidgetNames<T extends { name: string }>(widgets: T[]): T[] {
	const used = new Set<string>();
	return widgets.map((w, i) => {
		let base = toPyIdentifier(w.name, `widget_${i + 1}`);
		let name = base;
		let n = 2;
		while (used.has(name)) name = `${base}_${n++}`;
		used.add(name);
		return name === w.name ? w : { ...w, name };
	});
}
