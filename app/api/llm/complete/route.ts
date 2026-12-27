import { NextRequest, NextResponse } from "next/server";
import { askLLM, LLMError, type LLMRequest } from "@/lib/llmProviders";
import { DEFAULT_MAX_TOKENS } from "@/lib/llmModels";

type CompletionRequest = Pick<LLMRequest, "provider" | "apiKey" | "model" | "baseUrl"> & {
	prompt?: string;
	context?: string;
	maxTokens?: number;
	temperature?: number;
};

/** One prompt, one answer. */
export async function POST(request: NextRequest) {
	let body: CompletionRequest;
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
	}

	const { provider, apiKey, model, baseUrl, prompt, context } = body;
	if (!prompt || typeof prompt !== "string") {
		return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
	}

	try {
		const { text, truncated } = await askLLM({
			provider,
			apiKey,
			model,
			baseUrl,
			system:
				"You are an expert Python GUI developer helping with code completion." +
				(context ? ` Context:\n${context}` : ""),
			messages: [{ role: "user", content: prompt }],
			maxTokens: body.maxTokens ?? DEFAULT_MAX_TOKENS,
			temperature: body.temperature ?? 0.7,
			effort: "low",
			signal: request.signal,
		});
		return NextResponse.json({ completion: text, truncated });
	} catch (error) {
		if (error instanceof LLMError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		console.error("LLM completion error:", error);
		return NextResponse.json({ error: "Completion failed" }, { status: 500 });
	}
}
