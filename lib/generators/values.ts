/**
 * Reading design values safely. Properties can hold anything: values typed as
 * text, or leftovers from another framework the project was switched from.
 */
import { isValidPyIdentifier, toPyIdentifier } from "@/lib/pythonNames";
import type { Widget } from "@/lib/types";
import { escapePyString } from "./propertyFormatter";

/** The first of `values` that is a finite number, else `fallback`. */
export function num(values: unknown | unknown[], fallback: number): number {
	for (const value of Array.isArray(values) ? values : [values]) {
		if (value === null || value === undefined || value === "" || typeof value === "boolean") continue;
		const number = Number(value);
		if (Number.isFinite(number)) return number;
	}
	return fallback;
}

export function isTrue(value: unknown): boolean {
	return value === true || String(value).toLowerCase() === "true";
}

/** A comma-separated property, or one that is already a list. */
export function list(value: unknown, fallback = ""): string[] {
	const items = Array.isArray(value) ? value.map(String) : String(value || fallback).split(",");
	const cleaned = items.map((s) => s.trim()).filter(Boolean);
	return cleaned.length > 0 || !fallback ? cleaned : list(fallback);
}

/** Python string literal. */
export function str(value: unknown): string {
	return `"${escapePyString(String(value ?? ""))}"`;
}

export function strList(values: string[]): string {
	return `[${values.map(str).join(", ")}]`;
}

/** Text that is safe inside a """docstring""". */
export function docText(value: string): string {
	return value.replace(/\\/g, "\\\\").replace(/"""/g, '\\"\\"\\"').replace(/\s*[\r\n]+\s*/g, " ");
}

/** "#rrggbb" or "#rrggbbaa"; null for no color ("", "transparent") and for anything that isn't hex. */
export function hexColor(value: unknown): string | null {
	const match = String(value ?? "").trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
	if (!match) return null;
	const digits = match[1].length === 3 ? match[1].replace(/./g, "$&$&") : match[1];
	return `#${digits.toLowerCase()}`;
}

export function backgroundOf(widget: Widget): string | null {
	return hexColor(widget.props.bgColor ?? widget.props.backgroundColor);
}

export function foregroundOf(widget: Widget): string | null {
	return hexColor(widget.props.fgColor ?? widget.props.foregroundColor ?? widget.props.textColor);
}

/** Menu and toolbar entries, each with a key that is unique and usable in a method name. */
export function menuItems(labels: string[]): { label: string; key: string }[] {
	const used = new Set<string>();
	return labels.map((label) => {
		const base = label.toLowerCase().replace(/[^a-z0-9]/g, "_");
		let key = base;
		for (let n = 2; used.has(key); n++) key = `${base}_${n}`;
		used.add(key);
		return { label, key };
	});
}

/** The payload of a base64 data URL, else null. */
export function dataUrlPayload(value: string): string | null {
	return value.match(/^data:[^,]*;base64,\s*([A-Za-z0-9+/=\s]+)$/)?.[1].replace(/\s+/g, "") ?? null;
}

export interface WidgetEvent {
	/** Name of the handler method. */
	handler: string;
	code: string;
	/** "press" for `on_save_btn_press` on `save_btn`. */
	event: string | null;
}

/**
 * The events attached to a widget. `known` lists the event names the widget
 * understands; it is used when the handler isn't named after the widget (it was
 * renamed, or the name is a plain "on_back", which leaves `event` null).
 */
export function widgetEvents(widget: Widget, known: Iterable<string>): WidgetEvent[] {
	return Object.entries(widget.events ?? {}).map(([key, code]) => {
		const handler = isValidPyIdentifier(key) ? key : toPyIdentifier(key, `on_${widget.name}_event`);
		const prefix = `on_${widget.name}_`;
		const event = handler.startsWith(prefix)
			? handler.slice(prefix.length)
			: [...known]
					.filter((name) => handler.endsWith(`_${name}`))
					.sort((a, b) => b.length - a.length)[0] ?? null;
		return { handler, code: code ?? "", event };
	});
}

const MENU_ENTRIES: Record<string, string[]> = {
	file: ["New", "Open", "Save"],
	edit: ["Cut", "Copy", "Paste"],
	view: ["Zoom In", "Zoom Out"],
	help: ["About"],
};

/** Starter entries for a menu; the designer only knows the menu titles. */
export function menuEntries(menu: string): string[] {
	return MENU_ENTRIES[menu.toLowerCase()] ?? [`${menu} 1`, `${menu} 2`];
}
