"use client";

import React, { useState } from "react";
import { useCanvasToolsStore } from "@/lib/stores/canvasToolsStore";
import { Lock, Unlock, X } from "lucide-react";

interface GuideLinesProps {
	width: number;
	height: number;
	offsetX?: number;
	offsetY?: number;
}

export function GuideLines({
	width,
	height,
	offsetX = 0,
	offsetY = 0,
}: GuideLinesProps) {
	const { guides, updateGuide, removeGuide, toggleGuideLock, zoomSettings } =
		useCanvasToolsStore();
	const [draggingGuideId, setDraggingGuideId] = useState<string | null>(null);
	const [hoveredGuideId, setHoveredGuideId] = useState<string | null>(null);

	const scale = zoomSettings.level / 100;

	const handleMouseDown = (guideId: string, locked: boolean) => {
		if (!locked) {
			setDraggingGuideId(guideId);
		}
	};

	const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
		if (!draggingGuideId) return;

		const guide = guides.find((g) => g.id === draggingGuideId);
		if (!guide || guide.locked) return;

		const rect = e.currentTarget.getBoundingClientRect();

		if (guide.type === "horizontal") {
			const newY = (e.clientY - rect.top - offsetY - zoomSettings.panY) / scale;
			updateGuide(draggingGuideId, { position: Math.max(0, newY) });
		} else {
			const newX = (e.clientX - rect.left - offsetX - zoomSettings.panX) / scale;
			updateGuide(draggingGuideId, { position: Math.max(0, newX) });
		}
	};

	const handleMouseUp = () => {
		setDraggingGuideId(null);
	};

	// Don't render if no guides
	if (guides.length === 0) {
		return null;
	}

	return (
		<svg
			className="absolute inset-0 pointer-events-none"
			width={width}
			height={height}
			style={{ zIndex: 5 }}
			onMouseMove={handleMouseMove}
			onMouseUp={handleMouseUp}
			onMouseLeave={handleMouseUp}>
			{guides.map((guide) => {
				const screenPos = guide.position * scale;
				const isHovered = hoveredGuideId === guide.id;
				const isDragging = draggingGuideId === guide.id;

				if (guide.type === "horizontal") {
					const y = screenPos + offsetY + zoomSettings.panY;

					return (
						<g key={guide.id}>
							{/* Guide line */}
							<line
								x1={offsetX}
								y1={y}
								x2={width + offsetX}
								y2={y}
								stroke={guide.color}
								strokeWidth={isDragging ? 2 : 1}
								strokeDasharray={guide.locked ? "4 2" : "none"}
								opacity={isHovered || isDragging ? 1 : 0.7}
								style={{ cursor: guide.locked ? "not-allowed" : "ns-resize", pointerEvents: "auto" }}
								onMouseDown={() => handleMouseDown(guide.id, guide.locked)}
								onMouseEnter={() => setHoveredGuideId(guide.id)}
								onMouseLeave={() => setHoveredGuideId(null)}
							/>

							{/* Controls (show on hover) */}
							{isHovered && (
								<g>
									{/* Background */}
									<rect
										x={offsetX + 4}
										y={y - 12}
										width={60}
										height={20}
										fill="rgba(255, 255, 255, 0.9)"
										stroke={guide.color}
										strokeWidth={1}
										rx={3}
									/>

									{/* Lock/Unlock button */}
									<g
										style={{ cursor: "pointer" }}
										onClick={(e) => {
											e.stopPropagation();
											toggleGuideLock(guide.id);
										}}>
										{guide.locked ? (
											<Lock
												x={offsetX + 8}
												y={y - 8}
												width={12}
												height={12}
												className="text-foreground-muted"
											/>
										) : (
											<Unlock
												x={offsetX + 8}
												y={y - 8}
												width={12}
												height={12}
												className="text-foreground-muted"
											/>
										)}
									</g>

									{/* Position label */}
									<text
										x={offsetX + 24}
										y={y + 2}
										fill="#374151"
										fontSize="10"
										fontFamily="monospace">
										{Math.round(guide.position)}
									</text>

									{/* Delete button */}
									<g
										style={{ cursor: "pointer" }}
										onClick={(e) => {
											e.stopPropagation();
											removeGuide(guide.id);
										}}>
										<X
											x={offsetX + 48}
											y={y - 8}
											width={12}
											height={12}
											className="text-red-500"
										/>
									</g>
								</g>
							)}
						</g>
					);
				} else {
					// Vertical guide
					const x = screenPos + offsetX + zoomSettings.panX;

					return (
						<g key={guide.id}>
							{/* Guide line */}
							<line
								x1={x}
								y1={offsetY}
								x2={x}
								y2={height + offsetY}
								stroke={guide.color}
								strokeWidth={isDragging ? 2 : 1}
								strokeDasharray={guide.locked ? "4 2" : "none"}
								opacity={isHovered || isDragging ? 1 : 0.7}
								style={{ cursor: guide.locked ? "not-allowed" : "ew-resize", pointerEvents: "auto" }}
								onMouseDown={() => handleMouseDown(guide.id, guide.locked)}
								onMouseEnter={() => setHoveredGuideId(guide.id)}
								onMouseLeave={() => setHoveredGuideId(null)}
							/>

							{/* Controls (show on hover) */}
							{isHovered && (
								<g>
									{/* Background */}
									<rect
										x={x - 30}
										y={offsetY + 4}
										width={60}
										height={20}
										fill="rgba(255, 255, 255, 0.9)"
										stroke={guide.color}
										strokeWidth={1}
										rx={3}
									/>

									{/* Lock/Unlock button */}
									<g
										style={{ cursor: "pointer" }}
										onClick={(e) => {
											e.stopPropagation();
											toggleGuideLock(guide.id);
										}}>
										{guide.locked ? (
											<Lock
												x={x - 26}
												y={offsetY + 8}
												width={12}
												height={12}
												className="text-foreground-muted"
											/>
										) : (
											<Unlock
												x={x - 26}
												y={offsetY + 8}
												width={12}
												height={12}
												className="text-foreground-muted"
											/>
										)}
									</g>

									{/* Position label */}
									<text
										x={x - 12}
										y={offsetY + 16}
										fill="#374151"
										fontSize="10"
										fontFamily="monospace"
										textAnchor="middle">
										{Math.round(guide.position)}
									</text>

									{/* Delete button */}
									<g
										style={{ cursor: "pointer" }}
										onClick={(e) => {
											e.stopPropagation();
											removeGuide(guide.id);
										}}>
										<X
											x={x + 6}
											y={offsetY + 8}
											width={12}
											height={12}
											className="text-red-500"
										/>
									</g>
								</g>
							)}
						</g>
					);
				}
			})}
		</svg>
	);
}
