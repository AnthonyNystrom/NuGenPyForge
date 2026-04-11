import type * as monacoNs from "monaco-editor";
import {
	PYTHON_SNIPPETS,
	STDLIB_COMPLETIONS,
	PYTHON_BUILTINS,
	FRAMEWORK_SNIPPETS,
	extractImports,
} from "../pythonSnippets";
import { getWidgetCompletions } from "./frameworkCompletions";
import { useProjectStore } from "../stores/projectStore";

/**
 * Register a Python completion item provider in Monaco.
 *
 * Provides:
 *   - Code snippets (from PYTHON_SNIPPETS)
 *   - Framework-specific snippets (from FRAMEWORK_SNIPPETS)
 *   - Standard library completions based on detected imports
 *   - Python built-in functions and constants
 *
 * Returns an IDisposable to unregister the provider.
 */
let completionsDisposable: monacoNs.IDisposable | null = null;

export function registerCompletionsProvider(
	monaco: typeof monacoNs,
	options?: { framework?: string },
): monacoNs.IDisposable {
	if (completionsDisposable) return completionsDisposable;
	completionsDisposable = monaco.languages.registerCompletionItemProvider("python", {
		triggerCharacters: ["."],

		provideCompletionItems(
			model: monacoNs.editor.ITextModel,
			position: monacoNs.Position,
		): monacoNs.languages.CompletionList {
			const wordInfo = model.getWordUntilPosition(position);
			const range = new monaco.Range(
				position.lineNumber,
				wordInfo.startColumn,
				position.lineNumber,
				wordInfo.endColumn,
			);

			const suggestions: monacoNs.languages.CompletionItem[] = [];

			// --- Python snippets ---
			for (const [label, { template, detail }] of Object.entries(
				PYTHON_SNIPPETS,
			)) {
				suggestions.push({
					label,
					kind: monaco.languages.CompletionItemKind.Snippet,
					insertText: template,
					insertTextRules:
						monaco.languages.CompletionItemInsertTextRule
							.InsertAsSnippet,
					detail,
					documentation: template,
					sortText: `0_${label}`, // snippets first
					range,
				});
			}

			// --- Framework-specific snippets ---
			// Read framework dynamically so completions update when user switches frameworks
			const framework = options?.framework || useProjectStore.getState().currentProject.framework;
			if (framework) {
				const fwSnippets = FRAMEWORK_SNIPPETS[framework];
				if (fwSnippets) {
					for (const [label, { template, detail }] of Object.entries(
						fwSnippets,
					)) {
						suggestions.push({
							label,
							kind: monaco.languages.CompletionItemKind.Snippet,
							insertText: template,
							insertTextRules:
								monaco.languages.CompletionItemInsertTextRule
									.InsertAsSnippet,
							detail: `${detail} (${framework})`,
							documentation: template,
							sortText: `0_fw_${label}`, // framework snippets highest
							range,
						});
					}
				}
			}

			// --- Standard library completions from detected imports ---
			const code = model.getValue();
			const imports = extractImports(code);

			for (const importName of imports) {
				const items = STDLIB_COMPLETIONS[importName];
				if (items) {
					for (const item of items) {
						suggestions.push({
							label: item,
							kind: monaco.languages.CompletionItemKind.Class,
							insertText: item,
							detail: `from ${importName}`,
							sortText: `1_${item}`,
							range,
						});
					}
				}
			}

			// --- Python built-ins ---
			for (const builtin of PYTHON_BUILTINS) {
				suggestions.push({
					label: builtin,
					kind: monaco.languages.CompletionItemKind.Function,
					insertText: builtin,
					detail: "built-in",
					sortText: `2_${builtin}`,
					range,
				});
			}

			// --- Framework widget method/property completions on "." ---
			if (framework) {
				const lineContent = model.getLineContent(position.lineNumber);
				const textBeforeCursor = lineContent.substring(0, position.column - 1);
				const dotTrigger = textBeforeCursor.endsWith(".");

				if (dotTrigger) {
					const completions = getWidgetCompletions(framework);
					for (const item of completions) {
						suggestions.push({
							label: item.label,
							kind: item.type === "method"
								? monaco.languages.CompletionItemKind.Method
								: monaco.languages.CompletionItemKind.Property,
							insertText: item.type === "method"
								? `${item.label}($0)`
								: item.label,
							insertTextRules: item.type === "method"
								? monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet
								: undefined,
							detail: item.detail,
							sortText: `1_fw_${item.label}`,
							range,
						});
					}
				}
			}

			return { suggestions };
		},
	});
	return completionsDisposable;
}
