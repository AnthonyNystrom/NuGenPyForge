// Project state management with Zustand
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";
import {
	FormDefinition,
	Framework,
	Project,
	ProjectBuildSettings,
	ProjectMetadata,
	Widget,
} from "@/lib/types";

interface ProjectState {
	currentProject: Project;
	recentProjects: { id: string; name: string; updatedAt: string; projectSnapshot?: string }[];
	projectRootId: string | null; // Links to fileSystemStore root
	directoryHandle: FileSystemDirectoryHandle | null; // For File System Access API
	activeFormId: string | null; // Which form is currently being designed
	isProjectActive: boolean; // true once user has created/opened a project this session

	// Actions
	setProjectActive: (active: boolean) => void;
	removeFromRecentProjects: (id: string) => void;
	openRecentProject: (id: string) => void;
	updateProjectName: (name: string) => void;
	updateCanvasSize: (width: number, height: number) => void;
	updateFramework: (framework: Framework) => void;
	saveProject: (widgets: Widget[]) => Project;
	loadProject: (project: Project) => void;
	createNewProject: () => void;
	exportProjectJSON: (widgets: Widget[]) => string;
	importProjectJSON: (json: string) => Project | null;
	updateProjectIcon: (icon: string | undefined) => void;
	updateProjectMetadata: (metadata: ProjectMetadata) => void;
	updateProjectBuildSettings: (settings: ProjectBuildSettings) => void;
	setProjectRootId: (rootId: string | null) => void;
	setDirectoryHandle: (handle: FileSystemDirectoryHandle | null) => void;
	isFrameworkLocked: () => boolean;
	// Multi-form actions
	addForm: (form: FormDefinition) => void;
	removeForm: (id: string) => void;
	setActiveForm: (id: string) => void;
	setForms: (forms: FormDefinition[]) => void;
	updateFormCanvasSize: (formId: string, width: number, height: number) => void;
	getActiveForm: () => FormDefinition | undefined;
}

const defaultProject: Project = {
	id: uuidv4(),
	name: "Untitled Project",
	canvasSize: { width: 800, height: 600 },
	widgets: [],
	framework: "tkinter",
	createdAt: new Date().toISOString(),
	updatedAt: new Date().toISOString(),
};

export const useProjectStore = create<ProjectState>()(
	persist(
		(set, get) => ({
			currentProject: { ...defaultProject },
			recentProjects: [],
			projectRootId: null,
			directoryHandle: null,
			activeFormId: null,
			isProjectActive: false,

			setProjectActive: (active: boolean) => set({ isProjectActive: active }),

		removeFromRecentProjects: (id: string) => {
			// Clean up the per-project IndexedDB for the removed project
			if (typeof window !== "undefined") {
				// eslint-disable-next-line @typescript-eslint/no-require-imports
				const { deleteProjectFileSystem } = require("../fileSystemPersistence");
				deleteProjectFileSystem(id).catch(() => {});
			}
			set((state) => ({
				recentProjects: state.recentProjects.filter((p) => p.id !== id),
			}));
		},

		openRecentProject: (id: string) => {
			const recent = get().recentProjects.find((p) => p.id === id);
			if (!recent) return;

			// Is this the same project that was last active (and whose files are in IndexedDB)?
			const isSameProject = get().currentProject.id === id;

			// Extract ngpfData (per-form widget snapshots) before treating as Project
			let ngpfData: Record<string, string> = {};

			// Restore full project metadata from stored snapshot
			if (recent.projectSnapshot) {
				try {
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
					const rawSnapshot = JSON.parse(recent.projectSnapshot) as any;
					ngpfData = (rawSnapshot.ngpfData as Record<string, string>) || {};
					const project = rawSnapshot as Project;
					const mainForm = (project.forms || []).find((f) => f.isMain);
					set({
						currentProject: project,
						activeFormId: mainForm?.id ?? null,
						isProjectActive: true,
					});
				} catch {
					set({ isProjectActive: true });
				}
			} else {
				set({ isProjectActive: true });
			}

			// eslint-disable-next-line @typescript-eslint/no-require-imports
			const fsStore = require("./fileSystemStore").useFileSystemStore;
			const { rootId } = fsStore.getState();

			// Switch the persistence layer to this project's per-project IndexedDB.
			// initializeProjectFileSystem() also calls this, but setting it here ensures
			// the same-project early-return path also uses the correct DB.
			// eslint-disable-next-line @typescript-eslint/no-require-imports
			const { setCurrentProjectId } = require("../fileSystemPersistence");
			setCurrentProjectId(id);

			if (isSameProject && rootId) {
				// Same project and file system is loaded — nothing more to do.
				// Canvas will call loadWidgetsFromFileSystem automatically on mount.
				return;
			}

			// Different project (or no in-memory file system): reset in-memory state
			// and rebuild. Per-project DBs are preserved so they can be restored later.
			if (rootId) {
				fsStore.getState().reset();
			}

			// restoreProjectFileSystem() rebuilds the in-memory file system for ALL
			// forms from the project snapshot (preserving form IDs and widget data).
			// This replaces the old initializeProjectFileSystem() call which only
			// created a single fresh "MainWindow" form, wiping additional forms.
			// eslint-disable-next-line @typescript-eslint/no-require-imports
			const { restoreProjectFileSystem } = require("../projectInitializer");
			restoreProjectFileSystem(ngpfData);
		},

			updateProjectName: (name: string) => {
				set((state) => ({
					currentProject: {
						...state.currentProject,
						name,
						updatedAt: new Date().toISOString(),
					},
				}));

				// Sync root folder name in file system
				const rootId = get().projectRootId;
				if (rootId) {
					const fsStore = require("./fileSystemStore").useFileSystemStore;
					const { nodes, renameNode } = fsStore.getState();
					if (nodes[rootId] && nodes[rootId].name !== name) {
						renameNode(rootId, name);
					}
				}

				// Sync to project.json
				if (typeof window !== "undefined") {
					queueMicrotask(() => {
						const { updateProjectJson } = require("../projectInitializer");
						updateProjectJson();
					});
				}
			},

			updateCanvasSize: (width: number, height: number) => {
				set((state) => ({
					currentProject: {
						...state.currentProject,
						canvasSize: { width, height },
						updatedAt: new Date().toISOString(),
					},
				}));
			},

			updateFramework: (framework: Framework) => {
				const currentFramework = get().currentProject.framework;

				// Only sync if framework is actually changing
				const frameworkChanged = currentFramework !== framework;

				set((state) => ({
					currentProject: {
						...state.currentProject,
						framework,
						updatedAt: new Date().toISOString(),
					},
				}));

				// Immediately sync framework change to file system
				// This ensures main.py updates when user changes framework dropdown
				// But ONLY if the framework actually changed (to avoid infinite loops)
				if (frameworkChanged && typeof window !== "undefined") {
					queueMicrotask(() => {
						const { syncFrameworkToFileSystem } = require("../widgetSync");
						syncFrameworkToFileSystem();
					});
				}
			},

			updateProjectIcon: (icon: string | undefined) => {
				set((state) => ({
					currentProject: {
						...state.currentProject,
						icon,
						updatedAt: new Date().toISOString(),
					},
				}));
			},

			updateProjectMetadata: (metadata: ProjectMetadata) => {
				set((state) => ({
					currentProject: {
						...state.currentProject,
						metadata: { ...state.currentProject.metadata, ...metadata },
						updatedAt: new Date().toISOString(),
					},
				}));
			},

			updateProjectBuildSettings: (settings: ProjectBuildSettings) => {
				set((state) => ({
					currentProject: {
						...state.currentProject,
						buildSettings: { ...state.currentProject.buildSettings, ...settings },
						updatedAt: new Date().toISOString(),
					},
				}));
			},

			saveProject: (widgets: Widget[]) => {
				const project = {
					...get().currentProject,
					widgets,
					updatedAt: new Date().toISOString(),
				};

				// Capture .ngpf widget data for all forms so we can restore them when
			// reopening a project that is no longer the most-recently-active one
			// (the single IndexedDB only holds one project's files at a time).
			const ngpfData: Record<string, string> = {};
			const forms = project.forms || [];
			const activeFormId = get().activeFormId;
			const activeForm = forms.find((f) => f.id === activeFormId);

			// Active form: use the widgets param (guaranteed to be current)
			if (activeForm) {
				const canvasSize = activeForm.canvasSize || project.canvasSize;
				ngpfData[activeForm.name] = JSON.stringify({ widgets, canvasSize });
			}

			// Other forms: read their saved .ngpf files from the file system
			try {
				// eslint-disable-next-line @typescript-eslint/no-require-imports
				const fsStore = require("./fileSystemStore").useFileSystemStore;
				const { nodes, findNodeByPath } = fsStore.getState();
				const rootId = get().projectRootId;
				if (rootId && nodes[rootId]) {
					const rootNode = nodes[rootId];
					for (const form of forms) {
						if (form.id === activeFormId) continue;
						const jsonPath = `${rootNode.path}/.ngpf/${form.name}.json`;
						const node = findNodeByPath(jsonPath);
						if (node?.content) {
							ngpfData[form.name] = node.content;
						}
					}
				}
			} catch {
				// Non-critical — snapshot saves without per-form widget data
			}

			const projectSnapshot = JSON.stringify({ ...project, widgets: [], ngpfData });

				set((state) => {
					const existingIndex = state.recentProjects.findIndex(
						(p) => p.id === project.id,
					);
					const updatedRecent = [...state.recentProjects];

					if (existingIndex >= 0) {
						updatedRecent[existingIndex] = {
							id: project.id,
							name: project.name,
							updatedAt: project.updatedAt,
							projectSnapshot,
						};
					} else {
						updatedRecent.unshift({
							id: project.id,
							name: project.name,
							updatedAt: project.updatedAt,
							projectSnapshot,
						});
					}

					// Keep only last 10 recent projects
					return {
						currentProject: project,
						recentProjects: updatedRecent.slice(0, 10),
					};
				});

				return project;
			},

			loadProject: (project: Project) => {
				// Defensively backfill missing fields — old/corrupt projects may lack
				// widgets/canvasSize/framework, which would crash generators/canvas.
				const safe: Project = {
					...defaultProject,
					...project,
					id: project?.id || uuidv4(),
					widgets: Array.isArray(project?.widgets) ? project.widgets : [],
					canvasSize: project?.canvasSize ?? defaultProject.canvasSize,
					framework: project?.framework ?? defaultProject.framework,
				};
				set({ currentProject: safe, isProjectActive: true });
			},

			createNewProject: () => {
				set({
					currentProject: {
						...defaultProject,
						id: uuidv4(),
						createdAt: new Date().toISOString(),
						updatedAt: new Date().toISOString(),
					},
					isProjectActive: true,
				});
			},

			exportProjectJSON: (widgets: Widget[]) => {
				const project = {
					...get().currentProject,
					widgets,
					updatedAt: new Date().toISOString(),
				};
				return JSON.stringify(project, null, 2);
			},

			importProjectJSON: (json: string) => {
				try {
					const project = JSON.parse(json) as Project;
					if (!project.id || !project.widgets) {
						throw new Error("Invalid project format");
					}
					set({ currentProject: project, isProjectActive: true });
					return project;
				} catch (error) {
					console.error("Failed to import project:", error);
					return null;
				}
			},

			setProjectRootId: (rootId: string | null) => {
				set({ projectRootId: rootId });
			},

			setDirectoryHandle: (handle: FileSystemDirectoryHandle | null) => {
				set({ directoryHandle: handle });
			},

			// Multi-form actions
			addForm: (form: FormDefinition) => {
				set((state) => ({
					currentProject: {
						...state.currentProject,
						forms: [...(state.currentProject.forms || []), form],
						updatedAt: new Date().toISOString(),
					},
				}));
			},

			removeForm: (id: string) => {
				const forms = get().currentProject.forms || [];
				const form = forms.find((f) => f.id === id);
				if (!form || form.isMain) return; // Cannot remove main form
				set((state) => ({
					currentProject: {
						...state.currentProject,
						forms: (state.currentProject.forms || []).filter((f) => f.id !== id),
						updatedAt: new Date().toISOString(),
					},
					activeFormId: state.activeFormId === id
						? (state.currentProject.forms || []).find((f) => f.isMain)?.id || null
						: state.activeFormId,
				}));
			},

			setActiveForm: (id: string) => {
				set({ activeFormId: id });
			},

			setForms: (forms: FormDefinition[]) => {
				set((state) => ({
					currentProject: {
						...state.currentProject,
						forms,
						updatedAt: new Date().toISOString(),
					},
				}));
			},

			updateFormCanvasSize: (formId: string, width: number, height: number) => {
				set((state) => ({
					currentProject: {
						...state.currentProject,
						forms: (state.currentProject.forms || []).map((f) =>
							f.id === formId ? { ...f, canvasSize: { width, height } } : f,
						),
						updatedAt: new Date().toISOString(),
					},
				}));
				// Also update the project-level canvasSize if this is the main form
				const form = get().currentProject.forms?.find((f) => f.id === formId);
				if (form?.isMain) {
					set((state) => ({
						currentProject: {
							...state.currentProject,
							canvasSize: { width, height },
						},
					}));
				}
			},

			getActiveForm: () => {
				const { currentProject, activeFormId } = get();
				return (currentProject.forms || []).find((f) => f.id === activeFormId);
			},

			isFrameworkLocked: () => {
				// Framework is locked if a project file system exists
				// This prevents switching frameworks after project creation
				// since event handlers are framework-specific
				return get().projectRootId !== null;
			},
		}),
		{
			name: "nugenpyforge-project",
			partialize: (state) => ({
				// Persist recent projects list and current project data so files can be restored.
				// isProjectActive is intentionally NOT persisted — always starts at welcome screen.
				recentProjects: state.recentProjects,
				currentProject: state.currentProject,
				projectRootId: state.projectRootId,
				activeFormId: state.activeFormId,
			}),
		},
	),
);
