"use client";

import React, { useRef, useCallback, useEffect } from "react";
import Editor, { loader, type OnMount, type OnChange, type Monaco } from "@monaco-editor/react";
import type { editor as MonacoEditor } from "monaco-editor";
import { useTheme } from "@/components/providers";

// Serve the editor from this app (see scripts/copy-monaco.js) rather than the
// default CDN, so it works offline and needs no third-party scripts.
loader.config({ paths: { vs: "/monaco/vs" } });

// Register the NuGenPyForge dark theme once
let themeRegistered = false;

function registerThemes(monaco: Monaco) {
	if (themeRegistered) return;
	themeRegistered = true;

	monaco.editor.defineTheme("ngpf-dark", {
		base: "vs-dark",
		inherit: true,
		rules: [
			{ token: "comment", foreground: "6A9955" },
			{ token: "keyword", foreground: "C586C0" },
			{ token: "string", foreground: "CE9178" },
			{ token: "number", foreground: "B5CEA8" },
			{ token: "type", foreground: "4EC9B0" },
			{ token: "function", foreground: "DCDCAA" },
			{ token: "variable", foreground: "9CDCFE" },
			{ token: "decorator", foreground: "DCDCAA" },
		],
		colors: {
			"editor.background": "#1e1e2e",
			"editor.foreground": "#d4d4d4",
			"editor.lineHighlightBackground": "#2a2d3a",
			"editorCursor.foreground": "#3b82f6",
			"editor.selectionBackground": "#3b82f626",
			"editor.inactiveSelectionBackground": "#3b82f615",
			"editorLineNumber.foreground": "#858585",
			"editorLineNumber.activeForeground": "#c6c6c6",
			"editorGutter.background": "#1e1e2e",
			"editorIndentGuide.background": "#404040",
			"editorIndentGuide.activeBackground": "#707070",
			"editorWidget.background": "#252536",
			"editorWidget.border": "#454545",
			"editorSuggestWidget.background": "#252536",
			"editorSuggestWidget.border": "#454545",
			"editorSuggestWidget.selectedBackground": "#3b82f6",
			"editorHoverWidget.background": "#252536",
			"editorHoverWidget.border": "#454545",
		},
	});

	monaco.editor.defineTheme("ngpf-light", {
		base: "vs",
		inherit: true,
		rules: [
			{ token: "comment", foreground: "008000" },
			{ token: "keyword", foreground: "AF00DB" },
			{ token: "string", foreground: "A31515" },
			{ token: "number", foreground: "098658" },
			{ token: "type", foreground: "267f99" },
			{ token: "function", foreground: "795E26" },
		],
		colors: {
			"editor.background": "#ffffff",
			"editorCursor.foreground": "#3b82f6",
			"editor.selectionBackground": "#3b82f626",
			"editor.lineHighlightBackground": "#f5f5f5",
		},
	});
}

export interface MonacoEditorProps {
	value: string;
	onChange?: (value: string) => void;
	language?: "python" | "json" | "plaintext";
	readOnly?: boolean;
	height?: string;
	className?: string;
	/** Minimal mode: no minimap, no gutter features beyond line numbers */
	minimal?: boolean;
	/** Called after the editor mounts — use for registering custom providers */
	onEditorMount?: (
		editor: MonacoEditor.IStandaloneCodeEditor,
		monaco: Monaco,
	) => void;
}

export function MonacoEditorWrapper({
	value,
	onChange,
	language = "python",
	readOnly = false,
	height = "100%",
	className = "",
	minimal = false,
	onEditorMount,
}: MonacoEditorProps) {
	const { resolvedTheme } = useTheme();
	const editorRef = useRef<MonacoEditor.IStandaloneCodeEditor | null>(null);
	const monacoRef = useRef<Monaco | null>(null);

	const handleMount: OnMount = useCallback(
		(editor, monaco) => {
			editorRef.current = editor;
			monacoRef.current = monaco;

			registerThemes(monaco);
			monaco.editor.setTheme(
				resolvedTheme === "dark" ? "ngpf-dark" : "ngpf-light",
			);

			// Python-specific: set tab size to 4
			editor.getModel()?.updateOptions({ tabSize: 4, insertSpaces: true });

			// Disable Monaco's built-in JS/TS validators for non-JS languages.
			// We use our own Ruff-based linter for Python.
			monaco.languages.typescript?.javascriptDefaults?.setDiagnosticsOptions({
				noSemanticValidation: true,
				noSyntaxValidation: true,
			});
			monaco.languages.typescript?.typescriptDefaults?.setDiagnosticsOptions({
				noSemanticValidation: true,
				noSyntaxValidation: true,
			});

			// Register common keybindings
			// Toggle comment: Ctrl+/
			editor.addAction({
				id: "ngpf-toggle-comment",
				label: "Toggle Comment",
				keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Slash],
				run: (ed) => {
					ed.trigger("keyboard", "editor.action.commentLine", null);
				},
			});

			// Format document: Shift+Alt+F
			editor.addAction({
				id: "ngpf-format",
				label: "Format Document",
				keybindings: [
					monaco.KeyMod.Shift | monaco.KeyMod.Alt | monaco.KeyCode.KeyF,
				],
				run: (ed) => {
					ed.trigger("keyboard", "editor.action.formatDocument", null);
				},
			});

			// Duplicate line: Shift+Alt+D
			editor.addAction({
				id: "ngpf-duplicate-line",
				label: "Duplicate Line",
				keybindings: [
					monaco.KeyMod.Shift | monaco.KeyMod.Alt | monaco.KeyCode.KeyD,
				],
				run: (ed) => {
					ed.trigger("keyboard", "editor.action.copyLinesDownAction", null);
				},
			});

			// Delete line: Ctrl+Shift+K
			editor.addAction({
				id: "ngpf-delete-line",
				label: "Delete Line",
				keybindings: [
					monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyK,
				],
				run: (ed) => {
					ed.trigger("keyboard", "editor.action.deleteLines", null);
				},
			});

			onEditorMount?.(editor, monaco);
		},
		[resolvedTheme, onEditorMount],
	);

	// Theme sync when resolvedTheme changes
	useEffect(() => {
		if (monacoRef.current) {
			monacoRef.current.editor.setTheme(
				resolvedTheme === "dark" ? "ngpf-dark" : "ngpf-light",
			);
		}
	}, [resolvedTheme]);

	const handleChange: OnChange = useCallback(
		(val) => {
			if (val !== undefined) {
				onChange?.(val);
			}
		},
		[onChange],
	);

	const monacoLanguage =
		language === "plaintext" ? "plaintext" : language;

	return (
		<Editor
			height={height}
			language={monacoLanguage}
			value={value}
			onChange={handleChange}
			onMount={handleMount}
			theme={resolvedTheme === "dark" ? "ngpf-dark" : "ngpf-light"}
			className={className}
			options={{
				readOnly,
				fontSize: 12,
				fontFamily:
					"ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
				lineHeight: 18,
				tabSize: 4,
				insertSpaces: true,
				wordWrap: "on",
				automaticLayout: true,
				scrollBeyondLastLine: false,
				folding: !minimal,
				foldingHighlight: true,
				showFoldingControls: "mouseover",
				minimap: { enabled: !minimal },
				lineNumbers: "on",
				glyphMargin: !minimal,
				renderLineHighlight: "line",
				renderWhitespace: "none",
				bracketPairColorization: { enabled: true },
				matchBrackets: "always",
				autoClosingBrackets: "always",
				autoClosingQuotes: "always",
				autoIndent: "full",
				suggestOnTriggerCharacters: true,
				quickSuggestions: true,
				suggest: {
					showKeywords: true,
					showSnippets: true,
					showFunctions: true,
					showVariables: true,
					showClasses: true,
					showModules: true,
				},
				// Sticky scroll: pin parent class/function header at top while scrolling.
				// Limited to 3 levels to stay unobtrusive. Disabled in minimal mode.
				stickyScroll: {
					enabled: !minimal,
					maxLineCount: 3,
				},
				// Disable built-in validation — we use Ruff for Python linting
				"semanticHighlighting.enabled": false,
				unicodeHighlight: {
					ambiguousCharacters: false,
					invisibleCharacters: false,
					nonBasicASCII: false,
				},
				scrollbar: {
					verticalScrollbarSize: 6,
					horizontalScrollbarSize: 6,
					verticalSliderSize: 6,
				},
				overviewRulerBorder: false,
				hideCursorInOverviewRuler: true,
				padding: { top: 8 },
				// Indentation guides are built-in to Monaco
				guides: {
					indentation: true,
					highlightActiveIndentation: true,
					bracketPairs: true,
				},
			}}
		/>
	);
}
