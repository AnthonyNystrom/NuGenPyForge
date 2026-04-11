// Project health analyzer.
// Pure functions that scan the current project state and report issues.
//
// Used by the Project Health dashboard modal to surface problems users
// don't know exist: orphaned widgets, framework-incompatible widgets,
// duplicate names, missing widgets, etc.

import type { Widget, Framework, FormDefinition } from "./types";
import { isWidgetSupported } from "./widgetCapabilities";

export type IssueSeverity = "error" | "warning" | "info";

export interface HealthIssue {
	id: string;
	severity: IssueSeverity;
	title: string;
	detail: string;
	/** Optional context: form name, widget name, etc. */
	context?: string;
	/** Suggested action for the user */
	suggestion?: string;
}

export interface HealthReport {
	issues: HealthIssue[];
	stats: {
		totalForms: number;
		totalWidgets: number;
		totalEventHandlers: number;
		totalLinesOfCode: number;
		framework: Framework;
		errors: number;
		warnings: number;
		infos: number;
	};
}

interface FormSnapshot {
	form: FormDefinition;
	widgets: Widget[];
}

export interface AnalyzerInput {
	framework: Framework;
	forms: FormSnapshot[];
	/** Optional file system snapshot — file path → content */
	files?: Record<string, string>;
}

function pluralize(n: number, singular: string, plural?: string): string {
	return `${n} ${n === 1 ? singular : plural || singular + "s"}`;
}

/**
 * Validate that a string is a valid Python identifier.
 * Must start with a letter or underscore, followed by alphanumerics/underscores.
 */
function isValidPythonIdentifier(name: string): boolean {
	return /^[A-Za-z_][A-Za-z0-9_]*$/.test(name);
}

const PYTHON_KEYWORDS = new Set([
	"False", "None", "True", "and", "as", "assert", "async", "await",
	"break", "class", "continue", "def", "del", "elif", "else", "except",
	"finally", "for", "from", "global", "if", "import", "in", "is",
	"lambda", "nonlocal", "not", "or", "pass", "raise", "return", "try",
	"while", "with", "yield",
]);

export function analyzeProject(input: AnalyzerInput): HealthReport {
	const issues: HealthIssue[] = [];
	const { framework, forms, files } = input;

	let totalWidgets = 0;
	let totalEventHandlers = 0;
	const seenFormClassNames = new Set<string>();
	const seenFormPyFileNames = new Set<string>();
	let mainFormCount = 0;

	for (const { form, widgets } of forms) {
		totalWidgets += widgets.length;

		// ── Form-level checks ─────────────────────────────────────────
		if (form.isMain) mainFormCount++;

		if (!isValidPythonIdentifier(form.className)) {
			issues.push({
				id: `form-invalid-class-${form.id}`,
				severity: "error",
				title: "Invalid Python class name",
				detail: `Form "${form.name}" has class name "${form.className}", which is not a valid Python identifier.`,
				context: form.name,
				suggestion: "Rename the form using only letters, digits, and underscores (no spaces).",
			});
		}

		if (PYTHON_KEYWORDS.has(form.className)) {
			issues.push({
				id: `form-keyword-class-${form.id}`,
				severity: "error",
				title: "Class name is a Python keyword",
				detail: `Form "${form.name}" uses the reserved word "${form.className}" as its class name.`,
				context: form.name,
				suggestion: "Choose a different class name.",
			});
		}

		if (seenFormClassNames.has(form.className)) {
			issues.push({
				id: `form-dup-class-${form.id}`,
				severity: "error",
				title: "Duplicate form class name",
				detail: `Two or more forms share the class name "${form.className}".`,
				context: form.name,
				suggestion: "Rename one of the forms.",
			});
		}
		seenFormClassNames.add(form.className);

		if (seenFormPyFileNames.has(form.pyFileName)) {
			issues.push({
				id: `form-dup-pyfile-${form.id}`,
				severity: "error",
				title: "Duplicate Python file name",
				detail: `Two or more forms generate to the same file: "${form.pyFileName}".`,
				context: form.name,
				suggestion: "Rename one of the forms.",
			});
		}
		seenFormPyFileNames.add(form.pyFileName);

		if (widgets.length === 0) {
			issues.push({
				id: `form-empty-${form.id}`,
				severity: "info",
				title: "Empty form",
				detail: `Form "${form.name}" has no widgets.`,
				context: form.name,
				suggestion: "Drag widgets onto the canvas, or remove this form if unused.",
			});
		}

		// ── Widget-level checks ────────────────────────────────────────
		const widgetNamesInForm = new Set<string>();
		const widgetIds = new Set(widgets.map((w) => w.id));

		for (const widget of widgets) {
			// Framework compatibility
			if (!isWidgetSupported(framework, widget.type)) {
				issues.push({
					id: `widget-unsupported-${widget.id}`,
					severity: "warning",
					title: "Widget not supported in this framework",
					detail: `${widget.type} ("${widget.name}") cannot be generated for ${framework}.`,
					context: `${form.name} → ${widget.name}`,
					suggestion: `Switch frameworks or remove the widget. Generated code will include a comment placeholder.`,
				});
			}

			// Valid Python identifier name
			if (!isValidPythonIdentifier(widget.name)) {
				issues.push({
					id: `widget-invalid-name-${widget.id}`,
					severity: "error",
					title: "Invalid widget name",
					detail: `Widget "${widget.name}" is not a valid Python identifier and will produce broken code.`,
					context: `${form.name} → ${widget.name}`,
					suggestion: "Rename using only letters, digits, and underscores.",
				});
			}

			if (PYTHON_KEYWORDS.has(widget.name)) {
				issues.push({
					id: `widget-keyword-name-${widget.id}`,
					severity: "error",
					title: "Widget name is a Python keyword",
					detail: `Widget "${widget.name}" uses a reserved word and will produce broken code.`,
					context: `${form.name} → ${widget.name}`,
					suggestion: "Choose a different name.",
				});
			}

			// Duplicate names within the same form
			if (widgetNamesInForm.has(widget.name)) {
				issues.push({
					id: `widget-dup-name-${widget.id}`,
					severity: "error",
					title: "Duplicate widget name in form",
					detail: `"${widget.name}" appears more than once in form "${form.name}".`,
					context: `${form.name} → ${widget.name}`,
					suggestion: "Rename one of the widgets.",
				});
			}
			widgetNamesInForm.add(widget.name);

			// Orphaned parent reference
			if (widget.parentId && !widgetIds.has(widget.parentId)) {
				issues.push({
					id: `widget-orphan-parent-${widget.id}`,
					severity: "warning",
					title: "Widget references missing parent",
					detail: `Widget "${widget.name}" has parentId "${widget.parentId}" but no such widget exists in this form.`,
					context: `${form.name} → ${widget.name}`,
					suggestion: "Drag the widget out of its parent, or delete and recreate it.",
				});
			}

			// Negative or zero size
			if (widget.size.width <= 0 || widget.size.height <= 0) {
				issues.push({
					id: `widget-zero-size-${widget.id}`,
					severity: "warning",
					title: "Widget has zero or negative size",
					detail: `Widget "${widget.name}" has size ${widget.size.width}×${widget.size.height} and may not render.`,
					context: `${form.name} → ${widget.name}`,
				});
			}

			// Off-canvas position
			if (
				widget.position.x < 0 ||
				widget.position.y < 0 ||
				widget.position.x > form.canvasSize.width ||
				widget.position.y > form.canvasSize.height
			) {
				issues.push({
					id: `widget-offcanvas-${widget.id}`,
					severity: "info",
					title: "Widget is positioned outside the canvas",
					detail: `"${widget.name}" is at (${widget.position.x}, ${widget.position.y}) but the canvas is ${form.canvasSize.width}×${form.canvasSize.height}.`,
					context: `${form.name} → ${widget.name}`,
				});
			}

			// Empty event handlers
			if (widget.events) {
				for (const [eventName, code] of Object.entries(widget.events)) {
					totalEventHandlers++;
					if (!code || !code.trim()) {
						issues.push({
							id: `widget-empty-event-${widget.id}-${eventName}`,
							severity: "info",
							title: "Empty event handler",
							detail: `Handler "${eventName}" on "${widget.name}" has no code.`,
							context: `${form.name} → ${widget.name}`,
							suggestion: "Add code in the Event Editor or remove the handler.",
						});
					}
				}
			}
		}
	}

	// ── Project-level checks ──────────────────────────────────────────
	if (mainFormCount === 0) {
		issues.push({
			id: "no-main-form",
			severity: "error",
			title: "No main form",
			detail: "The project has no main form. Running the project will fail.",
			suggestion: "Mark one form as the main entry point.",
		});
	} else if (mainFormCount > 1) {
		issues.push({
			id: "multiple-main-forms",
			severity: "error",
			title: "Multiple main forms",
			detail: `${mainFormCount} forms are marked as main. Only one is allowed.`,
			suggestion: "Unmark all but one main form.",
		});
	}

	// Count lines of generated code
	let totalLinesOfCode = 0;
	if (files) {
		for (const [path, content] of Object.entries(files)) {
			if (path.endsWith(".py") && typeof content === "string") {
				totalLinesOfCode += content.split("\n").length;
			}
		}
	}

	// ── Build report ───────────────────────────────────────────────────
	const errors = issues.filter((i) => i.severity === "error").length;
	const warnings = issues.filter((i) => i.severity === "warning").length;
	const infos = issues.filter((i) => i.severity === "info").length;

	return {
		issues,
		stats: {
			totalForms: forms.length,
			totalWidgets,
			totalEventHandlers,
			totalLinesOfCode,
			framework,
			errors,
			warnings,
			infos,
		},
	};
}

export function summarizeReport(report: HealthReport): string {
	const { errors, warnings, infos } = report.stats;
	if (errors === 0 && warnings === 0 && infos === 0) {
		return "Project is healthy — no issues found.";
	}
	const parts: string[] = [];
	if (errors > 0) parts.push(pluralize(errors, "error"));
	if (warnings > 0) parts.push(pluralize(warnings, "warning"));
	if (infos > 0) parts.push(pluralize(infos, "info"));
	return parts.join(", ");
}
