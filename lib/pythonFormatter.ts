/**
 * Simple client-side Python code formatter
 * Handles basic indentation and spacing rules
 */

interface FormatOptions {
	indentSize?: number;
	maxLineLength?: number;
}

/**
 * Format Python code with proper indentation
 */
export function formatPythonCode(
	code: string,
	options: FormatOptions = {}
): string {
	const { indentSize = 4, maxLineLength = 88 } = options;
	const indent = " ".repeat(indentSize);

	const lines = code.split("\n");
	const formatted: string[] = [];
	let indentLevel = 0;
	let inMultilineString = false;
	let multilineStringDelimiter = "";

	for (let i = 0; i < lines.length; i++) {
		let line = lines[i];
		const trimmed = line.trim();

		// Skip empty lines
		if (trimmed === "") {
			formatted.push("");
			continue;
		}

		// Handle multiline strings
		if (inMultilineString) {
			formatted.push(line);
			if (trimmed.includes(multilineStringDelimiter)) {
				inMultilineString = false;
				multilineStringDelimiter = "";
			}
			continue;
		}

		// Check for multiline string start
		if (
			trimmed.startsWith('"""') ||
			trimmed.startsWith("'''") ||
			trimmed.includes('"""') ||
			trimmed.includes("'''")
		) {
			const delimiter = trimmed.includes('"""') ? '"""' : "'''";
			const count = (trimmed.match(new RegExp(delimiter, "g")) || []).length;

			// If odd number of delimiters, we're starting a multiline string
			if (count % 2 === 1) {
				inMultilineString = true;
				multilineStringDelimiter = delimiter;
			}

			formatted.push(indent.repeat(indentLevel) + trimmed);
			continue;
		}

		// Decrease indent for certain keywords
		if (
			/^(return|break|continue|pass|raise)\s/.test(trimmed) ||
			trimmed === "return" ||
			trimmed === "break" ||
			trimmed === "continue" ||
			trimmed === "pass" ||
			trimmed === "raise"
		) {
			// These don't decrease indent, just use current level
		} else if (/^(elif|else|except|finally):/.test(trimmed)) {
			// Dedent for these keywords
			indentLevel = Math.max(0, indentLevel - 1);
		} else if (
			trimmed.startsWith("}") ||
			trimmed.startsWith("]") ||
			trimmed.startsWith(")")
		) {
			// Dedent for closing brackets
			indentLevel = Math.max(0, indentLevel - 1);
		}

		// Apply current indentation
		let formattedLine = indent.repeat(indentLevel) + trimmed;

		// Add spacing around operators (basic)
		formattedLine = addOperatorSpacing(formattedLine, indentLevel * indentSize);

		formatted.push(formattedLine);

		// Increase indent after colons (def, class, if, for, etc.)
		if (trimmed.endsWith(":")) {
			indentLevel++;
		}

		// Increase indent for opening brackets at line end
		if (
			trimmed.endsWith("{") ||
			trimmed.endsWith("[") ||
			trimmed.endsWith("(")
		) {
			indentLevel++;
		}

		// Handle line continuations
		if (trimmed.endsWith("\\")) {
			indentLevel++;
		} else if (i > 0 && lines[i - 1].trim().endsWith("\\")) {
			indentLevel = Math.max(0, indentLevel - 1);
		}
	}

	return formatted.join("\n");
}

/**
 * Add proper spacing around operators
 */
function addOperatorSpacing(line: string, baseIndent: number): string {
	// Don't format inside strings
	if (line.includes('"') || line.includes("'")) {
		return line;
	}

	const indentStr = " ".repeat(baseIndent);
	let content = line.substring(baseIndent);

	// Add spaces around operators (but not in common cases like **kwargs, *args)
	const operators = [
		{ pattern: /([^*\s])=([^=\s])/g, replacement: "$1 = $2" }, // Assignment
		{ pattern: /([^<>!=])==([^=])/g, replacement: "$1 == $2" }, // Equality
		{ pattern: /([^!])!=([^=])/g, replacement: "$1 != $2" }, // Not equal
		{ pattern: /([^<])<=([^>])/g, replacement: "$1 <= $2" }, // Less than or equal
		{ pattern: /([^>])>=([^<])/g, replacement: "$1 >= $2" }, // Greater than or equal
		{ pattern: /(\w)\+(\w)/g, replacement: "$1 + $2" }, // Addition
		{ pattern: /(\w)-(\w)/g, replacement: "$1 - $2" }, // Subtraction
		{ pattern: /(\w)\*([^*\w])/g, replacement: "$1 * $2" }, // Multiplication
		{ pattern: /([^*])\*(\w)/g, replacement: "$1 * $2" }, // Multiplication
		{ pattern: /(\w)\/(\w)/g, replacement: "$1 / $2" }, // Division
		{ pattern: /(\w)%(\w)/g, replacement: "$1 % $2" }, // Modulo
	];

	for (const { pattern, replacement } of operators) {
		content = content.replace(pattern, replacement);
	}

	// Remove excessive spaces
	content = content.replace(/\s+/g, " ");

	// Remove spaces after opening brackets and before closing brackets
	content = content.replace(/\(\s+/g, "(");
	content = content.replace(/\s+\)/g, ")");
	content = content.replace(/\[\s+/g, "[");
	content = content.replace(/\s+\]/g, "]");
	content = content.replace(/\{\s+/g, "{");
	content = content.replace(/\s+\}/g, "}");

	// Add space after commas
	content = content.replace(/,(\S)/g, ", $1");

	return indentStr + content;
}

/**
 * Sort and organize imports
 */
export function organizeImports(code: string): string {
	const lines = code.split("\n");
	const imports: string[] = [];
	const fromImports: Map<string, Set<string>> = new Map();
	const otherLines: string[] = [];
	let inImportSection = true;

	for (const line of lines) {
		const trimmed = line.trim();

		if (inImportSection && trimmed === "") {
			continue; // Skip blank lines in import section
		}

		// Standard import
		const importMatch = trimmed.match(/^import\s+(.+)$/);
		if (importMatch) {
			imports.push(importMatch[1]);
			continue;
		}

		// From import
		const fromMatch = trimmed.match(/^from\s+(\S+)\s+import\s+(.+)$/);
		if (fromMatch) {
			const module = fromMatch[1];
			const items = fromMatch[2].split(",").map((s) => s.trim());

			if (!fromImports.has(module)) {
				fromImports.set(module, new Set());
			}

			for (const item of items) {
				fromImports.get(module)!.add(item);
			}
			continue;
		}

		// Not an import line
		if (trimmed !== "") {
			inImportSection = false;
		}
		otherLines.push(line);
	}

	// Build organized imports
	const organized: string[] = [];

	// Standard imports (sorted)
	if (imports.length > 0) {
		imports.sort();
		for (const imp of imports) {
			organized.push(`import ${imp}`);
		}
		organized.push("");
	}

	// From imports (sorted by module, then by items)
	if (fromImports.size > 0) {
		const sortedModules = Array.from(fromImports.keys()).sort();

		for (const module of sortedModules) {
			const items = Array.from(fromImports.get(module)!).sort();
			organized.push(`from ${module} import ${items.join(", ")}`);
		}
		organized.push("");
	}

	// Rest of the code
	organized.push(...otherLines);

	return organized.join("\n");
}

/**
 * Quick format: Just fix indentation without complex rules
 */
export function quickFormat(code: string, indentSize: number = 4): string {
	const indent = " ".repeat(indentSize);
	const lines = code.split("\n");
	const formatted: string[] = [];
	let level = 0;

	for (const line of lines) {
		const trimmed = line.trim();
		if (!trimmed) {
			formatted.push("");
			continue;
		}

		// Dedent for these keywords
		if (/^(elif|else|except|finally):/.test(trimmed)) {
			level = Math.max(0, level - 1);
		}

		formatted.push(indent.repeat(level) + trimmed);

		// Indent after colon
		if (trimmed.endsWith(":")) {
			level++;
		}
	}

	return formatted.join("\n");
}
