"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
	Copy,
	Check,
	ChevronUp,
	ChevronDown,
	Download,
	SquareArrowOutUpRight,
} from "lucide-react";
import { useProjectStore } from "@/lib/stores";
import { findProjectNode } from "@/lib/projectFiles";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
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
	const { currentProject, activeFormId } = useProjectStore();
	const { nodes, updateFileContent } = useFileSystemStore();

	// The preview is the form's actual module, which the sync layer keeps up to date.
	const activeForm = (currentProject.forms || []).find((f) => f.id === activeFormId);
	const moduleId = activeForm && findProjectNode(activeForm.pyFileName)?.id;
	const code = (moduleId && nodes[moduleId]?.content) || "";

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
			if (moduleId) updateFileContent(moduleId, value);
		},
		[moduleId, updateFileContent],
	);

	const handleCopy = async () => {
		await navigator.clipboard.writeText(code);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	const handleDownload = () => {
		const url = URL.createObjectURL(new Blob([code], { type: "text/x-python" }));
		const a = document.createElement("a");
		a.href = url;
		a.download = activeForm?.pyFileName ?? "main.py";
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
							key={moduleId}
							value={code}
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
