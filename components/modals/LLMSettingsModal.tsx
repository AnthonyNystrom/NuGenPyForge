"use client";

import React, { useState } from "react";
import { useCloseOnEscape } from "@/lib/useCloseOnEscape";
import { X, Bot, Zap, MessageSquare } from "lucide-react";
import { connectionSettings, useLLMStore, type LLMProvider } from "@/lib/stores/llmStore";
import { ANTHROPIC_MODELS, OLLAMA_DEFAULT_URL, OPENAI_MODELS } from "@/lib/llmModels";
import { NumberField } from "@/components/ui/NumberField";

interface LLMSettingsModalProps {
	isOpen: boolean;
	onClose: () => void;
}

export function LLMSettingsModal({ isOpen, onClose }: LLMSettingsModalProps) {
	const {
		provider,
		enabled,
		openaiApiKey,
		openaiModel,
		openaiBaseUrl,
		anthropicApiKey,
		anthropicModel,
		ollamaBaseUrl,
		ollamaModel,
		enableCompletions,
		enableChat,
		completionDelay,
		maxTokens,
		temperature,
		setProvider,
		setEnabled,
		setOpenAIApiKey,
		setOpenAIModel,
		setOpenAIBaseUrl,
		setAnthropicApiKey,
		setAnthropicModel,
		setOllamaBaseUrl,
		setOllamaModel,
		setEnableCompletions,
		setEnableChat,
		setCompletionDelay,
		setMaxTokens,
		setTemperature,
		reset,
	} = useLLMStore();

	const [testStatus, setTestStatus] = useState<string>("");
	const [isTesting, setIsTesting] = useState(false);

	useCloseOnEscape(isOpen, onClose);

	if (!isOpen) return null;

	const handleTestConnection = async () => {
		if (provider === "none") {
			setTestStatus("Please select a provider first");
			return;
		}

		setIsTesting(true);
		setTestStatus("Testing connection...");

		try {
			const response = await fetch("/api/llm/complete", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					...connectionSettings(),
					prompt: "Say 'Connection successful!' in one sentence.",
					maxTokens: 1000, // reasoning models spend part of this before answering
				}),
			});

			if (response.ok) {
				const data = await response.json();
				setTestStatus(`✅ Success: ${data.completion}`);
			} else {
				const error = await response.json();
				setTestStatus(`❌ Error: ${error.error}`);
			}
		} catch (error) {
			setTestStatus(`❌ Connection failed: ${error instanceof Error ? error.message : "Unknown error"}`);
		} finally {
			setIsTesting(false);
		}
	};

	return (
		<div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
			<div className="bg-background border border-border rounded-xl shadow-2xl w-[700px] max-h-[90vh] overflow-hidden flex flex-col">
				{/* Header */}
				<div className="flex items-center justify-between p-6 border-b border-border">
					<div className="flex items-center gap-2">
						<Bot className="w-6 h-6 text-primary" />
						<h2 className="text-xl font-bold text-foreground">
							AI Code Assistant Settings
						</h2>
					</div>
					<button
						onClick={onClose}
						className="p-2 rounded-lg hover:bg-surface-hover transition-colors">
						<X className="w-5 h-5" />
					</button>
				</div>

				{/* Content */}
				<div className="flex-1 overflow-y-auto p-6 space-y-6">
					{/* Enable AI Assistant */}
					<div className="flex items-center justify-between">
						<div>
							<label className="text-sm font-medium text-foreground">
								Enable AI Assistant
							</label>
							<p className="text-xs text-foreground-muted mt-1">
								Turn on AI-powered code completions and chat
							</p>
						</div>
						<input
							type="checkbox"
							checked={enabled}
							onChange={(e) => setEnabled(e.target.checked)}
							className="w-5 h-5 rounded border-border bg-surface text-primary focus:ring-2 focus:ring-primary"
						/>
					</div>

					{/* Provider Selection */}
					<div className="space-y-2">
						<label className="text-sm font-medium text-foreground">
							Provider
						</label>
						<select
							value={provider}
							onChange={(e) => setProvider(e.target.value as LLMProvider)}
							disabled={!enabled}
							className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50">
							<option value="none">None</option>
							<option value="openai">OpenAI (or a compatible API)</option>
							<option value="anthropic">Anthropic (Claude)</option>
							<option value="ollama">Ollama (local models)</option>
						</select>
					</div>

					{/* OpenAI Settings */}
					{provider === "openai" && (
						<div className="space-y-4 p-4 bg-surface rounded-lg border border-border">
							<h3 className="font-semibold text-foreground">OpenAI Settings</h3>

							<div className="space-y-2">
								<label className="text-sm font-medium text-foreground">
									API Key
								</label>
								<input
									type="password"
									value={openaiApiKey}
									onChange={(e) => setOpenAIApiKey(e.target.value)}
									placeholder="sk-... (or set OPENAI_API_KEY on the server)"
									className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
								/>
								<p className="text-xs text-foreground-muted">
									Get your API key from{" "}
									<a
										href="https://platform.openai.com/api-keys"
										target="_blank"
										rel="noopener noreferrer"
										className="text-primary hover:underline">
										platform.openai.com
									</a>
								</p>
							</div>

							<div className="space-y-2">
								<label className="text-sm font-medium text-foreground">
									Model
								</label>
								<input
									type="text"
									list="openai-models"
									value={openaiModel}
									onChange={(e) => setOpenAIModel(e.target.value.trim())}
									className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
								/>
								<datalist id="openai-models">
									{OPENAI_MODELS.map((model) => (
										<option key={model} value={model} />
									))}
								</datalist>
								<p className="text-xs text-foreground-muted">
									Pick a suggestion or type any model your account can use
								</p>
							</div>

							<div className="space-y-2">
								<label className="text-sm font-medium text-foreground">
									Base URL (Optional)
								</label>
								<input
									type="text"
									value={openaiBaseUrl}
									onChange={(e) => setOpenAIBaseUrl(e.target.value)}
									placeholder="https://api.openai.com/v1"
									className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
								/>
								<p className="text-xs text-foreground-muted">
									For OpenAI-compatible APIs (LM Studio, vLLM, etc.). They may not need a key.
								</p>
							</div>
						</div>
					)}

					{/* Anthropic Settings */}
					{provider === "anthropic" && (
						<div className="space-y-4 p-4 bg-surface rounded-lg border border-border">
							<h3 className="font-semibold text-foreground">
								Anthropic Settings
							</h3>

							<div className="space-y-2">
								<label className="text-sm font-medium text-foreground">
									API Key
								</label>
								<input
									type="password"
									value={anthropicApiKey}
									onChange={(e) => setAnthropicApiKey(e.target.value)}
									placeholder="sk-ant-... (or set ANTHROPIC_API_KEY on the server)"
									className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
								/>
								<p className="text-xs text-foreground-muted">
									Get your API key from{" "}
									<a
										href="https://platform.claude.com/"
										target="_blank"
										rel="noopener noreferrer"
										className="text-primary hover:underline">
										platform.claude.com
									</a>
								</p>
							</div>

							<div className="space-y-2">
								<label className="text-sm font-medium text-foreground">
									Model
								</label>
								<select
									value={anthropicModel}
									onChange={(e) => setAnthropicModel(e.target.value)}
									className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
									{!ANTHROPIC_MODELS.some((model) => model.id === anthropicModel) && (
										<option value={anthropicModel}>{anthropicModel}</option>
									)}
									{ANTHROPIC_MODELS.map((model) => (
										<option key={model.id} value={model.id}>
											{model.label}
										</option>
									))}
								</select>
							</div>
						</div>
					)}

					{/* Ollama Settings */}
					{provider === "ollama" && (
						<div className="space-y-4 p-4 bg-surface rounded-lg border border-border">
							<h3 className="font-semibold text-foreground">Ollama Settings</h3>

							<div className="space-y-2">
								<label className="text-sm font-medium text-foreground">
									Ollama Base URL
								</label>
								<input
									type="text"
									value={ollamaBaseUrl}
									onChange={(e) => setOllamaBaseUrl(e.target.value)}
									placeholder={OLLAMA_DEFAULT_URL}
									className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
								/>
								<p className="text-xs text-foreground-muted">
									Where Ollama is running, on this computer or another one
								</p>
							</div>

							<div className="space-y-2">
								<label className="text-sm font-medium text-foreground">
									Model Name
								</label>
								<input
									type="text"
									value={ollamaModel}
									onChange={(e) => setOllamaModel(e.target.value)}
									placeholder="llama3.3"
									className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
								/>
								<p className="text-xs text-foreground-muted">
									Examples: llama3.3, qwen2.5-coder, deepseek-coder-v2,
									codestral, codellama, mistral
								</p>
							</div>
						</div>
					)}

					{/* Feature Toggles */}
					{provider !== "none" && (
						<div className="space-y-4 p-4 bg-surface rounded-lg border border-border">
							<h3 className="font-semibold text-foreground">Features</h3>

							<div className="flex items-center justify-between">
								<div className="flex items-center gap-2">
									<Zap className="w-4 h-4 text-primary" />
									<div>
										<label className="text-sm font-medium text-foreground">
											Code Completions
										</label>
										<p className="text-xs text-foreground-muted">
											Suggests code as you type. Sends the open file to the provider
											at each pause.
										</p>
									</div>
								</div>
								<input
									type="checkbox"
									checked={enableCompletions}
									onChange={(e) => setEnableCompletions(e.target.checked)}
									className="w-5 h-5 rounded border-border bg-surface text-primary focus:ring-2 focus:ring-primary"
								/>
							</div>

							<div className="flex items-center justify-between">
								<div className="flex items-center gap-2">
									<MessageSquare className="w-4 h-4 text-primary" />
									<div>
										<label className="text-sm font-medium text-foreground">
											AI Chat Assistant
										</label>
										<p className="text-xs text-foreground-muted">
											Conversational code help
										</p>
									</div>
								</div>
								<input
									type="checkbox"
									checked={enableChat}
									onChange={(e) => setEnableChat(e.target.checked)}
									className="w-5 h-5 rounded border-border bg-surface text-primary focus:ring-2 focus:ring-primary"
								/>
							</div>
						</div>
					)}

					{/* Advanced Settings */}
					{provider !== "none" && (
						<details className="space-y-4 p-4 bg-surface rounded-lg border border-border">
							<summary className="font-semibold text-foreground cursor-pointer">
								Advanced Settings
							</summary>

							<div className="space-y-4 mt-4">
								<div className="space-y-2">
									<label className="text-sm font-medium text-foreground">
										Completion Delay (ms)
									</label>
									<NumberField
										value={completionDelay}
										onCommit={setCompletionDelay}
										min={100}
										max={2000}
										step={100}
										className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
									/>
								</div>

								<div className="space-y-2">
									<label className="text-sm font-medium text-foreground">
										Max Tokens
									</label>
									<NumberField
										value={maxTokens}
										onCommit={setMaxTokens}
										min={100}
										max={32000}
										step={100}
										className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
									/>
								</div>

								<div className="space-y-2">
									<label className="text-sm font-medium text-foreground">
										Temperature
									</label>
									<NumberField
										value={temperature}
										onCommit={setTemperature}
										min={0}
										max={2}
										step={0.1}
										className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
									/>
									<p className="text-xs text-foreground-muted">
										Not used by Claude or by OpenAI reasoning models (GPT-5, o-series)
									</p>
								</div>
							</div>
						</details>
					)}

					{/* Test Connection */}
					{provider !== "none" && (
						<div className="space-y-2">
							<button
								onClick={handleTestConnection}
								disabled={isTesting}
								className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
								{isTesting ? "Testing..." : "Test Connection"}
							</button>
							{testStatus && (
								<p className="text-sm text-foreground-muted">{testStatus}</p>
							)}
						</div>
					)}
				</div>

				{/* Footer */}
				<div className="flex items-center justify-between p-6 border-t border-border">
					<button
						onClick={() => {
							if (confirm("Reset all AI settings to defaults?")) {
								reset();
							}
						}}
						className="px-4 py-2 text-sm text-foreground-muted hover:text-foreground transition-colors">
						Reset to Defaults
					</button>
					<button
						onClick={onClose}
						className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
						Done
					</button>
				</div>
			</div>
		</div>
	);
}
