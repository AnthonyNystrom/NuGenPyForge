// Monaco document formatter that calls the Ruff format endpoint and
// replaces the editor's content while preserving cursor position.
//
// Non-intrusive: only fires when the user explicitly invokes
// "Format Document" (Shift+Alt+F or via the command palette).

import type * as monacoNs from "monaco-editor";
import { toast } from "@/components/ui/Toast";
import { useExecutionStore } from "@/lib/stores/executionStore";

let formatDisposable: monacoNs.IDisposable | null = null;

async function fetchFormatted(code: string): Promise<string | null> {
	try {
		const res = await fetch("/api/python/format", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				code,
				pythonPath: useExecutionStore.getState().selectedEnvironment?.path,
			}),
		});
		if (!res.ok) return null;
		const data = await res.json();
		if (data?.formatted && typeof data.code === "string") {
			return data.code;
		}
		if (data?.error) toast.error(data.error);
		return null;
	} catch (err) {
		console.warn("Format request failed:", err);
		return null;
	}
}

export function registerFormatProvider(
	monaco: typeof monacoNs,
): monacoNs.IDisposable {
	if (formatDisposable) return formatDisposable;

	formatDisposable = monaco.languages.registerDocumentFormattingEditProvider(
		"python",
		{
			displayName: "Ruff",
			async provideDocumentFormattingEdits(model) {
				const original = model.getValue();
				const formatted = await fetchFormatted(original);
				if (formatted === null || formatted === original) return [];
				// Race guard: if the model has been disposed or its content changed
				// while the format request was in flight, abort the edit so we
				// don't overwrite the user's newer edits with stale formatted code.
				if (model.isDisposed() || model.getValue() !== original) return [];
				return [
					{
						range: model.getFullModelRange(),
						text: formatted,
					},
				];
			},
		},
	);

	return formatDisposable;
}
