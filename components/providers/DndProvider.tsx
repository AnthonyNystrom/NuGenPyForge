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
} from "@dnd-kit/core";
import { useWidgetStore, useHistoryStore } from "@/lib/stores";
import { useCanvasToolsStore } from "@/lib/stores/canvasToolsStore";
import { WidgetType } from "@/lib/types";
import { instantiateTemplate, WidgetTemplate } from "@/lib/templates/widgetTemplates";

interface DndProviderProps {
	children: React.ReactNode;
}

export function DndProvider({ children }: DndProviderProps) {
	const [mounted, setMounted] = React.useState(false);
	const { addWidget, widgets } = useWidgetStore();
	const { push } = useHistoryStore();
	const { zoomSettings } = useCanvasToolsStore();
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

			// CASE 1: Dropping Template onto Canvas
			if (over.id === "canvas" && activeData.type === "template") {
				const template = activeData.template as WidgetTemplate;

				// Get drop position relative to canvas
				const canvasRect = document
					.querySelector("[data-canvas]")
					?.getBoundingClientRect();

				let offsetX = 0;
				let offsetY = 0;

				if (canvasRect) {
					// Use live-tracked pointer position for accurate drop coordinates
					const finalX = pointerRef.current.x;
					const finalY = pointerRef.current.y;

					offsetX = Math.max(0, finalX - canvasRect.left) - 50; // Subtract template's default offset
					offsetY = Math.max(0, finalY - canvasRect.top) - 50;
				}

				// Instantiate all template widgets
				const templateWidgets = instantiateTemplate(template, offsetX, offsetY);

				push(widgets);
				templateWidgets.forEach((widget) => {
					useWidgetStore.getState().widgets.push(widget);
				});
				useWidgetStore.setState({ widgets: [...useWidgetStore.getState().widgets] });
			}

			// CASE 2: Dropping Palette Widget onto Canvas
			else if (over.id === "canvas" && activeData.type === "palette-widget") {
				const widgetType = activeData.widgetType as WidgetType;
				const initialProps = activeData.initialProps as
					| Record<string, unknown>
					| undefined;

				// Get drop position relative to canvas
				const canvasRect = document
					.querySelector("[data-canvas]")
					?.getBoundingClientRect();

				// Calculate position relative to canvas using live-tracked pointer position
				let x = 50;
				let y = 50;

				if (canvasRect) {
					const finalX = pointerRef.current.x;
					const finalY = pointerRef.current.y;

					// getBoundingClientRect() returns coords in screen space (after scale transform).
					// Divide by zoom scale to convert to canvas logical coordinates.
					const scale = zoomSettings.level / 100;
					x = Math.max(0, (finalX - canvasRect.left) / scale);
					y = Math.max(0, (finalY - canvasRect.top) / scale);

					// Snap to grid (10px)
					x = Math.round(x / 10) * 10;
					y = Math.round(y / 10) * 10;
				}

				push(widgets);
				addWidget(widgetType, x, y, initialProps);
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
						push(widgets);
						widgetsToMove.forEach((id) => {
							if (id !== targetId) {
								setWidgetParent(id, targetId);
							}
						});
					}
				}
				// Dropped on "tree-root" or explicitly outside any parent in tree
				else if (over.id === "tree-root" || over.id === "canvas") {
					push(widgets);
					widgetsToMove.forEach((id) => {
						setWidgetParent(id, undefined);
					});
				}
			}
		},
		[addWidget, widgets, push, zoomSettings.level],
	);

	// Render children without DndContext on server to avoid hydration mismatch
	if (!mounted) {
		return <>{children}</>;
	}

	return (
		<DndContext
			sensors={sensors}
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
