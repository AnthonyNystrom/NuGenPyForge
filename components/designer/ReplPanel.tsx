"use client";

import React, { useState, useRef, useEffect } from "react";
import { Terminal, Trash2, Play, Loader2 } from "lucide-react";
import { useReplStore } from "@/lib/stores/replStore";
import { useExecutionStore } from "@/lib/stores";

export function ReplPanel() {
	const [input, setInput] = useState("");
	const inputRef = useRef<HTMLTextAreaElement>(null);
	const outputRef = useRef<HTMLDivElement>(null);

	const {
		entries,
		isExecuting,
		sessionId,
		addEntry,
		clearEntries,
		setExecuting,
		setSessionId,
		addToHistory,
		navigateHistory,
		resetHistoryIndex,
	} = useReplStore();

	const { selectedEnvironment } = useExecutionStore();

	// Auto-scroll to bottom when new entries are added
	useEffect(() => {
		if (outputRef.current) {
			outputRef.current.scrollTop = outputRef.current.scrollHeight;
		}
		// Refocus input after output updates (in case it lost focus)
		if (!isExecuting && inputRef.current && document.activeElement !== inputRef.current) {
			inputRef.current.focus();
		}
	}, [entries, isExecuting]);

	const executeCode = async () => {
		if (!input.trim() || isExecuting) return;

		const code = input.trim();
		setInput("");
		resetHistoryIndex();
		addToHistory(code);

		// Add input entry
		addEntry({ type: "input", content: code });

		setExecuting(true);

		// Keep textarea focused during execution
		inputRef.current?.focus();

		try {
			const response = await fetch("/api/python/repl", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					code,
					pythonPath: selectedEnvironment?.path,
					sessionId,
				}),
			});

			const result = await response.json();

			// Update session ID
			if (result.sessionId && result.sessionId !== sessionId) {
				setSessionId(result.sessionId);
			}

			// Add output or error
			if (result.error) {
				addEntry({ type: "error", content: result.error });
			} else if (result.output) {
				addEntry({ type: "output", content: result.output });
			}
		} catch (error: any) {
			addEntry({
				type: "error",
				content: `Network error: ${error.message}`,
			});
		} finally {
			setExecuting(false);
			// Small delay to ensure DOM updates complete before refocusing
			setTimeout(() => {
				inputRef.current?.focus();
			}, 50);
		}
	};

	const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
		// Execute on Ctrl+Enter (for executing multi-line code blocks)
		if (e.key === "Enter" && e.ctrlKey) {
			e.preventDefault();
			executeCode();
			return;
		}

		// Shift+Enter: Allow newline (for multi-line code) - default textarea behavior
		if (e.key === "Enter" && e.shiftKey) {
			// Let the default behavior happen (add newline)
			return;
		}

		// Plain Enter: Execute if single-line, add newline if multi-line
		if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey && !e.altKey) {
			// If there are no newlines, treat as single-line command and execute
			if (!input.includes("\n")) {
				e.preventDefault();
				executeCode();
				return;
			}
			// Otherwise, allow newline (default textarea behavior for multi-line editing)
		}

		// History navigation with Up/Down arrows (Ctrl modifier)
		// Only when input is empty or on first line
		if (e.key === "ArrowUp" && e.ctrlKey) {
			e.preventDefault();
			const historyCommand = navigateHistory("up");
			if (historyCommand !== null) {
				setInput(historyCommand);
			}
			return;
		}

		if (e.key === "ArrowDown" && e.ctrlKey) {
			e.preventDefault();
			const historyCommand = navigateHistory("down");
			if (historyCommand !== null) {
				setInput(historyCommand);
			}
			return;
		}
	};

	return (
		<div className="flex flex-col h-full bg-background border-t border-border">
			{/* Header */}
			<div className="flex items-center justify-between px-3 py-2 bg-surface border-b border-border">
				<div className="flex items-center gap-2">
					<Terminal className="w-4 h-4 text-python-blue" />
					<span className="text-sm font-semibold">Python REPL</span>
					{sessionId && (
						<span className="text-xs text-foreground-muted">
							Session: {sessionId.split("-")[1]}
						</span>
					)}
				</div>
				<div className="flex items-center gap-1">
					<button
						onClick={clearEntries}
						disabled={entries.length === 0}
						title="Clear output"
						className="p-1.5 rounded hover:bg-surface-hover transition-colors text-foreground-muted hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
					>
						<Trash2 className="w-3.5 h-3.5" />
					</button>
				</div>
			</div>

			{/* Output area */}
			<div
				ref={outputRef}
				className="flex-1 overflow-y-auto px-3 py-2 font-mono text-xs space-y-1"
			>
				{entries.length === 0 && (
					<div className="text-foreground-muted text-center py-4">
						<p>Python REPL - Type Python code and press Shift+Enter to execute</p>
						<p className="text-xs mt-2">
							Variables persist across executions in the same session
						</p>
					</div>
				)}

				{entries.map((entry) => (
					<div key={entry.id} className="py-1">
						{entry.type === "input" && (
							<div className="flex gap-2">
								<span className="text-python-blue font-bold">&gt;&gt;&gt;</span>
								<pre className="flex-1 whitespace-pre-wrap break-words">
									{entry.content}
								</pre>
							</div>
						)}
						{entry.type === "output" && (
							<pre className="whitespace-pre-wrap break-words text-foreground-muted pl-6">
								{entry.content}
							</pre>
						)}
						{entry.type === "error" && (
							<pre className="whitespace-pre-wrap break-words text-red-500 pl-6">
								{entry.content}
							</pre>
						)}
					</div>
				))}

				{isExecuting && (
					<div className="flex items-center gap-2 text-foreground-muted pl-6">
						<Loader2 className="w-3 h-3 animate-spin" />
						<span>Executing...</span>
					</div>
				)}
			</div>

			{/* Input area */}
			<div className="border-t border-border p-2">
				<div className="flex gap-2">
					<textarea
						ref={inputRef}
						value={input}
						onChange={(e) => setInput(e.target.value)}
						onKeyDown={handleKeyDown}
						placeholder="Type Python code... (Enter = execute single-line, Shift+Enter = new line, Ctrl+Enter = execute multi-line)"
						className="flex-1 px-3 py-2 bg-surface border border-border rounded text-xs font-mono resize-none focus:outline-none focus:ring-2 focus:ring-python-blue"
						rows={3}
						disabled={isExecuting}
					/>
					<div className="flex flex-col justify-end">
						<button
							onClick={executeCode}
							disabled={!input.trim() || isExecuting}
							className="px-3 py-2 bg-python-blue text-white rounded hover:bg-python-blue/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
							title="Execute (Ctrl+Enter)"
						>
							{isExecuting ? (
								<Loader2 className="w-4 h-4 animate-spin" />
							) : (
								<Play className="w-4 h-4" />
							)}
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
