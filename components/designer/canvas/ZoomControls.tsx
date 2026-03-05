"use client";

import React from "react";
import { useCanvasToolsStore } from "@/lib/stores/canvasToolsStore";
import { ZoomIn, ZoomOut, Maximize2, RotateCcw } from "lucide-react";
import { useProjectStore } from "@/lib/stores/projectStore";

interface ZoomControlsProps {
	viewportWidth?: number;
	viewportHeight?: number;
}

export function ZoomControls({
	viewportWidth = 800,
	viewportHeight = 600,
}: ZoomControlsProps) {
	const { zoomSettings, zoomIn, zoomOut, zoomToFit, resetZoom, setZoomLevel } =
		useCanvasToolsStore();
	const { currentProject } = useProjectStore();

	const handleZoomToFit = () => {
		zoomToFit(
			currentProject.canvasSize.width,
			currentProject.canvasSize.height,
			viewportWidth,
			viewportHeight,
		);
	};

	const handleZoomInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = parseInt(e.target.value, 10);
		if (!isNaN(value)) {
			setZoomLevel(value);
		}
	};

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
				<input
					type="number"
					value={Math.round(zoomSettings.level)}
					onChange={handleZoomInputChange}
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
				title="Zoom to Fit (Ctrl/Cmd + 0)"
				className="px-2 py-1 rounded hover:bg-surface-hover transition-colors border-l border-border">
				<Maximize2 className="w-4 h-4" />
			</button>

			{/* Reset Zoom */}
			<button
				onClick={resetZoom}
				title="Reset Zoom (Ctrl/Cmd + 1)"
				className="px-2 py-1 rounded hover:bg-surface-hover transition-colors">
				<RotateCcw className="w-4 h-4" />
			</button>

			{/* Pan Position (for debugging) */}
			{(zoomSettings.panX !== 0 || zoomSettings.panY !== 0) && (
				<div className="text-xs text-foreground-muted border-l border-border pl-2">
					<span>
						Pan: {Math.round(zoomSettings.panX)}, {Math.round(zoomSettings.panY)}
					</span>
				</div>
			)}
		</div>
	);
}
