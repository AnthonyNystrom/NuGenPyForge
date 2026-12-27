"use client";

import React, { useState } from "react";
import { FilePlus, FolderPlus, Layers } from "lucide-react";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import { addFormToProject, nameProblem } from "@/lib/projectInitializer";
import { toast } from "@/components/ui/Toast";
import { FileTreeNode } from "./FileTreeNode";

export function FileExplorer() {
	const { rootId, createFile, createFolder, openFile } = useFileSystemStore();
	const [isCreatingFile, setIsCreatingFile] = useState(false);
	const [isCreatingFolder, setIsCreatingFolder] = useState(false);
	const [isCreatingForm, setIsCreatingForm] = useState(false);
	const [newName, setNewName] = useState("");

	const handleNewFile = () => {
		setIsCreatingFile(true);
		setIsCreatingFolder(false);
		setIsCreatingForm(false);
		setNewName("");
	};

	const handleNewFolder = () => {
		setIsCreatingFolder(true);
		setIsCreatingFile(false);
		setIsCreatingForm(false);
		setNewName("");
	};

	const handleNewForm = () => {
		setIsCreatingForm(true);
		setIsCreatingFile(false);
		setIsCreatingFolder(false);
		setNewName("");
	};

	const handleConfirmCreate = () => {
		const name = newName.trim();
		if (!name || !rootId) return;

		const problem = isCreatingForm
			? addFormToProject(name.replace(/\.ngpf$/i, ""))
			: nameProblem(rootId, name);
		if (problem) {
			toast.error(problem);
			return; // keep the input open so the name can be corrected
		}
		if (isCreatingFile) openFile(createFile(rootId, name));
		else if (isCreatingFolder) createFolder(rootId, name);

		setIsCreatingFile(false);
		setIsCreatingFolder(false);
		setIsCreatingForm(false);
		setNewName("");
	};

	const handleCancelCreate = () => {
		setIsCreatingFile(false);
		setIsCreatingFolder(false);
		setIsCreatingForm(false);
		setNewName("");
	};

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === "Enter") {
			e.preventDefault();
			handleConfirmCreate();
		} else if (e.key === "Escape") {
			e.preventDefault();
			handleCancelCreate();
		}
	};

	return (
		<div className="flex flex-col h-full bg-surface">
			{/* Action Buttons */}
			<div className="flex items-center justify-end gap-1 px-3 py-2 border-b border-border">
				<button
					onClick={handleNewForm}
					className="p-1 rounded hover:bg-surface-hover transition-colors"
					title="New Form">
					<Layers className="w-3.5 h-3.5 text-foreground-muted" />
				</button>
				<button
					onClick={handleNewFile}
					className="p-1 rounded hover:bg-surface-hover transition-colors"
					title="New File">
					<FilePlus className="w-3.5 h-3.5 text-foreground-muted" />
				</button>
				<button
					onClick={handleNewFolder}
					className="p-1 rounded hover:bg-surface-hover transition-colors"
					title="New Folder">
					<FolderPlus className="w-3.5 h-3.5 text-foreground-muted" />
				</button>
			</div>

			{/* File Tree */}
			<div className="flex-1 overflow-auto">
				{!rootId && (
					<div className="flex flex-col items-center justify-center h-full p-4 text-center">
						<p className="text-sm text-foreground-muted mb-3">
							No project open
						</p>
					</div>
				)}

				{rootId && <FileTreeNode nodeId={rootId} level={0} />}

				{/* Inline create input */}
				{(isCreatingFile || isCreatingFolder || isCreatingForm) && (
					<div className="flex items-center gap-1 px-2 py-1 bg-surface-hover">
						<input
							type="text"
							value={newName}
							onChange={(e) => setNewName(e.target.value)}
							onKeyDown={handleKeyDown}
							onBlur={handleCancelCreate}
							placeholder={
								isCreatingForm
									? "FormName"
									: isCreatingFile
										? "filename.py"
										: "folder-name"
							}
							className="flex-1 px-2 py-1 text-xs bg-background border border-border rounded outline-none focus:border-python-blue"
							autoFocus
						/>
					</div>
				)}
			</div>
		</div>
	);
}
