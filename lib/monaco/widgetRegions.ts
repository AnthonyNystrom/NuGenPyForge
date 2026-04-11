// Visually distinguish auto-generated widget setup regions in Monaco.
//
// Code between `# @NgPyForge:widget-begin` and `# @NgPyForge:widget-end`
// is regenerated whenever the user modifies the visual designer. Editing
// it manually is futile — the next sync wipes the changes.
//
// This module:
//   1. Adds a subtle left-border decoration to mark the region
//   2. Adds a tooltip on the marker lines explaining what's happening
//
// Non-intrusive: regions remain editable (no hard read-only). The visual
// hint is enough for most users without blocking power users who want
// to inspect or copy.

import type * as monacoNs from "monaco-editor";

const BEGIN_MARKER = "@NgPyForge:widget-begin";
const END_MARKER = "@NgPyForge:widget-end";

let stylesInjected = false;
function injectStyles() {
	if (stylesInjected || typeof document === "undefined") return;
	stylesInjected = true;
	const style = document.createElement("style");
	style.textContent = `
		.ngpf-widget-region {
			background: color-mix(in srgb, var(--python-blue, #3b82f6) 6%, transparent);
			border-left: 2px solid color-mix(in srgb, var(--python-blue, #3b82f6) 50%, transparent);
		}
		.ngpf-widget-marker-line {
			background: color-mix(in srgb, var(--python-blue, #3b82f6) 12%, transparent);
		}
		.ngpf-widget-marker-glyph {
			background: var(--python-blue, #3b82f6);
			width: 3px !important;
			margin-left: 4px;
		}
	`;
	document.head.appendChild(style);
}

/**
 * Attach widget-region decorations to a Monaco editor instance.
 * Returns a disposable that removes the listener and clears decorations.
 */
export function setupWidgetRegionDecorations(
	editor: monacoNs.editor.IStandaloneCodeEditor,
	monaco: typeof monacoNs,
): monacoNs.IDisposable {
	injectStyles();

	let decorationIds: string[] = [];
	let scheduled: number | null = null;

	function update() {
		const model = editor.getModel();
		if (!model) return;

		const decos: monacoNs.editor.IModelDeltaDecoration[] = [];
		const lineCount = model.getLineCount();
		// Stack of begin marker line numbers to handle nested regions correctly.
		const regionStack: number[] = [];

		for (let lineNumber = 1; lineNumber <= lineCount; lineNumber++) {
			const line = model.getLineContent(lineNumber);

			if (line.includes(BEGIN_MARKER)) {
				regionStack.push(lineNumber);
				// Highlight the marker line itself
				decos.push({
					range: new monaco.Range(lineNumber, 1, lineNumber, 1),
					options: {
						isWholeLine: true,
						className: "ngpf-widget-marker-line",
						glyphMarginClassName: "ngpf-widget-marker-glyph",
						hoverMessage: {
							value:
								"**Auto-generated region** — this code is rebuilt from the visual designer on every sync. Edit widgets in the designer, not here.",
						},
						stickiness:
							monaco.editor.TrackedRangeStickiness
								.NeverGrowsWhenTypingAtEdges,
					},
				});
			} else if (line.includes(END_MARKER)) {
				const regionStart = regionStack.pop();
				if (regionStart !== undefined && lineNumber > regionStart + 1) {
					// Decorate the lines between begin and end (exclusive of markers)
					decos.push({
						range: new monaco.Range(
							regionStart + 1,
							1,
							lineNumber - 1,
							1,
						),
						options: {
							isWholeLine: true,
							className: "ngpf-widget-region",
							stickiness:
								monaco.editor.TrackedRangeStickiness
									.NeverGrowsWhenTypingAtEdges,
						},
					});
				}
				// End marker line gets the same highlight as begin
				decos.push({
					range: new monaco.Range(lineNumber, 1, lineNumber, 1),
					options: {
						isWholeLine: true,
						className: "ngpf-widget-marker-line",
						glyphMarginClassName: "ngpf-widget-marker-glyph",
						hoverMessage: {
							value:
								"**End of auto-generated region** — code below this line is preserved across syncs.",
						},
						stickiness:
							monaco.editor.TrackedRangeStickiness
								.NeverGrowsWhenTypingAtEdges,
					},
				});
			}
		}

		decorationIds = editor.deltaDecorations(decorationIds, decos);
	}

	function schedule() {
		if (scheduled !== null) cancelAnimationFrame(scheduled);
		scheduled = requestAnimationFrame(() => {
			scheduled = null;
			update();
		});
	}

	update();
	const listener = editor.onDidChangeModelContent(schedule);
	const modelListener = editor.onDidChangeModel(schedule);

	return {
		dispose() {
			if (scheduled !== null) cancelAnimationFrame(scheduled);
			listener.dispose();
			modelListener.dispose();
			editor.deltaDecorations(decorationIds, []);
			decorationIds = [];
		},
	};
}
