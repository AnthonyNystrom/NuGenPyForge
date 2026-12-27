// Ghost-text suggestions from the configured AI provider. Off until the user
// turns on "Code Completions" in the AI settings, since each pause in typing
// sends the file to that provider.

import type * as monacoNs from "monaco-editor";
import { connectionSettings, useLLMStore } from "@/lib/stores/llmStore";

const MAX_BEFORE = 6000; // characters
const MAX_AFTER = 2000;

const INSTRUCTIONS =
	"Complete the Python code at <CURSOR>. Reply with only the text to insert there: " +
	"no explanation, no Markdown, and none of the surrounding code. " +
	"Keep it short, usually one statement or block. Reply with nothing if no completion fits.\n\n";

let registration: monacoNs.IDisposable | null = null;
let lastFailure = "";

/** Models sometimes wrap the answer in a code fence despite the instructions. */
function stripFence(text: string): string {
	const fenced = text.match(/^\s*```\w*\n([\s\S]*?)\n?```\s*$/);
	return (fenced ? fenced[1] : text).trimEnd();
}

async function complete(before: string, after: string, signal: AbortSignal): Promise<string> {
	const { maxTokens, temperature } = useLLMStore.getState();
	const response = await fetch("/api/llm/complete", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			...connectionSettings(),
			prompt: `${INSTRUCTIONS}${before}<CURSOR>${after}`,
			maxTokens,
			temperature,
		}),
		signal,
	});
	const data = await response.json();
	if (!response.ok) throw new Error(data.error ?? `HTTP ${response.status}`);
	return data.truncated ? "" : stripFence(data.completion ?? "");
}

export function registerInlineCompletions(monaco: typeof monacoNs): void {
	registration ??= monaco.languages.registerInlineCompletionsProvider("python", {
		async provideInlineCompletions(model, position, _context, token) {
			const { enabled, enableCompletions, provider, completionDelay } = useLLMStore.getState();
			if (!enabled || !enableCompletions || provider === "none") return { items: [] };

			// Wait for a pause in typing; Monaco cancels the token on the next key.
			await new Promise((resolve) => setTimeout(resolve, completionDelay));
			if (token.isCancellationRequested || model.isDisposed()) return { items: [] };

			const text = model.getValue();
			const offset = model.getOffsetAt(position);
			const before = text.slice(Math.max(0, offset - MAX_BEFORE), offset);
			if (!before.trim()) return { items: [] };

			const abort = new AbortController();
			const cancellation = token.onCancellationRequested(() => abort.abort());
			try {
				const insertText = await complete(before, text.slice(offset, offset + MAX_AFTER), abort.signal);
				lastFailure = "";
				if (!insertText || token.isCancellationRequested) return { items: [] };
				const { lineNumber, column } = position;
				return { items: [{ insertText, range: new monaco.Range(lineNumber, column, lineNumber, column) }] };
			} catch (error) {
				// Typing must not be interrupted, so log a problem once rather than on every pause.
				const message = error instanceof Error ? error.message : String(error);
				if (!abort.signal.aborted && message !== lastFailure) {
					lastFailure = message;
					console.warn("AI completion failed:", message);
				}
				return { items: [] };
			} finally {
				cancellation.dispose();
			}
		},
		disposeInlineCompletions() {},
	});
}
