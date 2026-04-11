// Resource Store - Centralized asset management for images, fonts, and other resources
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useFileSystemStore } from "./fileSystemStore";
import { useProjectStore } from "./projectStore";

export type ResourceType = "image" | "font" | "file";

export interface Resource {
	id: string;
	name: string;
	type: ResourceType;
	path: string; // Relative path in project (e.g., "assets/images/logo.png")
	dataUrl: string; // Base64 data URL for browser preview
	size: number; // File size in bytes
	mimeType: string;
	fileNodeId?: string; // Links to FileSystemStore node
	createdAt: string;
	updatedAt: string;
}

interface ResourceState {
	resources: Resource[];

	// CRUD Operations
	addResource: (
		file: File,
		type: ResourceType,
		path?: string,
	) => Promise<string>; // Returns resource ID
	updateResource: (id: string, updates: Partial<Resource>) => void;
	deleteResource: (id: string) => void;
	getResource: (id: string) => Resource | undefined;
	getResourceByPath: (path: string) => Resource | undefined;

	// Bulk Operations
	importResources: (files: File[], basePath?: string) => Promise<string[]>;
	exportResources: () => Blob; // Export all resources as ZIP
	clearResources: () => void;

	// Search and Filter
	getResourcesByType: (type: ResourceType) => Resource[];
	searchResources: (query: string) => Resource[];

	// File System Sync
	syncResourcesToFileSystem: () => void;
}

/**
 * Convert File to base64 data URL
 */
async function fileToDataURL(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result as string);
		reader.onerror = reject;
		reader.readAsDataURL(file);
	});
}

/**
 * Generate a unique resource ID
 */
function generateResourceId(): string {
	return `res_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Sanitize filename for safe path usage
 */
function sanitizeFilename(filename: string): string {
	return filename
		.replace(/[^a-z0-9._-]/gi, "_")
		.replace(/_{2,}/g, "_")
		.toLowerCase();
}

/**
 * Ensure the assets folder structure exists in FileSystemStore.
 * Returns the folder ID for the given resource type (e.g., assets/images/).
 */
function ensureAssetFolder(type: ResourceType): string | null {
	const { projectRootId } = useProjectStore.getState();
	const { nodes, createFolder, findNodeByPath } = useFileSystemStore.getState();

	if (!projectRootId || !nodes[projectRootId]) return null;

	const rootNode = nodes[projectRootId];

	// Ensure "assets" folder exists
	const assetsPath = `${rootNode.path}/assets`;
	let assetsNode = findNodeByPath(assetsPath);
	if (!assetsNode) {
		const assetsId = createFolder(projectRootId, "assets");
		assetsNode = useFileSystemStore.getState().nodes[assetsId];
	}

	if (!assetsNode) return null;

	// Ensure type subfolder exists (e.g., "images", "fonts", "files")
	const subfolderName = `${type}s`;
	const subfolderPath = `${assetsPath}/${subfolderName}`;
	let subfolderNode = useFileSystemStore.getState().findNodeByPath(subfolderPath);
	if (!subfolderNode) {
		const subfolderId = createFolder(assetsNode.id, subfolderName);
		subfolderNode = useFileSystemStore.getState().nodes[subfolderId];
	}

	return subfolderNode?.id || null;
}

export const useResourceStore = create<ResourceState>()(
	persist(
	(set, get) => ({
	resources: [],

	addResource: async (file: File, type: ResourceType, path?: string) => {
		const dataUrl = await fileToDataURL(file);

		// Generate path if not provided
		const sanitizedName = sanitizeFilename(file.name);
		const resourcePath =
			path || `assets/${type}s/${sanitizedName}`;

		// Check for existing resource with same path
		const existing = get().resources.find((r) => r.path === resourcePath);
		if (existing) {
			// Update existing resource instead of creating duplicate
			const folderId = ensureAssetFolder(type);
			let fileNodeId = existing.fileNodeId;
			if (folderId) {
				const { createBinaryFile } = useFileSystemStore.getState();
				fileNodeId = createBinaryFile(folderId, sanitizedName, dataUrl);
			}

			set((state) => ({
				resources: state.resources.map((r) =>
					r.id === existing.id
						? {
								...r,
								dataUrl,
								size: file.size,
								mimeType: file.type,
								fileNodeId,
								updatedAt: new Date().toISOString(),
						  }
						: r,
				),
			}));

			return existing.id;
		}

		// New resource
		const id = generateResourceId();

		// Sync to FileSystemStore as a binary file
		let fileNodeId: string | undefined;
		const folderId = ensureAssetFolder(type);
		if (folderId) {
			const { createBinaryFile } = useFileSystemStore.getState();
			fileNodeId = createBinaryFile(folderId, sanitizedName, dataUrl);
		}

		const resource: Resource = {
			id,
			name: file.name,
			type,
			path: resourcePath,
			dataUrl,
			size: file.size,
			mimeType: file.type,
			fileNodeId,
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		};

		set((state) => ({
			resources: [...state.resources, resource],
		}));

		return id;
	},

	updateResource: (id: string, updates: Partial<Resource>) => {
		set((state) => ({
			resources: state.resources.map((resource) =>
				resource.id === id
					? {
							...resource,
							...updates,
							updatedAt: new Date().toISOString(),
					  }
					: resource,
			),
		}));
	},

	deleteResource: (id: string) => {
		// Delete from FileSystemStore if linked
		const resource = get().resources.find((r) => r.id === id);
		if (resource?.fileNodeId) {
			useFileSystemStore.getState().deleteNode(resource.fileNodeId);
		}

		set((state) => ({
			resources: state.resources.filter((r) => r.id !== id),
		}));
	},

	getResource: (id: string) => {
		return get().resources.find((resource) => resource.id === id);
	},

	getResourceByPath: (path: string) => {
		return get().resources.find((resource) => resource.path === path);
	},

	importResources: async (files: File[], basePath = "assets") => {
		const ids: string[] = [];

		for (const file of files) {
			// Determine type from MIME type
			let type: ResourceType = "file";
			if (file.type.startsWith("image/")) {
				type = "image";
			} else if (file.type.startsWith("font/") || file.name.match(/\.(ttf|otf|woff|woff2)$/i)) {
				type = "font";
			}

			const sanitizedName = sanitizeFilename(file.name);
			const path = `${basePath}/${type}s/${sanitizedName}`;

			const id = await get().addResource(file, type, path);
			ids.push(id);
		}

		return ids;
	},

	exportResources: () => {
		// Export resources as JSON blob for project export
		const resources = get().resources;
		const json = JSON.stringify(resources, null, 2);
		return new Blob([json], { type: "application/json" });
	},

	clearResources: () => {
		set({ resources: [] });
	},

	getResourcesByType: (type: ResourceType) => {
		return get().resources.filter((resource) => resource.type === type);
	},

	searchResources: (query: string) => {
		const lowerQuery = query.toLowerCase();
		return get().resources.filter(
			(resource) =>
				resource.name.toLowerCase().includes(lowerQuery) ||
				resource.path.toLowerCase().includes(lowerQuery),
		);
	},

	syncResourcesToFileSystem: () => {
		const resources = get().resources;
		const { createBinaryFile, findNodeByPath } = useFileSystemStore.getState();
		const { projectRootId } = useProjectStore.getState();
		const nodes = useFileSystemStore.getState().nodes;

		if (!projectRootId || !nodes[projectRootId]) return;
		const rootNode = nodes[projectRootId];

		const updatedResources: Resource[] = [];

		for (const resource of resources) {
			// Check if already synced
			const fullPath = `${rootNode.path}/${resource.path}`;
			const existingNode = findNodeByPath(fullPath);
			if (existingNode) {
				updatedResources.push({ ...resource, fileNodeId: existingNode.id });
				continue;
			}

			// Create the file in FileSystemStore
			const folderId = ensureAssetFolder(resource.type);
			if (folderId) {
				const sanitizedName = sanitizeFilename(resource.name);
				const fileNodeId = createBinaryFile(folderId, sanitizedName, resource.dataUrl);
				updatedResources.push({ ...resource, fileNodeId });
			} else {
				updatedResources.push(resource);
			}
		}

		set({ resources: updatedResources });
	},
}),
	{
		name: "nugenpyforge-resources",
		partialize: (state) => ({
			// Strip dataUrl from localStorage to avoid QuotaExceededError.
			// The dataUrl is reconstructed from FileSystemStore on rehydration.
			resources: state.resources.map((r: Resource) => ({
				...r,
				dataUrl: "",
			})),
		}),
		onRehydrateStorage: () => {
			return (state) => {
				if (!state) return;
				// Reconstruct dataUrl from FileSystemStore binary files
				const { nodes } = useFileSystemStore.getState();
				const restored = state.resources.map((r: Resource) => {
					if (r.dataUrl) return r; // Already has data
					if (r.fileNodeId && nodes[r.fileNodeId]) {
						const node = nodes[r.fileNodeId];
						return { ...r, dataUrl: node.binaryContent || "" };
					}
					return r;
				});
				useResourceStore.setState({ resources: restored });
			};
		},
	},
));
