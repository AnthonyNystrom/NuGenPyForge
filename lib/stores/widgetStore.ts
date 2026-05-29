// Widget state management with Zustand
import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";
import {
	Widget,
	WidgetType,
	WidgetProps,
	LayoutType,
	WidgetLayout,
} from "@/lib/types";
import { getWidgetDefinitions } from "@/lib/types/definitions";
import { migrateWidgetLayouts } from "@/lib/migration/layoutMigration";
import { useProjectStore } from "./projectStore";

const CONTAINER_TYPES = new Set([
	"frame",
	"labelframe",
	"notebook",
	"scrollframe",
	"panedwindow",
]);
function isContainerType(type: string): boolean {
	return CONTAINER_TYPES.has(type);
}

interface WidgetState {
	widgets: Widget[];
	selectedIds: string[];
	hoveredId: string | null;

	// Actions
	addWidget: (
		type: WidgetType,
		x: number,
		y: number,
		initialProps?: Record<string, unknown>,
	) => Widget;
	updateWidget: (
		id: string,
		updates: Partial<Omit<Widget, "id" | "type">>,
	) => void;
	updateWidgetProps: (id: string, props: Partial<WidgetProps>) => void;
	deleteWidget: (id: string) => void;
	deleteSelectedWidgets: () => void;
	selectWidget: (id: string, multi?: boolean) => void;
	selectMultiple: (ids: string[]) => void;
	deselectAll: () => void;
	setHoveredId: (id: string | null) => void;
	moveWidget: (id: string, x: number, y: number) => void;
	resizeWidget: (id: string, width: number, height: number) => void;
	bringToFront: (id: string) => void;
	sendToBack: (id: string) => void;
	duplicateWidget: (id: string) => Widget | null;
	clearAll: () => void;
	loadWidgets: (widgets: Widget[]) => void;
	setWidgets: (widgets: Widget[]) => void;
	getSelectedWidget: () => Widget | null;
	updateWidgetParent: (id: string) => void;
	setWidgetParent: (id: string, parentId: string | undefined) => void;
	toggleVisibility: (id: string) => void;
	groupWidgets: () => void;
	setWidgetLayoutType: (id: string, layoutType: LayoutType) => void;

	// Alignment operations
	alignLeft: () => void;
	alignRight: () => void;
	alignTop: () => void;
	alignBottom: () => void;
	alignCenterHorizontal: () => void;
	alignCenterVertical: () => void;
	distributeHorizontal: () => void;
	distributeVertical: () => void;
	matchWidth: () => void;
	matchHeight: () => void;
	matchSize: () => void;
}

export const useWidgetStore = create<WidgetState>((set, get) => ({
	widgets: [],
	selectedIds: [],
	hoveredId: null,

	toggleVisibility: (id: string) => {
		set((state) => ({
			widgets: state.widgets.map((w) =>
				w.id === id
					? { ...w, props: { ...w.props, visible: !(w.props.visible ?? true) } }
					: w,
			),
		}));
	},

	addWidget: (
		type: WidgetType,
		x: number,
		y: number,
		initialProps?: Record<string, unknown>,
	) => {
		// Get framework-specific widget definitions
		const framework = useProjectStore.getState().currentProject?.framework || "tkinter";
		const widgetDefinitions = getWidgetDefinitions(framework);
		const definition = widgetDefinitions[type];
		const widgets = get().widgets;
		const maxZIndex =
			widgets.length > 0 ? Math.max(...widgets.map((w) => w.zIndex)) : 0;

		// Generate unique name (scan existing names to avoid collisions)
		const existingNames = new Set(widgets.map((w) => w.name));
		let counter = widgets.filter((w) => w.type === type).length + 1;
		let name = `${type}_${counter}`;
		while (existingNames.has(name)) {
			counter++;
			name = `${type}_${counter}`;
		}

		const size = definition
			? { ...definition.defaultSize }
			: { width: 100, height: 50 };

		const newWidget: Widget = {
			id: uuidv4(),
			type,
			name,
			position: { x, y },
			size,
			layout: {
				type: "place",
				x,
				y,
				width: size.width,
				height: size.height,
			},
			props: initialProps
				? { ...(definition?.defaultProps || {}), ...initialProps }
				: { ...(definition?.defaultProps || {}) },
			zIndex: maxZIndex + 1,
		};

		set((state) => ({
			widgets: [...state.widgets, newWidget],
			selectedIds: [newWidget.id],
		}));

		return newWidget;
	},

	updateWidget: (id: string, updates: Partial<Omit<Widget, "id" | "type">>) => {
		set((state) => ({
			widgets: state.widgets.map((widget) => {
				if (widget.id !== id) return widget;

				const updated = { ...widget, ...updates };

				// Sync layout with position/size if in place mode
				if (updated.layout.type === "place") {
					updated.layout = {
						type: "place",
						x: updated.position.x,
						y: updated.position.y,
						width: updated.size.width,
						height: updated.size.height,
					};
				}

				return updated;
			}),
		}));
	},

	updateWidgetProps: (id: string, props: Partial<WidgetProps>) => {
		set((state) => ({
			widgets: state.widgets.map((widget) =>
				widget.id === id
					? { ...widget, props: { ...widget.props, ...props } }
					: widget,
			),
		}));
	},

	deleteWidget: (id: string) => {
		set((state) => ({
			// Remove widget and clear parentId of any orphaned children
			widgets: state.widgets
				.filter((widget) => widget.id !== id)
				.map((widget) =>
					widget.parentId === id ? { ...widget, parentId: undefined } : widget,
				),
			selectedIds: state.selectedIds.filter((selectedId) => selectedId !== id),
		}));
	},

	deleteSelectedWidgets: () => {
		set((state) => {
			const deletedIds = state.selectedIds;
			return {
				widgets: state.widgets
					.filter((widget) => !deletedIds.includes(widget.id))
					.map((widget) =>
						widget.parentId && deletedIds.includes(widget.parentId)
							? { ...widget, parentId: undefined }
							: widget,
					),
				selectedIds: [],
			};
		});
	},

	selectWidget: (id: string, multi = false) => {
		set((state) => {
			if (multi) {
				const isSelected = state.selectedIds.includes(id);
				return {
					selectedIds: isSelected
						? state.selectedIds.filter((selectedId) => selectedId !== id)
						: [...state.selectedIds, id],
				};
			}
			return { selectedIds: [id] };
		});
	},

	selectMultiple: (ids: string[]) => {
		set({ selectedIds: ids });
	},

	deselectAll: () => {
		set({ selectedIds: [] });
	},

	setHoveredId: (id: string | null) => {
		set({ hoveredId: id });
	},

	moveWidget: (id: string, x: number, y: number) => {
		set((state) => {
			const widget = state.widgets.find((w) => w.id === id);
			if (!widget) return state;

			// Calculate the delta movement
			const deltaX = x - widget.position.x;
			const deltaY = y - widget.position.y;

			// Find all child widgets (widgets with parentId === id)
			const childIds = state.widgets
				.filter((w) => w.parentId === id)
				.map((w) => w.id);

			return {
				widgets: state.widgets.map((w) => {
					if (w.id === id) {
						// Move the parent widget and sync layout if place mode
						const updated = { ...w, position: { x, y } };
						if (updated.layout.type === "place") {
							updated.layout = {
								...updated.layout,
								x,
								y,
							};
						}
						return updated;
					}
					if (childIds.includes(w.id)) {
						// Move children by the same delta
						const newX = w.position.x + deltaX;
						const newY = w.position.y + deltaY;
						const updated = {
							...w,
							position: { x: newX, y: newY },
						};
						// Sync layout for children in place mode
						if (updated.layout.type === "place") {
							updated.layout = {
								...updated.layout,
								x: newX,
								y: newY,
							};
						}
						return updated;
					}
					return w;
				}),
			};
		});
	},

	resizeWidget: (id: string, width: number, height: number) => {
		set((state) => ({
			widgets: state.widgets.map((widget) => {
				if (widget.id !== id) return widget;

				const updated = { ...widget, size: { width, height } };

				// Sync layout if in place mode
				if (updated.layout.type === "place") {
					updated.layout = {
						...updated.layout,
						width,
						height,
					};
				}

				return updated;
			}),
		}));
	},

	bringToFront: (id: string) => {
		set((state) => {
			const maxZIndex = state.widgets.length > 0
				? Math.max(...state.widgets.map((w) => w.zIndex))
				: 0;
			return {
				widgets: state.widgets.map((widget) =>
					widget.id === id ? { ...widget, zIndex: maxZIndex + 1 } : widget,
				),
			};
		});
	},

	sendToBack: (id: string) => {
		set((state) => {
			const minZIndex = state.widgets.length > 0
				? Math.min(...state.widgets.map((w) => w.zIndex))
				: 0;
			return {
				widgets: state.widgets.map((widget) =>
					widget.id === id ? { ...widget, zIndex: minZIndex - 1 } : widget,
				),
			};
		});
	},

	duplicateWidget: (id: string) => {
		const state = get();
		const widget = state.widgets.find((w) => w.id === id);
		if (!widget) return null;

		const widgets = state.widgets;
		const maxZIndex = Math.max(...widgets.map((w) => w.zIndex));

		// Recursive function to clone a widget and its children
		const cloneWidget = (
			original: Widget,
			parentId: string | undefined,
			offset = { x: 20, y: 20 },
			accumulatedClones: Widget[] = [],
		): Widget[] => {
			// Find next available name (scan existing + already-cloned names)
			const allWidgets = [...state.widgets, ...accumulatedClones];
			const existingNames = new Set(allWidgets.map((w) => w.name));
			let counter = allWidgets.filter((w) => w.type === original.type).length + 1;
			let candidateName = `${original.type}_${counter}`;
			while (existingNames.has(candidateName)) {
				counter++;
				candidateName = `${original.type}_${counter}`;
			}
			const newId = uuidv4();

			const cloned: Widget = {
				...original,
				id: newId,
				name: candidateName,
				parentId: parentId,
				position: parentId
					? original.position
					: {
							// Only offset root clone
							x: original.position.x + offset.x,
							y: original.position.y + offset.y,
						},
				zIndex: maxZIndex + 1, // Stack on top
			};

			// Find direct children
			const children = state.widgets.filter((w) => w.parentId === original.id);
			let childAccumulated = [...accumulatedClones, cloned];
			const clonedChildren: Widget[] = [];
			for (const child of children) {
				const result = cloneWidget(child, newId, { x: 0, y: 0 }, childAccumulated);
				clonedChildren.push(...result);
				childAccumulated = [...childAccumulated, ...result];
			}

			return [cloned, ...clonedChildren];
		};

		const newWidgets = cloneWidget(widget, widget.parentId);

		set((state) => ({
			widgets: [...state.widgets, ...newWidgets],
			selectedIds: [newWidgets[0].id], // Select the root clone
		}));

		return newWidgets[0];
	},

	clearAll: () => {
		set({ widgets: [], selectedIds: [] });
	},

	loadWidgets: (widgets: Widget[]) => {
		// Migrate widgets to add layout field if missing
		const migratedWidgets = migrateWidgetLayouts(widgets);
		set({ widgets: migratedWidgets, selectedIds: [] });
	},

	setWidgets: (widgets: Widget[]) => {
		// Migrate widgets to add layout field if missing
		const migratedWidgets = migrateWidgetLayouts(widgets);
		set({ widgets: migratedWidgets });
	},

	getSelectedWidget: () => {
		const { widgets, selectedIds } = get();
		if (selectedIds.length !== 1) return null;
		return widgets.find((w) => w.id === selectedIds[0]) || null;
	},

	updateWidgetParent: (id: string) => {
		set((state) => {
			const widget = state.widgets.find((w) => w.id === id);
			if (!widget) return state;

			// Don't parent containers to other containers (for now)
			if (isContainerType(widget.type)) return state;

			// Find all container widgets that could be parents
			const frames = state.widgets.filter(
				(w) => isContainerType(w.type) && w.id !== id,
			);

			// Check if widget is inside any frame
			let newParentId: string | undefined = undefined;
			for (const frame of frames) {
				const isInside =
					widget.position.x >= frame.position.x &&
					widget.position.y >= frame.position.y &&
					widget.position.x + widget.size.width <=
						frame.position.x + frame.size.width &&
					widget.position.y + widget.size.height <=
						frame.position.y + frame.size.height;

				if (isInside) {
					// Pick the smallest (most nested) frame
					if (
						!newParentId ||
						frame.size.width * frame.size.height <
							(state.widgets.find((w) => w.id === newParentId)?.size.width ||
								Infinity) *
								(state.widgets.find((w) => w.id === newParentId)?.size.height ||
									Infinity)
					) {
						newParentId = frame.id;
					}
				}
			}

			// Only update if parentId changed
			if (widget.parentId === newParentId) return state;

			return {
				widgets: state.widgets.map((w) =>
					w.id === id ? { ...w, parentId: newParentId } : w,
				),
			};
		});
	},

	setWidgetParent: (id: string, parentId: string | undefined) => {
		set((state) => {
			if (id === parentId) return state; // Can't be own parent

			// Verify parent exists and is valid (if parentId provided)
			if (parentId) {
				const parent = state.widgets.find((w) => w.id === parentId);
				if (!parent) return state;
				if (!isContainerType(parent.type)) return state; // Only containers can be parents

				// Check for circular dependency
				let current = parent;
				while (current.parentId) {
					if (current.parentId === id) return state; // Circular
					const next = state.widgets.find((w) => w.id === current.parentId);
					if (!next) break;
					current = next;
				}
			}

			return {
				widgets: state.widgets.map((w) =>
					w.id === id ? { ...w, parentId } : w,
				),
			};
		});
	},

	groupWidgets: () => {
		const state = get();
		const selectedIds = state.selectedIds;
		if (selectedIds.length === 0) return;

		// Get framework-specific widget definitions
		const framework = useProjectStore.getState().currentProject?.framework || "tkinter";
		const widgetDefinitions = getWidgetDefinitions(framework);

		const widgets = state.widgets;
		const selectedWidgets = widgets.filter((w) => selectedIds.includes(w.id));

		if (selectedWidgets.length === 0) return;

		// Calculate bounds of selected widgets
		const minX = Math.min(...selectedWidgets.map((w) => w.position.x));
		const minY = Math.min(...selectedWidgets.map((w) => w.position.y));
		const maxX = Math.max(
			...selectedWidgets.map((w) => w.position.x + w.size.width),
		);
		const maxY = Math.max(
			...selectedWidgets.map((w) => w.position.y + w.size.height),
		);

		const width = maxX - minX + 20; // Add padding
		const height = maxY - minY + 20;

		const maxZIndex =
			widgets.length > 0 ? Math.max(...widgets.map((w) => w.zIndex)) : 0;
		const frameCount = widgets.filter((w) => w.type === "frame").length;

		// Inherit the first selected widget's parent — but NOT if any selected
		// widget is an ancestor of that parent. Such a widget gets reparented into
		// this frame, so nesting the frame under `inheritedParent` would create a
		// cycle (frame → inheritedParent → … → selectedAncestor → frame). Walk the
		// ancestor chain; if any link is in the selection, nest the frame at root.
		const inheritedParent = selectedWidgets[0].parentId;
		let safeParentId = inheritedParent;
		if (inheritedParent) {
			let cursor: Widget | undefined = widgets.find(
				(w) => w.id === inheritedParent,
			);
			while (cursor) {
				if (selectedIds.includes(cursor.id)) {
					safeParentId = undefined;
					break;
				}
				cursor = cursor.parentId
					? widgets.find((w) => w.id === cursor!.parentId)
					: undefined;
			}
		}

		// Create Frame
		const newFrameId = uuidv4();
		const frameX = minX - 10;
		const frameY = minY - 10;
		const newFrame: Widget = {
			id: newFrameId,
			type: "frame",
			name: `Group_${frameCount + 1}`,
			position: { x: frameX, y: frameY },
			size: { width, height },
			layout: {
				type: "place",
				x: frameX,
				y: frameY,
				width,
				height,
			},
			props: { ...widgetDefinitions.frame.defaultProps },
			zIndex: maxZIndex + 1,
			parentId: safeParentId,
		};

		set((state) => {
			// Update selected widgets to be children of new frame
			// And position them relative to the new frame
			const updatedWidgets = state.widgets.map((w) => {
				if (selectedIds.includes(w.id)) {
					return {
						...w,
						parentId: newFrameId,
						position: {
							x: w.position.x - newFrame.position.x,
							y: w.position.y - newFrame.position.y,
						},
						zIndex: maxZIndex + 2, // Ensure on top of frame
					};
				}
				return w;
			});

			return {
				widgets: [...updatedWidgets, newFrame],
				selectedIds: [newFrameId],
				hoveredId: null,
			};
		});
	},

	setWidgetLayoutType: (id: string, layoutType: LayoutType) => {
		set((state) => ({
			widgets: state.widgets.map((w) => {
				if (w.id !== id) return w;

				// Initialize default layout for new type
				let newLayout: WidgetLayout;
				if (layoutType === "place") {
					newLayout = {
						type: "place",
						x: w.position.x,
						y: w.position.y,
						width: w.size.width,
						height: w.size.height,
					};
				} else if (layoutType === "grid") {
					newLayout = {
						type: "grid",
						row: 0,
						column: 0,
						sticky: "nsew",
						padx: 5,
						pady: 5,
					};
				} else {
					newLayout = {
						type: "pack",
						side: "top",
						fill: "both",
						expand: true,
						padx: 5,
						pady: 5,
					};
				}

				return { ...w, layout: newLayout };
			}),
		}));
	},

	// Alignment operations
	alignLeft: () => {
		const state = get();
		if (state.selectedIds.length < 2) return;

		const selectedWidgets = state.widgets.filter((w) =>
			state.selectedIds.includes(w.id),
		);
		const minX = Math.min(...selectedWidgets.map((w) => w.position.x));

		set((state) => ({
			widgets: state.widgets.map((w) => {
				if (!state.selectedIds.includes(w.id)) return w;
				const updated = { ...w, position: { ...w.position, x: minX } };
				if (updated.layout.type === "place") {
					updated.layout = { ...updated.layout, x: minX };
				}
				return updated;
			}),
		}));
	},

	alignRight: () => {
		const state = get();
		if (state.selectedIds.length < 2) return;

		const selectedWidgets = state.widgets.filter((w) =>
			state.selectedIds.includes(w.id),
		);
		const maxRight = Math.max(
			...selectedWidgets.map((w) => w.position.x + w.size.width),
		);

		set((state) => ({
			widgets: state.widgets.map((w) => {
				if (!state.selectedIds.includes(w.id)) return w;
				const newX = maxRight - w.size.width;
				const updated = { ...w, position: { ...w.position, x: newX } };
				if (updated.layout.type === "place") {
					updated.layout = { ...updated.layout, x: newX };
				}
				return updated;
			}),
		}));
	},

	alignTop: () => {
		const state = get();
		if (state.selectedIds.length < 2) return;

		const selectedWidgets = state.widgets.filter((w) =>
			state.selectedIds.includes(w.id),
		);
		const minY = Math.min(...selectedWidgets.map((w) => w.position.y));

		set((state) => ({
			widgets: state.widgets.map((w) => {
				if (!state.selectedIds.includes(w.id)) return w;
				const updated = { ...w, position: { ...w.position, y: minY } };
				if (updated.layout.type === "place") {
					updated.layout = { ...updated.layout, y: minY };
				}
				return updated;
			}),
		}));
	},

	alignBottom: () => {
		const state = get();
		if (state.selectedIds.length < 2) return;

		const selectedWidgets = state.widgets.filter((w) =>
			state.selectedIds.includes(w.id),
		);
		const maxBottom = Math.max(
			...selectedWidgets.map((w) => w.position.y + w.size.height),
		);

		set((state) => ({
			widgets: state.widgets.map((w) => {
				if (!state.selectedIds.includes(w.id)) return w;
				const newY = maxBottom - w.size.height;
				const updated = { ...w, position: { ...w.position, y: newY } };
				if (updated.layout.type === "place") {
					updated.layout = { ...updated.layout, y: newY };
				}
				return updated;
			}),
		}));
	},

	alignCenterHorizontal: () => {
		const state = get();
		if (state.selectedIds.length < 2) return;

		const selectedWidgets = state.widgets.filter((w) =>
			state.selectedIds.includes(w.id),
		);
		const minX = Math.min(...selectedWidgets.map((w) => w.position.x));
		const maxRight = Math.max(
			...selectedWidgets.map((w) => w.position.x + w.size.width),
		);
		const centerX = (minX + maxRight) / 2;

		set((state) => ({
			widgets: state.widgets.map((w) => {
				if (!state.selectedIds.includes(w.id)) return w;
				const newX = centerX - w.size.width / 2;
				const updated = { ...w, position: { ...w.position, x: newX } };
				if (updated.layout.type === "place") {
					updated.layout = { ...updated.layout, x: newX };
				}
				return updated;
			}),
		}));
	},

	alignCenterVertical: () => {
		const state = get();
		if (state.selectedIds.length < 2) return;

		const selectedWidgets = state.widgets.filter((w) =>
			state.selectedIds.includes(w.id),
		);
		const minY = Math.min(...selectedWidgets.map((w) => w.position.y));
		const maxBottom = Math.max(
			...selectedWidgets.map((w) => w.position.y + w.size.height),
		);
		const centerY = (minY + maxBottom) / 2;

		set((state) => ({
			widgets: state.widgets.map((w) => {
				if (!state.selectedIds.includes(w.id)) return w;
				const newY = centerY - w.size.height / 2;
				const updated = { ...w, position: { ...w.position, y: newY } };
				if (updated.layout.type === "place") {
					updated.layout = { ...updated.layout, y: newY };
				}
				return updated;
			}),
		}));
	},

	distributeHorizontal: () => {
		const state = get();
		if (state.selectedIds.length < 3) return;

		const selectedWidgets = state.widgets
			.filter((w) => state.selectedIds.includes(w.id))
			.sort((a, b) => a.position.x - b.position.x);

		if (selectedWidgets.length < 3) return;

		const minX = selectedWidgets[0].position.x;
		const maxX =
			selectedWidgets[selectedWidgets.length - 1].position.x +
			selectedWidgets[selectedWidgets.length - 1].size.width;
		const totalWidth = selectedWidgets.reduce(
			(sum, w) => sum + w.size.width,
			0,
		);
		const spacing = (maxX - minX - totalWidth) / (selectedWidgets.length - 1);

		let currentX = minX;
		const updates = new Map<string, number>();
		selectedWidgets.forEach((w) => {
			updates.set(w.id, currentX);
			currentX += w.size.width + spacing;
		});

		set((state) => ({
			widgets: state.widgets.map((w) => {
				const newX = updates.get(w.id);
				if (newX === undefined) return w;
				const updated = { ...w, position: { ...w.position, x: newX } };
				if (updated.layout.type === "place") {
					updated.layout = { ...updated.layout, x: newX };
				}
				return updated;
			}),
		}));
	},

	distributeVertical: () => {
		const state = get();
		if (state.selectedIds.length < 3) return;

		const selectedWidgets = state.widgets
			.filter((w) => state.selectedIds.includes(w.id))
			.sort((a, b) => a.position.y - b.position.y);

		if (selectedWidgets.length < 3) return;

		const minY = selectedWidgets[0].position.y;
		const maxY =
			selectedWidgets[selectedWidgets.length - 1].position.y +
			selectedWidgets[selectedWidgets.length - 1].size.height;
		const totalHeight = selectedWidgets.reduce(
			(sum, w) => sum + w.size.height,
			0,
		);
		const spacing = (maxY - minY - totalHeight) / (selectedWidgets.length - 1);

		let currentY = minY;
		const updates = new Map<string, number>();
		selectedWidgets.forEach((w) => {
			updates.set(w.id, currentY);
			currentY += w.size.height + spacing;
		});

		set((state) => ({
			widgets: state.widgets.map((w) => {
				const newY = updates.get(w.id);
				if (newY === undefined) return w;
				const updated = { ...w, position: { ...w.position, y: newY } };
				if (updated.layout.type === "place") {
					updated.layout = { ...updated.layout, y: newY };
				}
				return updated;
			}),
		}));
	},

	matchWidth: () => {
		const state = get();
		if (state.selectedIds.length < 2) return;

		const selectedWidgets = state.widgets.filter((w) =>
			state.selectedIds.includes(w.id),
		);
		const firstWidget = selectedWidgets[0];
		const width = firstWidget.size.width;

		set((state) => ({
			widgets: state.widgets.map((w) => {
				if (!state.selectedIds.includes(w.id)) return w;
				const updated = { ...w, size: { ...w.size, width } };
				if (updated.layout.type === "place") {
					updated.layout = { ...updated.layout, width };
				}
				return updated;
			}),
		}));
	},

	matchHeight: () => {
		const state = get();
		if (state.selectedIds.length < 2) return;

		const selectedWidgets = state.widgets.filter((w) =>
			state.selectedIds.includes(w.id),
		);
		const firstWidget = selectedWidgets[0];
		const height = firstWidget.size.height;

		set((state) => ({
			widgets: state.widgets.map((w) => {
				if (!state.selectedIds.includes(w.id)) return w;
				const updated = { ...w, size: { ...w.size, height } };
				if (updated.layout.type === "place") {
					updated.layout = { ...updated.layout, height };
				}
				return updated;
			}),
		}));
	},

	matchSize: () => {
		const state = get();
		if (state.selectedIds.length < 2) return;

		const selectedWidgets = state.widgets.filter((w) =>
			state.selectedIds.includes(w.id),
		);
		const firstWidget = selectedWidgets[0];
		const { width, height } = firstWidget.size;

		set((state) => ({
			widgets: state.widgets.map((w) => {
				if (!state.selectedIds.includes(w.id)) return w;
				const updated = { ...w, size: { width, height } };
				if (updated.layout.type === "place") {
					updated.layout = { ...updated.layout, width, height };
				}
				return updated;
			}),
		}));
	},
}));
