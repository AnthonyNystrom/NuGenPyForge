"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { X, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PaletteCommand {
	id: string;
	name: string;
	description?: string;
	keywords?: string[];
	shortcut?: string;
	action: () => void;
}

interface CommandPaletteProps {
	commands: PaletteCommand[];
	isOpen: boolean;
	onClose: () => void;
}

export function CommandPalette({ commands, isOpen, onClose }: CommandPaletteProps) {
	const [search, setSearch] = useState("");
	const [selectedIndex, setSelectedIndex] = useState(0);
	const inputRef = useRef<HTMLInputElement>(null);
	const listRef = useRef<HTMLDivElement>(null);

	// Filter commands based on search
	const filteredCommands = commands.filter((cmd) => {
		const searchLower = search.toLowerCase();
		return (
			cmd.name.toLowerCase().includes(searchLower) ||
			cmd.description?.toLowerCase().includes(searchLower) ||
			cmd.keywords?.some((kw) => kw.toLowerCase().includes(searchLower))
		);
	});

	// Reset selection when search changes
	useEffect(() => {
		setSelectedIndex(0);
	}, [search]);

	// Focus input when opened
	useEffect(() => {
		if (isOpen) {
			setSearch("");
			setSelectedIndex(0);
			setTimeout(() => inputRef.current?.focus(), 50);
		}
	}, [isOpen]);

	// Scroll selected item into view
	useEffect(() => {
		if (listRef.current) {
			const selectedElement = listRef.current.children[selectedIndex] as HTMLElement;
			if (selectedElement) {
				selectedElement.scrollIntoView({ block: "nearest", behavior: "smooth" });
			}
		}
	}, [selectedIndex]);

	// Execute selected command
	const executeCommand = useCallback(
		(index: number) => {
			const command = filteredCommands[index];
			if (command) {
				command.action();
				onClose();
			}
		},
		[filteredCommands, onClose]
	);

	// Handle keyboard navigation
	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent) => {
			if (e.key === "Escape") {
				e.preventDefault();
				onClose();
			} else if (e.key === "ArrowDown") {
				e.preventDefault();
				setSelectedIndex((prev) =>
					prev < filteredCommands.length - 1 ? prev + 1 : prev
				);
			} else if (e.key === "ArrowUp") {
				e.preventDefault();
				setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
			} else if (e.key === "Enter") {
				e.preventDefault();
				executeCommand(selectedIndex);
			}
		},
		[onClose, filteredCommands.length, selectedIndex, executeCommand]
	);

	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 z-[9999] flex items-start justify-center pt-[20vh] bg-black/50">
			{/* Modal */}
			<div
				className="bg-surface border border-border rounded-lg shadow-2xl w-full max-w-2xl overflow-hidden"
				onClick={(e) => e.stopPropagation()}>
				{/* Search Input */}
				<div className="flex items-center gap-2 px-4 py-3 border-b border-border">
					<Search className="w-5 h-5 text-foreground-muted" />
					<input
						ref={inputRef}
						type="text"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						onKeyDown={handleKeyDown}
						placeholder="Type a command or search..."
						className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-foreground-muted"
					/>
					<button
						onClick={onClose}
						className="p-1 rounded hover:bg-surface-hover transition-colors">
						<X className="w-4 h-4 text-foreground-muted" />
					</button>
				</div>

				{/* Command List */}
				<div
					ref={listRef}
					className="max-h-96 overflow-auto">
					{filteredCommands.length === 0 ? (
						<div className="px-4 py-8 text-center text-foreground-muted text-sm">
							No commands found
						</div>
					) : (
						filteredCommands.map((command, index) => (
							<button
								key={command.id}
								onClick={() => executeCommand(index)}
								onMouseEnter={() => setSelectedIndex(index)}
								className={cn(
									"w-full flex items-center justify-between px-4 py-3 text-left transition-colors",
									index === selectedIndex
										? "bg-python-blue/10 border-l-2 border-python-blue"
										: "hover:bg-surface-hover border-l-2 border-transparent"
								)}>
								<div className="flex-1">
									<div className="font-medium text-foreground">
										{command.name}
									</div>
									{command.description && (
										<div className="text-xs text-foreground-muted mt-0.5">
											{command.description}
										</div>
									)}
								</div>
								{command.shortcut && (
									<div className="flex items-center gap-1 ml-4">
										{command.shortcut.split("+").map((key, i) => (
											<React.Fragment key={i}>
												{i > 0 && (
													<span className="text-foreground-muted">+</span>
												)}
												<kbd className="px-2 py-1 text-xs font-mono bg-surface-hover border border-border rounded">
													{key}
												</kbd>
											</React.Fragment>
										))}
									</div>
								)}
							</button>
						))
					)}
				</div>

				{/* Footer */}
				<div className="px-4 py-2 border-t border-border bg-surface-hover flex items-center gap-4 text-xs text-foreground-muted">
					<div className="flex items-center gap-1">
						<kbd className="px-1.5 py-0.5 bg-surface border border-border rounded">
							↑↓
						</kbd>
						<span>Navigate</span>
					</div>
					<div className="flex items-center gap-1">
						<kbd className="px-1.5 py-0.5 bg-surface border border-border rounded">
							Enter
						</kbd>
						<span>Select</span>
					</div>
					<div className="flex items-center gap-1">
						<kbd className="px-1.5 py-0.5 bg-surface border border-border rounded">
							Esc
						</kbd>
						<span>Close</span>
					</div>
				</div>
			</div>
		</div>
	);
}

/**
 * Hook to manage command palette state and keyboard shortcut
 */
export function useCommandPalette() {
	const [isOpen, setIsOpen] = useState(false);

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			// Ctrl+Shift+P or Cmd+Shift+P
			if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "p") {
				e.preventDefault();
				setIsOpen(true);
			}

			// Ctrl+K or Cmd+K (alternative)
			if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "k") {
				e.preventDefault();
				setIsOpen(true);
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, []);

	return {
		isOpen,
		openPalette: () => setIsOpen(true),
		closePalette: () => setIsOpen(false),
	};
}
