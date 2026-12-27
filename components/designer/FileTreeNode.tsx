"use client";

import React, { useState } from "react";
import {
	ChevronRight,
	ChevronDown,
	File,
	Folder,
	FolderOpen,
	FileCode,
	FileJson,
	Layers,
	Trash2,
	Edit,
	Copy,
	FilePlus,
	FolderPlus,
	ImageIcon,
	Type,
	FileText,
} from "lucide-react";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import {
	deleteProjectNode,
	describeDeletion,
	duplicateProjectFile,
	nameProblem,
	renameProjectNode,
} from "@/lib/projectInitializer";
import { toast } from "@/components/ui/Toast";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface FileTreeNodeProps {
	nodeId: string;
	level: number;
}

function getFileIcon(fileName: string) {
	const ext = fileName.split(".").pop()?.toLowerCase();

	if (fileName.endsWith(".py")) {
		return <FileCode className="w-4 h-4 text-python-blue" />;
	}
	if (fileName.endsWith(".json")) {
		return <FileJson className="w-4 h-4 text-python-yellow" />;
	}
	if (fileName.endsWith(".ngpf")) {
		return <Layers className="w-4 h-4 text-python-blue" />;
	}
	if (["png", "jpg", "jpeg", "gif", "svg", "webp", "bmp", "ico"].includes(ext || "")) {
		return <ImageIcon className="w-4 h-4 text-green-500" />;
	}
	if (["ttf", "otf", "woff", "woff2"].includes(ext || "")) {
		return <Type className="w-4 h-4 text-purple-500" />;
	}
	if (ext === "md" || ext === "txt" || ext === "rst") {
		return <FileText className="w-4 h-4 text-foreground-muted" />;
	}
	return <File className="w-4 h-4 text-foreground-muted" />;
}

export function FileTreeNode({ nodeId, level }: FileTreeNodeProps) {
	const {
		nodes,
		openFile,
		activeFileId,
		createFile,
		createFolder,
	} = useFileSystemStore();

	const node = nodes[nodeId];
	const [isExpanded, setIsExpanded] = useState(true);
	const [isRenaming, setIsRenaming] = useState(false);
	const [renameValue, setRenameValue] = useState("");
	const [isCreatingFile, setIsCreatingFile] = useState(false);
	const [isCreatingFolder, setIsCreatingFolder] = useState(false);
	const [newName, setNewName] = useState("");
	const [contextMenuOpen, setContextMenuOpen] = useState(false);
	const [contextMenuPosition, setContextMenuPosition] = useState({ x: 0, y: 0 });

	if (!node) return null;

	const isActive = activeFileId === nodeId;
	const isFolder = node.type === "folder";
	const hasChildren = isFolder && node.children && node.children.length > 0;

	const handleClick = (e: React.MouseEvent) => {
		e.stopPropagation();
		if (isFolder) {
			setIsExpanded(!isExpanded);
		} else {
			openFile(nodeId);
		}
	};

	const handleToggleExpand = (e: React.MouseEvent) => {
		e.stopPropagation();
		setIsExpanded(!isExpanded);
	};

	const handleDelete = (e: React.MouseEvent) => {
		e.stopPropagation();
		const deletion = describeDeletion(node);
		if ("problem" in deletion) toast.error(deletion.problem);
		else if (window.confirm(deletion.question)) deleteProjectNode(node);
	};

	const handleStartRename = (e: React.MouseEvent) => {
		e.stopPropagation();
		setIsRenaming(true);
		setRenameValue(node.name);
	};

	const handleConfirmRename = () => {
		const name = renameValue.trim();
		const problem = name ? renameProjectNode(node, name) : null;
		if (problem) toast.error(problem);
		setIsRenaming(false);
	};

	const handleCancelRename = () => {
		setRenameValue(""); // an empty name makes the blur that follows a no-op
		setIsRenaming(false);
	};

	const handleRenameKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === "Enter") {
			e.preventDefault();
			handleConfirmRename();
		} else if (e.key === "Escape") {
			e.preventDefault();
			handleCancelRename();
		}
	};

	const handleDuplicate = (e: React.MouseEvent) => {
		e.stopPropagation();
		duplicateProjectFile(node);
	};

	const handleNewFile = (e: React.MouseEvent) => {
		e.stopPropagation();
		if (isFolder) {
			setIsCreatingFile(true);
			setNewName("");
			if (!isExpanded) setIsExpanded(true);
		}
	};

	const handleNewFolder = (e: React.MouseEvent) => {
		e.stopPropagation();
		if (isFolder) {
			setIsCreatingFolder(true);
			setNewName("");
			if (!isExpanded) setIsExpanded(true);
		}
	};

	const handleConfirmCreate = () => {
		const name = newName.trim();
		if (!name) return;
		const problem = nameProblem(nodeId, name);
		if (problem) {
			toast.error(problem);
			return; // keep the input open so the name can be corrected
		}
		if (isCreatingFile) openFile(createFile(nodeId, name));
		else if (isCreatingFolder) createFolder(nodeId, name);

		setIsCreatingFile(false);
		setIsCreatingFolder(false);
		setNewName("");
	};

	const handleCancelCreate = () => {
		setIsCreatingFile(false);
		setIsCreatingFolder(false);
		setNewName("");
	};

	const handleCreateKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === "Enter") {
			e.preventDefault();
			handleConfirmCreate();
		} else if (e.key === "Escape") {
			e.preventDefault();
			handleCancelCreate();
		}
	};

	return (
		<div>
			<div
				className={`flex items-center gap-1 px-2 py-1 cursor-pointer hover:bg-surface-hover transition-colors ${
					isActive ? "bg-surface-active" : ""
				}`}
				style={{ paddingLeft: `${level * 12 + 8}px` }}
				onClick={handleClick}
				onContextMenu={(e) => {
					e.preventDefault();
					setContextMenuPosition({ x: e.clientX, y: e.clientY });
					setContextMenuOpen(true);
				}}>
				{/* Expand/collapse icon */}
				{isFolder && (
					<button
						onClick={handleToggleExpand}
						className="flex items-center justify-center w-4 h-4">
						{isExpanded ? (
							<ChevronDown className="w-3 h-3 text-foreground-muted" />
						) : (
							<ChevronRight className="w-3 h-3 text-foreground-muted" />
						)}
					</button>
				)}
				{!isFolder && <div className="w-4" />}

				{/* File/folder icon */}
				<div className="flex-shrink-0">
					{isFolder ? (
						isExpanded ? (
							<FolderOpen className="w-4 h-4 text-python-yellow" />
						) : (
							<Folder className="w-4 h-4 text-python-yellow" />
						)
					) : (
						getFileIcon(node.name)
					)}
				</div>

				{/* Name or rename input */}
				{isRenaming ? (
					<input
						type="text"
						value={renameValue}
						onChange={(e) => setRenameValue(e.target.value)}
						onKeyDown={handleRenameKeyDown}
						onBlur={handleConfirmRename}
						className="flex-1 px-1 text-xs bg-background border border-border rounded outline-none focus:border-python-blue"
						autoFocus
						onClick={(e) => e.stopPropagation()}
					/>
				) : (
					<span className="text-xs text-foreground truncate">
						{node.name}
					</span>
				)}
			</div>

			{/* Context Menu */}
			{contextMenuOpen && (
				<div
					style={{
						position: "fixed",
						left: contextMenuPosition.x,
						top: contextMenuPosition.y,
						zIndex: 9999,
					}}>
					<DropdownMenu
						open={true}
						onOpenChange={(open) => !open && setContextMenuOpen(false)}>
						<DropdownMenuTrigger asChild>
							<div style={{ width: 0, height: 0 }} />
						</DropdownMenuTrigger>
						<DropdownMenuContent
							align="start"
							className="w-48"
							onInteractOutside={() => setContextMenuOpen(false)}>
						{isFolder && (
							<>
								<DropdownMenuItem onClick={(e) => { handleNewFile(e); setContextMenuOpen(false); }}>
									<FilePlus className="w-4 h-4 mr-2" />
									New File
								</DropdownMenuItem>
								<DropdownMenuItem onClick={(e) => { handleNewFolder(e); setContextMenuOpen(false); }}>
									<FolderPlus className="w-4 h-4 mr-2" />
									New Folder
								</DropdownMenuItem>
								<DropdownMenuSeparator />
							</>
						)}
						<DropdownMenuItem onClick={(e) => { handleStartRename(e); setContextMenuOpen(false); }}>
							<Edit className="w-4 h-4 mr-2" />
							Rename
						</DropdownMenuItem>
						{!isFolder && (
							<DropdownMenuItem onClick={(e) => { handleDuplicate(e); setContextMenuOpen(false); }}>
								<Copy className="w-4 h-4 mr-2" />
								Duplicate
							</DropdownMenuItem>
						)}
						<DropdownMenuSeparator />
						<DropdownMenuItem onClick={(e) => { handleDelete(e); setContextMenuOpen(false); }} className="text-red-600">
							<Trash2 className="w-4 h-4 mr-2" />
							Delete
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
				</div>
			)}

			{/* Children */}
			{isFolder && isExpanded && hasChildren && (
				<div>
					{node.children?.map((childId) => (
						<FileTreeNode key={childId} nodeId={childId} level={level + 1} />
					))}
				</div>
			)}

			{/* Inline create inputs */}
			{isFolder && isExpanded && (isCreatingFile || isCreatingFolder) && (
				<div
					className="flex items-center gap-1 px-2 py-1 bg-surface-hover"
					style={{ paddingLeft: `${(level + 1) * 12 + 8}px` }}>
					<div className="w-4" />
					{isCreatingFile ? (
						<FileCode className="w-4 h-4 text-python-blue" />
					) : (
						<Folder className="w-4 h-4 text-python-yellow" />
					)}
					<input
						type="text"
						value={newName}
						onChange={(e) => setNewName(e.target.value)}
						onKeyDown={handleCreateKeyDown}
						onBlur={handleCancelCreate}
						placeholder={isCreatingFile ? "filename.py" : "folder-name"}
						className="flex-1 px-1 text-xs bg-background border border-border rounded outline-none focus:border-python-blue"
						autoFocus
					/>
				</div>
			)}
		</div>
	);
}
