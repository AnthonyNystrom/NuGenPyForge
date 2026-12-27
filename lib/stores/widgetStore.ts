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
import { toPyIdentifier, usableWidgetName } from "@/lib/pythonNames";
import { migrateWidgetLayouts } from "@/lib/migration/layoutMigration";
import {
	Rect,
	alignWidgets,
	boundsOf,
	cloneProps,
	distributeWidgets,
	insertWidgets,
	isContainerType,
	matchSizes,
	moveWidgets,
	normalizeWidgets,
	nudgeWidgets,
	removeWidgets,
	renameWidget,
	restack,
	selectionRoots,
	setParent,
	takenNames,
	uniqueWidgetName,
	withBounds,
	withDescendants,
	wrapInContainer,
} from "@/lib/widgetModel";
import { useProjectStore } from "./projectStore";

const FRAME_PADDING = 10;

const currentDefinitions = () =>
	getWidgetDefinitions(useProjectStore.getState().currentProject?.framework || "tkinter");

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
	/** Rename a widget and its event handlers; returns the name actually used. */
	renameWidget: (id: string, name: string) => string;
	/** Add ready-made widgets on top, with unique names, and select them. */
	insertWidgets: (widgets: Widget[]) => Widget[];
	deleteWidget: (id: string) => void;
	deleteSelectedWidgets: () => void;
	selectWidget: (id: string, multi?: boolean) => void;
	selectMultiple: (ids: string[]) => void;
	deselectAll: () => void;
	setHoveredId: (id: string | null) => void;
	moveWidget: (id: string, x: number, y: number) => void;
	/** Move widgets together, keeping them inside the canvas. */
	nudgeWidgets: (ids: string[], dx: number, dy: number, canvas: { width: number; height: number }) => void;
	resizeWidget: (id: string, width: number, height: number) => void;
	/** Set a widget's edges without moving what is inside it. */
	setWidgetBounds: (id: string, bounds: Rect) => void;
	bringToFront: (id: string) => void;
	sendToBack: (id: string) => void;
	duplicateWidget: (id: string, offset?: { x: number; y: number }) => Widget | null;
	duplicateWidgets: (ids: string[], offset?: { x: number; y: number }) => Widget[];
	clearAll: () => void;
	loadWidgets: (widgets: Widget[]) => void;
	setWidgets: (widgets: Widget[]) => void;
	getSelectedWidget: () => Widget | null;
	updateWidgetParent: (id: string) => void;
	setWidgetParent: (id: string, parentId: string | undefined) => void;
	toggleVisibility: (id: string) => void;
	groupWidgets: () => void;
	ungroupWidgets: () => void;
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
		const definition = currentDefinitions()[type];
		const widgets = get().widgets;
		const size = definition ? definition.defaultSize : { width: 100, height: 50 };

		const newWidget = withBounds(
			{
				id: uuidv4(),
				type,
				name: uniqueWidgetName(`${type}_1`, takenNames(widgets)),
				position: { x, y },
				size,
				layout: { type: "place", x, y },
				props: cloneProps({ ...definition?.defaultProps, ...initialProps }),
				zIndex: Math.max(0, ...widgets.map((w) => w.zIndex)) + 1,
			},
			{},
		);

		set({ widgets: [...widgets, newWidget], selectedIds: [newWidget.id] });

		return newWidget;
	},

	updateWidget: (id: string, updates: Partial<Omit<Widget, "id" | "type">>) => {
		set((state) => {
			const widget = state.widgets.find((w) => w.id === id);
			if (!widget) return state;

			// A place layout is another way of stating position and size.
			const layout = updates.layout?.type === "place" ? updates.layout : undefined;
			const target = {
				x: updates.position?.x ?? layout?.x,
				y: updates.position?.y ?? layout?.y,
			};
			const size = {
				width: updates.size?.width ?? layout?.width,
				height: updates.size?.height ?? layout?.height,
			};
			const widgets = moveWidgets(state.widgets, new Map([[id, target]]));
			return {
				widgets: widgets.map((w) =>
					w.id === id
						? withBounds({ ...w, ...updates, position: w.position, size: w.size }, size)
						: w,
				),
			};
		});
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

	renameWidget: (id: string, name: string) => {
		const { currentProject, activeFormId } = useProjectStore.getState();
		const isMain = currentProject.forms?.find((f) => f.id === activeFormId)?.isMain !== false;
		const usable = usableWidgetName(toPyIdentifier(name), currentProject.framework, isMain);
		set((state) => ({ widgets: renameWidget(state.widgets, id, usable) }));
		return get().widgets.find((w) => w.id === id)?.name ?? name;
	},

	insertWidgets: (added: Widget[]) => {
		const result = insertWidgets(get().widgets, added);
		set({
			widgets: result.widgets,
			selectedIds: selectionRoots(result.widgets, result.added.map((w) => w.id)).map((w) => w.id),
		});
		return result.added;
	},

	deleteWidget: (id: string) => {
		set((state) => ({
			widgets: removeWidgets(state.widgets, [id]),
			selectedIds: state.selectedIds.filter((selectedId) => selectedId !== id),
		}));
	},

	deleteSelectedWidgets: () => {
		set((state) => ({
			widgets: removeWidgets(state.widgets, state.selectedIds),
			selectedIds: [],
		}));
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
		set((state) => ({ widgets: moveWidgets(state.widgets, new Map([[id, { x, y }]])) }));
	},

	nudgeWidgets: (ids, dx, dy, canvas) => {
		set((state) => ({ widgets: nudgeWidgets(state.widgets, ids, dx, dy, canvas) }));
	},

	resizeWidget: (id: string, width: number, height: number) => {
		set((state) => ({
			widgets: state.widgets.map((w) => (w.id === id ? withBounds(w, { width, height }) : w)),
		}));
	},

	setWidgetBounds: (id, bounds) => {
		set((state) => ({
			widgets: state.widgets.map((w) => (w.id === id ? withBounds(w, bounds) : w)),
		}));
	},

	bringToFront: (id: string) => {
		set((state) => ({ widgets: restack(state.widgets, id, "front") }));
	},

	sendToBack: (id: string) => {
		set((state) => ({ widgets: restack(state.widgets, id, "back") }));
	},

	duplicateWidget: (id, offset) => get().duplicateWidgets([id], offset)[0] ?? null,

	duplicateWidgets: (ids, offset = { x: 20, y: 20 }) => {
		const { widgets } = get();
		const originals = withDescendants(widgets, ids);
		if (originals.length === 0) return [];
		const newIds = new Map(originals.map((w) => [w.id, uuidv4()]));
		const clones = originals.map((w) =>
			withBounds(
				{
					...w,
					id: newIds.get(w.id)!,
					parentId: w.parentId && (newIds.get(w.parentId) ?? w.parentId),
					props: cloneProps(w.props),
				},
				{ x: w.position.x + offset.x, y: w.position.y + offset.y },
			),
		);
		return get().insertWidgets(clones);
	},

	clearAll: () => {
		set({ widgets: [], selectedIds: [] });
	},

	loadWidgets: (widgets: Widget[]) => {
		// Migrate widgets to add layout field if missing
		const migratedWidgets = normalizeWidgets(migrateWidgetLayouts(widgets));
		set({ widgets: migratedWidgets, selectedIds: [] });
	},

	setWidgets: (widgets: Widget[]) => {
		// Migrate widgets to add layout field if missing
		const migratedWidgets = normalizeWidgets(migrateWidgetLayouts(widgets));
		const ids = new Set(migratedWidgets.map((w) => w.id));
		set((state) => ({
			widgets: migratedWidgets,
			selectedIds: state.selectedIds.filter((id) => ids.has(id)),
		}));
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

			const isInside = (frame: Widget) =>
				widget.position.x >= frame.position.x &&
				widget.position.y >= frame.position.y &&
				widget.position.x + widget.size.width <= frame.position.x + frame.size.width &&
				widget.position.y + widget.size.height <= frame.position.y + frame.size.height;
			const area = (w: Widget) => w.size.width * w.size.height;

			// The smallest container around the widget. Containers only leave their
			// parent: putting one into another is done in the widget tree.
			const candidates = state.widgets.filter(
				(w) => w.id !== id && isContainerType(w.type) && (!isContainerType(widget.type) || w.id === widget.parentId),
			);
			const newParentId = candidates.filter(isInside).sort((a, b) => area(a) - area(b))[0]?.id;

			// Only update if parentId changed
			if (widget.parentId === newParentId) return state;

			return { widgets: setParent(state.widgets, id, newParentId) };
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

			return { widgets: setParent(state.widgets, id, parentId) };
		});
	},

	groupWidgets: () => {
		const { widgets, selectedIds } = get();
		const roots = selectionRoots(widgets, selectedIds);
		if (roots.length === 0) return;

		const box = boundsOf(roots);
		const x = Math.max(0, box.x - FRAME_PADDING);
		const y = Math.max(0, box.y - FRAME_PADDING);
		const frame = withBounds(
			{
				id: uuidv4(),
				type: "frame",
				name: uniqueWidgetName("group_1", takenNames(widgets)),
				position: { x, y },
				size: { width: 0, height: 0 },
				layout: { type: "place", x, y },
				props: cloneProps(currentDefinitions().frame?.defaultProps ?? {}),
				zIndex: 0,
				// Only stay nested when everything selected shares the same container.
				parentId: roots.every((w) => w.parentId === roots[0].parentId) ? roots[0].parentId : undefined,
			},
			{ width: box.x + box.width + FRAME_PADDING - x, height: box.y + box.height + FRAME_PADDING - y },
		);

		set({
			widgets: wrapInContainer(widgets, selectedIds, frame),
			selectedIds: [frame.id],
			hoveredId: null,
		});
	},

	ungroupWidgets: () => {
		const { widgets, selectedIds } = get();
		const isGroup = (w: Widget) =>
			w.type === "frame" && selectedIds.includes(w.id) && widgets.some((c) => c.parentId === w.id);
		const groups = new Set(widgets.filter(isGroup).map((w) => w.id));
		if (groups.size === 0) return;
		const released = widgets.filter((w) => w.parentId && groups.has(w.parentId) && !groups.has(w.id));
		set({
			widgets: removeWidgets(widgets, groups),
			selectedIds: released.map((w) => w.id),
			hoveredId: null,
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

	// Alignment operations (no-ops when too few widgets are selected)
	alignLeft: () => set((s) => ({ widgets: alignWidgets(s.widgets, s.selectedIds, "left") })),
	alignRight: () => set((s) => ({ widgets: alignWidgets(s.widgets, s.selectedIds, "right") })),
	alignTop: () => set((s) => ({ widgets: alignWidgets(s.widgets, s.selectedIds, "top") })),
	alignBottom: () => set((s) => ({ widgets: alignWidgets(s.widgets, s.selectedIds, "bottom") })),
	alignCenterHorizontal: () =>
		set((s) => ({ widgets: alignWidgets(s.widgets, s.selectedIds, "center-horizontal") })),
	alignCenterVertical: () =>
		set((s) => ({ widgets: alignWidgets(s.widgets, s.selectedIds, "center-vertical") })),
	distributeHorizontal: () =>
		set((s) => ({ widgets: distributeWidgets(s.widgets, s.selectedIds, "horizontal") })),
	distributeVertical: () =>
		set((s) => ({ widgets: distributeWidgets(s.widgets, s.selectedIds, "vertical") })),
	matchWidth: () => set((s) => ({ widgets: matchSizes(s.widgets, s.selectedIds, "width") })),
	matchHeight: () => set((s) => ({ widgets: matchSizes(s.widgets, s.selectedIds, "height") })),
	matchSize: () => set((s) => ({ widgets: matchSizes(s.widgets, s.selectedIds, "both") })),
}));
