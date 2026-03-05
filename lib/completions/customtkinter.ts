import type { MethodCompletion } from "./types";
import { tkTreeview, tkCanvas, tkCanvasProps } from "./tkinter";

// ─── CustomTkinter completions ───────────────────────────────────────────────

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

// ─── CustomTkinter config properties ─────────────────────────────────────────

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
	{ label: "compound", type: "property", detail: 'compound — Image/text layout' },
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
	{ label: "justify", type: "property", detail: 'justify — Text alignment' },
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
	{ label: "justify", type: "property", detail: 'justify — Text alignment' },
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
	{ label: "anchor", type: "property", detail: 'anchor — Image position' },
	{ label: "text", type: "property", detail: 'text — Text alongside image' },
	{ label: "compound", type: "property", detail: 'compound — Image/text layout' },
];

const ctkTabview: MethodCompletion[] = [
	{ label: "add", type: "method", detail: "add(name) — Add tab" },
	{ label: "delete", type: "method", detail: "delete(name) — Delete tab" },
	{ label: "set", type: "method", detail: "set(name) — Select tab" },
	{ label: "get", type: "method", detail: "get() → str — Get selected tab name" },
	{ label: "tab", type: "method", detail: "tab(name) → CTkFrame — Get tab frame" },
];

export const customtkinterCompletions: Record<string, MethodCompletion[]> = {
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
