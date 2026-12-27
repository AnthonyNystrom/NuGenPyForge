/**
 * Events of the CustomTkinter widgets. The names mean the same as in
 * tkinter-events.ts; CustomTkinter widgets differ in which ones they support.
 */

const CLICKS = ["click", "double_click", "right_click"];
const HOVER = ["mouse_enter", "mouse_leave", "mouse_move"];
const FOCUS = ["focus_in", "focus_out"];
const KEYS = ["key_press", "key_release", "return_key", "tab_key", "escape_key"];
const EDIT_KEYS = [...KEYS, "backspace_key", "delete_key", "control_a", "control_c", "control_v"];
const WINDOW = ["configure", "map", "unmap", "destroy"];

const POINTER = [...CLICKS, ...HOVER, "mouse_wheel"];
const CONTROL = [...POINTER, ...KEYS, ...FOCUS, ...WINDOW];
const INPUT = [...EDIT_KEYS, ...FOCUS, ...POINTER, ...WINDOW];
const CONTAINER = [...POINTER, "resize", ...WINDOW, "visibility"];

const CTK_WIDGET_EVENTS: Record<string, string[]> = {
	button: ["click", "triple_click", "middle_click", "button_press", "button_release", "drag", ...CONTROL.slice(1), "visibility"],
	label: [...POINTER, "middle_click", ...WINDOW, "visibility"],
	image: [...POINTER, ...WINDOW, "visibility"],
	hyperlink: [...POINTER, ...WINDOW],
	entry: ["change", ...INPUT, "triple_click"],
	passwordinput: ["change", ...INPUT],
	textarea: ["change", ...INPUT, "triple_click", "drag"],
	spinbox: ["change", ...INPUT],
	doublespinbox: ["change", ...INPUT],
	checkbox: ["toggle", ...CONTROL],
	toggle: ["toggle", ...CONTROL],
	switch: ["toggle", ...CONTROL],
	radio: ["select", ...CONTROL],
	combobox: ["select", "change", ...INPUT],
	optionmenu: ["select", ...CONTROL],
	segmentedbutton: ["value_change"], // CTkSegmentedButton doesn't support bind()
	slider: ["value_change", "drag", "button_press", "button_release", ...CONTROL],
	table: ["select", "table_sort", ...CONTROL],
	treeview: ["select", "expand", "collapse", ...CONTROL],
	listbox: ["select", ...POINTER, ...WINDOW],
	frame: [...CONTAINER, "expose"],
	labelframe: [...CONTAINER, "expose"],
	scrollframe: ["scroll", ...CONTAINER],
	panedwindow: ["resize", ...POINTER, ...WINDOW],
	notebook: ["tab_change"], // CTkTabview doesn't support bind()
	canvas: [...POINTER, "triple_click", "middle_click", "button_press", "button_release", "drag", ...KEYS, ...FOCUS, "resize", ...WINDOW, "expose"],
	scrollbar: ["scroll", "drag", "button_press", "button_release", ...POINTER, ...WINDOW],
	progressbar: [...POINTER, ...WINDOW],
	activityindicator: [...POINTER, ...WINDOW],
	separator: [...HOVER, ...WINDOW],
	statusbar: [...POINTER, ...WINDOW],
	toolbar: ["button_click", ...POINTER, ...WINDOW],
	menubar: ["item_click", "menu_opened"],
	messagebox: ["closed", "ok_clicked", "cancel_clicked", "yes_clicked", "no_clicked", "retry_clicked"],
	inputdialog: ["click", ...HOVER, ...WINDOW],
	filepicker: ["file_select", ...INPUT],
	datepicker: ["date_change", ...INPUT],
	timepicker: ["time_change", ...INPUT],
	colorpicker: ["color_change", ...CONTROL],
	timer: ["tick", ...CLICKS, ...WINDOW],
	led: ["toggle", ...POINTER, ...WINDOW],
};

export function getWidgetEventsForType(widgetType: string): string[] {
	return CTK_WIDGET_EVENTS[widgetType] ?? ["click"];
}
