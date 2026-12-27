/** Provider defaults and model suggestions, shared by the server and the settings dialog. */

export type LLMApiProvider = "openai" | "anthropic" | "ollama";

export const OPENAI_DEFAULT_URL = "https://api.openai.com/v1";
export const OLLAMA_DEFAULT_URL = "http://localhost:11434";

export const DEFAULT_MODELS: Record<LLMApiProvider, string> = {
	openai: "gpt-5",
	anthropic: "claude-sonnet-5-6",
	ollama: "llama3.3",
};

export const ANTHROPIC_MODELS = [
	{ id: "claude-sonnet-5-6", label: "Claude Sonnet 5.6 (balanced)" },
	{ id: "claude-opus-5-6", label: "Claude Opus 5.6 (more capable)" },
	{ id: "claude-fable-5-2", label: "Claude Fable 5.2 (most capable)" },
	{ id: "claude-haiku-5-5", label: "Claude Haiku 5.5 (fastest)" },
];

/** Suggestions only: the field accepts any model name. */
export const OPENAI_MODELS = [
	"gpt-5",
	"gpt-5-mini",
	"gpt-5-nano",
	"gpt-4.1",
	"gpt-4.1-mini",
	"gpt-4o",
	"gpt-4o-mini",
	"o3-mini",
];

export const DEFAULT_MAX_TOKENS = 4000;
