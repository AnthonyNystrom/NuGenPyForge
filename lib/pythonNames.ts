/**
 * Convert arbitrary user-entered names (widget names, form names) into VALID
 * Python identifiers / class names, so generated code always compiles no matter
 * what a user types. Used both at the input boundary (rename / add-form) and as
 * a generator backstop for legacy/imported projects.
 */
import type { Framework } from "./types";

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

const names = (list: string) => new Set(list.trim().split(/\s+/));

/**
 * Attributes of the form's own class that stop the program from working when a
 * widget (or a command) of the same name takes their place.
 */
const RESERVED: Record<Framework, Set<string>> = {
	tkinter: names(`
		root
	`),
	customtkinter: names(`
		after cget children deiconify deletecommand destroy focus geometry iconbitmap mainloop master quit
		state title tk update update_idletasks winfo_exists withdraw wm_iconbitmap
	`),
	pyqt: names(`
		central_widget close event show
	`),
	kivy: names(`
		build built config directory dispatch get_application_icon get_application_name icon kv_directory
		kv_file name on_start on_stop options proxy_ref root root_window run stop title uid user_data_dir
	`),
	toga: names(`
		app_id app_name author camera commands current_window dark_mode description documents exit
		formal_name home_page icon in_presentation_mode is_bundled location loop main_window on_exit
		on_running paths request_exit screens startup status_icons version widgets windows
	`),
	wxpython: names(`
		AcceleratorTable AutoLayout BackgroundColour BackgroundStyle BestSize BestVirtualSize Bind Border
		Caret Centre CharHeight CharWidth Children ClassInfo ClassName ClientAreaOrigin ClientRect
		ClientSize Close Connect Constraints ContainingSizer Cursor DefaultAttributes Destroy DropTarget
		EffectiveMinSize Enabled EventHandler EvtHandlerEnabled ExtraStyle Fit Font ForegroundColour
		GrandParent Handle HelpText Icon Id Label Layout LayoutDirection MaxClientSize MaxHeight MaxSize
		MaxWidth MenuBar MinClientSize MinHeight MinSize MinWidth Name NextHandler Parent Position
		PreviousHandler Raise Rect RefData Refresh ScreenPosition ScreenRect SetMenuBar Show ShowModal Shown
		Size Sizer StatusBar StatusBarPane ThemeEnabled Title ToolBar ToolTip TopLevel TopLevelParent
		UpdateClientRect UpdateRegion Validator VirtualSize WindowStyle WindowStyleFlag WindowVariant
	`),
};

/** The same for Kivy's Popup, the class of all forms but the main one. */
const RESERVED_IN_POPUP = names(`
	canvas center children cls content disabled dismiss height ids open opacity parent pos right size
	size_hint title top width x y
`);

export function isReservedName(name: string, framework: Framework, isMainForm = true): boolean {
	if (framework === "kivy" && !isMainForm) return RESERVED_IN_POPUP.has(name);
	if (framework === "toga" && !isMainForm) return ["parent_app", "window", "main_window"].includes(name);
	return RESERVED[framework].has(name);
}

/** `name`, or a variation of it that the toolkit doesn't use itself. */
export function usableWidgetName(name: string, framework: Framework, isMainForm: boolean): string {
	return isReservedName(name, framework, isMainForm) ? `${name}_widget` : name;
}

/**
 * Return a NEW array of widgets whose `name` is a valid, UNIQUE Python
 * identifier. Used as a generator backstop so legacy/imported/odd names can
 * never emit `self.<invalid>` or collide (two `self.x`). Widget identity is by
 * `id` (and parentId), so renaming the display-level `name` is safe.
 */
export function normalizeWidgetNames<T extends { name: string }>(widgets: T[], framework: Framework, isMainForm = true): T[] {
	const used = new Set<string>();
	return widgets.map((w, i) => {
		const base = usableWidgetName(toPyIdentifier(w.name, `widget_${i + 1}`), framework, isMainForm);
		let name = base;
		let n = 2;
		while (used.has(name)) name = `${base}_${n++}`;
		used.add(name);
		return name === w.name ? w : { ...w, name };
	});
}

/** Modules a form's file must not be named after: it would hide them from the user's app. */
const SHADOWED_MODULES = new Set<string>([
	"abc", "array", "ast", "asyncio", "base64", "calendar", "code", "codecs", "collections", "copy",
	"csv", "ctypes", "datetime", "decimal", "email", "enum", "functools", "glob", "html", "http",
	"inspect", "io", "json", "keyword", "locale", "logging", "math", "numbers", "operator", "os",
	"parser", "pathlib", "pickle", "platform", "profile", "queue", "random", "re", "select", "shutil",
	"signal", "site", "socket", "sqlite3", "statistics", "string", "struct", "subprocess", "sys",
	"tempfile", "test", "threading", "time", "token", "traceback", "types", "typing", "uuid",
	"warnings", "weakref", "webbrowser", "xml",
	"tkinter", "customtkinter", "PyQt5", "kivy", "toga", "wx", "PIL",
]);

/** Valid module name for a form, e.g. "calendar" → "calendar_form". */
export function toPyModuleName(raw: string): string {
	const name = toPyIdentifier(raw, "form");
	return SHADOWED_MODULES.has(name) ? `${name}_form` : name;
}
