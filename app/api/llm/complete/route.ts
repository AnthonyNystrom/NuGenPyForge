import { NextRequest, NextResponse } from "next/server";
import { isValidHttpUrl } from "@/lib/llmValidation";

/**
 * LLM Completion API
 * Supports OpenAI, Anthropic Claude, and Ollama
 */

interface CompletionRequest {
	provider: "openai" | "anthropic" | "ollama";
	prompt: string;
	context?: string;
	maxTokens?: number;
	temperature?: number;

	// Provider-specific settings
	apiKey?: string;
	model?: string;
	baseUrl?: string;
}

export async function POST(request: NextRequest) {
	try {
		const body: CompletionRequest = await request.json();
		const {
			provider,
			prompt,
			context,
			maxTokens = 2000,
			temperature = 0.7,
			apiKey,
			model,
			baseUrl,
		} = body;

		if (!prompt) {
			return NextResponse.json(
				{ error: "Prompt is required" },
				{ status: 400 },
			);
		}

		// Reject a malformed custom baseUrl before we attach the API key to it.
		if (baseUrl && !isValidHttpUrl(baseUrl)) {
			return NextResponse.json(
				{ error: "Invalid baseUrl: must be a valid http(s) URL" },
				{ status: 400 },
			);
		}

		let completion: string;

		switch (provider) {
			case "openai":
				completion = await getOpenAICompletion({
					apiKey: apiKey || "",
					model: model || "gpt-5",
					baseUrl: baseUrl || "https://api.openai.com/v1",
					prompt,
					context,
					maxTokens,
					temperature,
				});
				break;

			case "anthropic":
				completion = await getAnthropicCompletion({
					apiKey: apiKey || "",
					model: model || "claude-sonnet-4-6",
					prompt,
					context,
					maxTokens,
					temperature,
				});
				break;

			case "ollama":
				completion = await getOllamaCompletion({
					baseUrl: baseUrl || "http://localhost:11434",
					model: model || "llama3.3",
					prompt,
					context,
					maxTokens,
					temperature,
				});
				break;

			default:
				return NextResponse.json(
					{ error: "Unsupported provider" },
					{ status: 400 },
				);
		}

		return NextResponse.json({ completion });
	} catch (error) {
		console.error("LLM completion error:", error);
		return NextResponse.json(
			{ error: error instanceof Error ? error.message : "Completion failed" },
			{ status: 500 },
		);
	}
}

/**
 * OpenAI completion
 */
async function getOpenAICompletion(options: {
	apiKey: string;
	model: string;
	baseUrl: string;
	prompt: string;
	context?: string;
	maxTokens: number;
	temperature: number;
}): Promise<string> {
	const { apiKey, model, baseUrl, prompt, context, maxTokens, temperature } =
		options;

	if (!apiKey) {
		throw new Error("OpenAI API key is required");
	}

	const messages = [];

	if (context) {
		messages.push({
			role: "system",
			content: `You are an expert Python GUI developer helping with code completion. Context:\n${context}`,
		});
	}

	messages.push({
		role: "user",
		content: prompt,
	});

	const response = await fetch(`${baseUrl}/chat/completions`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`,
		},
		body: JSON.stringify({
			model,
			messages,
			max_tokens: maxTokens,
			temperature,
		}),
	});

	if (!response.ok) {
		const error = await response.text();
		throw new Error(`OpenAI API error: ${error}`);
	}

	const data = await response.json();
	return data.choices[0]?.message?.content || "";
}

/**
 * Anthropic Claude completion
 */
async function getAnthropicCompletion(options: {
	apiKey: string;
	model: string;
	prompt: string;
	context?: string;
	maxTokens: number;
	temperature: number;
}): Promise<string> {
	const { apiKey, model, prompt, context, maxTokens, temperature } = options;

	if (!apiKey) {
		throw new Error("Anthropic API key is required");
	}

	const systemPrompt = context
		? `You are an expert Python GUI developer helping with code completion. Context:\n${context}`
		: "You are an expert Python GUI developer helping with code completion.";

	const response = await fetch("https://api.anthropic.com/v1/messages", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"x-api-key": apiKey,
			"anthropic-version": "2023-06-01",
		},
		body: JSON.stringify({
			model,
			max_tokens: maxTokens,
			temperature,
			system: systemPrompt,
			messages: [
				{
					role: "user",
					content: prompt,
				},
			],
		}),
	});

	if (!response.ok) {
		const error = await response.text();
		throw new Error(`Anthropic API error: ${error}`);
	}

	const data = await response.json();
	return data.content[0]?.text || "";
}

/**
 * Ollama completion
 */
async function getOllamaCompletion(options: {
	baseUrl: string;
	model: string;
	prompt: string;
	context?: string;
	maxTokens: number;
	temperature: number;
}): Promise<string> {
	const { baseUrl, model, prompt, context, maxTokens, temperature } = options;

	const fullPrompt = context
		? `You are an expert Python GUI developer helping with code completion.\n\nContext:\n${context}\n\nUser request:\n${prompt}`
		: prompt;

	const response = await fetch(`${baseUrl}/api/generate`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify({
			model,
			prompt: fullPrompt,
			stream: false,
			options: {
				num_predict: maxTokens,
				temperature,
			},
		}),
	});

	if (!response.ok) {
		const error = await response.text();
		throw new Error(`Ollama API error: ${error}`);
	}

	const data = await response.json();
	return data.response || "";
}
