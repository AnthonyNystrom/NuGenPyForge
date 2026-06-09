import { useWidgetStore } from "./stores/widgetStore";
import { useProjectStore } from "./stores/projectStore";
import { useFileSystemStore } from "./stores/fileSystemStore";
import { generateTkinterCode } from "./generators/tkinter";
import { generatePyQtCode } from "./generators/pyqt";
import { generateCustomTkinterCode } from "./generators/customtkinter";
import { generateTogaCode } from "./generators/toga";
import { generateWxPythonCode } from "./generators/wxpython";
import { generateKivyCode } from "./generators/kivy";
import { mergeGeneratedWithUserCode } from "./codeMerge";

/**
 * Widget Synchronization Service
 * Automatically syncs widget changes to file system (per-form .py and .json files)
 */

let syncTimeout: NodeJS.Timeout | null = null;

// Tracks the last content written by the generator per file path.
// If the current file content matches this, the user hasn't manually edited
// it, so auto-sync may safely overwrite it with new generated code.
export const lastGeneratedContent: Record<string, string> = {};
// ──────────────────────────────────────────────────────────────────────────────
// localStorage widget backup — a synchronous fallback when IndexedDB is slow or
// the per-project DB hasn't been populated yet.
// ──────────────────────────────────────────────────────────────────────────────

function getWidgetBackupKey(projectId: string, formName: string): string {
	return `nugenpyforge-widgets-${projectId}-${formName}`;
}

function saveWidgetBackup(
	projectId: string,
	formName: string,
	widgets: any[],
	canvasSize: { width: number; height: number },
): void {
	if (typeof window === "undefined") return;
	const key = getWidgetBackupKey(projectId, formName);
	try {
		const payload = JSON.stringify({ widgets, canvasSize });
		// localStorage caps ~5MB total; a form with embedded base64 images can
		// blow that. Skip the (optional) backup for large payloads — IndexedDB
		// remains the source of truth — and clear any stale backup so we don't
		// hoard quota that would evict other projects' data.
		if (payload.length > 1_500_000) {
			try { localStorage.removeItem(key); } catch { /* ignore */ }
			return;
		}
		localStorage.setItem(key, payload);
	} catch {
		// localStorage unavailable or quota exceeded — non-critical (IndexedDB wins)
	}
}

function loadWidgetBackup(
	projectId: string,
	formName: string,
): { widgets: any[]; canvasSize?: { width: number; height: number } } | null {
	if (typeof window === "undefined") return null;
	try {
		const raw = localStorage.getItem(getWidgetBackupKey(projectId, formName));
		if (!raw) return null;
		const data = JSON.parse(raw);
		if (Array.isArray(data.widgets)) return data;
	} catch {
		// Corrupt or unavailable — ignore
	}
	return null;
}

/**
 * Sync widgets to file system
 * Updates both the active form's .py file and .ngpf/<FormName>.json
 */
export function syncWidgetsToFileSystem(): void {
	// Debounce to avoid excessive writes during rapid changes
	if (syncTimeout) {
		clearTimeout(syncTimeout);
	}

	syncTimeout = setTimeout(() => {
		const { widgets } = useWidgetStore.getState();
		const { projectRootId, currentProject, activeFormId } = useProjectStore.getState();
		const { nodes, findNodeByPath, updateFileContent } =
			useFileSystemStore.getState();

		// Only sync if project file system exists
		if (!projectRootId || !nodes[projectRootId]) {
			return;
		}

		const rootNode = nodes[projectRootId];
		const forms = currentProject.forms || [];
		const activeForm = forms.find((f) => f.id === activeFormId);

		if (activeForm) {
			// Multi-form mode: write to per-form files
			// Write form-specific widget JSON
			const formJsonPath = `${rootNode.path}/.ngpf/${activeForm.name}.json`;
			const formJsonNode = findNodeByPath(formJsonPath);

			if (formJsonNode) {
				updateFileContent(
					formJsonNode.id,
					JSON.stringify(
						{ widgets, canvasSize: activeForm.canvasSize },
						null,
						2,
					),
				);
			}

			// Mirror to localStorage so loadWidgetsFromFileSystem has a fast fallback
			// when the IndexedDB async load hasn't completed on project open.
			if (currentProject?.id) {
				saveWidgetBackup(currentProject.id, activeForm.name, widgets, activeForm.canvasSize);
			}

			// Generate and write form-specific .py file
			const pyPath = `${rootNode.path}/${activeForm.pyFileName}`;
			const pyNode = findNodeByPath(pyPath);

			if (pyNode) {
				const generatedCode = generateCode(
					currentProject.framework,
					widgets,
					{
						className: activeForm.className,
						windowTitle: activeForm.name,
						windowSize: activeForm.canvasSize,
						includeComments: true,
						icon: activeForm.isMain ? currentProject.icon : undefined,
						isMainForm: activeForm.isMain,
					},
				);
				// Merge: preserve user code (event handlers) while updating widget setup
				const mergedCode = mergeGeneratedWithUserCode(pyNode.content, generatedCode);
				if (pyNode.content !== mergedCode) {
					lastGeneratedContent[pyPath] = mergedCode;
					updateFileContent(pyNode.id, mergedCode);
				}
			}

			// Update project.json with form registry (no widgets)
			const projectJsonPath = `${rootNode.path}/.ngpf/project.json`;
			const projectJsonNode = findNodeByPath(projectJsonPath);

			if (projectJsonNode) {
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
				updateFileContent(
					projectJsonNode.id,
					JSON.stringify(projectData, null, 2),
				);
			}
		} else {
			// Legacy single-form mode fallback
			const mainPyPath = `${rootNode.path}/main.py`;
			const mainPyNode = findNodeByPath(mainPyPath);

			if (mainPyNode) {
				const generatedCode = generateCode(
					currentProject.framework,
					widgets,
					{
						className: "App",
						windowTitle: currentProject.name,
						windowSize: currentProject.canvasSize,
						includeComments: true,
						icon: currentProject.icon,
					},
				);
				// Merge: preserve user code (event handlers) while updating widget setup
				const merged = mergeGeneratedWithUserCode(mainPyNode.content, generatedCode);
				if (mainPyNode.content !== merged) {
					lastGeneratedContent[mainPyPath] = merged;
					updateFileContent(mainPyNode.id, merged);
				}
			}

			const projectJsonPath = `${rootNode.path}/.ngpf/project.json`;
			const projectJsonNode = findNodeByPath(projectJsonPath);

			if (projectJsonNode) {
				const projectData = {
					widgets: widgets,
					canvasSize: currentProject.canvasSize,
					framework: currentProject.framework,
					icon: currentProject.icon,
				};
				updateFileContent(
					projectJsonNode.id,
					JSON.stringify(projectData, null, 2),
				);
			}
		}
	}, 300); // 300ms debounce
}

/**
 * Immediately flush current form's widgets to file system (no debounce)
 * Called before switching forms to prevent data loss
 */
export function flushCurrentForm(): void {
	if (syncTimeout) {
		clearTimeout(syncTimeout);
		syncTimeout = null;
	}

	const { widgets } = useWidgetStore.getState();
	const { projectRootId, currentProject, activeFormId } = useProjectStore.getState();
	const { nodes, findNodeByPath, updateFileContent } =
		useFileSystemStore.getState();

	if (!projectRootId || !nodes[projectRootId]) return;

	const rootNode = nodes[projectRootId];
	const forms = currentProject.forms || [];
	const activeForm = forms.find((f) => f.id === activeFormId);

	if (!activeForm) return;

	// Write form-specific widget JSON immediately
	const formJsonPath = `${rootNode.path}/.ngpf/${activeForm.name}.json`;
	const formJsonNode = findNodeByPath(formJsonPath);

	if (formJsonNode) {
		updateFileContent(
			formJsonNode.id,
			JSON.stringify(
				{ widgets, canvasSize: activeForm.canvasSize },
				null,
				2,
			),
		);
	}

	// Mirror to localStorage backup (immediate flush — no debounce delay)
	if (currentProject?.id) {
		saveWidgetBackup(currentProject.id, activeForm.name, widgets, activeForm.canvasSize);
	}

	// Generate and write form-specific .py file
	const pyPath = `${rootNode.path}/${activeForm.pyFileName}`;
	const pyNode = findNodeByPath(pyPath);

	if (pyNode) {
		const generatedCode = generateCode(
			currentProject.framework,
			widgets,
			{
				className: activeForm.className,
				windowTitle: activeForm.name,
				windowSize: activeForm.canvasSize,
				includeComments: true,
				icon: activeForm.isMain ? currentProject.icon : undefined,
				isMainForm: activeForm.isMain,
			},
		);
		// Merge: preserve user code (event handlers) while updating widget setup
		const mergedFlush = mergeGeneratedWithUserCode(pyNode.content, generatedCode);
		if (pyNode.content !== mergedFlush) {
			lastGeneratedContent[pyPath] = mergedFlush;
			updateFileContent(pyNode.id, mergedFlush);
		}
	}
}

/**
 * Load widgets from form JSON into widget store
 * Called when opening/switching to a Designer tab
 */
export function loadWidgetsFromFileSystem(formName?: string): void {
	const { projectRootId, currentProject, activeFormId } = useProjectStore.getState();
	const { nodes, findNodeByPath } = useFileSystemStore.getState();
	const { setWidgets } = useWidgetStore.getState();

	if (!projectRootId || !nodes[projectRootId]) {
		// File system nodes not ready (IndexedDB async load still in progress).
		// Try the localStorage backup so the canvas isn't blank on project open.
		const forms = currentProject.forms || [];
		const fallbackForm = formName
			? forms.find((f) => f.name === formName)
			: forms.find((f) => f.id === activeFormId);
		if (fallbackForm && currentProject.id) {
			const backup = loadWidgetBackup(currentProject.id, fallbackForm.name);
			if (backup && backup.widgets.length > 0) {
				setWidgets(backup.widgets);
				if (backup.canvasSize) {
					useProjectStore.getState().updateFormCanvasSize(
						fallbackForm.id,
						backup.canvasSize.width,
						backup.canvasSize.height,
					);
				}
			}
		}
		return;
	}

	const rootNode = nodes[projectRootId];
	const forms = currentProject.forms || [];

	// Determine which form to load
	const activeForm = formName
		? forms.find((f) => f.name === formName)
		: forms.find((f) => f.id === activeFormId);

	if (activeForm) {
		// Multi-form mode: load from per-form JSON
		const formJsonPath = `${rootNode.path}/.ngpf/${activeForm.name}.json`;
		const formJsonNode = findNodeByPath(formJsonPath);

		if (formJsonNode && formJsonNode.content) {
			try {
				const formData = JSON.parse(formJsonNode.content);
				if (formData.widgets && Array.isArray(formData.widgets) && formData.widgets.length > 0) {
					// JSON has widget data — use it directly
					setWidgets(formData.widgets);
				} else {
					// JSON exists but widgets array is empty — check localStorage backup
					// (restoreProjectFileSystem writes empty JSON for forms with no ngpfData)
					const backup = currentProject.id
						? loadWidgetBackup(currentProject.id, activeForm.name)
						: null;
					if (backup && backup.widgets.length > 0) {
						setWidgets(backup.widgets);
					} else {
						setWidgets([]);
					}
				}
				if (formData.canvasSize) {
					useProjectStore.getState().updateFormCanvasSize(
						activeForm.id,
						formData.canvasSize.width,
						formData.canvasSize.height,
					);
				}
			} catch (error) {
				console.error(`Failed to load widgets from ${activeForm.name}.json:`, error);
				setWidgets([]);
			}
		} else {
			// Form JSON file is missing or has no content — try localStorage backup
			const backup = currentProject.id
				? loadWidgetBackup(currentProject.id, activeForm.name)
				: null;
			if (backup && backup.widgets.length > 0) {
				setWidgets(backup.widgets);
				if (backup.canvasSize) {
					useProjectStore.getState().updateFormCanvasSize(
						activeForm.id,
						backup.canvasSize.width,
						backup.canvasSize.height,
					);
				}
			} else {
				setWidgets([]);
			}
		}
	} else {
		// Legacy single-form mode: load from project.json
		const projectJsonPath = `${rootNode.path}/.ngpf/project.json`;
		const projectJsonNode = findNodeByPath(projectJsonPath);

		if (projectJsonNode && projectJsonNode.content) {
			try {
				const projectData = JSON.parse(projectJsonNode.content);

				if (projectData.widgets && Array.isArray(projectData.widgets)) {
					setWidgets(projectData.widgets);

					if (projectData.canvasSize) {
						useProjectStore.getState().updateCanvasSize(
							projectData.canvasSize.width,
							projectData.canvasSize.height,
						);
					}

					if (projectData.framework) {
						useProjectStore.getState().updateFramework(projectData.framework);
					}

					if (projectData.icon !== undefined) {
						useProjectStore.getState().updateProjectIcon(projectData.icon);
					}
				}
			} catch (error) {
				console.error("Failed to load widgets from project.json:", error);
			}
		}
	}
}

/**
 * Initialize project if widgets exist but file system doesn't
 * Called on app mount
 */
export function ensureProjectFileSystem(): void {
	const { widgets } = useWidgetStore.getState();
	const { projectRootId } = useProjectStore.getState();
	const { nodes } = useFileSystemStore.getState();

	// If we have widgets but no file system, initialize it
	const hasWidgets = widgets.length > 0;
	const hasFileSystem = projectRootId && nodes[projectRootId];

	if (hasWidgets && !hasFileSystem) {
		// Auto-initialize project structure
		const { initializeProjectFileSystem } = require("./projectInitializer");
		initializeProjectFileSystem();
	} else if (hasFileSystem) {
		// Ensure form files exist (handles migration from old format)
		const { ensureFormFiles } = require("./projectInitializer");
		ensureFormFiles();
	}
}

/**
 * Sync framework changes to file system
 * Updates all form .py files when framework is changed
 */
export function syncFrameworkToFileSystem(): void {
	const { currentProject, projectRootId } = useProjectStore.getState();
	const { widgets } = useWidgetStore.getState();
	const { nodes, findNodeByPath, updateFileContent } =
		useFileSystemStore.getState();
	const { updateGeneratedCode } =
		require("./stores/codeEditorStore").useCodeEditorStore.getState();

	// Check if file system has any nodes at all
	if (Object.keys(nodes).length === 0) {
		console.warn("[syncFramework] File system is empty, skipping");
		return;
	}

	const forms = currentProject.forms || [];

	if (forms.length > 0 && projectRootId && nodes[projectRootId]) {
		const rootNode = nodes[projectRootId];

		// Multi-form mode: regenerate ALL form .py files
		for (const form of forms) {
			// Load widgets from this form's JSON
			const formJsonPath = `${rootNode.path}/.ngpf/${form.name}.json`;
			const formJsonNode = findNodeByPath(formJsonPath);
			let formWidgets = form.id === currentProject.forms?.find(f => f.id === useProjectStore.getState().activeFormId)?.id
				? widgets  // Use current in-memory widgets for active form
				: [];

			if (formJsonNode?.content && formWidgets.length === 0) {
				try {
					const formData = JSON.parse(formJsonNode.content);
					formWidgets = formData.widgets || [];
				} catch { /* empty */ }
			}

			const pyPath = `${rootNode.path}/${form.pyFileName}`;
			const pyNode = findNodeByPath(pyPath);

			if (pyNode) {
				const generatedCode = generateCode(currentProject.framework, formWidgets, {
					className: form.className,
					windowTitle: form.name,
					windowSize: form.canvasSize,
					includeComments: true,
					icon: form.isMain ? currentProject.icon : undefined,
					isMainForm: form.isMain,
				});
				// Merge: preserve user code (event handlers) while updating widget setup
				const mergedCode = mergeGeneratedWithUserCode(pyNode.content, generatedCode);
				lastGeneratedContent[pyPath] = mergedCode;
				updateFileContent(pyNode.id, mergedCode);

				// Update code editor store for the active form
				if (form.id === useProjectStore.getState().activeFormId) {
					updateGeneratedCode(mergedCode);
				}
			}
		}

		// Update project.json with framework
		const projectJsonPath = `${rootNode.path}/.ngpf/project.json`;
		const projectJsonNode = findNodeByPath(projectJsonPath);

		if (projectJsonNode && projectJsonNode.content) {
			try {
				const projectData = JSON.parse(projectJsonNode.content);
				projectData.framework = currentProject.framework;
				updateFileContent(projectJsonNode.id, JSON.stringify(projectData, null, 2));
			} catch (error) {
				console.error("[syncFramework] Failed to update project.json:", error);
			}
		}
	} else {
		// Legacy single-form fallback
		let mainPyNode = null;

		if (projectRootId && nodes[projectRootId]) {
			const rootNode = nodes[projectRootId];
			const mainPyPath = `${rootNode.path}/main.py`;
			mainPyNode = findNodeByPath(mainPyPath);
		}

		if (!mainPyNode) {
			const allFiles = Object.values(nodes).filter(
				(node) => node.type === "file",
			);
			mainPyNode = allFiles.find((node) => node.name === "main.py");
		}

		if (!mainPyNode) {
			console.warn("[syncFramework] main.py not found in file system");
			return;
		}

		const existingCode = mainPyNode.content || "";
		const { detectFrameworkFromCode } = require("./codeMigration");
		const sourceFramework = detectFrameworkFromCode(existingCode);

		const freshGeneratedCode = generateCode(currentProject.framework, widgets, {
			className: "App",
			windowTitle: currentProject.name,
			windowSize: currentProject.canvasSize,
			includeComments: true,
			icon: currentProject.icon,
		});

		let finalCode = freshGeneratedCode;

		if (existingCode && existingCode.trim().length > 0) {
			const { migrateCodeToFramework } = require("./codeMigration");
			finalCode = migrateCodeToFramework(
				existingCode,
				sourceFramework,
				currentProject.framework,
				freshGeneratedCode,
			);
		}

		updateGeneratedCode(finalCode);
		updateFileContent(mainPyNode.id, finalCode);

		if (projectRootId && nodes[projectRootId]) {
			const rootNode = nodes[projectRootId];
			const projectJsonPath = `${rootNode.path}/.ngpf/project.json`;
			const projectJsonNode = findNodeByPath(projectJsonPath);

			if (projectJsonNode && projectJsonNode.content) {
				try {
					const projectData = JSON.parse(projectJsonNode.content);
					projectData.framework = currentProject.framework;
					updateFileContent(projectJsonNode.id, JSON.stringify(projectData, null, 2));
				} catch (error) {
					console.error("[syncFramework] Failed to update project.json:", error);
				}
			}
		}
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
