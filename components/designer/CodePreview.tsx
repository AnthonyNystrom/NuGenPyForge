"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import {
	Copy,
	Check,
	ChevronUp,
	ChevronDown,
	Download,
	SquareArrowOutUpRight,
} from "lucide-react";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";
import { EditorView, keymap, drawSelection, dropCursor, rectangularSelection, crosshairCursor, highlightSpecialChars, lineNumbers, highlightActiveLine, highlightActiveLineGutter, placeholder } from "@codemirror/view";
import { indentUnit, foldGutter, foldKeymap, bracketMatching, indentOnInput, syntaxHighlighting, defaultHighlightStyle } from "@codemirror/language";
import { indentWithTab, toggleComment, history, historyKeymap, defaultKeymap } from "@codemirror/commands";
import { EditorState } from "@codemirror/state";
import { closeBrackets, closeBracketsKeymap, completionKeymap } from "@codemirror/autocomplete";
import { highlightSelectionMatches, searchKeymap } from "@codemirror/search";
import { lintKeymap, lintGutter } from "@codemirror/lint";
import { useWidgetStore, useProjectStore, useCodeEditorStore, useExecutionStore } from "@/lib/stores";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import { createWidgetCompletions } from "@/lib/completions";
import { createPythonLinter } from "@/lib/linting";
import { useTheme } from "@/components/providers";
import JSZip from "jszip";
import { generateTkinterCode } from "@/lib/generators/tkinter";
import { generatePyQtCode } from "@/lib/generators/pyqt";
import { generateCustomTkinterCode } from "@/lib/generators/customtkinter";
import { generateTogaCode } from "@/lib/generators/toga";
import { generateWxPythonCode } from "@/lib/generators/wxpython";
import { generateKivyCode } from "@/lib/generators/kivy";
import { cursorPanelExtension, cursorPanelTheme } from "@/lib/cursorPanel";
import { mergeGeneratedWithUserCode } from "@/lib/codeMerge";

const editorTheme = EditorView.theme({
	"&": {
		fontSize: "12px",
		backgroundColor: "transparent",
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
	// Fold gutter styling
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
	// Matching bracket highlighting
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
	// Selection match highlights (when you select a word)
	".cm-selectionMatch": {
		backgroundColor: "var(--python-blue-10, rgba(59,130,246,0.1))",
		borderRadius: "2px",
	},
	// Search panel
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
	// Cursor styling
	".cm-cursor": {
		borderLeftColor: "var(--python-blue)",
		borderLeftWidth: "2px",
	},
	// Selection styling
	"&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": {
		backgroundColor: "var(--python-blue-15, rgba(59,130,246,0.15)) !important",
	},
	// Tooltip/autocomplete styling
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
	// Fold placeholder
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
	// Scrollbar styling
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
	// Lint diagnostic styling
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

export function CodePreview({ onPopOut }: { onPopOut?: () => void }) {
	const [isExpanded, setIsExpanded] = useState(true);
	const [copied, setCopied] = useState(false);
	// Track the last generated code we wrote, so we only write when widgets actually changed
	const prevGeneratedCodeRef = useRef<string | null>(null);
	const { resolvedTheme } = useTheme();

	const { widgets } = useWidgetStore();
	const { currentProject, projectRootId, activeFormId } = useProjectStore();
	const { selectedEnvironment } = useExecutionStore();
	const { nodes, findNodeByPath, updateFileContent } = useFileSystemStore();
	const {
		editorCode,
		setEditorCode,
		updateGeneratedCode,
	} = useCodeEditorStore();

	// Derive active form for code generation
	const activeForm = useMemo(() => {
		return (currentProject.forms || []).find((f) => f.id === activeFormId);
	}, [currentProject.forms, activeFormId]);

	// Generate code from widgets
	const generatedCode = useMemo(() => {
		const options = {
			className: activeForm?.className || "App",
			windowTitle: activeForm?.name || currentProject.name,
			windowSize: activeForm?.canvasSize || currentProject.canvasSize,
			includeComments: true,
			icon: activeForm?.isMain ? currentProject.icon : undefined,
			isMainForm: activeForm?.isMain ?? true,
		};

		switch (currentProject.framework) {
			case "tkinter":
				return generateTkinterCode(widgets, options);
			case "pyqt":
				return generatePyQtCode(widgets, options);
			case "customtkinter":
				return generateCustomTkinterCode(widgets, options);
			case "toga":
				return generateTogaCode(widgets, options);
			case "wxpython":
				return generateWxPythonCode(widgets, options);
			case "kivy":
				return generateKivyCode(widgets, options);
			default:
				return "# Select a framework to generate code";
		}
	}, [widgets, currentProject, activeForm]);

	// Feed generated code into the store and sync to file system
	useEffect(() => {
		// Only process when generated code actually changed (widgets changed).
		// If generatedCode is the same as last time, nothing changed in the designer
		// — skip entirely to avoid overwriting any manual edits in the editor.
		if (generatedCode === prevGeneratedCodeRef.current) return;
		prevGeneratedCodeRef.current = generatedCode;

		// Read nodes directly from store (not as reactive dep) so this effect
		// only re-runs when generatedCode changes, not on every file-system write.
		const { nodes: currentNodes, findNodeByPath: findNode } = useFileSystemStore.getState();
		const hasFileSystem = Object.keys(currentNodes).length > 0;

		if (!hasFileSystem) {
			// No virtual file system yet — just show generated code in the editor
			setEditorCode(generatedCode);
			updateGeneratedCode(generatedCode);
			return;
		}

		// Determine target .py file (per-form or fallback to main.py)
		const pyFileName = activeForm?.pyFileName || "main.py";
		let targetPyNode = null;

		if (projectRootId && currentNodes[projectRootId]) {
			const rootNode = currentNodes[projectRootId];
			const pyPath = `${rootNode.path}/${pyFileName}`;
			targetPyNode = findNode(pyPath);
		}

		if (!targetPyNode) {
			const allFiles = Object.values(currentNodes).filter((node) => node.type === "file");
			targetPyNode = allFiles.find((node) => node.name === pyFileName) ?? null;
		}

		if (targetPyNode) {
			// Merge: keep user's event handlers/custom code while updating widget setup
			const mergedCode = mergeGeneratedWithUserCode(targetPyNode.content, generatedCode);
			if (targetPyNode.content !== mergedCode) {
				updateFileContent(targetPyNode.id, mergedCode);
			}
			// Show the merged result in the editor
			setEditorCode(mergedCode);
			updateGeneratedCode(mergedCode);
		} else {
			setEditorCode(generatedCode);
			updateGeneratedCode(generatedCode);
		}
	}, [generatedCode, updateGeneratedCode, projectRootId, activeForm, updateFileContent, setEditorCode]);

	const extensions = useMemo(
		() => [
			// Language
			python(),

			// Editor theme & layout
			editorTheme,
			EditorView.lineWrapping,
			lineNumbers(),
			highlightActiveLine(),
			highlightActiveLineGutter(),
			placeholder("Python code will appear here..."),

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

			// Keymaps (order matters — more specific first)
			keymap.of([
				// Tab indentation (Tab = indent, Shift-Tab = dedent)
				indentWithTab,
				// Ctrl+/ or Cmd+/ to toggle line comment
				{ key: "Mod-/", run: toggleComment },
				// Fold shortcuts
				...foldKeymap,
				// Close brackets
				...closeBracketsKeymap,
				// Search: Ctrl+F, Ctrl+H
				...searchKeymap,
				// History: Ctrl+Z, Ctrl+Shift+Z
				...historyKeymap,
				// Autocomplete
				...completionKeymap,
				// Lint navigation
				...lintKeymap,
				// Defaults (movement, selection, etc.)
				...defaultKeymap,
			]),

			// Unified autocomplete: widget methods, events, snippets, stdlib, builtins
			createWidgetCompletions(widgets, currentProject.framework, editorCode),

			// Python linting (only if Python environment is selected)
			...(selectedEnvironment?.path
				? [createPythonLinter(selectedEnvironment.path), lintGutter()]
				: []),

			// Cursor position panel
			cursorPanelExtension,
			cursorPanelTheme,
		],
		[widgets, currentProject.framework, selectedEnvironment?.path, editorCode],
	);

	const handleEditorChange = useCallback(
		(value: string) => {
			setEditorCode(value);

			// Also sync to file system (main.py)
			if (projectRootId && nodes[projectRootId]) {
				const rootNode = nodes[projectRootId];
				const mainPyPath = `${rootNode.path}/main.py`;
				const mainPyNode = findNodeByPath(mainPyPath);

				if (mainPyNode) {
					updateFileContent(mainPyNode.id, value);
				}
			}
		},
		[setEditorCode, projectRootId, nodes, findNodeByPath, updateFileContent],
	);

	const handleCopy = async () => {
		await navigator.clipboard.writeText(editorCode);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	const handleDownload = async () => {
		const zip = new JSZip();
		const fileName = currentProject.name.replace(/\s+/g, "_").toLowerCase();

		// Use editorCode (may be manually edited)
		zip.file(`${fileName}.py`, editorCode);

		const requirements: string[] = [];

		if (currentProject.framework === "tkinter") {
			if (currentProject.icon || widgets.some((w) => w.type === "image"))
				requirements.push("Pillow");
		} else if (currentProject.framework === "customtkinter") {
			requirements.push("customtkinter");
			requirements.push("packaging");
			requirements.push("darkdetect");
			requirements.push("Pillow");
		} else if (currentProject.framework === "pyqt") {
			requirements.push("PyQt5");
		}

		if (requirements.length > 0) {
			zip.file("requirements.txt", requirements.join("\n"));
		}

		const blob = await zip.generateAsync({ type: "blob" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${fileName}.zip`;
		a.click();
		URL.revokeObjectURL(url);
	};

	return (
		<div className="flex-1 flex flex-col min-h-0">
			{/* Header */}
			<div className="flex items-center justify-between px-4 py-3 hover:bg-surface-hover transition-colors border-t border-border">
				<div
					className="flex items-center gap-2 flex-1 cursor-pointer"
					onClick={() => setIsExpanded(!isExpanded)}
					role="button"
					tabIndex={0}
					onKeyDown={(e) =>
						e.key === "Enter" && setIsExpanded(!isExpanded)
					}>
					<span className="text-xs font-semibold text-foreground-muted uppercase tracking-wide">
						Code Preview
					</span>
					<span className="text-xs text-foreground-muted bg-surface-hover px-2 py-0.5 rounded">
						{currentProject.framework}
					</span>
				</div>
				<div className="flex items-center gap-1">
					{isExpanded && (
						<>
							<button
								onClick={handleCopy}
								className="p-1.5 rounded hover:bg-surface-active transition-colors"
								title="Copy code">
								{copied ? (
									<Check className="w-4 h-4 text-success" />
								) : (
									<Copy className="w-4 h-4 text-foreground-muted" />
								)}
							</button>
							<button
								onClick={handleDownload}
								className="p-1.5 rounded hover:bg-surface-active transition-colors"
								title="Download .py file">
								<Download className="w-4 h-4 text-foreground-muted" />
							</button>
						</>
					)}
					{onPopOut && (
						<button
							onClick={onPopOut}
							className="p-1.5 rounded hover:bg-surface-active transition-colors"
							title="Pop out panel">
							<SquareArrowOutUpRight className="w-4 h-4 text-foreground-muted" />
						</button>
					)}
					<button
						onClick={() => setIsExpanded(!isExpanded)}
						className="p-1.5 rounded hover:bg-surface-active transition-colors"
						title={isExpanded ? "Collapse" : "Expand"}>
						{isExpanded ? (
							<ChevronUp className="w-4 h-4 text-foreground-muted" />
						) : (
							<ChevronDown className="w-4 h-4 text-foreground-muted" />
						)}
					</button>
				</div>
			</div>

			{/* Code Editor */}
			{isExpanded && (
				<div className="flex-1 overflow-auto bg-background-secondary">
					<CodeMirror
						value={editorCode}
						onChange={handleEditorChange}
						extensions={extensions}
						theme={resolvedTheme === "dark" ? oneDark : "light"}
						basicSetup={false}
						className="text-xs"
					/>
				</div>
			)}
		</div>
	);
}
