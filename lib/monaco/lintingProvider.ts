import type * as monacoNs from "monaco-editor";

interface LintDiagnostic {
	from: number;
	to: number;
	severity: "error" | "warning" | "info";
	message: string;
	source: string;
}

interface LintResponse {
	diagnostics: LintDiagnostic[];
	lintTime?: number;
}

interface LintingOptions {
	pythonPath: string;
	fileId?: string;
	fileName?: string;
	onDiagnostics?: (markers: monacoNs.editor.IMarkerData[]) => void;
}

/**
 * Map CodeMirror-style severity strings to Monaco MarkerSeverity values.
 */
function toMarkerSeverity(
	monaco: typeof monacoNs,
	severity: "error" | "warning" | "info",
): monacoNs.MarkerSeverity {
	switch (severity) {
		case "error":
			return monaco.MarkerSeverity.Error;
		case "warning":
			return monaco.MarkerSeverity.Warning;
		case "info":
			return monaco.MarkerSeverity.Info;
		default:
			return monaco.MarkerSeverity.Info;
	}
}

/**
 * Convert a zero-based character offset to a Monaco line/column Position.
 */
function offsetToPosition(
	model: monacoNs.editor.ITextModel,
	offset: number,
): monacoNs.IPosition {
	// Monaco's getPositionAt accepts a zero-based offset
	return model.getPositionAt(offset);
}

// Simple string hash for caching (mirrors lintClient.ts)
function hashCode(str: string): string {
	let hash = 0;
	for (let i = 0; i < str.length; i++) {
		const char = str.charCodeAt(i);
		hash = (hash << 5) - hash + char;
		hash = hash & hash;
	}
	return hash.toString();
}

// Cache lint results (30 second TTL)
const lintCache = new Map<
	string,
	{ markers: monacoNs.editor.IMarkerData[]; timestamp: number }
>();

// Track in-flight requests
let abortController: AbortController | null = null;

/**
 * Set up linting for a Monaco editor instance.
 *
 * Listens for content changes on the editor model (debounced at 750 ms),
 * sends the code to `/api/python/lint`, and applies the returned
 * diagnostics as Monaco model markers.
 *
 * Returns a dispose function that removes the listener and clears markers.
 */
export function setupLinting(
	editor: monacoNs.editor.IStandaloneCodeEditor,
	monaco: typeof monacoNs,
	options: LintingOptions,
): monacoNs.IDisposable {
	let debounceTimer: ReturnType<typeof setTimeout> | null = null;

	async function runLint() {
		const model = editor.getModel();
		if (!model) return;

		const code = model.getValue();

		// Skip very small files (same threshold as CodeMirror linter)
		if (code.trim().length < 10) {
			monaco.editor.setModelMarkers(model, "python-lint", []);
			options.onDiagnostics?.([]);
			return;
		}

		// Check cache
		const cacheKey = hashCode(code);
		const cached = lintCache.get(cacheKey);
		if (cached && Date.now() - cached.timestamp < 30000) {
			monaco.editor.setModelMarkers(model, "python-lint", cached.markers);
			options.onDiagnostics?.(cached.markers);
			return;
		}

		// Cancel any in-flight request
		if (abortController) {
			abortController.abort();
		}
		abortController = new AbortController();

		try {
			const response = await fetch("/api/python/lint", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					code,
					pythonPath: options.pythonPath,
					fileName: options.fileName,
				}),
				signal: abortController.signal,
			});

			if (!response.ok) {
				console.warn("Monaco lint request failed:", response.status);
				return;
			}

			const data: LintResponse = await response.json();

			// The model may have changed while the request was in flight
			if (model.isDisposed()) return;

			const markers: monacoNs.editor.IMarkerData[] = data.diagnostics.map(
				(diag) => {
					const startPos = offsetToPosition(model, diag.from);
					const endPos = offsetToPosition(model, diag.to);

					return {
						severity: toMarkerSeverity(monaco, diag.severity),
						message: diag.message,
						source: diag.source,
						startLineNumber: startPos.lineNumber,
						startColumn: startPos.column,
						endLineNumber: endPos.lineNumber,
						endColumn: endPos.column,
					};
				},
			);

			// Cache
			lintCache.set(cacheKey, { markers, timestamp: Date.now() });
			if (lintCache.size > 50) {
				const oldest = Array.from(lintCache.entries()).sort(
					(a, b) => a[1].timestamp - b[1].timestamp,
				)[0];
				lintCache.delete(oldest[0]);
			}

			monaco.editor.setModelMarkers(model, "python-lint", markers);
			options.onDiagnostics?.(markers);
		} catch (error: unknown) {
			if (
				error &&
				typeof error === "object" &&
				"name" in error &&
				error.name === "AbortError"
			) {
				return; // request was cancelled, not an error
			}
			console.warn("Monaco linting failed:", error);
		}
	}

	// Debounced content change listener (750 ms, matching CodeMirror linter delay)
	const disposable = editor.onDidChangeModelContent(() => {
		if (debounceTimer !== null) {
			clearTimeout(debounceTimer);
		}
		debounceTimer = setTimeout(() => {
			debounceTimer = null;
			runLint();
		}, 750);
	});

	// Run an initial lint pass
	runLint();

	return {
		dispose() {
			if (debounceTimer !== null) {
				clearTimeout(debounceTimer);
				debounceTimer = null;
			}
			disposable.dispose();

			// Clear markers for this editor's model
			const model = editor.getModel();
			if (model && !model.isDisposed()) {
				monaco.editor.setModelMarkers(model, "python-lint", []);
			}
		},
	};
}
