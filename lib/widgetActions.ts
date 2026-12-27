/**
 * Widget commands used by menus and the command palette.
 * Each one is a single undo step.
 */
import { useWidgetStore } from "./stores/widgetStore";
import { useHistoryStore } from "./stores/historyStore";
import { useProjectStore } from "./stores/projectStore";
import { getWidgetDefinitions } from "./types/definitions";
import {
	AlignEdge,
	alignWidgets as align,
	boundsOf,
	cloneProps,
	distributeWidgets,
	matchSizes,
	moveWidgets,
	restack,
	selectionRoots,
	withBounds,
} from "./widgetModel";
import { Widget, WidgetProps } from "./types";

/** Record the current state so the edit that follows can be undone. */
export function recordHistory(coalesceKey?: string): void {
	useHistoryStore.getState().push(useWidgetStore.getState().widgets, coalesceKey);
}

function edit(change: (widgets: Widget[]) => Widget[]): void {
	const { widgets } = useWidgetStore.getState();
	const next = change(widgets);
	if (next === widgets) return;
	recordHistory();
	useWidgetStore.setState({ widgets: next });
}

/** Restore a history entry, keeping the selection where the widgets still exist. */
export function undoEdit(): void {
	const { widgets, setWidgets } = useWidgetStore.getState();
	const previous = useHistoryStore.getState().undo(widgets);
	if (previous) setWidgets(previous);
}

export function redoEdit(): void {
	const { widgets, setWidgets } = useWidgetStore.getState();
	const next = useHistoryStore.getState().redo(widgets);
	if (next) setWidgets(next);
}

/** Wrap a widget in a new frame around it. */
export function convertToFrame(widgetId: string): void {
	if (!useWidgetStore.getState().widgets.some((w) => w.id === widgetId)) return;
	recordHistory();
	useWidgetStore.getState().selectMultiple([widgetId]);
	useWidgetStore.getState().groupWidgets();
}

/** Arrange widgets in equal cells, starting at the selection's top-left corner. */
export function applyGridLayout(
	widgetIds: string[],
	columns: number,
	cellWidth: number = 120,
	cellHeight: number = 40,
	spacing: number = 10,
): void {
	edit((widgets) => {
		const roots = selectionRoots(widgets, widgetIds);
		if (roots.length === 0) return widgets;
		const { x, y } = boundsOf(roots);
		const targets = new Map(
			roots.map((w, i) => [
				w.id,
				{
					x: x + (i % columns) * (cellWidth + spacing),
					y: y + Math.floor(i / columns) * (cellHeight + spacing),
				},
			]),
		);
		return moveWidgets(widgets, targets).map((w) =>
			targets.has(w.id) ? withBounds(w, { width: cellWidth, height: cellHeight }) : w,
		);
	});
}

/** Copy a widget, with everything inside it, next to the original. */
export function duplicateWithOffset(widgetId: string, offsetX: number = 20, offsetY: number = 20): string {
	recordHistory();
	return useWidgetStore.getState().duplicateWidget(widgetId, { x: offsetX, y: offsetY })?.id ?? "";
}

/** Restore a widget's default properties, keeping its position and size. */
export function resetToDefaults(widgetId: string): void {
	const framework = useProjectStore.getState().currentProject?.framework || "tkinter";
	const definitions = getWidgetDefinitions(framework);
	edit((widgets) =>
		widgets.map((w) =>
			w.id === widgetId && definitions[w.type]
				? { ...w, props: cloneProps(definitions[w.type].defaultProps) }
				: w,
		),
	);
}

/** Set the same properties on several widgets. */
export function batchUpdateProps(widgetIds: string[], props: Partial<WidgetProps>): void {
	if (widgetIds.length === 0) return;
	edit((widgets) =>
		widgets.map((w) => (widgetIds.includes(w.id) ? { ...w, props: { ...w.props, ...cloneProps(props) } } : w)),
	);
}

export function distributeSpacing(widgetIds: string[], direction: "horizontal" | "vertical"): void {
	edit((widgets) => distributeWidgets(widgets, widgetIds, direction));
}

export function alignWidgets(widgetIds: string[], alignment: AlignEdge): void {
	edit((widgets) => align(widgets, widgetIds, alignment));
}

export function makeSameSize(widgetIds: string[], dimension: "width" | "height" | "both"): void {
	edit((widgets) => matchSizes(widgets, widgetIds, dimension));
}

export function changeZIndex(widgetId: string, action: "front" | "back" | "forward" | "backward"): void {
	edit((widgets) => (widgets.some((w) => w.id === widgetId) ? restack(widgets, widgetId, action) : widgets));
}
