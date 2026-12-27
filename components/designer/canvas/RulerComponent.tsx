"use client";

import React from "react";
import { formatRulerLabel } from "@/lib/canvasTools";
import { useCanvasToolsStore } from "@/lib/stores/canvasToolsStore";

export const RULER_SIZE = 28;

/** Screen pixels between two labels, at least. */
const MIN_LABEL_GAP = 50;
const LABEL_STEPS = [10, 20, 50, 100, 200, 500, 1000];

interface RulerComponentProps {
	length: number;
	orientation: "horizontal" | "vertical";
	/** Where the design area begins, in screen pixels from the start of the ruler. */
	origin: number;
	onMouseDown: (e: React.MouseEvent) => void;
}

export function RulerComponent({ length, orientation, origin, onMouseDown }: RulerComponentProps) {
	const { rulerSettings, zoomSettings } = useCanvasToolsStore();
	const scale = zoomSettings.level / 100;
	const horizontal = orientation === "horizontal";

	const labelStep = LABEL_STEPS.find((step) => step * scale >= MIN_LABEL_GAP) ?? 1000;
	const step = labelStep / 2;
	const first = Math.ceil((RULER_SIZE - origin) / scale / step);
	const last = Math.floor((length - origin) / scale / step);

	const ticks = Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => {
		const position = (first + i) * step;
		const at = origin + position * scale;
		const isLabelled = position % labelStep === 0;
		const start = RULER_SIZE * (isLabelled ? 0.6 : 0.8);
		return (
			<g key={position}>
				<line
					{...(horizontal
						? { x1: at, x2: at, y1: start, y2: RULER_SIZE }
						: { y1: at, y2: at, x1: start, x2: RULER_SIZE })}
					stroke={isLabelled ? "var(--foreground-muted)" : "var(--border-hover)"}
				/>
				{isLabelled && (
					<text
						x={horizontal ? at : 14}
						y={horizontal ? 13 : at - 3}
						fill="var(--foreground-muted)"
						fontSize="10"
						fontWeight="500"
						textAnchor="middle">
						{formatRulerLabel(position, rulerSettings.units)}
					</text>
				)}
			</g>
		);
	});

	const width = horizontal ? length : RULER_SIZE;
	const height = horizontal ? RULER_SIZE : length;
	return (
		<svg
			className="absolute top-0 left-0 select-none"
			width={width}
			height={height}
			style={{ cursor: horizontal ? "ns-resize" : "ew-resize" }}
			onMouseDown={onMouseDown}>
			<rect width={width} height={height} fill="var(--surface-active)" stroke="var(--border-hover)" />
			{ticks}
		</svg>
	);
}
