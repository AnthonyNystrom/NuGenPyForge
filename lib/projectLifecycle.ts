/**
 * Opening, creating, importing, saving and closing projects.
 *
 * Every switch goes through leaveProject() and then enter(): the old project is
 * written out completely before any store is cleared, and nothing of it
 * (undo history, folder on disk, resources, split view) reaches the next one.
 */
import { v4 as uuidv4 } from "uuid";
import { toast } from "@/components/ui/Toast";
import { ensureWriteAccess, setProjectDirectory } from "./fileSystemAccess";
import {
	deleteProjectFileSystem,
	loadDirectoryHandle,
	loadFileSystem,
	saveDirectoryHandle,
	setCurrentProjectId,
} from "./fileSystemPersistence";
import { upgradeOldProject } from "./oldProjects";
import {
	findProjectNode,
	formForNode,
	formJsonPath,
	getProjectRoot,
	parseJson,
	type SavedForm,
	type SavedProject,
} from "./projectFiles";
import { createProjectFiles, newMainForm, repairProjectFiles } from "./projectInitializer";
import { useEditorLayoutStore } from "./stores/editorLayoutStore";
import { persistFileSystem, useFileSystemStore, type FileNode } from "./stores/fileSystemStore";
import { useHistoryStore } from "./stores/historyStore";
import { useProjectStore } from "./stores/projectStore";
import { useResourceStore } from "./stores/resourceStore";
import { useWidgetStore } from "./stores/widgetStore";
import type { FormDefinition, Framework, Project, ProjectTemplate, Widget } from "./types";
import { deleteBackups, detachCanvas, flushCurrentForm, loadWidgetsFromFileSystem } from "./widgetSync";

/** Write everything about the open project to browser storage. Returns whether that worked. */
export async function saveProject(): Promise<boolean> {
	const { isProjectActive, currentProject, rememberProject } = useProjectStore.getState();
	if (!isProjectActive || !getProjectRoot()) return true;
	flushCurrentForm();
	const designs: Record<string, string> = {};
	for (const form of currentProject.forms ?? []) {
		const json = findProjectNode(formJsonPath(form))?.content;
		if (json) designs[form.name] = json;
	}
	rememberProject(designs);
	return persistFileSystem();
}

function mirrorTo(directory: FileSystemDirectoryHandle | null): void {
	setProjectDirectory(directory);
	useProjectStore.setState({ directoryName: directory?.name ?? null });
}

const LOSS_WARNING =
	"This project could not be saved in this browser, so leaving it now loses your latest changes. " +
	"To keep them, cancel and export the project first.\n\nLeave anyway?";

class Cancelled extends Error {}

/** Save and unload the open project. Throws Cancelled if that would lose work the user wants to keep. */
async function leaveProject(): Promise<void> {
	if (!(await saveProject()) && !window.confirm(LOSS_WARNING)) throw new Cancelled();
	unloadProject();
}

function unloadProject(): void {
	detachCanvas();
	setCurrentProjectId(null);
	mirrorTo(null);
	useEditorLayoutStore.getState().disableSplitView();
	useProjectStore.setState({ projectRootId: null, activeFormId: null });
	useFileSystemStore.getState().reset();
	useResourceStore.setState({ resources: [] });
	useWidgetStore.getState().clearAll();
	useHistoryStore.getState().clear();
}

/** Point the stores at `project`, let `fill` put its files in place, and show it. */
async function enter(project: Project, fill: () => void): Promise<void> {
	try {
		show(project, fill);
	} catch (error) {
		// A damaged file must not leave a half-open project that saves itself.
		console.error("Failed to open project:", error);
		unloadProject();
		useProjectStore.getState().setProjectActive(false);
		toast.error(`"${project.name}" could not be opened: its files are damaged or incomplete.`);
		return;
	}
	await saveProject();
}

function show(project: Project, fill: () => void): void {
	setCurrentProjectId(project.id);
	useProjectStore.getState().setCurrentProject(project);
	fill();
	upgradeOldProject();
	repairProjectFiles();

	const saved = parseJson<SavedProject>(findProjectNode(".ngpf/project.json")?.content);
	useResourceStore
		.getState()
		.loadFromProject(Object.fromEntries((saved?.resources ?? []).map((r) => [r.path, r.name])));

	// Start on the form whose tab is in front, if it is a designer tab.
	const { nodes, activeFileId } = useFileSystemStore.getState();
	const front = activeFileId ? nodes[activeFileId] : undefined;
	const form = front?.name.endsWith(".ngpf") ? formForNode(front) : undefined;
	if (form) useProjectStore.getState().setActiveForm(form.id);

	loadWidgetsFromFileSystem();
	useProjectStore.getState().setProjectActive(true);
}

// Switching is asynchronous; a second click must not interleave with the first.
let switching = false;
async function exclusively(action: () => Promise<void>): Promise<void> {
	if (switching) return;
	switching = true;
	try {
		await action();
	} catch (error) {
		if (!(error instanceof Cancelled)) throw error;
	} finally {
		switching = false;
	}
}

function blankProject(name: string, framework: Framework, canvasSize: { width: number; height: number }): Project {
	const now = new Date().toISOString();
	return { id: uuidv4(), name, framework, canvasSize, widgets: [], createdAt: now, updatedAt: now };
}

export interface NewProjectSettings {
	name: string;
	framework: Framework;
	canvasWidth: number;
	canvasHeight: number;
	icon?: string;
	directoryHandle?: FileSystemDirectoryHandle | null;
}

export function createProject(settings: NewProjectSettings): Promise<void> {
	return exclusively(async () => {
		await leaveProject();
		const canvasSize = { width: settings.canvasWidth, height: settings.canvasHeight };
		const project = {
			...blankProject(settings.name, settings.framework, canvasSize),
			icon: settings.icon,
		};
		if (settings.directoryHandle) {
			mirrorTo(settings.directoryHandle);
			void saveDirectoryHandle(project.id, settings.directoryHandle);
		}
		await enter(project, () => createProjectFiles([newMainForm(canvasSize)]));
	});
}

const withFreshIds = (widgets: Widget[]): Widget[] => {
	const ids = new Map(widgets.map((w) => [w.id, uuidv4()]));
	return widgets.map((w) => ({
		...structuredClone(w),
		id: ids.get(w.id)!,
		parentId: w.parentId && ids.get(w.parentId),
	}));
};

/** Start a new project from an example. */
export function openExample(template: ProjectTemplate): Promise<void> {
	return exclusively(async () => {
		await leaveProject();
		const main = newMainForm(template.canvasSize);
		const sources = template.forms?.length
			? template.forms.map((f) => ({ form: { ...f.form, id: uuidv4() }, widgets: f.widgets }))
			: [{ form: main, widgets: template.widgets as Widget[] }];
		const designs = Object.fromEntries(
			sources.map(({ form, widgets }) => [
				form.name,
				{ widgets: withFreshIds(widgets as Widget[]), canvasSize: form.canvasSize },
			]),
		);
		await enter(blankProject(template.name, template.framework, template.canvasSize), () =>
			createProjectFiles(sources.map((s) => s.form), designs),
		);
	});
}

export function openProject(id: string): Promise<void> {
	return exclusively(async () => {
		const recent = useProjectStore.getState().recentProjects.find((p) => p.id === id);
		if (!recent) return;

		// Read the target before leaving the current project, so a failure changes nothing.
		let files;
		try {
			files = await loadFileSystem(id);
		} catch (error) {
			console.error("Failed to read project files:", error);
			toast.error(`"${recent.name}" could not be read from browser storage. Please reload and try again.`);
			return;
		}
		const directory = files && (await loadDirectoryHandle(id));
		const directoryReady = directory && (await ensureWriteAccess(directory));

		const snapshot = parseJson<Project & { ngpfData?: Record<string, string> }>(recent.projectSnapshot);
		const { ngpfData = {}, ...known } = snapshot ?? {
			...blankProject(recent.name, "tkinter", { width: 800, height: 600 }),
			id,
		};
		const project: Project = { ...known, id, widgets: [] };

		await leaveProject();
		if (directory && directoryReady) mirrorTo(directory);
		else if (directory) {
			toast.info("Changes are saved in the browser only: access to the project's folder was not granted.");
		}

		if (files) {
			// The files are the most recent record; the snapshot only fills gaps.
			const nodes = files.nodes as Record<string, FileNode>;
			const root = nodes[files.rootId!];
			const metadataFolder = root.children?.find((child) => nodes[child]?.name === ".ngpf");
			const projectJson = nodes[metadataFolder ?? ""]?.children?.find(
				(child) => nodes[child]?.name === "project.json",
			);
			const saved = parseJson<SavedProject>(nodes[projectJson ?? ""]?.content);
			const merged: Project = {
				...project,
				name: saved?.name ?? project.name,
				framework: saved?.framework ?? project.framework,
				icon: saved?.icon ?? project.icon,
				metadata: saved?.metadata ?? project.metadata,
				buildSettings: { ...project.buildSettings, ...saved?.buildSettings },
				forms: saved?.forms?.length ? saved.forms : project.forms,
				canvasSize: saved?.forms?.find((f) => f.isMain)?.canvasSize ?? project.canvasSize,
			};
			await enter(merged, () => {
				useFileSystemStore.getState().loadState({ ...files, nodes });
				useProjectStore.getState().setProjectRootId(files.rootId);
			});
			return;
		}

		const forms = project.forms?.length ? project.forms : [newMainForm(project.canvasSize)];
		await enter(project, () => createProjectFiles(forms, parseDesigns(ngpfData)));
	});
}

function parseDesigns(json: Record<string, string>): Record<string, SavedForm> {
	return Object.fromEntries(
		Object.entries(json).flatMap(([name, text]) => {
			const design = parseJson<SavedForm>(text);
			return Array.isArray(design?.widgets) ? [[name, design]] : [];
		}),
	);
}

export interface ImportedFile {
	path: string;
	content?: string;
	/** Bytes as a base64 data URL. */
	binaryContent?: string;
}

/** Open the contents of an exported project as a new project. */
export function importProjectFiles(name: string, files: ImportedFile[]): Promise<void> {
	return exclusively(async () => {
		const contentOf = (path: string) => files.find((f) => f.path === path)?.content;
		const saved = parseJson<SavedProject>(contentOf(".ngpf/project.json"));
		const main = saved?.forms?.find((f) => f.isMain) ?? saved?.forms?.[0];

		await leaveProject();
		const project: Project = {
			...blankProject(
				saved?.name || name,
				saved?.framework ?? detectFramework(files),
				main?.canvasSize ?? saved?.canvasSize ?? { width: 800, height: 600 },
			),
			icon: saved?.icon,
			metadata: saved?.metadata,
			buildSettings: saved?.buildSettings,
			forms: saved?.forms as FormDefinition[] | undefined,
		};
		await enter(project, () => {
			const { createFolder, createFile, createBinaryFile, openFile } = useFileSystemStore.getState();
			const root = createFolder(null, project.name.replace(/[\\/]/g, "-"));
			useProjectStore.getState().setProjectRootId(root);
			for (const file of files) {
				const folders = file.path.split("/");
				const fileName = folders.pop()!;
				const parent = folders.reduce((id, folder) => createFolder(id, folder), root);
				if (file.binaryContent !== undefined) createBinaryFile(parent, fileName, file.binaryContent);
				else createFile(parent, fileName, file.content ?? "");
			}
			repairProjectFiles();
			const mainForm = useProjectStore.getState().currentProject.forms?.find((f) => f.isMain);
			for (const tab of [mainForm?.pyFileName, mainForm && `${mainForm.name}.ngpf`]) {
				const node = tab && findProjectNode(tab);
				if (node) openFile(node.id);
			}
		});
	});
}

/** Open a single-file .ngpf.json / .pydesign.json export as a new project. */
export function importLegacyProject(old: Project): Promise<void> {
	return exclusively(async () => {
		await leaveProject();
		const canvasSize = old.canvasSize ?? { width: 800, height: 600 };
		const project: Project = {
			...blankProject(old.name || "Imported Project", old.framework ?? "tkinter", canvasSize),
			icon: old.icon,
			metadata: old.metadata,
		};
		const main = newMainForm(canvasSize);
		await enter(project, () =>
			createProjectFiles([main], { [main.name]: { widgets: old.widgets, canvasSize } }),
		);
	});
}

function detectFramework(files: ImportedFile[]): Framework {
	const code = files.filter((f) => f.path.endsWith(".py")).map((f) => f.content ?? "").join("\n");
	const imports = (module: string) => new RegExp(`^\\s*(?:from|import)\\s+${module}\\b`, "m").test(code);
	if (imports("customtkinter")) return "customtkinter";
	if (imports("PyQt5")) return "pyqt";
	if (imports("kivy")) return "kivy";
	if (imports("toga")) return "toga";
	if (imports("wx")) return "wxpython";
	return "tkinter";
}

export function closeProject(): Promise<void> {
	return exclusively(async () => {
		await leaveProject();
		useProjectStore.getState().setProjectActive(false);
	});
}

/** Permanently delete a project's data from this browser. Files mirrored to a folder stay. */
export async function forgetProject(id: string): Promise<void> {
	useProjectStore.getState().removeFromRecentProjects(id);
	deleteBackups(id);
	await deleteProjectFileSystem(id);
}

// ── Leaving the page ────────────────────────────────────────────────────────

if (typeof window !== "undefined") {
	// saveProject() writes its localStorage part synchronously, so that much is safe
	// even if the page is gone before IndexedDB finishes.
	const save = () => void saveProject();
	const saveWhenHidden = () => document.visibilityState === "hidden" && save();
	const hot = globalThis as typeof globalThis & { __projectSaveCleanup?: () => void };
	hot.__projectSaveCleanup?.();
	window.addEventListener("pagehide", save);
	window.addEventListener("beforeunload", save);
	document.addEventListener("visibilitychange", saveWhenHidden);
	hot.__projectSaveCleanup = () => {
		window.removeEventListener("pagehide", save);
		window.removeEventListener("beforeunload", save);
		document.removeEventListener("visibilitychange", saveWhenHidden);
	};
}
