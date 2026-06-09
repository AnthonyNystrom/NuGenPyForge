"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { toast } from "@/components/ui/Toast";
import {
	Save,
	FolderOpen,
	Download,
	FileUp,
	LogOut,
	Undo2,
	Redo2,
	Trash2,
	Copy,
	Sun,
	Moon,
	Monitor,
	HelpCircle,
	Settings,
	Palette,
	Github,
	Play,
	Square,
	RefreshCw,
	Terminal,
	ChevronDown,
	FileCode,
	Bot,
	ImageIcon,
} from "lucide-react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
	DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { useTheme } from "@/components/providers";
import {
	useWidgetStore,
	useProjectStore,
	useHistoryStore,
	useCodeEditorStore,
	useExecutionStore,
} from "@/lib/stores";
import { Framework } from "@/lib/types";
import {
	DocsModal,
	ProjectSettingsModal,
	LLMSettingsModal,
	MissingDependencyModal,
	NewProjectModal,
} from "@/components/modals";
import type { ProjectSettings } from "@/components/modals/NewProjectModal";
import { ThemeEditorModal } from "@/components/modals/ThemeEditorModal";
import { ResourceManagerModal } from "@/components/modals/ResourceManagerModal";
import { ImportCodeModal } from "@/components/modals/ImportCodeModal";
import { executeCode } from "@/lib/executionClient";
import type { PythonEnvironment } from "@/lib/stores/executionStore";
import { exportProjectAsZip, importProject } from "@/lib/projectExport";
import { gatherProjectFiles } from "@/lib/projectInitializer";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import { detectMissingDependencies, hasDependencyError, type MissingDependency } from "@/lib/dependencyDetection";

export function Toolbar() {
	// Add left padding on macOS Electron to clear the traffic light buttons (hiddenInset titlebar).
	// Must be state (not computed inline) to avoid SSR/client hydration mismatch.
	const [isElectronMac, setIsElectronMac] = useState(false);
	useEffect(() => {
		setIsElectronMac(
			!!window.electronAPI?.isElectron && navigator.platform.includes("Mac"),
		);
	}, []);

	const { theme, setTheme, resolvedTheme } = useTheme();
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [showDocs, setShowDocs] = useState(false);
	const [showSettings, setShowSettings] = useState(false);
	const [showLLMSettings, setShowLLMSettings] = useState(false);
	const [showThemeEditor, setShowThemeEditor] = useState(false);
	const [showResourceManager, setShowResourceManager] = useState(false);
	const [showImportCode, setShowImportCode] = useState(false);
	const [showCustomEnvInput, setShowCustomEnvInput] = useState(false);
	const [customEnvPath, setCustomEnvPath] = useState("");
	const [showMissingDependencies, setShowMissingDependencies] = useState(false);
	const [missingDependencies, setMissingDependencies] = useState<MissingDependency[]>([]);
	const [dependencyErrorOutput, setDependencyErrorOutput] = useState<string>("");
	const [showNewProject, setShowNewProject] = useState(false);

	const {
		widgets,
		deleteSelectedWidgets,
		selectedIds,
		duplicateWidget,
		loadWidgets,
		clearAll,
	} = useWidgetStore();
	const {
		currentProject,
		updateProjectName,
		exportProjectJSON,
		importProjectJSON,
		saveProject,
		setProjectActive,
	} = useProjectStore();
	const { undo, redo, canUndo, canRedo, push } = useHistoryStore();

	const { editorCode } = useCodeEditorStore();
	const { reset: resetCodeEditor } = useCodeEditorStore();

	const {
		environments,
		selectedEnvironment,
		selectEnvironment,
		addManualEnvironment,
		isLoadingEnvironments,
		status: executionStatus,
		processId,
		startExecution,
		appendOutput,
		completeExecution,
		setStatus,
		openTerminal,
		clearOutput,
		setEnvironments,
		setIsLoadingEnvironments,
		setEnvironmentError,
	} = useExecutionStore();

	const { activeFileId, nodes } = useFileSystemStore();

	// Fetch Python environments on mount
	useEffect(() => {
		const fetchEnvironments = async () => {
			setIsLoadingEnvironments(true);
			try {
				const res = await fetch("/api/python/environments");
				const data = await res.json();
				setEnvironments(data.environments || []);
				if (
					data.environments?.length > 0 &&
					!useExecutionStore.getState().selectedEnvironment
				) {
					selectEnvironment(data.environments[0]);
				}
			} catch {
				setEnvironmentError("Failed to detect Python environments");
			} finally {
				setIsLoadingEnvironments(false);
			}
		};
		fetchEnvironments();
	}, [setEnvironments, selectEnvironment, setIsLoadingEnvironments, setEnvironmentError]);

	const handleUndo = () => {
		const previousState = undo(widgets);
		if (previousState) {
			loadWidgets(previousState);
		}
	};

	const handleRedo = () => {
		const nextState = redo(widgets);
		if (nextState) {
			loadWidgets(nextState);
		}
	};

	const handleSave = () => {
		saveProject(widgets);
		toast.success("Project saved to browser storage.");
	};

	const handleExport = async () => {
		// Export as ZIP with full project structure
		await exportProjectAsZip();
	};

	const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		const success = await importProject(file);
		if (success) {
			// Project imported successfully
			// Widgets will be loaded by the sync system
			push(widgets);
			resetCodeEditor();
		} else {
			toast.error("Failed to import project. Please check the file format.");
		}

		e.target.value = "";
	};

	const handleNew = () => {
		if (
			widgets.length > 0 &&
			!confirm("Create a new project? Unsaved changes will be lost.")
		) {
			return;
		}

		// Show new project modal
		setShowNewProject(true);
	};

	const handleCloseProject = () => {
		// Auto-save before closing so widget data is captured in the projectSnapshot.
		// This ensures the project can be fully restored from Recent even when a
		// different project is opened next (which would overwrite the shared IndexedDB).
		saveProject(widgets);
		// Clear in-memory widget/editor state but keep the file system in IndexedDB.
		clearAll();
		resetCodeEditor();
		setProjectActive(false);
	};

	const handleCreateProject = (settings: ProjectSettings) => {
		// Clear everything
		clearAll(); // Clear widgets
		resetCodeEditor(); // Reset code editor state

		// Reset file system completely
		const { reset: resetFileSystem } = useFileSystemStore.getState();
		resetFileSystem();

		// Create new project with settings
		const { createNewProject, updateProjectName, updateFramework, updateCanvasSize, updateProjectIcon, setDirectoryHandle } = useProjectStore.getState();
		createNewProject();
		updateProjectName(settings.name);
		updateFramework(settings.framework);
		updateCanvasSize(settings.canvasWidth, settings.canvasHeight);
		if (settings.icon) {
			updateProjectIcon(settings.icon);
		}
		// Save directory handle for file system operations
		if (settings.directoryHandle) {
			setDirectoryHandle(settings.directoryHandle);
		}

		// Initialize fresh file system for the new project
		const { initializeProjectFileSystem } = require("@/lib/projectInitializer");
		initializeProjectFileSystem();

		// Immediately persist to recentProjects so the project survives app restart
		useProjectStore.getState().saveProject([]);
	};

	const handleDuplicate = () => {
		if (selectedIds.length === 1) {
			push(widgets);
			duplicateWidget(selectedIds[0]);
		}
	};

	const handleDelete = () => {
		if (selectedIds.length > 0) {
			push(widgets);
			deleteSelectedWidgets();
		}
	};

	const cycleTheme = () => {
		const themes: ("light" | "dark" | "system")[] = ["light", "dark", "system"];
		const currentIndex = themes.indexOf(theme);
		const nextIndex = (currentIndex + 1) % themes.length;
		setTheme(themes[nextIndex]);
	};

	const handleRun = useCallback(async () => {
		if (executionStatus === "running") {
			// Kill running process
			if (processId) {
				try {
					await fetch("/api/python/kill", {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({ processId }),
					});
					setStatus("killed");
					appendOutput({
						text: "Process terminated by user.",
						stream: "system",
						timestamp: Date.now(),
					});
				} catch {
					appendOutput({
						text: "Failed to kill process.",
						stream: "system",
						timestamp: Date.now(),
					});
				}
			}
			return;
		}

		const code = useCodeEditorStore.getState().editorCode;
		if (!code.trim()) return;

		const pythonPath = selectedEnvironment?.path || "python3";

		clearOutput();
		openTerminal();

		appendOutput({
			text: `Running with ${selectedEnvironment?.name || pythonPath}...\n`,
			stream: "system",
			timestamp: Date.now(),
		});

		// Check if we have a multi-file project structure
		const projectFiles = gatherProjectFiles();
		const hasProjectStructure = projectFiles.length > 0;

		if (hasProjectStructure) {
			// Multi-file execution - send all project files
			appendOutput({
				text: `Executing multi-file project (${projectFiles.length} files)...\n`,
				stream: "system",
				timestamp: Date.now(),
			});

			await executeCode(code, pythonPath, {
				onStarted: (pid) => {
					startExecution(pid);
				},
				onOutput: (line) => {
					appendOutput(line);
				},
				onExit: (exitCode) => {
					completeExecution(exitCode);
					appendOutput({
						text: `\nProcess exited with code ${exitCode}`,
						stream: "system",
						timestamp: Date.now(),
					});

					// Check for dependency errors if exit code is non-zero
					if (exitCode !== 0) {
						const allOutput = useExecutionStore.getState().outputLines
							.map(line => line.text)
							.join('\n');

						if (hasDependencyError(allOutput)) {
							const dependencies = detectMissingDependencies(allOutput);
							if (dependencies.length > 0) {
								setMissingDependencies(dependencies);
								setDependencyErrorOutput(allOutput);
								setShowMissingDependencies(true);
							}
						}
					}
				},
				onError: (message) => {
					setStatus("error");
					appendOutput({
						text: `Error: ${message}`,
						stream: "stderr",
						timestamp: Date.now(),
					});
				},
			}, {
				files: projectFiles,
				mainFile: "main.py",
			});
		} else {
			// Legacy single-file execution
			await executeCode(code, pythonPath, {
				onStarted: (pid) => {
					startExecution(pid);
				},
				onOutput: (line) => {
					appendOutput(line);
				},
				onExit: (exitCode) => {
					completeExecution(exitCode);
					appendOutput({
						text: `\nProcess exited with code ${exitCode}`,
						stream: "system",
						timestamp: Date.now(),
					});

					// Check for dependency errors if exit code is non-zero
					if (exitCode !== 0) {
						const allOutput = useExecutionStore.getState().outputLines
							.map(line => line.text)
							.join('\n');

						if (hasDependencyError(allOutput)) {
							const dependencies = detectMissingDependencies(allOutput);
							if (dependencies.length > 0) {
								setMissingDependencies(dependencies);
								setDependencyErrorOutput(allOutput);
								setShowMissingDependencies(true);
							}
						}
					}
				},
				onError: (message) => {
					setStatus("error");
					appendOutput({
						text: `Error: ${message}`,
						stream: "stderr",
						timestamp: Date.now(),
					});
				},
			});
		}
	}, [
		executionStatus,
		processId,
		selectedEnvironment,
		clearOutput,
		openTerminal,
		startExecution,
		appendOutput,
		completeExecution,
		setStatus,
	]);

	const handleRunCurrentFile = useCallback(async () => {
		if (executionStatus === "running") {
			// Same kill logic as handleRun
			if (processId) {
				try {
					await fetch("/api/python/kill", {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({ processId }),
					});
					setStatus("killed");
					appendOutput({
						text: "Process terminated by user.",
						stream: "system",
						timestamp: Date.now(),
					});
				} catch {
					appendOutput({
						text: "Failed to kill process.",
						stream: "system",
						timestamp: Date.now(),
					});
				}
			}
			return;
		}

		if (!activeFileId) return;

		const activeNode = nodes[activeFileId];
		if (!activeNode || !activeNode.name.endsWith(".py")) return;

		const pythonPath = selectedEnvironment?.path || "python3";

		clearOutput();
		openTerminal();

		appendOutput({
			text: `Running ${activeNode.name} with ${selectedEnvironment?.name || pythonPath}...\n`,
			stream: "system",
			timestamp: Date.now(),
		});

		// Get all project files for multi-file execution
		const projectFiles = gatherProjectFiles();

		await executeCode(activeNode.content || "", pythonPath, {
			onStarted: (pid) => {
				startExecution(pid);
			},
			onOutput: (line) => {
				appendOutput(line);
			},
			onExit: (exitCode) => {
				completeExecution(exitCode);
				appendOutput({
					text: `\nProcess exited with code ${exitCode}`,
					stream: "system",
					timestamp: Date.now(),
				});
			},
			onError: (message) => {
				setStatus("error");
				appendOutput({
					text: `Error: ${message}`,
					stream: "stderr",
					timestamp: Date.now(),
				});
			},
		}, {
			files: projectFiles,
			mainFile: activeNode.name,
		});
	}, [
		executionStatus,
		processId,
		activeFileId,
		nodes,
		selectedEnvironment,
		clearOutput,
		openTerminal,
		startExecution,
		appendOutput,
		completeExecution,
		setStatus,
	]);

	// ─── Electron native menu wiring ──────────────────────────────────────────
	// Use refs so each listener always calls the latest handler without needing
	// the effect to re-run (and re-register) on every render.
	const handleNewRef = useRef(handleNew);
	handleNewRef.current = handleNew;
	const handleExportRef = useRef(handleExport);
	handleExportRef.current = handleExport;
	const handleRunRef = useRef(handleRun);
	handleRunRef.current = handleRun;
	const handleRunCurrentFileRef = useRef(handleRunCurrentFile);
	handleRunCurrentFileRef.current = handleRunCurrentFile;
	const handleCloseProjectRef = useRef(handleCloseProject);
	handleCloseProjectRef.current = handleCloseProject;

	useEffect(() => {
		if (typeof window === "undefined" || !window.electronAPI) return;

		const unsubs = [
			// File menu
			window.electronAPI.onMenuAction("newProject", () => handleNewRef.current()),
			window.electronAPI.onMenuAction("openProject", () => handleCloseProjectRef.current()),
			window.electronAPI.onMenuAction("save", () => {
				// Silent save — skip the alert that handleSave shows
				useProjectStore.getState().saveProject(useWidgetStore.getState().widgets);
			}),
			window.electronAPI.onMenuAction("export", () => handleExportRef.current()),
			// Run menu
			window.electronAPI.onMenuAction("runProject", () => handleRunRef.current()),
			window.electronAPI.onMenuAction("runCurrentFile", () => handleRunCurrentFileRef.current()),
			window.electronAPI.onMenuAction("stopExecution", () => {
				if (useExecutionStore.getState().status === "running") {
					handleRunRef.current(); // handleRun stops the process when already running
				}
			}),
		];

		return () => unsubs.forEach((u) => u());
	}, []); // empty — refs always hold the latest handlers

	const handleEnvironmentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
		const value = e.target.value;
		if (value === "__custom__") {
			setShowCustomEnvInput(true);
			return;
		}
		const env = environments.find((env) => env.path === value);
		if (env) selectEnvironment(env);
	};

	const handleCustomEnvSubmit = () => {
		if (customEnvPath.trim()) {
			addManualEnvironment(customEnvPath.trim());
			setCustomEnvPath("");
			setShowCustomEnvInput(false);
		}
	};

	const ThemeIcon =
		theme === "system" ? Monitor : resolvedTheme === "dark" ? Moon : Sun;

	return (
		<>
			<TooltipProvider delayDuration={300} skipDelayDuration={100}>
			<header className={`flex items-center justify-between h-14 border-b border-border bg-surface ${isElectronMac ? "pl-[84px] pr-4" : "px-4"}`}
			style={isElectronMac ? { WebkitAppRegion: "drag" } as React.CSSProperties : undefined}>
				{/* Left Section - Project Name */}
				<div className="flex items-center gap-4" style={{ WebkitAppRegion: "no-drag" } as React.CSSProperties}>
					<input
						type="text"
						value={currentProject.name}
						onChange={(e) => updateProjectName(e.target.value)}
						className="bg-transparent border-none outline-none text-foreground text-sm font-medium px-2 py-1 rounded hover:bg-surface-hover focus:bg-surface-hover"
					/>
				</div>

				{/* Center Section - Actions */}
				<div className="flex items-center gap-1" style={isElectronMac ? { WebkitAppRegion: "no-drag" } as React.CSSProperties : undefined}>
					{/* File Actions */}
					<ToolbarButton icon={FileUp} label="New Project" shortcut="Ctrl+N" tooltip="Create a new project" onClick={handleNew} />
					<ToolbarButton icon={Save} label="Save" shortcut="Ctrl+S" tooltip="Save project to browser storage" onClick={handleSave} />
					<ToolbarButton
						icon={FolderOpen}
						label="Open"
						shortcut="Ctrl+O"
						tooltip="Open a saved project file"
						onClick={() => fileInputRef.current?.click()}
					/>
					<ToolbarButton icon={LogOut} label="Close Project" tooltip="Save and close the current project" onClick={handleCloseProject} />
					<ToolbarButton
						icon={Download}
						label="Export"
						shortcut="Ctrl+Shift+E"
						tooltip="Export project as a ZIP archive"
						onClick={handleExport}
					/>

					<input
						ref={fileInputRef}
						type="file"
						accept=".json,.ngpf.json,.pydesign.json,.zip"
						onChange={handleImport}
						className="hidden"
					/>

					<div className="h-6 w-px bg-border mx-2" />

					{/* Edit Actions */}
					<ToolbarButton
						icon={Undo2}
						label="Undo"
						shortcut="Ctrl+Z"
						tooltip="Undo last widget change"
						onClick={handleUndo}
						disabled={!canUndo()}
					/>
					<ToolbarButton
						icon={Redo2}
						label="Redo"
						shortcut="Ctrl+Shift+Z"
						tooltip="Redo last undone change"
						onClick={handleRedo}
						disabled={!canRedo()}
					/>

					<div className="h-6 w-px bg-border mx-2" />

					<ToolbarButton
						icon={Copy}
						label="Duplicate"
						tooltip="Duplicate the selected widget"
						onClick={handleDuplicate}
						disabled={selectedIds.length !== 1}
					/>
					<ToolbarButton
						icon={Trash2}
						label="Delete"
						tooltip="Delete selected widgets"
						onClick={handleDelete}
						disabled={selectedIds.length === 0}
					/>
				</div>

				{/* Right Section - Python Env, Run & Theme */}
				<div className="flex items-center gap-2" style={isElectronMac ? { WebkitAppRegion: "no-drag" } as React.CSSProperties : undefined}>
					{/* Python Environment Selector */}
					<div className="flex items-center gap-1">
						<Tooltip>
							<TooltipTrigger asChild>
								<select
									value={selectedEnvironment?.path || ""}
									onChange={handleEnvironmentChange}
									disabled={isLoadingEnvironments}
									className="bg-surface-hover border border-border rounded-md px-2 py-1 text-xs text-foreground outline-none focus:border-python-blue cursor-pointer max-w-[150px]">
									{isLoadingEnvironments && (
										<option>Detecting...</option>
									)}
									{!isLoadingEnvironments && environments.length === 0 && (
										<option value="">No Python found</option>
									)}
									{environments.map((env: PythonEnvironment) => (
										<option key={env.path} value={env.path}>
											{env.name}
											{env.version ? ` (${env.version})` : ""}
										</option>
									))}
									<option value="__custom__">Custom...</option>
								</select>
							</TooltipTrigger>
							<TooltipContent>Choose which Python interpreter to run code with</TooltipContent>
						</Tooltip>
						{/* Refresh Environments */}
						<Tooltip>
							<TooltipTrigger asChild>
								<button
									onClick={() => {
										setIsLoadingEnvironments(true);
										fetch("/api/python/environments")
											.then((res) => res.json())
											.then((data) => {
												setEnvironments(data.environments || []);
											})
											.catch(() => {})
											.finally(() => setIsLoadingEnvironments(false));
									}}
									className="p-1 rounded hover:bg-surface-hover transition-colors text-foreground-muted hover:text-foreground">
									<RefreshCw className="w-3 h-3" />
								</button>
							</TooltipTrigger>
							<TooltipContent>Re-detect available Python environments</TooltipContent>
						</Tooltip>
					</div>

					{/* Run / Stop Button with Dropdown */}
					{(() => {
						const activeNode = activeFileId ? nodes[activeFileId] : null;
						const isRunningPyFile = activeNode?.name.endsWith(".py") && !activeNode.name.endsWith(".ngpf");
						const canRunCurrentFile = isRunningPyFile && executionStatus !== "running";

						if (executionStatus === "running") {
							// Show Stop button when running
							return (
								<Tooltip>
									<TooltipTrigger asChild>
										<button
											onClick={handleRun}
											className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors bg-red-500 hover:bg-red-600 text-white">
											<Square className="w-4 h-4" />
											<span>Stop</span>
										</button>
									</TooltipTrigger>
									<TooltipContent>Stop the running process</TooltipContent>
								</Tooltip>
							);
						}

						if (!canRunCurrentFile) {
							// Simple Run button when on Designer tab or non-Python file
							return (
								<Tooltip>
									<TooltipTrigger asChild>
										<button
											onClick={handleRun}
											disabled={!selectedEnvironment}
											data-tour="run-button"
											className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 disabled:cursor-not-allowed">
											<Play className="w-4 h-4" />
											<span>Run</span>
										</button>
									</TooltipTrigger>
									<TooltipContent>
										<span>Run project</span>
										<kbd className="ml-2 inline-flex items-center rounded bg-background/20 px-1 font-mono text-[10px]">F5</kbd>
									</TooltipContent>
								</Tooltip>
							);
						}

						// Dropdown when on a Python file
						return (
							<DropdownMenu>
								<Tooltip>
									<TooltipTrigger asChild>
										<DropdownMenuTrigger asChild>
											<button
												disabled={!selectedEnvironment}
												className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 disabled:cursor-not-allowed">
												<Play className="w-4 h-4" />
												<span>Run</span>
												<ChevronDown className="w-3.5 h-3.5 ml-0.5" />
											</button>
										</DropdownMenuTrigger>
									</TooltipTrigger>
									<TooltipContent>
										<span>Run project or current file</span>
										<kbd className="ml-2 inline-flex items-center rounded bg-background/20 px-1 font-mono text-[10px]">F5</kbd>
									</TooltipContent>
								</Tooltip>
								<DropdownMenuContent align="end" className="w-56">
									<DropdownMenuItem
										onClick={handleRun}
										className="flex items-center gap-2 cursor-pointer">
										<Play className="w-4 h-4" />
										<div className="flex-1">
											<div className="font-medium">Run Project</div>
											<div className="text-xs text-foreground-muted">main.py</div>
										</div>
										<span className="text-xs text-foreground-muted">F5</span>
									</DropdownMenuItem>
									<DropdownMenuSeparator />
									<DropdownMenuItem
										onClick={handleRunCurrentFile}
										className="flex items-center gap-2 cursor-pointer">
										<FileCode className="w-4 h-4" />
										<div className="flex-1">
											<div className="font-medium">Run Current File</div>
											<div className="text-xs text-foreground-muted truncate">
												{activeNode?.name}
											</div>
										</div>
										<span className="text-xs text-foreground-muted">⇧F5</span>
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
						);
					})()}

					{/* Terminal Toggle Button */}
					<ToolbarButton
						icon={Terminal}
						label="Terminal"
						tooltip="Open the output terminal"
						onClick={openTerminal}
					/>

					<div className="h-6 w-px bg-border" />

					{/* Theme Toggle */}
					<ToolbarButton
						icon={ThemeIcon}
						label={`Theme: ${theme}`}
						tooltip="Cycle between light, dark, and system theme"
						onClick={cycleTheme}
					/>

					{/* Theme Editor */}
					<ToolbarButton
						icon={Palette}
						label="Theme Editor"
						tooltip="Customize colors and create custom themes"
						onClick={() => setShowThemeEditor(true)}
					/>

					{/* Resource Manager */}
					<ToolbarButton
						icon={ImageIcon}
						label="Resources"
						tooltip="Manage images and assets for your project"
						onClick={() => setShowResourceManager(true)}
					/>

					{/* Import from Code */}
					<ToolbarButton
						icon={FileCode}
						label="Import Code"
						tooltip="Import widgets from existing Python code"
						onClick={() => setShowImportCode(true)}
					/>

					<div className="h-6 w-px bg-border" />

					{/* Github */}
					<Tooltip>
						<TooltipTrigger asChild>
							<a
								href="https://github.com/AnthonyNystrom/NuGenPyForge"
								target="_blank"
								rel="noopener noreferrer"
								aria-label="View Source on GitHub"
								className="p-2 rounded-md text-foreground-muted hover:text-foreground hover:bg-surface-hover transition-colors">
								<Github className="w-5 h-5" />
							</a>
						</TooltipTrigger>
						<TooltipContent>View source code on GitHub</TooltipContent>
					</Tooltip>

					<div className="h-6 w-px bg-border" />

					{/* AI Settings */}
					<ToolbarButton
						icon={Bot}
						label="AI Assistant"
						tooltip="Configure AI code assistant (OpenAI, Claude, Ollama)"
						onClick={() => setShowLLMSettings(true)}
					/>

					{/* Settings */}
					<ToolbarButton
						icon={Settings}
						label="Project Settings"
						tooltip="Framework, canvas size, and project configuration"
						onClick={() => setShowSettings(true)}
					/>
				</div>
			</header>
			</TooltipProvider>

			{/* Custom Environment Path Input */}
			{showCustomEnvInput && (
				<div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
					<div className="bg-background border border-border rounded-xl shadow-2xl w-[450px] p-6">
						<h3 className="text-lg font-bold text-foreground mb-2">
							Custom Python Path
						</h3>
						<p className="text-sm text-foreground-muted mb-4">
							Enter the full path to a Python executable (e.g.,
							/usr/local/bin/python3 or a virtualenv python).
						</p>
						<input
							type="text"
							value={customEnvPath}
							onChange={(e) => setCustomEnvPath(e.target.value)}
							onKeyDown={(e) => e.key === "Enter" && handleCustomEnvSubmit()}
							placeholder="/path/to/python"
							autoFocus
							className="w-full bg-surface-hover border border-border rounded-md px-3 py-2 text-sm text-foreground outline-none focus:border-python-blue mb-4 font-mono"
						/>
						<div className="flex justify-end gap-2">
							<button
								onClick={() => {
									setShowCustomEnvInput(false);
									setCustomEnvPath("");
								}}
								className="px-4 py-2 text-sm rounded-lg border border-border hover:bg-surface-hover transition-colors">
								Cancel
							</button>
							<button
								onClick={handleCustomEnvSubmit}
								disabled={!customEnvPath.trim()}
								className="px-4 py-2 text-sm rounded-lg bg-python-blue text-white hover:bg-python-blue-dark transition-colors disabled:opacity-50">
								Add
							</button>
						</div>
					</div>
				</div>
			)}

			{/* Modals */}
			<DocsModal isOpen={showDocs} onClose={() => setShowDocs(false)} />
			{showThemeEditor && (
				<ThemeEditorModal onClose={() => setShowThemeEditor(false)} />
			)}
			{showResourceManager && (
				<ResourceManagerModal onClose={() => setShowResourceManager(false)} />
			)}
			{showImportCode && (
				<ImportCodeModal onClose={() => setShowImportCode(false)} />
			)}
			<ProjectSettingsModal
				isOpen={showSettings}
				onClose={() => setShowSettings(false)}
			/>
			<LLMSettingsModal
				isOpen={showLLMSettings}
				onClose={() => setShowLLMSettings(false)}
			/>
			<MissingDependencyModal
				isOpen={showMissingDependencies}
				onClose={() => setShowMissingDependencies(false)}
				dependencies={missingDependencies}
				errorOutput={dependencyErrorOutput}
				pythonPath={selectedEnvironment?.path || "python3"}
			/>
			{showNewProject && (
				<NewProjectModal
					onClose={() => setShowNewProject(false)}
					onCreate={handleCreateProject}
				/>
			)}
		</>
	);
}

interface ToolbarButtonProps {
	icon: React.ElementType;
	label: string;
	tooltip: string;
	shortcut?: string;
	onClick: () => void;
	disabled?: boolean;
}

function ToolbarButton({
	icon: Icon,
	label,
	tooltip,
	shortcut,
	onClick,
	disabled = false,
}: ToolbarButtonProps) {
	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<button
					onClick={onClick}
					disabled={disabled}
					aria-label={label}
					className={`
						p-2 rounded-md transition-colors
						${
							disabled
								? "text-foreground-muted opacity-50 cursor-not-allowed"
								: "text-foreground-muted hover:text-foreground hover:bg-surface-hover"
						}
					`}>
					<Icon className="w-5 h-5" />
				</button>
			</TooltipTrigger>
			<TooltipContent>
				<span>{tooltip}</span>
				{shortcut && (
					<kbd className="ml-2 inline-flex items-center rounded bg-background/20 px-1 font-mono text-[10px]">{shortcut}</kbd>
				)}
			</TooltipContent>
		</Tooltip>
	);
}
