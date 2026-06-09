import { useFileSystemStore } from "./stores/fileSystemStore";
import { useProjectStore } from "./stores/projectStore";
import { useWidgetStore } from "./stores";
import { useResourceStore } from "./stores/resourceStore";
import { FormDefinition, ProjectTemplate } from "./types";
import { generateTkinterCode } from "./generators/tkinter";
import { generatePyQtCode } from "./generators/pyqt";
import { generateCustomTkinterCode } from "./generators/customtkinter";
import { generateTogaCode } from "./generators/toga";
import { generateWxPythonCode } from "./generators/wxpython";
import { generateKivyCode } from "./generators/kivy";
import { v4 as uuidv4 } from "uuid";
import { toPyClassName, toPyIdentifier } from "./pythonNames";

/**
 * Initialize file system structure for a new project
 * Creates the folder structure with .ngpf folder, MainWindow.ngpf, and main.py
 */
export function initializeProjectFileSystem(): string {
	const { createFolder, createFile, openFile } = useFileSystemStore.getState();
	const { currentProject, setProjectRootId, setForms, setActiveForm } = useProjectStore.getState();
	const { widgets } = useWidgetStore.getState();

	// Switch the persistence layer to use this project's own IndexedDB so its
	// files are stored independently of every other project.
	const { setCurrentProjectId } = require("./fileSystemPersistence");
	setCurrentProjectId(currentProject.id);

	// Create root project folder
	const rootId = createFolder(null, currentProject.name || "Untitled Project");

	// Create .ngpf folder for project metadata
	const ngpfFolderId = createFolder(rootId, ".ngpf");

	// Create initial main form definition
	const mainForm: FormDefinition = {
		id: uuidv4(),
		name: "MainWindow",
		className: "MainWindow",
		isMain: true,
		canvasSize: currentProject.canvasSize,
		pyFileName: "main.py",
	};

	// Save project metadata with form registry to project.json
	const projectData = {
		name: currentProject.name,
		framework: currentProject.framework,
		icon: currentProject.icon,
		forms: [
			{
				id: mainForm.id,
				name: mainForm.name,
				className: mainForm.className,
				isMain: mainForm.isMain,
				canvasSize: mainForm.canvasSize,
				pyFileName: mainForm.pyFileName,
			},
		],
	};

	createFile(
		ngpfFolderId,
		"project.json",
		JSON.stringify(projectData, null, 2),
	);

	// Save form-specific widget data
	createFile(
		ngpfFolderId,
		"MainWindow.json",
		JSON.stringify(
			{ widgets: widgets, canvasSize: mainForm.canvasSize },
			null,
			2,
		),
	);

	// Create MainWindow.ngpf file to open the visual designer canvas
	const designerFileId = createFile(
		rootId,
		"MainWindow.ngpf",
		"", // Empty content - this file just triggers Canvas rendering
	);

	// Generate and save main.py
	const generatedCode = generateCode(currentProject.framework, widgets, {
		className: "MainWindow",
		windowTitle: currentProject.name,
		windowSize: currentProject.canvasSize,
		includeComments: true,
		icon: currentProject.icon,
		isMainForm: true,
	});

	const mainPyId = createFile(rootId, "main.py", generatedCode);

	// Link project to file system
	setProjectRootId(rootId);

	// Set up forms in project store
	setForms([mainForm]);
	setActiveForm(mainForm.id);

	// Open main.py first, then MainWindow.ngpf so it becomes the active tab
	openFile(mainPyId);
	openFile(designerFileId);

	return rootId;
}

/**
 * Restore file system structure when reopening an existing project.
 *
 * Unlike initializeProjectFileSystem() — which always creates a single fresh
 * "MainWindow" form with a new UUID — this function rebuilds the in-memory
 * file system for ALL forms that were saved in the project snapshot.
 * ngpfData (per-form widget JSON captured at save time) is injected directly
 * into each form's .ngpf/<FormName>.json file so Canvas loads widgets correctly.
 *
 * Falls back to initializeProjectFileSystem() if the project has no forms
 * (legacy projects from before multi-form support).
 */
/**
 * Load a multi-form project template into the current project.
 *
 * Sets up the project's forms list, then delegates to restoreProjectFileSystem
 * to create all the file system entries (per-form .json, .py, .ngpf).
 *
 * Each form in the template gets fresh UUIDs so multiple instances can coexist.
 * Returns the new root folder ID, or null if the template has no forms.
 */
export function loadMultiFormTemplate(template: ProjectTemplate): string | null {
	if (!template.forms || template.forms.length === 0) return null;

	const { setForms, setActiveForm, updateFramework } = useProjectStore.getState();

	// Apply framework first so generated code uses the right framework
	updateFramework(template.framework);

	// Generate fresh IDs for forms and widgets so the template can be loaded
	// multiple times without ID collisions.
	const freshForms: FormDefinition[] = [];
	const ngpfData: Record<string, string> = {};

	for (const fw of template.forms) {
		const newForm: FormDefinition = {
			...fw.form,
			id: uuidv4(),
		};
		freshForms.push(newForm);

		const freshWidgets = fw.widgets.map((w) => ({
			...w,
			id: uuidv4(),
		}));
		ngpfData[newForm.name] = JSON.stringify(
			{ widgets: freshWidgets, canvasSize: newForm.canvasSize },
			null,
			2,
		);
	}

	// Register forms in the project store BEFORE restoring file system,
	// because restoreProjectFileSystem reads currentProject.forms.
	setForms(freshForms);
	const mainForm = freshForms.find((f) => f.isMain) || freshForms[0];
	setActiveForm(mainForm.id);

	return restoreProjectFileSystem(ngpfData);
}

export function restoreProjectFileSystem(
	ngpfData: Record<string, string>,
): string {
	const { createFolder, createFile, openFile } = useFileSystemStore.getState();
	const { currentProject, setProjectRootId } = useProjectStore.getState();

	// Switch the persistence layer to this project's own IndexedDB.
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const { setCurrentProjectId } = require("./fileSystemPersistence");
	setCurrentProjectId(currentProject.id);

	const forms = currentProject.forms || [];

	// Legacy project with no forms — fall back to fresh initialization.
	if (forms.length === 0) {
		return initializeProjectFileSystem();
	}

	// Create root project folder
	const rootId = createFolder(null, currentProject.name || "Untitled Project");

	// Create .ngpf metadata folder
	const ngpfFolderId = createFolder(rootId, ".ngpf");

	// Write project.json with the full, preserved forms registry
	const projectData = {
		name: currentProject.name,
		framework: currentProject.framework,
		icon: currentProject.icon,
		forms: forms.map((f) => ({
			id: f.id,
			name: f.name,
			className: f.className,
			isMain: f.isMain,
			canvasSize: f.canvasSize,
			pyFileName: f.pyFileName,
		})),
	};
	createFile(ngpfFolderId, "project.json", JSON.stringify(projectData, null, 2));

	let mainDesignerFileId: string | null = null;
	let mainPyFileId: string | null = null;

	for (const form of forms) {
		// Form-specific widget JSON — use saved ngpfData when available
		const savedFormData = ngpfData[form.name];
		const formJsonContent = savedFormData
			?? JSON.stringify({ widgets: [], canvasSize: form.canvasSize }, null, 2);
		createFile(ngpfFolderId, `${form.name}.json`, formJsonContent);

		// Parse widgets for code generation (generates .py with correct content)
		let formWidgets: any[] = [];
		if (savedFormData) {
			try {
				const parsed = JSON.parse(savedFormData);
				formWidgets = parsed.widgets || [];
			} catch { /* use empty widgets */ }
		}

		const generatedCode = generateCode(currentProject.framework, formWidgets, {
			className: form.className,
			windowTitle: form.name,
			windowSize: form.canvasSize,
			includeComments: true,
			icon: form.isMain ? currentProject.icon : undefined,
			isMainForm: form.isMain,
		});
		const pyFileId = createFile(rootId, form.pyFileName, generatedCode);

		// .ngpf trigger file (opens the visual designer tab for this form)
		const ngpfFileId = createFile(rootId, `${form.name}.ngpf`, "");

		if (form.isMain) {
			mainDesignerFileId = ngpfFileId;
			mainPyFileId = pyFileId;
		}
	}

	// Link project to file system store
	setProjectRootId(rootId);

	// Open tabs: main .py first, then main designer so the canvas is active
	if (mainPyFileId) openFile(mainPyFileId);
	if (mainDesignerFileId) openFile(mainDesignerFileId);

	return rootId;
}

/**
 * Check if project has a file system structure
 */
export function hasProjectFileSystem(): boolean {
	const { projectRootId } = useProjectStore.getState();
	const { nodes } = useFileSystemStore.getState();

	return Boolean(projectRootId && nodes[projectRootId]);
}

/**
 * Ensure form files exist in the project
 * Handles migration from old Designer.ngpf format to multi-form format
 */
export function ensureFormFiles(): string | null {
	const { projectRootId, currentProject } = useProjectStore.getState();
	const { nodes, createFile, findNodeByPath, openFile, renameNode } =
		useFileSystemStore.getState();

	if (!projectRootId || !nodes[projectRootId]) return null;

	const rootNode = nodes[projectRootId];
	const forms = currentProject.forms || [];

	// Check if migration from old format is needed
	if (forms.length === 0) {
		migrateToMultiForm();
		return null;
	}

	// Ensure all form files exist
	for (const form of forms) {
		const ngpfPath = `${rootNode.path}/${form.name}.ngpf`;
		const ngpfNode = findNodeByPath(ngpfPath);

		if (!ngpfNode) {
			const ngpfFileId = createFile(projectRootId, `${form.name}.ngpf`, "");
			if (form.isMain) {
				openFile(ngpfFileId);
			}
		}

		// Ensure form JSON exists
		const ngpfFolderPath = `${rootNode.path}/.ngpf`;
		const ngpfFolder = findNodeByPath(ngpfFolderPath);
		if (ngpfFolder) {
			const formJsonPath = `${rootNode.path}/.ngpf/${form.name}.json`;
			const formJsonNode = findNodeByPath(formJsonPath);
			if (!formJsonNode) {
				createFile(
					ngpfFolder.id,
					`${form.name}.json`,
					JSON.stringify({ widgets: [], canvasSize: form.canvasSize }, null, 2),
				);
			}
		}
	}

	// Ensure active form is set
	if (!useProjectStore.getState().activeFormId) {
		const mainForm = forms.find((f) => f.isMain);
		if (mainForm) {
			useProjectStore.getState().setActiveForm(mainForm.id);
		}
	}

	return null;
}

// Keep old name as alias for backwards compatibility with any call sites
export const ensureDesignerFile = ensureFormFiles;

/**
 * Migrate from old single-form format (Designer.ngpf + project.json with widgets)
 * to new multi-form format (MainWindow.ngpf + per-form JSON files)
 */
export function migrateToMultiForm(): void {
	const { projectRootId, currentProject, setForms, setActiveForm } = useProjectStore.getState();
	const { nodes, createFile, findNodeByPath, updateFileContent, renameNode, openFile } =
		useFileSystemStore.getState();

	if (!projectRootId || !nodes[projectRootId]) return;

	const rootNode = nodes[projectRootId];

	// Read old project.json to get widgets
	const projectJsonPath = `${rootNode.path}/.ngpf/project.json`;
	const projectJsonNode = findNodeByPath(projectJsonPath);

	let oldWidgets: any[] = [];
	let oldCanvasSize = currentProject.canvasSize || { width: 800, height: 600 };
	let oldIcon = currentProject.icon;

	if (projectJsonNode?.content) {
		try {
			const oldData = JSON.parse(projectJsonNode.content);
			// If it already has forms array, it's already migrated
			if (oldData.forms && Array.isArray(oldData.forms) && oldData.forms.length > 0) {
				// Already multi-form format, just set up the store
				setForms(oldData.forms);
				const mainForm = oldData.forms.find((f: FormDefinition) => f.isMain) || oldData.forms[0];
				setActiveForm(mainForm.id);
				return;
			}
			oldWidgets = oldData.widgets || [];
			if (oldData.canvasSize) oldCanvasSize = oldData.canvasSize;
			if (oldData.icon !== undefined) oldIcon = oldData.icon;
		} catch { /* empty */ }
	}

	// Create main form definition
	const mainForm: FormDefinition = {
		id: uuidv4(),
		name: "MainWindow",
		className: "MainWindow",
		isMain: true,
		canvasSize: oldCanvasSize,
		pyFileName: "main.py",
	};

	// Check for old Designer.ngpf and rename to MainWindow.ngpf
	const oldDesignerPath = `${rootNode.path}/Designer.ngpf`;
	const oldDesignerNode = findNodeByPath(oldDesignerPath);

	if (oldDesignerNode) {
		renameNode(oldDesignerNode.id, "MainWindow.ngpf");
	} else {
		// Check if MainWindow.ngpf already exists
		const newDesignerPath = `${rootNode.path}/MainWindow.ngpf`;
		const newDesignerNode = findNodeByPath(newDesignerPath);
		if (!newDesignerNode) {
			const fileId = createFile(projectRootId, "MainWindow.ngpf", "");
			openFile(fileId);
		}
	}

	// Create form-specific JSON
	const ngpfFolderPath = `${rootNode.path}/.ngpf`;
	const ngpfFolder = findNodeByPath(ngpfFolderPath);
	if (ngpfFolder) {
		const formJsonPath = `${rootNode.path}/.ngpf/MainWindow.json`;
		const formJsonNode = findNodeByPath(formJsonPath);
		if (!formJsonNode) {
			createFile(
				ngpfFolder.id,
				"MainWindow.json",
				JSON.stringify({ widgets: oldWidgets, canvasSize: oldCanvasSize }, null, 2),
			);
		}
	}

	// Update project.json with forms registry (remove widgets)
	if (projectJsonNode) {
		const newProjectData = {
			name: currentProject.name,
			framework: currentProject.framework,
			icon: oldIcon,
			forms: [
				{
					id: mainForm.id,
					name: mainForm.name,
					className: mainForm.className,
					isMain: mainForm.isMain,
					canvasSize: mainForm.canvasSize,
					pyFileName: mainForm.pyFileName,
				},
			],
		};
		updateFileContent(projectJsonNode.id, JSON.stringify(newProjectData, null, 2));
	}

	// Update project store
	setForms([mainForm]);
	setActiveForm(mainForm.id);

	// Regenerate main.py with new class name
	const { widgets } = useWidgetStore.getState();
	const mainPyPath = `${rootNode.path}/main.py`;
	const mainPyNode = findNodeByPath(mainPyPath);
	if (mainPyNode) {
		const generatedCode = generateCode(currentProject.framework, widgets.length > 0 ? widgets : oldWidgets, {
			className: "MainWindow",
			windowTitle: currentProject.name,
			windowSize: oldCanvasSize,
			includeComments: true,
			icon: oldIcon,
			isMainForm: true,
		});
		updateFileContent(mainPyNode.id, generatedCode);
	}
}

/**
 * Add a new form to the project
 * Creates .ngpf trigger file, form JSON, and .py file
 */
export function addFormToProject(formName: string): string | null {
	const { projectRootId, currentProject, addForm, setActiveForm } = useProjectStore.getState();
	const { nodes, createFile, findNodeByPath, openFile } = useFileSystemStore.getState();

	if (!projectRootId || !nodes[projectRootId]) return null;

	// Check for duplicate form name
	const existingForms = currentProject.forms || [];
	if (existingForms.some((f) => f.name === formName)) {
		console.warn(`Form "${formName}" already exists in the project.`);
		return null;
	}

	const rootNode = nodes[projectRootId];

	// Derive a VALID, UNIQUE Python class name + module file name from the
	// (possibly messy) display name, so the generated `class`, filename, and
	// cross-form imports all agree and compile.
	const existingClasses = new Set(existingForms.map((f) => f.className));
	const existingFiles = new Set(existingForms.map((f) => f.pyFileName));
	let className = toPyClassName(formName, "Form");
	for (let n = 2; existingClasses.has(className); n++) className = `${toPyClassName(formName, "Form")}${n}`;
	let pyBase = toPyIdentifier(formName, "form");
	let pyFileName = `${pyBase}.py`;
	for (let n = 2; existingFiles.has(pyFileName); n++) pyFileName = `${pyBase}_${n}.py`;

	// Create FormDefinition
	const form: FormDefinition = {
		id: uuidv4(),
		name: formName,
		className,
		isMain: false,
		canvasSize: { width: 400, height: 300 },
		pyFileName,
	};

	// Add to project store
	addForm(form);

	// Create .ngpf trigger file
	const ngpfFileId = createFile(projectRootId, `${formName}.ngpf`, "");

	// Create form JSON in .ngpf folder
	const ngpfFolderPath = `${rootNode.path}/.ngpf`;
	const ngpfFolder = findNodeByPath(ngpfFolderPath);
	if (ngpfFolder) {
		createFile(
			ngpfFolder.id,
			`${formName}.json`,
			JSON.stringify({ widgets: [], canvasSize: form.canvasSize }, null, 2),
		);
	}

	// Generate empty .py file
	const code = generateCode(currentProject.framework, [], {
		className,
		windowTitle: formName,
		windowSize: form.canvasSize,
		includeComments: true,
		isMainForm: false,
	});
	createFile(projectRootId, pyFileName, code);

	// Update project.json
	updateProjectJson();

	// Open the new form tab
	openFile(ngpfFileId);

	return ngpfFileId;
}

/**
 * Delete a form from the project
 * Removes .ngpf trigger file, form JSON, and .py file
 */
export function deleteFormFromProject(formId: string): boolean {
	const { currentProject, removeForm } = useProjectStore.getState();
	const { nodes, findNodeByPath, deleteNode, closeFile } = useFileSystemStore.getState();
	const { projectRootId } = useProjectStore.getState();

	if (!projectRootId || !nodes[projectRootId]) return false;

	const rootNode = nodes[projectRootId];
	const forms = currentProject.forms || [];
	const form = forms.find((f) => f.id === formId);

	if (!form || form.isMain) return false; // Cannot delete main form

	// Close the tab if open
	const ngpfPath = `${rootNode.path}/${form.name}.ngpf`;
	const ngpfNode = findNodeByPath(ngpfPath);
	if (ngpfNode) {
		closeFile(ngpfNode.id);
		deleteNode(ngpfNode.id);
	}

	// Delete form JSON
	const formJsonPath = `${rootNode.path}/.ngpf/${form.name}.json`;
	const formJsonNode = findNodeByPath(formJsonPath);
	if (formJsonNode) {
		deleteNode(formJsonNode.id);
	}

	// Delete .py file
	const pyPath = `${rootNode.path}/${form.pyFileName}`;
	const pyNode = findNodeByPath(pyPath);
	if (pyNode) {
		closeFile(pyNode.id);
		deleteNode(pyNode.id);
	}

	// Remove from project store
	removeForm(formId);

	// Update project.json
	updateProjectJson();

	return true;
}

/**
 * Update main.py with newly generated code
 */
export function updateMainPy(code: string): void {
	const { projectRootId } = useProjectStore.getState();
	const { nodes, findNodeByPath, updateFileContent } =
		useFileSystemStore.getState();

	if (!projectRootId) return;

	const rootNode = nodes[projectRootId];
	if (!rootNode) return;

	const mainPyPath = `${rootNode.path}/main.py`;
	const mainPyNode = findNodeByPath(mainPyPath);

	if (mainPyNode) {
		updateFileContent(mainPyNode.id, code);
	}
}

/**
 * Update project.json with current form registry and metadata
 */
export function updateProjectJson(): void {
	const { projectRootId, currentProject } = useProjectStore.getState();
	const { nodes, findNodeByPath, updateFileContent } =
		useFileSystemStore.getState();
	const { resources } = useResourceStore.getState();

	if (!projectRootId) return;

	const rootNode = nodes[projectRootId];
	if (!rootNode) return;

	const projectJsonPath = `${rootNode.path}/.ngpf/project.json`;
	const projectJsonNode = findNodeByPath(projectJsonPath);

	if (projectJsonNode) {
		const forms = currentProject.forms || [];

		const projectData: Record<string, unknown> = {
			name: currentProject.name,
			framework: currentProject.framework,
			icon: currentProject.icon,
			forms: forms.map((f) => ({
				id: f.id,
				name: f.name,
				className: f.className,
				isMain: f.isMain,
				canvasSize: f.canvasSize,
				pyFileName: f.pyFileName,
			})),
			resources: resources.map((r) => ({
				id: r.id,
				name: r.name,
				type: r.type,
				path: r.path,
				mimeType: r.mimeType,
				size: r.size,
			})),
		};

		updateFileContent(projectJsonNode.id, JSON.stringify(projectData, null, 2));
	}
}

/**
 * Generate code based on framework
 */
function generateCode(
	framework: string,
	widgets: any[],
	options: any,
): string {
	// Auto-inject siblingForms so the MAIN form can import secondary forms.
	// Secondary forms do NOT import other forms — they are called by main.
	// This is one-way to prevent circular imports.
	if (!options.siblingForms && options.isMainForm !== false) {
		const { currentProject } = useProjectStore.getState();
		const forms = currentProject.forms || [];
		if (forms.length > 1) {
			options.siblingForms = forms
				.filter((f: any) => f.className !== options.className)
				.map((f: any) => ({ className: f.className, pyFileName: f.pyFileName }));
		}
	}
	switch (framework) {
		case "tkinter":
			return generateTkinterCode(widgets, options);
		case "pyqt":
			return generatePyQtCode(widgets, options);
		case "customtkinter":
			return generateCustomTkinterCode(widgets, options);
		case "toga":
			return generateTogaCode(widgets, options);
		case "wxpython":
			return generateWxPythonCode(widgets, options);
		case "kivy":
			return generateKivyCode(widgets, options);
		default:
			return "# Select a framework to generate code";
	}
}

/**
 * Gather all project files for multi-file execution
 * Returns array of files with relative paths and content
 * Binary files include isBinary flag and base64 data URL as content
 */
export function gatherProjectFiles(): Array<{ path: string; content: string; isBinary?: boolean }> {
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
