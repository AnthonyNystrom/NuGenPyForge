import { NextRequest, NextResponse } from "next/server";
import { askLLM, LLMError, type LLMMessage, type LLMRequest } from "@/lib/llmProviders";
import { DEFAULT_MAX_TOKENS } from "@/lib/llmModels";

const SYSTEM_PROMPT =
	"You are an expert Python GUI developer assisting a user of NuGenPyForge, a visual GUI designer " +
	"that generates code for Tkinter, CustomTkinter, PyQt5, wxPython, Toga and Kivy. " +
	"Generated files contain regions between `# @NgPyForge:…-begin` and `# @NgPyForge:…-end` that the " +
	"designer rewrites, so suggest changes to event handlers and other code outside those regions.";

type ChatRequest = Pick<LLMRequest, "provider" | "apiKey" | "model" | "baseUrl"> & {
	messages?: LLMMessage[];
	maxTokens?: number;
	temperature?: number;
	/** The file the user is looking at. */
	currentFile?: string;
	selectedCode?: string;
};

/** Conversational code assistance. */
export async function POST(request: NextRequest) {
	let body: ChatRequest;
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
	}

	const { provider, apiKey, model, baseUrl, messages, currentFile, selectedCode } = body;
	if (!Array.isArray(messages) || messages.length === 0) {
		return NextResponse.json({ error: "Messages are required" }, { status: 400 });
	}

	try {
		const { text, truncated } = await askLLM({
			provider,
			apiKey,
			model,
			baseUrl,
			messages,
			system: [
				SYSTEM_PROMPT,
				currentFile && `Current file:\n${currentFile}`,
				selectedCode && `Selected code:\n${selectedCode}`,
			]
				.filter(Boolean)
				.join("\n\n"),
			maxTokens: body.maxTokens ?? DEFAULT_MAX_TOKENS,
			temperature: body.temperature ?? 0.7,
			effort: "medium",
			signal: request.signal,
		});
		return NextResponse.json({ response: text, truncated });
	} catch (error) {
		if (error instanceof LLMError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		console.error("LLM chat error:", error);
		return NextResponse.json({ error: "Chat failed" }, { status: 500 });
	}
}
