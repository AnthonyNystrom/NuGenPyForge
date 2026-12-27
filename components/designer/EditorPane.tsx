"use client";

import React, { useCallback } from "react";
import { FileArchive, FileQuestion } from "lucide-react";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import { useEditorLayoutStore } from "@/lib/stores/editorLayoutStore";
import { useProjectStore } from "@/lib/stores/projectStore";
import { findProjectNode, formForNode } from "@/lib/projectFiles";
import { Canvas } from "./Canvas";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { CodeEditor } from "./CodeEditor";

interface EditorPaneProps {
	paneId?: "left" | "right";
}

export function EditorPane({ paneId = "left" }: EditorPaneProps) {
	const { activeFileId, nodes, updateFileContent } = useFileSystemStore();
	const { splitMode, leftPaneFileId } = useEditorLayoutStore();
	const forms = useProjectStore((s) => s.currentProject.forms);

	// In split view the left pane stays on the file it was opened with; the right
	// pane follows the tabs.
	const pinned = splitMode === "vertical" ? leftPaneFileId : null;
	const pinnedNode = pinned ? nodes[pinned] : undefined;
	const requested = paneId === "left" && pinnedNode ? pinnedNode.id : activeFileId;

	// There is one canvas. When the left pane has it, the right one shows the code.
	const requestedNode = requested ? nodes[requested] : undefined;
	const leftNode = pinnedNode ?? (activeFileId ? nodes[activeFileId] : undefined);
	const showCodeInstead =
		splitMode === "vertical" &&
		paneId === "right" &&
		requestedNode?.name.endsWith(".ngpf") &&
		leftNode?.name.endsWith(".ngpf");
	const formModule = showCodeInstead ? formForNode(requestedNode!)?.pyFileName : undefined;
	const fileIdToDisplay = (formModule && findProjectNode(formModule)?.id) || requested;

	const handleContentChange = useCallback(
		(value: string) => {
			if (fileIdToDisplay) updateFileContent(fileIdToDisplay, value);
		},
		[fileIdToDisplay, updateFileContent],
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
		if (!forms?.some((form) => `${form.name}.ngpf` === activeNode.name)) {
			return (
				<div className="flex flex-col items-center justify-center h-full bg-background text-foreground-muted">
					<FileQuestion className="w-16 h-16 mb-4 opacity-20" />
					<p className="text-sm">This file does not belong to a form of the project</p>
				</div>
			);
		}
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

	const isPython = activeNode.name.endsWith(".py");
	const language = isPython ? "python" : activeNode.name.endsWith(".json") ? "json" : "plaintext";

	return (
		<div className="flex-1 w-full flex flex-col overflow-hidden">
			{/* Keyed by file: a reused editor would let undo bring back the other file's text. */}
			<CodeEditor
				key={activeNode.id}
				value={activeNode.content || ""}
				onChange={handleContentChange}
				language={language}
				linting={isPython}
				fileId={activeNode.id}
				fileName={activeNode.name}
			/>
		</div>
	);
}
