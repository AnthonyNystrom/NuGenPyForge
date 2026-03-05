import type { MethodCompletion } from "./types";

// ─── Tkinter completions ─────────────────────────────────────────────────────

const tkCommon: MethodCompletion[] = [
	{ label: "config", type: "method", detail: "config(**options) — Configure widget options" },
	{ label: "configure", type: "method", detail: "configure(**options) — Configure widget options" },
	{ label: "cget", type: "method", detail: 'cget("option") — Get current value of an option' },
	{ label: "place", type: "method", detail: "place(x=, y=, width=, height=) — Place widget" },
	{ label: "pack", type: "method", detail: "pack(**options) — Pack geometry manager" },
	{ label: "grid", type: "method", detail: "grid(row=, column=) — Grid geometry manager" },
	{ label: "destroy", type: "method", detail: "destroy() — Destroy widget" },
	{ label: "bind", type: "method", detail: "bind(event, handler) — Bind event" },
	{ label: "unbind", type: "method", detail: "unbind(event) — Unbind event" },
	{ label: "focus_set", type: "method", detail: "focus_set() — Set keyboard focus" },
	{ label: "after", type: "method", detail: "after(ms, func) — Schedule callback" },
	{ label: "winfo_width", type: "method", detail: "winfo_width() — Get widget width" },
	{ label: "winfo_height", type: "method", detail: "winfo_height() — Get widget height" },
	{ label: "update", type: "method", detail: "update() — Force geometry update" },
	{ label: "update_idletasks", type: "method", detail: "update_idletasks() — Process idle callbacks" },
];

const tkButton: MethodCompletion[] = [
	{ label: "invoke", type: "method", detail: "invoke() — Invoke the button command" },
	{ label: "flash", type: "method", detail: "flash() — Flash the button" },
];

const tkEntry: MethodCompletion[] = [
	{ label: "get", type: "method", detail: "get() — Get entry text" },
	{ label: "insert", type: "method", detail: "insert(index, string) — Insert text" },
	{ label: "delete", type: "method", detail: "delete(first, last) — Delete text range" },
	{ label: "select_range", type: "method", detail: "select_range(start, end) — Select text range" },
	{ label: "icursor", type: "method", detail: "icursor(index) — Set cursor position" },
	{ label: "selection_clear", type: "method", detail: "selection_clear() — Clear selection" },
];

const tkTextarea: MethodCompletion[] = [
	{ label: "get", type: "method", detail: 'get(start, end) — Get text (e.g. "1.0", "end")' },
	{ label: "insert", type: "method", detail: "insert(index, text) — Insert text at index" },
	{ label: "delete", type: "method", detail: "delete(start, end) — Delete text range" },
	{ label: "see", type: "method", detail: "see(index) — Scroll to make index visible" },
	{ label: "tag_add", type: "method", detail: "tag_add(name, start, end) — Add tag to range" },
	{ label: "tag_config", type: "method", detail: "tag_config(name, **options) — Configure tag" },
	{ label: "tag_remove", type: "method", detail: "tag_remove(name, start, end) — Remove tag" },
	{ label: "search", type: "method", detail: "search(pattern, start, end) — Search for text" },
];

const tkCheckbox: MethodCompletion[] = [
	{ label: "select", type: "method", detail: "select() — Check the checkbox" },
	{ label: "deselect", type: "method", detail: "deselect() — Uncheck the checkbox" },
	{ label: "toggle", type: "method", detail: "toggle() — Toggle the checkbox" },
];

const tkRadio: MethodCompletion[] = [
	{ label: "select", type: "method", detail: "select() — Select this radio button" },
	{ label: "deselect", type: "method", detail: "deselect() — Deselect this radio button" },
	{ label: "invoke", type: "method", detail: "invoke() — Invoke the radio command" },
];

const tkCombobox: MethodCompletion[] = [
	{ label: "get", type: "method", detail: "get() — Get current value" },
	{ label: "set", type: "method", detail: "set(value) — Set current value" },
	{ label: "current", type: "method", detail: "current() — Get current index" },
];

const tkSlider: MethodCompletion[] = [
	{ label: "get", type: "method", detail: "get() — Get current slider value" },
	{ label: "set", type: "method", detail: "set(value) — Set slider value" },
];

const tkSpinbox: MethodCompletion[] = [
	{ label: "get", type: "method", detail: "get() — Get current value" },
	{ label: "set", type: "method", detail: "set(value) — Set value" },
	{ label: "invoke", type: "method", detail: 'invoke("buttonup" | "buttondown") — Step value' },
];

const tkListbox: MethodCompletion[] = [
	{ label: "get", type: "method", detail: "get(first, last?) — Get item(s)" },
	{ label: "insert", type: "method", detail: "insert(index, *items) — Insert items" },
	{ label: "delete", type: "method", detail: "delete(first, last?) — Delete items" },
	{ label: "curselection", type: "method", detail: "curselection() — Get selected indices" },
	{ label: "selection_set", type: "method", detail: "selection_set(first, last?) — Select items" },
	{ label: "selection_clear", type: "method", detail: "selection_clear(first, last?) — Clear selection" },
	{ label: "see", type: "method", detail: "see(index) — Scroll to make index visible" },
	{ label: "size", type: "method", detail: "size() — Get number of items" },
	{ label: "activate", type: "method", detail: "activate(index) — Set active item" },
];

const tkProgressbar: MethodCompletion[] = [
	{ label: "start", type: "method", detail: "start(interval=50) — Start auto-increment" },
	{ label: "stop", type: "method", detail: "stop() — Stop auto-increment" },
	{ label: "step", type: "method", detail: "step(amount=1.0) — Increment by amount" },
];

export const tkCanvas: MethodCompletion[] = [
	{ label: "create_line", type: "method", detail: "create_line(x1, y1, x2, y2, **opts) — Draw line" },
	{ label: "create_rectangle", type: "method", detail: "create_rectangle(x1, y1, x2, y2, **opts) — Draw rectangle" },
	{ label: "create_oval", type: "method", detail: "create_oval(x1, y1, x2, y2, **opts) — Draw oval" },
	{ label: "create_text", type: "method", detail: "create_text(x, y, **opts) — Draw text" },
	{ label: "create_arc", type: "method", detail: "create_arc(x1, y1, x2, y2, **opts) — Draw arc" },
	{ label: "create_polygon", type: "method", detail: "create_polygon(*coords, **opts) — Draw polygon" },
	{ label: "create_image", type: "method", detail: "create_image(x, y, **opts) — Place image" },
	{ label: "delete", type: "method", detail: "delete(item) — Delete canvas item" },
	{ label: "coords", type: "method", detail: "coords(item) — Get/set item coordinates" },
	{ label: "itemconfig", type: "method", detail: "itemconfig(item, **opts) — Configure item" },
	{ label: "move", type: "method", detail: "move(item, dx, dy) — Move item by offset" },
	{ label: "find_all", type: "method", detail: "find_all() — Get all item IDs" },
];

// ─── Tkinter config properties (option keys for .config() / widget["key"]) ──

const tkCommonProps: MethodCompletion[] = [
	{ label: "bg", type: "property", detail: 'bg — Background color (e.g. "#fff")' },
	{ label: "fg", type: "property", detail: 'fg — Foreground/text color (e.g. "#000")' },
	{ label: "font", type: "property", detail: 'font — Font tuple (e.g. ("Arial", 12))' },
	{ label: "state", type: "property", detail: 'state — "normal", "disabled", "readonly"' },
	{ label: "cursor", type: "property", detail: 'cursor — Mouse cursor name (e.g. "hand2")' },
	{ label: "relief", type: "property", detail: 'relief — "flat", "raised", "sunken", "groove", "ridge"' },
	{ label: "bd", type: "property", detail: "bd — Border width in pixels" },
	{ label: "borderwidth", type: "property", detail: "borderwidth — Border width in pixels" },
	{ label: "highlightbackground", type: "property", detail: "highlightbackground — Focus highlight border color" },
	{ label: "highlightcolor", type: "property", detail: "highlightcolor — Focus highlight color when focused" },
	{ label: "highlightthickness", type: "property", detail: "highlightthickness — Focus highlight border width" },
	{ label: "padx", type: "property", detail: "padx — Horizontal padding in pixels" },
	{ label: "pady", type: "property", detail: "pady — Vertical padding in pixels" },
	{ label: "width", type: "property", detail: "width — Width (characters for text widgets, pixels for others)" },
	{ label: "height", type: "property", detail: "height — Height (lines for text widgets, pixels for others)" },
	{ label: "takefocus", type: "property", detail: "takefocus — Whether widget accepts keyboard focus" },
];

const tkButtonProps: MethodCompletion[] = [
	{ label: "text", type: "property", detail: 'text — Button label text' },
	{ label: "command", type: "property", detail: "command — Callback function on click" },
	{ label: "activebackground", type: "property", detail: "activebackground — Background when pressed" },
	{ label: "activeforeground", type: "property", detail: "activeforeground — Text color when pressed" },
	{ label: "disabledforeground", type: "property", detail: "disabledforeground — Text color when disabled" },
	{ label: "anchor", type: "property", detail: 'anchor — Text position: "center", "n", "s", "e", "w", etc.' },
	{ label: "justify", type: "property", detail: 'justify — Multi-line text alignment: "left", "center", "right"' },
	{ label: "wraplength", type: "property", detail: "wraplength — Max line width before wrapping (pixels)" },
	{ label: "image", type: "property", detail: "image — PhotoImage to display" },
	{ label: "compound", type: "property", detail: 'compound — Image/text layout: "top", "bottom", "left", "right"' },
];

const tkLabelProps: MethodCompletion[] = [
	{ label: "text", type: "property", detail: 'text — Label display text' },
	{ label: "textvariable", type: "property", detail: "textvariable — StringVar linked to label text" },
	{ label: "anchor", type: "property", detail: 'anchor — Text position: "center", "n", "s", "e", "w", etc.' },
	{ label: "justify", type: "property", detail: 'justify — Multi-line alignment: "left", "center", "right"' },
	{ label: "wraplength", type: "property", detail: "wraplength — Max line width before wrapping (pixels)" },
	{ label: "image", type: "property", detail: "image — PhotoImage to display" },
	{ label: "compound", type: "property", detail: 'compound — Image/text layout: "top", "bottom", "left", "right"' },
];

const tkEntryProps: MethodCompletion[] = [
	{ label: "textvariable", type: "property", detail: "textvariable — StringVar linked to entry text" },
	{ label: "show", type: "property", detail: 'show — Character mask (e.g. "*" for passwords)' },
	{ label: "justify", type: "property", detail: 'justify — Text alignment: "left", "center", "right"' },
	{ label: "insertbackground", type: "property", detail: "insertbackground — Cursor color" },
	{ label: "insertwidth", type: "property", detail: "insertwidth — Cursor width in pixels" },
	{ label: "selectbackground", type: "property", detail: "selectbackground — Selection highlight color" },
	{ label: "selectforeground", type: "property", detail: "selectforeground — Selected text color" },
	{ label: "disabledbackground", type: "property", detail: "disabledbackground — Background when disabled" },
	{ label: "readonlybackground", type: "property", detail: "readonlybackground — Background when readonly" },
];

const tkFrameProps: MethodCompletion[] = [
	{ label: "background", type: "property", detail: "background — Frame background color" },
];

const tkCheckboxProps: MethodCompletion[] = [
	{ label: "text", type: "property", detail: 'text — Checkbox label text' },
	{ label: "variable", type: "property", detail: "variable — IntVar/BooleanVar for check state" },
	{ label: "command", type: "property", detail: "command — Callback when toggled" },
	{ label: "onvalue", type: "property", detail: "onvalue — Value when checked (default 1)" },
	{ label: "offvalue", type: "property", detail: "offvalue — Value when unchecked (default 0)" },
	{ label: "anchor", type: "property", detail: 'anchor — Text position' },
	{ label: "indicatoron", type: "property", detail: "indicatoron — Show checkbox indicator (0 or 1)" },
	{ label: "selectcolor", type: "property", detail: "selectcolor — Checkbox indicator color when checked" },
];

const tkRadioProps: MethodCompletion[] = [
	{ label: "text", type: "property", detail: 'text — Radio button label text' },
	{ label: "variable", type: "property", detail: "variable — StringVar/IntVar for group value" },
	{ label: "value", type: "property", detail: "value — Value set when this radio is selected" },
	{ label: "command", type: "property", detail: "command — Callback when selected" },
	{ label: "anchor", type: "property", detail: 'anchor — Text position' },
	{ label: "indicatoron", type: "property", detail: "indicatoron — Show radio indicator (0 or 1)" },
	{ label: "selectcolor", type: "property", detail: "selectcolor — Indicator color when selected" },
];

const tkComboboxProps: MethodCompletion[] = [
	{ label: "textvariable", type: "property", detail: "textvariable — StringVar for current value" },
	{ label: "values", type: "property", detail: "values — List of dropdown options" },
	{ label: "justify", type: "property", detail: 'justify — Text alignment' },
	{ label: "postcommand", type: "property", detail: "postcommand — Callback before dropdown opens" },
];

const tkTextareaProps: MethodCompletion[] = [
	{ label: "wrap", type: "property", detail: 'wrap — "none", "char", or "word"' },
	{ label: "insertbackground", type: "property", detail: "insertbackground — Cursor color" },
	{ label: "selectbackground", type: "property", detail: "selectbackground — Selection highlight color" },
	{ label: "selectforeground", type: "property", detail: "selectforeground — Selected text color" },
	{ label: "spacing1", type: "property", detail: "spacing1 — Space above each line (pixels)" },
	{ label: "spacing2", type: "property", detail: "spacing2 — Space between wrapped lines (pixels)" },
	{ label: "spacing3", type: "property", detail: "spacing3 — Space below each line (pixels)" },
	{ label: "tabs", type: "property", detail: "tabs — Tab stop distances" },
	{ label: "undo", type: "property", detail: "undo — Enable undo stack (True/False)" },
	{ label: "maxundo", type: "property", detail: "maxundo — Max undo operations (-1 for unlimited)" },
];

const tkSliderProps: MethodCompletion[] = [
	{ label: "from_", type: "property", detail: "from_ — Minimum value" },
	{ label: "to", type: "property", detail: "to — Maximum value" },
	{ label: "orient", type: "property", detail: 'orient — "horizontal" or "vertical"' },
	{ label: "variable", type: "property", detail: "variable — DoubleVar/IntVar for current value" },
	{ label: "command", type: "property", detail: "command — Callback on value change" },
	{ label: "resolution", type: "property", detail: "resolution — Step size (0 for continuous)" },
	{ label: "tickinterval", type: "property", detail: "tickinterval — Interval between tick marks" },
	{ label: "showvalue", type: "property", detail: "showvalue — Show current value label (0 or 1)" },
	{ label: "length", type: "property", detail: "length — Slider length in pixels" },
	{ label: "sliderlength", type: "property", detail: "sliderlength — Slider handle length in pixels" },
	{ label: "troughcolor", type: "property", detail: "troughcolor — Trough (track) color" },
	{ label: "label", type: "property", detail: "label — Text label displayed next to slider" },
];

const tkSpinboxProps: MethodCompletion[] = [
	{ label: "from_", type: "property", detail: "from_ — Minimum value" },
	{ label: "to", type: "property", detail: "to — Maximum value" },
	{ label: "increment", type: "property", detail: "increment — Step size" },
	{ label: "textvariable", type: "property", detail: "textvariable — StringVar for current value" },
	{ label: "values", type: "property", detail: "values — Tuple of allowed values" },
	{ label: "command", type: "property", detail: "command — Callback on value change" },
	{ label: "wrap", type: "property", detail: "wrap — Wrap around at min/max (True/False)" },
	{ label: "format", type: "property", detail: 'format — Value format string (e.g. "%10.4f")' },
	{ label: "justify", type: "property", detail: 'justify — Text alignment' },
];

const tkListboxProps: MethodCompletion[] = [
	{ label: "selectmode", type: "property", detail: 'selectmode — "single", "browse", "multiple", "extended"' },
	{ label: "listvariable", type: "property", detail: "listvariable — Variable linked to list items" },
	{ label: "selectbackground", type: "property", detail: "selectbackground — Selection highlight color" },
	{ label: "selectforeground", type: "property", detail: "selectforeground — Selected text color" },
	{ label: "activestyle", type: "property", detail: 'activestyle — "dotbox", "underline", or "none"' },
	{ label: "exportselection", type: "property", detail: "exportselection — Export selection to X clipboard" },
];

const tkProgressbarProps: MethodCompletion[] = [
	{ label: "mode", type: "property", detail: 'mode — "determinate" or "indeterminate"' },
	{ label: "maximum", type: "property", detail: "maximum — Maximum progress value" },
	{ label: "value", type: "property", detail: "value — Current progress value" },
	{ label: "variable", type: "property", detail: "variable — DoubleVar for progress value" },
	{ label: "orient", type: "property", detail: 'orient — "horizontal" or "vertical"' },
	{ label: "length", type: "property", detail: "length — Bar length in pixels" },
];

const tkSeparatorProps: MethodCompletion[] = [
	{ label: "orient", type: "property", detail: 'orient — "horizontal" or "vertical"' },
];

export const tkCanvasProps: MethodCompletion[] = [
	{ label: "background", type: "property", detail: "background — Canvas background color" },
	{ label: "scrollregion", type: "property", detail: "scrollregion — Scrollable area (x1, y1, x2, y2)" },
	{ label: "xscrollcommand", type: "property", detail: "xscrollcommand — Horizontal scrollbar callback" },
	{ label: "yscrollcommand", type: "property", detail: "yscrollcommand — Vertical scrollbar callback" },
	{ label: "confine", type: "property", detail: "confine — Restrict view to scroll region" },
	{ label: "closeenough", type: "property", detail: "closeenough — Proximity for item detection (pixels)" },
];

const tkImageProps: MethodCompletion[] = [
	{ label: "image", type: "property", detail: "image — PhotoImage to display" },
	{ label: "anchor", type: "property", detail: 'anchor — Image position: "center", "n", "s", "e", "w"' },
];

export const tkTreeview: MethodCompletion[] = [
	{ label: "insert", type: "method", detail: 'insert(parent, index, **kw) — Insert item' },
	{ label: "delete", type: "method", detail: "delete(*items) — Delete items" },
	{ label: "heading", type: "method", detail: 'heading(column, **kw) — Configure column heading' },
	{ label: "column", type: "method", detail: "column(column, **kw) — Configure column" },
	{ label: "get_children", type: "method", detail: "get_children(item?) — Get child item IDs" },
	{ label: "selection", type: "method", detail: "selection() — Get selected items" },
	{ label: "item", type: "method", detail: "item(item, **kw) — Get/set item options" },
	{ label: "set", type: "method", detail: "set(item, column, value) — Set cell value" },
	{ label: "see", type: "method", detail: "see(item) — Scroll to make item visible" },
	{ label: "focus", type: "method", detail: "focus(item?) — Get/set focused item" },
];

const tkNotebook: MethodCompletion[] = [
	{ label: "add", type: "method", detail: "add(widget, **kw) — Add tab" },
	{ label: "forget", type: "method", detail: "forget(tab_id) — Remove tab" },
	{ label: "select", type: "method", detail: "select(tab_id?) — Get/set selected tab" },
	{ label: "tab", type: "method", detail: "tab(tab_id, **kw) — Get/set tab options" },
	{ label: "index", type: "method", detail: "index(tab_id) — Get tab index" },
	{ label: "tabs", type: "method", detail: "tabs() — Get list of tab IDs" },
];

export const tkinterCompletions: Record<string, MethodCompletion[]> = {
	button: [...tkCommon, ...tkButton, ...tkCommonProps, ...tkButtonProps],
	label: [...tkCommon, ...tkCommonProps, ...tkLabelProps],
	entry: [...tkCommon, ...tkEntry, ...tkCommonProps, ...tkEntryProps],
	frame: [...tkCommon, ...tkCommonProps, ...tkFrameProps],
	checkbox: [...tkCommon, ...tkCheckbox, ...tkCommonProps, ...tkCheckboxProps],
	radio: [...tkCommon, ...tkRadio, ...tkCommonProps, ...tkRadioProps],
	combobox: [...tkCommon, ...tkCombobox, ...tkCommonProps, ...tkComboboxProps],
	textarea: [...tkCommon, ...tkTextarea, ...tkCommonProps, ...tkTextareaProps],
	slider: [...tkCommon, ...tkSlider, ...tkCommonProps, ...tkSliderProps],
	spinbox: [...tkCommon, ...tkSpinbox, ...tkCommonProps, ...tkSpinboxProps],
	listbox: [...tkCommon, ...tkListbox, ...tkCommonProps, ...tkListboxProps],
	progressbar: [...tkCommon, ...tkProgressbar, ...tkCommonProps, ...tkProgressbarProps],
	separator: [...tkCommon, ...tkCommonProps, ...tkSeparatorProps],
	canvas: [...tkCommon, ...tkCanvas, ...tkCommonProps, ...tkCanvasProps],
	image: [...tkCommon, ...tkCommonProps, ...tkImageProps],
	menubar: [...tkCommon, { label: "add_cascade", type: "method", detail: "add_cascade(label=, menu=) — Add dropdown menu" }, { label: "add_command", type: "method", detail: "add_command(label=, command=) — Add menu item" }, { label: "add_separator", type: "method", detail: "add_separator() — Add separator line" }],
	treeview: [...tkCommon, ...tkTreeview],
	notebook: [...tkCommon, ...tkNotebook],
	labelframe: [...tkCommon, ...tkCommonProps, ...tkFrameProps],
	messagebox: [...tkCommon, ...tkButton, ...tkCommonProps, ...tkButtonProps],
	filepicker: [...tkCommon, ...tkEntry, ...tkCommonProps, ...tkEntryProps],
	scrollframe: [...tkCommon, ...tkCommonProps, ...tkFrameProps],
	panedwindow: [...tkCommon, { label: "add", type: "method", detail: "add(widget, **kw) — Add pane" }, { label: "remove", type: "method", detail: "remove(widget) — Remove pane" }, { label: "sashpos", type: "method", detail: "sashpos(index, newpos?) — Get/set sash position" }],
	statusbar: [...tkCommon, ...tkCommonProps, ...tkLabelProps],
	toolbar: [...tkCommon, ...tkCommonProps, ...tkFrameProps],
	datepicker: [...tkCommon, ...tkEntry, ...tkCommonProps, ...tkEntryProps],
	colorpicker: [...tkCommon, ...tkButton, ...tkCommonProps, ...tkButtonProps],
	hyperlink: [...tkCommon, ...tkCommonProps, ...tkLabelProps],
	timer: [...tkCommon, ...tkCommonProps, ...tkLabelProps],
	led: [...tkCommon, ...tkCanvas, ...tkCommonProps, ...tkCanvasProps],
	chart: [...tkCommon, ...tkCanvas, ...tkCommonProps, ...tkCanvasProps],
};
