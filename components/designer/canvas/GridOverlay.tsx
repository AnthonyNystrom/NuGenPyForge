"use client";

import React from "react";
import { useCanvasToolsStore } from "@/lib/stores/canvasToolsStore";

interface GridOverlayProps {
	width: number;
	height: number;
	offsetX?: number;
	offsetY?: number;
}

export function GridOverlay({
	width,
	height,
	offsetX = 0,
	offsetY = 0,
}: GridOverlayProps) {
	const { gridSettings, zoomSettings } = useCanvasToolsStore();

	if (!gridSettings.enabled || !gridSettings.visible) {
		return null;
	}

	const scale = zoomSettings.level / 100;
	const scaledGridSize = gridSettings.size * scale;

	// Calculate visible grid area accounting for pan
	const startX = Math.floor(-zoomSettings.panX / scaledGridSize) * scaledGridSize;
	const startY = Math.floor(-zoomSettings.panY / scaledGridSize) * scaledGridSize;
	const endX = startX + width + scaledGridSize;
	const endY = startY + height + scaledGridSize;

	// Generate vertical lines
	const verticalLines = [];
	for (let x = startX; x <= endX; x += scaledGridSize) {
		verticalLines.push(
			<line
				key={`v-${x}`}
				x1={x + offsetX + zoomSettings.panX}
				y1={offsetY + zoomSettings.panY}
				x2={x + offsetX + zoomSettings.panX}
				y2={height + offsetY + zoomSettings.panY}
				stroke={gridSettings.color}
				strokeWidth={1}
				opacity={gridSettings.opacity}
			/>,
		);
	}

	// Generate horizontal lines
	const horizontalLines = [];
	for (let y = startY; y <= endY; y += scaledGridSize) {
		horizontalLines.push(
			<line
				key={`h-${y}`}
				x1={offsetX + zoomSettings.panX}
				y1={y + offsetY + zoomSettings.panY}
				x2={width + offsetX + zoomSettings.panX}
				y2={y + offsetY + zoomSettings.panY}
				stroke={gridSettings.color}
				strokeWidth={1}
				opacity={gridSettings.opacity}
			/>,
		);
	}

	return (
		<svg
			className="absolute top-0 left-0 pointer-events-none"
			width={width}
			height={height}
			overflow="hidden"
			style={{ zIndex: 1 }}>
			<g>
				{verticalLines}
				{horizontalLines}
			</g>
		</svg>
	);
}
