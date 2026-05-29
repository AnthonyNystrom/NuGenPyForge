import { NextRequest, NextResponse } from "next/server";
import { isValidHttpUrl } from "@/lib/llmValidation";

/**
 * LLM Chat API
 * Supports conversational code assistance
 */

interface Message {
	role: "user" | "assistant" | "system";
	content: string;
}

interface ChatRequest {
	provider: "openai" | "anthropic" | "ollama";
	messages: Message[];
	maxTokens?: number;
	temperature?: number;

	// Provider-specific settings
	apiKey?: string;
	model?: string;
	baseUrl?: string;

	// Context from the editor
	currentFile?: string;
	selectedCode?: string;
}

export async function POST(request: NextRequest) {
	try {
		const body: ChatRequest = await request.json();
		const {
			provider,
			messages,
			maxTokens = 4000,
			temperature = 0.7,
			apiKey,
			model,
			baseUrl,
			currentFile,
			selectedCode,
		} = body;

		if (!messages || messages.length === 0) {
			return NextResponse.json(
				{ error: "Messages are required" },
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

		// Add context to the system message if available
		const enhancedMessages = [...messages];
		if (currentFile || selectedCode) {
			const contextParts = [];
			if (currentFile) {
				contextParts.push(`Current file:\n${currentFile}`);
			}
			if (selectedCode) {
				contextParts.push(`Selected code:\n${selectedCode}`);
			}

			// If there's a system message, enhance it; otherwise create one
			if (enhancedMessages[0]?.role === "system") {
				enhancedMessages[0].content += `\n\n${contextParts.join("\n\n")}`;
			} else {
				enhancedMessages.unshift({
					role: "system",
					content: `You are an expert Python GUI developer assistant for NuGenPyForge, a visual GUI designer for Tkinter, CustomTkinter, and PyQt5.\n\n${contextParts.join("\n\n")}`,
				});
			}
		}

		let response: string;

		switch (provider) {
			case "openai":
				response = await getOpenAIChat({
					apiKey: apiKey || "",
					model: model || "gpt-5",
					baseUrl: baseUrl || "https://api.openai.com/v1",
					messages: enhancedMessages,
					maxTokens,
					temperature,
				});
				break;

			case "anthropic":
				response = await getAnthropicChat({
					apiKey: apiKey || "",
					model: model || "claude-sonnet-4-6",
					messages: enhancedMessages,
					maxTokens,
					temperature,
				});
				break;

			case "ollama":
				response = await getOllamaChat({
					baseUrl: baseUrl || "http://localhost:11434",
					model: model || "llama3.3",
					messages: enhancedMessages,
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

		return NextResponse.json({ response });
	} catch (error) {
		console.error("LLM chat error:", error);
		return NextResponse.json(
			{ error: error instanceof Error ? error.message : "Chat failed" },
			{ status: 500 },
		);
	}
}

async function getOpenAIChat(options: {
	apiKey: string;
	model: string;
	baseUrl: string;
	messages: Message[];
	maxTokens: number;
	temperature: number;
}): Promise<string> {
	const { apiKey, model, baseUrl, messages, maxTokens, temperature } = options;

	if (!apiKey) {
		throw new Error("OpenAI API key is required");
	}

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

async function getAnthropicChat(options: {
	apiKey: string;
	model: string;
	messages: Message[];
	maxTokens: number;
	temperature: number;
}): Promise<string> {
	const { apiKey, model, messages, maxTokens, temperature } = options;

	if (!apiKey) {
		throw new Error("Anthropic API key is required");
	}

	// Extract system message if present
	const systemMessage = messages.find((m) => m.role === "system");
	const conversationMessages = messages.filter((m) => m.role !== "system");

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
			system: systemMessage?.content || "You are a helpful assistant.",
			messages: conversationMessages,
		}),
	});

	if (!response.ok) {
		const error = await response.text();
		throw new Error(`Anthropic API error: ${error}`);
	}

	const data = await response.json();
	return data.content[0]?.text || "";
}

async function getOllamaChat(options: {
	baseUrl: string;
	model: string;
	messages: Message[];
	maxTokens: number;
	temperature: number;
}): Promise<string> {
	const { baseUrl, model, messages, maxTokens, temperature } = options;

	const response = await fetch(`${baseUrl}/api/chat`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify({
			model,
			messages,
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
	return data.message?.content || "";
}
