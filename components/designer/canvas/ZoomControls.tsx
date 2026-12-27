"use client";

import React from "react";
import { useCanvasToolsStore } from "@/lib/stores/canvasToolsStore";
import { ZoomIn, ZoomOut, Maximize2, RotateCcw } from "lucide-react";
import { NumberField } from "@/components/ui/NumberField";

interface ZoomControlsProps {
	canvasSize: { width: number; height: number };
	viewportWidth?: number;
	viewportHeight?: number;
}

export function ZoomControls({
	canvasSize,
	viewportWidth = 800,
	viewportHeight = 600,
}: ZoomControlsProps) {
	const { zoomSettings, zoomIn, zoomOut, zoomToFit, resetZoom, setZoomLevel } =
		useCanvasToolsStore();

	const handleZoomToFit = () => zoomToFit(canvasSize.width, canvasSize.height, viewportWidth, viewportHeight);

	return (
		<div className="absolute bottom-4 right-4 flex items-center gap-2 bg-surface border border-border rounded-lg shadow-lg p-2 z-20">
			{/* Zoom Out */}
			<button
				onClick={zoomOut}
				title="Zoom Out (Ctrl/Cmd + -)"
				className="px-2 py-1 rounded hover:bg-surface-hover transition-colors">
				<ZoomOut className="w-4 h-4" />
			</button>

			{/* Zoom Level Display/Input */}
			<div className="flex items-center gap-1 px-2 border-l border-r border-border">
				<NumberField
					value={Math.round(zoomSettings.level)}
					onCommit={setZoomLevel}
					aria-label="Zoom level in percent"
					min={25}
					max={400}
					step={5}
					className="w-12 text-center text-xs bg-transparent border-none outline-none focus:ring-0"
				/>
				<span className="text-xs text-foreground-muted">%</span>
			</div>

			{/* Zoom In */}
			<button
				onClick={zoomIn}
				title="Zoom In (Ctrl/Cmd + +)"
				className="px-2 py-1 rounded hover:bg-surface-hover transition-colors">
				<ZoomIn className="w-4 h-4" />
			</button>

			{/* Zoom to Fit */}
			<button
				onClick={handleZoomToFit}
				title="Zoom to Fit"
				className="px-2 py-1 rounded hover:bg-surface-hover transition-colors border-l border-border">
				<Maximize2 className="w-4 h-4" />
			</button>

			{/* Reset Zoom */}
			<button
				onClick={resetZoom}
				title="Reset Zoom (Ctrl/Cmd + 0)"
				className="px-2 py-1 rounded hover:bg-surface-hover transition-colors">
				<RotateCcw className="w-4 h-4" />
			</button>
		</div>
	);
}
