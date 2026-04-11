// TODO/FIXME/HACK/NOTE comment highlighter for Monaco.
// Adds a colored badge to lines containing recognized comment markers.
//
// Non-intrusive: only matches markers inside Python `#` comments,
// and only the marker word itself is highlighted (not the whole line).

import type * as monacoNs from "monaco-editor";

interface MarkerStyle {
	className: string;
	color: string;
	background: string;
}

const MARKERS: Record<string, MarkerStyle> = {
	TODO: {
		className: "ngpf-todo",
		color: "#fff",
		background: "#3b82f6", // blue
	},
	FIXME: {
		className: "ngpf-fixme",
		color: "#fff",
		background: "#ef4444", // red
	},
	HACK: {
		className: "ngpf-hack",
		color: "#fff",
		background: "#f59e0b", // amber
	},
	NOTE: {
		className: "ngpf-note",
		color: "#fff",
		background: "#10b981", // emerald
	},
	XXX: {
		className: "ngpf-xxx",
		color: "#fff",
		background: "#a855f7", // purple
	},
};

// Match `# MARKER` (or `# MARKER:`) inside a Python comment.
// Word boundary at end so "TODOing" doesn't match.
const MARKER_REGEX = new RegExp(
	`#\\s*(${Object.keys(MARKERS).join("|")})\\b`,
	"g",
);

/**
 * Find the column where a Python `#` comment starts on a line, or -1 if
 * the line has no comment. Tracks single/double-quoted string state so
 * `#` characters inside strings are not treated as comment starts.
 *
 * Note: this is a single-line analyzer. Multi-line strings (triple-quoted)
 * are not detected — but treating `#` inside them as comments is rare and
 * the worst case is a false positive on the marker word, not a crash.
 */
function findCommentStart(line: string): number {
	let inSingle = false;
	let inDouble = false;
	let escaped = false;
	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (escaped) {
			escaped = false;
			continue;
		}
		if (ch === "\\") {
			escaped = true;
			continue;
		}
		if (!inDouble && ch === "'") {
			inSingle = !inSingle;
			continue;
		}
		if (!inSingle && ch === '"') {
			inDouble = !inDouble;
			continue;
		}
		if (!inSingle && !inDouble && ch === "#") {
			return i;
		}
	}
	return -1;
}

let stylesInjected = false;
function injectStyles() {
	if (stylesInjected || typeof document === "undefined") return;
	stylesInjected = true;
	const style = document.createElement("style");
	style.textContent = Object.entries(MARKERS)
		.map(
			([, m]) => `
			.${m.className} {
				background: ${m.background} !important;
				color: ${m.color} !important;
				border-radius: 3px;
				padding: 0 4px;
				font-weight: 600;
			}`,
		)
		.join("\n");
	document.head.appendChild(style);
}

/**
 * Attach TODO/FIXME highlighting to a Monaco editor instance.
 * Returns a disposable that removes the listener and clears decorations.
 */
export function setupTodoHighlighter(
	editor: monacoNs.editor.IStandaloneCodeEditor,
	monaco: typeof monacoNs,
): monacoNs.IDisposable {
	injectStyles();

	let decorationIds: string[] = [];
	let scheduled: number | null = null;

	function update() {
		const model = editor.getModel();
		if (!model) return;

		const newDecos: monacoNs.editor.IModelDeltaDecoration[] = [];
		const lineCount = model.getLineCount();

		for (let lineNumber = 1; lineNumber <= lineCount; lineNumber++) {
			const lineText = model.getLineContent(lineNumber);
			// Find where a real Python comment starts on this line.
			// If the line has no comment, skip it entirely.
			const commentStart = findCommentStart(lineText);
			if (commentStart === -1) continue;

			// Only scan from the comment start onwards
			const commentText = lineText.slice(commentStart);
			MARKER_REGEX.lastIndex = 0;
			let match: RegExpExecArray | null;
			while ((match = MARKER_REGEX.exec(commentText)) !== null) {
				const marker = match[1] as keyof typeof MARKERS;
				const style = MARKERS[marker];
				// Highlight only the marker word itself
				const wordStart = commentStart + match.index + match[0].indexOf(marker);
				const wordEnd = wordStart + marker.length;
				newDecos.push({
					range: new monaco.Range(
						lineNumber,
						wordStart + 1, // Monaco columns are 1-based
						lineNumber,
						wordEnd + 1,
					),
					options: {
						inlineClassName: style.className,
						stickiness:
							monaco.editor.TrackedRangeStickiness
								.NeverGrowsWhenTypingAtEdges,
					},
				});
			}
		}

		decorationIds = editor.deltaDecorations(decorationIds, newDecos);
	}

	function schedule() {
		if (scheduled !== null) cancelAnimationFrame(scheduled);
		scheduled = requestAnimationFrame(() => {
			scheduled = null;
			update();
		});
	}

	// Initial decoration pass + listen for changes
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
