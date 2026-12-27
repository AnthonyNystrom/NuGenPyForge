/**
 * Events of Toga widgets.
 *
 * Toga has no general event system: a widget offers a handful of callbacks
 * (`on_press`, `on_change`, …) and nothing else, so mouse, key and focus events
 * don't exist on most of them. An event name is the callback without "on_".
 */

/** The events each widget type really sends, the main one first. */
const TOGA_WIDGET_EVENTS: Record<string, string[]> = {
	button: ["press"],
	hyperlink: ["press"], // a Button, Toga has no link widget
	entry: ["change", "confirm", "gain_focus", "lose_focus"],
	passwordinput: ["change", "confirm", "gain_focus", "lose_focus"],
	colorpicker: ["change", "confirm", "gain_focus", "lose_focus"], // a TextInput for the hex code
	textarea: ["change"],
	checkbox: ["change"],
	switch: ["change"],
	toggle: ["change"],
	slider: ["change", "press", "release"],
	spinbox: ["change"],
	doublespinbox: ["change"],
	combobox: ["change"],
	datepicker: ["change"],
	timepicker: ["change"],
	listbox: ["select", "activate"],
	treeview: ["select", "activate"],
	table: ["select", "activate"],
	detailedlist: ["select", "primary_action", "secondary_action", "refresh"],
	canvas: ["press", "release", "drag", "activate", "alt_press", "alt_release", "alt_drag", "resize"],
	notebook: ["select"],
	scrollframe: ["scroll"],
	webview: ["load"],

	// Not callbacks of a widget: the generated code calls these handlers.
	menubar: ["item_press"],
	toolbar: ["item_press"],
	timer: ["tick"],
	messagebox: ["result"],
	filepicker: ["select"],
};

/** Names used by other frameworks and earlier versions. */
const ALIASES: Record<string, string> = {
	return: "confirm",
	entry_return: "confirm",
	focus_in: "gain_focus",
	entry_focus_in: "gain_focus",
	focus_out: "lose_focus",
	entry_focus_out: "lose_focus",
	mouse_press: "press",
	mouse_release: "release",
	canvas_drag: "drag",
	slider_press: "press",
	slider_release: "release",
	double_click: "activate",
	navigate: "load",
};

/** Names that just mean "the user used this widget". */
const GENERIC = /(^|_)(click|clicked|press|change|select|toggle|slide|pick|increment|sash|tick|result|browse|command)$/;

export function getWidgetEventsForType(widgetType: string): string[] {
	return TOGA_WIDGET_EVENTS[widgetType] ?? [];
}

/** The event of `widgetType` that `event` stands for, or null when it has no such event. */
export function resolveTogaEvent(widgetType: string, event: string): string | null {
	const events = getWidgetEventsForType(widgetType);
	const name = events.includes(event) ? event : (ALIASES[event] ?? event);
	if (events.includes(name)) return name;
	return GENERIC.test(event) ? (events[0] ?? null) : null;
}

/** Every name `resolveTogaEvent` may understand. */
export const TOGA_EVENT_NAMES: string[] = [
	...new Set([...Object.values(TOGA_WIDGET_EVENTS).flat(), ...Object.keys(ALIASES), "click", "toggle", "command"]),
];
