"use client";

import React, { useState, useMemo, useEffect } from "react";
import { ChevronDown, ChevronUp, SquareArrowOutUpRight } from "lucide-react";
import { Toolbar } from "./Toolbar";
import { WidgetPalette } from "./WidgetPalette";
import { PropertyPanel } from "./PropertyPanel";
import { CodePreview } from "./CodePreview";
import { BottomPanel } from "./BottomPanel";
import { StatusBar } from "./StatusBar";
import { WidgetTree } from "./WidgetTree";
import { FileExplorer } from "./FileExplorer";
import { TabBar } from "./TabBar";
import { EditorPane } from "./EditorPane";
import { AlignmentTools } from "./AlignmentTools";
import { BreadcrumbBar } from "./BreadcrumbBar";
import { SectionHeader } from "./SectionHeader";
import { useDragResize } from "./useDragResize";
import { FloatingPanel } from "./FloatingPanel";
import { usePanelPopoutStore } from "@/lib/stores/panelPopoutStore";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import { useEditorLayoutStore } from "@/lib/stores/editorLayoutStore";
import { useExecutionStore } from "@/lib/stores";
import { formForNode } from "@/lib/projectFiles";
import { runCurrentFile, runProject } from "@/lib/runProject";
import { switchToForm } from "@/lib/widgetSync";
import { useProjectStore } from "@/lib/stores/projectStore";
import { QuickFileOpener } from "@/components/modals/QuickFileOpener";
import { ExamplesModal } from "@/components/modals/ExamplesModal";
import { ProjectHealthModal } from "@/components/modals/ProjectHealthModal";
import { BuildWizardModal } from "@/components/modals/BuildWizardModal";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { GuidedTour, hasCompletedTour, resetTourCompletion } from "./GuidedTour";
import { CommandPalette, useCommandPalette, type PaletteCommand } from "./CommandPalette";
import { AIChatPanel } from "./AIChatPanel";
import { ProblemsPanel } from "./ProblemsPanel";
import { DocumentationPanel } from "./DocumentationPanel";
import { CodeMetricsPanel } from "./CodeMetricsPanel";
import { useWidgetStore } from "@/lib/stores/widgetStore";
import {
	convertToFrame,
	applyGridLayout,
	duplicateWithOffset,
	resetToDefaults,
	distributeSpacing,
	alignWidgets,
	makeSameSize,
	changeZIndex,
} from "@/lib/widgetActions";

/** Open/closed state of a panel, remembered between visits. */
function usePersistedToggle(key: string) {
	// This component only renders in the browser: the server always sends the welcome screen.
	const [isOpen, setIsOpen] = useState(() => localStorage.getItem(key) !== "false");
	useEffect(() => localStorage.setItem(key, String(isOpen)), [key, isOpen]);
	return [isOpen, setIsOpen] as const;
}

export function DesignerLayout() {
	const leftSidebar = useDragResize({ initial: 256, min: 200, max: 600, axis: "x" });
	const rightSidebar = useDragResize({ initial: 320, min: 240, max: 800, axis: "x", reversed: true });
	const propertyPanel = useDragResize({ initial: 300, min: 100, axis: "y" });
	const codePanel = useDragResize({ initial: 350, min: 100, axis: "y" });
	const problemsPanel = useDragResize({ initial: 200, min: 100, axis: "y" });
	const docsPanel = useDragResize({ initial: 250, min: 100, axis: "y" });
	const metricsPanel = useDragResize({ initial: 200, min: 100, axis: "y" });

	const [fileExplorerOpen, setFileExplorerOpen] = usePersistedToggle("fileExplorerOpen");
	const [paletteOpen, setPaletteOpen] = usePersistedToggle("paletteOpen");
	const [treeOpen, setTreeOpen] = usePersistedToggle("treeOpen");
	const [problemsPanelOpen, setProblemsPanelOpen] = usePersistedToggle("problemsPanelOpen");
	const [docsPanelOpen, setDocsPanelOpen] = usePersistedToggle("docsPanelOpen");
	const [metricsPanelOpen, setMetricsPanelOpen] = usePersistedToggle("metricsPanelOpen");
	const [aiChatOpen, setAIChatOpen] = usePersistedToggle("aiChatOpen");

	const { panels: poppedPanels, popOut } = usePanelPopoutStore();

	// Quick file opener state
	const [quickFileOpenerOpen, setQuickFileOpenerOpen] = useState(false);
	const [examplesModalOpen, setExamplesModalOpen] = useState(false);
	const [tourOpen, setTourOpen] = useState(false);
	const [healthModalOpen, setHealthModalOpen] = useState(false);
	const [buildModalOpen, setBuildModalOpen] = useState(false);

	// Auto-open the guided tour for first-time users (after a small delay so the
	// layout has fully rendered and target elements have stable positions).
	useEffect(() => {
		if (hasCompletedTour()) return;
		const timer = setTimeout(() => setTourOpen(true), 600);
		return () => clearTimeout(timer);
	}, []);

	// Check if Designer tab is active (for context-aware UI)
	const { activeFileId, nodes, openFileIds, setActiveFile, closeFile } =
		useFileSystemStore();

	const openTerminal = useExecutionStore((s) => s.openTerminal);
	const { currentProject, activeFormId } = useProjectStore();
	const { splitMode, splitRatio, setSplitRatio } = useEditorLayoutStore();

	// Keyboard shortcuts for tab navigation
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			// Ctrl/Cmd+P: Quick file opener
			if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "p") {
				e.preventDefault();
				setQuickFileOpenerOpen(true);
			}

			// Ctrl/Cmd+W: Close active tab (except main form)
			if ((e.ctrlKey || e.metaKey) && e.key === "w") {
				const activeNode = activeFileId ? nodes[activeFileId] : null;
				if (activeNode) {
					const isMainForm = activeNode.name.endsWith(".ngpf") &&
						(() => {
							const formName = activeNode.name.replace(".ngpf", "");
							const forms = currentProject.forms || [];
							const form = forms.find((f) => f.name === formName);
							return form?.isMain ?? (activeNode.name === "MainWindow.ngpf" || activeNode.name === "Designer.ngpf");
						})();
					if (!isMainForm) {
						e.preventDefault();
						closeFile(activeFileId!);
					}
				}
			}

			// Ctrl/Cmd+Tab: Next tab
			if ((e.ctrlKey || e.metaKey) && e.key === "Tab" && !e.shiftKey) {
				e.preventDefault();
				const currentIndex = openFileIds.indexOf(activeFileId || "");
				const nextIndex = (currentIndex + 1) % openFileIds.length;
				if (openFileIds[nextIndex]) {
					setActiveFile(openFileIds[nextIndex]);
				}
			}

			// Ctrl/Cmd+Shift+Tab: Previous tab
			if ((e.ctrlKey || e.metaKey) && e.key === "Tab" && e.shiftKey) {
				e.preventDefault();
				const currentIndex = openFileIds.indexOf(activeFileId || "");
				const prevIndex =
					(currentIndex - 1 + openFileIds.length) % openFileIds.length;
				if (openFileIds[prevIndex]) {
					setActiveFile(openFileIds[prevIndex]);
				}
			}

			// F5: run the project; Shift+F5: run the current file
			if (e.key === "F5" && !e.ctrlKey && !e.metaKey && !e.altKey) {
				e.preventDefault();
				if (!e.repeat) void (e.shiftKey ? runCurrentFile() : runProject());
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [activeFileId, nodes, openFileIds, setActiveFile, closeFile, currentProject.forms]);
	const isDesignerTabActive = useMemo(() => {
		if (!activeFileId) return true; // Default to designer view
		const node = nodes[activeFileId];
		return node?.name.endsWith(".ngpf") ?? false;
	}, [activeFileId, nodes]);

	// Showing another form's designer tab puts that form on the canvas.
	useEffect(() => {
		const node = activeFileId ? nodes[activeFileId] : undefined;
		if (!node?.name.endsWith(".ngpf")) return;
		const form = formForNode(node);
		if (form && form.id !== activeFormId) switchToForm(form.id);
	}, [activeFileId, nodes, currentProject.forms, activeFormId]);

	// Command palette
	const { isOpen: isCommandPaletteOpen, closePalette } = useCommandPalette();

	const commands: PaletteCommand[] = useMemo(
		() => [
			{
				id: "run-project",
				name: "Run Project (main.py)",
				description: "Execute the main.py file",
				keywords: ["execute", "run", "play"],
				shortcut: "F5",
				action: () => void runProject(),
			},
			{
				id: "run-current-file",
				name: "Run Current File",
				description: "Execute the currently active Python file",
				keywords: ["execute", "run", "play"],
				shortcut: "Shift+F5",
				action: () => void runCurrentFile(),
			},
			{
				id: "open-terminal",
				name: "Open Terminal",
				description: "Show the integrated terminal",
				keywords: ["terminal", "shell", "console"],
				action: openTerminal,
			},
			{
				id: "quick-open",
				name: "Quick Open File",
				description: "Quickly open a file by name",
				keywords: ["open", "file", "find"],
				shortcut: "Ctrl+P",
				action: () => setQuickFileOpenerOpen(true),
			},
			{
				id: "browse-examples",
				name: "Browse Examples",
				description: "Open the examples gallery to learn from working projects",
				keywords: ["examples", "templates", "learn", "tutorial", "multi-form"],
				action: () => setExamplesModalOpen(true),
			},
			{
				id: "show-tour",
				name: "Show Guided Tour",
				description: "Replay the welcome tour for first-time users",
				keywords: ["tour", "welcome", "tutorial", "help", "onboarding"],
				action: () => {
					resetTourCompletion();
					setTourOpen(true);
				},
			},
			{
				id: "project-health",
				name: "Project Health",
				description: "Scan the project for issues and view statistics",
				keywords: ["health", "lint", "check", "diagnose", "issues", "report"],
				action: () => setHealthModalOpen(true),
			},
			{
				id: "build-app",
				name: "Build Standalone App",
				description: "Package the project as a standalone executable using PyInstaller",
				keywords: ["build", "package", "pyinstaller", "exe", "executable", "distribute", "ship"],
				action: () => setBuildModalOpen(true),
			},
			{
				id: "toggle-file-explorer",
				name: "Toggle File Explorer",
				description: "Show/hide the file explorer panel",
				keywords: ["files", "explorer", "sidebar"],
				action: () => setFileExplorerOpen((open) => !open),
			},
			{
				id: "toggle-widget-palette",
				name: "Toggle Widget Palette",
				description: "Show/hide the widget palette",
				keywords: ["widgets", "components", "palette"],
				action: () => setPaletteOpen((open) => !open),
			},
			{
				id: "toggle-widget-tree",
				name: "Toggle Widget Tree",
				description: "Show/hide the widget hierarchy tree",
				keywords: ["widgets", "tree", "hierarchy"],
				action: () => setTreeOpen((open) => !open),
			},

			// Widget Actions
			{
				id: "widget-convert-to-frame",
				name: "Convert to Frame",
				description: "Wrap selected widget in a frame container",
				keywords: ["widget", "wrap", "container", "frame"],
				action: () => {
					const { selectedIds } = useWidgetStore.getState();
					if (selectedIds.length === 1) {
						convertToFrame(selectedIds[0]);
					}
				},
			},
			{
				id: "widget-duplicate",
				name: "Duplicate Widget",
				description: "Create a copy of the selected widget with offset",
				keywords: ["widget", "copy", "duplicate"],
				action: () => {
					const { selectedIds } = useWidgetStore.getState();
					if (selectedIds.length === 1) {
						duplicateWithOffset(selectedIds[0], 20, 20);
					}
				},
			},
			{
				id: "widget-reset-defaults",
				name: "Reset to Defaults",
				description: "Reset widget properties to default values",
				keywords: ["widget", "reset", "default", "restore"],
				action: () => {
					const { selectedIds } = useWidgetStore.getState();
					if (selectedIds.length === 1) {
						resetToDefaults(selectedIds[0]);
					}
				},
			},
			{
				id: "widget-apply-grid",
				name: "Apply Grid Layout",
				description: "Arrange selected widgets in a grid pattern",
				keywords: ["widget", "grid", "layout", "arrange"],
				action: () => {
					const { selectedIds } = useWidgetStore.getState();
					if (selectedIds.length >= 2) {
						const columns = Math.ceil(Math.sqrt(selectedIds.length));
						applyGridLayout(selectedIds, columns);
					}
				},
			},
			{
				id: "widget-distribute-horizontal",
				name: "Distribute Horizontally",
				description: "Evenly space widgets horizontally",
				keywords: ["widget", "distribute", "space", "horizontal"],
				action: () => {
					const { selectedIds } = useWidgetStore.getState();
					if (selectedIds.length >= 3) {
						distributeSpacing(selectedIds, "horizontal");
					}
				},
			},
			{
				id: "widget-distribute-vertical",
				name: "Distribute Vertically",
				description: "Evenly space widgets vertically",
				keywords: ["widget", "distribute", "space", "vertical"],
				action: () => {
					const { selectedIds } = useWidgetStore.getState();
					if (selectedIds.length >= 3) {
						distributeSpacing(selectedIds, "vertical");
					}
				},
			},
			{
				id: "widget-align-left",
				name: "Align Left",
				description: "Align selected widgets to the left",
				keywords: ["widget", "align", "left"],
				action: () => {
					const { selectedIds } = useWidgetStore.getState();
					if (selectedIds.length >= 2) {
						alignWidgets(selectedIds, "left");
					}
				},
			},
			{
				id: "widget-align-right",
				name: "Align Right",
				description: "Align selected widgets to the right",
				keywords: ["widget", "align", "right"],
				action: () => {
					const { selectedIds } = useWidgetStore.getState();
					if (selectedIds.length >= 2) {
						alignWidgets(selectedIds, "right");
					}
				},
			},
			{
				id: "widget-align-top",
				name: "Align Top",
				description: "Align selected widgets to the top",
				keywords: ["widget", "align", "top"],
				action: () => {
					const { selectedIds } = useWidgetStore.getState();
					if (selectedIds.length >= 2) {
						alignWidgets(selectedIds, "top");
					}
				},
			},
			{
				id: "widget-align-bottom",
				name: "Align Bottom",
				description: "Align selected widgets to the bottom",
				keywords: ["widget", "align", "bottom"],
				action: () => {
					const { selectedIds } = useWidgetStore.getState();
					if (selectedIds.length >= 2) {
						alignWidgets(selectedIds, "bottom");
					}
				},
			},
			{
				id: "widget-same-width",
				name: "Make Same Width",
				description: "Set all selected widgets to the same width",
				keywords: ["widget", "size", "width", "same"],
				action: () => {
					const { selectedIds } = useWidgetStore.getState();
					if (selectedIds.length >= 2) {
						makeSameSize(selectedIds, "width");
					}
				},
			},
			{
				id: "widget-same-height",
				name: "Make Same Height",
				description: "Set all selected widgets to the same height",
				keywords: ["widget", "size", "height", "same"],
				action: () => {
					const { selectedIds } = useWidgetStore.getState();
					if (selectedIds.length >= 2) {
						makeSameSize(selectedIds, "height");
					}
				},
			},
			{
				id: "widget-bring-to-front",
				name: "Bring to Front",
				description: "Move widget to the top layer",
				keywords: ["widget", "layer", "front", "top", "z-index"],
				action: () => {
					const { selectedIds } = useWidgetStore.getState();
					if (selectedIds.length === 1) {
						changeZIndex(selectedIds[0], "front");
					}
				},
			},
			{
				id: "widget-send-to-back",
				name: "Send to Back",
				description: "Move widget to the bottom layer",
				keywords: ["widget", "layer", "back", "bottom", "z-index"],
				action: () => {
					const { selectedIds } = useWidgetStore.getState();
					if (selectedIds.length === 1) {
						changeZIndex(selectedIds[0], "back");
					}
				},
			},

			// Note: Event handlers can be added via the Event Editor Modal
			// accessed by right-clicking a widget and selecting "Edit Events"
		],
		[
			openTerminal,
			setFileExplorerOpen,
			setPaletteOpen,
			setTreeOpen,
		]
	);

	return (
		<div className="flex flex-col h-screen bg-background overflow-hidden">
			{/* Top Toolbar */}
			<Toolbar />

			{/* Main Content Area */}
			<div className="flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
				{/* Left Sidebar - Collapsible Sections */}
				<div className="border-r border-border bg-surface flex flex-col overflow-hidden" style={{ width: leftSidebar.size, minWidth: 200, maxWidth: 600 }}>
					{/* File Explorer - Always Visible */}
					{!poppedPanels.explorer.isPopped && (
						<div className="flex flex-col border-b border-border">
							<SectionHeader label="Explorer" panelId="explorer" isOpen={fileExplorerOpen} onToggle={() => setFileExplorerOpen(!fileExplorerOpen)} />
							{fileExplorerOpen && (
								<div className="max-h-[40vh] overflow-auto">
									<FileExplorer />
								</div>
							)}
						</div>
					)}
					{poppedPanels.explorer.isPopped && (
						<FloatingPanel id="explorer" title="Explorer">
							<FileExplorer />
						</FloatingPanel>
					)}

					{/* Widget Palette - Visible when Designer tab active */}
					{isDesignerTabActive && !poppedPanels.widgets.isPopped && (
						<div className="flex flex-col border-b border-border" data-tour="widget-palette">
							<SectionHeader label="Widgets" panelId="widgets" isOpen={paletteOpen} onToggle={() => setPaletteOpen(!paletteOpen)} />
							{paletteOpen && (
								<div className="max-h-[30vh] overflow-auto">
									<WidgetPalette />
								</div>
							)}
						</div>
					)}
					{isDesignerTabActive && poppedPanels.widgets.isPopped && (
						<FloatingPanel id="widgets" title="Widgets">
							<WidgetPalette />
						</FloatingPanel>
					)}

					{/* Widget Tree - Visible when Designer tab active */}
					{isDesignerTabActive && !poppedPanels.structure.isPopped && (
						<div className="flex flex-col border-b border-border flex-1 overflow-hidden">
							<SectionHeader label="Structure" panelId="structure" isOpen={treeOpen} onToggle={() => setTreeOpen(!treeOpen)} />
							{treeOpen && (
								<div className="flex-1 overflow-auto">
									<WidgetTree />
								</div>
							)}
						</div>
					)}
					{isDesignerTabActive && poppedPanels.structure.isPopped && (
						<FloatingPanel id="structure" title="Structure">
							<WidgetTree />
						</FloatingPanel>
					)}
				</div>

				{/* Left Sidebar Resize Handle */}
				<div
					className={`w-1 cursor-col-resize shrink-0 transition-colors ${
						leftSidebar.isResizing
							? "bg-python-blue"
							: "bg-border hover:bg-python-blue/50"
					}`}
					onMouseDown={leftSidebar.onMouseDown}
				/>

				{/* Center - TabBar + EditorPane(s) */}
				<div className="flex-1 flex flex-col overflow-hidden relative" data-tour="canvas">
					<TabBar />
					<BreadcrumbBar />

					{/* Alignment Tools - shown when 2+ widgets selected in Designer mode */}
					{isDesignerTabActive && <AlignmentTools />}

					<div className="flex-1 flex overflow-hidden">
						{(() => {
							if (splitMode === "vertical") {
								return (
									<>
										{/* Left Pane */}
										<div
											className="flex flex-col overflow-hidden"
											style={{ width: `${splitRatio * 100}%`, height: '100%' }}>
											<EditorPane paneId="left" />
										</div>

										{/* Split Resize Handle */}
										<div
											className="w-1 self-stretch bg-border hover:bg-python-blue cursor-col-resize transition-colors"
											onMouseDown={(e) => {
												e.preventDefault();
												const container = e.currentTarget
													.parentElement as HTMLElement;
												const containerRect = container.getBoundingClientRect();

												const handleMouseMove = (e: MouseEvent) => {
													const newRatio =
														(e.clientX - containerRect.left) /
														containerRect.width;
													setSplitRatio(newRatio);
												};

												const handleMouseUp = () => {
													document.removeEventListener(
														"mousemove",
														handleMouseMove,
													);
													document.removeEventListener(
														"mouseup",
														handleMouseUp,
													);
												};

												document.addEventListener("mousemove", handleMouseMove);
												document.addEventListener("mouseup", handleMouseUp);
											}}
										/>

										{/* Right Pane */}
										<div className="flex-1 flex flex-col overflow-hidden" style={{ height: '100%' }}>
											<EditorPane paneId="right" />
										</div>
									</>
								);
							}

							// Single pane mode
							return (
								<div className="flex-1 w-full flex flex-col overflow-hidden">
									<EditorPane />
								</div>
							);
						})()}
					</div>
				</div>

				{/* Right Sidebar - Always visible */}
				<>
					{/* Resize handle */}
					<div
						className={`w-1 cursor-col-resize shrink-0 transition-colors ${
							rightSidebar.isResizing
								? "bg-python-blue"
								: "bg-border hover:bg-python-blue/50"
						}`}
						onMouseDown={rightSidebar.onMouseDown}
					/>

					{/* Right Sidebar with collapsible panels */}
					<div
						className="flex flex-col h-full border-l border-border bg-surface overflow-hidden"
						style={{ width: rightSidebar.size, minWidth: 240, maxWidth: 800 }}>

						{/* Property Panel - Only show in Designer mode */}
						{isDesignerTabActive && !poppedPanels.properties.isPopped && (
							<>
								<div className="shrink-0 overflow-auto" style={{ maxHeight: propertyPanel.size }} data-tour="property-panel">
									<ErrorBoundary label="Properties">
										<PropertyPanel onPopOut={() => popOut("properties")} />
									</ErrorBoundary>
								</div>

								{/* Resize handle between Property and Code Preview */}
								<div
									className={`h-1 cursor-row-resize shrink-0 transition-colors ${
										propertyPanel.isResizing
											? "bg-python-blue"
											: "bg-border hover:bg-python-blue/50"
									}`}
									onMouseDown={propertyPanel.onMouseDown}
								/>
							</>
						)}
						{isDesignerTabActive && poppedPanels.properties.isPopped && (
							<FloatingPanel id="properties" title="Properties">
								<PropertyPanel />
							</FloatingPanel>
						)}

						{/* Code Preview Panel - Only show in Designer mode */}
						{isDesignerTabActive && !poppedPanels["code-preview"].isPopped && (
							<>
								<div
									className={`${aiChatOpen ? 'shrink-0' : 'flex-1'} overflow-auto`}
									style={aiChatOpen ? { maxHeight: codePanel.size } : undefined}
									data-tour="code-preview">
									<ErrorBoundary label="Code Preview">
										<CodePreview onPopOut={() => popOut("code-preview")} />
									</ErrorBoundary>
								</div>

								{/* Resize handle between Code Preview and AI Chat - only show when AI Chat is open */}
								{aiChatOpen && (
									<div
										className={`h-1 cursor-row-resize shrink-0 transition-colors ${
											codePanel.isResizing
												? "bg-python-blue"
												: "bg-border hover:bg-python-blue/50"
										}`}
										onMouseDown={codePanel.onMouseDown}
									/>
								)}
							</>
						)}
						{isDesignerTabActive && poppedPanels["code-preview"].isPopped && (
							<FloatingPanel id="code-preview" title="Code Preview">
								<CodePreview />
							</FloatingPanel>
						)}

						{/* CODE MODE PANELS - Only show when editing code */}
						{!isDesignerTabActive && (
							<>
								{/* Problems Panel */}
								{!poppedPanels.problems.isPopped && (
									<div className="flex flex-col border-b border-border">
										<SectionHeader
											label="Problems"
											panelId="problems"
											isOpen={problemsPanelOpen}
											onToggle={() => setProblemsPanelOpen(!problemsPanelOpen)}
										/>
										{problemsPanelOpen && (
											<div className="shrink-0 overflow-auto" style={{ maxHeight: problemsPanel.size }}>
												<ProblemsPanel />
											</div>
										)}
									</div>
								)}
								{poppedPanels.problems.isPopped && (
									<FloatingPanel id="problems" title="Problems">
										<ProblemsPanel />
									</FloatingPanel>
								)}

								{/* Resize handle between Problems and Documentation */}
								{problemsPanelOpen && docsPanelOpen && (
									<div
										className={`h-1 cursor-row-resize shrink-0 transition-colors ${
											problemsPanel.isResizing
												? "bg-python-blue"
												: "bg-border hover:bg-python-blue/50"
										}`}
										onMouseDown={problemsPanel.onMouseDown}
									/>
								)}

								{/* Documentation Panel */}
								{!poppedPanels.documentation.isPopped && (
									<div className="flex flex-col border-b border-border">
										<SectionHeader
											label="Documentation"
											panelId="documentation"
											isOpen={docsPanelOpen}
											onToggle={() => setDocsPanelOpen(!docsPanelOpen)}
										/>
										{docsPanelOpen && (
											<div className="shrink-0 overflow-auto" style={{ maxHeight: docsPanel.size }}>
												<DocumentationPanel />
											</div>
										)}
									</div>
								)}
								{poppedPanels.documentation.isPopped && (
									<FloatingPanel id="documentation" title="Documentation">
										<DocumentationPanel />
									</FloatingPanel>
								)}

								{/* Resize handle between Documentation and Code Metrics */}
								{docsPanelOpen && metricsPanelOpen && (
									<div
										className={`h-1 cursor-row-resize shrink-0 transition-colors ${
											docsPanel.isResizing
												? "bg-python-blue"
												: "bg-border hover:bg-python-blue/50"
										}`}
										onMouseDown={docsPanel.onMouseDown}
									/>
								)}

								{/* Code Metrics Panel */}
								{!poppedPanels["code-metrics"].isPopped && (
									<div className="flex flex-col border-b border-border">
										<SectionHeader
											label="Code Metrics"
											panelId="code-metrics"
											isOpen={metricsPanelOpen}
											onToggle={() => setMetricsPanelOpen(!metricsPanelOpen)}
										/>
										{metricsPanelOpen && (
											<div
												className={`${aiChatOpen ? 'shrink-0 overflow-auto' : 'flex-1 overflow-auto'}`}
												style={aiChatOpen ? { maxHeight: metricsPanel.size } : undefined}>
												<CodeMetricsPanel />
											</div>
										)}
									</div>
								)}
								{poppedPanels["code-metrics"].isPopped && (
									<FloatingPanel id="code-metrics" title="Code Metrics">
										<CodeMetricsPanel />
									</FloatingPanel>
								)}

								{/* Resize handle between Code Metrics and AI Chat - only show when AI Chat is open */}
								{metricsPanelOpen && aiChatOpen && (
									<div
										className={`h-1 cursor-row-resize shrink-0 transition-colors ${
											metricsPanel.isResizing
												? "bg-python-blue"
												: "bg-border hover:bg-python-blue/50"
										}`}
										onMouseDown={metricsPanel.onMouseDown}
									/>
								)}
							</>
						)}

						{/* Spacer when AI Chat is collapsed in code view - pushes header to bottom */}
						{!isDesignerTabActive && !aiChatOpen && <div className="flex-1" />}

						{/* AI Chat Panel */}
						{!poppedPanels["ai-chat"].isPopped && (
							<div className={`flex flex-col overflow-hidden border-t border-border ${aiChatOpen ? 'flex-1' : 'shrink-0'}`}>
								<button
									onClick={() => setAIChatOpen(!aiChatOpen)}
									className="flex items-center justify-between px-4 py-3 hover:bg-surface-hover transition-colors shrink-0">
									<span className="text-xs font-semibold text-foreground-muted uppercase tracking-wide">
										AI Chat
									</span>
									<div className="flex items-center gap-1">
										<span
											role="button"
											onClick={(e) => { e.stopPropagation(); popOut("ai-chat"); }}
											title="Pop out panel"
											className="p-0.5 rounded hover:bg-surface-active text-foreground-muted hover:text-foreground transition-colors"
										>
											<SquareArrowOutUpRight className="w-3 h-3" />
										</span>
										{aiChatOpen ? (
											<ChevronUp className="w-4 h-4 text-foreground-muted" />
										) : (
											<ChevronDown className="w-4 h-4 text-foreground-muted" />
										)}
									</div>
								</button>
								{aiChatOpen && (
									<div className="flex-1 overflow-hidden flex flex-col">
										<AIChatPanel
											isOpen={true}
											onClose={() => {}}
										/>
									</div>
								)}
							</div>
						)}
						{poppedPanels["ai-chat"].isPopped && (
							<FloatingPanel id="ai-chat" title="AI Chat">
								<AIChatPanel isOpen={true} onClose={() => {}} />
							</FloatingPanel>
						)}
					</div>
				</>
			</div>

			{/* Status Bar */}
			<StatusBar />

			{/* Bottom Panel (Terminal + REPL) */}
			<BottomPanel />

			{/* Quick File Opener Modal */}
			<QuickFileOpener
				open={quickFileOpenerOpen}
				onOpenChange={setQuickFileOpenerOpen}
			/>

			{/* Examples Modal */}
			<ExamplesModal
				isOpen={examplesModalOpen}
				onClose={() => setExamplesModalOpen(false)}
			/>

			{/* First-run guided tour */}
			<GuidedTour open={tourOpen} onClose={() => setTourOpen(false)} />

			{/* Project health dashboard */}
			<ProjectHealthModal
				isOpen={healthModalOpen}
				onClose={() => setHealthModalOpen(false)}
			/>

			{/* Build wizard */}
			<BuildWizardModal
				isOpen={buildModalOpen}
				onClose={() => setBuildModalOpen(false)}
			/>

			{/* Command Palette */}
			<CommandPalette
				commands={commands}
				isOpen={isCommandPaletteOpen}
				onClose={closePalette}
			/>
		</div>
	);
}
