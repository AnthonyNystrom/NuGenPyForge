/**
 * The single place where a form's design becomes Python source.
 *
 * Everything that writes or previews a form's .py file goes through here, so
 * window title, icon and cross-form imports are always derived the same way.
 */
import type { FormDefinition, Framework, GeneratorOptions, Project, Widget } from "./types";
import { generateTkinterCode } from "./generators/tkinter";
import { generatePyQtCode } from "./generators/pyqt";
import { generateCustomTkinterCode } from "./generators/customtkinter";
import { generateTogaCode } from "./generators/toga";
import { generateWxPythonCode } from "./generators/wxpython";
import { generateKivyCode } from "./generators/kivy";

type Generator = (widgets: Widget[], options: GeneratorOptions) => string;

export const GENERATORS: Record<Framework, Generator> = {
	tkinter: generateTkinterCode,
	pyqt: generatePyQtCode,
	customtkinter: generateCustomTkinterCode,
	toga: generateTogaCode,
	wxpython: generateWxPythonCode,
	kivy: generateKivyCode,
};

export function generateFormCode(
	project: Pick<Project, "name" | "framework" | "icon" | "forms">,
	form: FormDefinition,
	widgets: Widget[],
): string {
	const generate = GENERATORS[project.framework];
	if (!generate) return "# Select a framework to generate code";

	// Only the main form imports the others; two-way imports would be circular.
	const siblingForms = form.isMain
		? (project.forms ?? [])
				.filter((f) => f.id !== form.id)
				.map((f) => ({ className: f.className, pyFileName: f.pyFileName }))
		: undefined;

	return generate(widgets, {
		className: form.className,
		windowTitle: form.isMain ? project.name : form.name,
		windowSize: form.canvasSize,
		includeComments: true,
		icon: form.isMain ? project.icon : undefined,
		isMainForm: form.isMain,
		siblingForms,
	});
}
