/**
 * Creates and changes the set of files that make up a project.
 * Opening, closing and switching whole projects is in projectLifecycle.ts.
 */
import { v4 as uuidv4 } from "uuid";
import { generateFormCode } from "./formCodegen";
import {
	currentDesign,
	findProjectNode,
	formForNode,
	formJsonPath,
	getProjectRoot,
	parseJson,
	readDesign,
	writeProjectFile,
	writeProjectJson,
	type SavedForm,
	type SavedProject,
} from "./projectFiles";
import { toPyClassName, toPyIdentifier, toPyModuleName } from "./pythonNames";
import { useFileSystemStore, type FileNode } from "./stores/fileSystemStore";
import { useProjectStore } from "./stores/projectStore";
import type { FormDefinition, Framework } from "./types";
import { isWidgetSupported } from "./widgetCapabilities";
import { deleteBackup, flushCurrentForm, loadWidgetsFromFileSystem, syncProject } from "./widgetSync";

export function newMainForm(canvasSize: { width: number; height: number }): FormDefinition {
	return {
		id: uuidv4(),
		name: "MainWindow",
		className: "MainWindow",
		isMain: true,
		canvasSize,
		pyFileName: "main.py",
	};
}

/**
 * Create every file of the current project from its designs, and open the main
 * form. The file system must be empty; `designs` is keyed by form name.
 */
export function createProjectFiles(
	forms: FormDefinition[],
	designs: Record<string, SavedForm> = {},
): void {
	const { setForms, setActiveForm, setProjectRootId } = useProjectStore.getState();
	const { createFolder, openFile } = useFileSystemStore.getState();

	const sized = forms.map((form) => ({
		...form,
		canvasSize: designs[form.name]?.canvasSize ?? form.canvasSize,
	}));
	setForms(sized);
	const { currentProject } = useProjectStore.getState();
	setProjectRootId(
		createFolder(null, currentProject.name.replace(/[\\/]/g, "-") || "Untitled Project"),
	);

	const tabs: string[] = [];
	for (const form of sized) {
		const widgets = currentDesign(designs[form.name]?.widgets ?? []);
		writeProjectFile(formJsonPath(form), JSON.stringify({ widgets, canvasSize: form.canvasSize }, null, 2));
		const moduleId = writeProjectFile(form.pyFileName, generateFormCode(currentProject, form, widgets));
		const designerId = writeProjectFile(`${form.name}.ngpf`, "");
		if (form.isMain && moduleId && designerId) tabs.push(moduleId, designerId);
	}
	writeProjectJson();

	setActiveForm((sized.find((f) => f.isMain) ?? sized[0]).id);
	tabs.forEach(openFile); // the designer opens last, so it is the visible tab
}

/** Fill in whatever a project is missing, including the form registry of pre-multi-form projects. */
export function repairProjectFiles(): void {
	const { currentProject, setForms, setActiveForm } = useProjectStore.getState();
	const saved = parseJson<SavedProject>(findProjectNode(".ngpf/project.json")?.content);

	let forms = currentProject.forms ?? [];
	if (forms.length === 0) {
		const main = newMainForm(saved?.canvasSize ?? currentProject.canvasSize);
		forms = [main];
		const oldDesigner = findProjectNode("Designer.ngpf");
		if (oldDesigner) useFileSystemStore.getState().renameNode(oldDesigner.id, "MainWindow.ngpf");
		if (saved?.widgets && !findProjectNode(formJsonPath(main))) {
			writeProjectFile(formJsonPath(main), JSON.stringify({ widgets: saved.widgets, canvasSize: main.canvasSize }, null, 2));
		}
		setForms(forms);
	}

	for (const form of forms) {
		if (!findProjectNode(`${form.name}.ngpf`)) writeProjectFile(`${form.name}.ngpf`, "");
		if (!findProjectNode(formJsonPath(form))) {
			writeProjectFile(formJsonPath(form), JSON.stringify({ widgets: [], canvasSize: form.canvasSize }, null, 2));
		}
		if (!findProjectNode(form.pyFileName)) {
			writeProjectFile(form.pyFileName, generateFormCode({ ...currentProject, forms }, form, designOf(form)));
		}
	}

	const { activeFormId } = useProjectStore.getState();
	if (!forms.some((f) => f.id === activeFormId)) {
		setActiveForm((forms.find((f) => f.isMain) ?? forms[0]).id);
	}
}

// ── Forms ───────────────────────────────────────────────────────────────────

const RESERVED_CHARACTERS = /[\\/:*?"<>|]/;

/** Why `name` can't be used for a file or folder in `parentId`, or null if it can. */
export function nameProblem(parentId: string, name: string, ignoreId?: string): string | null {
	const { nodes } = useFileSystemStore.getState();
	if (!name || name === "." || name === "..") return "Please enter a name.";
	if (RESERVED_CHARACTERS.test(name)) return 'Names can\'t contain \\ / : * ? " < > or |.';
	const taken = (nodes[parentId]?.children ?? []).some(
		(id) => id !== ignoreId && nodes[id]?.name.toLowerCase() === name.toLowerCase(),
	);
	return taken ? `"${name}" already exists here.` : null;
}

/** Add a form with its designer tab, design file and Python module. Returns an error message or null. */
export function addFormToProject(formName: string): string | null {
	const root = getProjectRoot();
	if (!root) return "No project is open.";
	const { currentProject, addForm } = useProjectStore.getState();
	const forms = currentProject.forms ?? [];

	const problem = nameProblem(root.id, `${formName}.ngpf`);
	if (problem) return problem;
	// "project" would collide with .ngpf/project.json.
	if (formName.toLowerCase() === "project") return '"project" is reserved. Please pick another name.';

	// The display name can be anything; the class and module names must be valid
	// Python and must not shadow another form or file.
	const unique = (base: string, taken: (candidate: string) => boolean, separator: string) => {
		let candidate = base;
		for (let n = 2; taken(candidate); n++) candidate = `${base}${separator}${n}`;
		return candidate;
	};
	const className = unique(
		toPyClassName(formName, "Form"),
		(name) => forms.some((f) => f.className === name),
		"",
	);
	const moduleName = unique(
		toPyModuleName(formName),
		(name) => nameProblem(root.id, `${name}.py`) !== null,
		"_",
	);

	const form: FormDefinition = {
		id: uuidv4(),
		name: formName,
		className,
		isMain: false,
		canvasSize: { width: 400, height: 300 },
		pyFileName: `${moduleName}.py`,
	};
	deleteBackup(currentProject.id, formName); // of an earlier form with this name
	addForm(form);
	writeProjectFile(formJsonPath(form), JSON.stringify({ widgets: [], canvasSize: form.canvasSize }, null, 2));
	writeProjectFile(form.pyFileName, generateFormCode(useProjectStore.getState().currentProject, form, []));
	const designerId = writeProjectFile(`${formName}.ngpf`, "");
	syncProject(); // the main form now imports this one
	if (designerId) useFileSystemStore.getState().openFile(designerId);
	return null;
}

function deleteForm(form: FormDefinition): void {
	const { removeForm } = useProjectStore.getState();
	const { deleteNode } = useFileSystemStore.getState();
	syncProject();
	removeForm(form.id);
	for (const path of [`${form.name}.ngpf`, formJsonPath(form), form.pyFileName]) {
		const node = findProjectNode(path);
		if (node) deleteNode(node.id);
	}
	loadWidgetsFromFileSystem(); // if the deleted form was on the canvas, show the main one
	syncProject();
}

function renameForm(form: FormDefinition, newName: string): string | null {
	const root = getProjectRoot();
	const problem = root && nameProblem(root.id, `${newName}.ngpf`, findProjectNode(`${form.name}.ngpf`)?.id);
	if (problem) return problem;
	if (newName.toLowerCase() === "project") return '"project" is reserved. Please pick another name.';

	syncProject(); // save under the old name before the paths change
	const { renameNode } = useFileSystemStore.getState();
	const design = findProjectNode(formJsonPath(form));
	const designer = findProjectNode(`${form.name}.ngpf`);
	if (design) renameNode(design.id, `${newName}.json`);
	if (designer) renameNode(designer.id, `${newName}.ngpf`);
	// The class and module names stay: the user's own code may refer to them.
	updateForm(form.id, { name: newName });
	syncProject();
	return null;
}

function updateForm(formId: string, changes: Partial<FormDefinition>): void {
	const { currentProject, setForms } = useProjectStore.getState();
	setForms((currentProject.forms ?? []).map((f) => (f.id === formId ? { ...f, ...changes } : f)));
}

// ── Framework ───────────────────────────────────────────────────────────────

const designOf = (form: FormDefinition) => readDesign(form).widgets;

/** Names of the project's widgets that `framework` has no equivalent for. */
export function unsupportedWidgets(framework: Framework): string[] {
	flushCurrentForm();
	return (useProjectStore.getState().currentProject.forms ?? [])
		.flatMap(designOf)
		.filter((widget) => !isWidgetSupported(framework, widget.type))
		.map((widget) => widget.name);
}

// Merging can leave blank lines in other places than generating does.
const withoutBlankLines = (code: string) => code.replace(/^\s*\n/gm, "").trimEnd();

/**
 * Generate the project's forms anew for another framework. Hand-written code
 * talks to the old toolkit and can't be converted, so modules the user has
 * changed are first saved as a copy. Returns the names of those copies.
 */
export function switchFramework(framework: Framework): string[] {
	const { currentProject, updateFramework } = useProjectStore.getState();
	const root = getProjectRoot();
	if (!root || framework === currentProject.framework) return [];
	syncProject();

	const copies: string[] = [];
	for (const form of currentProject.forms ?? []) {
		const code = findProjectNode(form.pyFileName)?.content ?? "";
		const generated = generateFormCode(currentProject, form, designOf(form));
		if (withoutBlankLines(code) === withoutBlankLines(generated)) continue;
		const base = `${form.pyFileName.replace(/\.py$/, "")}_${currentProject.framework}`;
		let copy = `${base}.py`;
		for (let n = 2; nameProblem(root.id, copy); n++) copy = `${base}_${n}.py`;
		writeProjectFile(copy, code);
		copies.push(copy);
	}
	updateFramework(framework);
	// Emptied, so that syncing writes new modules instead of merging into the old ones.
	for (const form of currentProject.forms ?? []) writeProjectFile(form.pyFileName, "");
	syncProject();
	return copies;
}

// ── Explorer actions ────────────────────────────────────────────────────────

function isDesignData(node: FileNode): boolean {
	const root = getProjectRoot();
	return Boolean(root && (node.id === root.id || `${node.path}/`.startsWith(`${root.path}/.ngpf/`)));
}

/** What deleting a node would do, in words for a confirmation, or why it isn't possible. */
export function describeDeletion(node: FileNode): { question: string } | { problem: string } {
	if (node.id === getProjectRoot()?.id) return { problem: "The project folder can't be deleted here." };
	if (isDesignData(node)) return { problem: "The .ngpf folder holds your form designs and can't be deleted." };
	const form = formForNode(node);
	if (form?.isMain) return { problem: "The main form can't be deleted." };
	if (form) {
		return {
			question: `Delete the form "${form.name}"? This removes its design and ${form.pyFileName}, including code you wrote there.`,
		};
	}
	return {
		question:
			node.type === "folder"
				? `Delete folder "${node.name}" and all its contents?`
				: `Delete file "${node.name}"?`,
	};
}

export function deleteProjectNode(node: FileNode): void {
	const form = formForNode(node);
	if (form && !form.isMain) deleteForm(form);
	else if (!form) useFileSystemStore.getState().deleteNode(node.id);
}

/** Rename a file, folder, form or the project itself. Returns an error message or null. */
export function renameProjectNode(node: FileNode, newName: string): string | null {
	if (newName === node.name) return null;
	if (!node.parentId) {
		if (RESERVED_CHARACTERS.test(newName)) return 'Names can\'t contain \\ / : * ? " < > or |.';
		useProjectStore.getState().updateProjectName(newName);
		return null;
	}
	if (isDesignData(node)) return "The .ngpf folder holds your form designs and can't be renamed.";

	const form = formForNode(node);
	if (form && node.name.endsWith(".ngpf")) return renameForm(form, newName.replace(/\.ngpf$/i, ""));

	const problem = nameProblem(node.parentId, newName, node.id);
	if (problem) return problem;
	if (form) {
		if (form.isMain) return "main.py is the file Run starts, so it can't be renamed.";
		const moduleName = newName.replace(/\.py$/, "");
		if (!newName.endsWith(".py") || toPyIdentifier(moduleName, "") !== moduleName) {
			return "A form's module needs a valid Python name ending in .py.";
		}
		syncProject();
		useFileSystemStore.getState().renameNode(node.id, newName);
		updateForm(form.id, { pyFileName: newName });
		syncProject();
		return null;
	}
	useFileSystemStore.getState().renameNode(node.id, newName);
	return null;
}

export function duplicateProjectFile(node: FileNode): void {
	if (node.type !== "file" || !node.parentId) return;
	const dot = node.name.lastIndexOf(".");
	const base = dot > 0 ? node.name.slice(0, dot) : node.name;
	const extension = dot > 0 ? node.name.slice(dot) : "";
	let name = `${base}_copy${extension}`;
	for (let n = 2; nameProblem(node.parentId, name); n++) name = `${base}_copy_${n}${extension}`;

	const { createBinaryFile, createFile } = useFileSystemStore.getState();
	if (node.isBinary) createBinaryFile(node.parentId, name, node.binaryContent ?? "");
	else createFile(node.parentId, name, node.content);
}

// ── Running ─────────────────────────────────────────────────────────────────

/**
 * Gather all project files for multi-file execution
 * Returns array of files with relative paths and content
 * Binary files include isBinary flag and base64 data URL as content
 */
export function gatherProjectFiles(): Array<{ path: string; content: string; isBinary?: boolean }> {
	flushCurrentForm(); // include edits still waiting for the sync debounce
	const { projectRootId } = useProjectStore.getState();
	const { nodes } = useFileSystemStore.getState();

	if (!projectRootId || !nodes[projectRootId]) {
		return [];
	}

	const files: Array<{ path: string; content: string; isBinary?: boolean }> = [];
	const rootNode = nodes[projectRootId];

	function collectFiles(nodeId: string, relativePath: string = ""): void {
		const node = nodes[nodeId];
		if (!node) return;

		if (node.type === "file") {
			// Skip .ngpf files (not executable)
			if (node.name.endsWith(".ngpf")) return;

			const filePath = relativePath ? `${relativePath}/${node.name}` : node.name;

			if (node.isBinary && node.binaryContent) {
				files.push({
					path: filePath,
					content: node.binaryContent,
					isBinary: true,
				});
			} else {
				files.push({
					path: filePath,
					content: node.content || "",
				});
			}
		} else if (node.type === "folder" && node.children) {
			// Skip .ngpf folder
			if (node.name === ".ngpf") return;

			const folderPath = relativePath
				? `${relativePath}/${node.name}`
				: node.name;
			node.children.forEach((childId: string) => collectFiles(childId, folderPath));
		}
	}

	// Collect all files from root's children
	if (rootNode.children) {
		rootNode.children.forEach((childId: string) => collectFiles(childId));
	}

	return files;
}
