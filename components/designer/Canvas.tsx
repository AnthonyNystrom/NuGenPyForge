"use client";

import React, { useRef, useState, useCallback, useEffect, useId, useLayoutEffect, useMemo } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
	useWidgetStore,
	useProjectStore,
	useHistoryStore,
} from "@/lib/stores";
import { useCanvasStore } from "@/lib/stores/canvasStore";
import { WidgetRenderer } from "../widgets/WidgetRenderer";
import { syncWidgetsToFileSystem, loadWidgetsFromFileSystem } from "@/lib/widgetSync";
import { useCanvasToolsStore } from "@/lib/stores/canvasToolsStore";
import { AlignmentGuides } from "./AlignmentGuides";
import { GridOverlay } from "./canvas/GridOverlay";
import { RULER_SIZE, RulerComponent } from "./canvas/RulerComponent";
import { GuideLines } from "./canvas/GuideLines";
import { ZoomControls } from "./canvas/ZoomControls";
import { CanvasToolbar } from "./canvas/CanvasToolbar";
import { readableOn, withReadableText } from "@/lib/generators/backdrop";
import { dragGuide } from "@/lib/guideDrag";
import { findProjectNode } from "@/lib/projectFiles";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import { titleInCode } from "@/lib/windowTitle";
import { recordHistory, redoEdit, undoEdit } from "@/lib/widgetActions";
import { NumberField } from "@/components/ui/NumberField";
import { Magnet } from "lucide-react";

const BIG_NUDGE = 10;
/** Height of the bar above the canvas. */
const TOOLBAR_HEIGHT = 40;
/** Title bar drawn above the design area, in design pixels. */
const TITLE_BAR_HEIGHT = 28;

/** True while keys belong to a text field, the code editor or an open dialog. */
function isTypingElsewhere(): boolean {
	// A dialog doesn't always have the focus while it is open.
	if (document.querySelector("[role='dialog'], .fixed.inset-0")) return true;
	const el = document.activeElement as HTMLElement | null;
	if (!el || el === document.body) return false;
	return (
		el.isContentEditable ||
		// Monaco may use a plain element for input, so match its container too.
		el.closest("input, textarea, select, .monaco-editor") !== null
	);
}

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

	// Use new canvas tools store for zoom, pan, grid, rulers, and guides
	const {
		zoomSettings,
		rulerSettings,
		zoomIn,
		zoomOut,
		updatePan,
	} = useCanvasToolsStore();
	const { showGuides, toggleGuides } = useCanvasStore();

	const { widgets, selectedIds, deselectAll, selectMultiple } = useWidgetStore();
	const { currentProject, activeFormId } = useProjectStore();

	// Derive active form's canvas size (falls back to project-level canvasSize)
	const activeForm = useMemo(() => {
		return (currentProject.forms || []).find((f) => f.id === activeFormId);
	}, [currentProject.forms, activeFormId]);
	const canvasSize = activeForm?.canvasSize ?? currentProject.canvasSize;

	// The split view can show two canvases, so the drop target needs its own id
	// and tells the drop handler which element to measure against.
	const { setNodeRef, isOver } = useDroppable({
		id: `canvas-${useId()}`,
		data: { type: "canvas", getElement: () => canvasRef.current },
	});

	// Load widgets from file system when Canvas mounts or form switches
	const projectId = currentProject.id;
	useEffect(() => {
		// Undo steps and selection belong to one form; keep them when only the tab changed.
		if (useHistoryStore.getState().setScope(`${projectId}:${activeFormId}`)) {
			useWidgetStore.getState().deselectAll();
		}
		loadWidgetsFromFileSystem();
	}, [projectId, activeFormId]);

	// Sync widget and canvas size changes to file system automatically
	useEffect(() => {
		syncWidgetsToFileSystem();
	}, [widgets, canvasSize]);

	// Track container size for zoom-to-fit and the rulers
	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;
		const observer = new ResizeObserver(() =>
			setContainerSize({ width: container.clientWidth, height: container.clientHeight }),
		);
		observer.observe(container);
		return () => observer.disconnect();
	}, []);

	// The rulers start where the design area really is on the screen.
	const [origin, setOrigin] = useState({ x: 0, y: 0 });
	useLayoutEffect(() => {
		const canvas = canvasRef.current?.getBoundingClientRect();
		const container = containerRef.current?.getBoundingClientRect();
		if (!canvas || !container) return;
		const x = canvas.left - container.left;
		const y = canvas.top - container.top;
		setOrigin((old) => (old.x === x && old.y === y ? old : { x, y }));
	}, [zoomSettings, rulerSettings.enabled, containerSize, canvasSize]);

	const startGuide = (type: "horizontal" | "vertical") => (e: React.MouseEvent) => {
		if (e.button !== 0 || !canvasRef.current) return;
		e.stopPropagation();
		e.preventDefault();
		dragGuide(useCanvasToolsStore.getState().addGuide(type, -RULER_SIZE), type, canvasRef.current);
	};

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			// defaultPrevented: another canvas (split view) already handled this key.
			if (e.defaultPrevented || e.altKey || isTypingElsewhere()) return;

			const store = useWidgetStore.getState();
			const tools = useCanvasToolsStore.getState();
			const { selectedIds } = store;
			const hasSelection = selectedIds.length > 0;
			const key = e.key.toLowerCase();

			const edit = (change: () => void) => {
				if (!hasSelection) return;
				recordHistory();
				change();
			};

			const withModifier: Record<string, () => void> = {
				z: () => (e.shiftKey ? redoEdit() : undoEdit()),
				y: redoEdit,
				d: () => edit(() => store.duplicateWidgets(selectedIds)),
				a: () => store.selectMultiple(store.widgets.map((w) => w.id)),
				g: () => edit(e.shiftKey ? store.ungroupWidgets : store.groupWidgets),
				"+": tools.zoomIn,
				"=": tools.zoomIn,
				"-": tools.zoomOut,
				"0": tools.resetZoom,
			};
			const plain: Record<string, () => void> = {
				g: () => (e.shiftKey ? tools.toggleGridSnap() : tools.toggleGrid()),
				r: tools.toggleRulers,
			};
			if (hasSelection) {
				const nudge = (dx: number, dy: number) => () => {
					const step = e.shiftKey ? BIG_NUDGE : 1;
					const project = useProjectStore.getState();
					recordHistory(`nudge:${selectedIds.join()}`);
					store.nudgeWidgets(
						selectedIds,
						dx * step,
						dy * step,
						project.getActiveForm()?.canvasSize ?? project.currentProject.canvasSize,
					);
				};
				plain.arrowup = nudge(0, -1);
				plain.arrowdown = nudge(0, 1);
				plain.arrowleft = nudge(-1, 0);
				plain.arrowright = nudge(1, 0);
				plain.delete = plain.backspace = () => edit(store.deleteSelectedWidgets);
				plain.escape = store.deselectAll;
			}

			const action = (e.ctrlKey || e.metaKey ? withModifier : plain)[key];
			if (!action) return;
			e.preventDefault();
			action();
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, []);

	// Zoom with Ctrl/Cmd + wheel. React's wheel listeners are passive, so the
	// browser's own page zoom can only be prevented from a native listener.
	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;
		const handleWheel = (e: WheelEvent) => {
			if (!e.ctrlKey && !e.metaKey) return;
			e.preventDefault();
			if (e.deltaY > 0) zoomOut();
			else zoomIn();
		};
		container.addEventListener("wheel", handleWheel, { passive: false });
		return () => container.removeEventListener("wheel", handleWheel);
	}, [zoomIn, zoomOut]);

	// Pan with middle mouse button; marquee-select with left drag on canvas bg
	const handleMouseDown = useCallback((e: React.MouseEvent) => {
		if (e.button === 1) {
			e.preventDefault();
			setIsPanning(true);
			return;
		}
		if (e.button === 0) {
			// Finish what is being typed in a panel while its widget is still selected.
			if (!containerRef.current?.contains(document.activeElement)) (document.activeElement as HTMLElement | null)?.blur();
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
						const el = containerRef.current?.querySelector(`[data-widget-id="${w.id}"]`);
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
		} else {
			deselectAll(); // plain click on the background
		}
		marqueeRef.current = null;
		setMarquee(null);
	}, [widgets, selectMultiple, deselectAll]);

	const resizeCanvas = (width: number, height: number) => {
		const store = useProjectStore.getState();
		if (activeForm) store.updateFormCanvasSize(activeForm.id, width, height);
		else store.updateCanvasSize(width, height);
	};

	// The design area has the color of the window that will run, whatever the
	// theme of the designer, so that text looks as readable as it will be.
	const isKivy = currentProject.framework === "kivy";
	const windowColor = useMemo(
		() => withReadableText(widgets, isKivy ? "#ffffff" : "#000000").ground ?? (isKivy ? "#000000" : "#f0f0f0"),
		[widgets, isKivy],
	);

	const isLightWindow = readableOn(windowColor) === "#000000";
	// The title is the user's to change in the code, so it is read from there.
	const formCode = useFileSystemStore(() => activeForm && findProjectNode(activeForm.pyFileName)?.content);
	const windowTitle =
		(activeForm && titleInCode(currentProject.framework, activeForm, formCode)) ??
		(activeForm && !activeForm.isMain ? activeForm.name : currentProject.name);

	// Sort widgets by zIndex for proper layering
	const sortedWidgets = [...widgets].sort((a, b) => a.zIndex - b.zIndex);

	return (
		<div
			ref={containerRef}
			className="flex-1 overflow-hidden bg-background-secondary relative"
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
							length={containerSize.width}
							orientation="horizontal"
							origin={origin.x}
							onMouseDown={startGuide("horizontal")}
						/>
					</div>
					<div className="absolute top-10 left-0" style={{ zIndex: 15 }}>
						<RulerComponent
							length={containerSize.height - TOOLBAR_HEIGHT}
							orientation="vertical"
							origin={origin.y - TOOLBAR_HEIGHT}
							onMouseDown={startGuide("vertical")}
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
				{/* The window that will run: its title bar and the design area */}
				<div
					className={`shrink-0 overflow-hidden rounded-t-lg ring-2 shadow-xl transition-shadow duration-200 ${
						isOver ? "ring-python-yellow shadow-python-yellow/20" : "ring-canvas-border"
					}`}
					style={{ transform: `scale(${zoomSettings.level / 100})`, transformOrigin: "center center" }}>
					<div
						data-canvas-bg="true"
						className="flex items-center gap-1.5 px-3 select-none"
						style={{
							width: canvasSize.width,
							height: TITLE_BAR_HEIGHT,
							backgroundColor: isLightWindow ? "#d6d9de" : "#374151",
							color: isLightWindow ? "#374151" : "#e5e7eb",
						}}>
						{[0, 1, 2].map((dot) => (
							<span key={dot} className="w-2.5 h-2.5 shrink-0 rounded-full bg-current opacity-30 pointer-events-none" />
						))}
						{/* As wide as the dots on the right, so that the title is in the middle */}
						<span className="flex-1 min-w-0 truncate text-center text-xs font-medium pr-[42px] pointer-events-none">
							{windowTitle}
						</span>
					</div>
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
						className="relative overflow-hidden canvas-grid"
						style={{
							width: canvasSize.width,
							height: canvasSize.height,
							backgroundColor: windowColor,
							color: readableOn(windowColor),
							colorScheme: "light",
							["--canvas-grid" as string]: isLightWindow ? "#e0e4ea" : "#334155",
						}}>
						{/* Grid Overlay */}
						<GridOverlay
							width={canvasSize.width}
							height={canvasSize.height}
						/>

						{/* Guide Lines */}
						<GuideLines />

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
								<div className="text-center p-8 bg-surface/95 rounded-xl backdrop-blur-sm">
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
				canvasSize={{ width: canvasSize.width, height: canvasSize.height + TITLE_BAR_HEIGHT }}
				viewportWidth={containerSize.width}
				viewportHeight={containerSize.height}
			/>

			{/* Canvas size indicator */}
			<div style={{ left: rulerSettings.enabled ? RULER_SIZE + 12 : 12 }}
				className="absolute bottom-3 flex items-center gap-2 bg-surface/90 backdrop-blur-sm border border-border rounded-lg px-2 py-1 shadow-sm text-xs font-medium text-foreground-muted z-10">
				<span>Size:</span>
				<div className="flex items-center gap-1 group">
					<NumberField
						value={canvasSize.width}
						onCommit={(width) => resizeCanvas(width, canvasSize.height)}
						className="w-14 bg-transparent text-foreground hover:text-python-blue focus:text-python-blue text-right outline-none transition-colors"
						aria-label="Canvas width"
						min={1}
						max={5000}
					/>
					<span className="text-foreground-muted">×</span>
					<NumberField
						value={canvasSize.height}
						onCommit={(height) => resizeCanvas(canvasSize.width, height)}
						className="w-14 bg-transparent text-foreground hover:text-python-blue focus:text-python-blue outline-none transition-colors"
						aria-label="Canvas height"
						min={1}
						max={5000}
					/>
				</div>
				<button
					type="button"
					onClick={toggleGuides}
					aria-pressed={showGuides}
					title={showGuides ? "Hide alignment guides" : "Show alignment guides"}
					className={`p-1 rounded transition-colors ${showGuides ? "text-python-blue" : "hover:bg-surface-hover"}`}>
					<Magnet className="w-3.5 h-3.5" />
				</button>
			</div>
		</div>
	);
}
