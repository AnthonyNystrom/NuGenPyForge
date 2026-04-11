// Monaco color decorator: shows clickable color swatches inline next to
// hex color literals like "#3b82f6". Useful since widget properties carry
// many color values (bg, fg, borderColor, etc.).
//
// Non-intrusive: only matches strict 3- or 6-digit hex inside string literals.

import type * as monacoNs from "monaco-editor";

let colorDisposable: monacoNs.IDisposable | null = null;

// Match "#RGB" or "#RRGGBB" inside Python single- or double-quoted strings.
// We require quotes around the literal so we don't pick up CSS in comments.
const HEX_IN_STRING = /(['"])(#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3}))\1/g;

function hexToRgba(hex: string): { red: number; green: number; blue: number; alpha: number } {
	let h = hex.replace(/^#/, "");
	if (h.length === 3) {
		h = h.split("").map((c) => c + c).join("");
	}
	const r = parseInt(h.slice(0, 2), 16) / 255;
	const g = parseInt(h.slice(2, 4), 16) / 255;
	const b = parseInt(h.slice(4, 6), 16) / 255;
	return { red: r, green: g, blue: b, alpha: 1 };
}

function rgbaToHex(c: monacoNs.languages.IColor): string {
	const to2 = (n: number) =>
		Math.round(n * 255)
			.toString(16)
			.padStart(2, "0");
	return `#${to2(c.red)}${to2(c.green)}${to2(c.blue)}`;
}

export function registerColorProvider(
	monaco: typeof monacoNs,
): monacoNs.IDisposable {
	if (colorDisposable) return colorDisposable;

	colorDisposable = monaco.languages.registerColorProvider("python", {
		provideDocumentColors(model) {
			const colors: monacoNs.languages.IColorInformation[] = [];
			const text = model.getValue();
			let match: RegExpExecArray | null;
			HEX_IN_STRING.lastIndex = 0;
			while ((match = HEX_IN_STRING.exec(text)) !== null) {
				const hex = match[2];
				// Position of the hex code itself (skip the opening quote)
				const start = match.index + 1;
				const end = start + hex.length;
				const startPos = model.getPositionAt(start);
				const endPos = model.getPositionAt(end);
				colors.push({
					range: {
						startLineNumber: startPos.lineNumber,
						startColumn: startPos.column,
						endLineNumber: endPos.lineNumber,
						endColumn: endPos.column,
					},
					color: hexToRgba(hex),
				});
			}
			return colors;
		},

		provideColorPresentations(_model, colorInfo) {
			return [
				{
					label: rgbaToHex(colorInfo.color),
				},
			];
		},
	});

	return colorDisposable;
}
