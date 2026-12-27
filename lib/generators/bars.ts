/**
 * Menu, tool and status bars that a toolkit adds to the window itself. On the
 * canvas they take up part of the design; in the running window the content
 * begins below them.
 */
import type { Widget } from "@/lib/types";

const TOP_BARS = ["menubar", "toolbar"];

export interface Bars {
	/** Height the design leaves at the top for menu and tool bars. */
	top: number;
	/** Height it leaves at the bottom for a status bar. */
	bottom: number;
}

/** Zero when other widgets share the space, since they would end up outside the window. */
export function barsOf(widgets: Widget[], hasStatusBar = true): Bars {
	const topBars = widgets.filter((w) => TOP_BARS.includes(w.type));
	const status = hasStatusBar ? widgets.find((w) => w.type === "statusbar") : undefined;
	const others = widgets.filter((w) => !topBars.includes(w) && w !== status);
	const top = Math.max(0, ...topBars.map((w) => w.position.y + w.size.height));
	return {
		top: others.every((w) => w.position.y >= top) ? Math.round(top) : 0,
		bottom: status && others.every((w) => w.position.y + w.size.height <= status.position.y) ? Math.round(status.size.height) : 0,
	};
}

/** The widgets with everything below the bars moved up to where the content begins. */
export function liftBelow(widgets: Widget[], { top }: Bars): Widget[] {
	if (top === 0) return widgets;
	return widgets.map((widget) => {
		if (TOP_BARS.includes(widget.type)) return widget;
		const { layout, position } = widget;
		return {
			...widget,
			position: { ...position, y: position.y - top },
			layout: layout.type === "place" && Number.isFinite(layout.y) ? { ...layout, y: (layout.y as number) - top } : layout,
		};
	});
}
