/**
 * Events of the Tkinter widgets.
 *
 * An event is stored on a widget as `on_<widget>_<event>`. How it reaches its
 * handler is decided in lib/generators/tkCommon.ts, which knows the widget's
 * own callbacks (`command=`, virtual events, default dialogs); everything else
 * is a plain `.bind()` with the sequence below. Every event listed for a
 * widget must be wired by the generator (npm run verify:events checks it).
 */

/** Tk event sequences behind the general event names. */
export const TK_SEQUENCES: Record<string, string> = {
	click: "<Button-1>",
	double_click: "<Double-Button-1>",
	triple_click: "<Triple-Button-1>",
	right_click: "<Button-3>", // the generator also binds <Button-2>, the right button on macOS
	middle_click: "<Button-2>",
	button_press: "<ButtonPress>",
	button_release: "<ButtonRelease>",
	mouse_down: "<ButtonPress-1>",
	mouse_up: "<ButtonRelease-1>",
	mouse_enter: "<Enter>",
	mouse_leave: "<Leave>",
	mouse_move: "<Motion>",
	hover: "<Enter>",
	mouse_wheel: "<MouseWheel>",
	scroll: "<MouseWheel>",
	drag: "<B1-Motion>",
	sash_move: "<B1-Motion>",
	change: "<KeyRelease>",
	key_press: "<KeyPress>",
	key_release: "<KeyRelease>",
	return_key: "<Return>",
	tab_key: "<Tab>",
	escape_key: "<Escape>",
	backspace_key: "<BackSpace>",
	delete_key: "<Delete>",
	control_a: "<Control-a>",
	control_c: "<Control-c>",
	control_v: "<Control-v>",
	control_x: "<Control-x>",
	control_z: "<Control-z>",
	focus_in: "<FocusIn>",
	focus_out: "<FocusOut>",
	configure: "<Configure>",
	resize: "<Configure>",
	map: "<Map>",
	unmap: "<Unmap>",
	destroy: "<Destroy>",
	visibility: "<Visibility>",
	expose: "<Expose>",
	draw: "<Expose>",
	activate: "<Activate>",
	deactivate: "<Deactivate>",
};

/** Other names projects may still use for the same event. */
const EVENT_ALIASES: Record<string, string> = {
	link_click: "click",
	hyperlink_click: "click",
	image_click: "click",
	label_click: "click",
	status_click: "click",
	chart_click: "click",
	button_clicked: "button_click",
	toolbar_click: "button_click",
	menu_item_click: "item_click",
	item_selected: "item_click",
	checkbox_toggle: "toggle",
	switch_toggle: "toggle",
	switch_toggled: "toggle",
	led_toggle: "toggle",
	state_change: "toggle",
	radio_select: "select",
	combobox_select: "select",
	combobox_selected: "select",
	listbox_select: "select",
	table_select: "select",
	tree_select: "select",
	treeview_select: "select",
	treeview_open: "expand",
	treeview_close: "collapse",
	slide: "value_change",
	slider_value_changed: "value_change",
	segmented_button_value_changed: "value_change",
	notebook_tab_change: "tab_change",
	notebook_tab_changed: "tab_change",
	combobox_change: "change",
	text_change: "text_modified",
	date_select: "date_change",
	date_selected: "date_change",
	date_changed: "date_change",
	time_changed: "time_change",
	time_selected: "time_change",
	color_changed: "color_change",
	color_selected: "color_change",
	file_selected: "file_select",
	filepicker_select: "file_select",
	timer_tick: "tick",
	scrollbar_scroll: "scroll",
	scrollframe_scroll: "scroll",
	sash_moved: "sash_move",
	panedwindow_sash: "sash_move",
	canvas_drag: "drag",
	paint: "draw",
	frame_configure: "resize",
	return: "return_key",
	entry_return: "return_key",
	focus: "focus_in",
	entry_focus_in: "focus_in",
	blur: "focus_out",
	entry_focus_out: "focus_out",
};

/** The event's name in this file, whatever name the project stored. */
export function canonicalTkEvent(event: string): string {
	return EVENT_ALIASES[event] ?? event;
}

const CLICKS = ["click", "double_click", "right_click"];
const HOVER = ["mouse_enter", "mouse_leave"];
const BUTTONS = ["button_press", "button_release"];
const FOCUS = ["focus_in", "focus_out"];
const KEYS = ["key_press", "key_release", "return_key", "tab_key"];
const EDIT_KEYS = [
	...KEYS, "escape_key", "backspace_key", "delete_key",
	"control_a", "control_c", "control_v", "control_x", "control_z",
];
const WINDOW = ["configure", "map", "unmap", "destroy"];

const POINTER = ["click", "double_click", "triple_click", "right_click", "middle_click", ...BUTTONS, ...HOVER, "mouse_move"];
const CONTROL = [...CLICKS, ...BUTTONS, ...HOVER, ...KEYS, ...FOCUS, ...WINDOW];
const CONTAINER = [...CLICKS, ...HOVER, "mouse_move", "resize", ...WINDOW, "visibility"];
const INPUT = [...EDIT_KEYS, ...FOCUS, ...CLICKS, ...HOVER, ...WINDOW];

const TKINTER_WIDGET_EVENTS: Record<string, string[]> = {
	button: [...POINTER, ...KEYS, "escape_key", ...FOCUS, ...WINDOW, "visibility"],
	label: [...POINTER, ...WINDOW, "visibility"],
	image: [...POINTER, ...WINDOW, "visibility"],
	hyperlink: [...CLICKS, ...HOVER, ...WINDOW],
	entry: ["change", ...INPUT],
	passwordinput: ["change", ...INPUT],
	textarea: ["change", "text_modified", ...INPUT, "mouse_move", "mouse_wheel"],
	checkbox: ["click", "toggle", ...CONTROL.slice(1)],
	toggle: ["click", "toggle", ...CONTROL.slice(1)],
	switch: ["click", "toggle", ...CONTROL.slice(1)],
	radio: ["click", "select", ...CONTROL.slice(1)],
	combobox: ["select", "change", ...INPUT],
	optionmenu: ["select", ...CLICKS, ...HOVER, ...FOCUS, ...WINDOW],
	slider: ["value_change", "drag", "mouse_down", "mouse_up", "mouse_move", ...CONTROL],
	spinbox: ["change", "increment", "decrement", ...INPUT],
	doublespinbox: ["change", "increment", "decrement", ...INPUT],
	listbox: ["select", ...POINTER, "mouse_wheel", ...KEYS, ...FOCUS, ...WINDOW],
	table: ["select", "table_sort", ...POINTER, "mouse_wheel", ...KEYS, ...FOCUS, ...WINDOW],
	treeview: ["select", "expand", "collapse", ...POINTER, "mouse_wheel", ...KEYS, ...FOCUS, ...WINDOW],
	frame: [...CONTAINER, "expose"],
	labelframe: [...CONTAINER, "expose"],
	scrollframe: ["scroll", ...CONTAINER],
	panedwindow: ["sash_move", ...BUTTONS, ...CONTAINER],
	notebook: ["tab_change", ...CLICKS, ...HOVER, "key_press", "key_release", ...WINDOW],
	canvas: [...POINTER, "drag", "mouse_wheel", "key_press", "key_release", ...FOCUS, "resize", ...WINDOW, "expose"],
	scrollbar: ["scroll", "drag", ...CLICKS, ...BUTTONS, ...HOVER, "mouse_move", ...WINDOW],
	progressbar: [...CLICKS, ...HOVER, ...WINDOW],
	activityindicator: [...CLICKS, ...HOVER, ...WINDOW],
	separator: [...CLICKS, ...HOVER, ...WINDOW],
	statusbar: [...CLICKS, ...HOVER, ...WINDOW],
	toolbar: ["button_click", ...CLICKS, ...HOVER, ...WINDOW],
	menubar: ["item_click", "menu_opened"],
	messagebox: ["closed", "ok_clicked", "cancel_clicked", "yes_clicked", "no_clicked", "retry_clicked"],
	inputdialog: ["click", ...HOVER, ...WINDOW],
	filepicker: ["file_select", ...INPUT],
	datepicker: ["date_change", ...INPUT],
	timepicker: ["time_change", ...INPUT],
	colorpicker: ["color_change", ...CONTROL],
	timer: ["tick", ...CLICKS, ...WINDOW],
	led: ["toggle", ...CLICKS, ...HOVER, ...WINDOW],
};

export function getWidgetEventsForType(widgetType: string): string[] {
	return TKINTER_WIDGET_EVENTS[widgetType] ?? ["click"];
}
