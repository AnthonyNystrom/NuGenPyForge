"use client";

import React, { useId } from "react";
import { useCanvasToolsStore } from "@/lib/stores/canvasToolsStore";

/** Grid lines of the design area. Drawn inside the zoomed canvas, so in design pixels. */
export function GridOverlay({ width, height }: { width: number; height: number }) {
	const { gridSettings, zoomSettings } = useCanvasToolsStore();
	const id = useId();

	if (!gridSettings.enabled || !gridSettings.visible) return null;

	const { size, color, opacity } = gridSettings;
	return (
		<svg className="absolute top-0 left-0 pointer-events-none" width={width} height={height} style={{ zIndex: 1 }}>
			<defs>
				<pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
					<path
						d={`M ${size} 0 H 0 V ${size}`}
						fill="none"
						stroke={color}
						strokeWidth={100 / zoomSettings.level}
						opacity={opacity}
					/>
				</pattern>
			</defs>
			<rect width={width} height={height} fill={`url(#${id})`} />
		</svg>
	);
}
