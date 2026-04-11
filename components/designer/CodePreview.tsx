"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import {
	Copy,
	Check,
	ChevronUp,
	ChevronDown,
	Download,
	SquareArrowOutUpRight,
} from "lucide-react";
import { useWidgetStore, useProjectStore, useCodeEditorStore } from "@/lib/stores";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import JSZip from "jszip";
import { generateTkinterCode } from "@/lib/generators/tkinter";
import { generatePyQtCode } from "@/lib/generators/pyqt";
import { generateCustomTkinterCode } from "@/lib/generators/customtkinter";
import { generateTogaCode } from "@/lib/generators/toga";
import { generateWxPythonCode } from "@/lib/generators/wxpython";
import { generateKivyCode } from "@/lib/generators/kivy";
import { mergeGeneratedWithUserCode } from "@/lib/codeMerge";
import { MonacoEditorWrapper } from "@/components/designer/MonacoEditor";
import {
	registerHoverProvider,
	registerCompletionsProvider,
	registerColorProvider,
	registerFormatProvider,
	setupTodoHighlighter,
	setupWidgetRegionDecorations,
} from "@/lib/monaco";
import type { editor as MonacoEditor } from "monaco-editor";
import type { Monaco } from "@monaco-editor/react";

export function CodePreview({ onPopOut }: { onPopOut?: () => void }) {
	const [isExpanded, setIsExpanded] = useState(true);
	const [copied, setCopied] = useState(false);
	// Track the last generated code we wrote, so we only write when widgets actually changed
	const prevGeneratedCodeRef = useRef<string | null>(null);

	const { widgets } = useWidgetStore();
	const { currentProject, projectRootId, activeFormId } = useProjectStore();
	const { nodes, findNodeByPath, updateFileContent } = useFileSystemStore();
	const {
		editorCode,
		setEditorCode,
		updateGeneratedCode,
	} = useCodeEditorStore();

	// Derive active form for code generation
	const activeForm = useMemo(() => {
		return (currentProject.forms || []).find((f) => f.id === activeFormId);
	}, [currentProject.forms, activeFormId]);

	// Generate code from widgets
	const generatedCode = useMemo(() => {
		const options = {
			className: activeForm?.className || "App",
			windowTitle: activeForm?.name || currentProject.name,
			windowSize: activeForm?.canvasSize || currentProject.canvasSize,
			includeComments: true,
			icon: activeForm?.isMain ? currentProject.icon : undefined,
			isMainForm: activeForm?.isMain ?? true,
		};

		switch (currentProject.framework) {
			case "tkinter":
				return generateTkinterCode(widgets, options);
			case "pyqt":
				return generatePyQtCode(widgets, options);
			case "customtkinter":
				return generateCustomTkinterCode(widgets, options);
			case "toga":
				return generateTogaCode(widgets, options);
			case "wxpython":
				return generateWxPythonCode(widgets, options);
			case "kivy":
				return generateKivyCode(widgets, options);
			default:
				return "# Select a framework to generate code";
		}
	}, [widgets, currentProject, activeForm]);

	// Feed generated code into the store and sync to file system
	useEffect(() => {
		// Only process when generated code actually changed (widgets changed).
		// If generatedCode is the same as last time, nothing changed in the designer
		// — skip entirely to avoid overwriting any manual edits in the editor.
		if (generatedCode === prevGeneratedCodeRef.current) return;
		prevGeneratedCodeRef.current = generatedCode;

		// Read nodes directly from store (not as reactive dep) so this effect
		// only re-runs when generatedCode changes, not on every file-system write.
		const { nodes: currentNodes, findNodeByPath: findNode } = useFileSystemStore.getState();
		const hasFileSystem = Object.keys(currentNodes).length > 0;

		if (!hasFileSystem) {
			// No virtual file system yet — just show generated code in the editor
			setEditorCode(generatedCode);
			updateGeneratedCode(generatedCode);
			return;
		}

		// Determine target .py file (per-form or fallback to main.py)
		const pyFileName = activeForm?.pyFileName || "main.py";
		let targetPyNode = null;

		if (projectRootId && currentNodes[projectRootId]) {
			const rootNode = currentNodes[projectRootId];
			const pyPath = `${rootNode.path}/${pyFileName}`;
			targetPyNode = findNode(pyPath);
		}

		if (!targetPyNode) {
			const allFiles = Object.values(currentNodes).filter((node) => node.type === "file");
			targetPyNode = allFiles.find((node) => node.name === pyFileName) ?? null;
		}

		if (targetPyNode) {
			// Merge: keep user's event handlers/custom code while updating widget setup
			const mergedCode = mergeGeneratedWithUserCode(targetPyNode.content, generatedCode);
			if (targetPyNode.content !== mergedCode) {
				updateFileContent(targetPyNode.id, mergedCode);
			}
			// Show the merged result in the editor
			setEditorCode(mergedCode);
			updateGeneratedCode(mergedCode);
		} else {
			setEditorCode(generatedCode);
			updateGeneratedCode(generatedCode);
		}
	}, [generatedCode, updateGeneratedCode, projectRootId, activeForm, updateFileContent, setEditorCode]);

	const todoDisposableRef = useRef<{ dispose(): void } | null>(null);
	const widgetRegionDisposableRef = useRef<{ dispose(): void } | null>(null);

	const handleEditorMount = useCallback((editor: MonacoEditor.IStandaloneCodeEditor, monaco: Monaco) => {
		registerHoverProvider(monaco);
		registerCompletionsProvider(monaco);
		registerColorProvider(monaco);
		registerFormatProvider(monaco);

		todoDisposableRef.current?.dispose();
		todoDisposableRef.current = setupTodoHighlighter(editor, monaco);

		widgetRegionDisposableRef.current?.dispose();
		widgetRegionDisposableRef.current = setupWidgetRegionDecorations(editor, monaco);

		// No linting in Code Preview — it shows generated code where
		// Ruff warnings aren't actionable and just create visual noise.
	}, []);

	useEffect(() => {
		return () => {
			todoDisposableRef.current?.dispose();
			widgetRegionDisposableRef.current?.dispose();
		};
	}, []);

	const handleEditorChange = useCallback(
		(value: string) => {
			setEditorCode(value);

			// Also sync to file system (main.py)
			if (projectRootId && nodes[projectRootId]) {
				const rootNode = nodes[projectRootId];
				const mainPyPath = `${rootNode.path}/main.py`;
				const mainPyNode = findNodeByPath(mainPyPath);

				if (mainPyNode) {
					updateFileContent(mainPyNode.id, value);
				}
			}
		},
		[setEditorCode, projectRootId, nodes, findNodeByPath, updateFileContent],
	);

	const handleCopy = async () => {
		await navigator.clipboard.writeText(editorCode);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	const handleDownload = async () => {
		const zip = new JSZip();
		const fileName = currentProject.name.replace(/\s+/g, "_").toLowerCase();

		// Use editorCode (may be manually edited)
		zip.file(`${fileName}.py`, editorCode);

		const requirements: string[] = [];

		if (currentProject.framework === "tkinter") {
			if (currentProject.icon || widgets.some((w) => w.type === "image"))
				requirements.push("Pillow");
		} else if (currentProject.framework === "customtkinter") {
			requirements.push("customtkinter");
			requirements.push("packaging");
			requirements.push("darkdetect");
			requirements.push("Pillow");
		} else if (currentProject.framework === "pyqt") {
			requirements.push("PyQt5");
		}

		if (requirements.length > 0) {
			zip.file("requirements.txt", requirements.join("\n"));
		}

		const blob = await zip.generateAsync({ type: "blob" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${fileName}.zip`;
		a.click();
		URL.revokeObjectURL(url);
	};

	return (
		<div className="flex-1 flex flex-col" style={{ minHeight: 0 }}>
			{/* Header */}
			<div className="flex items-center justify-between px-4 py-3 hover:bg-surface-hover transition-colors border-t border-border">
				<div
					className="flex items-center gap-2 flex-1 cursor-pointer"
					onClick={() => setIsExpanded(!isExpanded)}
					role="button"
					tabIndex={0}
					onKeyDown={(e) =>
						e.key === "Enter" && setIsExpanded(!isExpanded)
					}>
					<span className="text-xs font-semibold text-foreground-muted uppercase tracking-wide">
						Code Preview
					</span>
					<span className="text-xs text-foreground-muted bg-surface-hover px-2 py-0.5 rounded">
						{currentProject.framework}
					</span>
				</div>
				<div className="flex items-center gap-1">
					{isExpanded && (
						<>
							<button
								onClick={handleCopy}
								className="p-1.5 rounded hover:bg-surface-active transition-colors"
								title="Copy code">
								{copied ? (
									<Check className="w-4 h-4 text-success" />
								) : (
									<Copy className="w-4 h-4 text-foreground-muted" />
								)}
							</button>
							<button
								onClick={handleDownload}
								className="p-1.5 rounded hover:bg-surface-active transition-colors"
								title="Download .py file">
								<Download className="w-4 h-4 text-foreground-muted" />
							</button>
						</>
					)}
					{onPopOut && (
						<button
							onClick={onPopOut}
							className="p-1.5 rounded hover:bg-surface-active transition-colors"
							title="Pop out panel">
							<SquareArrowOutUpRight className="w-4 h-4 text-foreground-muted" />
						</button>
					)}
					<button
						onClick={() => setIsExpanded(!isExpanded)}
						className="p-1.5 rounded hover:bg-surface-active transition-colors"
						title={isExpanded ? "Collapse" : "Expand"}>
						{isExpanded ? (
							<ChevronUp className="w-4 h-4 text-foreground-muted" />
						) : (
							<ChevronDown className="w-4 h-4 text-foreground-muted" />
						)}
					</button>
				</div>
			</div>

			{/* Code Editor */}
			{isExpanded && (
				<div className="flex-1 relative bg-background-secondary" style={{ minHeight: 200 }}>
					<div className="absolute inset-0">
						<MonacoEditorWrapper
							value={editorCode}
							onChange={handleEditorChange}
							language="python"
							height="100%"
							className="text-xs"
							onEditorMount={handleEditorMount}
						/>
					</div>
				</div>
			)}
		</div>
	);
}
