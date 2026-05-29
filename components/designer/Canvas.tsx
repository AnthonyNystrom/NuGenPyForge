"use client";

import React, { useRef, useState, useCallback, useEffect, useMemo } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
	useWidgetStore,
	useProjectStore,
	useHistoryStore,
	useCodeEditorStore,
	useExecutionStore,
} from "@/lib/stores";
import { executeCode } from "@/lib/executionClient";
import { WidgetRenderer } from "../widgets/WidgetRenderer";
import { syncWidgetsToFileSystem, loadWidgetsFromFileSystem } from "@/lib/widgetSync";
import { useCanvasToolsStore } from "@/lib/stores/canvasToolsStore";
import { AlignmentGuides } from "./AlignmentGuides";
import { GridOverlay } from "./canvas/GridOverlay";
import { RulerComponent } from "./canvas/RulerComponent";
import { GuideLines } from "./canvas/GuideLines";
import { ZoomControls } from "./canvas/ZoomControls";
import { CanvasToolbar } from "./canvas/CanvasToolbar";
import { snapPositionToGrid } from "@/lib/canvasTools";

const GRID_SIZE = 10;

export function Canvas() {
	const canvasRef = useRef<HTMLDivElement>(null);
	const containerRef = useRef<HTMLDivElement>(null);
	const [isPanning, setIsPanning] = useState(false);
	const [containerSize, setContainerSize] = useState({ width: 800, height: 600 });

	// Marquee (rubber-band) selection state – coords are relative to the container
	const [marquee, setMarquee] = useState<{
		startX: number; startY: number; endX: number; endY: number;
	} | null>(null);
	// Ref mirror so handleMouseUp always reads the latest position (avoids stale closure)
	const marqueeRef = useRef<{ startX: number; startY: number; endX: number; endY: number } | null>(null);
	// Set to true when a real drag occurred so the subsequent click event doesn't deselect
	const wasDragRef = useRef(false);

	// Use new canvas tools store for zoom, pan, grid, rulers, and guides
	const {
		gridSettings,
		zoomSettings,
		rulerSettings,
		zoomIn,
		zoomOut,
		resetZoom,
		setZoomLevel,
		setPan,
		updatePan,
		toggleGrid,
		toggleGridSnap,
		toggleRulers,
	} = useCanvasToolsStore();

	const { widgets, selectedIds, deselectAll, moveWidget, selectMultiple } =
		useWidgetStore();
	const { currentProject, activeFormId } = useProjectStore();
	const { push } = useHistoryStore();

	// Derive active form's canvas size (falls back to project-level canvasSize)
	const activeForm = useMemo(() => {
		return (currentProject.forms || []).find((f) => f.id === activeFormId);
	}, [currentProject.forms, activeFormId]);
	const canvasSize = activeForm?.canvasSize ?? currentProject.canvasSize;

	const { setNodeRef, isOver } = useDroppable({
		id: "canvas",
	});

	// Handle canvas click to deselect (skip if a marquee drag just finished)
	const handleCanvasClick = (e: React.MouseEvent) => {
		if (wasDragRef.current) {
			wasDragRef.current = false;
			return;
		}
		if (e.target === canvasRef.current) {
			deselectAll();
		}
	};

	// Handle keyboard shortcuts
	// Load widgets from file system when Canvas mounts or form switches
	useEffect(() => {
		loadWidgetsFromFileSystem();
	}, [activeFormId]);

	// Sync widget and canvas size changes to file system automatically
	useEffect(() => {
		syncWidgetsToFileSystem();
	}, [widgets, canvasSize]);

	// Track container size for zoom-to-fit
	useEffect(() => {
		const updateSize = () => {
			if (containerRef.current) {
				const rect = containerRef.current.getBoundingClientRect();
				setContainerSize({ width: rect.width, height: rect.height });
			}
		};

		updateSize();
		window.addEventListener("resize", updateSize);
		return () => window.removeEventListener("resize", updateSize);
	}, []);

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			// Ignore if user is typing in an input
			const activeElement = document.activeElement as HTMLElement;
			const isInputActive =
				activeElement &&
				(activeElement.tagName === "INPUT" ||
					activeElement.tagName === "TEXTAREA" ||
					activeElement.isContentEditable);

			// F5: Run code (works even when focused on editor)
			if (e.key === "F5") {
				e.preventDefault();
				const execStore = useExecutionStore.getState();
				if (execStore.status === "running") return;
				const code = useCodeEditorStore.getState().editorCode;
				if (!code.trim()) return;
				const pythonPath =
					execStore.selectedEnvironment?.path || "python3";
				execStore.clearOutput();
				execStore.openTerminal();
				execStore.appendOutput({
					text: `Running with ${execStore.selectedEnvironment?.name || pythonPath}...\n`,
					stream: "system",
					timestamp: Date.now(),
				});
				executeCode(code, pythonPath, {
					onStarted: (pid) => execStore.startExecution(pid),
					onOutput: (line) => execStore.appendOutput(line),
					onExit: (exitCode) => {
						execStore.completeExecution(exitCode);
						execStore.appendOutput({
							text: `\nProcess exited with code ${exitCode}`,
							stream: "system",
							timestamp: Date.now(),
						});
					},
					onError: (message) => {
						execStore.setStatus("error");
						execStore.appendOutput({
							text: `Error: ${message}`,
							stream: "stderr",
							timestamp: Date.now(),
						});
					},
				});
				return;
			}

			if (isInputActive) return;

			// Delete selected widgets
			if (
				(e.key === "Delete" || e.key === "Backspace") &&
				selectedIds.length > 0
			) {
				e.preventDefault();
				push(widgets);
				useWidgetStore.getState().deleteSelectedWidgets();
			}

			// Undo: Ctrl+Z
			if (e.ctrlKey && e.key === "z" && !e.shiftKey) {
				e.preventDefault();
				const previousState = useHistoryStore
					.getState()
					.undo(useWidgetStore.getState().widgets);
				if (previousState) {
					useWidgetStore.getState().loadWidgets(previousState);
				}
			}

			// Redo: Ctrl+Shift+Z or Ctrl+Y
			if (
				(e.ctrlKey && e.shiftKey && e.key === "z") ||
				(e.ctrlKey && e.key === "y")
			) {
				e.preventDefault();
				const nextState = useHistoryStore
					.getState()
					.redo(useWidgetStore.getState().widgets);
				if (nextState) {
					useWidgetStore.getState().loadWidgets(nextState);
				}
			}

			// Duplicate: Ctrl+D
			if (e.ctrlKey && e.key === "d" && selectedIds.length === 1) {
				e.preventDefault();
				push(widgets);
				useWidgetStore.getState().duplicateWidget(selectedIds[0]);
			}

			// Move widgets with arrow keys
			if (
				["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key) &&
				selectedIds.length > 0
			) {
				e.preventDefault();
				const delta = e.shiftKey ? GRID_SIZE : 1;
				selectedIds.forEach((id) => {
					const widget = widgets.find((w) => w.id === id);
					if (widget) {
						let { x, y } = widget.position;
						if (e.key === "ArrowUp") y -= delta;
						if (e.key === "ArrowDown") y += delta;
						if (e.key === "ArrowLeft") x -= delta;
						if (e.key === "ArrowRight") x += delta;
						moveWidget(
							id,
							Math.max(0, Math.min(x, canvasSize.width - widget.size.width)),
							Math.max(0, Math.min(y, canvasSize.height - widget.size.height)),
						);
					}
				});
			}

			// Select all: Ctrl+A
			if (e.ctrlKey && e.key === "a") {
				e.preventDefault();
				// Use selectMultiple (a set operation) instead of toggling each id —
				// toggling would deselect any widgets that were already selected.
				selectMultiple(widgets.map((w) => w.id));
			}

			// Group: Ctrl+G
			if (e.ctrlKey && e.key === "g" && !e.shiftKey && selectedIds.length > 0) {
				e.preventDefault();
				useWidgetStore.getState().groupWidgets();
			}

			// Canvas Controls
			// Toggle Grid: G
			if (e.key === "g" && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
				e.preventDefault();
				toggleGrid();
			}

			// Toggle Snap to Grid: Shift+G
			if (e.key === "G" && e.shiftKey && !e.ctrlKey && !e.metaKey) {
				e.preventDefault();
				toggleGridSnap();
			}

			// Toggle Rulers: R
			if (e.key === "r" && !e.ctrlKey && !e.metaKey) {
				e.preventDefault();
				toggleRulers();
			}

			// Zoom In: Ctrl++
			if ((e.ctrlKey || e.metaKey) && (e.key === "+" || e.key === "=")) {
				e.preventDefault();
				zoomIn();
			}

			// Zoom Out: Ctrl+-
			if ((e.ctrlKey || e.metaKey) && e.key === "-") {
				e.preventDefault();
				zoomOut();
			}

			// Reset Zoom: Ctrl+0
			if ((e.ctrlKey || e.metaKey) && e.key === "0") {
				e.preventDefault();
				resetZoom();
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [selectedIds, widgets, push, moveWidget, selectMultiple, deselectAll, canvasSize, toggleGrid, toggleGridSnap, toggleRulers, zoomIn, zoomOut, resetZoom]);

	// Zoom with mouse wheel
	const handleWheel = useCallback((e: React.WheelEvent) => {
		if (e.ctrlKey || e.metaKey) {
			e.preventDefault();
			if (e.deltaY > 0) {
				zoomOut();
			} else {
				zoomIn();
			}
		}
	}, [zoomIn, zoomOut]);

	// Pan with middle mouse button; marquee-select with left drag on canvas bg
	const handleMouseDown = useCallback((e: React.MouseEvent) => {
		// Clear any stale drag flag from a prior gesture whose click never fired
		// (e.g. a marquee that ended over a widget), so it can't swallow this
		// gesture's deselect click.
		wasDragRef.current = false;
		if (e.button === 1) {
			e.preventDefault();
			setIsPanning(true);
			return;
		}
		if (e.button === 0) {
			// Start marquee only when clicking directly on the canvas background
			const target = e.target as HTMLElement;
			const onCanvasBg =
				target === canvasRef.current ||
				target.dataset.canvasBg === "true";
			if (onCanvasBg && containerRef.current) {
				const rect = containerRef.current.getBoundingClientRect();
				const x = e.clientX - rect.left;
				const y = e.clientY - rect.top;
				const m = { startX: x, startY: y, endX: x, endY: y };
				marqueeRef.current = m;
				setMarquee(m);
			}
		}
	}, []);

	const handleMouseMove = useCallback(
		(e: React.MouseEvent) => {
			if (isPanning) {
				updatePan(e.movementX, e.movementY);
				return;
			}
			if (marqueeRef.current && containerRef.current) {
				const rect = containerRef.current.getBoundingClientRect();
				const updated = { ...marqueeRef.current, endX: e.clientX - rect.left, endY: e.clientY - rect.top };
				marqueeRef.current = updated;
				setMarquee(updated);
			}
		},
		[isPanning, updatePan],
	);

	const handleMouseUp = useCallback(() => {
		setIsPanning(false);
		const currentMarquee = marqueeRef.current;
		if (!currentMarquee) return;

		// Require at least 4px drag to distinguish from a plain click
		const dx = Math.abs(currentMarquee.endX - currentMarquee.startX);
		const dy = Math.abs(currentMarquee.endY - currentMarquee.startY);
		if (dx > 4 || dy > 4) {
			wasDragRef.current = true;
			if (containerRef.current) {
				const containerRect = containerRef.current.getBoundingClientRect();

				// Selection box in absolute screen coords
				const selX1 = Math.min(currentMarquee.startX, currentMarquee.endX) + containerRect.left;
				const selY1 = Math.min(currentMarquee.startY, currentMarquee.endY) + containerRect.top;
				const selX2 = Math.max(currentMarquee.startX, currentMarquee.endX) + containerRect.left;
				const selY2 = Math.max(currentMarquee.startY, currentMarquee.endY) + containerRect.top;

				// DOM-based hit test: query each widget element by its data-widget-id attribute
				// getBoundingClientRect() accounts for all CSS transforms (zoom, pan) automatically
				const hit = widgets
					.filter((w) => w.props.visible !== false)
					.filter((w) => {
						const el = document.querySelector(`[data-widget-id="${w.id}"]`);
						if (!el) return false;
						const r = el.getBoundingClientRect();
						return r.left < selX2 && r.right > selX1 && r.top < selY2 && r.bottom > selY1;
					})
					.map((w) => w.id);

				if (hit.length > 0) {
					selectMultiple(hit);
				} else {
					deselectAll();
				}
			}
		}
		marqueeRef.current = null;
		setMarquee(null);
	}, [widgets, selectMultiple, deselectAll]);

	// Sort widgets by zIndex for proper layering
	const sortedWidgets = [...widgets].sort((a, b) => a.zIndex - b.zIndex);

	return (
		<div
			ref={containerRef}
			className="flex-1 overflow-hidden bg-background-secondary relative"
			onWheel={handleWheel}
			onMouseDown={handleMouseDown}
			onMouseMove={handleMouseMove}
			onMouseUp={handleMouseUp}
			onMouseLeave={handleMouseUp}>
			{/* Canvas Toolbar */}
			<CanvasToolbar />

			{/* Rulers */}
			{rulerSettings.enabled && (
				<>
					<div className="absolute top-10 left-0" style={{ zIndex: 15 }}>
						<RulerComponent
							width={containerSize.width}
							height={28}
							orientation="horizontal"
						/>
					</div>
					<div className="absolute top-10 left-0" style={{ zIndex: 15 }}>
						<RulerComponent
							width={28}
							height={containerSize.height - 40}
							orientation="vertical"
						/>
					</div>
				</>
			)}

			{/* Canvas container with pan and zoom */}
			<div
				className="min-h-full p-8 flex items-center justify-center"
				style={{
					transform: `translate(${zoomSettings.panX}px, ${zoomSettings.panY}px)`,
					paddingTop: rulerSettings.enabled ? "60px" : "32px",
					paddingLeft: rulerSettings.enabled ? "60px" : "32px",
				}}>
				{/* Canvas (design area) */}
				<div
					data-canvas
					data-canvas-bg="true"
					ref={(node) => {
						setNodeRef(node);
						(
							canvasRef as React.MutableRefObject<HTMLDivElement | null>
						).current = node;
					}}
					onClick={handleCanvasClick}
					className={`
            relative overflow-hidden bg-canvas-bg canvas-grid border-2 shadow-xl rounded-lg
            transition-all duration-200
            ${isOver ? "border-python-yellow shadow-python-yellow/20" : "border-canvas-border"}
          `}
					style={{
						width: canvasSize.width,
						height: canvasSize.height,
						transform: `scale(${zoomSettings.level / 100})`,
						transformOrigin: "center center",
					}}>
					{/* Grid Overlay */}
					<GridOverlay
						width={canvasSize.width}
						height={canvasSize.height}
					/>

					{/* Guide Lines */}
					<GuideLines
						width={canvasSize.width}
						height={canvasSize.height}
					/>

					{/* Widgets */}
					{sortedWidgets.map(
						(widget) =>
							widget.props.visible !== false && (
								<WidgetRenderer
									key={widget.id}
									widget={widget}
									isSelected={selectedIds.includes(widget.id)}
								/>
							),
					)}

					{/* Alignment Guides */}
					<AlignmentGuides />

					{/* Empty state */}
					{widgets.length === 0 && (
						<div className="absolute inset-0 flex items-center justify-center pointer-events-none">
							<div className="text-center p-8 bg-surface/80 rounded-xl backdrop-blur-sm">
								<div className="w-16 h-16 mx-auto mb-4 bg-accent-light rounded-full flex items-center justify-center">
									<svg
										className="w-8 h-8 text-python-blue"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor">
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={1.5}
											d="M12 4v16m8-8H4"
										/>
									</svg>
								</div>
								<h3 className="text-lg font-semibold text-foreground mb-2">
									Start Designing
								</h3>
								<p className="text-sm text-foreground-muted max-w-xs">
									Drag widgets from the left panel and drop them here to start
									building your Python GUI
								</p>
								<p className="text-sm text-foreground-muted/70 max-w-xs mt-2 italic">
									Not every application need be a web application
								</p>
							</div>
						</div>
					)}
				</div>
			</div>

			{/* Marquee selection rectangle */}
		{marquee && (
			<div
				className="absolute pointer-events-none border border-python-blue bg-python-blue/10"
				style={{
					left: Math.min(marquee.startX, marquee.endX),
					top: Math.min(marquee.startY, marquee.endY),
					width: Math.abs(marquee.endX - marquee.startX),
					height: Math.abs(marquee.endY - marquee.startY),
					zIndex: 50,
				}}
			/>
		)}

		{/* Zoom Controls */}
			<ZoomControls
				viewportWidth={containerSize.width}
				viewportHeight={containerSize.height}
			/>

			{/* Canvas size indicator */}
			<div className="absolute bottom-3 left-3 flex items-center gap-2 bg-surface/90 backdrop-blur-sm border border-border rounded-lg px-2 py-1 shadow-sm text-xs font-medium text-foreground-muted z-10">
				<span>Size:</span>
				<div className="flex items-center gap-1 group">
					<input
						type="number"
						value={canvasSize.width}
						onChange={(e) => {
							const val = Math.min(
								5000,
								Math.max(1, parseInt(e.target.value) || 1),
							);
							const store = useProjectStore.getState();
							if (activeForm) {
								store.updateFormCanvasSize(activeForm.id, val, canvasSize.height);
							} else {
								store.updateCanvasSize(val, canvasSize.height);
							}
						}}
						className="w-14 bg-transparent text-foreground hover:text-python-blue focus:text-python-blue text-right outline-none transition-colors"
						min={1}
						max={5000}
					/>
					<span className="text-foreground-muted">×</span>
					<input
						type="number"
						value={canvasSize.height}
						onChange={(e) => {
							const val = Math.min(
								5000,
								Math.max(1, parseInt(e.target.value) || 1),
							);
							const store = useProjectStore.getState();
							if (activeForm) {
								store.updateFormCanvasSize(activeForm.id, canvasSize.width, val);
							} else {
								store.updateCanvasSize(canvasSize.width, val);
							}
						}}
						className="w-14 bg-transparent text-foreground hover:text-python-blue focus:text-python-blue outline-none transition-colors"
						min={1}
						max={5000}
					/>
				</div>
			</div>
		</div>
	);
}
