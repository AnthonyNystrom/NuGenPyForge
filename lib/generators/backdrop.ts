/**
 * What is behind a widget. Toolkits give text its own background, or a color
 * for the platform's light or dark mode, and know nothing of a widget drawn
 * underneath; so text in a design could end up unreadable or in a grey box.
 */
import type { Widget } from "@/lib/types";
import { backgroundOf, foregroundOf } from "./values";

/** Widgets that show their text directly on what is behind them. */
const SEE_THROUGH = new Set(["label", "checkbox", "radio", "switch", "hyperlink", "labelframe", "radiobox", "timer"]);
/** Widgets that others are drawn on. */
const SURFACES = new Set([
	"frame", "labelframe", "scrollframe", "canvas", "image", "statusbar", "toolbar", "label", "stackedwidget",
	"collapsiblepane",
]);

const LIGHT = "#f0f0f0";
const DARK = "#1f2937";

export function isDark(color: string): boolean {
	const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
	return r * 0.299 + g * 0.587 + b * 0.114 <= 140;
}

/** Black or white, whichever can be read on the color. */
export const readableOn = (background: string) => (isDark(background) ? "#ffffff" : "#000000");

interface Readable {
	widgets: Widget[];
	/**
	 * Color the window needs so that text in the design's colors can be read on
	 * it. Null when the platform's own color will do.
	 */
	ground: string | null;
}

/**
 * Gives widgets that show plain text a color that can be read where they are,
 * and every widget a `behindColor`: the color it is drawn on, if that isn't the
 * window's own. `defaultText` is the color of new labels, which stands for "the
 * platform's text color". With `opaque`, text gets the color behind it as its
 * background, for toolkits that can't leave it out.
 */
export function withReadableText(widgets: Widget[], defaultText: string, opaque = false): Readable {
	/** Text color the user picked, or null for the platform's. */
	const chosenText = (widget: Widget) => {
		const color = foregroundOf(widget);
		return color === defaultText && !backgroundOf(widget) ? null : color;
	};
	const surfaces = new Map(widgets.map((widget, i) => [widget, surfaceBelow(widget, widgets.slice(0, i))]));

	const colors = widgets
		.filter((w) => SEE_THROUGH.has(w.type) && !backgroundOf(w) && !surfaces.get(w))
		.flatMap((w) => chosenText(w) ?? [])
		// Links are blue in either mode.
		.filter((color) => !/^#(0000ff|3b82f6|2196f3)$/.test(color));
	const ground = colors.length === 0 ? null : colors.some(isDark) ? LIGHT : DARK;

	return {
		ground,
		widgets: widgets.map((widget) => {
			const behindColor = surfaces.get(widget) ?? ground ?? undefined;
			const props: Record<string, unknown> = { ...widget.props, behindColor };
			if (SEE_THROUGH.has(widget.type) && !backgroundOf(widget)) {
				const text = chosenText(widget) ?? (behindColor && readableOn(behindColor));
				for (const key of ["foregroundColor", "textColor"]) delete props[key];
				props.fgColor = text ?? undefined;
				if (opaque && behindColor) props.bgColor = behindColor;
			}
			return { ...widget, props: props as Widget["props"] };
		}),
	};
}

/** Color of the topmost of `below` that the middle of the widget is on. */
function surfaceBelow(widget: Widget, below: Widget[]): string | null {
	const x = widget.position.x + widget.size.width / 2;
	const y = widget.position.y + widget.size.height / 2;
	const surface = below.findLast(
		(other) =>
			SURFACES.has(other.type) &&
			backgroundOf(other) &&
			x >= other.position.x &&
			x <= other.position.x + other.size.width &&
			y >= other.position.y &&
			y <= other.position.y + other.size.height,
	);
	return surface ? backgroundOf(surface) : null;
}

export const behindOf = ({ props }: Widget) => (props as { behindColor?: string }).behindColor;
