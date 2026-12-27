/**
 * Pure operations on a form's widget list.
 *
 * Invariants every function here keeps:
 *  - `position` is absolute canvas coordinates, also for widgets with a parent;
 *  - a "place" `layout` always equals `position` + `size`;
 *  - coordinates are whole pixels;
 *  - array order equals stacking order (generators emit widgets in array order,
 *    so later widgets are drawn on top, as on the canvas);
 *  - inputs are never mutated, so undo history can hold plain references.
 */
import type { Widget, WidgetPosition, WidgetSize } from "./types/widget";
import { isValidPyIdentifier, toPyIdentifier } from "./pythonNames";

export const MIN_WIDGET_SIZE = 20;

export interface Rect extends WidgetPosition, WidgetSize {}

const CONTAINER_TYPES = new Set(["frame", "labelframe", "notebook", "scrollframe", "panedwindow"]);

export function isContainerType(type: string): boolean {
	return CONTAINER_TYPES.has(type);
}

// ── Geometry ────────────────────────────────────────────────────────────────

/** Return the widget at the given bounds, with its place layout in step. */
export function withBounds(widget: Widget, bounds: Partial<Rect>): Widget {
	const x = Math.round(bounds.x ?? widget.position.x);
	const y = Math.round(bounds.y ?? widget.position.y);
	const width = Math.max(1, Math.round(bounds.width ?? widget.size.width));
	const height = Math.max(1, Math.round(bounds.height ?? widget.size.height));
	return {
		...widget,
		position: { x, y },
		size: { width, height },
		layout: widget.layout.type === "place" ? { ...widget.layout, x, y, width, height } : widget.layout,
	};
}

/** The widget's nearest ancestor-or-self accepted by `test`. */
function findUpwards(byId: Map<string, Widget>, start: Widget, test: (w: Widget) => boolean): Widget | undefined {
	const seen = new Set<string>();
	let current: Widget | undefined = start;
	while (current && !seen.has(current.id)) {
		if (test(current)) return current;
		seen.add(current.id);
		current = current.parentId ? byId.get(current.parentId) : undefined;
	}
	return undefined;
}

const indexById = (widgets: Widget[]) => new Map(widgets.map((w) => [w.id, w]));

/** Drop ids whose ancestor is also listed: they follow that ancestor. */
export function selectionRoots(widgets: Widget[], ids: Iterable<string>): Widget[] {
	const selected = new Set(ids);
	const byId = indexById(widgets);
	return widgets.filter((w) => {
		if (!selected.has(w.id)) return false;
		const parent = w.parentId ? byId.get(w.parentId) : undefined;
		return !parent || !findUpwards(byId, parent, (a) => selected.has(a.id));
	});
}

/** The given widgets plus everything nested inside them, in stacking order. */
export function withDescendants(widgets: Widget[], ids: Iterable<string>): Widget[] {
	const roots = new Set(ids);
	const byId = indexById(widgets);
	return widgets.filter((w) => findUpwards(byId, w, (a) => roots.has(a.id)));
}

/** Move widgets to new positions; nested widgets travel with their container. */
export function moveWidgets(widgets: Widget[], targets: Map<string, Partial<WidgetPosition>>): Widget[] {
	const byId = indexById(widgets);
	return widgets.map((w) => {
		const mover = findUpwards(byId, w, (a) => targets.has(a.id));
		if (!mover) return w;
		const target = targets.get(mover.id)!;
		const dx = Math.round(target.x ?? mover.position.x) - mover.position.x;
		const dy = Math.round(target.y ?? mover.position.y) - mover.position.y;
		if (dx === 0 && dy === 0) return w;
		return withBounds(w, { x: w.position.x + dx, y: w.position.y + dy });
	});
}

export function boundsOf(widgets: Widget[]): Rect {
	const x = Math.min(...widgets.map((w) => w.position.x));
	const y = Math.min(...widgets.map((w) => w.position.y));
	return {
		x,
		y,
		width: Math.max(...widgets.map((w) => w.position.x + w.size.width)) - x,
		height: Math.max(...widgets.map((w) => w.position.y + w.size.height)) - y,
	};
}

/** Move widgets together by (dx, dy), stopping when the group reaches the canvas edge. */
export function nudgeWidgets(
	widgets: Widget[],
	ids: Iterable<string>,
	dx: number,
	dy: number,
	canvas: WidgetSize,
): Widget[] {
	const roots = selectionRoots(widgets, ids);
	if (roots.length === 0) return widgets;
	const box = boundsOf(roots);
	const clamp = (start: number, length: number, delta: number, limit: number) =>
		Math.max(0, Math.min(start + delta, limit - length)) - start;
	const cx = dx === 0 ? 0 : clamp(box.x, box.width, dx, canvas.width);
	const cy = dy === 0 ? 0 : clamp(box.y, box.height, dy, canvas.height);
	return moveWidgets(
		widgets,
		new Map(roots.map((w) => [w.id, { x: w.position.x + cx, y: w.position.y + cy }])),
	);
}

/**
 * Bounds after dragging a resize handle. Only the edges named by `direction`
 * move; the opposite edges stay put even when the size hits its minimum.
 */
export function resizeRect(
	start: Rect,
	direction: string,
	dx: number,
	dy: number,
	canvas: WidgetSize,
	gridSize = 1,
): Rect {
	const axis = (from: number, length: number, delta: number, low: boolean, high: boolean, limit: number) => {
		const end = from + length;
		const min = Math.min(MIN_WIDGET_SIZE, length);
		const snap = (v: number) => Math.round(v / gridSize) * gridSize;
		if (low) {
			const edge = Math.min(Math.max(Math.min(0, from), snap(from + delta)), end - min);
			return [edge, end - edge];
		}
		if (high) {
			const edge = Math.max(Math.min(Math.max(limit, end), snap(end + delta)), from + min);
			return [from, edge - from];
		}
		return [from, length];
	};
	const [x, width] = axis(start.x, start.width, dx, direction.includes("w"), direction.includes("e"), canvas.width);
	const [y, height] = axis(start.y, start.height, dy, direction.includes("n"), direction.includes("s"), canvas.height);
	return { x, y, width, height };
}

export type AlignEdge = "left" | "right" | "top" | "bottom" | "center-horizontal" | "center-vertical";

export function alignWidgets(widgets: Widget[], ids: Iterable<string>, edge: AlignEdge): Widget[] {
	const roots = selectionRoots(widgets, ids);
	if (roots.length < 2) return widgets;
	const box = boundsOf(roots);
	const target = ({ size }: Widget): Partial<WidgetPosition> => {
		switch (edge) {
			case "left": return { x: box.x };
			case "right": return { x: box.x + box.width - size.width };
			case "top": return { y: box.y };
			case "bottom": return { y: box.y + box.height - size.height };
			case "center-horizontal": return { x: box.x + (box.width - size.width) / 2 };
			case "center-vertical": return { y: box.y + (box.height - size.height) / 2 };
		}
	};
	return moveWidgets(widgets, new Map(roots.map((w) => [w.id, target(w)])));
}

/** Equalise the gaps between widgets; the outermost two stay where they are. */
export function distributeWidgets(widgets: Widget[], ids: Iterable<string>, axis: "horizontal" | "vertical"): Widget[] {
	const roots = selectionRoots(widgets, ids);
	if (roots.length < 3) return widgets;
	const [pos, dim] = axis === "horizontal" ? (["x", "width"] as const) : (["y", "height"] as const);
	roots.sort((a, b) => a.position[pos] - b.position[pos]);
	const box = boundsOf(roots);
	const used = roots.reduce((sum, w) => sum + w.size[dim], 0);
	const gap = (box[dim] - used) / (roots.length - 1);
	let cursor = box[pos];
	const targets = new Map<string, Partial<WidgetPosition>>();
	for (const w of roots) {
		targets.set(w.id, { [pos]: cursor });
		cursor += w.size[dim] + gap;
	}
	return moveWidgets(widgets, targets);
}

/** Give all listed widgets the size of the first one. */
export function matchSizes(widgets: Widget[], ids: string[], dimension: "width" | "height" | "both"): Widget[] {
	const reference = widgets.find((w) => w.id === ids[0]);
	if (!reference || ids.length < 2) return widgets;
	const size: Partial<Rect> = {};
	if (dimension !== "height") size.width = reference.size.width;
	if (dimension !== "width") size.height = reference.size.height;
	return widgets.map((w) => (ids.includes(w.id) ? withBounds(w, size) : w));
}

// ── Stacking ────────────────────────────────────────────────────────────────

/** Make zIndex match array order. */
function renumber(widgets: Widget[]): Widget[] {
	return widgets.map((w, i) => (w.zIndex === i + 1 ? w : { ...w, zIndex: i + 1 }));
}

/** Put widgets saved by any version into the shape this module relies on. */
export function normalizeWidgets(widgets: Widget[]): Widget[] {
	const byId = indexById(widgets);
	const originOf = (w: Widget) => (w.layout.type === "place" ? w.layout : w.position);
	return [...widgets]
		.sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0))
		.map((w) => {
			if (w.layout.type !== "place") return w;
			const { x, y, width, height } = w.layout;
			// Older versions stored grouped children relative to their frame but kept
			// the absolute coordinates in `layout`; recover the absolute ones.
			const parent = w.parentId ? byId.get(w.parentId) : undefined;
			const origin = parent && originOf(parent);
			if (origin && x === w.position.x + origin.x && y === w.position.y + origin.y) {
				return withBounds(w, { x, y });
			}
			const inStep = x === w.position.x && y === w.position.y && width === w.size.width && height === w.size.height;
			return inStep ? w : withBounds(w, {});
		});
}

/**
 * Restack a widget together with everything inside it. "back"/"backward" stop
 * above the widget's own container, which would otherwise hide it.
 */
export function restack(widgets: Widget[], id: string, to: "front" | "back" | "forward" | "backward"): Widget[] {
	const moving = withDescendants(widgets, [id]);
	const ids = new Set(moving.map((w) => w.id));
	const rest = widgets.filter((w) => !ids.has(w.id));
	const parentId = widgets.find((w) => w.id === id)?.parentId;
	const floor = rest.findIndex((w) => w.id === parentId) + 1;
	const current = widgets.slice(0, widgets.findIndex((w) => w.id === id)).filter((w) => !ids.has(w.id)).length;
	const index = {
		front: rest.length,
		back: floor,
		forward: Math.min(rest.length, current + 1),
		backward: Math.max(floor, current - 1),
	}[to];
	return renumber([...rest.slice(0, index), ...moving, ...rest.slice(index)]);
}

/**
 * Change which container a widget belongs to. If the widget was stacked below
 * its new container it is raised above it, otherwise the container hides it.
 */
export function setParent(widgets: Widget[], id: string, parentId: string | undefined): Widget[] {
	const linked = widgets.map((w) => (w.id === id ? { ...w, parentId } : w));
	const order = linked.map((w) => w.id);
	if (!parentId || order.indexOf(id) > order.indexOf(parentId)) return linked;
	const moving = withDescendants(linked, [id]);
	const ids = new Set(moving.map((w) => w.id));
	const inside = withDescendants(linked, [parentId]).filter((w) => !ids.has(w.id));
	const rest = linked.filter((w) => !ids.has(w.id));
	const index = rest.indexOf(inside[inside.length - 1]) + 1;
	return renumber([...rest.slice(0, index), ...moving, ...rest.slice(index)]);
}

/** Put `ids` (with their contents) inside `container`, directly above it at the top of the stack. */
export function wrapInContainer(widgets: Widget[], ids: Iterable<string>, container: Widget): Widget[] {
	const roots = new Set(selectionRoots(widgets, ids).map((w) => w.id));
	const inside = withDescendants(widgets, roots).map((w) =>
		roots.has(w.id) ? { ...w, parentId: container.id } : w,
	);
	const moved = new Set(inside.map((w) => w.id));
	return renumber([...widgets.filter((w) => !moved.has(w.id)), container, ...inside]);
}

/** Remove widgets; anything nested in them moves up to the nearest surviving container. */
export function removeWidgets(widgets: Widget[], ids: Iterable<string>): Widget[] {
	const removed = new Set(ids);
	const byId = indexById(widgets);
	return widgets
		.filter((w) => !removed.has(w.id))
		.map((w) => {
			const parent = w.parentId ? byId.get(w.parentId) : undefined;
			if (!parent || !removed.has(parent.id)) return w;
			return { ...w, parentId: findUpwards(byId, parent, (a) => !removed.has(a.id))?.id };
		});
}

// ── Names and event handlers ────────────────────────────────────────────────

/** A valid Python identifier based on `wanted` that is not in `taken` ("ok" → "ok_2"). */
export function uniqueWidgetName(wanted: string, taken: Set<string>): string {
	const base = toPyIdentifier(wanted, "widget");
	if (!taken.has(base)) return base;
	const stem = base.replace(/_\d+$/, "") || "widget";
	let n = 2;
	while (taken.has(`${stem}_${n}`)) n++;
	return `${stem}_${n}`;
}

export const takenNames = (widgets: Widget[]) => new Set(widgets.map((w) => toPyIdentifier(w.name, w.name)));

/** Attributes the generators derive from a widget's name (`self.<name>_var`, …). */
const DERIVED = /^(btn|canvas|color|content|data|entry|frame|handler|image|img|items|label|oval|pane|photo|pil|pixmap|scene|scrollbar|seconds|timer|var)$/;

/**
 * Rename `self.<name>`, `self.<name>_var` etc. and `on_<name>_<event>` in code.
 * `names` maps every widget name in scope (unchanged ones to themselves), so
 * `ok` is not mistaken for a prefix of another widget called `ok_2`.
 */
function renameReferences(code: string, names: Map<string, string>): string {
	const rename = (identifier: string, prefix: string): string => {
		if (!identifier.startsWith(prefix)) return identifier;
		const parts = identifier.slice(prefix.length).split("_");
		for (let end = parts.length; end > 0; end--) {
			const next = names.get(parts.slice(0, end).join("_"));
			if (next === undefined) continue;
			const rest = parts.slice(end).join("_");
			const matches = prefix ? rest !== "" : rest === "" || DERIVED.test(rest);
			if (matches) return `${prefix}${next}${rest && `_${rest}`}`;
		}
		return identifier;
	};
	return code.replace(/\b(self\.)?([A-Za-z_]\w*)/g, (_match, self: string | undefined, identifier: string) => {
		if (identifier.startsWith("on_")) return (self ?? "") + rename(identifier, "on_");
		return self ? self + rename(identifier, "") : identifier;
	});
}

/** Rename a widget and update its handlers. Returns the same object if nothing changes. */
function renameInWidget(widget: Widget, name: string, scope: Map<string, string>): Widget {
	const names = new Map(scope).set(widget.name, name);
	const update = (code: string) => {
		// Names from old projects may not be identifiers ("my button").
		if (name !== widget.name && !isValidPyIdentifier(widget.name)) {
			code = code.replaceAll(`on_${widget.name}_`, `on_${name}_`);
		}
		return renameReferences(code, names);
	};
	let changed = name !== widget.name;
	const result: Widget = { ...widget, name };
	if (widget.events) {
		const events = Object.entries(widget.events).map(([key, code]) => {
			const entry = [update(key), update(code)];
			if (entry[0] !== key || entry[1] !== code) changed = true;
			return entry;
		});
		result.events = Object.fromEntries(events);
	}
	const command = (widget.props as Record<string, unknown>).command;
	if (typeof command === "string" && update(command) !== command) {
		changed = true;
		result.props = { ...widget.props, command: update(command) };
	}
	return changed ? result : widget;
}

export function renameWidget(widgets: Widget[], id: string, wanted: string): Widget[] {
	const widget = widgets.find((w) => w.id === id);
	if (!widget) return widgets;
	const name = uniqueWidgetName(wanted, takenNames(widgets.filter((w) => w.id !== id)));
	if (name === widget.name) return widgets;
	const names = new Map(widgets.map((w) => [w.name, w.name])).set(widget.name, name);
	return widgets.map((w) => renameInWidget(w, w.id === id ? name : w.name, names));
}

/** Add widgets on top of the stack, renaming any whose name is already in use. */
export function insertWidgets(widgets: Widget[], added: Widget[]): { widgets: Widget[]; added: Widget[] } {
	const taken = takenNames(widgets);
	// Existing names first: references to widgets outside the added set stay as they are.
	const names = new Map(widgets.map((w) => [w.name, w.name]));
	const newNames = added.map((w) => {
		const name = uniqueWidgetName(w.name, taken);
		taken.add(name);
		names.set(w.name, name);
		return name;
	});
	const base = renumber(widgets);
	const inserted = added.map((w, i) => ({
		...renameInWidget(w, newNames[i], names),
		zIndex: base.length + i + 1,
	}));
	return { widgets: [...base, ...inserted], added: inserted };
}

/** Deep-copy props so two widgets never share an `items`/`columns` array. */
export function cloneProps<T extends object>(props: T): T {
	return structuredClone(props);
}
