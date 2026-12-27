"use client";

import React from "react";
import { useWidgetStore } from "@/lib/stores";
import { useCanvasStore } from "@/lib/stores/canvasStore";
import { useProjectStore } from "@/lib/stores/projectStore";
import { withDescendants } from "@/lib/widgetModel";
import { Z } from "@/lib/zIndex";

export function AlignmentGuides() {
	const { widgets, selectedIds } = useWidgetStore();
	const { showGuides } = useCanvasStore();
	const { currentProject, activeFormId } = useProjectStore();
	const canvasSize =
		currentProject.forms?.find((f) => f.id === activeFormId)?.canvasSize ?? currentProject.canvasSize;

	if (!showGuides || selectedIds.length === 0) {
		return null;
	}

	// Get selected widget
	const selectedWidget = widgets.find((w) => w.id === selectedIds[0]);
	if (!selectedWidget) return null;

	// Find alignment guides with other widgets
	const guides: { type: "horizontal" | "vertical"; position: number }[] = [];
	const SNAP_THRESHOLD = 5;

	// What moves along with the selection always lines up with it.
	const moving = new Set(withDescendants(widgets, selectedIds));

	widgets.forEach((widget) => {
		if (moving.has(widget)) return;

		// Check for vertical alignment (x-axis)
		// Left edges align
		if (
			Math.abs(widget.position.x - selectedWidget.position.x) < SNAP_THRESHOLD
		) {
			guides.push({ type: "vertical", position: widget.position.x });
		}
		// Right edges align
		if (
			Math.abs(
				widget.position.x +
					widget.size.width -
					(selectedWidget.position.x + selectedWidget.size.width),
			) < SNAP_THRESHOLD
		) {
			guides.push({
				type: "vertical",
				position: widget.position.x + widget.size.width,
			});
		}
		// Centers align
		if (
			Math.abs(
				widget.position.x +
					widget.size.width / 2 -
					(selectedWidget.position.x + selectedWidget.size.width / 2),
			) < SNAP_THRESHOLD
		) {
			guides.push({
				type: "vertical",
				position: widget.position.x + widget.size.width / 2,
			});
		}

		// Check for horizontal alignment (y-axis)
		// Top edges align
		if (
			Math.abs(widget.position.y - selectedWidget.position.y) < SNAP_THRESHOLD
		) {
			guides.push({ type: "horizontal", position: widget.position.y });
		}
		// Bottom edges align
		if (
			Math.abs(
				widget.position.y +
					widget.size.height -
					(selectedWidget.position.y + selectedWidget.size.height),
			) < SNAP_THRESHOLD
		) {
			guides.push({
				type: "horizontal",
				position: widget.position.y + widget.size.height,
			});
		}
		// Centers align
		if (
			Math.abs(
				widget.position.y +
					widget.size.height / 2 -
					(selectedWidget.position.y + selectedWidget.size.height / 2),
			) < SNAP_THRESHOLD
		) {
			guides.push({
				type: "horizontal",
				position: widget.position.y + widget.size.height / 2,
			});
		}
	});

	// Remove duplicate guides
	const uniqueGuides = guides.filter(
		(guide, index, self) =>
			index ===
			self.findIndex((g) => g.type === guide.type && g.position === guide.position),
	);

	return (
		<svg
			className="absolute inset-0 pointer-events-none"
			width={canvasSize.width}
			height={canvasSize.height}
			xmlns="http://www.w3.org/2000/svg"
			style={{ zIndex: Z.ALIGNMENT_GUIDES }}>
			{uniqueGuides.map((guide, index) => {
				if (guide.type === "vertical") {
					return (
						<line
							key={`v-${index}`}
							x1={guide.position}
							y1={0}
							x2={guide.position}
							y2={canvasSize.height}
							stroke="#ff00ff"
							strokeWidth="1"
							strokeDasharray="4 4"
							className="opacity-70"
						/>
					);
				} else {
					return (
						<line
							key={`h-${index}`}
							x1={0}
							y1={guide.position}
							x2={canvasSize.width}
							y2={guide.position}
							stroke="#ff00ff"
							strokeWidth="1"
							strokeDasharray="4 4"
							className="opacity-70"
						/>
					);
				}
			})}
		</svg>
	);
}
