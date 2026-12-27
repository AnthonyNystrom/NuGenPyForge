// Project state management with Zustand
import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";
import {
	FormDefinition,
	Framework,
	Project,
	ProjectBuildSettings,
	ProjectMetadata,
} from "@/lib/types";
import { useFileSystemStore } from "./fileSystemStore";

export interface RecentProject {
	id: string;
	name: string;
	updatedAt: string;
	/** JSON of the project plus its form designs: a fallback for when IndexedDB was cleared. */
	projectSnapshot?: string;
}

interface ProjectState {
	currentProject: Project;
	recentProjects: RecentProject[];
	projectRootId: string | null; // Links to fileSystemStore root
	directoryName: string | null; // Folder on disk the project is mirrored to
	activeFormId: string | null; // Which form is currently being designed
	isProjectActive: boolean; // true once user has created/opened a project this session

	// Actions
	setProjectActive: (active: boolean) => void;
	removeFromRecentProjects: (id: string) => void;
	updateProjectName: (name: string) => void;
	updateCanvasSize: (width: number, height: number) => void;
	updateFramework: (framework: Framework) => void;
	/** Record the project in the recent list, with a snapshot of its designs. */
	rememberProject: (designs: Record<string, string>) => void;
	/** Replace the current project; pass its file system root separately. */
	setCurrentProject: (project: Project) => void;
	updateProjectIcon: (icon: string | undefined) => void;
	updateProjectMetadata: (metadata: ProjectMetadata) => void;
	updateProjectBuildSettings: (settings: ProjectBuildSettings) => void;
	setProjectRootId: (rootId: string | null) => void;
	// Multi-form actions
	addForm: (form: FormDefinition) => void;
	removeForm: (id: string) => void;
	setActiveForm: (id: string) => void;
	setForms: (forms: FormDefinition[]) => void;
	updateFormCanvasSize: (formId: string, width: number, height: number) => void;
	getActiveForm: () => FormDefinition | undefined;
}

const MAX_SNAPSHOTS = 10;
const MAX_SNAPSHOT = 1_000_000; // characters

const defaultProject: Project = {
	id: uuidv4(),
	name: "Untitled Project",
	canvasSize: { width: 800, height: 600 },
	widgets: [],
	framework: "tkinter",
	createdAt: new Date().toISOString(),
	updatedAt: new Date().toISOString(),
};

/** localStorage, except that running out of space must not break the action that caused the write. */
const quotaSafeStorage: StateStorage = {
	getItem: (key) => localStorage.getItem(key),
	removeItem: (key) => localStorage.removeItem(key),
	setItem: (key, value) => {
		try {
			localStorage.setItem(key, value);
		} catch {
			// Out of space. The snapshots are only a fallback; the list of projects is not.
			try {
				const { state, version } = JSON.parse(value) as { state: Pick<ProjectState, "recentProjects">; version: number };
				const recentProjects = state.recentProjects.map((p) => ({ ...p, projectSnapshot: undefined }));
				localStorage.setItem(key, JSON.stringify({ state: { recentProjects }, version }));
			} catch (error) {
				console.error("Browser storage is full; the recent-projects list was not updated:", error);
			}
		}
	},
};

export const useProjectStore = create<ProjectState>()(
	persist(
		(set, get) => ({
			currentProject: { ...defaultProject },
			recentProjects: [],
			projectRootId: null,
			directoryName: null,
			activeFormId: null,
			isProjectActive: false,

			setProjectActive: (active: boolean) => set({ isProjectActive: active }),

		removeFromRecentProjects: (id: string) => {
			set((state) => ({
				recentProjects: state.recentProjects.filter((p) => p.id !== id),
			}));
		},

			updateProjectName: (name: string) => {
				set((state) => ({
					currentProject: {
						...state.currentProject,
						name,
						updatedAt: new Date().toISOString(),
					},
				}));

				// The project's root folder carries its name.
				const rootId = get().projectRootId;
				const { nodes, renameNode } = useFileSystemStore.getState();
				const folderName = name.replace(/[\\/]/g, "-") || "Untitled Project";
				if (rootId && nodes[rootId]) renameNode(rootId, folderName);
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
				set((state) => ({
					currentProject: {
						...state.currentProject,
						framework,
						updatedAt: new Date().toISOString(),
					},
				}));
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

			rememberProject: (designs: Record<string, string>) => {
				const project = { ...get().currentProject, widgets: [], updatedAt: new Date().toISOString() };
				const snapshot = JSON.stringify({ ...project, ngpfData: designs });
				const entry: RecentProject = {
					id: project.id,
					name: project.name,
					updatedAt: project.updatedAt,
					projectSnapshot: snapshot.length <= MAX_SNAPSHOT ? snapshot : JSON.stringify(project),
				};
				set((state) => ({
					currentProject: project,
					// Every project stays listed, but only recent ones keep a snapshot:
					// localStorage is small and their files are in IndexedDB anyway.
					recentProjects: [entry, ...state.recentProjects.filter((p) => p.id !== project.id)].map(
						(recent, index) =>
							index < MAX_SNAPSHOTS ? recent : { ...recent, projectSnapshot: undefined },
					),
				}));
			},

			setCurrentProject: (project: Project) => {
				set({ currentProject: project });
			},

			setProjectRootId: (rootId: string | null) => {
				set({ projectRootId: rootId });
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
		}),
		{
			name: "nugenpyforge-project",
			storage: createJSONStorage(() => {
				void localStorage; // throws during server rendering, which turns persistence off there
				return quotaSafeStorage;
			}),
			// The open project itself lives in IndexedDB; the app always starts at the welcome screen.
			partialize: (state) => ({ recentProjects: state.recentProjects }),
		},
	),
);
