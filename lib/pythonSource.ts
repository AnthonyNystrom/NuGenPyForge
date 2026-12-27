/**
 * Just enough of Python's lexer to work on source line by line without
 * mistaking the inside of a string or a bracket for code.
 */

/** A line that can't be inside brackets, however broken the code above it is. */
const STATEMENT = /^\s*(class|def|async\s+def|@|import|from|if __name__)\b/;

/**
 * For every line, what it continues: "string" when it starts inside a
 * triple-quoted string, "bracket" inside open brackets or after a backslash,
 * null when it starts a statement (or is blank or a comment).
 */
export function continuations(lines: string[]): ("string" | "bracket" | null)[] {
	const result: ("string" | "bracket" | null)[] = [];
	let quote = ""; // the triple quote that ends the string we are in
	let openedAt = 0;
	let depth = 0;
	let escaped = false; // the previous line ended with a backslash

	for (const [n, line] of lines.entries()) {
		if (!quote && depth > 0 && STATEMENT.test(line)) depth = 0;
		result.push(quote ? "string" : depth > 0 || escaped ? "bracket" : null);
		escaped = false;

		for (let i = 0; i < line.length; i++) {
			if (quote) {
				if (line[i] === "\\") i++;
				else if (line.startsWith(quote, i)) {
					i += 2;
					quote = "";
				}
				continue;
			}
			const char = line[i];
			if (char === "#") break;
			if ("([{".includes(char)) depth++;
			else if (")]}".includes(char)) depth = Math.max(0, depth - 1);
			else if (char === "\\" && i === line.length - 1) escaped = true;
			else if (char === '"' || char === "'") {
				if (line.startsWith(char.repeat(3), i)) {
					quote = char.repeat(3);
					openedAt = n;
					i += 2;
				} else {
					i++;
					while (i < line.length && line[i] !== char) i += line[i] === "\\" ? 2 : 1;
				}
			}
		}
	}
	// A string that never ends is a typing mistake; don't let it swallow the file.
	if (quote) result.fill(null, openedAt + 1);
	return result;
}

/** Indent code, leaving the text of multi-line strings alone. */
export function indentCode(lines: string[], spaces: number): string[] {
	const inside = continuations(lines);
	return lines.map((line, i) =>
		inside[i] === "string" ? line : line.trim() ? " ".repeat(spaces) + line : "",
	);
}
