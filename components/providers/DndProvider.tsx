"use client";

import React from "react";
import {
	DndContext,
	DragEndEvent,
	DragOverlay,
	DragStartEvent,
	useSensor,
	useSensors,
	PointerSensor,
	getClientRect,
	pointerWithin,
	rectIntersection,
	type CollisionDetection,
} from "@dnd-kit/core";
import { useWidgetStore } from "@/lib/stores";
import { useCanvasToolsStore } from "@/lib/stores/canvasToolsStore";
import { recordHistory } from "@/lib/widgetActions";
import { WidgetType } from "@/lib/types";
import { instantiateTemplate, WidgetTemplate } from "@/lib/templates/widgetTemplates";

// Measure drop targets as displayed: the canvas is scaled by its zoom level.
const measuring = { droppable: { measure: getClientRect } };

// Drop where the pointer is, so letting go outside every target cancels. Only a
// drag without a pointer (keyboard) goes by overlap.
const detectCollisions: CollisionDetection = (args) =>
	args.pointerCoordinates ? pointerWithin(args) : rectIntersection(args);

interface DndProviderProps {
	children: React.ReactNode;
}

export function DndProvider({ children }: DndProviderProps) {
	const [mounted, setMounted] = React.useState(false);
	const [activeDragType, setActiveDragType] = React.useState<WidgetType | null>(
		null,
	);
	const [activeDragLabel, setActiveDragLabel] = React.useState<string | null>(null);

	const [activeTemplate, setActiveTemplate] = React.useState<WidgetTemplate | null>(null);

	// Track the live pointer position so we get the exact drop coordinates
	const pointerRef = React.useRef({ x: 0, y: 0 });

	// All hooks must be called before any conditional return
	const sensors = useSensors(
		useSensor(PointerSensor, {
			activationConstraint: {
				distance: 8,
			},
		}),
	);

	React.useEffect(() => {
		setMounted(true);
	}, []);

	React.useEffect(() => {
		const handlePointerMove = (e: PointerEvent) => {
			pointerRef.current = { x: e.clientX, y: e.clientY };
		};
		window.addEventListener("pointermove", handlePointerMove, { passive: true });
		return () => window.removeEventListener("pointermove", handlePointerMove);
	}, []);

	const handleDragStart = React.useCallback((event: DragStartEvent) => {
		const { active } = event;
		const activeData = active.data.current;

		if (activeData?.type === "palette-widget") {
			setActiveDragType(activeData.widgetType as WidgetType);
			setActiveDragLabel((activeData.widgetLabel as string) ?? null);
			setActiveTemplate(null);
		} else if (activeData?.type === "tree-item") {
			setActiveDragType(activeData.widgetType as WidgetType);
			setActiveDragLabel(null);
			setActiveTemplate(null);
		} else if (activeData?.type === "template") {
			setActiveDragType(null);
			setActiveDragLabel(null);
			setActiveTemplate(activeData.template as WidgetTemplate);
		}
	}, []);

	const handleDragEnd = React.useCallback(
		(event: DragEndEvent) => {
			const { active, over } = event;
			setActiveDragType(null);
			setActiveDragLabel(null);
			setActiveTemplate(null);

			const activeData = active.data.current;
			const overData = over?.data.current;

			if (!activeData || !over) return;

			const isCanvas = overData?.type === "canvas";
			// Pointer position in canvas coordinates (the element is scaled by the zoom level).
			const dropPoint = () => {
				const rect = (overData?.getElement as () => HTMLElement | null)()?.getBoundingClientRect();
				if (!rect) return { x: 50, y: 50 };
				const scale = useCanvasToolsStore.getState().zoomSettings.level / 100;
				const toGrid = (offset: number) => Math.round(Math.max(0, offset / scale) / 10) * 10;
				return {
					x: toGrid(pointerRef.current.x - rect.left),
					y: toGrid(pointerRef.current.y - rect.top),
				};
			};

			// CASE 1: Dropping Template onto Canvas
			if (isCanvas && activeData.type === "template") {
				const { x, y } = dropPoint();
				recordHistory();
				useWidgetStore
					.getState()
					.insertWidgets(instantiateTemplate(activeData.template as WidgetTemplate, x, y));
			}

			// CASE 2: Dropping Palette Widget onto Canvas
			else if (isCanvas && activeData.type === "palette-widget") {
				const { x, y } = dropPoint();
				const { addWidget, updateWidgetParent } = useWidgetStore.getState();
				recordHistory();
				const added = addWidget(
					activeData.widgetType as WidgetType,
					x,
					y,
					activeData.initialProps as Record<string, unknown> | undefined,
				);
				updateWidgetParent(added.id);
			}

			// CASE 3: Rearranging/Reparenting Tree Items
			else if (activeData.type === "tree-item") {
				const activeId = activeData.widgetId as string;
				const { setWidgetParent, selectedIds } = useWidgetStore.getState();

				// Determine which widgets to move
				const widgetsToMove = selectedIds.includes(activeId)
					? selectedIds
					: [activeId];

				// Dropped on another tree item (potential parent)
				if (overData?.type === "tree-item" && overData.widgetId) {
					const targetId = overData.widgetId as string;

					if (!widgetsToMove.includes(targetId)) {
						recordHistory();
						widgetsToMove.forEach((id) => {
							if (id !== targetId) {
								setWidgetParent(id, targetId);
							}
						});
					}
				}
				// Dropped on the canvas: take it out of its container
				else if (isCanvas) {
					recordHistory();
					widgetsToMove.forEach((id) => {
						setWidgetParent(id, undefined);
					});
				}
			}
		},
		[],
	);

	// Render children without DndContext on server to avoid hydration mismatch
	if (!mounted) {
		return <>{children}</>;
	}

	return (
		<DndContext
			sensors={sensors}
			measuring={measuring}
			collisionDetection={detectCollisions}
			onDragStart={handleDragStart}
			onDragEnd={handleDragEnd}>
			{children}
			<DragOverlay dropAnimation={null}>
				{activeDragType && (
					<div className="flex items-center gap-1.5 px-3 py-2 bg-surface border-2 border-python-blue rounded-lg shadow-lg opacity-80 max-w-[140px]">
						<span className="text-xs font-medium text-foreground truncate">
							{activeDragLabel ?? activeDragType}
						</span>
					</div>
				)}
				{activeTemplate && (
					<div className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-br from-python-blue/20 to-python-blue/10 border-2 border-python-blue rounded-lg shadow-lg opacity-80 max-w-[140px]">
						<span className="text-xs font-medium text-foreground truncate">
							{activeTemplate.name}
						</span>
					</div>
				)}
			</DragOverlay>
		</DndContext>
	);
}
