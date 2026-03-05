"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, File, FileCode, FileJson, Layers, FileText } from "lucide-react";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import * as Dialog from "@radix-ui/react-dialog";

interface QuickFileOpenerProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

function getFileIcon(fileName: string) {
	const ext = fileName.split(".").pop()?.toLowerCase();

	if (fileName.endsWith(".py")) {
		return <FileCode className="w-4 h-4 text-python-blue" />;
	}
	if (ext === "js" || ext === "ts" || ext === "jsx" || ext === "tsx") {
		return <FileCode className="w-4 h-4 text-python-yellow" />;
	}
	if (fileName.endsWith(".json")) {
		return <FileJson className="w-4 h-4 text-python-yellow" />;
	}
	if (fileName.endsWith(".ngpf")) {
		return <Layers className="w-4 h-4 text-python-blue" />;
	}
	if (ext === "md" || ext === "txt" || ext === "rst") {
		return <FileText className="w-4 h-4 text-foreground-muted" />;
	}
	return <File className="w-4 h-4 text-foreground-muted" />;
}

export function QuickFileOpener({ open, onOpenChange }: QuickFileOpenerProps) {
	const { nodes, openFile } = useFileSystemStore();
	const [query, setQuery] = useState("");
	const [selectedIndex, setSelectedIndex] = useState(0);
	const inputRef = useRef<HTMLInputElement>(null);

	// Get all files from the file system
	const allFiles = Object.values(nodes).filter((node) => node.type === "file");

	// Fuzzy search algorithm
	const fuzzyMatch = (text: string, query: string): { matches: boolean; score: number } => {
		if (!query) return { matches: true, score: 0 };

		const lowerText = text.toLowerCase();
		const lowerQuery = query.toLowerCase();

		// Simple fuzzy match: check if all query chars exist in order
		let queryIndex = 0;
		let score = 0;

		for (let i = 0; i < lowerText.length; i++) {
			if (lowerText[i] === lowerQuery[queryIndex]) {
				score += 1;
				queryIndex++;
				if (queryIndex === lowerQuery.length) {
					return { matches: true, score };
				}
			}
		}

		return { matches: queryIndex === lowerQuery.length, score };
	};

	// Filter and sort files by fuzzy match
	const filteredFiles = allFiles
		.map((file) => {
			const nameMatch = fuzzyMatch(file.name, query);
			const pathMatch = fuzzyMatch(file.path, query);
			const bestScore = Math.max(nameMatch.score, pathMatch.score);

			return {
				file,
				matches: nameMatch.matches || pathMatch.matches,
				score: bestScore,
			};
		})
		.filter((item) => item.matches)
		.sort((a, b) => b.score - a.score)
		.slice(0, 10); // Show top 10 results

	// Handle keyboard navigation
	useEffect(() => {
		if (!open) {
			setQuery("");
			setSelectedIndex(0);
			return;
		}

		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "ArrowDown") {
				e.preventDefault();
				setSelectedIndex((prev) => Math.min(prev + 1, filteredFiles.length - 1));
			} else if (e.key === "ArrowUp") {
				e.preventDefault();
				setSelectedIndex((prev) => Math.max(prev - 1, 0));
			} else if (e.key === "Enter" && filteredFiles[selectedIndex]) {
				e.preventDefault();
				openFile(filteredFiles[selectedIndex].file.id);
				onOpenChange(false);
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [open, filteredFiles, selectedIndex, openFile, onOpenChange]);

	// Focus input when opened
	useEffect(() => {
		if (open && inputRef.current) {
			inputRef.current.focus();
		}
	}, [open]);

	// Reset selected index when query changes
	useEffect(() => {
		setSelectedIndex(0);
	}, [query]);

	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Portal>
				<Dialog.Overlay className="fixed inset-0 bg-black/50 z-[9999] animate-in fade-in" />
				<Dialog.Content className="fixed top-[20%] left-1/2 -translate-x-1/2 w-full max-w-2xl bg-surface border border-border rounded-lg shadow-2xl z-[9999] animate-in fade-in slide-in-from-top-4">
					{/* Search Input */}
					<div className="flex items-center gap-3 px-4 py-3 border-b border-border">
						<Search className="w-5 h-5 text-foreground-muted" />
						<input
							ref={inputRef}
							type="text"
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							placeholder="Search files by name..."
							className="flex-1 bg-transparent text-foreground placeholder:text-foreground-muted outline-none text-sm"
						/>
						<kbd className="px-2 py-1 text-xs text-foreground-muted bg-surface-hover border border-border rounded">
							ESC
						</kbd>
					</div>

					{/* Results List */}
					<div className="max-h-[400px] overflow-y-auto">
						{filteredFiles.length === 0 ? (
							<div className="px-4 py-8 text-center text-sm text-foreground-muted">
								{query ? "No files found" : "Start typing to search files"}
							</div>
						) : (
							<div className="py-2">
								{filteredFiles.map((item, index) => (
									<button
										key={item.file.id}
										onClick={() => {
											openFile(item.file.id);
											onOpenChange(false);
										}}
										className={`w-full flex items-center gap-3 px-4 py-2 text-left transition-colors ${
											index === selectedIndex
												? "bg-surface-hover"
												: "hover:bg-surface-hover"
										}`}
										onMouseEnter={() => setSelectedIndex(index)}>
										{/* File Icon */}
										{getFileIcon(item.file.name)}

										{/* File Info */}
										<div className="flex-1 min-w-0">
											<div className="text-sm font-medium text-foreground truncate">
												{item.file.name}
											</div>
											<div className="text-xs text-foreground-muted truncate">
												{item.file.path}
											</div>
										</div>

										{/* Keyboard Hint */}
										{index === selectedIndex && (
											<kbd className="px-2 py-1 text-xs text-foreground-muted bg-surface border border-border rounded">
												↵
											</kbd>
										)}
									</button>
								))}
							</div>
						)}
					</div>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
