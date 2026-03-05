import { create } from "zustand";
import { persist } from "zustand/middleware";

export type LLMProvider = "openai" | "anthropic" | "ollama" | "none";

export interface LLMSettings {
	// Provider selection
	provider: LLMProvider;
	enabled: boolean;

	// OpenAI settings
	openaiApiKey: string;
	openaiModel: string;
	openaiBaseUrl: string;

	// Anthropic settings
	anthropicApiKey: string;
	anthropicModel: string;

	// Ollama settings
	ollamaBaseUrl: string;
	ollamaModel: string;

	// Feature toggles
	enableCompletions: boolean;
	enableChat: boolean;

	// Completion settings
	completionDelay: number; // ms delay before triggering completion
	maxTokens: number;
	temperature: number;
}

interface LLMStore extends LLMSettings {
	// Actions
	setProvider: (provider: LLMProvider) => void;
	setEnabled: (enabled: boolean) => void;

	// OpenAI
	setOpenAIApiKey: (key: string) => void;
	setOpenAIModel: (model: string) => void;
	setOpenAIBaseUrl: (url: string) => void;

	// Anthropic
	setAnthropicApiKey: (key: string) => void;
	setAnthropicModel: (model: string) => void;

	// Ollama
	setOllamaBaseUrl: (url: string) => void;
	setOllamaModel: (model: string) => void;

	// Features
	setEnableCompletions: (enabled: boolean) => void;
	setEnableChat: (enabled: boolean) => void;

	// Settings
	setCompletionDelay: (delay: number) => void;
	setMaxTokens: (tokens: number) => void;
	setTemperature: (temp: number) => void;

	// Reset
	reset: () => void;
}

const defaultSettings: LLMSettings = {
	provider: "none",
	enabled: false,

	openaiApiKey: "",
	openaiModel: "gpt-4-turbo-preview",
	openaiBaseUrl: "https://api.openai.com/v1",

	anthropicApiKey: "",
	anthropicModel: "claude-3-5-sonnet-20241022",

	ollamaBaseUrl: "http://spark-245d.local:11434",
	ollamaModel: "nemotron-3-nano",

	enableCompletions: true,
	enableChat: true,

	completionDelay: 500,
	maxTokens: 2000,
	temperature: 0.7,
};

export const useLLMStore = create<LLMStore>()(
	persist(
		(set) => ({
			...defaultSettings,

			setProvider: (provider) => set({ provider }),
			setEnabled: (enabled) => set({ enabled }),

			setOpenAIApiKey: (openaiApiKey) => set({ openaiApiKey }),
			setOpenAIModel: (openaiModel) => set({ openaiModel }),
			setOpenAIBaseUrl: (openaiBaseUrl) => set({ openaiBaseUrl }),

			setAnthropicApiKey: (anthropicApiKey) => set({ anthropicApiKey }),
			setAnthropicModel: (anthropicModel) => set({ anthropicModel }),

			setOllamaBaseUrl: (ollamaBaseUrl) => set({ ollamaBaseUrl }),
			setOllamaModel: (ollamaModel) => set({ ollamaModel }),

			setEnableCompletions: (enableCompletions) => set({ enableCompletions }),
			setEnableChat: (enableChat) => set({ enableChat }),

			setCompletionDelay: (completionDelay) => set({ completionDelay }),
			setMaxTokens: (maxTokens) => set({ maxTokens }),
			setTemperature: (temperature) => set({ temperature }),

			reset: () => set(defaultSettings),
		}),
		{
			name: "nugenpyforge-llm-settings",
		},
	),
);
