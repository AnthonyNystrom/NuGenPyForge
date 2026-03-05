"use client";

import React, { useState } from "react";
import {
	X,
	File,
	FileCode,
	FileJson,
	Layers,
	Copy,
	FileText,
	Columns,
	Minimize2,
	ImageIcon,
	Type,
} from "lucide-react";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import { useEditorLayoutStore } from "@/lib/stores/editorLayoutStore";
import { useProjectStore } from "@/lib/stores/projectStore";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

function getFileIcon(fileName: string) {
	const ext = fileName.split(".").pop()?.toLowerCase();

	// Code files
	if (fileName.endsWith(".py")) {
		return <FileCode className="w-3.5 h-3.5 text-python-blue" />;
	}
	if (ext === "js" || ext === "ts" || ext === "jsx" || ext === "tsx") {
		return <FileCode className="w-3.5 h-3.5 text-python-yellow" />;
	}

	// Data files
	if (fileName.endsWith(".json")) {
		return <FileJson className="w-3.5 h-3.5 text-python-yellow" />;
	}
	if (ext === "yaml" || ext === "yml" || ext === "toml") {
		return <FileJson className="w-3.5 h-3.5 text-foreground-muted" />;
	}

	// Designer files
	if (fileName.endsWith(".ngpf")) {
		return <Layers className="w-3.5 h-3.5 text-python-blue" />;
	}

	// Image files
	if (["png", "jpg", "jpeg", "gif", "svg", "webp", "bmp", "ico"].includes(ext || "")) {
		return <ImageIcon className="w-3.5 h-3.5 text-green-500" />;
	}

	// Font files
	if (["ttf", "otf", "woff", "woff2"].includes(ext || "")) {
		return <Type className="w-3.5 h-3.5 text-purple-500" />;
	}

	// Text/documentation files
	if (ext === "md" || ext === "txt" || ext === "rst") {
		return <FileText className="w-3.5 h-3.5 text-foreground-muted" />;
	}

	// Default
	return <File className="w-3.5 h-3.5 text-foreground-muted" />;
}

export function TabBar() {
	const { openFileIds, activeFileId, nodes, setActiveFile, closeFile } =
		useFileSystemStore();
	const { splitMode, enableSplitView, disableSplitView } =
		useEditorLayoutStore();
	const { currentProject } = useProjectStore();
	const [contextMenuOpen, setContextMenuOpen] = useState<string | null>(null);
	const [contextMenuPosition, setContextMenuPosition] = useState({ x: 0, y: 0 });

	// Helper: check if a file is the main form's .ngpf (unclosable)
	const isMainFormTab = (fileName: string): boolean => {
		if (!fileName.endsWith(".ngpf")) return false;
		const formName = fileName.replace(".ngpf", "");
		const forms = currentProject.forms || [];
		const form = forms.find((f) => f.name === formName);
		return form?.isMain ?? (fileName === "MainWindow.ngpf" || fileName === "Designer.ngpf");
	};

	if (openFileIds.length === 0) {
		return null; // No tabs to show
	}

	const handleCloseOthers = (fileId: string) => {
		openFileIds.forEach((id) => {
			const node = nodes[id];
			if (id !== fileId && node && !isMainFormTab(node.name)) {
				closeFile(id);
			}
		});
		setContextMenuOpen(null);
	};

	const handleCloseAll = () => {
		openFileIds.forEach((id) => {
			const node = nodes[id];
			if (node && !isMainFormTab(node.name)) {
				closeFile(id);
			}
		});
		setContextMenuOpen(null);
	};

	const handleCloseToRight = (fileId: string) => {
		const currentIndex = openFileIds.indexOf(fileId);
		openFileIds.slice(currentIndex + 1).forEach((id) => {
			const node = nodes[id];
			if (node && !isMainFormTab(node.name)) {
				closeFile(id);
			}
		});
		setContextMenuOpen(null);
	};

	const handleCopyPath = (path: string) => {
		navigator.clipboard.writeText(path);
		setContextMenuOpen(null);
	};

	const handleToggleSplit = () => {
		if (splitMode === "vertical") {
			disableSplitView();
		} else {
			enableSplitView();
		}
	};

	return (
		<>
			<div className="flex items-center bg-surface border-b border-border overflow-x-auto scrollbar-thin">
				{openFileIds.map((fileId, index) => {
					const node = nodes[fileId];
					if (!node) return null;

					const isActive = fileId === activeFileId;
					const isDesignerTab = node.name.endsWith(".ngpf");
					const isUnclosable = isMainFormTab(node.name);

					return (
						<div
							key={fileId}
							className={`flex items-center gap-2 px-3 py-2 border-r border-border cursor-pointer shrink-0 transition-colors ${
								isActive
									? "bg-background text-foreground"
									: "text-foreground-muted hover:bg-surface-hover"
							}`}
							onClick={() => setActiveFile(fileId)}
							onContextMenu={(e) => {
								e.preventDefault();
								setContextMenuPosition({ x: e.clientX, y: e.clientY });
								setContextMenuOpen(fileId);
							}}
							title={node.path}>
							{/* File icon */}
							{getFileIcon(node.name)}

							{/* File name */}
							<span className="text-xs font-medium select-none">
								{node.name}
							</span>

							{/* Close button - disabled for main form tab only */}
							{!isUnclosable && (
								<button
									onClick={(e) => {
										e.stopPropagation();
										closeFile(fileId);
									}}
									className="ml-1 p-0.5 rounded hover:bg-surface-active transition-colors"
									title="Close">
									<X className="w-3 h-3" />
								</button>
							)}
						</div>
					);
				})}

				{/* Split View Toggle */}
				<button
					onClick={handleToggleSplit}
					className="ml-auto px-3 py-2 text-foreground-muted hover:text-foreground hover:bg-surface-hover transition-colors"
					title={
						splitMode === "vertical" ? "Close split view" : "Split view"
					}>
					{splitMode === "vertical" ? (
						<Minimize2 className="w-4 h-4" />
					) : (
						<Columns className="w-4 h-4" />
					)}
				</button>
			</div>

			{/* Context Menu Portal */}
			{contextMenuOpen && (
				<DropdownMenu.Root
					open={true}
					onOpenChange={(open) => !open && setContextMenuOpen(null)}>
					<DropdownMenu.Portal>
						<DropdownMenu.Content
							className="min-w-[200px] bg-surface border border-border rounded-lg shadow-lg p-1 z-[100]"
							style={{
								position: "fixed",
								top: contextMenuPosition.y,
								left: contextMenuPosition.x,
							}}
							onInteractOutside={() => setContextMenuOpen(null)}>
							{(() => {
								const node = nodes[contextMenuOpen];
								const isUnclosableTab = node ? isMainFormTab(node.name) : false;
								const fileIndex = openFileIds.indexOf(contextMenuOpen);

								return (
									<>
										{!isUnclosableTab && (
											<>
												<DropdownMenu.Item
													className="flex items-center gap-2 px-3 py-2 text-sm text-foreground rounded hover:bg-surface-hover cursor-pointer outline-none"
													onClick={() => {
														closeFile(contextMenuOpen);
														setContextMenuOpen(null);
													}}>
													<X className="w-4 h-4" />
													Close
												</DropdownMenu.Item>
												<DropdownMenu.Item
													className="flex items-center gap-2 px-3 py-2 text-sm text-foreground rounded hover:bg-surface-hover cursor-pointer outline-none"
													onClick={() => handleCloseOthers(contextMenuOpen)}>
													Close Others
												</DropdownMenu.Item>
												<DropdownMenu.Item
													className="flex items-center gap-2 px-3 py-2 text-sm text-foreground rounded hover:bg-surface-hover cursor-pointer outline-none"
													onClick={() => handleCloseToRight(contextMenuOpen)}
													disabled={fileIndex === openFileIds.length - 1}>
													Close to the Right
												</DropdownMenu.Item>
												<DropdownMenu.Item
													className="flex items-center gap-2 px-3 py-2 text-sm text-foreground rounded hover:bg-surface-hover cursor-pointer outline-none"
													onClick={handleCloseAll}>
													Close All
												</DropdownMenu.Item>
												<DropdownMenu.Separator className="h-px bg-border my-1" />
											</>
										)}
										<DropdownMenu.Item
											className="flex items-center gap-2 px-3 py-2 text-sm text-foreground rounded hover:bg-surface-hover cursor-pointer outline-none"
											onClick={() => handleCopyPath(node?.path || "")}>
											<Copy className="w-4 h-4" />
											Copy Path
										</DropdownMenu.Item>
									</>
								);
							})()}
						</DropdownMenu.Content>
					</DropdownMenu.Portal>
				</DropdownMenu.Root>
			)}
		</>
	);
}
