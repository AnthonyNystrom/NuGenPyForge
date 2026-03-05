import { showPanel, EditorView } from "@codemirror/view";
import type { ViewUpdate } from "@codemirror/view";

export function cursorPanel(view: EditorView) {
	const dom = document.createElement("div");
	dom.className = "cm-cursor-panel";
	dom.style.cssText = `
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 4px 12px;
		font-size: 11px;
		color: var(--foreground-muted);
		background-color: var(--surface);
		border-top: 1px solid var(--border);
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
	`;

	function updateContent(view: EditorView) {
		const pos = view.state.selection.main.head;
		const line = view.state.doc.lineAt(pos);
		const col = pos - line.from;

		// Count selected characters
		const selection = view.state.selection.main;
		const selectionLength = selection.to - selection.from;

		// Get total lines and characters
		const totalLines = view.state.doc.lines;
		const totalChars = view.state.doc.length;

		const parts = [];

		// Cursor position
		parts.push(`Ln ${line.number}, Col ${col + 1}`);

		// Selection info
		if (selectionLength > 0) {
			parts.push(`(${selectionLength} selected)`);
		}

		// File stats
		parts.push(`${totalLines} lines, ${totalChars} chars`);

		dom.textContent = parts.join(" • ");
	}

	updateContent(view);

	return {
		dom,
		update(update: ViewUpdate) {
			if (update.selectionSet || update.docChanged) {
				updateContent(update.view);
			}
		},
		top: false, // Position at bottom
	};
}

export const cursorPanelExtension = showPanel.of(cursorPanel);

export const cursorPanelTheme = EditorView.theme({
	".cm-cursor-panel": {
		userSelect: "none",
	},
});
