"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import ReactDOM from "react-dom";
import { Minus, X, PanelRight } from "lucide-react";
import { usePanelPopoutStore, PanelId } from "@/lib/stores/panelPopoutStore";

/** Pixels of a panel that can't be moved out of the window. */
const VISIBLE_PART = 120;
const TITLE_HEIGHT = 32;

interface FloatingPanelProps {
	id: PanelId;
	title: string;
	children: React.ReactNode;
}

function FloatingPanelInner({ id, title, children }: FloatingPanelProps) {
	const { panels, dock, move, resize, toggleMinimize, bringToFront } = usePanelPopoutStore();
	const panel = panels[id];
	const { width, height, isMinimized, zIndex } = panel;

	// The title bar always stays within reach, also after the window became smaller.
	const [viewport, setViewport] = useState({ width: window.innerWidth, height: window.innerHeight });
	useEffect(() => {
		const update = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
		window.addEventListener("resize", update);
		return () => window.removeEventListener("resize", update);
	}, []);
	const x = Math.max(0, Math.min(panel.x, viewport.width - VISIBLE_PART));
	const y = Math.max(0, Math.min(panel.y, viewport.height - TITLE_HEIGHT));

	const dragState = useRef<{
		startX: number;
		startY: number;
		originX: number;
		originY: number;
	} | null>(null);

	const resizeState = useRef<{
		startX: number;
		startY: number;
		originW: number;
		originH: number;
	} | null>(null);

	// Track active listeners for cleanup on unmount
	const cleanupFnsRef = useRef<(() => void)[]>([]);

	useEffect(() => {
		return () => {
			cleanupFnsRef.current.forEach((fn) => fn());
			cleanupFnsRef.current = [];
		};
	}, []);

	const handleTitleMouseDown = useCallback(
		(e: React.MouseEvent) => {
			if ((e.target as HTMLElement).closest("button")) return;
			e.preventDefault();
			bringToFront(id);
			dragState.current = {
				startX: e.clientX,
				startY: e.clientY,
				originX: x,
				originY: y,
			};

			const onMove = (ev: MouseEvent) => {
				if (!dragState.current) return;
				const newX = dragState.current.originX + (ev.clientX - dragState.current.startX);
				const newY = dragState.current.originY + (ev.clientY - dragState.current.startY);
				move(
					id,
					Math.max(0, Math.min(newX, window.innerWidth - VISIBLE_PART)),
					Math.max(0, Math.min(newY, window.innerHeight - TITLE_HEIGHT)),
				);
			};

			const cleanup = () => {
				dragState.current = null;
				window.removeEventListener("mousemove", onMove);
				window.removeEventListener("mouseup", onUp);
				cleanupFnsRef.current = cleanupFnsRef.current.filter((fn) => fn !== cleanup);
			};
			cleanupFnsRef.current.push(cleanup);

			const onUp = () => cleanup();

			window.addEventListener("mousemove", onMove);
			window.addEventListener("mouseup", onUp);
		},
		[id, x, y, move, bringToFront],
	);

	const handleResizeMouseDown = useCallback(
		(e: React.MouseEvent) => {
			e.preventDefault();
			e.stopPropagation();
			bringToFront(id);
			resizeState.current = {
				startX: e.clientX,
				startY: e.clientY,
				originW: width,
				originH: height,
			};

			const onMove = (ev: MouseEvent) => {
				if (!resizeState.current) return;
				const newW = Math.max(220, resizeState.current.originW + (ev.clientX - resizeState.current.startX));
				const newH = Math.max(80, resizeState.current.originH + (ev.clientY - resizeState.current.startY));
				resize(id, newW, newH);
			};

			const cleanup = () => {
				resizeState.current = null;
				window.removeEventListener("mousemove", onMove);
				window.removeEventListener("mouseup", onUp);
				cleanupFnsRef.current = cleanupFnsRef.current.filter((fn) => fn !== cleanup);
			};
			cleanupFnsRef.current.push(cleanup);

			const onUp = () => cleanup();

			window.addEventListener("mousemove", onMove);
			window.addEventListener("mouseup", onUp);
		},
		[id, width, height, resize, bringToFront],
	);

	return (
		<div
			onMouseDown={() => bringToFront(id)}
			style={{
				position: "fixed",
				left: x,
				top: y,
				width,
				height: isMinimized ? "auto" : height,
				zIndex,
				minWidth: 220,
			}}
			className="flex flex-col bg-surface border border-border rounded-lg shadow-2xl overflow-hidden"
		>
			{/* Title bar — drag handle */}
			<div
				onMouseDown={handleTitleMouseDown}
				className="flex items-center justify-between px-3 py-1.5 bg-surface-hover border-b border-border cursor-grab active:cursor-grabbing shrink-0 select-none"
			>
				<span className="text-xs font-semibold text-foreground-muted uppercase tracking-wide truncate">
					{title}
				</span>
				<div className="flex items-center gap-0.5 ml-2 shrink-0">
					<button
						onClick={() => toggleMinimize(id)}
						title={isMinimized ? "Restore" : "Minimize"}
						className="p-1 rounded hover:bg-surface text-foreground-muted hover:text-foreground transition-colors"
					>
						<Minus className="w-3 h-3" />
					</button>
					<button
						onClick={() => dock(id)}
						title="Dock to sidebar"
						className="p-1 rounded hover:bg-surface text-foreground-muted hover:text-foreground transition-colors"
					>
						<PanelRight className="w-3 h-3" />
					</button>
					<button
						onClick={() => dock(id)}
						title="Close"
						className="p-1 rounded hover:bg-red-500/20 text-foreground-muted hover:text-red-400 transition-colors"
					>
						<X className="w-3 h-3" />
					</button>
				</div>
			</div>

			{/* Panel content */}
			{!isMinimized && (
				<div className="flex-1 overflow-auto relative">
					{children}
				</div>
			)}

			{/* Bottom-right resize handle */}
			{!isMinimized && (
				<div
					onMouseDown={handleResizeMouseDown}
					className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize z-10"
					style={{
						background:
							"linear-gradient(135deg, transparent 50%, color-mix(in srgb, var(--foreground-muted) 40%, transparent) 50%)",
					}}
				/>
			)}
		</div>
	);
}

export function FloatingPanel(props: FloatingPanelProps) {
	const [mounted, setMounted] = useState(false);
	useEffect(() => {
		setMounted(true);
	}, []);

	if (!mounted) return null;
	return ReactDOM.createPortal(<FloatingPanelInner {...props} />, document.body);
}
