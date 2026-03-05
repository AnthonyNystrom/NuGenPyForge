import { v4 as uuidv4 } from "uuid";
import { useWidgetStore } from "./stores/widgetStore";
import { useHistoryStore } from "./stores/historyStore";
import { useProjectStore } from "./stores/projectStore";
import { getWidgetDefinitions } from "./types/definitions";
import { Widget } from "./types";

/**
 * Widget manipulation and transformation actions
 */

/**
 * Convert selected widget to Frame (wrap in container)
 * Creates a Frame parent and moves the widget inside it
 */
export function convertToFrame(widgetId: string): void {
	const { widgets, updateWidget } = useWidgetStore.getState();
	const { push } = useHistoryStore.getState();

	const widget = widgets.find((w) => w.id === widgetId);
	if (!widget) return;

	// Save history
	push(widgets);

	// Create frame parent
	const frameId = uuidv4();
	const frame: Widget = {
		id: frameId,
		type: "frame",
		name: `frame_${widget.name}`,
		position: {
			x: widget.position.x - 10,
			y: widget.position.y - 10,
		},
		size: {
			width: (widget.size?.width || 100) + 20,
			height: (widget.size?.height || 30) + 20,
		},
		layout: {
			type: "place",
			x: widget.position.x - 10,
			y: widget.position.y - 10,
			width: (widget.size?.width || 100) + 20,
			height: (widget.size?.height || 30) + 20,
		},
		props: {
			relief: "raised",
			borderWidth: 2,
		},
		zIndex: widget.zIndex || 1,
		parentId: widget.parentId,
	};

	// Update widget to be child of frame
	const updatedWidget: Widget = {
		...widget,
		parentId: frameId,
		position: { x: 10, y: 10 }, // Relative to frame
		layout: widget.layout.type === 'place' ? {
			...widget.layout,
			x: 10,
			y: 10,
		} : widget.layout,
		zIndex: (widget.zIndex || 1) + 1,
	};

	// Add frame and update widget
	useWidgetStore.getState().widgets.push(frame);
	const index = widgets.findIndex((w) => w.id === widgetId);
	if (index !== -1) {
		useWidgetStore.getState().widgets[index] = updatedWidget;
	}

	// Trigger re-render
	useWidgetStore.setState({ widgets: [...useWidgetStore.getState().widgets] });
}

/**
 * Apply grid layout to selected widgets
 * Arranges widgets in a grid pattern with equal spacing
 */
export function applyGridLayout(
	widgetIds: string[],
	columns: number,
	cellWidth: number = 120,
	cellHeight: number = 40,
	spacing: number = 10
): void {
	const { widgets } = useWidgetStore.getState();
	const { push } = useHistoryStore.getState();

	if (widgetIds.length === 0) return;

	// Save history
	push(widgets);

	// Get widgets
	const selectedWidgets = widgets.filter((w) => widgetIds.includes(w.id));

	// Find common parent
	const parentIds = selectedWidgets.map((w) => w.parentId || "root");
	const commonParent = parentIds.every((p) => p === parentIds[0]) ? parentIds[0] : null;

	// Calculate starting position (top-left of selection)
	const minX = Math.min(...selectedWidgets.map((w) => w.position.x));
	const minY = Math.min(...selectedWidgets.map((w) => w.position.y));

	// Arrange in grid
	selectedWidgets.forEach((widget, index) => {
		const row = Math.floor(index / columns);
		const col = index % columns;

		const newX = minX + col * (cellWidth + spacing);
		const newY = minY + row * (cellHeight + spacing);

		// Update widget position
		useWidgetStore.getState().updateWidget(widget.id, {
			position: { x: newX, y: newY },
			size: { width: cellWidth, height: cellHeight },
			layout: widget.layout.type === 'place' ? {
				...widget.layout,
				x: newX,
				y: newY,
				width: cellWidth,
				height: cellHeight,
			} : widget.layout,
		});
	});
}

/**
 * Duplicate widget with offset
 * Creates a copy of the widget at an offset position
 */
export function duplicateWithOffset(
	widgetId: string,
	offsetX: number = 20,
	offsetY: number = 20
): string {
	const { widgets } = useWidgetStore.getState();
	const { push } = useHistoryStore.getState();

	const widget = widgets.find((w) => w.id === widgetId);
	if (!widget) return "";

	// Save history
	push(widgets);

	// Create duplicate with new ID and offset position
	const newId = uuidv4();
	const duplicate: Widget = {
		...widget,
		id: newId,
		name: `${widget.name}_copy`,
		position: {
			x: widget.position.x + offsetX,
			y: widget.position.y + offsetY,
		},
		layout: widget.layout.type === 'place' ? {
			...widget.layout,
			x: widget.layout.x + offsetX,
			y: widget.layout.y + offsetY,
		} : widget.layout,
	};

	// Add to store
	useWidgetStore.getState().widgets.push(duplicate);
	useWidgetStore.setState({ widgets: [...useWidgetStore.getState().widgets] });

	return newId;
}

/**
 * Reset widget properties to defaults
 * Restores widget to its default property values
 */
export function resetToDefaults(widgetId: string): void {
	const { widgets, updateWidget } = useWidgetStore.getState();
	const { push } = useHistoryStore.getState();

	// Get framework-specific widget definitions
	const framework = useProjectStore.getState().currentProject?.framework || "tkinter";
	const widgetDefinitions = getWidgetDefinitions(framework);

	const widget = widgets.find((w) => w.id === widgetId);
	if (!widget) return;

	// Get default props for widget type
	const definition = widgetDefinitions[widget.type];
	if (!definition) return;

	// Save history
	push(widgets);

	// Reset to defaults (keep position and size)
	updateWidget(widgetId, {
		props: { ...definition.defaultProps },
	});
}

/**
 * Batch update properties for multiple widgets
 * Updates the same property for multiple widgets at once
 */
export function batchUpdateProps(
	widgetIds: string[],
	props: Record<string, any>
): void {
	const { widgets } = useWidgetStore.getState();
	const { push } = useHistoryStore.getState();

	if (widgetIds.length === 0) return;

	// Save history
	push(widgets);

	// Update each widget
	widgetIds.forEach((widgetId) => {
		const widget = widgets.find((w) => w.id === widgetId);
		if (widget) {
			useWidgetStore.getState().updateWidget(widgetId, {
				props: { ...widget.props, ...props },
			});
		}
	});
}

/**
 * Distribute spacing between widgets (horizontal or vertical)
 * Evenly spaces widgets between the first and last widget
 */
export function distributeSpacing(
	widgetIds: string[],
	direction: "horizontal" | "vertical"
): void {
	const { widgets } = useWidgetStore.getState();
	const { push } = useHistoryStore.getState();

	if (widgetIds.length < 3) return; // Need at least 3 widgets

	// Save history
	push(widgets);

	// Get selected widgets
	const selectedWidgets = widgets.filter((w) => widgetIds.includes(w.id));

	// Sort by position
	selectedWidgets.sort((a, b) => {
		if (direction === "horizontal") {
			return a.position.x - b.position.x;
		} else {
			return a.position.y - b.position.y;
		}
	});

	// Calculate total space and spacing
	const first = selectedWidgets[0];
	const last = selectedWidgets[selectedWidgets.length - 1];

	if (direction === "horizontal") {
		const totalSpace = last.position.x - first.position.x;
		const spacing = totalSpace / (selectedWidgets.length - 1);

		selectedWidgets.forEach((widget, index) => {
			if (index === 0 || index === selectedWidgets.length - 1) return;

			const newX = first.position.x + spacing * index;
			useWidgetStore.getState().updateWidget(widget.id, {
				position: { x: newX, y: widget.position.y },
				layout: widget.layout.type === 'place' ? {
					...widget.layout,
					x: newX,
				} : widget.layout,
			});
		});
	} else {
		const totalSpace = last.position.y - first.position.y;
		const spacing = totalSpace / (selectedWidgets.length - 1);

		selectedWidgets.forEach((widget, index) => {
			if (index === 0 || index === selectedWidgets.length - 1) return;

			const newY = first.position.y + spacing * index;
			useWidgetStore.getState().updateWidget(widget.id, {
				position: { x: widget.position.x, y: newY },
				layout: widget.layout.type === 'place' ? {
					...widget.layout,
					y: newY,
				} : widget.layout,
			});
		});
	}
}

/**
 * Align widgets to a common edge
 */
export function alignWidgets(
	widgetIds: string[],
	alignment: "left" | "right" | "top" | "bottom" | "center-horizontal" | "center-vertical"
): void {
	const { widgets } = useWidgetStore.getState();
	const { push } = useHistoryStore.getState();

	if (widgetIds.length < 2) return;

	// Save history
	push(widgets);

	const selectedWidgets = widgets.filter((w) => widgetIds.includes(w.id));

	switch (alignment) {
		case "left": {
			const minX = Math.min(...selectedWidgets.map((w) => w.position.x));
			selectedWidgets.forEach((widget) => {
				useWidgetStore.getState().updateWidget(widget.id, {
					position: { x: minX, y: widget.position.y },
					layout: widget.layout.type === 'place' ? { ...widget.layout, x: minX } : widget.layout,
				});
			});
			break;
		}
		case "right": {
			const maxX = Math.max(
				...selectedWidgets.map((w) => w.position.x + (w.size?.width || 100))
			);
			selectedWidgets.forEach((widget) => {
				const newX = maxX - (widget.size?.width || 100);
				useWidgetStore.getState().updateWidget(widget.id, {
					position: { x: newX, y: widget.position.y },
					layout: widget.layout.type === 'place' ? { ...widget.layout, x: newX } : widget.layout,
				});
			});
			break;
		}
		case "top": {
			const minY = Math.min(...selectedWidgets.map((w) => w.position.y));
			selectedWidgets.forEach((widget) => {
				useWidgetStore.getState().updateWidget(widget.id, {
					position: { x: widget.position.x, y: minY },
					layout: widget.layout.type === 'place' ? { ...widget.layout, y: minY } : widget.layout,
				});
			});
			break;
		}
		case "bottom": {
			const maxY = Math.max(
				...selectedWidgets.map((w) => w.position.y + (w.size?.height || 30))
			);
			selectedWidgets.forEach((widget) => {
				const newY = maxY - (widget.size?.height || 30);
				useWidgetStore.getState().updateWidget(widget.id, {
					position: { x: widget.position.x, y: newY },
					layout: widget.layout.type === 'place' ? { ...widget.layout, y: newY } : widget.layout,
				});
			});
			break;
		}
		case "center-horizontal": {
			const centerY =
				selectedWidgets.reduce((sum, w) => sum + w.position.y, 0) / selectedWidgets.length;
			selectedWidgets.forEach((widget) => {
				useWidgetStore.getState().updateWidget(widget.id, {
					position: { x: widget.position.x, y: centerY },
					layout: widget.layout.type === 'place' ? { ...widget.layout, y: centerY } : widget.layout,
				});
			});
			break;
		}
		case "center-vertical": {
			const centerX =
				selectedWidgets.reduce((sum, w) => sum + w.position.x, 0) / selectedWidgets.length;
			selectedWidgets.forEach((widget) => {
				useWidgetStore.getState().updateWidget(widget.id, {
					position: { x: centerX, y: widget.position.y },
					layout: widget.layout.type === 'place' ? { ...widget.layout, x: centerX } : widget.layout,
				});
			});
			break;
		}
	}
}

/**
 * Make all selected widgets the same size
 */
export function makeSameSize(
	widgetIds: string[],
	dimension: "width" | "height" | "both"
): void {
	const { widgets } = useWidgetStore.getState();
	const { push } = useHistoryStore.getState();

	if (widgetIds.length < 2) return;

	// Save history
	push(widgets);

	const selectedWidgets = widgets.filter((w) => widgetIds.includes(w.id));

	// Use first widget's size as reference
	const reference = selectedWidgets[0];
	const targetWidth = reference.size?.width || 100;
	const targetHeight = reference.size?.height || 30;

	selectedWidgets.slice(1).forEach((widget) => {
		const updates: any = { size: { ...widget.size } };

		if (dimension === "width" || dimension === "both") {
			updates.size.width = targetWidth;
			updates.layout = { ...widget.layout, width: targetWidth };
		}

		if (dimension === "height" || dimension === "both") {
			updates.size.height = targetHeight;
			updates.layout = { ...widget.layout, height: targetHeight };
		}

		useWidgetStore.getState().updateWidget(widget.id, updates);
	});
}

/**
 * Change z-index (bring to front / send to back)
 */
export function changeZIndex(widgetId: string, action: "front" | "back" | "forward" | "backward"): void {
	const { widgets } = useWidgetStore.getState();
	const { push } = useHistoryStore.getState();

	const widget = widgets.find((w) => w.id === widgetId);
	if (!widget) return;

	// Save history
	push(widgets);

	const allZIndices = widgets.map((w) => w.zIndex || 1);
	const maxZ = Math.max(...allZIndices);
	const minZ = Math.min(...allZIndices);
	const currentZ = widget.zIndex || 1;

	let newZ = currentZ;

	switch (action) {
		case "front":
			newZ = maxZ + 1;
			break;
		case "back":
			newZ = minZ - 1;
			break;
		case "forward":
			newZ = currentZ + 1;
			break;
		case "backward":
			newZ = Math.max(1, currentZ - 1);
			break;
	}

	useWidgetStore.getState().updateWidget(widgetId, { zIndex: newZ });
}
