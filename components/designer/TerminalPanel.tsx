"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import { Terminal, Trash2, X, Loader2, FolderOpen } from "lucide-react";
import { useExecutionStore } from "@/lib/stores";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import { useProjectStore } from "@/lib/stores/projectStore";
import { executeTerminalCommand } from "@/lib/terminalClient";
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
	} = useExecutionStore();

	const { nodes } = useFileSystemStore();
	const { currentProject } = useProjectStore();

	const containerRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const isAtBottomRef = useRef(true);
	const [isResizing, setIsResizing] = useState(false);

	// Interactive terminal state
	const [commandInput, setCommandInput] = useState("");
	const [commandHistory, setCommandHistory] = useState<string[]>([]);
	const [historyIndex, setHistoryIndex] = useState(-1);
	const [workingDirectory, setWorkingDirectory] = useState<string | undefined>(undefined);
	const [previousDirectory, setPreviousDirectory] = useState<string | undefined>(undefined);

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

	// Set working directory to project temp directory when terminal opens
	useEffect(() => {
		if (!isTerminalOpen) return;

		const setupWorkingDirectory = async () => {
			try {
				const projectFiles = gatherProjectFiles();

				// Only create temp directory if we have project files
				if (projectFiles.length === 0) {
					setWorkingDirectory(undefined);
					return;
				}

				const response = await fetch("/api/project/temp-directory", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						files: projectFiles,
						projectName: currentProject.name || "project",
					}),
				});

				if (!response.ok) {
					console.error("Failed to create project temp directory");
					setWorkingDirectory(undefined);
					return;
				}

				const data = await response.json();
				if (data.success && data.directory) {
					setWorkingDirectory(data.directory);

					// Log the working directory
					appendOutput({
						text: `Working directory: ${data.directory}\n`,
						stream: "system",
						timestamp: Date.now(),
					});
				}
			} catch (error) {
				console.error("Error setting up working directory:", error);
				setWorkingDirectory(undefined);
			}
		};

		setupWorkingDirectory();
	}, [isTerminalOpen, currentProject.name, nodes, appendOutput]);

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

			// Check if it's a cd command to update working directory
			const cdMatch = command.trim().match(/^cd(\s+(.+))?$/);
			if (cdMatch) {
				const targetPath = cdMatch[2]?.trim();

				// If no path specified, just stay in current directory
				if (!targetPath) {
					appendOutput({
						text: `Current directory: ${workingDirectory || '/'}\n`,
						stream: "system",
						timestamp: Date.now(),
					});
					setStatus("idle");
					return;
				}

				let newDir: string;

				// Handle different cd patterns
				if (targetPath === '-') {
					// Previous directory
					if (previousDirectory) {
						newDir = previousDirectory;
					} else {
						appendOutput({
							text: `cd: OLDPWD not set\n`,
							stream: "stderr",
							timestamp: Date.now(),
						});
						setStatus("idle");
						return;
					}
				} else if (targetPath.startsWith('/')) {
					// Absolute path
					newDir = targetPath;
				} else if (targetPath === '..') {
					// Parent directory
					if (workingDirectory) {
						const parts = workingDirectory.split('/').filter(p => p);
						parts.pop();
						newDir = parts.length > 0 ? '/' + parts.join('/') : '/';
					} else {
						newDir = '/';
					}
				} else if (targetPath.startsWith('../')) {
					// Relative path with ..
					if (workingDirectory) {
						let currentPath = workingDirectory;
						const pathParts = targetPath.split('/');

						for (const part of pathParts) {
							if (part === '..') {
								const parts = currentPath.split('/').filter(p => p);
								parts.pop();
								currentPath = parts.length > 0 ? '/' + parts.join('/') : '/';
							} else if (part && part !== '.') {
								currentPath = `${currentPath}/${part}`;
							}
						}

						newDir = currentPath;
					} else {
						newDir = '/';
					}
				} else {
					// Relative path
					if (workingDirectory) {
						newDir = `${workingDirectory}/${targetPath}`.replace(/\/+/g, '/');
					} else {
						newDir = `/${targetPath}`;
					}
				}

				// Normalize path (remove trailing slash unless it's root)
				newDir = newDir === '/' ? '/' : newDir.replace(/\/$/, '');

				// Save previous directory
				if (workingDirectory) {
					setPreviousDirectory(workingDirectory);
				}

				// Update working directory state
				setWorkingDirectory(newDir);

				appendOutput({
					text: `${newDir}\n`,
					stream: "stdout",
					timestamp: Date.now(),
				});

				setStatus("idle");
				setTimeout(() => inputRef.current?.focus(), 50);
				return;
			}

			// Set status to running
			setStatus("running");
			startExecution(`terminal-${Date.now()}`);

			try {
				await executeTerminalCommand(
					command,
					workingDirectory,
					{
						onStarted: () => {
							// Command started successfully
						},
						onOutput: (line) => {
							appendOutput(line);
						},
						onExit: (exitCode) => {
							completeExecution(exitCode);
							setTimeout(() => inputRef.current?.focus(), 50);
						},
						onError: (message) => {
							appendOutput({
								text: `Error: ${message}`,
								stream: "stderr",
								timestamp: Date.now(),
							});
							setStatus("error");
							setTimeout(() => inputRef.current?.focus(), 50);
						},
					}
				);
			} catch (error) {
				appendOutput({
					text: `Failed to execute command: ${error}`,
					stream: "stderr",
					timestamp: Date.now(),
				});
				setStatus("error");
			}
		},
		[
			workingDirectory,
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
					{workingDirectory && (
						<>
							<span className="text-foreground-muted">•</span>
							<div className="flex items-center gap-1 text-xs text-foreground-muted">
								<FolderOpen className="w-3 h-3" />
								<span>{currentProject.name || "Project"}</span>
							</div>
						</>
					)}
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
			<div className="border-t border-border px-3 py-2 bg-surface shrink-0 z-10" style={{ paddingBottom: '60px' }}>
				<div className="flex items-center gap-2 font-mono text-xs">
					<span className="text-python-blue font-semibold select-none">$</span>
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
