import { getWidgetEventsForType as customtkinter } from "../../lib/events/customtkinter-events";
import { getWidgetEventsForType as kivy } from "../../lib/events/kivy-events";
import { getWidgetEventsForType as pyqt } from "../../lib/events/pyqt-events";
import { getWidgetEventsForType as tkinter } from "../../lib/events/tkinter-events";
import { getWidgetEventsForType as toga } from "../../lib/events/toga-events";
import { getWidgetEventsForType as wxpython } from "../../lib/events/wxpython-events";
import type { Framework } from "../../lib/types";

/** The events the Event Editor offers for a widget type. */
export const OFFERED_EVENTS: Record<Framework, (type: string) => string[]> = {
	tkinter,
	customtkinter,
	pyqt,
	kivy,
	toga,
	wxpython,
};
