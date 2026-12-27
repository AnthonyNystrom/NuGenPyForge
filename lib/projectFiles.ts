/**
 * Where a project's pieces live in the virtual file system:
 *
 *   <root>/main.py, settings.py …      one module per form
 *   <root>/<Form>.ngpf                 empty file whose tab opens the designer
 *   <root>/.ngpf/<Form>.json           the form's widgets and canvas size
 *   <root>/.ngpf/project.json          name, framework, icon, form registry
 */
import type { FormDefinition, Framework, Project, ProjectMetadata, Widget } from "./types";
import { migrateWidgetLayouts } from "./migration/layoutMigration";
import { useFileSystemStore, type FileNode } from "./stores/fileSystemStore";
import { useProjectStore } from "./stores/projectStore";
import { useResourceStore } from "./stores/resourceStore";
import { normalizeWidgets } from "./widgetModel";

export interface SavedForm {
	widgets: Widget[];
	canvasSize?: { width: number; height: number };
}

export interface SavedProject {
	name?: string;
	framework?: Framework;
	icon?: string;
	metadata?: ProjectMetadata;
	forms?: FormDefinition[];
	resources?: { name: string; path: string }[];
	/** Only in projects from before multi-form support. */
	widgets?: Widget[];
	canvasSize?: { width: number; height: number };
	buildSettings?: Project["buildSettings"];
}

export function getProjectRoot(): FileNode | null {
	const { projectRootId } = useProjectStore.getState();
	return (projectRootId && useFileSystemStore.getState().nodes[projectRootId]) || null;
}

/** A file or folder of the open project by its path below the root, e.g. ".ngpf/project.json". */
export function findProjectNode(relativePath: string): FileNode | null {
	const { nodes } = useFileSystemStore.getState();
	let node = getProjectRoot();
	for (const part of relativePath.split("/")) {
		const child: string | undefined = node?.children?.find((id) => nodes[id]?.name === part);
		node = child ? nodes[child] : null;
	}
	return node;
}

/** Create or update a text file at a path below the root, with any missing folders. */
export function writeProjectFile(relativePath: string, content: string): string | null {
	const root = getProjectRoot();
	if (!root) return null;
	const { createFile, createFolder, updateFileContent } = useFileSystemStore.getState();

	const existing = findProjectNode(relativePath);
	if (existing) {
		updateFileContent(existing.id, content);
		return existing.id;
	}
	const folders = relativePath.split("/");
	const name = folders.pop()!;
	const parentId = folders.reduce((parent, folder) => createFolder(parent, folder), root.id);
	return createFile(parentId, name, content);
}

export const formJsonPath = (form: FormDefinition) => `.ngpf/${form.name}.json`;

/** A form's saved design, in the current shape whatever version saved it. */
export function readDesign(form: FormDefinition): SavedForm {
	const saved = parseJson<SavedForm>(findProjectNode(formJsonPath(form))?.content);
	return {
		widgets: Array.isArray(saved?.widgets) ? currentDesign(saved.widgets) : [],
		canvasSize: saved?.canvasSize,
	};
}

export const currentDesign = (widgets: Widget[]) => normalizeWidgets(migrateWidgetLayouts(widgets));

export function parseJson<T>(text: string | undefined): T | null {
	if (!text) return null;
	try {
		return JSON.parse(text) as T;
	} catch {
		return null;
	}
}

/** The form a .ngpf, .json or .py file belongs to, if any. */
export function formForNode(node: FileNode): FormDefinition | undefined {
	const root = getProjectRoot();
	if (!root) return undefined;
	const path = node.path.slice(root.path.length + 1);
	return (useProjectStore.getState().currentProject.forms ?? []).find(
		(form) =>
			path === `${form.name}.ngpf` || path === form.pyFileName || path === formJsonPath(form),
	);
}

export function describeProject(project: Project): SavedProject {
	return {
		name: project.name,
		framework: project.framework,
		icon: project.icon,
		metadata: project.metadata,
		// The output folder is a path on this computer; exported files shouldn't name it.
		buildSettings: project.buildSettings && { ...project.buildSettings, outputDir: undefined },
		forms: (project.forms ?? []).map(({ id, name, className, isMain, canvasSize, pyFileName }) => ({
			id,
			name,
			className,
			isMain,
			canvasSize,
			pyFileName,
		})),
		resources: useResourceStore.getState().resources.map(({ name, path }) => ({ name, path })),
	};
}

export function writeProjectJson(): void {
	const { currentProject } = useProjectStore.getState();
	writeProjectFile(".ngpf/project.json", JSON.stringify(describeProject(currentProject), null, 2));
}
