/**
 * Events of Kivy widgets.
 *
 * Kivy has two kinds, both connected with `widget.bind(name=handler)`:
 *   - events such as `on_press` and `on_touch_down`
 *   - properties such as `text` and `active`, whose handlers get the new value
 * An event name is the property, or the event without its "on_". There are no
 * hover events and no key events per widget.
 */

const TOUCH = ["touch_down", "touch_up", "touch_move"];

/** The events each widget type sends, the main one first. */
export const KIVY_WIDGET_EVENTS: Record<string, string[]> = {
	button: ["press", "release", ...TOUCH],
	toggle: ["press", "release", "state", ...TOUCH],
	hyperlink: ["press", "release", ...TOUCH],
	label: ["touch_down", "touch_up", "touch_move", "ref_press"],
	image: TOUCH,
	entry: ["text", "text_validate", "focus", "double_tap", ...TOUCH],
	passwordinput: ["text", "text_validate", "focus", "double_tap", ...TOUCH],
	spinbox: ["text", "text_validate", "focus", "double_tap", ...TOUCH],
	doublespinbox: ["text", "text_validate", "focus", "double_tap", ...TOUCH],
	datepicker: ["text", "text_validate", "focus", "double_tap", ...TOUCH],
	timepicker: ["text", "text_validate", "focus", "double_tap", ...TOUCH],
	textarea: ["text", "focus", "double_tap", ...TOUCH],
	checkbox: ["active", ...TOUCH],
	radio: ["active", ...TOUCH],
	switch: ["active", ...TOUCH],
	slider: ["value", ...TOUCH],
	progressbar: ["value"],
	combobox: ["text", "press", "release", ...TOUCH],
	listbox: ["text", "press", "release", ...TOUCH],
	treeview: ["selected_node", "node_expand", "node_collapse", ...TOUCH],
	table: TOUCH,
	canvas: [...TOUCH, "size"],
	colorpicker: ["color"],
	notebook: ["current_tab", ...TOUCH],
	filepicker: ["selection", "submit"],
	frame: ["size", "pos", ...TOUCH],
	labelframe: ["size", "pos", ...TOUCH],
	scrollframe: ["scroll_start", "scroll_move", "scroll_stop"],
	recycleview: ["scroll_start", "scroll_move", "scroll_stop"],
	panedwindow: ["size", ...TOUCH],
	statusbar: TOUCH,
	video: ["state", "position"],
	messagebox: ["answer", "open", "dismiss"],

	// Not events of the widget itself: the generated code connects these handlers
	// to the buttons inside it, or to the clock.
	calendar: ["select"],
	toolbar: ["press", "release"],
	menubar: ["press", "release"],
	timer: ["tick"],
};

/** Events that are changes of a property. */
const PROPERTIES = new Set([
	"text", "active", "value", "focus", "state", "size", "pos", "color", "selection",
	"current_tab", "selected_node", "position",
]);

export interface KivyEvent {
	event: string;
	/** Statements for the start of a handler that must only run in some of the cases. */
	guard?: string[];
}

/** Names used by other frameworks and earlier versions. */
const ALIASES: Record<string, KivyEvent> = {
	return: { event: "text_validate" },
	validate: { event: "text_validate" },
	confirm: { event: "text_validate" },
	focus_in: { event: "focus", guard: ["if not value:", "    return"] },
	gain_focus: { event: "focus", guard: ["if not value:", "    return"] },
	focus_out: { event: "focus", guard: ["if value:", "    return"] },
	lose_focus: { event: "focus", guard: ["if value:", "    return"] },
	double_click: { event: "double_tap" },
	mouse_press: { event: "touch_down" },
	mouse_down: { event: "touch_down" },
	mouse_release: { event: "touch_up" },
	mouse_up: { event: "touch_up" },
	mouse_move: { event: "touch_move" },
	drag: { event: "touch_move" },
	right_click: { event: "touch_down", guard: ['if touch.button != "right":', "    return"] },
	alt_press: { event: "touch_down", guard: ['if touch.button != "right":', "    return"] },
	alt_release: { event: "touch_up", guard: ['if touch.button != "right":', "    return"] },
	expand: { event: "node_expand" },
	collapse: { event: "node_collapse" },
	resize: { event: "size" },
	tab_change: { event: "current_tab" },
	close: { event: "dismiss" },
};

/** Names that just mean "the user used this widget". */
const GENERIC = /(^|_)(click|clicked|press|change|changed|select|selected|toggle|toggled|slide|pick|ref_press|tick|command)$/;

export function getWidgetEventsForType(widgetType: string): string[] {
	return KIVY_WIDGET_EVENTS[widgetType] ?? [];
}

/** The event of `widgetType` that `name` stands for, or null when it has no such event. */
export function resolveKivyEvent(widgetType: string, name: string): KivyEvent | null {
	const events = getWidgetEventsForType(widgetType);
	if (events.includes(name)) return { event: name };
	const alias = ALIASES[name];
	if (alias && events.includes(alias.event)) return alias;
	return GENERIC.test(name) && events.length > 0 ? { event: events[0] } : null;
}

/** Every name `resolveKivyEvent` may understand. */
export const KIVY_EVENT_NAMES: string[] = [
	...new Set([...Object.values(KIVY_WIDGET_EVENTS).flat(), ...Object.keys(ALIASES), "click", "change", "select", "toggle"]),
];

/** Keyword for `widget.bind()`. */
export function kivyBindName(event: string): string {
	return PROPERTIES.has(event) ? event : `on_${event}`;
}

/** Parameters of a handler for the event. */
export function kivyHandlerParams(event: string | null): string {
	if (event === "tick") return "self, dt";
	if (event === null) return "self, instance, *args";
	if (PROPERTIES.has(event)) return "self, instance, value";
	if (/^(touch|scroll)_/.test(event)) return "self, instance, touch";
	if (/^node_/.test(event)) return "self, instance, node";
	if (event === "ref_press") return "self, instance, ref";
	if (event === "submit") return "self, instance, selection, touch";
	return "self, instance";
}
