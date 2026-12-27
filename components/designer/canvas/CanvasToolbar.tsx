"use client";

import React from "react";
import { useCanvasToolsStore } from "@/lib/stores/canvasToolsStore";
import {
	Grid3x3,
	Ruler,
	GripVertical,
	Lock,
	Unlock,
	Trash2,
} from "lucide-react";

export function CanvasToolbar() {
	const {
		gridSettings,
		rulerSettings,
		guides,
		toggleGrid,
		toggleGridSnap,
		toggleRulers,
		setRulerUnits,
		setGridSize,
		clearGuides,
	} = useCanvasToolsStore();

	const gridSizes = [5, 10, 20, 25, 50];

	return (
		<div className="absolute top-0 left-0 right-0 h-10 flex items-center gap-2 bg-surface/95 backdrop-blur-sm border-b border-border px-2 z-20">
			{/* Grid Controls */}
			<div className="flex items-center gap-1 border-r border-border pr-2">
				<button
					onClick={toggleGrid}
					title="Toggle Grid (G)"
					className={`px-2 py-1 rounded transition-colors ${
						gridSettings.enabled
							? "bg-python-blue text-white"
							: "hover:bg-surface-hover"
					}`}>
					<Grid3x3 className="w-4 h-4" />
				</button>

				{/* Snapping also works while the grid is hidden */}
				{(gridSettings.enabled || gridSettings.snap) && (
					<>
						<button
							onClick={toggleGridSnap}
							title="Snap to Grid (Shift+G)"
							className={`px-2 py-1 rounded transition-colors ${
								gridSettings.snap
									? "bg-python-blue text-white"
									: "hover:bg-surface-hover"
							}`}>
							{gridSettings.snap ? (
								<Lock className="w-3 h-3" />
							) : (
								<Unlock className="w-3 h-3" />
							)}
						</button>

						<select
							value={gridSettings.size}
							onChange={(e) => setGridSize(parseInt(e.target.value, 10))}
							className="h-7 px-2 text-xs bg-surface border border-border rounded">
							{gridSizes.map((size) => (
								<option key={size} value={size}>
									{size}px
								</option>
							))}
						</select>
					</>
				)}
			</div>

			{/* Ruler Controls */}
			<div className="flex items-center gap-1 border-r border-border pr-2">
				<button
					onClick={toggleRulers}
					title="Toggle Rulers (R)"
					className={`px-2 py-1 rounded transition-colors ${
						rulerSettings.enabled
							? "bg-python-blue text-white"
							: "hover:bg-surface-hover"
					}`}>
					<Ruler className="w-4 h-4" />
				</button>

				{rulerSettings.enabled && (
					<select
						value={rulerSettings.units}
						onChange={(e) => setRulerUnits(e.target.value as "px" | "cm" | "in")}
						className="h-7 px-2 text-xs bg-surface border border-border rounded">
						<option value="px">px</option>
						<option value="cm">cm</option>
						<option value="in">in</option>
					</select>
				)}
			</div>

			{/* Guide Controls */}
			<div className="flex items-center gap-1">
				<div className="flex items-center gap-1 text-xs text-foreground-muted">
					<GripVertical className="w-3 h-3" />
					<span>Guides: {guides.length}</span>
				</div>

				{guides.length > 0 && (
					<button
						onClick={clearGuides}
						title="Clear All Guides"
						className="px-2 py-1 rounded hover:bg-surface-hover transition-colors">
						<Trash2 className="w-3 h-3 text-red-500" />
					</button>
				)}
			</div>

			{/* Spacer */}
			<div className="flex-1" />

			{/* Keyboard Shortcuts Hint */}
			<div className="text-xs text-foreground-muted">
				<span className="hidden md:inline">
					G: Grid | R: Rulers{rulerSettings.enabled && " | Drag from a ruler to add a guide"}
				</span>
			</div>
		</div>
	);
}
