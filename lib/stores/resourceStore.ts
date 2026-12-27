// Resource Store - Centralized asset management for images, fonts, and other resources
import { create } from "zustand";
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

	importResources: (files: File[], basePath?: string) => Promise<string[]>;

	/** List the open project's assets. `names` maps a path to the file's original name. */
	loadFromProject: (names?: Record<string, string>) => void;

	// Search and Filter
	getResourcesByType: (type: ResourceType) => Resource[];
	searchResources: (query: string) => Resource[];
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

export const useResourceStore = create<ResourceState>((set, get) => ({
	resources: [],

	addResource: async (file: File, type: ResourceType, path?: string) => {
		const dataUrl = await fileToDataURL(file);

		// Re-importing a file replaces it, but a different file whose name happens to
		// sanitize to the same path gets a path of its own.
		const wanted = path || `assets/${type}s/${sanitizeFilename(file.name)}`;
		const [, stem, extension] = wanted.match(/^(.*?)(\.[^./]*)?$/) ?? [wanted, wanted, ""];
		let resourcePath = wanted;
		for (let n = 2; get().resources.some((r) => r.path === resourcePath && r.name !== file.name); n++) {
			resourcePath = `${stem}_${n}${extension ?? ""}`;
		}
		const sanitizedName = resourcePath.slice(resourcePath.lastIndexOf("/") + 1);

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

	loadFromProject: (names = {}) => {
		const { nodes } = useFileSystemStore.getState();
		const root = nodes[useProjectStore.getState().projectRootId ?? ""];
		const assets = root?.children?.find((id) => nodes[id]?.name === "assets");
		const resources: Resource[] = [];

		const visit = (id: string) => {
			const node = nodes[id];
			if (!node) return;
			node.children?.forEach(visit);
			if (!node.isBinary || !node.binaryContent) return;
			const path = node.path.slice(root.path.length + 1);
			const [header, data = ""] = node.binaryContent.split(",", 2);
			resources.push({
				id: node.id,
				name: names[path] ?? node.name,
				type: path.startsWith("assets/images/")
					? "image"
					: path.startsWith("assets/fonts/")
						? "font"
						: "file",
				path,
				dataUrl: node.binaryContent,
				size: Math.floor((data.length * 3) / 4) - (data.match(/=*$/)?.[0].length ?? 0),
				mimeType: header.match(/^data:([^;]*)/)?.[1] ?? "",
				fileNodeId: node.id,
				createdAt: node.createdAt,
				updatedAt: node.updatedAt,
			});
		};
		if (assets) visit(assets);
		set({ resources });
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
}));

// Drop resources whose file was deleted, or whose project was closed.
useFileSystemStore.subscribe((state, previous) => {
	if (state.nodes === previous.nodes) return;
	const { resources } = useResourceStore.getState();
	const remaining = resources.filter((r) => !r.fileNodeId || state.nodes[r.fileNodeId]);
	if (remaining.length !== resources.length) useResourceStore.setState({ resources: remaining });
});
