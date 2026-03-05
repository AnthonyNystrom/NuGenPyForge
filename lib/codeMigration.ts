// Code migration utilities for converting Python GUI code between frameworks

/**
 * Detect which framework a piece of Python code uses based on imports.
 */
export function detectFrameworkFromCode(code: string): string {
	if (!code || code.trim().length === 0) return "tkinter";

	if (code.includes("import customtkinter") || code.includes("from customtkinter")) {
		return "customtkinter";
	}
	if (
		code.includes("from PyQt5") ||
		code.includes("import PyQt5") ||
		code.includes("from PyQt6") ||
		code.includes("import PyQt6")
	) {
		return "pyqt";
	}
	if (code.includes("import kivy") || code.includes("from kivy")) {
		return "kivy";
	}
	if (code.includes("import toga") || code.includes("from toga")) {
		return "toga";
	}
	if (code.includes("import wx") || code.includes("from wx")) {
		return "wxpython";
	}
	if (code.includes("import tkinter") || code.includes("from tkinter")) {
		return "tkinter";
	}

	return "tkinter";
}

/**
 * Extract custom event handler functions from Python code.
 * Returns raw handler function strings that are user-written.
 */
export function extractCustomHandlers(code: string): string[] {
	const handlers: string[] = [];
	const lines = code.split("\n");
	let inHandler = false;
	let handlerLines: string[] = [];

	for (const line of lines) {
		const funcMatch = line.match(/^    def (on_\w+|handle_\w+|_on_\w+)\s*\(/);
		if (funcMatch) {
			if (inHandler && handlerLines.length > 0) {
				handlers.push(handlerLines.join("\n"));
			}
			inHandler = true;
			handlerLines = [line];
			continue;
		}

		if (inHandler) {
			const currentIndent = line.match(/^(\s*)/)?.[1].length ?? 0;
			if (line.trim() === "" || currentIndent >= 4) {
				handlerLines.push(line);
			} else {
				handlers.push(handlerLines.join("\n"));
				handlerLines = [];
				inHandler = false;
			}
		}
	}

	if (inHandler && handlerLines.length > 0) {
		handlers.push(handlerLines.join("\n"));
	}

	return handlers;
}

/**
 * Extract event binding lines from Python code.
 */
export function extractEventBindings(code: string): string[] {
	const bindings: string[] = [];
	for (const line of code.split("\n")) {
		if (
			line.includes(".bind(") ||
			line.includes(".connect(") ||
			line.includes(".Bind(") ||
			line.includes(".on_press") ||
			line.includes(".on_release")
		) {
			bindings.push(line.trim());
		}
	}
	return bindings;
}

/**
 * Map an event type from one framework to another.
 */
export function mapEventType(
	eventType: string,
	_fromFramework: string,
	_toFramework: string,
): string {
	return eventType;
}

/**
 * Generate event binding code for a specific framework.
 */
export function generateEventBindingCode(
	widgetName: string,
	eventType: string,
	handlerName: string,
	framework: string,
): string {
	switch (framework) {
		case "tkinter":
		case "customtkinter":
			return `        self.${widgetName}.bind("${eventType}", self.${handlerName})`;
		case "pyqt":
			return `        self.${widgetName}.${eventType}.connect(self.${handlerName})`;
		case "wxpython":
			return `        self.Bind(wx.${eventType}, self.${handlerName}, self.${widgetName})`;
		default:
			return `        # Bind ${widgetName} ${eventType} to ${handlerName}`;
	}
}

/**
 * Inject custom handler functions into generated code.
 */
export function injectCustomHandlers(
	generatedCode: string,
	handlers: string[],
): string {
	if (handlers.length === 0) return generatedCode;

	const handlerSection = "\n    # Custom event handlers\n" + handlers.join("\n\n");
	const ifMainIdx = generatedCode.lastIndexOf("\nif __name__");

	if (ifMainIdx > -1) {
		return (
			generatedCode.slice(0, ifMainIdx) +
			handlerSection +
			"\n" +
			generatedCode.slice(ifMainIdx)
		);
	}

	return generatedCode + handlerSection;
}

/**
 * Migrate code from one framework to another.
 * When frameworks differ, uses the fresh generated code as the base.
 * Same-framework changes return freshGeneratedCode directly.
 */
export function migrateCodeToFramework(
	_existingCode: string,
	sourceFramework: string,
	targetFramework: string,
	freshGeneratedCode: string,
): string {
	if (sourceFramework === targetFramework) {
		return freshGeneratedCode;
	}
	// Cross-framework migration: use the freshly generated code
	// (widget setup is framework-specific and cannot be mechanically translated)
	return freshGeneratedCode;
}

/**
 * Adapt handler code from one framework's conventions to another.
 */
export function adaptHandlerCodeToFramework(
	handlerCode: string,
	_fromFramework: string,
	_toFramework: string,
): string {
	return handlerCode;
}
