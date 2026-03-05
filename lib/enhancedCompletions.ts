import {
	autocompletion,
	CompletionContext,
	CompletionResult,
	Completion,
} from "@codemirror/autocomplete";
import type { Extension } from "@codemirror/state";
import {
	getSnippetCompletions,
	getStdlibCompletions,
	getBuiltinCompletions,
	extractImports,
} from "./pythonSnippets";
import { useLLMStore } from "@/lib/stores/llmStore";

// Cache for LLM completions to avoid excessive API calls
let lastLLMCompletionTime = 0;
let llmCompletionCache: Map<string, Completion[]> = new Map();
const LLM_CACHE_TTL = 5000; // 5 seconds

/**
 * Fetch LLM completions for the current context
 */
async function getLLMCompletions(
	context: CompletionContext,
	fileContent: string
): Promise<Completion[]> {
	const { enabled, enableCompletions, provider, completionDelay } = useLLMStore.getState();

	// Check if LLM completions are enabled
	if (!enabled || !enableCompletions || provider === "none") {
		return [];
	}

	// Only trigger on explicit completion or after typing
	const word = context.matchBefore(/[\w.]*$/);
	if (!word) {
		return [];
	}

	// Debounce: prevent too frequent API calls
	const now = Date.now();
	if (now - lastLLMCompletionTime < (completionDelay || 500)) {
		return [];
	}

	// Check cache first
	const cacheKey = `${word.from}:${word.to}:${word.text}`;
	if (llmCompletionCache.has(cacheKey)) {
		return llmCompletionCache.get(cacheKey)!;
	}

	try {
		lastLLMCompletionTime = now;

		// Get context around cursor
		const doc = context.state.doc;
		const cursorPos = context.pos;

		// Get 10 lines before and 2 lines after cursor for context
		const lineNumber = doc.lineAt(cursorPos).number;
		const startLine = Math.max(1, lineNumber - 10);
		const endLine = Math.min(doc.lines, lineNumber + 2);

		const contextBefore = doc.sliceString(doc.line(startLine).from, cursorPos);
		const contextAfter = doc.sliceString(cursorPos, doc.line(endLine).to);

		// Build prompt for LLM
		const prompt = `Complete this Python code. Provide only the completion text, no explanations.

Context before cursor:
${contextBefore}

Context after cursor:
${contextAfter}

Complete the code at the cursor position. Return up to 3 completion suggestions, one per line.`;

		// Call LLM API
		const {
			provider: currentProvider,
			openaiApiKey,
			openaiModel,
			openaiBaseUrl,
			anthropicApiKey,
			anthropicModel,
			ollamaBaseUrl,
			ollamaModel,
			maxTokens,
			temperature,
		} = useLLMStore.getState();

		const response = await fetch("/api/llm/complete", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				provider: currentProvider,
				prompt,
				context: fileContent,
				apiKey:
					currentProvider === "openai"
						? openaiApiKey
						: currentProvider === "anthropic"
							? anthropicApiKey
							: undefined,
				model:
					currentProvider === "openai"
						? openaiModel
						: currentProvider === "anthropic"
							? anthropicModel
							: ollamaModel,
				baseUrl: currentProvider === "openai" ? openaiBaseUrl : ollamaBaseUrl,
				maxTokens: Math.min(maxTokens || 2000, 500), // Limit completions to 500 tokens
				temperature: temperature || 0.3, // Lower temperature for more deterministic completions
			}),
		});

		if (!response.ok) {
			console.error("LLM completion failed:", await response.text());
			return [];
		}

		const data = await response.json();
		const completionText = data.completion || "";

		// Parse completion into multiple options (one per line)
		const lines = completionText
			.split("\n")
			.map((line: string) => line.trim())
			.filter((line: string) => line.length > 0 && line.length < 200) // Skip empty or too long lines
			.slice(0, 3); // Max 3 suggestions

		if (lines.length === 0) {
			return [];
		}

		// Create completion objects
		const completions: Completion[] = lines.map((line: string, index: number) => ({
			label: line,
			type: "text",
			detail: `AI ${index === 0 ? "⭐" : ""}`,
			info: `LLM-generated completion via ${currentProvider}`,
			apply: line,
			boost: 99 - index, // First suggestion gets highest priority
		}));

		// Cache the results
		llmCompletionCache.set(cacheKey, completions);
		setTimeout(() => llmCompletionCache.delete(cacheKey), LLM_CACHE_TTL);

		return completions;
	} catch (error) {
		console.error("LLM completion error:", error);
		return [];
	}
}

/**
 * Extract class names from Python source code
 */
function extractClassNames(code: string): string[] {
	const classes: string[] = [];
	const lines = code.split("\n");
	for (const line of lines) {
		const match = line.match(/^\s*class\s+(\w+)/);
		if (match) {
			classes.push(match[1]);
		}
	}
	return classes;
}

/**
 * Extract top-level function names from Python source code
 */
function extractFunctionNames(code: string): string[] {
	const functions: string[] = [];
	const lines = code.split("\n");
	for (const line of lines) {
		const match = line.match(/^def\s+(\w+)/);
		if (match) {
			functions.push(match[1]);
		}
	}
	return functions;
}

/**
 * Get completions for project module imports
 * Handles: "from <module>" and "from <module> import <name>"
 */
function getProjectImportCompletions(
	context: CompletionContext,
	projectFiles?: Record<string, string>,
): { completions: Completion[]; from: number } | null {
	if (!projectFiles || Object.keys(projectFiles).length === 0) return null;

	const line = context.state.doc.lineAt(context.pos);
	const lineText = line.text.slice(0, context.pos - line.from);

	// Case 1: "from <partial>" — suggest project module names
	const fromMatch = lineText.match(/^\s*from\s+(\w*)$/);
	if (fromMatch) {
		const prefix = fromMatch[1].toLowerCase();
		const completions: Completion[] = [];

		for (const fileName of Object.keys(projectFiles)) {
			const moduleName = fileName.replace(/\.py$/, "");
			if (moduleName.toLowerCase().startsWith(prefix)) {
				completions.push({
					label: moduleName,
					type: "namespace",
					detail: "project module",
					boost: 10,
				});
			}
		}

		if (completions.length > 0) {
			return { completions, from: context.pos - fromMatch[1].length };
		}
	}

	// Case 2: "from module import <partial>" — suggest classes/functions from that module
	const fromImportMatch = lineText.match(/^\s*from\s+(\w+)\s+import\s+(\w*)$/);
	if (fromImportMatch) {
		const moduleName = fromImportMatch[1];
		const prefix = fromImportMatch[2].toLowerCase();
		const moduleFile = projectFiles[`${moduleName}.py`];

		if (moduleFile) {
			const completions: Completion[] = [];
			const classes = extractClassNames(moduleFile);
			const functions = extractFunctionNames(moduleFile);

			for (const cls of classes) {
				if (cls.toLowerCase().startsWith(prefix)) {
					completions.push({
						label: cls,
						type: "class",
						detail: `from ${moduleName}`,
						boost: 10,
					});
				}
			}

			for (const fn of functions) {
				if (fn.toLowerCase().startsWith(prefix)) {
					completions.push({
						label: fn,
						type: "function",
						detail: `from ${moduleName}`,
						boost: 9,
					});
				}
			}

			if (completions.length > 0) {
				return { completions, from: context.pos - fromImportMatch[2].length };
			}
		}
	}

	// Case 3: "import <partial>" — suggest project module names
	const importMatch = lineText.match(/^\s*import\s+(\w*)$/);
	if (importMatch) {
		const prefix = importMatch[1].toLowerCase();
		const completions: Completion[] = [];

		for (const fileName of Object.keys(projectFiles)) {
			const moduleName = fileName.replace(/\.py$/, "");
			if (moduleName.toLowerCase().startsWith(prefix)) {
				completions.push({
					label: moduleName,
					type: "namespace",
					detail: "project module",
					boost: 10,
				});
			}
		}

		if (completions.length > 0) {
			return { completions, from: context.pos - importMatch[1].length };
		}
	}

	return null;
}

/**
 * Get completions for symbols imported from project modules
 * (e.g., after "from settings_dialog import SettingsDialog", suggest SettingsDialog members)
 */
function getProjectSymbolCompletions(
	code: string,
	prefix: string,
	projectFiles?: Record<string, string>,
): Completion[] {
	if (!projectFiles) return [];

	const completions: Completion[] = [];
	const imports = extractImports(code);

	for (const importName of imports) {
		const moduleFile = projectFiles[`${importName}.py`];
		if (moduleFile) {
			const classes = extractClassNames(moduleFile);
			const functions = extractFunctionNames(moduleFile);

			for (const cls of classes) {
				if (cls.toLowerCase().startsWith(prefix)) {
					completions.push({
						label: cls,
						type: "class",
						detail: `from ${importName}`,
						boost: 5,
					});
				}
			}

			for (const fn of functions) {
				if (fn.toLowerCase().startsWith(prefix)) {
					completions.push({
						label: fn,
						type: "function",
						detail: `from ${importName}`,
						boost: 4,
					});
				}
			}
		}
	}

	return completions;
}

/**
 * Standalone Python completions (for non-widget files)
 * Now integrates LLM completions when enabled
 */
export function createPythonCompletions(
	code: string,
	getProjectFiles?: () => Record<string, string> | undefined,
): Extension {
	const source = async (context: CompletionContext): Promise<CompletionResult | null> => {
		const projectFiles = getProjectFiles?.();

		// Check for import-specific completions first (these use custom `from` positions)
		const importResult = getProjectImportCompletions(context, projectFiles);
		if (importResult && importResult.completions.length > 0) {
			return {
				from: importResult.from,
				options: importResult.completions,
				validFor: /^\w*$/,
			};
		}

		const word = context.matchBefore(/\w*/);
		if (!word || (word.from === word.to && !context.explicit)) {
			return null;
		}

		const prefix = word.text.toLowerCase();
		const completions: Completion[] = [];

		// Add all completion types
		completions.push(...getSnippetCompletions(context));

		const imports = extractImports(code);
		completions.push(...getStdlibCompletions(imports));
		completions.push(...getBuiltinCompletions(prefix));

		// Add project symbol completions (classes/functions from imported project modules)
		completions.push(...getProjectSymbolCompletions(code, prefix, projectFiles));

		// Add LLM completions if enabled
		const llmCompletions = await getLLMCompletions(context, code);
		completions.push(...llmCompletions);

		if (completions.length === 0) {
			return null;
		}

		return {
			from: word.from,
			options: completions,
			validFor: /^\w*$/,
		};
	};

	return autocompletion({
		override: [source],
		activateOnTyping: true,
		maxRenderedOptions: 15,
	});
}

/**
 * Clear the LLM completion cache (useful when switching files or settings)
 */
export function clearLLMCompletionCache() {
	llmCompletionCache.clear();
}
