import type { FormDefinition, Framework } from "./types";

const TEXT = String.raw`("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')`;

/** Where each toolkit's code says what the title of the window is. */
const TITLE: Record<Framework, (form: FormDefinition) => RegExp> = {
	tkinter: () => new RegExp(String.raw`^\s*self\.root\.title\(${TEXT}\)`, "m"),
	customtkinter: () => new RegExp(String.raw`^\s*self\.title\(${TEXT}\)`, "m"),
	pyqt: () => new RegExp(String.raw`^\s*self\.setWindowTitle\(${TEXT}\)`, "m"),
	wxpython: () => new RegExp(String.raw`^\s*super\(\)\.__init__\(.*\btitle=${TEXT}`, "m"),
	kivy: () => new RegExp(String.raw`^\s*(?:self\.title = |super\(\)\.__init__\(title=)${TEXT}`, "m"),
	// The main window shows the name the app is started with
	toga: ({ isMain, className }) =>
		new RegExp(isMain ? String.raw`\b${className}\(${TEXT}, ` : String.raw`toga\.Window\(title=${TEXT}`, "m"),
};

/** The title a form's code gives its window; undefined when it isn't a plain text. */
export function titleInCode(framework: Framework, form: FormDefinition, code = ""): string | undefined {
	return TITLE[framework](form)
		.exec(code)?.[1]
		.slice(1, -1)
		.replace(/\\(["'\\])/g, "$1");
}
