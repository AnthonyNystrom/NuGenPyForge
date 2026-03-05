"use client";

import React from "react";
import {
	ZoomIn,
	ZoomOut,
	Maximize2,
	Grid3x3,
	Magnet,
	Ruler,
} from "lucide-react";
import { useCanvasStore } from "@/lib/stores/canvasStore";

export function CanvasControls() {
	const {
		zoom,
		zoomIn,
		zoomOut,
		resetZoom,
		showGrid,
		toggleGrid,
		snapToGrid,
		toggleSnapToGrid,
		showGuides,
		toggleGuides,
	} = useCanvasStore();

	const zoomPercentage = Math.round(zoom * 100);

	return (
		<div className="absolute bottom-4 right-4 z-40">
			<div className="bg-surface border border-border rounded-lg shadow-lg p-2 flex flex-col gap-2">
				{/* Zoom Controls */}
				<div className="flex items-center gap-1">
					<button
						onClick={zoomOut}
						disabled={zoom <= 0.1}
						className="p-2 hover:bg-surface-hover rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
						title="Zoom Out (Ctrl+-)"
					>
						<ZoomOut className="w-4 h-4 text-foreground" />
					</button>

					<button
						onClick={resetZoom}
						className="px-3 py-1 hover:bg-surface-hover rounded transition-colors min-w-[60px]"
						title="Reset Zoom (Ctrl+0)"
					>
						<span className="text-xs font-medium text-foreground">
							{zoomPercentage}%
						</span>
					</button>

					<button
						onClick={zoomIn}
						disabled={zoom >= 2.0}
						className="p-2 hover:bg-surface-hover rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
						title="Zoom In (Ctrl++)"
					>
						<ZoomIn className="w-4 h-4 text-foreground" />
					</button>

					<button
						onClick={resetZoom}
						className="p-2 hover:bg-surface-hover rounded transition-colors"
						title="Fit to Screen (Ctrl+0)"
					>
						<Maximize2 className="w-4 h-4 text-foreground" />
					</button>
				</div>

				<div className="h-px bg-border" />

				{/* Grid Controls */}
				<div className="flex items-center gap-1">
					<button
						onClick={toggleGrid}
						className={`p-2 rounded transition-all relative ${
							showGrid
								? "bg-primary text-primary-foreground shadow-sm ring-2 ring-primary/30"
								: "hover:bg-surface-hover text-foreground-muted"
						}`}
						title={`Toggle Grid (Ctrl+Shift+G) - ${showGrid ? "ON" : "OFF"}`}
					>
						<Grid3x3 className="w-4 h-4" />
						{showGrid && (
							<div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-success rounded-full border border-surface" />
						)}
					</button>

					<button
						onClick={toggleSnapToGrid}
						className={`p-2 rounded transition-all relative ${
							snapToGrid
								? "bg-primary text-primary-foreground shadow-sm ring-2 ring-primary/30"
								: "hover:bg-surface-hover text-foreground-muted"
						}`}
						title={`Snap to Grid (Ctrl+Alt+G) - ${snapToGrid ? "ON" : "OFF"}`}
					>
						<Magnet className="w-4 h-4" />
						{snapToGrid && (
							<div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-success rounded-full border border-surface" />
						)}
					</button>

					<button
						onClick={toggleGuides}
						className={`p-2 rounded transition-all relative ${
							showGuides
								? "bg-primary text-primary-foreground shadow-sm ring-2 ring-primary/30"
								: "hover:bg-surface-hover text-foreground-muted"
						}`}
						title={`Show Guides (Ctrl+;) - ${showGuides ? "ON" : "OFF"}`}
					>
						<Ruler className="w-4 h-4" />
						{showGuides && (
							<div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-success rounded-full border border-surface" />
						)}
					</button>
				</div>
			</div>
		</div>
	);
}
