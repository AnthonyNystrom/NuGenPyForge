import Anthropic from "@anthropic-ai/sdk";
import { isValidHttpUrl } from "./llmValidation";
import {
	DEFAULT_MODELS,
	OLLAMA_DEFAULT_URL,
	OPENAI_DEFAULT_URL,
	type LLMApiProvider,
} from "./llmModels";

export interface LLMMessage {
	role: "user" | "assistant";
	content: string;
}

export interface LLMRequest {
	provider: LLMApiProvider;
	system: string;
	messages: LLMMessage[];
	/** Length limit for the visible answer. */
	maxTokens: number;
	/** Only used by models that support it. */
	temperature: number;
	/** How much Claude should think: chat gets more than a quick completion. */
	effort: "low" | "medium";
	apiKey?: string;
	model?: string;
	baseUrl?: string;
	/** Stops the request when nobody waits for the answer any more. */
	signal?: AbortSignal;
}

export interface LLMReply {
	text: string;
	/** The answer hit the length limit. */
	truncated: boolean;
}

/** A problem the user can act on. Its message is shown as it is. */
export class LLMError extends Error {
	constructor(message: string, readonly status = 502) {
		super(message);
	}
}

/**
 * Reasoning is billed against the same limit as the answer, so reasoning models
 * get this much on top. Otherwise a small limit can leave no room for the answer.
 */
const REASONING_ALLOWANCE = 12_000;

export async function askLLM(request: LLMRequest): Promise<LLMReply> {
	// The API key is sent to this address, so refuse anything malformed
	if (request.baseUrl && !isValidHttpUrl(request.baseUrl)) {
		throw new LLMError("Invalid baseUrl: must be a valid http(s) URL", 400);
	}
	switch (request.provider) {
		case "openai":
			return askOpenAI(request);
		case "anthropic":
			return askClaude(request);
		case "ollama":
			return askOllama(request);
		default:
			throw new LLMError("Unsupported provider", 400);
	}
}

// ── Claude ───────────────────────────────────────────────────────────────────

/** Models that take `output_config.effort`; older ones reject it. */
const SUPPORTS_EFFORT = /^claude-(opus|sonnet)-4-[6-9]$|^claude-(fable|opus|sonnet|haiku)-5/;
/**
 * Models whose safety classifiers can decline a request, and for which the API
 * can answer with another model instead of returning the refusal.
 */
const SUPPORTS_FALLBACKS = /^claude-(fable-5-[12]|opus-5(-[56])?|sonnet-5-[56])$/;

async function askClaude(request: LLMRequest): Promise<LLMReply> {
	const { apiKey, system, messages, maxTokens, effort, signal } = request;
	const model = request.model || DEFAULT_MODELS.anthropic;

	// Without a key from the settings dialog, the SDK finds one itself:
	// ANTHROPIC_API_KEY, or the profile from `ant auth login`.
	const client = new Anthropic(apiKey ? { apiKey, authToken: null } : {});

	try {
		// Streamed so that a long answer can't run into a request timeout
		const message = await client.beta.messages
			.stream({
				model,
				max_tokens: maxTokens + REASONING_ALLOWANCE,
				system,
				messages,
				...(SUPPORTS_EFFORT.test(model) && { output_config: { effort } }),
				...(SUPPORTS_FALLBACKS.test(model) && {
					betas: ["server-side-fallback-2026-07-01"],
					fallbacks: "default" as const,
				}),
			}, { signal })
			.finalMessage();

		if (message.stop_reason === "refusal") {
			throw new LLMError("Claude declined to answer this request. Try rephrasing it.");
		}
		const text = message.content
			.flatMap((block) => (block.type === "text" ? [block.text] : []))
			.join("");
		return finish(text, message.stop_reason === "max_tokens");
	} catch (error) {
		if (error instanceof LLMError) throw error;
		if (error instanceof Anthropic.AuthenticationError) {
			throw new LLMError("Anthropic rejected the API key. Check it in the AI settings.", 401);
		}
		if (error instanceof Anthropic.APIConnectionError) {
			throw new LLMError("Could not reach the Anthropic API. Check your connection.");
		}
		if (error instanceof Anthropic.APIError) {
			throw new LLMError(`Anthropic API error: ${error.message}`);
		}
		if (error instanceof Anthropic.AnthropicError && !apiKey) {
			throw new LLMError(
				"No Anthropic API key. Add one in the AI settings or set ANTHROPIC_API_KEY.",
				401,
			);
		}
		throw error;
	}
}

// ── OpenAI and compatible servers ────────────────────────────────────────────

/** These reject `max_tokens` and any temperature other than the default. */
const OPENAI_REASONING = /^(gpt-5|o\d)/;

async function askOpenAI(request: LLMRequest): Promise<LLMReply> {
	const { system, messages, maxTokens, temperature } = request;
	const model = request.model || DEFAULT_MODELS.openai;
	const baseUrl = (request.baseUrl || OPENAI_DEFAULT_URL).replace(/\/+$/, "");
	const isOpenAI = baseUrl === OPENAI_DEFAULT_URL;

	// The server's own key only ever goes to OpenAI, never to a custom address
	const apiKey = request.apiKey || (isOpenAI ? process.env.OPENAI_API_KEY : undefined);
	if (!apiKey && isOpenAI) {
		throw new LLMError("No OpenAI API key. Add one in the AI settings or set OPENAI_API_KEY.", 401);
	}

	const text = await post("OpenAI", `${baseUrl}/chat/completions`, {
		model,
		messages: [{ role: "system", content: system }, ...messages],
		...(OPENAI_REASONING.test(model)
			? { max_completion_tokens: maxTokens + REASONING_ALLOWANCE }
			: { max_tokens: maxTokens, temperature }),
	}, { apiKey, signal: request.signal });
	const data = parseResponse("OpenAI", text);

	const choice = data.choices?.[0];
	if (choice?.message?.refusal) {
		throw new LLMError(`The model declined to answer: ${choice.message.refusal}`);
	}
	return finish(choice?.message?.content ?? "", choice?.finish_reason === "length");
}

// ── Ollama ───────────────────────────────────────────────────────────────────

async function askOllama(request: LLMRequest): Promise<LLMReply> {
	const { system, messages, maxTokens, temperature } = request;
	const model = request.model || DEFAULT_MODELS.ollama;

	// The dialog's default means "not configured": let the server's setting win.
	// In Docker, localhost would be the container itself.
	const configured = request.baseUrl?.replace(/\/+$/, "");
	const baseUrl =
		configured && configured !== OLLAMA_DEFAULT_URL
			? configured
			: (process.env.OLLAMA_BASE_URL || OLLAMA_DEFAULT_URL).replace(/\/+$/, "");

	// Streamed, one JSON object per line: without that, nothing arrives until the
	// answer is complete, and a slow local model would run into a timeout.
	const stream = await post("Ollama", `${baseUrl}/api/chat`, {
		model,
		messages: [{ role: "system", content: system }, ...messages],
		stream: true,
		options: { num_predict: maxTokens, temperature },
	}, { signal: request.signal });
	const parts = stream.split("\n").filter((line) => line.trim()).map((line) => parseResponse("Ollama", line));
	const failed = parts.find((part) => part.error);
	if (failed) throw new LLMError(`Ollama error: ${errorText(failed)}`);
	return finish(
		parts.map((part) => part.message?.content ?? "").join(""),
		parts.at(-1)?.done_reason === "length",
	);
}

// ── Shared ───────────────────────────────────────────────────────────────────

interface ProviderResponse {
	choices?: {
		message?: { content?: string | null; refusal?: string | null };
		finish_reason?: string;
	}[];
	message?: { content?: string };
	done_reason?: string;
	error?: string | { message?: string };
}

/** Returns the body of a successful answer. */
async function post(
	provider: string,
	url: string,
	body: object,
	{ apiKey, signal }: { apiKey?: string; signal?: AbortSignal },
): Promise<string> {
	let response: Response;
	let text: string;
	try {
		response = await fetch(url, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				...(apiKey && { Authorization: `Bearer ${apiKey}` }),
			},
			body: JSON.stringify(body),
			signal,
		});
		text = await response.text();
	} catch {
		throw new LLMError(`Could not reach ${provider} at ${new URL(url).origin}`);
	}
	if (response.ok) return text;

	let detail: string | undefined;
	try {
		detail = errorText(JSON.parse(text));
	} catch {
		// Not JSON: show the text as it is
	}
	throw new LLMError(`${provider} API error: ${detail || text.slice(0, 300) || response.status}`);
}

function parseResponse(provider: string, text: string): ProviderResponse {
	try {
		return JSON.parse(text);
	} catch {
		throw new LLMError(`${provider} sent an unexpected response`);
	}
}

function errorText({ error }: ProviderResponse): string | undefined {
	return typeof error === "string" ? error : error?.message;
}

function finish(text: string, truncated: boolean): LLMReply {
	if (!text.trim()) {
		throw new LLMError(
			truncated
				? "The model reached the token limit before answering. Raise Max Tokens in the AI settings."
				: "The model returned an empty answer.",
		);
	}
	return { text, truncated };
}
