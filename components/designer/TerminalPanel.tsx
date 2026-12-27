"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import { Terminal, Trash2, X, Loader2, FolderOpen } from "lucide-react";
import { useExecutionStore } from "@/lib/stores";
import { useProjectStore } from "@/lib/stores/projectStore";
import { executeTerminalCommand, syncProjectDirectory } from "@/lib/terminalClient";
import { gatherProjectFiles } from "@/lib/projectInitializer";
import { cn } from "@/lib/utils";

interface TerminalPanelProps {
	hideHeader?: boolean;
}

export function TerminalPanel({ hideHeader = false }: TerminalPanelProps = {}) {
	const {
		isTerminalOpen,
		outputLines,
		status,
		exitCode,
		terminalHeight,
		setTerminalHeight,
		clearOutput,
		closeTerminal,
		appendOutput,
		startExecution,
		completeExecution,
		setStatus,
		terminalLocation: location,
		setTerminalLocation,
	} = useExecutionStore();

	const { currentProject } = useProjectStore();

	const containerRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const isAtBottomRef = useRef(true);
	const [isResizing, setIsResizing] = useState(false);

	// Interactive terminal state
	const [commandInput, setCommandInput] = useState("");
	const [commandHistory, setCommandHistory] = useState<string[]>([]);
	const [historyIndex, setHistoryIndex] = useState(-1);
	// Opening another project starts in that project's folder again
	const workingDirectory = location?.projectId === currentProject.id ? location.cwd : undefined;

	// Auto-scroll to bottom when new output arrives
	useEffect(() => {
		if (isAtBottomRef.current && containerRef.current) {
			containerRef.current.scrollTop = containerRef.current.scrollHeight;
		}
	}, [outputLines.length]);

	// Auto-focus input when terminal opens
	useEffect(() => {
		if (isTerminalOpen && inputRef.current) {
			// Small delay to ensure the terminal is fully rendered
			setTimeout(() => {
				inputRef.current?.focus();
			}, 100);
		}
	}, [isTerminalOpen]);

	const handleScroll = () => {
		if (!containerRef.current) return;
		const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
		isAtBottomRef.current = scrollHeight - scrollTop - clientHeight < 50;
	};

	// Execute shell command
	const executeCommand = useCallback(
		async (command: string) => {
			if (!command.trim()) return;

			// Add command to history
			setCommandHistory((prev) => [...prev, command]);
			setHistoryIndex(-1);

			// Display command in output
			appendOutput({
				text: `$ ${command}`,
				stream: "system",
				timestamp: Date.now(),
			});

			// Clear input
			setCommandInput("");

			// The id arrives with onStarted; until then there's nothing to stop
			setStatus("running");
			const refocus = () =>
				setTimeout(() => {
					// Not when the user has moved on to another part of the window meanwhile
					if (document.activeElement === document.body) inputRef.current?.focus();
				}, 50);
			const fail = (message: string) => {
				appendOutput({ text: `Error: ${message}`, stream: "stderr", timestamp: Date.now() });
				setStatus("error");
				refocus();
			};

			// Bring the project's folder on disk up to date before every command
			const project = useProjectStore.getState().currentProject;
			const files = gatherProjectFiles();
			let projectDirectory: string | undefined;
			if (files.length > 0) {
				try {
					projectDirectory = await syncProjectDirectory(project.id, files);
				} catch (error) {
					fail(error instanceof Error ? error.message : "Could not write the project files");
					return;
				}
			}

			const cwd = workingDirectory ?? projectDirectory;

			// Each command runs in a new shell, which doesn't know the previous folder
			let toRun = command;
			let runIn = cwd;
			if (command.trim() === "cd -") {
				if (!location?.previous) {
					fail("cd: no previous directory");
					return;
				}
				toRun = "pwd";
				runIn = location.previous;
			}

			await executeTerminalCommand(toRun, runIn, {
				onStarted: (processId) => startExecution(processId),
				onOutput: appendOutput,
				onExit: (exitCode, { processId, cwd: newCwd }) => {
					completeExecution(exitCode, processId);
					if (newCwd && newCwd !== cwd) {
						setTerminalLocation({ projectId: project.id, cwd: newCwd, previous: cwd });
					}
					refocus();
				},
				onError: fail,
			});
		},
		[
			workingDirectory,
			location,
			setTerminalLocation,
			appendOutput,
			setStatus,
			startExecution,
			completeExecution,
		]
	);

	// Handle keyboard shortcuts in command input
	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent<HTMLInputElement>) => {
			if (e.key === "Enter") {
				e.preventDefault();
				executeCommand(commandInput);
			} else if (e.key === "ArrowUp") {
				e.preventDefault();
				if (commandHistory.length === 0) return;

				const newIndex =
					historyIndex === -1
						? commandHistory.length - 1
						: Math.max(0, historyIndex - 1);
				setHistoryIndex(newIndex);
				setCommandInput(commandHistory[newIndex]);
			} else if (e.key === "ArrowDown") {
				e.preventDefault();
				if (historyIndex === -1) return;

				const newIndex = historyIndex + 1;
				if (newIndex >= commandHistory.length) {
					setHistoryIndex(-1);
					setCommandInput("");
				} else {
					setHistoryIndex(newIndex);
					setCommandInput(commandHistory[newIndex]);
				}
			}
		},
		[commandInput, commandHistory, historyIndex, executeCommand]
	);

	// Resize handling
	const startResize = useCallback(
		(e: React.MouseEvent) => {
			e.preventDefault();
			setIsResizing(true);

			const startY = e.clientY;
			const startHeight = terminalHeight;

			const onMouseMove = (e: MouseEvent) => {
				const delta = startY - e.clientY;
				const newHeight = Math.min(
					Math.max(startHeight + delta, 100),
					window.innerHeight * 0.6,
				);
				setTerminalHeight(newHeight);
			};

			const onMouseUp = () => {
				setIsResizing(false);
				window.removeEventListener("mousemove", onMouseMove);
				window.removeEventListener("mouseup", onMouseUp);
			};

			window.addEventListener("mousemove", onMouseMove);
			window.addEventListener("mouseup", onMouseUp);
		},
		[terminalHeight, setTerminalHeight],
	);

	// When used standalone (not in BottomPanel), hide if not open
	if (!hideHeader && !isTerminalOpen) return null;

	return (
		<div
			className={cn(
				"flex flex-col relative",
				hideHeader
					? "h-full bg-background"
					: "border-t border-border bg-background-secondary z-40"
			)}
			style={hideHeader ? undefined : { height: terminalHeight, minHeight: 100 }}>
			{/* Resize Handle - only show when standalone */}
			{!hideHeader && (
				<div
					className={cn(
						"h-1 cursor-row-resize transition-colors shrink-0",
						isResizing
							? "bg-python-blue"
							: "bg-border hover:bg-python-blue/50",
					)}
					onMouseDown={startResize}
				/>
			)}

			{/* Header - only show when standalone */}
			{!hideHeader && (
				<div className="flex items-center justify-between px-4 py-2 border-b border-border shrink-0">
				<div className="flex items-center gap-2">
					<Terminal className="w-4 h-4 text-python-yellow" />
					<span className="text-sm font-semibold text-foreground">Terminal</span>
					<span className="text-foreground-muted">•</span>
					<div
						className="flex items-center gap-1 text-xs text-foreground-muted"
						title={workingDirectory ?? "Project folder"}>
						<FolderOpen className="w-3 h-3" />
						<span>{workingDirectory ?? (currentProject.name || "Project")}</span>
					</div>
					{status === "running" && (
						<Loader2 className="w-3 h-3 animate-spin text-python-blue" />
					)}
					{status === "completed" && exitCode === 0 && (
						<span className="text-xs bg-green-500/20 text-green-600 dark:text-green-400 px-1.5 py-0.5 rounded">
							Exit: 0
						</span>
					)}
					{status === "completed" && exitCode !== null && exitCode !== 0 && (
						<span className="text-xs bg-red-500/20 text-red-600 dark:text-red-400 px-1.5 py-0.5 rounded">
							Exit: {exitCode}
						</span>
					)}
					{status === "error" && (
						<span className="text-xs bg-red-500/20 text-red-600 dark:text-red-400 px-1.5 py-0.5 rounded">
							Error
						</span>
					)}
					{status === "killed" && (
						<span className="text-xs bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 px-1.5 py-0.5 rounded">
							Killed
						</span>
					)}
				</div>
				<div className="flex items-center gap-1">
					<button
						onClick={clearOutput}
						title="Clear output"
						className="p-1.5 rounded hover:bg-surface-hover transition-colors text-foreground-muted hover:text-foreground">
						<Trash2 className="w-3.5 h-3.5" />
					</button>
					<button
						onClick={closeTerminal}
						title="Close terminal"
						className="p-1.5 rounded hover:bg-surface-hover transition-colors text-foreground-muted hover:text-foreground">
						<X className="w-3.5 h-3.5" />
					</button>
				</div>
			</div>
			)}

			{hideHeader && outputLines.length > 0 && (
				<button
					onClick={clearOutput}
					title="Clear output"
					className="absolute top-1 right-4 z-10 p-1.5 rounded bg-background-secondary/80 hover:bg-surface-hover transition-colors text-foreground-muted hover:text-foreground">
					<Trash2 className="w-3.5 h-3.5" />
				</button>
			)}

			{/* Output Area */}
			<div
				ref={containerRef}
				onScroll={handleScroll}
				className="flex-1 overflow-auto p-3 font-mono text-xs leading-5">
				{outputLines.length === 0 && status === "idle" && (
					<span className="text-foreground-muted italic">
						Type a command below or run your code to see output here...
					</span>
				)}
				{outputLines.map((line, i) => (
					<div
						key={i}
						className={cn(
							"whitespace-pre-wrap break-all",
							line.stream === "stderr" &&
								"text-red-600 dark:text-red-400",
							line.stream === "system" &&
								"text-foreground-muted italic",
							line.stream === "stdout" && "text-foreground",
						)}>
						{line.text}
					</div>
				))}
			</div>

			{/* Command Input */}
			<div className="border-t border-border px-3 py-2 bg-surface shrink-0 z-10">
				<div className="flex items-center gap-2 font-mono text-xs">
					<span
						className="text-python-blue font-semibold select-none"
						title={workingDirectory ?? "Project folder"}>
						{workingDirectory?.split(/[\\/]/).pop() || currentProject.name || "project"} $
					</span>
					<input
						ref={inputRef}
						type="text"
						value={commandInput}
						onChange={(e) => setCommandInput(e.target.value)}
						onKeyDown={handleKeyDown}
						placeholder="Type a command (e.g., ls, pwd, python --version)..."
						disabled={status === "running"}
						className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-foreground-muted disabled:opacity-50 disabled:cursor-not-allowed min-h-[20px] cursor-text"
						autoComplete="off"
						spellCheck="false"
					/>
				</div>
				<div className="flex items-center gap-2 mt-1 text-[10px] text-foreground-muted select-none">
					<span>↑↓ Navigate history</span>
					<span>•</span>
					<span>Enter to execute</span>
				</div>
			</div>
		</div>
	);
}
