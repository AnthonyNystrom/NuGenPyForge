"use client";

import React from "react";
import { useCanvasToolsStore } from "@/lib/stores/canvasToolsStore";
import { formatRulerLabel } from "@/lib/canvasTools";

interface RulerComponentProps {
	width: number;
	height: number;
	orientation: "horizontal" | "vertical";
}

export function RulerComponent({
	width,
	height,
	orientation,
}: RulerComponentProps) {
	const { rulerSettings, zoomSettings } = useCanvasToolsStore();

	if (!rulerSettings.enabled) {
		return null;
	}

	const RULER_SIZE = 28; // Height for horizontal, width for vertical (increased for better label space)
	const scale = zoomSettings.level / 100;

	// Determine tick spacing based on zoom level
	const baseTickSpacing = 50; // pixels at 100% zoom
	const scaledTickSpacing = baseTickSpacing * scale;

	// Calculate visible range
	const isHorizontal = orientation === "horizontal";
	const dimension = isHorizontal ? width : height;
	const pan = isHorizontal ? zoomSettings.panX : zoomSettings.panY;

	const startPos = Math.floor(-pan / scaledTickSpacing) * scaledTickSpacing;
	const endPos = startPos + dimension + scaledTickSpacing;

	// Theme-aware colors via CSS variables
	const bgColor = "var(--surface-active)";
	const borderColor = "var(--border-hover)";
	const labelColor = "var(--foreground-muted)";
	const majorTickColor = "var(--foreground-muted)";
	const minorTickColor = "var(--border-hover)";

	const ticks = [];
	for (let pos = startPos; pos <= endPos; pos += scaledTickSpacing) {
		const screenPos = pos + pan;

		// Calculate actual canvas position (accounting for zoom)
		const canvasPos = pos / scale;

		// Major tick every 100px, minor tick every 50px
		const isMajorTick = Math.abs(canvasPos % 100) < 1;
		const tickLength = isMajorTick ? RULER_SIZE * 0.6 : RULER_SIZE * 0.3;

		if (isHorizontal) {
			ticks.push(
				<line
					key={`tick-${pos}`}
					x1={screenPos}
					y1={RULER_SIZE - tickLength}
					x2={screenPos}
					y2={RULER_SIZE}
					stroke={isMajorTick ? majorTickColor : minorTickColor}
					strokeWidth={1}
				/>,
			);

			// Add label for major ticks (with padding to avoid clipping)
			if (isMajorTick && screenPos >= 30 && screenPos <= width - 30) {
				const label = formatRulerLabel(
					Math.abs(canvasPos),
					rulerSettings.units,
				);
				ticks.push(
					<text
						key={`label-${pos}`}
						x={screenPos}
						y={14}
						fill={labelColor}
						fontSize="10"
						fontWeight="500"
						fontFamily="system-ui, -apple-system, sans-serif"
						textAnchor="middle">
						{label}
					</text>,
				);
			}
		} else {
			ticks.push(
				<line
					key={`tick-${pos}`}
					x1={RULER_SIZE - tickLength}
					y1={screenPos}
					x2={RULER_SIZE}
					y2={screenPos}
					stroke={isMajorTick ? majorTickColor : minorTickColor}
					strokeWidth={1}
				/>,
			);

			// Add label for major ticks (with padding to avoid clipping)
			if (isMajorTick && screenPos >= 15 && screenPos <= height - 15) {
				const label = formatRulerLabel(
					Math.abs(canvasPos),
					rulerSettings.units,
				);
				ticks.push(
					<text
						key={`label-${pos}`}
						x={14}
						y={screenPos + 4}
						fill={labelColor}
						fontSize="10"
						fontWeight="500"
						fontFamily="system-ui, -apple-system, sans-serif"
						textAnchor="middle">
						{label}
					</text>,
				);
			}
		}
	}

	if (isHorizontal) {
		return (
			<svg
				className="absolute top-0 left-0 pointer-events-none"
				width={width}
				height={RULER_SIZE}
				style={{ zIndex: 10 }}>
				<rect
					width={width}
					height={RULER_SIZE}
					fill={bgColor}
					stroke={borderColor}
					strokeWidth={1}
				/>
				<g>{ticks}</g>
			</svg>
		);
	} else {
		return (
			<svg
				className="absolute top-0 left-0 pointer-events-none"
				width={RULER_SIZE}
				height={height}
				style={{ zIndex: 10 }}>
				<rect
					width={RULER_SIZE}
					height={height}
					fill={bgColor}
					stroke={borderColor}
					strokeWidth={1}
				/>
				<g>{ticks}</g>
			</svg>
		);
	}
}
