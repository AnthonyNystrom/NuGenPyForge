import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
	DEFAULT_MAX_TOKENS,
	DEFAULT_MODELS,
	OLLAMA_DEFAULT_URL,
	OPENAI_DEFAULT_URL,
	type LLMApiProvider,
} from "@/lib/llmModels";

export type LLMProvider = LLMApiProvider | "none";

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
	openaiModel: DEFAULT_MODELS.openai,
	openaiBaseUrl: OPENAI_DEFAULT_URL,

	anthropicApiKey: "",
	anthropicModel: DEFAULT_MODELS.anthropic,

	ollamaBaseUrl: OLLAMA_DEFAULT_URL,
	ollamaModel: DEFAULT_MODELS.ollama,

	enableCompletions: false, // sends the open file to the provider while typing, so opt-in
	enableChat: true,

	completionDelay: 500,
	maxTokens: DEFAULT_MAX_TOKENS,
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
			version: 2,
			// The old default model moves along with the new one. A model the user
			// picked themselves stays.
			migrate: (persisted, version) => {
				const settings = persisted as LLMStore;
				// Completions used to be "on" by default without doing anything.
				if (version < 2) settings.enableCompletions = false;
				if (settings.anthropicModel === "claude-sonnet-4-6") {
					settings.anthropicModel = DEFAULT_MODELS.anthropic;
				}
				return settings;
			},
		},
	),
);

/** Provider, model and credentials in the form the /api/llm routes expect. */
export function connectionSettings() {
	const s = useLLMStore.getState();
	const byProvider = {
		openai: { apiKey: s.openaiApiKey, model: s.openaiModel, baseUrl: s.openaiBaseUrl },
		anthropic: { apiKey: s.anthropicApiKey, model: s.anthropicModel },
		ollama: { model: s.ollamaModel, baseUrl: s.ollamaBaseUrl },
		none: {},
	};
	return { provider: s.provider, ...byProvider[s.provider] };
}
