/**
 * Framework-specific widget method/property completions for Monaco editor.
 *
 * Ported from the orphaned per-framework completion files:
 *   lib/completions/{tkinter,customtkinter,pyqt,kivy,toga,wxpython}.ts
 */

// ─── Types ──────────────────────────────────────────────────────────────────

export interface MethodCompletion {
	label: string;
	type: "method" | "property";
	detail: string;
}

// ─── Tkinter ────────────────────────────────────────────────────────────────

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

const tkCanvas: MethodCompletion[] = [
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
	{ label: "text", type: "property", detail: "text — Button label text" },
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
	{ label: "text", type: "property", detail: "text — Label display text" },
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
	{ label: "text", type: "property", detail: "text — Checkbox label text" },
	{ label: "variable", type: "property", detail: "variable — IntVar/BooleanVar for check state" },
	{ label: "command", type: "property", detail: "command — Callback when toggled" },
	{ label: "onvalue", type: "property", detail: "onvalue — Value when checked (default 1)" },
	{ label: "offvalue", type: "property", detail: "offvalue — Value when unchecked (default 0)" },
	{ label: "anchor", type: "property", detail: "anchor — Text position" },
	{ label: "indicatoron", type: "property", detail: "indicatoron — Show checkbox indicator (0 or 1)" },
	{ label: "selectcolor", type: "property", detail: "selectcolor — Checkbox indicator color when checked" },
];

const tkRadioProps: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Radio button label text" },
	{ label: "variable", type: "property", detail: "variable — StringVar/IntVar for group value" },
	{ label: "value", type: "property", detail: "value — Value set when this radio is selected" },
	{ label: "command", type: "property", detail: "command — Callback when selected" },
	{ label: "anchor", type: "property", detail: "anchor — Text position" },
	{ label: "indicatoron", type: "property", detail: "indicatoron — Show radio indicator (0 or 1)" },
	{ label: "selectcolor", type: "property", detail: "selectcolor — Indicator color when selected" },
];

const tkComboboxProps: MethodCompletion[] = [
	{ label: "textvariable", type: "property", detail: "textvariable — StringVar for current value" },
	{ label: "values", type: "property", detail: "values — List of dropdown options" },
	{ label: "justify", type: "property", detail: "justify — Text alignment" },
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
	{ label: "justify", type: "property", detail: "justify — Text alignment" },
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

const tkCanvasProps: MethodCompletion[] = [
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

const tkTreeview: MethodCompletion[] = [
	{ label: "insert", type: "method", detail: "insert(parent, index, **kw) — Insert item" },
	{ label: "delete", type: "method", detail: "delete(*items) — Delete items" },
	{ label: "heading", type: "method", detail: "heading(column, **kw) — Configure column heading" },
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

const tkinterCompletions: Record<string, MethodCompletion[]> = {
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

// ─── CustomTkinter ──────────────────────────────────────────────────────────

const ctkCommon: MethodCompletion[] = [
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
];

const ctkButton: MethodCompletion[] = [
	{ label: "invoke", type: "method", detail: "invoke() — Invoke the button command" },
];

const ctkEntry: MethodCompletion[] = [
	{ label: "get", type: "method", detail: "get() — Get entry text" },
	{ label: "insert", type: "method", detail: "insert(index, string) — Insert text" },
	{ label: "delete", type: "method", detail: "delete(first, last) — Delete text range" },
];

const ctkCheckbox: MethodCompletion[] = [
	{ label: "select", type: "method", detail: "select() — Check the checkbox" },
	{ label: "deselect", type: "method", detail: "deselect() — Uncheck the checkbox" },
	{ label: "toggle", type: "method", detail: "toggle() — Toggle the checkbox" },
	{ label: "get", type: "method", detail: "get() — Get current value (0 or 1)" },
];

const ctkRadio: MethodCompletion[] = [
	{ label: "select", type: "method", detail: "select() — Select this radio button" },
	{ label: "deselect", type: "method", detail: "deselect() — Deselect this radio button" },
];

const ctkCombobox: MethodCompletion[] = [
	{ label: "get", type: "method", detail: "get() — Get current value" },
	{ label: "set", type: "method", detail: "set(value) — Set current value" },
];

const ctkSlider: MethodCompletion[] = [
	{ label: "get", type: "method", detail: "get() — Get current slider value" },
	{ label: "set", type: "method", detail: "set(value) — Set slider value" },
];

const ctkTextarea: MethodCompletion[] = [
	{ label: "get", type: "method", detail: 'get(start, end) — Get text (e.g. "0.0", "end")' },
	{ label: "insert", type: "method", detail: "insert(index, text) — Insert text" },
	{ label: "delete", type: "method", detail: "delete(start, end) — Delete text" },
];

const ctkProgressbar: MethodCompletion[] = [
	{ label: "start", type: "method", detail: "start() — Start auto-increment" },
	{ label: "stop", type: "method", detail: "stop() — Stop auto-increment" },
	{ label: "step", type: "method", detail: "step() — Increment by one step" },
	{ label: "set", type: "method", detail: "set(value) — Set progress (0.0 to 1.0)" },
	{ label: "get", type: "method", detail: "get() — Get current progress" },
];

const ctkCommonProps: MethodCompletion[] = [
	{ label: "fg_color", type: "property", detail: "fg_color — Widget foreground/fill color" },
	{ label: "bg_color", type: "property", detail: "bg_color — Widget background color (usually transparent)" },
	{ label: "text_color", type: "property", detail: "text_color — Text color" },
	{ label: "font", type: "property", detail: 'font — Font tuple (e.g. ("Arial", 12))' },
	{ label: "state", type: "property", detail: 'state — "normal" or "disabled"' },
	{ label: "width", type: "property", detail: "width — Width in pixels" },
	{ label: "height", type: "property", detail: "height — Height in pixels" },
	{ label: "corner_radius", type: "property", detail: "corner_radius — Rounded corner radius in pixels" },
	{ label: "border_width", type: "property", detail: "border_width — Border width in pixels" },
	{ label: "border_color", type: "property", detail: "border_color — Border color" },
	{ label: "cursor", type: "property", detail: 'cursor — Mouse cursor name (e.g. "hand2")' },
];

const ctkButtonProps: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Button label text" },
	{ label: "command", type: "property", detail: "command — Callback function on click" },
	{ label: "hover_color", type: "property", detail: "hover_color — Color on mouse hover" },
	{ label: "text_color_disabled", type: "property", detail: "text_color_disabled — Text color when disabled" },
	{ label: "image", type: "property", detail: "image — CTkImage to display" },
	{ label: "compound", type: "property", detail: 'compound — Image/text layout: "top", "bottom", "left", "right"' },
	{ label: "anchor", type: "property", detail: 'anchor — Text alignment: "center", "w", "e"' },
];

const ctkLabelProps: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Label display text" },
	{ label: "textvariable", type: "property", detail: "textvariable — StringVar linked to label text" },
	{ label: "anchor", type: "property", detail: 'anchor — Text position: "center", "w", "e"' },
	{ label: "justify", type: "property", detail: 'justify — Multi-line alignment: "left", "center", "right"' },
	{ label: "wraplength", type: "property", detail: "wraplength — Max line width before wrapping" },
	{ label: "image", type: "property", detail: "image — CTkImage to display" },
	{ label: "compound", type: "property", detail: "compound — Image/text layout" },
];

const ctkEntryProps: MethodCompletion[] = [
	{ label: "placeholder_text", type: "property", detail: "placeholder_text — Placeholder text" },
	{ label: "placeholder_text_color", type: "property", detail: "placeholder_text_color — Placeholder color" },
	{ label: "textvariable", type: "property", detail: "textvariable — StringVar linked to entry text" },
	{ label: "show", type: "property", detail: 'show — Character mask (e.g. "*" for passwords)' },
	{ label: "justify", type: "property", detail: 'justify — Text alignment: "left", "center", "right"' },
];

const ctkFrameProps: MethodCompletion[] = [
	{ label: "bg_color", type: "property", detail: "bg_color — Background behind the frame" },
];

const ctkCheckboxProps: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Checkbox label text" },
	{ label: "variable", type: "property", detail: "variable — IntVar/StringVar for check state" },
	{ label: "command", type: "property", detail: "command — Callback when toggled" },
	{ label: "onvalue", type: "property", detail: "onvalue — Value when checked (default 1)" },
	{ label: "offvalue", type: "property", detail: "offvalue — Value when unchecked (default 0)" },
	{ label: "hover_color", type: "property", detail: "hover_color — Hover color" },
	{ label: "checkmark_color", type: "property", detail: "checkmark_color — Checkmark color" },
	{ label: "text_color_disabled", type: "property", detail: "text_color_disabled — Text color when disabled" },
];

const ctkRadioProps: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Radio button label text" },
	{ label: "variable", type: "property", detail: "variable — StringVar/IntVar for group value" },
	{ label: "value", type: "property", detail: "value — Value when this radio is selected" },
	{ label: "command", type: "property", detail: "command — Callback when selected" },
	{ label: "hover_color", type: "property", detail: "hover_color — Hover color" },
	{ label: "text_color_disabled", type: "property", detail: "text_color_disabled — Text color when disabled" },
];

const ctkComboboxProps: MethodCompletion[] = [
	{ label: "values", type: "property", detail: "values — List of dropdown options" },
	{ label: "variable", type: "property", detail: "variable — StringVar for current value" },
	{ label: "command", type: "property", detail: "command — Callback on selection change" },
	{ label: "hover_color", type: "property", detail: "hover_color — Hover color" },
	{ label: "dropdown_fg_color", type: "property", detail: "dropdown_fg_color — Dropdown background color" },
	{ label: "dropdown_hover_color", type: "property", detail: "dropdown_hover_color — Dropdown item hover color" },
	{ label: "dropdown_text_color", type: "property", detail: "dropdown_text_color — Dropdown text color" },
	{ label: "button_color", type: "property", detail: "button_color — Dropdown button color" },
	{ label: "button_hover_color", type: "property", detail: "button_hover_color — Dropdown button hover color" },
	{ label: "justify", type: "property", detail: "justify — Text alignment" },
];

const ctkTextareaProps: MethodCompletion[] = [
	{ label: "wrap", type: "property", detail: 'wrap — "none", "char", or "word"' },
	{ label: "scrollbar_button_color", type: "property", detail: "scrollbar_button_color — Scrollbar thumb color" },
	{ label: "scrollbar_button_hover_color", type: "property", detail: "scrollbar_button_hover_color — Scrollbar thumb hover color" },
	{ label: "activate_scrollbars", type: "property", detail: "activate_scrollbars — Show scrollbars (True/False)" },
];

const ctkSliderProps: MethodCompletion[] = [
	{ label: "from_", type: "property", detail: "from_ — Minimum value" },
	{ label: "to", type: "property", detail: "to — Maximum value" },
	{ label: "number_of_steps", type: "property", detail: "number_of_steps — Number of discrete steps" },
	{ label: "orientation", type: "property", detail: 'orientation — "horizontal" or "vertical"' },
	{ label: "variable", type: "property", detail: "variable — DoubleVar for current value" },
	{ label: "command", type: "property", detail: "command — Callback on value change" },
	{ label: "hover", type: "property", detail: "hover — Show hover effect (True/False)" },
	{ label: "button_color", type: "property", detail: "button_color — Slider handle color" },
	{ label: "button_hover_color", type: "property", detail: "button_hover_color — Slider handle hover color" },
	{ label: "progress_color", type: "property", detail: "progress_color — Filled track color" },
];

const ctkSpinboxProps: MethodCompletion[] = [
	{ label: "from_", type: "property", detail: "from_ — Minimum value" },
	{ label: "to", type: "property", detail: "to — Maximum value" },
	{ label: "step_size", type: "property", detail: "step_size — Step increment value" },
	{ label: "textvariable", type: "property", detail: "textvariable — StringVar for current value" },
	{ label: "command", type: "property", detail: "command — Callback on value change" },
	{ label: "values", type: "property", detail: "values — Tuple of allowed values" },
	{ label: "wrap", type: "property", detail: "wrap — Wrap around at min/max (True/False)" },
	{ label: "button_color", type: "property", detail: "button_color — Spin button color" },
	{ label: "button_hover_color", type: "property", detail: "button_hover_color — Spin button hover color" },
	{ label: "justify", type: "property", detail: "justify — Text alignment" },
];

const ctkProgressbarProps: MethodCompletion[] = [
	{ label: "mode", type: "property", detail: 'mode — "determinate" or "indeterminate"' },
	{ label: "orientation", type: "property", detail: 'orientation — "horizontal" or "vertical"' },
	{ label: "determinate_speed", type: "property", detail: "determinate_speed — Animation speed" },
	{ label: "indeterminate_speed", type: "property", detail: "indeterminate_speed — Animation speed" },
	{ label: "progress_color", type: "property", detail: "progress_color — Progress bar fill color" },
];

const ctkSeparatorProps: MethodCompletion[] = [
	{ label: "orient", type: "property", detail: 'orient — "horizontal" or "vertical"' },
];

const ctkImageProps: MethodCompletion[] = [
	{ label: "image", type: "property", detail: "image — CTkImage to display" },
	{ label: "anchor", type: "property", detail: "anchor — Image position" },
	{ label: "text", type: "property", detail: "text — Text alongside image" },
	{ label: "compound", type: "property", detail: "compound — Image/text layout" },
];

const ctkTabview: MethodCompletion[] = [
	{ label: "add", type: "method", detail: "add(name) — Add tab" },
	{ label: "delete", type: "method", detail: "delete(name) — Delete tab" },
	{ label: "set", type: "method", detail: "set(name) — Select tab" },
	{ label: "get", type: "method", detail: "get() -> str — Get selected tab name" },
	{ label: "tab", type: "method", detail: "tab(name) -> CTkFrame — Get tab frame" },
];

const customtkinterCompletions: Record<string, MethodCompletion[]> = {
	button: [...ctkCommon, ...ctkButton, ...ctkCommonProps, ...ctkButtonProps],
	label: [...ctkCommon, ...ctkCommonProps, ...ctkLabelProps],
	entry: [...ctkCommon, ...ctkEntry, ...ctkCommonProps, ...ctkEntryProps],
	frame: [...ctkCommon, ...ctkCommonProps, ...ctkFrameProps],
	checkbox: [...ctkCommon, ...ctkCheckbox, ...ctkCommonProps, ...ctkCheckboxProps],
	radio: [...ctkCommon, ...ctkRadio, ...ctkCommonProps, ...ctkRadioProps],
	combobox: [...ctkCommon, ...ctkCombobox, ...ctkCommonProps, ...ctkComboboxProps],
	textarea: [...ctkCommon, ...ctkTextarea, ...ctkCommonProps, ...ctkTextareaProps],
	slider: [...ctkCommon, ...ctkSlider, ...ctkCommonProps, ...ctkSliderProps],
	spinbox: [...ctkCommon, ...ctkEntry, ...ctkCommonProps, ...ctkSpinboxProps],
	listbox: [...ctkCommon, ...ctkCommonProps],
	progressbar: [...ctkCommon, ...ctkProgressbar, ...ctkCommonProps, ...ctkProgressbarProps],
	separator: [...ctkCommon, ...ctkCommonProps, ...ctkSeparatorProps],
	canvas: [...ctkCommon, ...ctkCommonProps],
	image: [...ctkCommon, ...ctkCommonProps, ...ctkImageProps],
	menubar: [...ctkCommon, { label: "add_cascade", type: "method", detail: "add_cascade(label=, menu=) — Add dropdown menu" }, { label: "add_command", type: "method", detail: "add_command(label=, command=) — Add menu item" }],
	treeview: [...ctkCommon, ...tkTreeview],
	notebook: [...ctkCommon, ...ctkTabview, ...ctkCommonProps],
	labelframe: [...ctkCommon, ...ctkCommonProps, ...ctkFrameProps],
	messagebox: [...ctkCommon, ...ctkButton, ...ctkCommonProps, ...ctkButtonProps],
	filepicker: [...ctkCommon, ...ctkEntry, ...ctkCommonProps, ...ctkEntryProps],
	scrollframe: [...ctkCommon, ...ctkCommonProps, ...ctkFrameProps],
	panedwindow: [...ctkCommon, ...ctkCommonProps, ...ctkFrameProps],
	statusbar: [...ctkCommon, ...ctkCommonProps, ...ctkLabelProps],
	toolbar: [...ctkCommon, ...ctkCommonProps, ...ctkFrameProps],
	datepicker: [...ctkCommon, ...ctkEntry, ...ctkCommonProps, ...ctkEntryProps],
	colorpicker: [...ctkCommon, ...ctkButton, ...ctkCommonProps, ...ctkButtonProps],
	hyperlink: [...ctkCommon, ...ctkCommonProps, ...ctkLabelProps],
	timer: [...ctkCommon, ...ctkCommonProps, ...ctkLabelProps],
	led: [...ctkCommon, ...tkCanvas, ...ctkCommonProps, ...tkCanvasProps],
	chart: [...ctkCommon, ...tkCanvas, ...ctkCommonProps, ...tkCanvasProps],
};

// ─── PyQt5 ──────────────────────────────────────────────────────────────────

const pyqtCommon: MethodCompletion[] = [
	{ label: "setEnabled", type: "method", detail: "setEnabled(bool) — Enable/disable widget" },
	{ label: "isEnabled", type: "method", detail: "isEnabled() -> bool" },
	{ label: "setVisible", type: "method", detail: "setVisible(bool) — Show/hide widget" },
	{ label: "isVisible", type: "method", detail: "isVisible() -> bool" },
	{ label: "setStyleSheet", type: "method", detail: "setStyleSheet(str) — Set CSS style" },
	{ label: "setGeometry", type: "method", detail: "setGeometry(x, y, w, h) — Set position and size" },
	{ label: "resize", type: "method", detail: "resize(w, h) — Resize widget" },
	{ label: "move", type: "method", detail: "move(x, y) — Move widget" },
	{ label: "show", type: "method", detail: "show() — Show widget" },
	{ label: "hide", type: "method", detail: "hide() — Hide widget" },
	{ label: "setToolTip", type: "method", detail: "setToolTip(str) — Set tooltip text" },
	{ label: "setFont", type: "method", detail: "setFont(QFont) — Set widget font" },
	{ label: "deleteLater", type: "method", detail: "deleteLater() — Schedule for deletion" },
	{ label: "update", type: "method", detail: "update() — Update widget" },
	{ label: "repaint", type: "method", detail: "repaint() — Force repaint" },
	{ label: "setObjectName", type: "method", detail: "setObjectName(str) — Set object name" },
	{ label: "width", type: "method", detail: "width() -> int" },
	{ label: "height", type: "method", detail: "height() -> int" },
	{ label: "setMinimumSize", type: "method", detail: "setMinimumSize(w, h) — Set minimum size" },
	{ label: "setMaximumSize", type: "method", detail: "setMaximumSize(w, h) — Set maximum size" },
];

const pyqtButton: MethodCompletion[] = [
	{ label: "setText", type: "method", detail: "setText(str) — Set button text" },
	{ label: "text", type: "method", detail: "text() -> str — Get button text" },
	{ label: "setIcon", type: "method", detail: "setIcon(QIcon) — Set button icon" },
	{ label: "clicked", type: "property", detail: "clicked — Signal emitted on click" },
	{ label: "setCheckable", type: "method", detail: "setCheckable(bool) — Make toggle button" },
	{ label: "isChecked", type: "method", detail: "isChecked() -> bool" },
	{ label: "setChecked", type: "method", detail: "setChecked(bool) — Set checked state" },
	{ label: "setFlat", type: "method", detail: "setFlat(bool) — Set flat appearance" },
];

const pyqtLabel: MethodCompletion[] = [
	{ label: "setText", type: "method", detail: "setText(str) — Set label text" },
	{ label: "text", type: "method", detail: "text() -> str — Get label text" },
	{ label: "setPixmap", type: "method", detail: "setPixmap(QPixmap) — Set label image" },
	{ label: "setAlignment", type: "method", detail: "setAlignment(Qt.Alignment) — Set text alignment" },
	{ label: "setWordWrap", type: "method", detail: "setWordWrap(bool) — Enable word wrap" },
	{ label: "setScaledContents", type: "method", detail: "setScaledContents(bool) — Scale pixmap to fit" },
];

const pyqtEntry: MethodCompletion[] = [
	{ label: "text", type: "method", detail: "text() -> str — Get text" },
	{ label: "setText", type: "method", detail: "setText(str) — Set text" },
	{ label: "setPlaceholderText", type: "method", detail: "setPlaceholderText(str) — Set placeholder" },
	{ label: "clear", type: "method", detail: "clear() — Clear text" },
	{ label: "setReadOnly", type: "method", detail: "setReadOnly(bool) — Set read-only" },
	{ label: "setEchoMode", type: "method", detail: "setEchoMode(mode) — Set echo mode (password)" },
	{ label: "selectAll", type: "method", detail: "selectAll() — Select all text" },
	{ label: "textChanged", type: "property", detail: "textChanged — Signal on text change" },
	{ label: "returnPressed", type: "property", detail: "returnPressed — Signal on Enter key" },
];

const pyqtTextarea: MethodCompletion[] = [
	{ label: "toPlainText", type: "method", detail: "toPlainText() -> str — Get plain text" },
	{ label: "setPlainText", type: "method", detail: "setPlainText(str) — Set plain text" },
	{ label: "toHtml", type: "method", detail: "toHtml() -> str — Get HTML content" },
	{ label: "setHtml", type: "method", detail: "setHtml(str) — Set HTML content" },
	{ label: "append", type: "method", detail: "append(str) — Append text" },
	{ label: "clear", type: "method", detail: "clear() — Clear content" },
	{ label: "setReadOnly", type: "method", detail: "setReadOnly(bool) — Set read-only" },
	{ label: "textChanged", type: "property", detail: "textChanged — Signal on text change" },
];

const pyqtCheckbox: MethodCompletion[] = [
	{ label: "isChecked", type: "method", detail: "isChecked() -> bool" },
	{ label: "setChecked", type: "method", detail: "setChecked(bool) — Set checked state" },
	{ label: "setText", type: "method", detail: "setText(str) — Set label text" },
	{ label: "text", type: "method", detail: "text() -> str — Get label text" },
	{ label: "stateChanged", type: "property", detail: "stateChanged — Signal on state change" },
];

const pyqtRadio: MethodCompletion[] = [
	{ label: "isChecked", type: "method", detail: "isChecked() -> bool" },
	{ label: "setChecked", type: "method", detail: "setChecked(bool) — Set checked state" },
	{ label: "setText", type: "method", detail: "setText(str) — Set label text" },
	{ label: "text", type: "method", detail: "text() -> str — Get label text" },
	{ label: "toggled", type: "property", detail: "toggled — Signal on toggle" },
];

const pyqtCombobox: MethodCompletion[] = [
	{ label: "currentText", type: "method", detail: "currentText() -> str — Get selected text" },
	{ label: "currentIndex", type: "method", detail: "currentIndex() -> int — Get selected index" },
	{ label: "addItem", type: "method", detail: "addItem(str) — Add item" },
	{ label: "addItems", type: "method", detail: "addItems(list) — Add multiple items" },
	{ label: "setCurrentIndex", type: "method", detail: "setCurrentIndex(int) — Set selected index" },
	{ label: "setCurrentText", type: "method", detail: "setCurrentText(str) — Set selected text" },
	{ label: "clear", type: "method", detail: "clear() — Remove all items" },
	{ label: "count", type: "method", detail: "count() -> int — Get item count" },
	{ label: "currentIndexChanged", type: "property", detail: "currentIndexChanged — Signal on selection change" },
];

const pyqtSlider: MethodCompletion[] = [
	{ label: "value", type: "method", detail: "value() -> int — Get current value" },
	{ label: "setValue", type: "method", detail: "setValue(int) — Set current value" },
	{ label: "setMinimum", type: "method", detail: "setMinimum(int) — Set minimum value" },
	{ label: "setMaximum", type: "method", detail: "setMaximum(int) — Set maximum value" },
	{ label: "setRange", type: "method", detail: "setRange(min, max) — Set value range" },
	{ label: "setOrientation", type: "method", detail: "setOrientation(Qt.Orientation)" },
	{ label: "valueChanged", type: "property", detail: "valueChanged — Signal on value change" },
];

const pyqtSpinbox: MethodCompletion[] = [
	{ label: "value", type: "method", detail: "value() -> int — Get current value" },
	{ label: "setValue", type: "method", detail: "setValue(int) — Set current value" },
	{ label: "setMinimum", type: "method", detail: "setMinimum(int) — Set minimum" },
	{ label: "setMaximum", type: "method", detail: "setMaximum(int) — Set maximum" },
	{ label: "setSingleStep", type: "method", detail: "setSingleStep(int) — Set step size" },
	{ label: "setRange", type: "method", detail: "setRange(min, max) — Set value range" },
	{ label: "valueChanged", type: "property", detail: "valueChanged — Signal on value change" },
];

const pyqtListbox: MethodCompletion[] = [
	{ label: "addItem", type: "method", detail: "addItem(str) — Add item" },
	{ label: "addItems", type: "method", detail: "addItems(list) — Add multiple items" },
	{ label: "currentItem", type: "method", detail: "currentItem() -> QListWidgetItem" },
	{ label: "currentRow", type: "method", detail: "currentRow() -> int — Get selected row" },
	{ label: "item", type: "method", detail: "item(row) -> QListWidgetItem" },
	{ label: "count", type: "method", detail: "count() -> int — Get item count" },
	{ label: "clear", type: "method", detail: "clear() — Remove all items" },
	{ label: "takeItem", type: "method", detail: "takeItem(row) — Remove and return item" },
	{ label: "insertItem", type: "method", detail: "insertItem(row, str) — Insert item at row" },
	{ label: "itemClicked", type: "property", detail: "itemClicked — Signal on item click" },
];

const pyqtProgressbar: MethodCompletion[] = [
	{ label: "setValue", type: "method", detail: "setValue(int) — Set progress value" },
	{ label: "value", type: "method", detail: "value() -> int — Get progress value" },
	{ label: "setMinimum", type: "method", detail: "setMinimum(int) — Set minimum" },
	{ label: "setMaximum", type: "method", detail: "setMaximum(int) — Set maximum" },
	{ label: "setRange", type: "method", detail: "setRange(min, max) — Set value range" },
	{ label: "reset", type: "method", detail: "reset() — Reset progress" },
];

const pyqtTreeview: MethodCompletion[] = [
	{ label: "setColumnCount", type: "method", detail: "setColumnCount(int) — Set number of columns" },
	{ label: "setHeaderLabels", type: "method", detail: "setHeaderLabels(list) — Set column headers" },
	{ label: "addTopLevelItem", type: "method", detail: "addTopLevelItem(QTreeWidgetItem)" },
	{ label: "currentItem", type: "method", detail: "currentItem() -> QTreeWidgetItem" },
	{ label: "clear", type: "method", detail: "clear() — Remove all items" },
	{ label: "itemClicked", type: "property", detail: "itemClicked — Signal on item click" },
];

const pyqtNotebook: MethodCompletion[] = [
	{ label: "addTab", type: "method", detail: "addTab(widget, label) — Add tab" },
	{ label: "removeTab", type: "method", detail: "removeTab(index) — Remove tab" },
	{ label: "setCurrentIndex", type: "method", detail: "setCurrentIndex(int) — Select tab" },
	{ label: "currentIndex", type: "method", detail: "currentIndex() -> int" },
	{ label: "count", type: "method", detail: "count() -> int — Get tab count" },
	{ label: "tabText", type: "method", detail: "tabText(index) -> str" },
	{ label: "currentChanged", type: "property", detail: "currentChanged — Signal on tab change" },
];

const pyqtCompletions: Record<string, MethodCompletion[]> = {
	button: [...pyqtCommon, ...pyqtButton],
	label: [...pyqtCommon, ...pyqtLabel],
	entry: [...pyqtCommon, ...pyqtEntry],
	frame: [...pyqtCommon],
	checkbox: [...pyqtCommon, ...pyqtCheckbox],
	radio: [...pyqtCommon, ...pyqtRadio],
	combobox: [...pyqtCommon, ...pyqtCombobox],
	textarea: [...pyqtCommon, ...pyqtTextarea],
	slider: [...pyqtCommon, ...pyqtSlider],
	spinbox: [...pyqtCommon, ...pyqtSpinbox],
	listbox: [...pyqtCommon, ...pyqtListbox],
	progressbar: [...pyqtCommon, ...pyqtProgressbar],
	separator: [...pyqtCommon],
	canvas: [...pyqtCommon],
	image: [...pyqtCommon, ...pyqtLabel],
	menubar: [...pyqtCommon, { label: "addMenu", type: "method", detail: "addMenu(menu) — Add menu to bar" }, { label: "clear", type: "method", detail: "clear() — Remove all menus" }],
	treeview: [...pyqtCommon, ...pyqtTreeview],
	notebook: [...pyqtCommon, ...pyqtNotebook],
	labelframe: [...pyqtCommon, { label: "setTitle", type: "method", detail: "setTitle(str) — Set group title" }, { label: "title", type: "method", detail: "title() -> str" }],
	messagebox: [...pyqtCommon, ...pyqtButton],
	filepicker: [...pyqtCommon, ...pyqtEntry],
	scrollframe: [...pyqtCommon, { label: "setWidgetResizable", type: "method", detail: "setWidgetResizable(bool)" }, { label: "setWidget", type: "method", detail: "setWidget(widget) — Set scrollable content" }],
	panedwindow: [...pyqtCommon, { label: "addWidget", type: "method", detail: "addWidget(widget) — Add pane" }, { label: "setSizes", type: "method", detail: "setSizes(list) — Set pane sizes" }, { label: "sizes", type: "method", detail: "sizes() -> list" }],
	statusbar: [...pyqtCommon, { label: "showMessage", type: "method", detail: "showMessage(str, timeout?) — Show status message" }, { label: "clearMessage", type: "method", detail: "clearMessage() — Clear status message" }],
	toolbar: [...pyqtCommon, { label: "addAction", type: "method", detail: "addAction(action) — Add toolbar action" }, { label: "addSeparator", type: "method", detail: "addSeparator() — Add separator" }],
	datepicker: [...pyqtCommon, { label: "date", type: "method", detail: "date() -> QDate" }, { label: "setDate", type: "method", detail: "setDate(QDate) — Set date" }, { label: "setCalendarPopup", type: "method", detail: "setCalendarPopup(bool)" }],
	colorpicker: [...pyqtCommon, ...pyqtButton],
	hyperlink: [...pyqtCommon, ...pyqtLabel, { label: "setOpenExternalLinks", type: "method", detail: "setOpenExternalLinks(bool)" }],
	timer: [...pyqtCommon, ...pyqtLabel],
	led: [...pyqtCommon, ...pyqtLabel],
	chart: [...pyqtCommon, ...pyqtLabel],
};

// ─── Kivy ───────────────────────────────────────────────────────────────────

const kivyCommon: MethodCompletion[] = [
	{ label: "size", type: "property", detail: "size — Widget size as [width, height]" },
	{ label: "pos", type: "property", detail: "pos — Widget position as [x, y]" },
	{ label: "size_hint", type: "property", detail: "size_hint — Proportional size hint (0.0-1.0 or None)" },
	{ label: "pos_hint", type: "property", detail: "pos_hint — Proportional position hint dict" },
	{ label: "opacity", type: "property", detail: "opacity — Widget opacity (0.0-1.0)" },
	{ label: "disabled", type: "property", detail: "disabled — Whether widget is disabled (bool)" },
	{ label: "canvas", type: "property", detail: "canvas — Canvas for drawing instructions" },
	{ label: "width", type: "property", detail: "width — Widget width in pixels" },
	{ label: "height", type: "property", detail: "height — Widget height in pixels" },
	{ label: "x", type: "property", detail: "x — X position of widget" },
	{ label: "y", type: "property", detail: "y — Y position of widget" },
	{ label: "center_x", type: "property", detail: "center_x — X center of widget" },
	{ label: "center_y", type: "property", detail: "center_y — Y center of widget" },
	{ label: "right", type: "property", detail: "right — Right edge position (x + width)" },
	{ label: "top", type: "property", detail: "top — Top edge position (y + height)" },
	{ label: "parent", type: "property", detail: "parent — Reference to the parent widget" },
	{ label: "children", type: "property", detail: "children — List of child widgets" },
	{ label: "id", type: "property", detail: "id — Widget identifier string" },
	{ label: "add_widget", type: "method", detail: "add_widget(widget) — Add a child widget" },
	{ label: "remove_widget", type: "method", detail: "remove_widget(widget) — Remove a child widget" },
	{ label: "clear_widgets", type: "method", detail: "clear_widgets() — Remove all child widgets" },
	{ label: "bind", type: "method", detail: "bind(**kwargs) — Bind callbacks to properties" },
	{ label: "unbind", type: "method", detail: "unbind(**kwargs) — Unbind callbacks from properties" },
];

const kivyButton: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Button label text" },
	{ label: "font_size", type: "property", detail: "font_size — Font size in pixels or sp units" },
	{ label: "background_color", type: "property", detail: "background_color — Background color as [r, g, b, a]" },
	{ label: "background_normal", type: "property", detail: "background_normal — Background image path (normal state)" },
	{ label: "background_down", type: "property", detail: "background_down — Background image path (pressed state)" },
	{ label: "color", type: "property", detail: "color — Text color as [r, g, b, a]" },
	{ label: "bold", type: "property", detail: "bold — Whether text is bold (bool)" },
	{ label: "italic", type: "property", detail: "italic — Whether text is italic (bool)" },
	{ label: "on_press", type: "property", detail: "on_press — Event fired when button is pressed" },
	{ label: "on_release", type: "property", detail: "on_release — Event fired when button is released" },
];

const kivyLabel: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Label display text" },
	{ label: "font_size", type: "property", detail: "font_size — Font size in pixels or sp units" },
	{ label: "color", type: "property", detail: "color — Text color as [r, g, b, a]" },
	{ label: "bold", type: "property", detail: "bold — Whether text is bold (bool)" },
	{ label: "italic", type: "property", detail: "italic — Whether text is italic (bool)" },
	{ label: "halign", type: "property", detail: "halign — Horizontal alignment ('left', 'center', 'right', 'justify')" },
	{ label: "valign", type: "property", detail: "valign — Vertical alignment ('top', 'middle', 'bottom')" },
	{ label: "text_size", type: "property", detail: "text_size — Bounding box for text wrapping [width, height]" },
	{ label: "markup", type: "property", detail: "markup — Enable BBCode markup in text (bool)" },
];

const kivyTextInput: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Current text content" },
	{ label: "hint_text", type: "property", detail: "hint_text — Placeholder text when empty" },
	{ label: "multiline", type: "property", detail: "multiline — Allow multiple lines (bool)" },
	{ label: "password", type: "property", detail: "password — Mask text input (bool)" },
	{ label: "readonly", type: "property", detail: "readonly — Whether input is read-only (bool)" },
	{ label: "font_size", type: "property", detail: "font_size — Font size in pixels or sp units" },
	{ label: "foreground_color", type: "property", detail: "foreground_color — Text color as [r, g, b, a]" },
	{ label: "background_color", type: "property", detail: "background_color — Background color as [r, g, b, a]" },
	{ label: "cursor_color", type: "property", detail: "cursor_color — Cursor color as [r, g, b, a]" },
	{ label: "focus", type: "property", detail: "focus — Whether input has keyboard focus (bool)" },
	{ label: "select_all", type: "method", detail: "select_all() — Select all text" },
	{ label: "copy", type: "method", detail: "copy() — Copy selected text to clipboard" },
	{ label: "paste", type: "method", detail: "paste() — Paste from clipboard" },
	{ label: "cut", type: "method", detail: "cut() — Cut selected text to clipboard" },
];

const kivyCheckBox: MethodCompletion[] = [
	{ label: "active", type: "property", detail: "active — Whether checkbox is checked (bool)" },
	{ label: "group", type: "property", detail: "group — Group name for radio-button behavior" },
	{ label: "color", type: "property", detail: "color — Checkbox color as [r, g, b, a]" },
];

const kivySwitch: MethodCompletion[] = [
	{ label: "active", type: "property", detail: "active — Whether switch is on (bool)" },
];

const kivyToggleButton: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Toggle button label text" },
	{ label: "state", type: "property", detail: "state — Current state ('normal' or 'down')" },
	{ label: "group", type: "property", detail: "group — Group name for mutual exclusion" },
];

const kivySlider: MethodCompletion[] = [
	{ label: "value", type: "property", detail: "value — Current slider value" },
	{ label: "min", type: "property", detail: "min — Minimum value" },
	{ label: "max", type: "property", detail: "max — Maximum value" },
	{ label: "step", type: "property", detail: "step — Step size for value changes" },
	{ label: "orientation", type: "property", detail: "orientation — Slider orientation ('horizontal' or 'vertical')" },
	{ label: "value_normalized", type: "property", detail: "value_normalized — Normalized value (0.0-1.0)" },
];

const kivySpinner: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Currently selected value" },
	{ label: "values", type: "property", detail: "values — List of selectable string values" },
	{ label: "is_open", type: "property", detail: "is_open — Whether dropdown is open (bool)" },
];

const kivyProgressBar: MethodCompletion[] = [
	{ label: "value", type: "property", detail: "value — Current progress value" },
	{ label: "max", type: "property", detail: "max — Maximum progress value" },
];

const kivyImage: MethodCompletion[] = [
	{ label: "source", type: "property", detail: "source — Image file path or URL" },
	{ label: "allow_stretch", type: "property", detail: "allow_stretch — Allow image to stretch beyond natural size (bool)" },
	{ label: "keep_ratio", type: "property", detail: "keep_ratio — Maintain aspect ratio when stretching (bool)" },
	{ label: "anim_delay", type: "property", detail: "anim_delay — Delay between animation frames (seconds)" },
];

const kivyBoxLayout: MethodCompletion[] = [
	{ label: "orientation", type: "property", detail: "orientation — Layout direction ('horizontal' or 'vertical')" },
	{ label: "padding", type: "property", detail: "padding — Padding around children [left, top, right, bottom]" },
	{ label: "spacing", type: "property", detail: "spacing — Spacing between children in pixels" },
];

const kivyGridLayout: MethodCompletion[] = [
	{ label: "cols", type: "property", detail: "cols — Number of columns" },
	{ label: "rows", type: "property", detail: "rows — Number of rows" },
	{ label: "spacing", type: "property", detail: "spacing — Spacing between cells [horizontal, vertical]" },
	{ label: "padding", type: "property", detail: "padding — Padding around grid [left, top, right, bottom]" },
	{ label: "col_default_width", type: "property", detail: "col_default_width — Default column width" },
	{ label: "row_default_height", type: "property", detail: "row_default_height — Default row height" },
	{ label: "col_force_default", type: "property", detail: "col_force_default — Force default column width (bool)" },
	{ label: "row_force_default", type: "property", detail: "row_force_default — Force default row height (bool)" },
];

const kivyScrollView: MethodCompletion[] = [
	{ label: "scroll_x", type: "property", detail: "scroll_x — Horizontal scroll position (0.0-1.0)" },
	{ label: "scroll_y", type: "property", detail: "scroll_y — Vertical scroll position (0.0-1.0)" },
	{ label: "bar_width", type: "property", detail: "bar_width — Scrollbar width in pixels" },
	{ label: "bar_color", type: "property", detail: "bar_color — Scrollbar color as [r, g, b, a]" },
	{ label: "bar_inactive_color", type: "property", detail: "bar_inactive_color — Inactive scrollbar color" },
	{ label: "scroll_to", type: "method", detail: "scroll_to(widget) — Scroll to make widget visible" },
	{ label: "do_scroll_x", type: "property", detail: "do_scroll_x — Enable horizontal scrolling (bool)" },
	{ label: "do_scroll_y", type: "property", detail: "do_scroll_y — Enable vertical scrolling (bool)" },
];

const kivyTabbedPanel: MethodCompletion[] = [
	{ label: "default_tab_text", type: "property", detail: "default_tab_text — Default tab header text" },
	{ label: "tab_list", type: "property", detail: "tab_list — List of tab header widgets" },
	{ label: "tab_width", type: "property", detail: "tab_width — Width of each tab header" },
	{ label: "tab_height", type: "property", detail: "tab_height — Height of tab header bar" },
	{ label: "tab_pos", type: "property", detail: "tab_pos — Tab position ('top_left', 'top_right', 'bottom_left', etc.)" },
	{ label: "current_tab", type: "property", detail: "current_tab — Currently selected tab widget" },
	{ label: "switch_to", type: "method", detail: "switch_to(header) — Switch to specified tab" },
];

const kivyTreeView: MethodCompletion[] = [
	{ label: "root_options", type: "property", detail: "root_options — Dict of options for root node" },
	{ label: "hide_root", type: "property", detail: "hide_root — Whether to hide root node (bool)" },
	{ label: "indent_level", type: "property", detail: "indent_level — Indentation per level in pixels" },
	{ label: "minimum_height", type: "property", detail: "minimum_height — Minimum tree height" },
	{ label: "add_node", type: "method", detail: "add_node(node, parent) — Add a tree node" },
	{ label: "remove_node", type: "method", detail: "remove_node(node) — Remove a tree node" },
	{ label: "iterate_all_nodes", type: "method", detail: "iterate_all_nodes(node) — Iterator over all nodes" },
	{ label: "select_node", type: "method", detail: "select_node(node) — Select a tree node" },
	{ label: "selected_node", type: "property", detail: "selected_node — Currently selected node" },
];

const kivyColorPicker: MethodCompletion[] = [
	{ label: "color", type: "property", detail: "color — Selected color as [r, g, b, a]" },
	{ label: "hex_color", type: "property", detail: "hex_color — Selected color as hex string" },
];

const kivyFileChooser: MethodCompletion[] = [
	{ label: "path", type: "property", detail: "path — Current directory path" },
	{ label: "selection", type: "property", detail: "selection — List of selected file paths" },
	{ label: "filters", type: "property", detail: "filters — File filter patterns list" },
	{ label: "multiselect", type: "property", detail: "multiselect — Allow multiple file selection (bool)" },
	{ label: "dirselect", type: "property", detail: "dirselect — Allow directory selection (bool)" },
	{ label: "rootpath", type: "property", detail: "rootpath — Root path that cannot be navigated above" },
	{ label: "show_hidden", type: "property", detail: "show_hidden — Show hidden files (bool)" },
];

const kivyPopup: MethodCompletion[] = [
	{ label: "title", type: "property", detail: "title — Popup title text" },
	{ label: "content", type: "property", detail: "content — Popup content widget" },
	{ label: "size_hint", type: "property", detail: "size_hint — Popup size hint (overrides common)" },
	{ label: "auto_dismiss", type: "property", detail: "auto_dismiss — Dismiss on outside touch (bool)" },
	{ label: "title_size", type: "property", detail: "title_size — Title font size" },
	{ label: "title_color", type: "property", detail: "title_color — Title text color as [r, g, b, a]" },
	{ label: "separator_color", type: "property", detail: "separator_color — Title separator color" },
	{ label: "open", type: "method", detail: "open() — Open the popup" },
	{ label: "dismiss", type: "method", detail: "dismiss() — Dismiss the popup" },
];

const kivyCanvasItems: MethodCompletion[] = [
	{ label: "before", type: "property", detail: "before — Canvas instructions drawn before children" },
	{ label: "after", type: "property", detail: "after — Canvas instructions drawn after children" },
	{ label: "clear", type: "method", detail: "clear() — Clear all canvas instructions" },
	{ label: "add", type: "method", detail: "add(instruction) — Add a drawing instruction" },
	{ label: "remove", type: "method", detail: "remove(instruction) — Remove a drawing instruction" },
	{ label: "ask_update", type: "method", detail: "ask_update() — Request canvas redraw" },
];

const kivyActionBar: MethodCompletion[] = [
	{ label: "action_view", type: "property", detail: "action_view — ActionView child for action items" },
	{ label: "background_color", type: "property", detail: "background_color — Bar background color as [r, g, b, a]" },
	{ label: "background_image", type: "property", detail: "background_image — Bar background image path" },
];

const kivySplitter: MethodCompletion[] = [
	{ label: "sizable_from", type: "property", detail: "sizable_from — Resize direction ('left', 'right', 'top', 'bottom')" },
	{ label: "min_size", type: "property", detail: "min_size — Minimum size of sizable side" },
	{ label: "max_size", type: "property", detail: "max_size — Maximum size of sizable side" },
	{ label: "strip_size", type: "property", detail: "strip_size — Width of the splitter strip" },
	{ label: "rescale_with_parent", type: "property", detail: "rescale_with_parent — Rescale on parent resize (bool)" },
];

const kivyWebView: MethodCompletion[] = [
	{ label: "url", type: "property", detail: "url — URL to load in webview" },
	{ label: "enable_javascript", type: "property", detail: "enable_javascript — Enable JavaScript (bool)" },
];

const kivySeparator: MethodCompletion[] = [
	{ label: "orientation", type: "property", detail: "orientation — Separator direction ('horizontal' or 'vertical')" },
];

const kivyListView: MethodCompletion[] = [
	{ label: "data", type: "property", detail: "data — List of data dicts for RecycleView" },
	{ label: "viewclass", type: "property", detail: "viewclass — Widget class used for each item" },
	{ label: "refresh_from_data", type: "method", detail: "refresh_from_data() — Refresh view from data" },
	{ label: "layout_manager", type: "property", detail: "layout_manager — RecycleView layout manager" },
];

const kivyDatePicker: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Selected date as text" },
	{ label: "font_size", type: "property", detail: "font_size — Font size of date text" },
];

const kivyHyperlink: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Link display text" },
	{ label: "markup", type: "property", detail: "markup — Enable markup for styling (bool)" },
	{ label: "color", type: "property", detail: "color — Link text color as [r, g, b, a]" },
	{ label: "font_size", type: "property", detail: "font_size — Font size of link text" },
];

const kivyStatusBar: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Status bar text" },
	{ label: "font_size", type: "property", detail: "font_size — Font size of status text" },
	{ label: "color", type: "property", detail: "color — Text color as [r, g, b, a]" },
	{ label: "halign", type: "property", detail: "halign — Horizontal alignment ('left', 'center', 'right')" },
];

const kivyCalendar: MethodCompletion[] = [
	{ label: "active_date", type: "property", detail: "active_date — Currently selected date" },
	{ label: "month", type: "property", detail: "month — Displayed month (1-12)" },
	{ label: "year", type: "property", detail: "year — Displayed year" },
];

const kivyCompletions: Record<string, MethodCompletion[]> = {
	button: [...kivyCommon, ...kivyButton],
	label: [...kivyCommon, ...kivyLabel],
	entry: [...kivyCommon, ...kivyTextInput],
	textarea: [...kivyCommon, ...kivyTextInput, { label: "multiline", type: "property", detail: "multiline — Always True for textarea" }],
	frame: [...kivyCommon, ...kivyBoxLayout],
	checkbox: [...kivyCommon, ...kivyCheckBox],
	toggle: [...kivyCommon, ...kivyToggleButton],
	switch: [...kivyCommon, ...kivySwitch],
	radio: [...kivyCommon, ...kivyCheckBox],
	combobox: [...kivyCommon, ...kivySpinner],
	slider: [...kivyCommon, ...kivySlider],
	spinbox: [...kivyCommon, ...kivySlider, { label: "text", type: "property", detail: "text — Current value as text" }],
	listbox: [...kivyCommon, ...kivyListView],
	progressbar: [...kivyCommon, ...kivyProgressBar],
	activityindicator: [...kivyCommon, ...kivyProgressBar],
	separator: [...kivyCommon, ...kivySeparator],
	canvas: [...kivyCommon, ...kivyCanvasItems],
	image: [...kivyCommon, ...kivyImage],
	menubar: [...kivyCommon, ...kivyActionBar],
	treeview: [...kivyCommon, ...kivyTreeView],
	table: [...kivyCommon, ...kivyGridLayout],
	notebook: [...kivyCommon, ...kivyTabbedPanel],
	labelframe: [...kivyCommon, ...kivyBoxLayout, { label: "title", type: "property", detail: "title — Group box title text" }],
	messagebox: [...kivyCommon, ...kivyPopup],
	filepicker: [...kivyCommon, ...kivyFileChooser],
	scrollframe: [...kivyCommon, ...kivyScrollView],
	panedwindow: [...kivyCommon, ...kivySplitter],
	statusbar: [...kivyCommon, ...kivyStatusBar],
	toolbar: [...kivyCommon, ...kivyActionBar],
	datepicker: [...kivyCommon, ...kivyDatePicker],
	colorpicker: [...kivyCommon, ...kivyColorPicker],
	hyperlink: [...kivyCommon, ...kivyHyperlink, { label: "url", type: "property", detail: "url — Link URL (handled via on_ref_press)" }, { label: "on_ref_press", type: "property", detail: "on_ref_press — Callback when markup ref is pressed" }],
	timer: [...kivyCommon, ...kivyLabel, { label: "interval", type: "property", detail: "interval — Timer interval in seconds" }],
	led: [...kivyCommon, ...kivyCanvasItems, { label: "color", type: "property", detail: "color — LED indicator color as [r, g, b, a]" }],
	chart: [...kivyCommon, ...kivyCanvasItems, { label: "data", type: "property", detail: "data — Chart data source" }],
	webview: [...kivyCommon, ...kivyWebView],
	calendar: [...kivyCommon, ...kivyCalendar],
};

// ─── Toga ────────────────────────────────────────────────────────────────────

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
	{ label: "value", type: "property", detail: "value — Current progress value (float, 0.0-1.0 or None)" },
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
	{ label: "columns", type: "property", detail: "columns — The columns (Toga 0.6 and later)" },
	{ label: "accessors", type: "property", detail: "accessors — Attribute name of each column (up to Toga 0.5)" },
	{ label: "on_select", type: "property", detail: "on_select — Callback when selection changes" },
	{ label: "on_activate", type: "property", detail: "on_activate — Callback on row double-click" },
	{ label: "selection", type: "property", detail: "selection — Currently selected row(s)" },
];

const togaTable: MethodCompletion[] = [
	{ label: "data", type: "property", detail: "data — Table data source (list of dicts/objects)" },
	{ label: "headings", type: "property", detail: "headings — Column headings list" },
	{ label: "columns", type: "property", detail: "columns — The columns (Toga 0.6 and later)" },
	{ label: "accessors", type: "property", detail: "accessors — Attribute name of each column (up to Toga 0.5)" },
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

const togaCompletions: Record<string, MethodCompletion[]> = {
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

// ─── wxPython ───────────────────────────────────────────────────────────────

const wxCommon: MethodCompletion[] = [
	{ label: "SetBackgroundColour", type: "method", detail: "SetBackgroundColour(colour) — Set background colour" },
	{ label: "SetForegroundColour", type: "method", detail: "SetForegroundColour(colour) — Set foreground/text colour" },
	{ label: "SetFont", type: "method", detail: "SetFont(font) — Set widget font" },
	{ label: "SetSize", type: "method", detail: "SetSize(width, height) — Set widget size" },
	{ label: "SetPosition", type: "method", detail: "SetPosition(pt) — Set widget position" },
	{ label: "SetMinSize", type: "method", detail: "SetMinSize(size) — Set minimum size" },
	{ label: "SetMaxSize", type: "method", detail: "SetMaxSize(size) — Set maximum size" },
	{ label: "GetSize", type: "method", detail: "GetSize() -> wx.Size" },
	{ label: "GetPosition", type: "method", detail: "GetPosition() -> wx.Point" },
	{ label: "GetBestSize", type: "method", detail: "GetBestSize() -> wx.Size — Get ideal size" },
	{ label: "Bind", type: "method", detail: "Bind(event, handler, source?) — Bind event handler" },
	{ label: "Unbind", type: "method", detail: "Unbind(event, handler?) — Unbind event handler" },
	{ label: "Enable", type: "method", detail: "Enable(enable=True) — Enable widget" },
	{ label: "Disable", type: "method", detail: "Disable() — Disable widget" },
	{ label: "IsEnabled", type: "method", detail: "IsEnabled() -> bool" },
	{ label: "Show", type: "method", detail: "Show(show=True) — Show widget" },
	{ label: "Hide", type: "method", detail: "Hide() — Hide widget" },
	{ label: "IsShown", type: "method", detail: "IsShown() -> bool" },
	{ label: "Destroy", type: "method", detail: "Destroy() — Destroy widget" },
	{ label: "Refresh", type: "method", detail: "Refresh() — Repaint widget" },
	{ label: "Update", type: "method", detail: "Update() — Process pending paint events" },
	{ label: "Layout", type: "method", detail: "Layout() — Lay out child windows" },
	{ label: "SetToolTip", type: "method", detail: "SetToolTip(tip) — Set tooltip text" },
	{ label: "SetCursor", type: "method", detail: "SetCursor(cursor) — Set mouse cursor" },
	{ label: "SetFocus", type: "method", detail: "SetFocus() — Set keyboard focus" },
	{ label: "HasFocus", type: "method", detail: "HasFocus() -> bool" },
	{ label: "GetId", type: "method", detail: "GetId() -> int — Get widget ID" },
	{ label: "GetParent", type: "method", detail: "GetParent() -> wx.Window" },
	{ label: "GetName", type: "method", detail: "GetName() -> str" },
	{ label: "SetName", type: "method", detail: "SetName(name) — Set widget name" },
];

const wxButton: MethodCompletion[] = [
	{ label: "SetLabel", type: "method", detail: "SetLabel(label) — Set button text" },
	{ label: "GetLabel", type: "method", detail: "GetLabel() -> str — Get button text" },
	{ label: "SetBitmap", type: "method", detail: "SetBitmap(bitmap) — Set button icon" },
	{ label: "GetBitmap", type: "method", detail: "GetBitmap() -> wx.Bitmap" },
	{ label: "SetBitmapLabel", type: "method", detail: "SetBitmapLabel(bitmap) — Set normal state bitmap" },
	{ label: "SetBitmapDisabled", type: "method", detail: "SetBitmapDisabled(bitmap) — Set disabled bitmap" },
	{ label: "SetDefault", type: "method", detail: "SetDefault() — Set as default button" },
];

const wxLabel: MethodCompletion[] = [
	{ label: "SetLabel", type: "method", detail: "SetLabel(label) — Set label text" },
	{ label: "GetLabel", type: "method", detail: "GetLabel() -> str — Get label text" },
	{ label: "Wrap", type: "method", detail: "Wrap(width) — Wrap text at pixel width" },
	{ label: "SetLabelMarkup", type: "method", detail: "SetLabelMarkup(markup) — Set label with markup" },
];

const wxEntry: MethodCompletion[] = [
	{ label: "GetValue", type: "method", detail: "GetValue() -> str — Get text content" },
	{ label: "SetValue", type: "method", detail: "SetValue(value) — Set text content" },
	{ label: "AppendText", type: "method", detail: "AppendText(text) — Append text" },
	{ label: "Clear", type: "method", detail: "Clear() — Clear all text" },
	{ label: "IsEditable", type: "method", detail: "IsEditable() -> bool" },
	{ label: "SetEditable", type: "method", detail: "SetEditable(editable) — Set read-only state" },
	{ label: "SetMaxLength", type: "method", detail: "SetMaxLength(len) — Set max input length" },
	{ label: "SetHint", type: "method", detail: "SetHint(hint) — Set placeholder text" },
	{ label: "GetInsertionPoint", type: "method", detail: "GetInsertionPoint() -> int — Get cursor position" },
	{ label: "SetInsertionPoint", type: "method", detail: "SetInsertionPoint(pos) — Set cursor position" },
	{ label: "SetInsertionPointEnd", type: "method", detail: "SetInsertionPointEnd() — Move cursor to end" },
	{ label: "GetSelection", type: "method", detail: "GetSelection() -> (from, to) — Get selection range" },
	{ label: "SetSelection", type: "method", detail: "SetSelection(from, to) — Select text range" },
	{ label: "SelectAll", type: "method", detail: "SelectAll() — Select all text" },
	{ label: "WriteText", type: "method", detail: "WriteText(text) — Insert text at cursor" },
	{ label: "Remove", type: "method", detail: "Remove(from, to) — Remove text range" },
	{ label: "Replace", type: "method", detail: "Replace(from, to, value) — Replace text range" },
	{ label: "IsMultiLine", type: "method", detail: "IsMultiLine() -> bool" },
	{ label: "GetNumberOfLines", type: "method", detail: "GetNumberOfLines() -> int" },
	{ label: "GetLineLength", type: "method", detail: "GetLineLength(lineNo) -> int" },
	{ label: "GetLineText", type: "method", detail: "GetLineText(lineNo) -> str" },
	{ label: "ShowPosition", type: "method", detail: "ShowPosition(pos) — Scroll to position" },
	{ label: "SetStyle", type: "method", detail: "SetStyle(start, end, style) — Set text style" },
];

const wxCheckbox: MethodCompletion[] = [
	{ label: "GetValue", type: "method", detail: "GetValue() -> bool — Get checked state" },
	{ label: "SetValue", type: "method", detail: "SetValue(state) — Set checked state" },
	{ label: "IsChecked", type: "method", detail: "IsChecked() -> bool" },
	{ label: "Get3StateValue", type: "method", detail: "Get3StateValue() -> wx.CheckBoxState" },
	{ label: "Set3StateValue", type: "method", detail: "Set3StateValue(state) — Set three-state value" },
	{ label: "Is3State", type: "method", detail: "Is3State() -> bool" },
	{ label: "SetLabel", type: "method", detail: "SetLabel(label) — Set checkbox text" },
	{ label: "GetLabel", type: "method", detail: "GetLabel() -> str" },
];

const wxRadio: MethodCompletion[] = [
	{ label: "GetValue", type: "method", detail: "GetValue() -> bool — Get selected state" },
	{ label: "SetValue", type: "method", detail: "SetValue(value) — Set selected state" },
	{ label: "SetLabel", type: "method", detail: "SetLabel(label) — Set radio button text" },
	{ label: "GetLabel", type: "method", detail: "GetLabel() -> str" },
];

const wxCombobox: MethodCompletion[] = [
	{ label: "GetValue", type: "method", detail: "GetValue() -> str — Get current value" },
	{ label: "SetValue", type: "method", detail: "SetValue(value) — Set current value" },
	{ label: "Append", type: "method", detail: "Append(item) — Add item to list" },
	{ label: "Insert", type: "method", detail: "Insert(item, pos) — Insert item at position" },
	{ label: "Delete", type: "method", detail: "Delete(n) — Delete item at index" },
	{ label: "Clear", type: "method", detail: "Clear() — Remove all items" },
	{ label: "GetSelection", type: "method", detail: "GetSelection() -> int — Get selected index" },
	{ label: "SetSelection", type: "method", detail: "SetSelection(n) — Set selected index" },
	{ label: "GetString", type: "method", detail: "GetString(n) -> str — Get item text" },
	{ label: "SetString", type: "method", detail: "SetString(n, string) — Set item text" },
	{ label: "GetCount", type: "method", detail: "GetCount() -> int — Get number of items" },
	{ label: "FindString", type: "method", detail: "FindString(string) -> int — Find item index" },
	{ label: "GetStringSelection", type: "method", detail: "GetStringSelection() -> str — Get selected text" },
	{ label: "SetStringSelection", type: "method", detail: "SetStringSelection(string) — Select by text" },
	{ label: "IsListEmpty", type: "method", detail: "IsListEmpty() -> bool" },
	{ label: "SetEditable", type: "method", detail: "SetEditable(editable) — Set editable state" },
];

const wxListbox: MethodCompletion[] = [
	{ label: "Append", type: "method", detail: "Append(item) — Add item to list" },
	{ label: "Insert", type: "method", detail: "Insert(item, pos) — Insert item at position" },
	{ label: "Delete", type: "method", detail: "Delete(n) — Delete item at index" },
	{ label: "Clear", type: "method", detail: "Clear() — Remove all items" },
	{ label: "GetSelection", type: "method", detail: "GetSelection() -> int — Get selected index" },
	{ label: "SetSelection", type: "method", detail: "SetSelection(n) — Set selected index" },
	{ label: "GetSelections", type: "method", detail: "GetSelections() -> list — Get all selected indices" },
	{ label: "GetString", type: "method", detail: "GetString(n) -> str — Get item text" },
	{ label: "SetString", type: "method", detail: "SetString(n, string) — Set item text" },
	{ label: "GetCount", type: "method", detail: "GetCount() -> int — Get number of items" },
	{ label: "FindString", type: "method", detail: "FindString(string) -> int — Find item index" },
	{ label: "GetStringSelection", type: "method", detail: "GetStringSelection() -> str — Get selected text" },
	{ label: "SetStringSelection", type: "method", detail: "SetStringSelection(string) — Select by text" },
	{ label: "Deselect", type: "method", detail: "Deselect(n) — Deselect item" },
	{ label: "IsSelected", type: "method", detail: "IsSelected(n) -> bool" },
	{ label: "EnsureVisible", type: "method", detail: "EnsureVisible(n) — Scroll to make item visible" },
	{ label: "SetFirstItem", type: "method", detail: "SetFirstItem(n) — Scroll to item" },
	{ label: "HitTest", type: "method", detail: "HitTest(point) -> int — Get item at point" },
];

const wxSlider: MethodCompletion[] = [
	{ label: "GetValue", type: "method", detail: "GetValue() -> int — Get current value" },
	{ label: "SetValue", type: "method", detail: "SetValue(value) — Set current value" },
	{ label: "GetMin", type: "method", detail: "GetMin() -> int — Get minimum value" },
	{ label: "GetMax", type: "method", detail: "GetMax() -> int — Get maximum value" },
	{ label: "SetMin", type: "method", detail: "SetMin(minValue) — Set minimum value" },
	{ label: "SetMax", type: "method", detail: "SetMax(maxValue) — Set maximum value" },
	{ label: "SetRange", type: "method", detail: "SetRange(minValue, maxValue) — Set value range" },
	{ label: "SetTickFreq", type: "method", detail: "SetTickFreq(freq) — Set tick mark frequency" },
	{ label: "GetTickFreq", type: "method", detail: "GetTickFreq() -> int" },
	{ label: "SetLineSize", type: "method", detail: "SetLineSize(lineSize) — Set arrow key step" },
	{ label: "SetPageSize", type: "method", detail: "SetPageSize(pageSize) — Set page up/down step" },
];

const wxSpinbox: MethodCompletion[] = [
	{ label: "GetValue", type: "method", detail: "GetValue() -> int — Get current value" },
	{ label: "SetValue", type: "method", detail: "SetValue(value) — Set current value" },
	{ label: "GetMin", type: "method", detail: "GetMin() -> int — Get minimum value" },
	{ label: "GetMax", type: "method", detail: "GetMax() -> int — Get maximum value" },
	{ label: "SetRange", type: "method", detail: "SetRange(minVal, maxVal) — Set value range" },
	{ label: "GetRange", type: "method", detail: "GetRange() -> (min, max) — Get value range" },
];

const wxProgressbar: MethodCompletion[] = [
	{ label: "GetValue", type: "method", detail: "GetValue() -> int — Get current value" },
	{ label: "SetValue", type: "method", detail: "SetValue(pos) — Set current value" },
	{ label: "GetRange", type: "method", detail: "GetRange() -> int — Get maximum value" },
	{ label: "SetRange", type: "method", detail: "SetRange(range) — Set maximum value" },
	{ label: "Pulse", type: "method", detail: "Pulse() — Pulse for indeterminate mode" },
	{ label: "IsVertical", type: "method", detail: "IsVertical() -> bool" },
];

const wxImageCtrl: MethodCompletion[] = [
	{ label: "SetBitmap", type: "method", detail: "SetBitmap(bitmap) — Set displayed image" },
	{ label: "GetBitmap", type: "method", detail: "GetBitmap() -> wx.Bitmap — Get displayed image" },
	{ label: "SetIcon", type: "method", detail: "SetIcon(icon) — Set displayed icon" },
];

const wxTreeview: MethodCompletion[] = [
	{ label: "AddRoot", type: "method", detail: "AddRoot(text, image?, data?) -> TreeItemId — Add root item" },
	{ label: "AppendItem", type: "method", detail: "AppendItem(parent, text, image?, data?) -> TreeItemId — Append child" },
	{ label: "InsertItem", type: "method", detail: "InsertItem(parent, previous, text) -> TreeItemId — Insert item" },
	{ label: "PrependItem", type: "method", detail: "PrependItem(parent, text) -> TreeItemId — Prepend child" },
	{ label: "Delete", type: "method", detail: "Delete(item) — Delete item" },
	{ label: "DeleteAllItems", type: "method", detail: "DeleteAllItems() — Delete all items" },
	{ label: "DeleteChildren", type: "method", detail: "DeleteChildren(item) — Delete children of item" },
	{ label: "GetSelection", type: "method", detail: "GetSelection() -> TreeItemId — Get selected item" },
	{ label: "SelectItem", type: "method", detail: "SelectItem(item, select=True) — Select item" },
	{ label: "GetItemText", type: "method", detail: "GetItemText(item) -> str — Get item text" },
	{ label: "SetItemText", type: "method", detail: "SetItemText(item, text) — Set item text" },
	{ label: "GetItemData", type: "method", detail: "GetItemData(item) -> object — Get item data" },
	{ label: "SetItemData", type: "method", detail: "SetItemData(item, data) — Set item data" },
	{ label: "GetItemParent", type: "method", detail: "GetItemParent(item) -> TreeItemId" },
	{ label: "GetRootItem", type: "method", detail: "GetRootItem() -> TreeItemId — Get root item" },
	{ label: "GetChildrenCount", type: "method", detail: "GetChildrenCount(item, recursively=True) -> int" },
	{ label: "ItemHasChildren", type: "method", detail: "ItemHasChildren(item) -> bool" },
	{ label: "Expand", type: "method", detail: "Expand(item) — Expand item" },
	{ label: "Collapse", type: "method", detail: "Collapse(item) — Collapse item" },
	{ label: "CollapseAndReset", type: "method", detail: "CollapseAndReset(item) — Collapse and delete children" },
	{ label: "IsExpanded", type: "method", detail: "IsExpanded(item) -> bool" },
	{ label: "EnsureVisible", type: "method", detail: "EnsureVisible(item) — Scroll to make item visible" },
	{ label: "SortChildren", type: "method", detail: "SortChildren(item) — Sort children alphabetically" },
	{ label: "GetCount", type: "method", detail: "GetCount() -> int — Get total number of items" },
	{ label: "UnselectAll", type: "method", detail: "UnselectAll() — Clear selection" },
];

const wxNotebook: MethodCompletion[] = [
	{ label: "AddPage", type: "method", detail: "AddPage(page, text, select?, imageId?) — Add page" },
	{ label: "InsertPage", type: "method", detail: "InsertPage(index, page, text, select?) — Insert page" },
	{ label: "RemovePage", type: "method", detail: "RemovePage(page) — Remove page (don't delete)" },
	{ label: "DeletePage", type: "method", detail: "DeletePage(page) — Remove and delete page" },
	{ label: "DeleteAllPages", type: "method", detail: "DeleteAllPages() — Remove and delete all pages" },
	{ label: "GetSelection", type: "method", detail: "GetSelection() -> int — Get selected page index" },
	{ label: "SetSelection", type: "method", detail: "SetSelection(page) — Select page by index" },
	{ label: "GetPageCount", type: "method", detail: "GetPageCount() -> int — Get number of pages" },
	{ label: "GetPageText", type: "method", detail: "GetPageText(page) -> str — Get page title" },
	{ label: "SetPageText", type: "method", detail: "SetPageText(page, text) — Set page title" },
	{ label: "GetPage", type: "method", detail: "GetPage(page) -> wx.Window — Get page widget" },
	{ label: "GetCurrentPage", type: "method", detail: "GetCurrentPage() -> wx.Window — Get selected page" },
];

const wxFrame: MethodCompletion[] = [
	{ label: "SetSizer", type: "method", detail: "SetSizer(sizer) — Set layout sizer" },
	{ label: "GetSizer", type: "method", detail: "GetSizer() -> wx.Sizer" },
	{ label: "SetAutoLayout", type: "method", detail: "SetAutoLayout(autoLayout) — Enable auto layout" },
	{ label: "Fit", type: "method", detail: "Fit() — Resize to fit contents" },
	{ label: "FitInside", type: "method", detail: "FitInside() — Resize to fit virtual size" },
];

const wxMenubar: MethodCompletion[] = [
	{ label: "Append", type: "method", detail: "Append(menu, title) — Add menu to bar" },
	{ label: "Insert", type: "method", detail: "Insert(pos, menu, title) — Insert menu at position" },
	{ label: "Remove", type: "method", detail: "Remove(pos) -> wx.Menu — Remove menu at position" },
	{ label: "GetMenu", type: "method", detail: "GetMenu(index) -> wx.Menu — Get menu by index" },
	{ label: "GetMenuCount", type: "method", detail: "GetMenuCount() -> int" },
	{ label: "FindMenu", type: "method", detail: "FindMenu(title) -> int — Find menu index by title" },
	{ label: "FindMenuItem", type: "method", detail: "FindMenuItem(menuString, itemString) -> int" },
	{ label: "Check", type: "method", detail: "Check(id, check) — Check/uncheck menu item" },
	{ label: "EnableTop", type: "method", detail: "EnableTop(pos, enable) — Enable/disable top-level menu" },
	{ label: "IsEnabledTop", type: "method", detail: "IsEnabledTop(pos) -> bool" },
	{ label: "GetLabelTop", type: "method", detail: "GetLabelTop(pos) -> str" },
	{ label: "SetLabelTop", type: "method", detail: "SetLabelTop(pos, label) — Set menu label" },
];

const wxStatusbar: MethodCompletion[] = [
	{ label: "SetStatusText", type: "method", detail: "SetStatusText(text, number=0) — Set status text" },
	{ label: "GetStatusText", type: "method", detail: "GetStatusText(number=0) -> str — Get status text" },
	{ label: "SetFieldsCount", type: "method", detail: "SetFieldsCount(number) — Set number of fields" },
	{ label: "GetFieldsCount", type: "method", detail: "GetFieldsCount() -> int" },
	{ label: "SetStatusWidths", type: "method", detail: "SetStatusWidths(widths) — Set field widths" },
	{ label: "PushStatusText", type: "method", detail: "PushStatusText(text, number=0) — Push status text" },
	{ label: "PopStatusText", type: "method", detail: "PopStatusText(number=0) — Pop status text" },
];

const wxToolbar: MethodCompletion[] = [
	{ label: "AddTool", type: "method", detail: "AddTool(toolId, label, bitmap, ...) — Add tool button" },
	{ label: "AddSeparator", type: "method", detail: "AddSeparator() — Add separator" },
	{ label: "AddStretchableSpace", type: "method", detail: "AddStretchableSpace() — Add flexible space" },
	{ label: "AddControl", type: "method", detail: "AddControl(control) — Add custom control" },
	{ label: "InsertTool", type: "method", detail: "InsertTool(pos, toolId, label, bitmap) — Insert tool" },
	{ label: "DeleteTool", type: "method", detail: "DeleteTool(toolId) — Delete tool by ID" },
	{ label: "DeleteToolByPos", type: "method", detail: "DeleteToolByPos(pos) — Delete tool by position" },
	{ label: "EnableTool", type: "method", detail: "EnableTool(toolId, enable) — Enable/disable tool" },
	{ label: "ToggleTool", type: "method", detail: "ToggleTool(toolId, toggle) — Toggle tool state" },
	{ label: "GetToolState", type: "method", detail: "GetToolState(toolId) -> bool — Get toggle state" },
	{ label: "Realize", type: "method", detail: "Realize() — Apply toolbar changes" },
	{ label: "GetToolsCount", type: "method", detail: "GetToolsCount() -> int" },
	{ label: "ClearTools", type: "method", detail: "ClearTools() — Remove all tools" },
];

const wxCanvasCtrl: MethodCompletion[] = [
	{ label: "SetBitmap", type: "method", detail: "SetBitmap(bitmap) — Set displayed bitmap" },
	{ label: "GetBitmap", type: "method", detail: "GetBitmap() -> wx.Bitmap" },
];

const wxPanedwindow: MethodCompletion[] = [
	{ label: "SplitVertically", type: "method", detail: "SplitVertically(win1, win2, sashPos?) — Split vertically" },
	{ label: "SplitHorizontally", type: "method", detail: "SplitHorizontally(win1, win2, sashPos?) — Split horizontally" },
	{ label: "Unsplit", type: "method", detail: "Unsplit(toRemove?) — Unsplit window" },
	{ label: "IsSplit", type: "method", detail: "IsSplit() -> bool" },
	{ label: "SetSashPosition", type: "method", detail: "SetSashPosition(position) — Set sash position" },
	{ label: "GetSashPosition", type: "method", detail: "GetSashPosition() -> int" },
	{ label: "SetMinimumPaneSize", type: "method", detail: "SetMinimumPaneSize(paneSize) — Set min pane size" },
	{ label: "GetWindow1", type: "method", detail: "GetWindow1() -> wx.Window" },
	{ label: "GetWindow2", type: "method", detail: "GetWindow2() -> wx.Window" },
];

const wxScrollframe: MethodCompletion[] = [
	{ label: "SetScrollbars", type: "method", detail: "SetScrollbars(pixelsPerUnitX, pixelsPerUnitY, noUnitsX, noUnitsY)" },
	{ label: "SetScrollRate", type: "method", detail: "SetScrollRate(xstep, ystep) — Set scroll step size" },
	{ label: "Scroll", type: "method", detail: "Scroll(x, y) — Scroll to position" },
	{ label: "GetViewStart", type: "method", detail: "GetViewStart() -> (x, y) — Get scroll position" },
	{ label: "SetVirtualSize", type: "method", detail: "SetVirtualSize(width, height) — Set virtual area size" },
	{ label: "EnableScrolling", type: "method", detail: "EnableScrolling(xScrolling, yScrolling)" },
	{ label: "SetSizer", type: "method", detail: "SetSizer(sizer) — Set layout sizer" },
];

const wxpythonCompletions: Record<string, MethodCompletion[]> = {
	button: [...wxCommon, ...wxButton],
	label: [...wxCommon, ...wxLabel],
	entry: [...wxCommon, ...wxEntry],
	textarea: [...wxCommon, ...wxEntry],
	frame: [...wxCommon, ...wxFrame],
	checkbox: [...wxCommon, ...wxCheckbox],
	radio: [...wxCommon, ...wxRadio],
	combobox: [...wxCommon, ...wxCombobox],
	slider: [...wxCommon, ...wxSlider],
	spinbox: [...wxCommon, ...wxSpinbox],
	listbox: [...wxCommon, ...wxListbox],
	progressbar: [...wxCommon, ...wxProgressbar],
	separator: [...wxCommon],
	canvas: [...wxCommon, ...wxCanvasCtrl],
	image: [...wxCommon, ...wxImageCtrl],
	menubar: [...wxCommon, ...wxMenubar],
	treeview: [...wxCommon, ...wxTreeview],
	notebook: [...wxCommon, ...wxNotebook],
	labelframe: [...wxCommon, ...wxFrame],
	messagebox: [...wxCommon, ...wxButton],
	filepicker: [...wxCommon, ...wxEntry],
	scrollframe: [...wxCommon, ...wxScrollframe],
	panedwindow: [...wxCommon, ...wxPanedwindow],
	statusbar: [...wxCommon, ...wxStatusbar],
	toolbar: [...wxCommon, ...wxToolbar],
	datepicker: [...wxCommon, { label: "GetValue", type: "method", detail: "GetValue() -> wx.DateTime" }, { label: "SetValue", type: "method", detail: "SetValue(dt) — Set date" }, { label: "SetRange", type: "method", detail: "SetRange(dt1, dt2) — Set date range" }],
	colorpicker: [...wxCommon, { label: "GetColour", type: "method", detail: "GetColour() -> wx.Colour" }, { label: "SetColour", type: "method", detail: "SetColour(colour) — Set colour" }],
	hyperlink: [...wxCommon, { label: "GetURL", type: "method", detail: "GetURL() -> str" }, { label: "SetURL", type: "method", detail: "SetURL(url) — Set link URL" }, { label: "GetLabel", type: "method", detail: "GetLabel() -> str" }, { label: "SetLabel", type: "method", detail: "SetLabel(label) — Set link text" }],
	timer: [...wxCommon, ...wxLabel],
	led: [...wxCommon, ...wxCanvasCtrl],
	chart: [...wxCommon, ...wxCanvasCtrl],
	toggle: [...wxCommon, { label: "GetValue", type: "method", detail: "GetValue() -> bool" }, { label: "SetValue", type: "method", detail: "SetValue(state) — Set toggle state" }, { label: "SetLabel", type: "method", detail: "SetLabel(label) — Set toggle text" }],
	switch: [...wxCommon, { label: "GetValue", type: "method", detail: "GetValue() -> bool" }, { label: "SetValue", type: "method", detail: "SetValue(state) — Set switch state" }],
};

// ─── Master map & lookup ────────────────────────────────────────────────────

/**
 * Nested map: framework -> widgetType -> completions.
 * Keys use the canonical framework names from the project store.
 */
const allCompletions: Record<string, Record<string, MethodCompletion[]>> = {
	tkinter: tkinterCompletions,
	customtkinter: customtkinterCompletions,
	pyqt: pyqtCompletions,
	kivy: kivyCompletions,
	toga: togaCompletions,
	wxpython: wxpythonCompletions,
};

/**
 * Common completions per framework (the shared base that every widget inherits).
 * Used as a fallback when we cannot determine the specific widget type.
 */
const commonCompletions: Record<string, MethodCompletion[]> = {
	tkinter: [...tkCommon, ...tkCommonProps],
	customtkinter: [...ctkCommon, ...ctkCommonProps],
	pyqt: pyqtCommon,
	kivy: kivyCommon,
	toga: togaCommon,
	wxpython: wxCommon,
};

/**
 * Get method/property completions for a specific framework and widget type.
 *
 * Returns widget-specific completions (which already include the common set)
 * when the widget type is known. Falls back to common-only completions when
 * the widget type is not recognized.
 */
export function getWidgetCompletions(
	framework: string,
	widgetType?: string,
): MethodCompletion[] {
	const fwKey = framework.toLowerCase();
	const fwMap = allCompletions[fwKey];
	if (!fwMap) return [];

	if (widgetType) {
		const wtKey = widgetType.toLowerCase();
		const specific = fwMap[wtKey];
		if (specific) return specific;
	}

	// Fall back to common completions for the framework
	return commonCompletions[fwKey] ?? [];
}
