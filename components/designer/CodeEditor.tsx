"use client";

import React, { useMemo } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { json } from "@codemirror/lang-json";
import { oneDark } from "@codemirror/theme-one-dark";
import {
	EditorView,
	keymap,
	drawSelection,
	dropCursor,
	rectangularSelection,
	crosshairCursor,
	highlightSpecialChars,
	lineNumbers,
	highlightActiveLine,
	highlightActiveLineGutter,
	placeholder,
} from "@codemirror/view";
import {
	indentUnit,
	foldGutter,
	foldKeymap,
	bracketMatching,
	indentOnInput,
	syntaxHighlighting,
	defaultHighlightStyle,
} from "@codemirror/language";
import {
	indentWithTab,
	toggleComment,
	history,
	historyKeymap,
	defaultKeymap,
} from "@codemirror/commands";
import { EditorState } from "@codemirror/state";
import {
	closeBrackets,
	closeBracketsKeymap,
	completionKeymap,
} from "@codemirror/autocomplete";
import { highlightSelectionMatches, searchKeymap } from "@codemirror/search";
import { lintKeymap, lintGutter } from "@codemirror/lint";
import { useTheme } from "@/components/providers";
import { createPythonLinter } from "@/lib/linting";
import { useExecutionStore } from "@/lib/stores";
import { useLintingStore } from "@/lib/stores/lintingStore";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import { useProjectStore } from "@/lib/stores/projectStore";
import { createPythonCompletions } from "@/lib/enhancedCompletions";
import { createHoverTooltips, hoverTooltipTheme } from "@/lib/hoverTooltips";
import { indentationGuides, indentationGuidesTheme } from "@/lib/indentationGuides";
import {
	formatDocument,
	quickFormatDocument,
	expandSelection,
	moveLinesUp,
	moveLinesDown,
	duplicateLines,
	deleteLines,
} from "@/lib/editorActions";
import { breakpointGutter, breakpointState, breakpointGutterTheme } from "@/lib/breakpointGutter";
import { cursorPanelExtension, cursorPanelTheme } from "@/lib/cursorPanel";

const editorTheme = EditorView.theme({
	"&": {
		fontSize: "12px",
		backgroundColor: "var(--background)",
		height: "100%",
	},
	".cm-gutters": {
		backgroundColor: "transparent",
		borderRight: "1px solid var(--border)",
	},
	".cm-activeLineGutter": {
		backgroundColor: "var(--surface-hover)",
	},
	".cm-activeLine": {
		backgroundColor: "var(--surface-hover)",
	},
	".cm-content": {
		padding: "8px 0",
		caretColor: "var(--python-blue)",
	},
	"&.cm-focused": {
		outline: "none",
	},
	".cm-foldGutter .cm-gutterElement": {
		padding: "0 2px",
		cursor: "pointer",
		color: "var(--foreground-muted)",
		fontSize: "11px",
		lineHeight: "inherit",
		transition: "color 0.15s",
	},
	".cm-foldGutter .cm-gutterElement:hover": {
		color: "var(--python-blue)",
	},
	"&.cm-focused .cm-matchingBracket": {
		backgroundColor: "var(--python-blue-15, rgba(59,130,246,0.15))",
		outline: "1px solid var(--python-blue-30, rgba(59,130,246,0.3))",
		borderRadius: "2px",
	},
	"&.cm-focused .cm-nonmatchingBracket": {
		backgroundColor: "rgba(239,68,68,0.15)",
		outline: "1px solid rgba(239,68,68,0.3)",
		borderRadius: "2px",
	},
	".cm-selectionMatch": {
		backgroundColor: "var(--python-blue-10, rgba(59,130,246,0.1))",
		borderRadius: "2px",
	},
	".cm-panels": {
		backgroundColor: "var(--surface)",
		borderBottom: "1px solid var(--border)",
	},
	".cm-panels.cm-panels-top": {
		borderBottom: "1px solid var(--border)",
	},
	".cm-search": {
		padding: "6px 8px",
		fontSize: "12px",
	},
	".cm-search label": {
		fontSize: "12px",
		color: "var(--foreground-muted)",
	},
	".cm-search .cm-textfield": {
		fontSize: "12px",
		backgroundColor: "var(--background)",
		border: "1px solid var(--border)",
		borderRadius: "4px",
		padding: "2px 6px",
		color: "var(--foreground)",
	},
	".cm-search .cm-button": {
		fontSize: "11px",
		backgroundColor: "var(--surface-hover)",
		border: "1px solid var(--border)",
		borderRadius: "4px",
		padding: "2px 8px",
		color: "var(--foreground)",
		cursor: "pointer",
	},
	".cm-search .cm-button:hover": {
		backgroundColor: "var(--surface-active)",
	},
	".cm-cursor": {
		borderLeftColor: "var(--python-blue)",
		borderLeftWidth: "2px",
	},
	"&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": {
		backgroundColor: "var(--python-blue-15, rgba(59,130,246,0.15)) !important",
	},
	".cm-tooltip": {
		backgroundColor: "var(--surface)",
		border: "1px solid var(--border)",
		borderRadius: "6px",
		boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
		overflow: "hidden",
	},
	".cm-tooltip.cm-tooltip-autocomplete": {
		"& > ul": {
			fontFamily: "inherit",
			fontSize: "12px",
			maxHeight: "200px",
		},
		"& > ul > li": {
			padding: "4px 8px",
			lineHeight: "1.4",
		},
		"& > ul > li[aria-selected]": {
			backgroundColor: "var(--python-blue)",
			color: "white",
		},
	},
	".cm-completionLabel": {
		fontSize: "12px",
	},
	".cm-completionDetail": {
		fontSize: "11px",
		fontStyle: "italic",
		opacity: "0.7",
		marginLeft: "8px",
	},
	".cm-completionIcon": {
		fontSize: "12px",
		width: "1.2em",
		opacity: "0.7",
	},
	".cm-foldPlaceholder": {
		backgroundColor: "var(--surface-hover)",
		border: "1px solid var(--border)",
		borderRadius: "3px",
		padding: "0 4px",
		margin: "0 2px",
		color: "var(--foreground-muted)",
		cursor: "pointer",
		fontSize: "11px",
	},
	".cm-scroller": {
		scrollbarWidth: "thin",
		scrollbarColor: "var(--border) transparent",
	},
	".cm-scroller::-webkit-scrollbar": {
		width: "6px",
		height: "6px",
	},
	".cm-scroller::-webkit-scrollbar-thumb": {
		backgroundColor: "var(--border)",
		borderRadius: "3px",
	},
	".cm-scroller::-webkit-scrollbar-thumb:hover": {
		backgroundColor: "var(--foreground-muted)",
	},
	".cm-diagnostic-error": {
		borderBottom: "2px wavy rgba(239, 68, 68, 0.6)",
	},
	".cm-diagnostic-warning": {
		borderBottom: "2px wavy rgba(234, 179, 8, 0.6)",
	},
	".cm-diagnostic-info": {
		borderBottom: "2px wavy rgba(59, 130, 246, 0.6)",
	},
	".cm-lintGutter": {
		width: "16px",
	},
	".cm-lintGutter .cm-gutterElement": {
		padding: "0 2px",
	},
	".cm-tooltip-lint": {
		backgroundColor: "var(--surface)",
		border: "1px solid var(--border)",
		borderRadius: "6px",
		padding: "4px 8px",
		fontSize: "12px",
		maxWidth: "400px",
	},
	".cm-diagnostic": {
		padding: "2px 0",
	},
});

interface CodeEditorProps {
	value: string;
	onChange: (value: string) => void;
	language: "python" | "json" | "plaintext";
	linting?: boolean;
	readOnly?: boolean;
	height?: string;
	fileId?: string;
	fileName?: string;
}

export function CodeEditor({
	value,
	onChange,
	language,
	linting = false,
	readOnly = false,
	height,
	fileId,
	fileName,
}: CodeEditorProps) {
	const { resolvedTheme } = useTheme();
	const { selectedEnvironment } = useExecutionStore();
	const { setFileDiagnostics } = useLintingStore();

	// Gather project .py files for cross-file import resolution during linting
	const getProjectFiles = useMemo(() => {
		return () => {
			const { nodes } = useFileSystemStore.getState();
			const { projectRootId } = useProjectStore.getState();
			if (!projectRootId) return undefined;

			const rootNode = nodes[projectRootId];
			if (!rootNode) return undefined;

			const projectFiles: Record<string, string> = {};
			for (const node of Object.values(nodes)) {
				if (
					node.type === "file" &&
					node.name.endsWith(".py") &&
					node.content &&
					node.parentId
				) {
					// Only include .py files directly in the project root (same package level)
					if (node.parentId === projectRootId) {
						projectFiles[node.name] = node.content;
					}
				}
			}

			return Object.keys(projectFiles).length > 0 ? projectFiles : undefined;
		};
	}, []);

	const extensions = useMemo(() => {
		const exts = [
			// Language support
			language === "python"
				? python()
				: language === "json"
					? json()
					: [],

			// Editor theme & layout
			editorTheme,
			EditorView.lineWrapping,
			lineNumbers(),
			highlightActiveLine(),
			highlightActiveLineGutter(),
			placeholder(
				language === "python"
					? "Start typing your Python code..."
					: language === "json"
						? "Enter JSON data..."
						: "Start typing..."
			),

			// Indentation
			indentUnit.of("    "),
			EditorState.tabSize.of(4),
			indentOnInput(),

			// Bracket/paren support
			bracketMatching(),
			closeBrackets(),

			// Code folding
			foldGutter({
				openText: "\u25BE",
				closedText: "\u25B8",
			}),

			// Selection enhancements
			drawSelection(),
			dropCursor(),
			rectangularSelection(),
			crosshairCursor(),
			highlightSpecialChars(),
			highlightSelectionMatches(),
			EditorState.allowMultipleSelections.of(true),

			// Syntax highlighting fallback
			syntaxHighlighting(defaultHighlightStyle, { fallback: true }),

			// History (undo/redo)
			history(),

			// Keymaps (with enhanced actions)
			keymap.of([
				indentWithTab,
				{ key: "Mod-/", run: toggleComment },

				// Formatting
				{ key: "Shift-Alt-f", run: formatDocument },
				{ key: "Shift-Alt-i", run: quickFormatDocument },

				// Selection
				{ key: "Ctrl-d", run: expandSelection },

				// Line movement
				{ key: "Alt-ArrowUp", run: moveLinesUp },
				{ key: "Alt-ArrowDown", run: moveLinesDown },
				{ key: "Shift-Alt-d", run: duplicateLines },
				{ key: "Ctrl-Shift-k", run: deleteLines },

				...foldKeymap,
				...closeBracketsKeymap,
				...searchKeymap,
				...historyKeymap,
				...completionKeymap,
				...lintKeymap,
				...defaultKeymap,
			]),

			// Enhanced features for Python
			...(language === "python"
				? [
						createPythonCompletions(value, getProjectFiles),
						createHoverTooltips(),
						hoverTooltipTheme,
						indentationGuides,
						indentationGuidesTheme,
					]
				: []),

			// Cursor position panel
			cursorPanelExtension,
			cursorPanelTheme,

			// Breakpoint gutter (for future debugger)
			breakpointState,
			breakpointGutter,
			breakpointGutterTheme,
		];

		// Add Python linting if enabled and environment is available
		if (linting && language === "python" && selectedEnvironment?.path) {
			exts.push(
				createPythonLinter({
					pythonPath: selectedEnvironment.path,
					fileId,
					fileName,
					getProjectFiles,
					onDiagnostics: (diagnostics) => {
						// Report diagnostics to linting store if fileId is provided
						if (fileId && fileName) {
							setFileDiagnostics(fileId, fileName, diagnostics);
						}
					},
				}),
			);
			exts.push(lintGutter());
		}

		// LLM completions are now integrated into createPythonCompletions()
		// They will automatically activate when enabled in settings

		return exts.flat();
		// Note: `value` is intentionally NOT in the dependency array.
		// Including it caused full editor reconfiguration on every value change,
		// which created a race condition with @uiw/react-codemirror's value sync
		// (extensions reconfigure could overwrite value updates from Insert Snippet).
		// Python completions access the current editor state directly when triggered.
	}, [language, linting, selectedEnvironment?.path]);

	return (
		<div className="flex-1 flex flex-col" style={{ minHeight: 0, minWidth: 0 }}>
			<CodeMirror
				value={value}
				onChange={onChange}
				extensions={extensions}
				theme={resolvedTheme === "dark" ? oneDark : "light"}
				basicSetup={false}
				readOnly={readOnly}
				height="100%"
				className="text-xs flex-1"
				style={{ height: '100%', minHeight: '400px' }}
			/>
		</div>
	);
}
