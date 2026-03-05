import { ViewPlugin, Decoration, DecorationSet, EditorView } from "@codemirror/view";
import { RangeSetBuilder } from "@codemirror/state";

/**
 * Plugin to show vertical indentation guides
 */
export const indentationGuides = ViewPlugin.fromClass(
	class {
		decorations: DecorationSet;

		constructor(view: EditorView) {
			this.decorations = this.buildDecorations(view);
		}

		update(update: any) {
			if (update.docChanged || update.viewportChanged) {
				this.decorations = this.buildDecorations(update.view);
			}
		}

		buildDecorations(view: EditorView): DecorationSet {
			const builder = new RangeSetBuilder<Decoration>();
			const { doc } = view.state;
			const indentSize = 4; // Python standard

			// Track which indent levels are active at each line
			const visibleLines = view.viewportLineBlocks;

			for (const { from, to } of visibleLines) {
				const lineNo = doc.lineAt(from).number;
				const line = doc.line(lineNo);
				const text = line.text;

				// Skip empty lines
				if (!text.trim()) continue;

				// Calculate indentation level
				const leadingSpaces = text.search(/\S/);
				if (leadingSpaces <= 0) continue;

				// Draw guides for each indent level
				for (let i = 0; i < leadingSpaces; i += indentSize) {
					const pos = line.from + i;

					// Only draw guides at multiples of indentSize
					if (i % indentSize === 0) {
						builder.add(
							pos,
							pos,
							Decoration.mark({
								class: "cm-indent-guide",
								attributes: {
									"data-indent-level": String(i / indentSize),
								},
							})
						);
					}
				}
			}

			return builder.finish();
		}
	},
	{
		decorations: (v) => v.decorations,
	}
);

/**
 * Theme for indentation guides
 */
export const indentationGuidesTheme = EditorView.baseTheme({
	".cm-indent-guide": {
		borderLeft: "1px solid var(--border, rgba(128, 128, 128, 0.2))",
		position: "absolute",
		top: "0",
		bottom: "0",
		pointerEvents: "none",
	},
	".cm-indent-guide[data-indent-level='0']": {
		borderLeftColor: "rgba(128, 128, 128, 0.15)",
	},
	".cm-indent-guide[data-indent-level='1']": {
		borderLeftColor: "rgba(128, 128, 128, 0.2)",
	},
	".cm-indent-guide[data-indent-level='2']": {
		borderLeftColor: "rgba(128, 128, 128, 0.25)",
	},
	".cm-indent-guide[data-indent-level='3']": {
		borderLeftColor: "rgba(128, 128, 128, 0.3)",
	},
});
