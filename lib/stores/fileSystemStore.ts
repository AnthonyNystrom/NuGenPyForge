import { create } from "zustand";
import { nanoid } from "nanoid";
import {
	saveFileSystem,
	loadFileSystem,
	clearFileSystem,
	setCurrentProjectId,
	isIndexedDBAvailable,
} from "../fileSystemPersistence";
import {
	writeFileToDisk,
	deleteFileFromDisk,
	getRelativePath,
} from "../fileSystemAccess";

export interface FileNode {
	id: string;
	name: string;
	type: "file" | "folder";
	path: string;
	content?: string; // For text files
	isBinary?: boolean; // true for images, fonts, etc.
	binaryContent?: string; // base64 data URL (e.g., "data:image/png;base64,...")
	children?: string[]; // Child node IDs for folders
	parentId?: string;
	createdAt: string;
	updatedAt: string;
}

interface FileSystemState {
	nodes: Record<string, FileNode>;
	rootId: string | null;
	openFileIds: string[]; // Order of tabs
	activeFileId: string | null;

	// CRUD Operations
	createFile: (
		parentId: string | null,
		name: string,
		content?: string,
	) => string;
	createBinaryFile: (
		parentId: string | null,
		name: string,
		dataUrl: string,
	) => string;
	createFolder: (parentId: string | null, name: string) => string;
	deleteNode: (id: string) => void;
	renameNode: (id: string, newName: string) => void;
	updateFileContent: (id: string, content: string) => void;

	// Tab Management
	openFile: (id: string) => void;
	closeFile: (id: string) => void;
	setActiveFile: (id: string) => void;

	// File Operations
	moveNode: (nodeId: string, newParentId: string) => void;
	getNodePath: (nodeId: string) => string;
	findNodeByPath: (path: string) => FileNode | null;

	// Utility
	reset: () => void;
	loadState: (state: Partial<FileSystemState>) => void;
}

const initialState = {
	nodes: {},
	rootId: null,
	openFileIds: [],
	activeFileId: null,
};

export const useFileSystemStore = create<FileSystemState>((set, get) => ({
	...initialState,

	// Create a new file
	createFile: (parentId, name, content = "") => {
		const nodes = get().nodes;

		// Check for existing file with same name in same parent
		if (parentId && nodes[parentId]) {
			const parent = nodes[parentId];
			const existingChildId = (parent.children || []).find(
				(childId: string) => nodes[childId]?.name === name && nodes[childId]?.type === "file"
			);
			if (existingChildId) {
				// Update existing file instead of creating duplicate
				const now = new Date().toISOString();
				set((state) => ({
					nodes: {
						...state.nodes,
						[existingChildId]: {
							...state.nodes[existingChildId],
							content,
							updatedAt: now,
						},
					},
				}));
				return existingChildId;
			}
		}

		const id = nanoid();
		const now = new Date().toISOString();
		const parent = parentId ? nodes[parentId] : null;

		const fileNode: FileNode = {
			id,
			name,
			type: "file",
			path: parent ? `${parent.path}/${name}` : name,
			content,
			parentId: parentId || undefined,
			createdAt: now,
			updatedAt: now,
		};

		set((state) => {
			const newNodes = { ...state.nodes, [id]: fileNode };

			// Add to parent's children if parent exists
			if (parentId && state.nodes[parentId]) {
				const parent = state.nodes[parentId];
				newNodes[parentId] = {
					...parent,
					children: [...(parent.children || []), id],
					updatedAt: now,
				};
			}

			// If this is the first node (no root), set it as root's child
			if (!state.rootId && !parentId) {
				// This shouldn't happen in normal flow
				console.warn("Creating file without root - consider creating root first");
			}

			return { nodes: newNodes };
		});

		// Write to disk if File System Access API is available
		if (typeof window !== "undefined") {
			const relativePath = getRelativePath(fileNode.path);
			writeFileToDisk(relativePath, content).catch((error) => {
				console.error("Failed to write file to disk:", error);
			});
		}

		return id;
	},

	// Create a new binary file (images, fonts, etc.)
	createBinaryFile: (parentId, name, dataUrl) => {
		const nodes = get().nodes;

		// Check for existing binary file with same name in same parent
		if (parentId && nodes[parentId]) {
			const parent = nodes[parentId];
			const existingChildId = (parent.children || []).find(
				(childId: string) => nodes[childId]?.name === name && nodes[childId]?.type === "file"
			);
			if (existingChildId) {
				// Update existing file instead of creating duplicate
				const now = new Date().toISOString();
				set((state) => ({
					nodes: {
						...state.nodes,
						[existingChildId]: {
							...state.nodes[existingChildId],
							binaryContent: dataUrl,
							updatedAt: now,
						},
					},
				}));
				return existingChildId;
			}
		}

		const id = nanoid();
		const now = new Date().toISOString();
		const parent = parentId ? nodes[parentId] : null;

		const fileNode: FileNode = {
			id,
			name,
			type: "file",
			path: parent ? `${parent.path}/${name}` : name,
			isBinary: true,
			binaryContent: dataUrl,
			parentId: parentId || undefined,
			createdAt: now,
			updatedAt: now,
		};

		set((state) => {
			const newNodes = { ...state.nodes, [id]: fileNode };

			if (parentId && state.nodes[parentId]) {
				const parent = state.nodes[parentId];
				newNodes[parentId] = {
					...parent,
					children: [...(parent.children || []), id],
					updatedAt: now,
				};
			}

			return { nodes: newNodes };
		});

		return id;
	},

	// Create a new folder
	createFolder: (parentId, name) => {
		const nodes = get().nodes;

		// Check for existing folder with same name in same parent
		if (parentId && nodes[parentId]) {
			const parent = nodes[parentId];
			const existingChildId = (parent.children || []).find(
				(childId: string) => nodes[childId]?.name === name && nodes[childId]?.type === "folder"
			);
			if (existingChildId) {
				// Return existing folder ID instead of creating duplicate
				return existingChildId;
			}
		}

		const id = nanoid();
		const now = new Date().toISOString();
		const parent = parentId ? nodes[parentId] : null;

		const folderNode: FileNode = {
			id,
			name,
			type: "folder",
			path: parent ? `${parent.path}/${name}` : name,
			children: [],
			parentId: parentId || undefined,
			createdAt: now,
			updatedAt: now,
		};

		set((state) => {
			const newNodes = { ...state.nodes, [id]: folderNode };

			// Add to parent's children if parent exists
			if (parentId && state.nodes[parentId]) {
				const parent = state.nodes[parentId];
				newNodes[parentId] = {
					...parent,
					children: [...(parent.children || []), id],
					updatedAt: now,
				};
			} else if (!parentId) {
				// This is a root folder
				return { nodes: newNodes, rootId: id };
			}

			return { nodes: newNodes };
		});

		return id;
	},

	// Delete a node and all its children
	deleteNode: (id) => {
		const node = get().nodes[id];
		if (!node) return;

		const nodesToDelete = new Set<string>([id]);
		const filesToDeleteFromDisk: string[] = [];

		// Recursively collect all children
		const collectChildren = (nodeId: string) => {
			const n = get().nodes[nodeId];
			if (n?.children) {
				n.children.forEach((childId) => {
					nodesToDelete.add(childId);
					collectChildren(childId);
				});
			}
			// Collect file paths for disk deletion
			if (n?.type === "file") {
				filesToDeleteFromDisk.push(n.path);
			}
		};

		collectChildren(id);
		// Add root node if it's a file
		if (node.type === "file") {
			filesToDeleteFromDisk.push(node.path);
		}

		set((state) => {
			const newNodes = { ...state.nodes };

			// Remove all nodes
			nodesToDelete.forEach((nodeId) => {
				delete newNodes[nodeId];
			});

			// Remove from parent's children
			if (node.parentId && newNodes[node.parentId]) {
				const parent = newNodes[node.parentId];
				newNodes[node.parentId] = {
					...parent,
					children: (parent.children || []).filter((childId) => childId !== id),
					updatedAt: new Date().toISOString(),
				};
			}

			// Close any open tabs for deleted files
			const newOpenFileIds = state.openFileIds.filter(
				(fileId) => !nodesToDelete.has(fileId),
			);

			// Update active file if it was deleted
			const newActiveFileId = nodesToDelete.has(state.activeFileId || "")
				? newOpenFileIds[0] || null
				: state.activeFileId;

			return {
				nodes: newNodes,
				openFileIds: newOpenFileIds,
				activeFileId: newActiveFileId,
				rootId: id === state.rootId ? null : state.rootId,
			};
		});

		// Delete files from disk if File System Access API is available
		if (typeof window !== "undefined" && filesToDeleteFromDisk.length > 0) {
			filesToDeleteFromDisk.forEach((filePath) => {
				const relativePath = getRelativePath(filePath);
				deleteFileFromDisk(relativePath).catch((error) => {
					console.error("Failed to delete file from disk:", error);
				});
			});
		}

		// Cascade delete to resourceStore — remove any resources linked to deleted nodes
		if (typeof window !== "undefined") {
			const resourceStore = require("./resourceStore").useResourceStore;
			const { resources } = resourceStore.getState();
			const resourcesToRemove = resources.filter(
				(r: { fileNodeId?: string }) => r.fileNodeId && nodesToDelete.has(r.fileNodeId),
			);
			if (resourcesToRemove.length > 0) {
				resourceStore.setState({
					resources: resources.filter(
						(r: { fileNodeId?: string }) => !r.fileNodeId || !nodesToDelete.has(r.fileNodeId),
					),
				});
				// Sync to project.json
				queueMicrotask(() => {
					const { updateProjectJson } = require("../projectInitializer");
					updateProjectJson();
				});
			}

			// Prune stale diagnostics for deleted files
			const { useLintingStore } = require("./lintingStore");
			const currentNodes = get().nodes;
			const validFileIds = new Set(Object.keys(currentNodes));
			useLintingStore.getState().pruneDeletedFiles(validFileIds);
		}

		// Clean up empty asset folders (images/, fonts/, files/, assets/)
		if (node.parentId) {
			const currentNodes = get().nodes;
			const parent = currentNodes[node.parentId];
			const assetSubfolders = ["images", "fonts", "files"];
			if (parent && parent.type === "folder" && assetSubfolders.includes(parent.name)) {
				const isEmpty = !parent.children || parent.children.length === 0;
				if (isEmpty && parent.parentId) {
					const grandparent = currentNodes[parent.parentId];
					// Confirm grandparent is the "assets" folder before cleaning up
					if (grandparent && grandparent.name === "assets") {
						// Delete the empty subfolder
						get().deleteNode(parent.id);
						// Re-check: if assets folder is now empty, delete it too
						const refreshedNodes = get().nodes;
						const refreshedAssets = refreshedNodes[grandparent.id];
						if (refreshedAssets && (!refreshedAssets.children || refreshedAssets.children.length === 0)) {
							get().deleteNode(grandparent.id);
						}
					}
				}
			} else if (parent && parent.type === "folder" && parent.name === "assets") {
				// Direct child of assets was deleted — check if assets is now empty
				const isEmpty = !parent.children || parent.children.length === 0;
				if (isEmpty) {
					get().deleteNode(parent.id);
				}
			}
		}
	},

	// Rename a node
	renameNode: (id, newName) => {
		const node = get().nodes[id];
		if (!node) return;

		set((state) => {
			const newNodes = { ...state.nodes };
			const parent = node.parentId ? newNodes[node.parentId] : null;
			const newPath = parent ? `${parent.path}/${newName}` : newName;

			// Update the node
			newNodes[id] = {
				...node,
				name: newName,
				path: newPath,
				updatedAt: new Date().toISOString(),
			};

			// Recursively update paths of all children
			const updateChildrenPaths = (nodeId: string) => {
				const n = newNodes[nodeId];
				if (!n) return;

				if (n.children) {
					n.children.forEach((childId) => {
						const child = newNodes[childId];
						if (child) {
							newNodes[childId] = {
								...child,
								path: `${n.path}/${child.name}`,
							};
							updateChildrenPaths(childId);
						}
					});
				}
			};

			updateChildrenPaths(id);

			return { nodes: newNodes };
		});

		// If this is the root folder, sync name back to projectStore
		if (typeof window !== "undefined") {
			const projectStore = require("./projectStore").useProjectStore;
			const { projectRootId, currentProject } = projectStore.getState();
			if (id === projectRootId && currentProject.name !== newName) {
				// Update project name without triggering reverse sync back to us
				projectStore.setState({
					currentProject: {
						...currentProject,
						name: newName,
						updatedAt: new Date().toISOString(),
					},
				});
				// Sync to project.json
				queueMicrotask(() => {
					const { updateProjectJson } = require("../projectInitializer");
					updateProjectJson();
				});
			}
		}
	},

	// Update file content
	updateFileContent: (id, content) => {
		const node = get().nodes[id];
		if (!node || node.type !== "file") return;

		set((state) => ({
			nodes: {
				...state.nodes,
				[id]: {
					...node,
					content,
					updatedAt: new Date().toISOString(),
				},
			},
		}));

		// Write to disk if File System Access API is available
		if (typeof window !== "undefined") {
			const relativePath = getRelativePath(node.path);
			writeFileToDisk(relativePath, content).catch((error) => {
				console.error("Failed to write file to disk:", error);
			});
		}
	},

	// Open a file in tabs
	openFile: (id) => {
		const node = get().nodes[id];
		if (!node) return;

		set((state) => {
			// If already open, just make it active
			if (state.openFileIds.includes(id)) {
				return { activeFileId: id };
			}

			// Add to open files
			return {
				openFileIds: [...state.openFileIds, id],
				activeFileId: id,
			};
		});
	},

	// Close a file tab
	closeFile: (id) => {
		set((state) => {
			const newOpenFileIds = state.openFileIds.filter((fileId) => fileId !== id);

			// If closing the active file, switch to another tab
			let newActiveFileId = state.activeFileId;
			if (state.activeFileId === id) {
				const closedIndex = state.openFileIds.indexOf(id);
				// Try to activate the next tab, or the previous one, or null
				newActiveFileId =
					newOpenFileIds[closedIndex] ||
					newOpenFileIds[closedIndex - 1] ||
					null;
			}

			return {
				openFileIds: newOpenFileIds,
				activeFileId: newActiveFileId,
			};
		});
	},

	// Set active file
	setActiveFile: (id) => {
		const node = get().nodes[id];
		if (!node) return;

		set({ activeFileId: id });
	},

	// Move a node to a new parent
	moveNode: (nodeId, newParentId) => {
		const node = get().nodes[nodeId];
		const newParent = get().nodes[newParentId];

		if (!node || !newParent || newParent.type !== "folder") return;

		// Prevent moving a folder into itself or its children
		if (node.type === "folder") {
			let current = newParent;
			while (current) {
				if (current.id === nodeId) return; // Circular reference
				current = current.parentId
					? get().nodes[current.parentId]
					: (null as any);
			}
		}

		set((state) => {
			const newNodes = { ...state.nodes };
			const now = new Date().toISOString();

			// Remove from old parent
			if (node.parentId && newNodes[node.parentId]) {
				const oldParent = newNodes[node.parentId];
				newNodes[node.parentId] = {
					...oldParent,
					children: (oldParent.children || []).filter((id) => id !== nodeId),
					updatedAt: now,
				};
			}

			// Add to new parent
			newNodes[newParentId] = {
				...newParent,
				children: [...(newParent.children || []), nodeId],
				updatedAt: now,
			};

			// Update node's parent and path
			const newPath = `${newParent.path}/${node.name}`;
			newNodes[nodeId] = {
				...node,
				parentId: newParentId,
				path: newPath,
				updatedAt: now,
			};

			// Recursively update paths of all children
			const updateChildrenPaths = (currentNodeId: string) => {
				const n = newNodes[currentNodeId];
				if (!n || !n.children) return;

				n.children.forEach((childId) => {
					const child = newNodes[childId];
					if (child) {
						newNodes[childId] = {
							...child,
							path: `${n.path}/${child.name}`,
						};
						updateChildrenPaths(childId);
					}
				});
			};

			updateChildrenPaths(nodeId);

			return { nodes: newNodes };
		});
	},

	// Get full path of a node
	getNodePath: (nodeId) => {
		const node = get().nodes[nodeId];
		return node?.path || "";
	},

	// Find node by path
	findNodeByPath: (path) => {
		const nodes = get().nodes;
		return Object.values(nodes).find((node) => node.path === path) || null;
	},

	// Reset to initial state (in-memory only).
	// Per-project DBs are preserved so each project can be restored independently.
	// Call clearFileSystem() explicitly only when permanently deleting a project.
	reset: () => {
		set(initialState);
	},

	// Load state (for persistence)
	loadState: (state) => {
		set((current) => ({ ...current, ...state }));
	},
}));

// Auto-save integration with debouncing
let saveTimeout: NodeJS.Timeout | null = null;

if (typeof window !== "undefined" && isIndexedDBAvailable()) {
	// Set the current project ID before loading so we read from the correct
	// per-project IndexedDB (not the shared legacy DB).
	try {
		const stored = localStorage.getItem("nugenpyforge-project");
		if (stored) {
			const parsed = JSON.parse(stored);
			const projectId = parsed?.state?.currentProject?.id as string | undefined;
			if (projectId) {
				setCurrentProjectId(projectId);
			}
		}
	} catch {
		// Non-critical — fall back to legacy DB if project ID unavailable
	}

	// Restore the file system from IndexedDB so recent projects can be re-opened
	loadFileSystem().then((saved) => {
		if (saved.rootId) {
			useFileSystemStore.getState().loadState(saved as Partial<FileSystemState>);

			// Re-rehydrate resource dataUrls now that IndexedDB nodes are available.
			// The resourceStore's onRehydrateStorage runs before this async load
			// completes, so dataUrls are empty at that point — fix them here.
			const nodes = useFileSystemStore.getState().nodes;
			// eslint-disable-next-line @typescript-eslint/no-require-imports
			const { useResourceStore } = require("./resourceStore");
			const resourceStore = useResourceStore.getState();
			if (resourceStore.resources.some((r: { dataUrl: string }) => !r.dataUrl)) {
				const restored = resourceStore.resources.map((r: { dataUrl: string; fileNodeId?: string }) => {
					if (r.dataUrl) return r;
					if (r.fileNodeId && nodes[r.fileNodeId]) {
						return { ...r, dataUrl: nodes[r.fileNodeId].binaryContent || "" };
					}
					return r;
				});
				useResourceStore.setState({ resources: restored });
			}
		}
	}).catch((err: unknown) =>
		console.error("Failed to load file system on startup:", err)
	);

	// Subscribe to changes and save with debouncing
	// Guard against duplicate subscriptions during HMR
	if ((globalThis as any).__fsStoreUnsub) {
		(globalThis as any).__fsStoreUnsub();
	}
	(globalThis as any).__fsStoreUnsub = useFileSystemStore.subscribe((state) => {
		// Clear existing timeout
		if (saveTimeout) {
			clearTimeout(saveTimeout);
		}

		// Set new timeout for debounced save (500ms)
		saveTimeout = setTimeout(() => {
			saveFileSystem({
				nodes: state.nodes,
				rootId: state.rootId,
				openFileIds: state.openFileIds,
				activeFileId: state.activeFileId,
			}).catch((error) => {
				console.error("Failed to auto-save file system:", error);
			});
		}, 500);
	});

	// Save before page unload
	window.addEventListener("beforeunload", () => {
		const state = useFileSystemStore.getState();
		// Synchronous save attempt (may not complete, but we try)
		saveFileSystem({
			nodes: state.nodes,
			rootId: state.rootId,
			openFileIds: state.openFileIds,
			activeFileId: state.activeFileId,
		});

		// Persist project metadata + widget snapshot to recentProjects (localStorage).
		// localStorage writes are synchronous, so this reliably completes before unload.
		try {
			const { useProjectStore } = require("./projectStore");
			const { useWidgetStore } = require("./widgetStore");
			const widgets = useWidgetStore.getState().widgets;
			useProjectStore.getState().saveProject(widgets);
		} catch {
			// Non-critical — project may already be saved
		}
	});

	// `visibilitychange`→hidden fires more reliably than `beforeunload` (incl.
	// tab switches, mobile, app backgrounding), so flush the pending debounced
	// save immediately rather than risk losing edits inside the 500ms window.
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState !== "hidden") return;
		if (saveTimeout) {
			clearTimeout(saveTimeout);
			saveTimeout = null;
		}
		const state = useFileSystemStore.getState();
		saveFileSystem({
			nodes: state.nodes,
			rootId: state.rootId,
			openFileIds: state.openFileIds,
			activeFileId: state.activeFileId,
		}).catch(() => { /* non-critical */ });
		try {
			const { useProjectStore } = require("./projectStore");
			const { useWidgetStore } = require("./widgetStore");
			useProjectStore.getState().saveProject(useWidgetStore.getState().widgets);
		} catch { /* non-critical */ }
	});
}
