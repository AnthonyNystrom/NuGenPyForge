"use client";

import React, { useCallback, useRef, useEffect } from "react";
import { MonacoEditorWrapper } from "./MonacoEditor";
import {
	registerHoverProvider,
	setupLinting,
	registerCompletionsProvider,
	registerColorProvider,
	registerFormatProvider,
	setupTodoHighlighter,
	setupWidgetRegionDecorations,
} from "@/lib/monaco";
import type { editor as MonacoEditor } from "monaco-editor";
import type { Monaco } from "@monaco-editor/react";
import { useExecutionStore } from "@/lib/stores";
import { useLintingStore, type EditorDiagnostic } from "@/lib/stores/lintingStore";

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
	const { selectedEnvironment } = useExecutionStore();
	const { setFileDiagnostics } = useLintingStore();
	const lintDisposableRef = useRef<{ dispose(): void } | null>(null);
	const todoDisposableRef = useRef<{ dispose(): void } | null>(null);
	const widgetRegionDisposableRef = useRef<{ dispose(): void } | null>(null);

	const handleEditorMount = useCallback(
		(editor: MonacoEditor.IStandaloneCodeEditor, monaco: Monaco) => {
			// Register language-level providers (idempotent — Monaco deduplicates)
			registerHoverProvider(monaco);
			registerCompletionsProvider(monaco);
			registerColorProvider(monaco);
			registerFormatProvider(monaco);

			// Per-editor decoration providers
			todoDisposableRef.current?.dispose();
			todoDisposableRef.current = setupTodoHighlighter(editor, monaco);

			widgetRegionDisposableRef.current?.dispose();
			widgetRegionDisposableRef.current = setupWidgetRegionDecorations(editor, monaco);

			// Always dispose any prior linting subscription, even if linting is now off,
			// to prevent leaks when conditions transition from on → off.
			lintDisposableRef.current?.dispose();
			lintDisposableRef.current = null;

			// Setup linting if Python and environment available
			if (linting && language === "python" && selectedEnvironment?.path) {
				lintDisposableRef.current = setupLinting(editor, monaco, {
					pythonPath: selectedEnvironment.path,
					fileId,
					fileName,
					onDiagnostics: (markers) => {
						if (fileId && fileName) {
							const model = editor.getModel();
							if (!model) return;
							const diagnostics: EditorDiagnostic[] = markers.map((m) => ({
								from: model.getOffsetAt({ lineNumber: m.startLineNumber, column: m.startColumn }),
								to: model.getOffsetAt({ lineNumber: m.endLineNumber, column: m.endColumn }),
								severity: m.severity === monaco.MarkerSeverity.Error ? "error"
									: m.severity === monaco.MarkerSeverity.Warning ? "warning" : "info",
								message: m.message,
								source: m.source,
							}));
							setFileDiagnostics(fileId, fileName, diagnostics);
						}
					},
				});
			}
		},
		[linting, language, selectedEnvironment?.path, fileId, fileName, setFileDiagnostics],
	);

	// Dispose all per-editor providers on unmount
	useEffect(() => {
		return () => {
			lintDisposableRef.current?.dispose();
			todoDisposableRef.current?.dispose();
			widgetRegionDisposableRef.current?.dispose();
		};
	}, []);

	return (
		<div className="flex-1 relative" style={{ minHeight: 0, minWidth: 0 }}>
			<div className="absolute inset-0">
				<MonacoEditorWrapper
					value={value}
					onChange={onChange}
					language={language}
					readOnly={readOnly}
					height="100%"
					className="text-xs"
					onEditorMount={handleEditorMount}
				/>
			</div>
		</div>
	);
}
