/**
 * Typed access to a widget's properties for the generators.
 *
 * Values come from the designer, from imported projects, or are left over from
 * another framework after a switch, so every reader returns `undefined` for
 * anything that doesn't fit instead of letting it reach the generated Python.
 */
import type { Widget } from "@/lib/types";
import { escapePyString } from "./propertyFormatter";

/** CSS-only values that mean "no colour" here. */
const NO_COLOR = /^(transparent|inherit|initial|unset|none)$/i;

export class Props {
	constructor(private readonly widget: Widget) {}

	raw(key: string): unknown {
		return (this.widget.props as Record<string, unknown>)[key];
	}

	/** Non-empty text. */
	text(key: string): string | undefined {
		const value = this.raw(key);
		if (typeof value === "number" && Number.isFinite(value)) return String(value);
		return typeof value === "string" && value !== "" ? value : undefined;
	}

	number(key: string): number | undefined {
		const value = this.raw(key);
		if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) return undefined;
		return Number.isFinite(Number(value)) ? Number(value) : undefined;
	}

	integer(key: string): number | undefined {
		const value = this.number(key);
		return value === undefined ? undefined : Math.round(value);
	}

	bool(key: string): boolean | undefined {
		const value = this.raw(key);
		if (value === true || value === "true" || value === "True") return true;
		if (value === false || value === "false" || value === "False") return false;
		return undefined;
	}

	/** A `#rrggbb` or named colour. Alpha isn't supported by the toolkits and is dropped. */
	color(key: string): string | undefined {
		const value = this.raw(key);
		if (typeof value !== "string" || NO_COLOR.test(value.trim())) return undefined;
		const color = value.trim();
		if (/^#[0-9a-f]{8}$/i.test(color)) return color.slice(0, 7);
		return /^(#[0-9a-f]{3}|#[0-9a-f]{6}|[a-z]+\d*)$/i.test(color) ? color : undefined;
	}

	choice<T extends string>(key: string, allowed: readonly T[]): T | undefined {
		const value = String(this.raw(key));
		return allowed.find((option) => option === value);
	}

	/** Items of a list property, stored as an array or as comma-separated text. */
	list(key: string, fallback: string[] = []): string[] {
		const value = this.raw(key);
		if (Array.isArray(value)) return value.map((item) => String(item).trim());
		if (typeof value !== "string") return fallback;
		const items = value.split(",").map((item) => item.trim());
		return items.some(Boolean) ? items : fallback;
	}

	/** `font`/`fontFamily`, `fontSize`, `fontWeight`; undefined when none is set. */
	font(): { family?: string; size?: number; bold: boolean } | undefined {
		const family = this.text("font") ?? this.text("fontFamily");
		const size = this.integer("fontSize");
		const bold = this.text("fontWeight") === "bold";
		const named = family && !/^default$/i.test(family) ? family : undefined;
		if (!named && !size && !bold) return undefined;
		return { family: named, size: size && size > 0 ? size : undefined, bold };
	}
}

/** Python string literal. */
export function py(text: string): string {
	return `"${escapePyString(text)}"`;
}

/** Python list literal of strings. */
export function pyList(items: string[]): string {
	return `[${items.map(py).join(", ")}]`;
}

export function pyBool(value: boolean): "True" | "False" {
	return value ? "True" : "False";
}

/** Method-name part for a menu title: "Save As…" → "save_as". */
export function menuSlug(text: string): string {
	return text.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "menu";
}

/** Method-name part for a toolbar item. */
export function toolSlug(text: string): string {
	return text.toLowerCase().replace(/[^a-z0-9]/g, "_");
}

/**
 * A slug for every label, numbered where different labels would share one:
 * "文件" and "编辑" have no letters a method name could be made of.
 */
export function uniqueSlugs(labels: string[], slug: (label: string) => string): Map<string, string> {
	const slugs = new Map<string, string>();
	const used = new Set<string>();
	for (const label of labels) {
		if (slugs.has(label)) continue;
		const base = slug(label);
		let candidate = base;
		for (let n = 2; used.has(candidate); n++) candidate = `${base}_${n}`;
		used.add(candidate);
		slugs.set(label, candidate);
	}
	return slugs;
}

/** strftime format for the designer's date formats. */
export function strftimeDate(format: string | undefined): string {
	return (format ?? "yyyy-mm-dd").replace("yyyy", "%Y").replace("mm", "%m").replace("dd", "%d");
}

/** `(name, patterns)` pairs from ".txt, .py" or "Text files (*.txt *.md)". */
export function fileTypes(value: string | undefined): [name: string, patterns: string[]][] {
	const text = (value ?? "").trim();
	if (!text) return [];
	const named = [...text.matchAll(/([^(),;|]+)\(([^)]+)\)/g)].map(
		([, name, patterns]): [string, string[]] => [name.trim(), patterns.split(/[\s,;]+/).filter(Boolean)],
	);
	const types: [string, string[]][] =
		named.length > 0 ? named : [["Supported files", text.split(/[\s,;|]+/).filter(Boolean)]];
	return types.map(([name, patterns]) => [
		name,
		patterns.map((p) => (p.startsWith("*") ? p : `*.${p.replace(/^\./, "")}`)),
	]);
}

/**
 * Text colour. Black on no background is the designer's default and means "the
 * system's text colour", which stays readable in dark mode.
 */
export function textColor(p: Props): string | undefined {
	const color = p.color("fgColor");
	return color === "#000000" && !p.color("bgColor") ? undefined : color;
}
