"use client";

import React, { useState, useRef, useEffect } from "react";
import { Terminal, Trash2, Play, Loader2, RotateCcw } from "lucide-react";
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
	}, [entries]);

	const executeCode = async () => {
		if (!input.trim() || isExecuting) return;

		// Only the end: leading spaces are part of Python code
		const code = input.trimEnd();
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

			if (result.restarted) {
				addEntry({
					type: "error",
					content: "This is a new session: the previous one had ended, so its variables are gone.",
				});
			}
			if (result.sessionId) setSessionId(result.sessionId);

			// An input can print something and then fail
			if (result.output) addEntry({ type: "output", content: result.output.replace(/\n$/, "") });
			if (result.error) addEntry({ type: "error", content: result.error });
		} catch (error) {
			addEntry({
				type: "error",
				content: `Network error: ${error instanceof Error ? error.message : "request failed"}`,
			});
		} finally {
			setExecuting(false);
			// Small delay to ensure DOM updates complete before refocusing
			setTimeout(() => {
				// Not when the user has moved on to another part of the window meanwhile
				if (document.activeElement === document.body) inputRef.current?.focus();
			}, 50);
		}
	};

	const restartSession = async () => {
		if (sessionId) {
			await fetch("/api/python/repl", {
				method: "DELETE",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ sessionId }),
			}).catch(() => { /* an unreachable session ends by itself */ });
		}
		setSessionId(null);
		clearEntries();
		inputRef.current?.focus();
	};

	const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
		if (e.key === "Enter") {
			// Enter runs a single line. Once there are several, it adds another,
			// and Ctrl/Cmd+Enter runs them. Shift+Enter always adds a line.
			const run = e.ctrlKey || e.metaKey || (!e.shiftKey && !e.altKey && !input.includes("\n"));
			if (run) {
				e.preventDefault();
				executeCode();
			}
			return;
		}

		if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
		// In a single line the arrows have nothing else to do. Within several
		// lines they move the cursor, so browsing the history takes Alt or Ctrl
		// (macOS keeps Ctrl+arrows for itself).
		if (input.includes("\n") && !e.altKey && !e.ctrlKey) return;
		e.preventDefault();
		const command = navigateHistory(e.key === "ArrowUp" ? "up" : "down");
		if (command !== null) setInput(command);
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
							Session: {sessionId.slice(5, 13)}
						</span>
					)}
				</div>
				<div className="flex items-center gap-1">
					<button
						onClick={restartSession}
						disabled={!sessionId}
						title="Restart session (forgets all variables)"
						className="p-1.5 rounded hover:bg-surface-hover transition-colors text-foreground-muted hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
					>
						<RotateCcw className="w-3.5 h-3.5" />
					</button>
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
						<p>Python REPL - Type Python code and press Enter to run it</p>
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
						placeholder="Type Python code... (Enter = run, Shift+Enter = new line, Ctrl/Cmd+Enter = run several lines, ↑/↓ = history)"
						className="flex-1 px-3 py-2 bg-surface border border-border rounded text-xs font-mono resize-none focus:outline-none focus:ring-2 focus:ring-python-blue"
						rows={2}
						disabled={isExecuting}
					/>
					<div className="flex flex-col justify-end">
						<button
							onClick={executeCode}
							disabled={!input.trim() || isExecuting}
							className="px-3 py-2 bg-python-blue text-white rounded hover:bg-python-blue/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
							title="Run (Ctrl/Cmd+Enter)"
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
