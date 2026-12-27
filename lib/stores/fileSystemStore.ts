import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";
import { toast } from "@/components/ui/Toast";
import { saveFileSystem, isIndexedDBAvailable } from "../fileSystemPersistence";
import {
	createFolderOnDisk,
	deleteFileFromDisk,
	getRelativePath,
	writeFileToDisk,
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

/** Files at or below a node, in a given snapshot of the tree. */
function filesUnder(nodes: Record<string, FileNode>, id: string): FileNode[] {
	const node = nodes[id];
	if (!node) return [];
	if (node.type === "file") return [node];
	return (node.children ?? []).flatMap((childId) => filesUnder(nodes, childId));
}

/** Replay a rename or move on disk: write the files at their new paths, drop the old ones. */
function relocateOnDisk(before: FileNode[], after: FileNode[]): void {
	const kept = new Set(after.map((f) => getRelativePath(f.path)));
	for (const file of after) writeFileToDisk(getRelativePath(file.path), file);
	for (const file of before) {
		const path = getRelativePath(file.path);
		if (!kept.has(path)) deleteFileFromDisk(path);
	}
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
				(childId: string) => nodes[childId]?.name === name && nodes[childId]?.type === "file",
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
							isBinary: undefined,
							binaryContent: undefined,
							updatedAt: now,
						},
					},
				}));
				writeFileToDisk(getRelativePath(nodes[existingChildId].path), { content });
				return existingChildId;
			}
		}

		const id = uuidv4();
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

		writeFileToDisk(getRelativePath(fileNode.path), { content });
		return id;
	},

	// Create a new binary file (images, fonts, etc.)
	createBinaryFile: (parentId, name, dataUrl) => {
		const nodes = get().nodes;

		// Check for existing binary file with same name in same parent
		if (parentId && nodes[parentId]) {
			const parent = nodes[parentId];
			const existingChildId = (parent.children || []).find(
				(childId: string) => nodes[childId]?.name === name && nodes[childId]?.type === "file",
			);
			if (existingChildId) {
				// Update existing file instead of creating duplicate
				const now = new Date().toISOString();
				set((state) => ({
					nodes: {
						...state.nodes,
						[existingChildId]: {
							...state.nodes[existingChildId],
							content: undefined,
							isBinary: true,
							binaryContent: dataUrl,
							updatedAt: now,
						},
					},
				}));
				writeFileToDisk(getRelativePath(nodes[existingChildId].path), { binaryContent: dataUrl });
				return existingChildId;
			}
		}

		const id = uuidv4();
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

		writeFileToDisk(getRelativePath(fileNode.path), { binaryContent: dataUrl });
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

		const id = uuidv4();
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

		if (parentId) createFolderOnDisk(getRelativePath(folderNode.path));
		return id;
	},

	// Delete a node and all its children
	deleteNode: (id) => {
		const node = get().nodes[id];
		if (!node) return;

		const nodesToDelete = new Set<string>([id]);
		const deletedFiles = filesUnder(get().nodes, id);

		const collectChildren = (nodeId: string) => {
			for (const childId of get().nodes[nodeId]?.children ?? []) {
				nodesToDelete.add(childId);
				collectChildren(childId);
			}
		};
		collectChildren(id);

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

		for (const file of deletedFiles) deleteFileFromDisk(getRelativePath(file.path));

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
		if (!node || node.name === newName) return;
		const before = filesUnder(get().nodes, id);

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

		// Renaming the root only changes the display name, not where files live on disk.
		if (node.parentId) relocateOnDisk(before, filesUnder(get().nodes, id));
	},

	// Update file content
	updateFileContent: (id, content) => {
		const node = get().nodes[id];
		if (!node || node.type !== "file" || node.content === content) return;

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

		writeFileToDisk(getRelativePath(node.path), { content });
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
					: (null as unknown as FileNode);
			}
		}
		const before = filesUnder(get().nodes, nodeId);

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

		relocateOnDisk(before, filesUnder(get().nodes, nodeId));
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
	reset: () => {
		set(initialState);
	},

	// Load state (for persistence)
	loadState: (state) => {
		set((current) => ({ ...current, ...state }));
	},
}));

// ── Auto-save ───────────────────────────────────────────────────────────────

let saveTimeout: ReturnType<typeof setTimeout> | null = null;
let saveFailed = false;

/** Write the open project's files to IndexedDB now, instead of after the debounce. Returns whether that worked. */
export async function persistFileSystem(): Promise<boolean> {
	if (saveTimeout) clearTimeout(saveTimeout);
	saveTimeout = null;

	const { nodes, rootId, openFileIds, activeFileId } = useFileSystemStore.getState();
	// Never store an empty tree: that is a project being closed, not a project without files.
	if (!rootId || !nodes[rootId]) return true;

	try {
		await saveFileSystem({ nodes, rootId, openFileIds, activeFileId });
		saveFailed = false;
		return true;
	} catch (error) {
		console.error("Failed to save project files:", error);
		if (!saveFailed) {
			toast.error("Your changes could not be saved in this browser. Export the project to keep them.");
		}
		saveFailed = true;
		return false;
	}
}

if (typeof window !== "undefined" && isIndexedDBAvailable()) {
	// Guard against duplicate subscriptions during HMR
	const hot = globalThis as typeof globalThis & { __fsStoreUnsub?: () => void };
	hot.__fsStoreUnsub?.();
	hot.__fsStoreUnsub = useFileSystemStore.subscribe(() => {
		if (saveTimeout) clearTimeout(saveTimeout);
		saveTimeout = setTimeout(persistFileSystem, 500);
	});
}
