import JSZip from "jszip";
import { useFileSystemStore } from "./stores/fileSystemStore";
import { useProjectStore } from "./stores/projectStore";
import { initializeProjectFileSystem } from "./projectInitializer";
import { toast } from "@/components/ui/Toast";

/** Binary file extensions → MIME type. Used so import preserves bytes (base64)
 *  rather than reading them as text (which corrupts images/fonts). */
const BINARY_MIME: Record<string, string> = {
	png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif",
	bmp: "image/bmp", webp: "image/webp", ico: "image/x-icon", tiff: "image/tiff",
	icns: "image/icns",
	ttf: "font/ttf", otf: "font/otf", woff: "font/woff", woff2: "font/woff2",
	eot: "application/vnd.ms-fontobject",
	pdf: "application/pdf", zip: "application/zip",
	mp3: "audio/mpeg", wav: "audio/wav", ogg: "audio/ogg",
	mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm",
};
function binaryMimeFor(name: string): string | null {
	const ext = name.split(".").pop()?.toLowerCase() || "";
	return BINARY_MIME[ext] ?? null;
}

/**
 * Export project as ZIP file with full folder structure
 */
export async function exportProjectAsZip(): Promise<void> {
	const { nodes, rootId } = useFileSystemStore.getState();
	const { currentProject } = useProjectStore.getState();

	if (!rootId || !nodes[rootId]) {
		toast.error("No project to export. Please create a project first.");
		return;
	}

	const zip = new JSZip();
	const rootNode = nodes[rootId];

	// Recursively add files and folders to zip
	function addNodeToZip(nodeId: string, zipFolder: JSZip): void {
		const node = nodes[nodeId];
		if (!node) return;

		if (node.type === "file") {
			// Binary resources (images, fonts) store bytes in `binaryContent` as a
			// base64 data URL — decode and add as binary, not as empty text.
			if (node.isBinary && node.binaryContent) {
				const b64 = node.binaryContent.split(";base64,")[1] || "";
				zipFolder.file(node.name, b64, { base64: true });
			} else {
				zipFolder.file(node.name, node.content || "");
			}
		} else if (node.type === "folder") {
			// Create folder and recurse for children
			const folder = zipFolder.folder(node.name);
			if (folder && node.children) {
				node.children.forEach((childId) => addNodeToZip(childId, folder));
			}
		}
	}

	// Add all children of root to zip (don't include root folder itself)
	if (rootNode.children) {
		rootNode.children.forEach((childId) => {
			const childNode = nodes[childId];
			if (childNode.type === "file") {
				if (childNode.isBinary && childNode.binaryContent) {
					const b64 = childNode.binaryContent.split(";base64,")[1] || "";
					zip.file(childNode.name, b64, { base64: true });
				} else {
					zip.file(childNode.name, childNode.content || "");
				}
			} else if (childNode.type === "folder") {
				const folder = zip.folder(childNode.name);
				if (folder && childNode.children) {
					childNode.children.forEach((grandchildId) =>
						addNodeToZip(grandchildId, folder),
					);
				}
			}
		});
	}

	// Generate zip and download
	try {
		const blob = await zip.generateAsync({ type: "blob" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${currentProject.name.replace(/\s+/g, "_")}.zip`;
		a.click();
		URL.revokeObjectURL(url);
	} catch (error) {
		console.error("Failed to generate zip:", error);
		toast.error("Failed to export project. Please try again.");
	}
}

/**
 * Export project as legacy .ngpf.json format (backward compatibility)
 */
export function exportProjectAsLegacyJSON(): void {
	const { currentProject, exportProjectJSON } = useProjectStore.getState();
	const { widgets } = require("./stores/widgetStore").useWidgetStore.getState();

	const json = exportProjectJSON(widgets);
	const blob = new Blob([json], { type: "application/json" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = `${currentProject.name.replace(/\s+/g, "_")}.ngpf.json`;
	a.click();
	URL.revokeObjectURL(url);
}

/**
 * Import project from ZIP file
 */
export async function importProjectFromZip(file: File): Promise<boolean> {
	try {
		const zip = await JSZip.loadAsync(file);
		const { createFolder, createFile, createBinaryFile } = useFileSystemStore.getState();
		const { setProjectRootId } = useProjectStore.getState();

		// Create root folder with project name
		const projectName = file.name.replace(".zip", "");
		const rootId = createFolder(null, projectName);

		// Track folder IDs by path for proper nesting
		const folderMap = new Map<string, string>();
		folderMap.set("", rootId); // Root path maps to rootId

		// Sort entries to ensure folders are created before their contents
		const entries = Object.keys(zip.files).sort();

		// First pass: create all folders
		for (const path of entries) {
			const zipEntry = zip.files[path];
			if (zipEntry.dir) {
				const pathParts = path.split("/").filter(Boolean);
				let currentPath = "";
				let parentId = rootId;

				for (const part of pathParts) {
					const previousPath = currentPath;
					currentPath = currentPath ? `${currentPath}/${part}` : part;

					if (!folderMap.has(currentPath)) {
						parentId = folderMap.get(previousPath) || rootId;
						const folderId = createFolder(parentId, part);
						folderMap.set(currentPath, folderId);
						parentId = folderId;
					} else {
						parentId = folderMap.get(currentPath)!;
					}
				}
			}
		}

		// Second pass: create all files
		for (const path of entries) {
			const zipEntry = zip.files[path];
			if (!zipEntry.dir) {
				const pathParts = path.split("/").filter(Boolean);
				const fileName = pathParts.pop();
				const folderPath = pathParts.join("/");
				const parentId = folderMap.get(folderPath) || rootId;

				if (fileName) {
					const mime = binaryMimeFor(fileName);
					if (mime) {
						// Preserve binary bytes via a base64 data URL (mirrors how
						// the Resource Manager stores images/fonts).
						const b64 = await zipEntry.async("base64");
						createBinaryFile(parentId, fileName, `data:${mime};base64,${b64}`);
					} else {
						const content = await zipEntry.async("text");
						createFile(parentId, fileName, content);
					}
				}
			}
		}

		// Set as current project
		setProjectRootId(rootId);

		// Open Designer and main.py if they exist
		const { nodes, findNodeByPath, openFile } = useFileSystemStore.getState();
		const rootNode = nodes[rootId];

		// Try to open main form .ngpf file (visual canvas)
		// First try MainWindow.ngpf (new format), then Designer.ngpf (legacy)
		let designerNode = findNodeByPath(`${rootNode.path}/MainWindow.ngpf`);
		if (!designerNode) {
			designerNode = findNodeByPath(`${rootNode.path}/Designer.ngpf`);
		}

		// If no designer file exists, create MainWindow.ngpf
		if (!designerNode) {
			const designerFileId = createFile(rootId, "MainWindow.ngpf", "");
			designerNode = nodes[designerFileId];
		}

		if (designerNode) {
			openFile(designerNode.id);
		}

		// Try to open main.py
		const mainPyPath = `${rootNode.path}/main.py`;
		const mainPyNode = findNodeByPath(mainPyPath);
		if (mainPyNode) {
			openFile(mainPyNode.id);
		}

		return true;
	} catch (error) {
		console.error("Failed to import zip:", error);
		return false;
	}
}

/**
 * Import project from legacy .ngpf.json or .pydesign.json format
 */
export function importProjectFromLegacyJSON(json: string): boolean {
	try {
		const { importProjectJSON } = useProjectStore.getState();
		const project = importProjectJSON(json);

		if (!project) {
			return false;
		}

		// Load widgets and initialize file system
		const { loadWidgets } = require("./stores/widgetStore").useWidgetStore.getState();
		loadWidgets(project.widgets);

		// Initialize project file system with loaded widgets
		initializeProjectFileSystem();

		return true;
	} catch (error) {
		console.error("Failed to import legacy JSON:", error);
		return false;
	}
}

/**
 * Universal import handler - auto-detects file type
 */
export async function importProject(file: File): Promise<boolean> {
	if (file.name.endsWith(".zip")) {
		return await importProjectFromZip(file);
	} else if (file.name.endsWith(".ngpf.json") || file.name.endsWith(".pydesign.json")) {
		// Support both new .ngpf.json and legacy .pydesign.json formats
		const reader = new FileReader();
		return new Promise((resolve) => {
			reader.onload = (event) => {
				const json = event.target?.result as string;
				const success = importProjectFromLegacyJSON(json);
				resolve(success);
			};
			reader.onerror = () => resolve(false);
			reader.readAsText(file);
		});
	} else {
		toast.error("Unsupported file format. Please use .zip, .ngpf.json, or .pydesign.json files.");
		return false;
	}
}
