import {
	autocompletion,
	CompletionContext,
	CompletionResult,
	Completion,
} from "@codemirror/autocomplete";
import type { Extension } from "@codemirror/state";
import type { Widget, WidgetType, Framework } from "@/lib/types";

export type { MethodCompletion } from "./types";
export { tkinterCompletions } from "./tkinter";
export { pyqtCompletions } from "./pyqt";
export { customtkinterCompletions } from "./customtkinter";
export { wxpythonCompletions } from "./wxpython";
export { togaCompletions } from "./toga";
export { kivyCompletions } from "./kivy";

import { tkinterCompletions } from "./tkinter";
import { pyqtCompletions } from "./pyqt";
import { customtkinterCompletions } from "./customtkinter";
import { wxpythonCompletions } from "./wxpython";
import { togaCompletions } from "./toga";
import { kivyCompletions } from "./kivy";
import { frameworkEvents } from "./events";
import type { MethodCompletion } from "./types";

import {
	getSnippetCompletions,
	getFrameworkSnippetCompletions,
	getStdlibCompletions,
	getBuiltinCompletions,
	extractImports,
} from "@/lib/pythonSnippets";

// ─── Framework lookup ────────────────────────────────────────────────────────

const frameworkCompletions: Record<string, Record<string, MethodCompletion[]>> = {
	tkinter: tkinterCompletions,
	pyqt: pyqtCompletions,
	customtkinter: customtkinterCompletions,
	wxpython: wxpythonCompletions,
	toga: togaCompletions,
	kivy: kivyCompletions,
};

// ─── Widget method/property completions ──────────────────────────────────────

function getCompletionsForWidget(
	widgetType: WidgetType,
	framework: Framework,
): Completion[] {
	const fwCompletions = frameworkCompletions[framework];
	if (!fwCompletions) return [];

	const methods = fwCompletions[widgetType];
	if (!methods) return [];

	// For tkinter/customtkinter config properties, insert .config(prop=) syntax
	const configMethod =
		framework === "customtkinter" ? "configure" : "config";

	return methods.map((m: MethodCompletion) => {
		if (m.type === "property" && (framework === "tkinter" || framework === "customtkinter")) {
			return {
				label: m.label,
				type: m.type as string,
				detail: `Use: .${configMethod}(${m.label}=...) or ["${m.label}"]`,
				boost: 2,
				apply: `${configMethod}(${m.label}=)`,
			};
		}
		return {
			label: m.label,
			type: m.type,
			detail: m.detail,
			boost: 1,
		};
	});
}

function widgetCompletionSource(
	widgets: Widget[],
	framework: Framework,
) {
	// Build a name→type map for fast lookups
	const widgetMap = new Map<string, WidgetType>();
	for (const w of widgets) {
		widgetMap.set(w.name, w.type);
	}

	return (context: CompletionContext): CompletionResult | null => {
		// Match "self.widget_name." or just "widget_name."
		const selfMatch = context.matchBefore(/self\.(\w+)\.(\w*)$/);
		const bareMatch = context.matchBefore(/(?<!\w)(\w+)\.(\w*)$/);

		let widgetName: string | null = null;
		let from: number;
		let partial: string;

		if (selfMatch) {
			// "self.label_1.con" → widgetName="label_1", partial="con"
			const parts = selfMatch.text.split(".");
			widgetName = parts[1];
			partial = parts[2] || "";
			from = selfMatch.from + parts[0].length + 1 + parts[1].length + 1;
		} else if (bareMatch) {
			// "label_1.con" → widgetName="label_1", partial="con"
			const dotIndex = bareMatch.text.lastIndexOf(".");
			widgetName = bareMatch.text.substring(0, dotIndex);
			partial = bareMatch.text.substring(dotIndex + 1);
			from = bareMatch.from + dotIndex + 1;

			// Skip if the bare word doesn't look like a widget name
			if (!widgetMap.has(widgetName)) return null;
		} else {
			return null;
		}

		if (!widgetName) return null;

		const widgetType = widgetMap.get(widgetName);
		if (!widgetType) return null;

		const options = getCompletionsForWidget(widgetType, framework);
		if (options.length === 0) return null;

		// Filter by what's already typed
		const filtered = partial
			? options.filter((o: Completion) =>
					o.label.toLowerCase().startsWith(partial.toLowerCase()),
				)
			: options;

		return {
			from,
			options: filtered.length > 0 ? filtered : options,
			validFor: /^\w*$/,
		};
	};
}

// ─── Event name completions ──────────────────────────────────────────────────

function eventCompletionSource(framework: Framework) {
	return (context: CompletionContext): CompletionResult | null => {
		// Tkinter/CustomTkinter: .bind('<EventName>')
		if (framework === "tkinter" || framework === "customtkinter") {
			const match = context.matchBefore(/\.bind\s*\(\s*['"]<([\w-]*)$/);
			if (match) {
				const partial = match.text.match(/<([\w-]*)$/)?.[1] || "";
				const from = match.to - partial.length;
				const events = frameworkEvents[framework] || [];
				const filtered = partial
					? events.filter((e: Completion) =>
							e.label.toLowerCase().startsWith(partial.toLowerCase()),
						)
					: events;
				return filtered.length > 0
					? { from, options: filtered, validFor: /^[\w-]*$/ }
					: null;
			}
		}

		// wxPython: .Bind(wx.EVT_...)
		if (framework === "wxpython") {
			const match = context.matchBefore(/\.Bind\s*\(\s*wx\.(EVT_\w*)$/);
			if (match) {
				const partial = match.text.match(/wx\.(EVT_\w*)$/)?.[1] || "";
				const from = match.to - partial.length;
				const events = frameworkEvents.wxpython || [];
				const filtered = partial
					? events.filter((e: Completion) =>
							e.label.toLowerCase().startsWith(partial.toLowerCase()),
						)
					: events;
				return filtered.length > 0
					? { from, options: filtered, validFor: /^\w*$/ }
					: null;
			}
		}

		// PyQt: .signal_name.connect(...)  — suggest signals after widget name
		if (framework === "pyqt") {
			const match = context.matchBefore(/\.\w*\.connect\s*\(/);
			// For PyQt, signals are already included as properties in widget completions
			// No additional source needed here
			if (match) return null;
		}

		// Toga: on_press=, on_change= etc. — suggest handler names
		if (framework === "toga") {
			const match = context.matchBefore(/\b(on_\w*)$/);
			if (match) {
				const partial = match.text.match(/\b(on_\w*)$/)?.[1] || "";
				const from = match.to - partial.length;
				const events = frameworkEvents.toga || [];
				const filtered = partial
					? events.filter((e: Completion) =>
							e.label.toLowerCase().startsWith(partial.toLowerCase()),
						)
					: events;
				return filtered.length > 0
					? { from, options: filtered, validFor: /^\w*$/ }
					: null;
			}
		}

		// Kivy: .bind(on_press=...) — suggest event names inside .bind()
		if (framework === "kivy") {
			const match = context.matchBefore(/\.bind\s*\(\s*(on_\w*)$/);
			if (match) {
				const partial = match.text.match(/(on_\w*)$/)?.[1] || "";
				const from = match.to - partial.length;
				const events = frameworkEvents.kivy || [];
				const filtered = partial
					? events.filter((e: Completion) =>
							e.label.toLowerCase().startsWith(partial.toLowerCase()),
						)
					: events;
				return filtered.length > 0
					? { from, options: filtered, validFor: /^\w*$/ }
					: null;
			}
		}

		return null;
	};
}

// ─── Python language completions (snippets, stdlib, builtins) ────────────────

function pythonCompletionSource(code: string, framework: Framework) {
	return (context: CompletionContext): CompletionResult | null => {
		const word = context.matchBefore(/\w*/);
		if (!word || (word.from === word.to && !context.explicit)) {
			return null;
		}

		const prefix = word.text.toLowerCase();
		const completions: Completion[] = [];

		// Python snippets (def, class, if, for, etc.)
		completions.push(...getSnippetCompletions(context));

		// Framework-specific snippets (ctkcommand, wxbind, togahandler, etc.)
		completions.push(...getFrameworkSnippetCompletions(context, framework));

		// Standard library completions based on imports
		const imports = extractImports(code);
		completions.push(...getStdlibCompletions(imports));

		// Python built-in completions
		completions.push(...getBuiltinCompletions(prefix));

		return completions.length > 0
			? { from: word.from, options: completions, validFor: /^\w*$/ }
			: null;
	};
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Unified completion extension for the designer code editor.
 * Combines widget method/property completions, event completions,
 * Python snippets, stdlib completions, and built-in completions
 * into a single autocompletion extension.
 */
export function createWidgetCompletions(
	widgets: Widget[],
	framework: Framework,
	code?: string,
): Extension {
	return autocompletion({
		override: [
			widgetCompletionSource(widgets, framework),
			eventCompletionSource(framework),
			pythonCompletionSource(code || "", framework),
		],
		activateOnTyping: true,
		maxRenderedOptions: 15,
	});
}
