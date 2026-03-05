import { EditorView } from "@codemirror/view";
import { EditorSelection } from "@codemirror/state";
import { formatPythonCode, organizeImports, quickFormat } from "./pythonFormatter";

/**
 * Format the entire document
 */
export function formatDocument(view: EditorView): boolean {
	const code = view.state.doc.toString();
	const formatted = formatPythonCode(code);

	view.dispatch({
		changes: {
			from: 0,
			to: view.state.doc.length,
			insert: formatted,
		},
	});

	return true;
}

/**
 * Quick format (just indentation)
 */
export function quickFormatDocument(view: EditorView): boolean {
	const code = view.state.doc.toString();
	const formatted = quickFormat(code);

	view.dispatch({
		changes: {
			from: 0,
			to: view.state.doc.length,
			insert: formatted,
		},
	});

	return true;
}

/**
 * Organize imports in the document
 */
export function organizeDocumentImports(view: EditorView): boolean {
	const code = view.state.doc.toString();
	const organized = organizeImports(code);

	view.dispatch({
		changes: {
			from: 0,
			to: view.state.doc.length,
			insert: organized,
		},
	});

	return true;
}

/**
 * Expand selection to enclosing scope
 */
export function expandSelection(view: EditorView): boolean {
	const { state } = view;
	const { selection } = state;
	const from = selection.main.from;
	const to = selection.main.to;

	// Get the current line
	const line = state.doc.lineAt(from);
	const lineText = line.text;

	// If nothing selected, select the current word
	if (from === to) {
		const word = state.wordAt(from);
		if (word) {
			view.dispatch({
				selection: EditorSelection.single(word.from, word.to),
			});
			return true;
		}
	}

	// If word selected, select the line
	if (from >= line.from && to <= line.to && to - from < line.length) {
		view.dispatch({
			selection: EditorSelection.single(line.from, line.to),
		});
		return true;
	}

	// If line selected, try to select the enclosing block
	// Find the nearest opening bracket/brace before the selection
	const beforeText = state.doc.sliceString(0, from);
	const afterText = state.doc.sliceString(to);

	// Try to find matching brackets
	const brackets = [
		{ open: "(", close: ")" },
		{ open: "[", close: "]" },
		{ open: "{", close: "}" },
	];

	for (const { open, close } of brackets) {
		let openPos = beforeText.lastIndexOf(open);
		if (openPos !== -1) {
			// Find matching closing bracket
			let depth = 1;
			for (let i = 0; i < afterText.length; i++) {
				if (afterText[i] === open) depth++;
				if (afterText[i] === close) {
					depth--;
					if (depth === 0) {
						view.dispatch({
							selection: EditorSelection.single(openPos, to + i + 1),
						});
						return true;
					}
				}
			}
		}
	}

	// Fallback: select entire document
	view.dispatch({
		selection: EditorSelection.single(0, state.doc.length),
	});

	return true;
}

/**
 * Move selected lines up
 */
export function moveLinesUp(view: EditorView): boolean {
	const { state } = view;
	const { selection } = state;
	const from = selection.main.from;
	const to = selection.main.to;

	const startLine = state.doc.lineAt(from);
	const endLine = state.doc.lineAt(to);

	// Can't move up if already at first line
	if (startLine.number === 1) return false;

	const prevLine = state.doc.line(startLine.number - 1);

	// Build the swap
	const changes = [
		{
			from: prevLine.from,
			to: prevLine.to,
			insert: state.doc.sliceString(startLine.from, endLine.to),
		},
		{
			from: startLine.from,
			to: endLine.to,
			insert: prevLine.text,
		},
	];

	view.dispatch({
		changes,
		selection: EditorSelection.single(
			prevLine.from,
			prevLine.from + (endLine.to - startLine.from)
		),
	});

	return true;
}

/**
 * Move selected lines down
 */
export function moveLinesDown(view: EditorView): boolean {
	const { state } = view;
	const { selection } = state;
	const from = selection.main.from;
	const to = selection.main.to;

	const startLine = state.doc.lineAt(from);
	const endLine = state.doc.lineAt(to);

	// Can't move down if already at last line
	if (endLine.number === state.doc.lines) return false;

	const nextLine = state.doc.line(endLine.number + 1);

	// Build the swap
	const changes = [
		{
			from: startLine.from,
			to: endLine.to,
			insert: nextLine.text,
		},
		{
			from: nextLine.from,
			to: nextLine.to,
			insert: state.doc.sliceString(startLine.from, endLine.to),
		},
	];

	view.dispatch({
		changes,
		selection: EditorSelection.single(
			startLine.from + nextLine.text.length + 1,
			startLine.from + nextLine.text.length + 1 + (endLine.to - startLine.from)
		),
	});

	return true;
}

/**
 * Duplicate current line or selection
 */
export function duplicateLines(view: EditorView): boolean {
	const { state } = view;
	const { selection } = state;
	const from = selection.main.from;
	const to = selection.main.to;

	const startLine = state.doc.lineAt(from);
	const endLine = state.doc.lineAt(to);

	const textToDuplicate = state.doc.sliceString(startLine.from, endLine.to);

	view.dispatch({
		changes: {
			from: endLine.to,
			insert: "\n" + textToDuplicate,
		},
		selection: EditorSelection.single(
			endLine.to + 1,
			endLine.to + 1 + textToDuplicate.length
		),
	});

	return true;
}

/**
 * Delete current line
 */
export function deleteLines(view: EditorView): boolean {
	const { state } = view;
	const { selection } = state;
	const from = selection.main.from;
	const to = selection.main.to;

	const startLine = state.doc.lineAt(from);
	const endLine = state.doc.lineAt(to);

	// Include the newline character
	const deleteFrom = startLine.from;
	const deleteTo = endLine.to < state.doc.length ? endLine.to + 1 : endLine.to;

	view.dispatch({
		changes: { from: deleteFrom, to: deleteTo },
		selection: EditorSelection.single(deleteFrom),
	});

	return true;
}

/**
 * Go to line number
 */
export function goToLine(view: EditorView, lineNumber: number): boolean {
	const { state } = view;

	if (lineNumber < 1 || lineNumber > state.doc.lines) {
		return false;
	}

	const line = state.doc.line(lineNumber);

	view.dispatch({
		selection: EditorSelection.single(line.from),
		scrollIntoView: true,
	});

	return true;
}

/**
 * Insert snippet at cursor
 */
export function insertSnippet(view: EditorView, snippet: string): boolean {
	const { state } = view;
	const { selection } = state;

	// Simple snippet expansion (doesn't handle tab stops)
	view.dispatch({
		changes: {
			from: selection.main.from,
			to: selection.main.to,
			insert: snippet,
		},
	});

	return true;
}
