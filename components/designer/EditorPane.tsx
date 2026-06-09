"use client";

import React, { useCallback } from "react";
import { FileQuestion, FileText, ImageIcon, FileArchive } from "lucide-react";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import { useEditorLayoutStore } from "@/lib/stores/editorLayoutStore";
import { useProjectStore } from "@/lib/stores/projectStore";
import { useCodeEditorStore } from "@/lib/stores";
import { Canvas } from "./Canvas";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { CodeEditor } from "./CodeEditor";

interface EditorPaneProps {
	paneId?: "left" | "right";
}

export function EditorPane({ paneId = "left" }: EditorPaneProps) {
	const { activeFileId, nodes, updateFileContent, findNodeByPath } = useFileSystemStore();
	const { splitMode, leftPaneFileId, rightPaneFileId } = useEditorLayoutStore();
	const { projectRootId } = useProjectStore();
	const { setEditorCode } = useCodeEditorStore();

	// Determine which file to display based on pane
	const fileIdToDisplay =
		splitMode === "vertical" && paneId === "right"
			? rightPaneFileId || activeFileId
			: splitMode === "vertical" && paneId === "left"
				? leftPaneFileId || activeFileId
				: activeFileId;

	// Handler for file content changes with bi-directional sync
	const handleContentChange = useCallback(
		(value: string) => {
			// Always update file system
			if (fileIdToDisplay) {
				updateFileContent(fileIdToDisplay, value);

				// If this is main.py, also update code editor store
				if (projectRootId && nodes[projectRootId]) {
					const rootNode = nodes[projectRootId];
					const mainPyPath = `${rootNode.path}/main.py`;
					const mainPyNode = findNodeByPath(mainPyPath);

					if (mainPyNode && mainPyNode.id === fileIdToDisplay) {
						setEditorCode(value);
					}
				}
			}
		},
		[fileIdToDisplay, updateFileContent, projectRootId, nodes, findNodeByPath, setEditorCode]
	);

	// No file open - show empty state
	if (!fileIdToDisplay) {
		return (
			<div className="flex flex-col items-center justify-center h-full bg-background text-foreground-muted">
				<FileQuestion className="w-16 h-16 mb-4 opacity-20" />
				<p className="text-sm">No file open</p>
				<p className="text-xs mt-2">
					Open a file from the explorer or create a new project
				</p>
			</div>
		);
	}

	const activeNode = nodes[fileIdToDisplay];

	// Node not found
	if (!activeNode) {
		return (
			<div className="flex flex-col items-center justify-center h-full bg-background text-foreground-muted">
				<FileQuestion className="w-16 h-16 mb-4 opacity-20" />
				<p className="text-sm">File not found</p>
			</div>
		);
	}

	// Designer canvas (.ngpf files)
	if (activeNode.name.endsWith(".ngpf")) {
		return (
			<div className="flex-1 w-full flex flex-col overflow-hidden">
				<ErrorBoundary label="Canvas">
					<Canvas />
				</ErrorBoundary>
			</div>
		);
	}

	// Binary files (images, fonts, etc.) - show preview, not editor
	if (activeNode.isBinary) {
		const isImage = /\.(png|jpg|jpeg|gif|bmp|svg|webp|ico)$/i.test(activeNode.name);

		return (
			<div className="flex-1 w-full flex flex-col items-center justify-center bg-background overflow-auto p-8">
				{isImage && activeNode.binaryContent ? (
					<>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src={activeNode.binaryContent}
							alt={activeNode.name}
							className="max-w-full max-h-[70vh] object-contain rounded border border-border"
						/>
						<p className="text-xs text-foreground-muted mt-4">{activeNode.name}</p>
					</>
				) : (
					<>
						<FileArchive className="w-16 h-16 mb-4 opacity-20 text-foreground-muted" />
						<p className="text-sm text-foreground-muted">{activeNode.name}</p>
						<p className="text-xs text-foreground-muted mt-2">
							Binary file — cannot be edited in the text editor
						</p>
					</>
				)}
			</div>
		);
	}

	// Determine file type and editor settings
	const getFileEditorConfig = (fileName: string) => {
		if (fileName.endsWith(".py")) {
			return { language: "python" as const, linting: true };
		}
		if (fileName.endsWith(".json")) {
			return { language: "json" as const, linting: false };
		}
		if (fileName.endsWith(".txt")) {
			return { language: "plaintext" as const, linting: false };
		}
		if (fileName.endsWith(".md") || fileName.endsWith(".markdown")) {
			return { language: "plaintext" as const, linting: false };
		}
		if (fileName.endsWith(".yaml") || fileName.endsWith(".yml")) {
			return { language: "plaintext" as const, linting: false };
		}
		if (fileName.endsWith(".toml")) {
			return { language: "plaintext" as const, linting: false };
		}
		if (fileName.endsWith(".ini") || fileName.endsWith(".cfg")) {
			return { language: "plaintext" as const, linting: false };
		}
		if (fileName.endsWith(".xml") || fileName.endsWith(".html")) {
			return { language: "plaintext" as const, linting: false };
		}
		if (fileName.endsWith(".css") || fileName.endsWith(".scss")) {
			return { language: "plaintext" as const, linting: false };
		}
		if (
			fileName.endsWith(".js") ||
			fileName.endsWith(".ts") ||
			fileName.endsWith(".jsx") ||
			fileName.endsWith(".tsx")
		) {
			return { language: "plaintext" as const, linting: false };
		}
		// Default to plain text
		return { language: "plaintext" as const, linting: false };
	};

	const config = getFileEditorConfig(activeNode.name);

	return (
		<div className="flex-1 w-full flex flex-col overflow-hidden">
			<CodeEditor
				value={activeNode.content || ""}
				onChange={handleContentChange}
				language={config.language}
				linting={config.linting}
				fileId={fileIdToDisplay || undefined}
				fileName={activeNode.name}
			/>
		</div>
	);
}
