import type { MethodCompletion } from "./types";

// ─── Toga completions ────────────────────────────────────────────────────────

const togaCommon: MethodCompletion[] = [
	{ label: "style", type: "property", detail: "style — Pack style object for layout" },
	{ label: "refresh", type: "method", detail: "refresh() — Refresh widget display" },
	{ label: "focus", type: "method", detail: "focus() — Set keyboard focus" },
	{ label: "enabled", type: "property", detail: "enabled — Whether widget is enabled (bool)" },
	{ label: "id", type: "property", detail: "id — Widget identifier" },
	{ label: "app", type: "property", detail: "app — Reference to the app instance" },
	{ label: "window", type: "property", detail: "window — Reference to the parent window" },
	{ label: "parent", type: "property", detail: "parent — Reference to the parent widget" },
];

const togaButton: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Button label text" },
	{ label: "on_press", type: "property", detail: "on_press — Callback when button is pressed" },
	{ label: "icon", type: "property", detail: "icon — Button icon (toga.Icon)" },
];

const togaLabel: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Label display text" },
];

const togaEntry: MethodCompletion[] = [
	{ label: "value", type: "property", detail: "value — Current text content" },
	{ label: "placeholder", type: "property", detail: "placeholder — Placeholder text when empty" },
	{ label: "on_change", type: "property", detail: "on_change — Callback on text change" },
	{ label: "on_confirm", type: "property", detail: "on_confirm — Callback on Enter key" },
	{ label: "on_gain_focus", type: "property", detail: "on_gain_focus — Callback when focused" },
	{ label: "on_lose_focus", type: "property", detail: "on_lose_focus — Callback when focus lost" },
	{ label: "readonly", type: "property", detail: "readonly — Whether input is read-only (bool)" },
	{ label: "clear", type: "method", detail: "clear() — Clear text content" },
];

const togaTextarea: MethodCompletion[] = [
	{ label: "value", type: "property", detail: "value — Current text content" },
	{ label: "placeholder", type: "property", detail: "placeholder — Placeholder text when empty" },
	{ label: "on_change", type: "property", detail: "on_change — Callback on text change" },
	{ label: "readonly", type: "property", detail: "readonly — Whether input is read-only (bool)" },
	{ label: "clear", type: "method", detail: "clear() — Clear text content" },
	{ label: "scroll_to_bottom", type: "method", detail: "scroll_to_bottom() — Scroll to bottom" },
	{ label: "scroll_to_top", type: "method", detail: "scroll_to_top() — Scroll to top" },
];

const togaCheckbox: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Checkbox label text" },
	{ label: "value", type: "property", detail: "value — Whether checked (bool)" },
	{ label: "on_change", type: "property", detail: "on_change — Callback when toggled" },
];

const togaSwitch: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Switch label text" },
	{ label: "value", type: "property", detail: "value — Whether on (bool)" },
	{ label: "on_change", type: "property", detail: "on_change — Callback when toggled" },
];

const togaCombobox: MethodCompletion[] = [
	{ label: "value", type: "property", detail: "value — Current selected value" },
	{ label: "items", type: "property", detail: "items — List of selectable items" },
	{ label: "on_change", type: "property", detail: "on_change — Callback on selection change" },
];

const togaSlider: MethodCompletion[] = [
	{ label: "value", type: "property", detail: "value — Current value (float)" },
	{ label: "min", type: "property", detail: "min — Minimum value" },
	{ label: "max", type: "property", detail: "max — Maximum value" },
	{ label: "tick_count", type: "property", detail: "tick_count — Number of discrete tick positions" },
	{ label: "on_change", type: "property", detail: "on_change — Callback on value change" },
	{ label: "on_press", type: "property", detail: "on_press — Callback when slider is pressed" },
	{ label: "on_release", type: "property", detail: "on_release — Callback when slider is released" },
];

const togaSpinbox: MethodCompletion[] = [
	{ label: "value", type: "property", detail: "value — Current numeric value" },
	{ label: "min", type: "property", detail: "min — Minimum value" },
	{ label: "max", type: "property", detail: "max — Maximum value" },
	{ label: "step", type: "property", detail: "step — Increment step size" },
	{ label: "on_change", type: "property", detail: "on_change — Callback on value change" },
	{ label: "readonly", type: "property", detail: "readonly — Whether input is read-only (bool)" },
];

const togaProgressbar: MethodCompletion[] = [
	{ label: "value", type: "property", detail: "value — Current progress value (float, 0.0–1.0 or None)" },
	{ label: "max", type: "property", detail: "max — Maximum value" },
	{ label: "start", type: "method", detail: "start() — Start indeterminate animation" },
	{ label: "stop", type: "method", detail: "stop() — Stop indeterminate animation" },
	{ label: "running", type: "property", detail: "running — Whether indeterminate animation is running (bool)" },
];

const togaImage: MethodCompletion[] = [
	{ label: "image", type: "property", detail: "image — Image source (toga.Image or path)" },
];

const togaBox: MethodCompletion[] = [
	{ label: "add", type: "method", detail: "add(widget) — Add child widget" },
	{ label: "remove", type: "method", detail: "remove(widget) — Remove child widget" },
	{ label: "clear", type: "method", detail: "clear() — Remove all children" },
	{ label: "insert", type: "method", detail: "insert(index, widget) — Insert widget at index" },
	{ label: "children", type: "property", detail: "children — List of child widgets" },
];

const togaTreeview: MethodCompletion[] = [
	{ label: "data", type: "property", detail: "data — Tree data source" },
	{ label: "headings", type: "property", detail: "headings — Column headings list" },
	{ label: "accessors", type: "property", detail: "accessors — Column data accessors" },
	{ label: "on_select", type: "property", detail: "on_select — Callback when selection changes" },
	{ label: "on_activate", type: "property", detail: "on_activate — Callback on row double-click" },
	{ label: "selection", type: "property", detail: "selection — Currently selected row(s)" },
];

const togaTable: MethodCompletion[] = [
	{ label: "data", type: "property", detail: "data — Table data source (list of dicts/objects)" },
	{ label: "headings", type: "property", detail: "headings — Column headings list" },
	{ label: "accessors", type: "property", detail: "accessors — Column data accessors" },
	{ label: "on_select", type: "property", detail: "on_select — Callback when selection changes" },
	{ label: "on_activate", type: "property", detail: "on_activate — Callback on row double-click" },
	{ label: "selection", type: "property", detail: "selection — Currently selected row(s)" },
	{ label: "multiple_select", type: "property", detail: "multiple_select — Allow multiple selection (bool)" },
	{ label: "scroll_to_row", type: "method", detail: "scroll_to_row(row) — Scroll to make row visible" },
	{ label: "scroll_to_top", type: "method", detail: "scroll_to_top() — Scroll to top" },
	{ label: "scroll_to_bottom", type: "method", detail: "scroll_to_bottom() — Scroll to bottom" },
];

const togaNotebook: MethodCompletion[] = [
	{ label: "content", type: "property", detail: "content — List of tab content items" },
	{ label: "current_tab", type: "property", detail: "current_tab — Currently selected tab" },
	{ label: "on_select", type: "property", detail: "on_select — Callback when tab changes" },
	{ label: "append", type: "method", detail: "append(label, widget) — Add new tab" },
	{ label: "insert", type: "method", detail: "insert(index, label, widget) — Insert tab at index" },
	{ label: "remove", type: "method", detail: "remove(index) — Remove tab at index" },
];

const togaDivider: MethodCompletion[] = [
	{ label: "direction", type: "property", detail: "direction — Divider direction (HORIZONTAL or VERTICAL)" },
];

const togaWebview: MethodCompletion[] = [
	{ label: "url", type: "property", detail: "url — Current URL" },
	{ label: "user_agent", type: "property", detail: "user_agent — Browser user agent string" },
	{ label: "on_webview_load", type: "property", detail: "on_webview_load — Callback when page loads" },
	{ label: "set_content", type: "method", detail: "set_content(root_url, content) — Set HTML content" },
	{ label: "evaluate_javascript", type: "method", detail: "evaluate_javascript(javascript) — Execute JS" },
	{ label: "invoke_javascript", type: "method", detail: "invoke_javascript(javascript) — Execute JS (no return)" },
];

const togaCanvas: MethodCompletion[] = [
	{ label: "context", type: "property", detail: "context — Drawing context" },
	{ label: "on_press", type: "property", detail: "on_press — Callback on mouse press" },
	{ label: "on_release", type: "property", detail: "on_release — Callback on mouse release" },
	{ label: "on_drag", type: "property", detail: "on_drag — Callback on mouse drag" },
	{ label: "on_alt_press", type: "property", detail: "on_alt_press — Callback on alt-click" },
	{ label: "on_alt_release", type: "property", detail: "on_alt_release — Callback on alt-release" },
	{ label: "on_alt_drag", type: "property", detail: "on_alt_drag — Callback on alt-drag" },
	{ label: "on_resize", type: "property", detail: "on_resize — Callback on canvas resize" },
	{ label: "redraw", type: "method", detail: "redraw() — Trigger canvas redraw" },
];

const togaScrollframe: MethodCompletion[] = [
	{ label: "content", type: "property", detail: "content — Scrollable content widget" },
	{ label: "horizontal", type: "property", detail: "horizontal — Enable horizontal scrolling (bool)" },
	{ label: "vertical", type: "property", detail: "vertical — Enable vertical scrolling (bool)" },
	{ label: "position", type: "property", detail: "position — Current scroll position" },
	{ label: "on_scroll", type: "property", detail: "on_scroll — Callback on scroll" },
];

const togaPanedwindow: MethodCompletion[] = [
	{ label: "content", type: "property", detail: "content — List of pane widgets" },
	{ label: "direction", type: "property", detail: "direction — Split direction (HORIZONTAL or VERTICAL)" },
];

// ─── Export ────────────────────────────────────────────────────────────────

export const togaCompletions: Record<string, MethodCompletion[]> = {
	button: [...togaCommon, ...togaButton],
	label: [...togaCommon, ...togaLabel],
	entry: [...togaCommon, ...togaEntry],
	textarea: [...togaCommon, ...togaTextarea],
	frame: [...togaCommon, ...togaBox],
	checkbox: [...togaCommon, ...togaCheckbox],
	toggle: [...togaCommon, ...togaSwitch],
	switch: [...togaCommon, ...togaSwitch],
	radio: [...togaCommon, ...togaCheckbox],
	combobox: [...togaCommon, ...togaCombobox],
	slider: [...togaCommon, ...togaSlider],
	spinbox: [...togaCommon, ...togaSpinbox],
	listbox: [...togaCommon, ...togaTable],
	progressbar: [...togaCommon, ...togaProgressbar],
	activityindicator: [...togaCommon, { label: "start", type: "method", detail: "start() — Start animation" }, { label: "stop", type: "method", detail: "stop() — Stop animation" }, { label: "running", type: "property", detail: "running — Whether running (bool)" }],
	separator: [...togaCommon, ...togaDivider],
	canvas: [...togaCommon, ...togaCanvas],
	image: [...togaCommon, ...togaImage],
	menubar: [...togaCommon],
	treeview: [...togaCommon, ...togaTreeview],
	table: [...togaCommon, ...togaTable],
	notebook: [...togaCommon, ...togaNotebook],
	labelframe: [...togaCommon, ...togaBox],
	messagebox: [...togaCommon, ...togaButton],
	filepicker: [...togaCommon, ...togaEntry],
	scrollframe: [...togaCommon, ...togaScrollframe],
	panedwindow: [...togaCommon, ...togaPanedwindow],
	statusbar: [...togaCommon, ...togaLabel],
	toolbar: [...togaCommon, ...togaBox],
	datepicker: [...togaCommon, ...togaEntry],
	colorpicker: [...togaCommon, ...togaButton],
	hyperlink: [...togaCommon, ...togaLabel, { label: "url", type: "property", detail: "url — Link URL" }, { label: "on_press", type: "property", detail: "on_press — Callback when link clicked" }],
	timer: [...togaCommon, ...togaLabel],
	led: [...togaCommon, ...togaCanvas],
	chart: [...togaCommon, ...togaCanvas],
	webview: [...togaCommon, ...togaWebview],
	calendar: [...togaCommon, { label: "value", type: "property", detail: "value — Selected date" }, { label: "min", type: "property", detail: "min — Minimum selectable date" }, { label: "max", type: "property", detail: "max — Maximum selectable date" }, { label: "on_change", type: "property", detail: "on_change — Callback on date change" }],
};
