/**
 * Toga has no absolute positions, only nested rows and columns. This turns the
 * positions of a design into boxes and margins that put every widget where the
 * designer shows it.
 */
import type { Widget } from "@/lib/types";

/** Distance to the widget (or edge) above and to the left. */
export interface Margin {
	top: number;
	left: number;
}

export interface TogaLayout {
	margins: Map<string, Margin>;
	/** Containers that have widgets of the design in them. */
	filled: Set<string>;
	/** Statements that build the rows and columns and add all widgets to them. */
	lines: string[];
}

interface Rect {
	x: number;
	y: number;
	width: number;
	height: number;
}

/** Height of the tabs above the pages of a notebook. */
const TAB_BAR = 30;
/** Widgets that overlap by this much still count as next to each other. */
const TOLERANCE = 3;

const rectOf = ({ position, size }: Widget): Rect => ({ ...position, ...size });

/** The box inside a container that widgets go into, and where it begins. */
function contentOf(widget: Widget): { box: string; x: number; y: number } | null {
	const { x, y } = widget.position;
	switch (widget.type) {
		case "frame":
			return { box: `self.${widget.name}`, x, y };
		case "scrollframe":
			return { box: `self.${widget.name}_content`, x, y };
		case "notebook":
			return { box: `self.${widget.name}_tab1`, x, y: y + TAB_BAR };
		default:
			return null;
	}
}

/** The innermost container a widget was drawn on. */
function containerOf(widget: Widget, index: number, widgets: Widget[]): Widget | undefined {
	const inner = rectOf(widget);
	const area = (w: Widget) => w.size.width * w.size.height;
	return widgets
		.filter((other, i) => {
			if (i >= index || !contentOf(other)) return false;
			const outer = rectOf(other);
			return (
				inner.x >= outer.x - TOLERANCE &&
				inner.y >= outer.y - TOLERANCE &&
				inner.x + inner.width <= outer.x + outer.width + TOLERANCE &&
				inner.y + inner.height <= outer.y + outer.height + TOLERANCE
			);
		})
		.reduce<Widget | undefined>((best, w) => (best && area(best) < area(w) ? best : w), undefined);
}

/** Groups with a gap between them along one axis, in order. */
function split(widgets: Widget[], axis: "x" | "y"): Widget[][] {
	const length = axis === "x" ? "width" : "height";
	const groups: Widget[][] = [];
	let end = -Infinity;
	for (const widget of [...widgets].sort((a, b) => a.position[axis] - b.position[axis])) {
		if (widget.position[axis] >= end - TOLERANCE) groups.push([]);
		groups[groups.length - 1].push(widget);
		end = Math.max(end, widget.position[axis] + widget.size[length]);
	}
	return groups;
}

const start = (widgets: Widget[], axis: "x" | "y") => Math.min(...widgets.map((w) => w.position[axis]));
const end = (widgets: Widget[], axis: "x" | "y") =>
	Math.max(...widgets.map((w) => w.position[axis] + w.size[axis === "x" ? "width" : "height"]));
const gap = (from: number, to: number) => Math.max(0, Math.round(to - from));

/**
 * `widgets` are in stacking order; `refOf` gives the attribute that holds the
 * widget to add. `top` is where the window's content begins on the canvas.
 */
export function togaLayout(widgets: Widget[], refOf: (widget: Widget) => string, top: number): TogaLayout {
	const margins = new Map<string, Margin>();
	const filled = new Set<string>();
	const lines: string[] = [];
	let rows = 0;
	let columns = 0;

	const add = (box: string, refs: string[]) => {
		if (refs.length > 0) lines.push(`${box}.add(${refs.join(", ")})`);
	};

	const fill = (box: string, members: Widget[], x: number, y: number) => {
		const refs: string[] = [];
		const put = (widget: Widget, margin: Margin) => {
			margins.set(widget.id, margin);
			refs.push(refOf(widget));
		};
		for (const band of split(members, "y")) {
			const bandTop = start(band, "y");
			const parts = split(band, "x");
			if (parts.length === 1) {
				// One widget, or widgets on top of each other: those go below one another.
				for (const widget of [...band].sort((a, b) => a.position.y - b.position.y)) {
					put(widget, { top: gap(y, widget.position.y), left: gap(x, widget.position.x) });
					y = Math.max(y, widget.position.y + widget.size.height);
				}
				continue;
			}
			const row = `row_${++rows}`;
			const above = gap(y, bandTop);
			lines.push(`${row} = toga.Box(style=Pack(direction=ROW${above ? `, margin_top=${above}` : ""}))`);
			const cells: string[] = [];
			let left = x;
			for (const part of parts) {
				const partLeft = start(part, "x");
				const before = gap(left, partLeft);
				if (part.length === 1) {
					margins.set(part[0].id, { top: gap(bandTop, part[0].position.y), left: before });
					cells.push(refOf(part[0]));
				} else {
					const column = `column_${++columns}`;
					lines.push(`${column} = toga.Box(style=Pack(direction=COLUMN${before ? `, margin_left=${before}` : ""}))`);
					fill(column, part, partLeft, bandTop);
					cells.push(column);
				}
				left = end(part, "x");
			}
			add(row, cells);
			refs.push(row);
			y = end(band, "y");
		}
		add(box, refs);
	};

	const inside = new Map<Widget | undefined, Widget[]>();
	widgets.forEach((widget, i) => {
		const container = containerOf(widget, i, widgets);
		inside.set(container, [...(inside.get(container) ?? []), widget]);
	});
	for (const [container, members] of inside) {
		if (!container) continue;
		const { box, x, y } = contentOf(container)!;
		filled.add(container.id);
		fill(box, members, x, y);
	}
	fill("main_box", inside.get(undefined) ?? [], 0, top);
	return { margins, filled, lines };
}
