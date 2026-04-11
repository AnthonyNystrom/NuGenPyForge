"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { Terminal, Code, X } from "lucide-react";
import { useExecutionStore } from "@/lib/stores";
import { TerminalPanel } from "./TerminalPanel";
import { ReplPanel } from "./ReplPanel";
import { cn } from "@/lib/utils";

type BottomPanelTab = "terminal" | "repl";

export function BottomPanel() {
	const { isTerminalOpen, terminalHeight, setTerminalHeight, closeTerminal } =
		useExecutionStore();
	const [activeTab, setActiveTab] = useState<BottomPanelTab>("terminal");
	const [isResizing, setIsResizing] = useState(false);

	// Cleanup refs for resize listeners (prevent leaks on unmount)
	const cleanupFnsRef = useRef<(() => void)[]>([]);

	useEffect(() => {
		return () => {
			cleanupFnsRef.current.forEach((fn) => fn());
			cleanupFnsRef.current = [];
		};
	}, []);

	const startResize = useCallback(
		(e: React.MouseEvent) => {
			e.preventDefault();
			setIsResizing(true);

			const startY = e.clientY;
			const startHeight = terminalHeight;

			const onMouseMove = (e: MouseEvent) => {
				const delta = startY - e.clientY;
				const newHeight = Math.min(Math.max(startHeight + delta, 150), 800);
				setTerminalHeight(newHeight);
			};

			const cleanup = () => {
				setIsResizing(false);
				window.removeEventListener("mousemove", onMouseMove);
				window.removeEventListener("mouseup", onMouseUp);
				cleanupFnsRef.current = cleanupFnsRef.current.filter((fn) => fn !== cleanup);
			};
			cleanupFnsRef.current.push(cleanup);
			const onMouseUp = () => cleanup();

			window.addEventListener("mousemove", onMouseMove);
			window.addEventListener("mouseup", onMouseUp);
		},
		[terminalHeight, setTerminalHeight]
	);

	if (!isTerminalOpen) {
		return null;
	}

	return (
		<div
			className="border-t border-border bg-background flex flex-col shrink-0"
			style={{ height: terminalHeight }}
		>
			{/* Resize Handle */}
			<div
				className={cn(
					"h-1 cursor-row-resize bg-border hover:bg-python-blue transition-colors",
					isResizing && "bg-python-blue"
				)}
				onMouseDown={startResize}
			/>

			{/* Tab Bar */}
			<div className="flex items-center justify-between bg-surface border-b border-border px-2">
				<div className="flex items-center gap-1">
					<button
						onClick={() => setActiveTab("terminal")}
						className={cn(
							"flex items-center gap-2 px-3 py-2 text-xs font-medium transition-colors",
							activeTab === "terminal"
								? "text-foreground border-b-2 border-python-blue"
								: "text-foreground-muted hover:text-foreground"
						)}
					>
						<Terminal className="w-3.5 h-3.5" />
						Terminal
					</button>
					<button
						onClick={() => setActiveTab("repl")}
						className={cn(
							"flex items-center gap-2 px-3 py-2 text-xs font-medium transition-colors",
							activeTab === "repl"
								? "text-foreground border-b-2 border-python-blue"
								: "text-foreground-muted hover:text-foreground"
						)}
					>
						<Code className="w-3.5 h-3.5" />
						Python REPL
					</button>
				</div>
				<button
					onClick={closeTerminal}
					className="p-1 hover:bg-surface-hover rounded transition-colors"
					title="Close Panel"
				>
					<X className="w-4 h-4 text-foreground-muted" />
				</button>
			</div>

			{/* Panel Content */}
			<div className="flex-1 overflow-hidden">
				{activeTab === "terminal" && <TerminalPanel hideHeader />}
				{activeTab === "repl" && <ReplPanel />}
			</div>
		</div>
	);
}
