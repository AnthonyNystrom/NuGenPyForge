"use client";

import React, { useState, useRef, useEffect } from "react";
import { Bot, Send, X, Trash2, Copy, Code, Loader2 } from "lucide-react";
import { useLLMStore } from "@/lib/stores/llmStore";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import { toast } from "@/components/ui/Toast";

interface Message {
	role: "user" | "assistant";
	content: string;
	timestamp: number;
}

interface AIChatPanelProps {
	isOpen: boolean;
	onClose: () => void;
}

export function AIChatPanel({ isOpen, onClose }: AIChatPanelProps) {
	const [messages, setMessages] = useState<Message[]>([]);
	const [input, setInput] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const messagesEndRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLTextAreaElement>(null);

	const {
		provider,
		enabled,
		enableChat,
		openaiApiKey,
		openaiModel,
		openaiBaseUrl,
		anthropicApiKey,
		anthropicModel,
		ollamaBaseUrl,
		ollamaModel,
		maxTokens,
		temperature,
	} = useLLMStore();

	const { activeFileId, nodes } = useFileSystemStore();

	// Auto-scroll to bottom
	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages]);

	const handleSend = async () => {
		if (!input.trim() || isLoading) return;

		if (!enabled || !enableChat || provider === "none") {
			toast.info("Please configure AI Assistant in settings (🤖 icon) first.");
			return;
		}

		const userMessage: Message = {
			role: "user",
			content: input.trim(),
			timestamp: Date.now(),
		};

		setMessages((prev) => [...prev, userMessage]);
		setInput("");
		setIsLoading(true);

		try {
			// Get current file content for context
			const activeNode = activeFileId ? nodes[activeFileId] : null;
			const currentFile =
				activeNode && activeNode.type === "file"
					? `File: ${activeNode.name}\n\n${activeNode.content || ""}`
					: undefined;

			// Build conversation history
			const conversationMessages = messages.map((m) => ({
				role: m.role,
				content: m.content,
			}));

			conversationMessages.push({
				role: "user",
				content: userMessage.content,
			});

			const response = await fetch("/api/llm/chat", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					provider,
					messages: conversationMessages,
					currentFile,
					maxTokens,
					temperature,
					apiKey:
						provider === "openai"
							? openaiApiKey
							: provider === "anthropic"
								? anthropicApiKey
								: undefined,
					model:
						provider === "openai"
							? openaiModel
							: provider === "anthropic"
								? anthropicModel
								: ollamaModel,
					baseUrl: provider === "openai" ? openaiBaseUrl : ollamaBaseUrl,
				}),
			});

			if (!response.ok) {
				const error = await response.json();
				throw new Error(error.error || "Failed to get response");
			}

			const data = await response.json();

			const assistantMessage: Message = {
				role: "assistant",
				content: data.response,
				timestamp: Date.now(),
			};

			setMessages((prev) => [...prev, assistantMessage]);
		} catch (error) {
			console.error("Chat error:", error);
			const errorMessage: Message = {
				role: "assistant",
				content: `❌ Error: ${error instanceof Error ? error.message : "Unknown error"}. Please check your AI settings.`,
				timestamp: Date.now(),
			};
			setMessages((prev) => [...prev, errorMessage]);
		} finally {
			setIsLoading(false);
		}
	};

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSend();
		}
	};

	const copyToClipboard = (text: string) => {
		navigator.clipboard.writeText(text);
	};

	const clearChat = () => {
		if (confirm("Clear all messages?")) {
			setMessages([]);
		}
	};

	// Always show when embedded in sidebar
	// if (!isOpen) return null;

	return (
		<div className="h-full bg-background flex flex-col">
			{/* Messages */}
			<div className="flex-1 overflow-y-auto p-4 space-y-4">
				{messages.length === 0 && (
					<div className="flex flex-col items-center justify-center h-full text-center text-foreground-muted">
						<Bot className="w-12 h-12 mb-4 opacity-50" />
						<p className="text-sm mb-2">AI Assistant Ready</p>
						<p className="text-xs">
							Ask me about Python, Tkinter, PyQt5, or code help!
						</p>
						{provider === "none" && (
							<p className="text-xs mt-4 text-orange-500">
								⚠️ Configure AI in settings (🤖 icon) first
							</p>
						)}
					</div>
				)}

				{messages.map((message, index) => (
					<div
						key={index}
						className={`flex gap-3 ${message.role === "user" ? "justify-end" : ""}`}>
						{message.role === "assistant" && (
							<div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
								<Bot className="w-4 h-4 text-primary" />
							</div>
						)}

						<div
							className={`flex-1 max-w-[85%] ${message.role === "user" ? "text-right" : ""}`}>
							<div
								className={`inline-block p-3 rounded-lg ${
									message.role === "user"
										? "bg-primary text-white"
										: "bg-surface border border-border"
								}`}>
								<div className="text-sm whitespace-pre-wrap break-words">
									{message.content}
								</div>
							</div>

							<div className="flex items-center gap-2 mt-1 text-xs text-foreground-muted">
								<span>
									{new Date(message.timestamp).toLocaleTimeString()}
								</span>
								{message.role === "assistant" && (
									<button
										onClick={() => copyToClipboard(message.content)}
										className="hover:text-foreground transition-colors"
										title="Copy to clipboard">
										<Copy className="w-3 h-3" />
									</button>
								)}
							</div>
						</div>

						{message.role === "user" && (
							<div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0 text-white text-xs font-semibold">
								YOU
							</div>
						)}
					</div>
				))}

				{isLoading && (
					<div className="flex gap-3">
						<div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
							<Bot className="w-4 h-4 text-primary" />
						</div>
						<div className="bg-surface border border-border p-3 rounded-lg">
							<Loader2 className="w-4 h-4 animate-spin text-primary" />
						</div>
					</div>
				)}

				<div ref={messagesEndRef} />
			</div>

			{/* Quick Actions */}
			<div className="p-2 border-t border-border bg-surface shrink-0">
				<div className="flex flex-wrap gap-1">
					<button
						onClick={() =>
							setInput(
								"Explain what this code does and suggest improvements",
							)
						}
						className="px-2 py-1 text-xs bg-background border border-border rounded hover:bg-surface-hover transition-colors">
						Explain
					</button>
					<button
						onClick={() => setInput("Find and fix bugs in this code")}
						className="px-2 py-1 text-xs bg-background border border-border rounded hover:bg-surface-hover transition-colors">
						Fix bugs
					</button>
					<button
						onClick={() => setInput("Refactor this code to be more pythonic")}
						className="px-2 py-1 text-xs bg-background border border-border rounded hover:bg-surface-hover transition-colors">
						Refactor
					</button>
					<button
						onClick={() => setInput("Add type hints and docstrings")}
						className="px-2 py-1 text-xs bg-background border border-border rounded hover:bg-surface-hover transition-colors">
						Add docs
					</button>
				</div>
			</div>

			{/* Input */}
			<div className="p-2 border-t border-border shrink-0">
				<div className="flex gap-2">
					<textarea
						ref={inputRef}
						value={input}
						onChange={(e) => setInput(e.target.value)}
						onKeyDown={handleKeyDown}
						placeholder="Ask about your code..."
						disabled={isLoading}
						rows={2}
						className="flex-1 px-2 py-1.5 bg-surface border border-border rounded text-xs text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-1 focus:ring-primary resize-none disabled:opacity-50"
					/>
					<button
						onClick={handleSend}
						disabled={!input.trim() || isLoading}
						className="px-3 py-1.5 bg-primary text-white rounded hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed self-end">
						<Send className="w-3.5 h-3.5" />
					</button>
				</div>
			</div>
		</div>
	);
}
