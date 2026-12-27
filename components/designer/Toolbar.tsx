"use client";

import React, { useRef, useState, useEffect } from "react";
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
	useExecutionStore,
} from "@/lib/stores";
import {
	DocsModal,
	ProjectSettingsModal,
	LLMSettingsModal,
	MissingDependencyModal,
	NewProjectModal,
} from "@/components/modals";
import { ThemeEditorModal } from "@/components/modals/ThemeEditorModal";
import { ResourceManagerModal } from "@/components/modals/ResourceManagerModal";
import { ImportCodeModal } from "@/components/modals/ImportCodeModal";
import type { PythonEnvironment } from "@/lib/stores/executionStore";
import { exportProjectAsZip, importProject } from "@/lib/projectExport";
import { closeProject, createProject, saveProject } from "@/lib/projectLifecycle";
import { runCurrentFile, runProject, stopExecution, useDependencyPrompt } from "@/lib/runProject";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import { useIsElectronMac } from "@/lib/useIsElectronMac";
import { recordHistory, redoEdit, undoEdit } from "@/lib/widgetActions";

/** GitHub's logo; icon sets such as lucide no longer ship brand marks. */
function GithubMark({ className }: { className?: string }) {
	return (
		<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className}>
			<path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
		</svg>
	);
}

export function Toolbar() {
	// Add left padding on macOS Electron to clear the traffic light buttons (hiddenInset titlebar).
	const isElectronMac = useIsElectronMac();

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
	const dependencyPrompt = useDependencyPrompt();
	const [showNewProject, setShowNewProject] = useState(false);

	const {
		widgets,
		deleteSelectedWidgets,
		selectedIds,
		duplicateWidgets,
	} = useWidgetStore();
	const {
		currentProject,
		updateProjectName,
	} = useProjectStore();
	const { canUndo, canRedo, push } = useHistoryStore();

	const {
		environments,
		selectedEnvironment,
		selectEnvironment,
		addManualEnvironment,
		isLoadingEnvironments,
		status: executionStatus,
		openTerminal,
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

	const handleSave = async () => {
		if (await saveProject()) toast.success("Project saved to browser storage.");
		else toast.error("The project could not be saved in this browser. Export it to keep your changes.");
	};

	const handleExport = exportProjectAsZip;

	const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		e.target.value = ""; // so the same file can be chosen again
		if (file) await importProject(file);
	};

	const handleNew = () => setShowNewProject(true);

	const handleOpen = () => fileInputRef.current?.click();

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

	// ─── Keyboard and native menu ─────────────────────────────────────────────
	// The ref gives the listeners, registered once, the latest handlers.
	const actionsRef = useRef({ handleNew, handleOpen, handleSave, handleExport });
	useEffect(() => {
		actionsRef.current = { handleNew, handleOpen, handleSave, handleExport };
	});

	useEffect(() => {
		const onKeyDown = (e: KeyboardEvent) => {
			if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
			const key = e.key.toLowerCase();
			const action =
				key === "s" && !e.shiftKey
					? actionsRef.current.handleSave
					: key === "o" && !e.shiftKey
						? actionsRef.current.handleOpen
						: key === "e" && e.shiftKey
							? actionsRef.current.handleExport
							: null;
			if (!action) return;
			e.preventDefault();
			void action();
		};
		// The desktop app's native menu owns these shortcuts.
		if (window.electronAPI) return;
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, []);

	useEffect(() => {
		const api = window.electronAPI;
		if (!api) return;
		const unsubscribe = [
			api.onMenuAction("newProject", () => actionsRef.current.handleNew()),
			api.onMenuAction("openProject", () => actionsRef.current.handleOpen()),
			api.onMenuAction("save", () => void actionsRef.current.handleSave()),
			api.onMenuAction("export", () => void actionsRef.current.handleExport()),
			api.onMenuAction("runProject", () => void runProject()),
			api.onMenuAction("runCurrentFile", () => void runCurrentFile()),
			api.onMenuAction("stopExecution", () => void stopExecution()),
		];
		return () => unsubscribe.forEach((off) => off());
	}, []);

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
						onClick={handleOpen}
					/>
					<ToolbarButton icon={LogOut} label="Close Project" tooltip="Save and close the current project" onClick={closeProject} />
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
						onClick={undoEdit}
						disabled={!canUndo()}
					/>
					<ToolbarButton
						icon={Redo2}
						label="Redo"
						shortcut="Ctrl+Shift+Z"
						tooltip="Redo last undone change"
						onClick={redoEdit}
						disabled={!canRedo()}
					/>

					<div className="h-6 w-px bg-border mx-2" />

					<ToolbarButton
						icon={Copy}
						label="Duplicate"
						tooltip="Duplicate the selected widget"
						onClick={() => {
							recordHistory();
							duplicateWidgets(selectedIds);
						}}
						disabled={selectedIds.length === 0}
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
											onClick={stopExecution}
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
											onClick={runProject}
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
										onClick={runProject}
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
										onClick={runCurrentFile}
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

					<ToolbarButton
						icon={HelpCircle}
						label="Help"
						tooltip="Open the documentation"
						onClick={() => setShowDocs(true)}
					/>

					{/* Github */}
					<Tooltip>
						<TooltipTrigger asChild>
							<a
								href="https://github.com/AnthonyNystrom/NuGenPyForge"
								target="_blank"
								rel="noopener noreferrer"
								aria-label="View Source on GitHub"
								className="p-2 rounded-md text-foreground-muted hover:text-foreground hover:bg-surface-hover transition-colors">
								<GithubMark className="w-5 h-5" />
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
				isOpen={dependencyPrompt.dependencies.length > 0}
				onClose={dependencyPrompt.dismiss}
				dependencies={dependencyPrompt.dependencies}
				errorOutput={dependencyPrompt.output}
				pythonPath={selectedEnvironment?.path || "python3"}
			/>
			{showNewProject && (
				<NewProjectModal
					onClose={() => setShowNewProject(false)}
					onCreate={createProject}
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
