"use client";

import React, { useState } from "react";
import { Lock, Unlock, X } from "lucide-react";
import type { Guide } from "@/lib/canvasTools";
import { dragGuide } from "@/lib/guideDrag";
import { useCanvasToolsStore } from "@/lib/stores/canvasToolsStore";
import { Z } from "@/lib/zIndex";

/** The guides dragged out of the rulers. Part of the zoomed canvas, so positions are design pixels. */
export function GuideLines() {
	const guides = useCanvasToolsStore((state) => state.guides);
	return guides.map((guide) => <GuideLine key={guide.id} guide={guide} />);
}

function GuideLine({ guide }: { guide: Guide }) {
	const { removeGuide, toggleGuideLock, zoomSettings } = useCanvasToolsStore();
	const [isHovered, setIsHovered] = useState(false);
	const horizontal = guide.type === "horizontal";
	/** Screen pixels, whatever the zoom level. */
	const px = (pixels: number) => (pixels * 100) / zoomSettings.level;
	const LockIcon = guide.locked ? Lock : Unlock;

	const startDrag = (e: React.MouseEvent<HTMLElement>) => {
		e.stopPropagation();
		e.preventDefault();
		const canvas = e.currentTarget.closest<HTMLElement>("[data-canvas]");
		if (e.button === 0 && !guide.locked && canvas) dragGuide(guide.id, guide.type, canvas);
	};

	return (
		<div
			className="absolute"
			style={{
				zIndex: Z.CANVAS_OVERLAY,
				cursor: guide.locked ? "default" : horizontal ? "ns-resize" : "ew-resize",
				...(horizontal
					? { left: 0, right: 0, top: guide.position - px(3), height: px(7) }
					: { top: 0, bottom: 0, left: guide.position - px(3), width: px(7) }),
			}}
			onMouseDown={startDrag}
			onMouseEnter={() => setIsHovered(true)}
			onMouseLeave={() => setIsHovered(false)}>
			<div
				className="absolute"
				style={{
					opacity: isHovered ? 1 : 0.7,
					[horizontal ? "borderTop" : "borderLeft"]: `${px(1)}px ${guide.locked ? "dashed" : "solid"} ${guide.color}`,
					...(horizontal ? { left: 0, right: 0, top: px(3) } : { top: 0, bottom: 0, left: px(3) }),
				}}
			/>
			{isHovered && (
				<div
					className="absolute flex items-center gap-1 px-1 py-0.5 rounded border border-border bg-surface text-foreground text-[10px] font-mono"
					style={{ left: px(4), top: px(4), transform: `scale(${px(1)})`, transformOrigin: "top left" }}
					onMouseDown={(e) => e.stopPropagation()}>
					<button onClick={() => toggleGuideLock(guide.id)} title={guide.locked ? "Unlock guide" : "Lock guide"}>
						<LockIcon className="w-3 h-3" />
					</button>
					{Math.round(guide.position)}
					<button onClick={() => removeGuide(guide.id)} title="Remove guide">
						<X className="w-3 h-3 text-red-500" />
					</button>
				</div>
			)}
		</div>
	);
}
