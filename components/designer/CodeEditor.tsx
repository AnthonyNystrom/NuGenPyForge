"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { MonacoEditorWrapper } from "./MonacoEditor";
import {
	registerHoverProvider,
	setupLinting,
	registerCompletionsProvider,
	registerColorProvider,
	registerFormatProvider,
	registerInlineCompletions,
	setupTodoHighlighter,
	setupWidgetRegionDecorations,
} from "@/lib/monaco";
import type { editor as MonacoEditor } from "monaco-editor";
import type { Monaco } from "@monaco-editor/react";
import { useExecutionStore } from "@/lib/stores";
import { useRevealStore } from "@/lib/stores/revealStore";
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
	const [mounted, setMounted] = useState<{
		editor: MonacoEditor.IStandaloneCodeEditor;
		monaco: Monaco;
	} | null>(null);
	const todoDisposableRef = useRef<{ dispose(): void } | null>(null);
	const widgetRegionDisposableRef = useRef<{ dispose(): void } | null>(null);

	const handleEditorMount = useCallback(
		(editor: MonacoEditor.IStandaloneCodeEditor, monaco: Monaco) => {
			// Register language-level providers (idempotent — Monaco deduplicates)
			registerHoverProvider(monaco);
			registerCompletionsProvider(monaco);
			registerColorProvider(monaco);
			registerFormatProvider(monaco);
			registerInlineCompletions(monaco);

			// Per-editor decoration providers
			todoDisposableRef.current?.dispose();
			todoDisposableRef.current = setupTodoHighlighter(editor, monaco);

			widgetRegionDisposableRef.current?.dispose();
			widgetRegionDisposableRef.current = setupWidgetRegionDecorations(editor, monaco);

			setMounted({ editor, monaco });
		},
		[],
	);

	// Lint separately from mounting: the Python environment is usually detected
	// only after the editor is already open.
	const pythonPath = selectedEnvironment?.path;
	useEffect(() => {
		if (!mounted || !linting || language !== "python" || !pythonPath) return;
		const { editor, monaco } = mounted;
		const subscription = setupLinting(editor, monaco, {
			pythonPath,
			fileName,
			onAvailability: (problem) => useLintingStore.setState({ unavailable: problem }),
			onDiagnostics: (markers) => {
				const model = editor.getModel();
				if (!fileId || !fileName || !model) return;
				const diagnostics: EditorDiagnostic[] = markers.map((m) => ({
					from: model.getOffsetAt({ lineNumber: m.startLineNumber, column: m.startColumn }),
					to: model.getOffsetAt({ lineNumber: m.endLineNumber, column: m.endColumn }),
					severity:
						m.severity === monaco.MarkerSeverity.Error
							? "error"
							: m.severity === monaco.MarkerSeverity.Warning
								? "warning"
								: "info",
					message: m.message,
					source: m.source,
				}));
				setFileDiagnostics(fileId, fileName, diagnostics);
			},
		});
		return () => subscription.dispose();
	}, [mounted, linting, language, pythonPath, fileId, fileName, setFileDiagnostics]);

	// Jump to a line requested by the Problems or Code Metrics panel.
	const reveal = useRevealStore((s) => s.target);
	useEffect(() => {
		if (!mounted || !reveal || reveal.fileId !== fileId) return;
		mounted.editor.setPosition({ lineNumber: reveal.line, column: 1 });
		mounted.editor.revealLineInCenter(reveal.line);
		mounted.editor.focus();
		useRevealStore.getState().done();
	}, [mounted, reveal, fileId]);

	// Dispose all per-editor providers on unmount
	useEffect(() => {
		return () => {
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
