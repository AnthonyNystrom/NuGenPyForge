import JSZip from "jszip";
import { useFileSystemStore } from "./stores/fileSystemStore";
import { useProjectStore } from "./stores/projectStore";
import { parseJson } from "./projectFiles";
import { gatherProjectFiles } from "./projectInitializer";
import { importLegacyProject, importProjectFiles, type ImportedFile } from "./projectLifecycle";
import { requirementsFor } from "./requirements";
import type { Project } from "./types";
import { flushCurrentForm } from "./widgetSync";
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
	flushCurrentForm();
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

	if (!zip.file("requirements.txt")) {
		const requirements = requirementsFor(gatherProjectFiles());
		if (requirements) zip.file("requirements.txt", `${requirements}\n`);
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

/** Read a .zip export (or any zipped Python project) and open it as a new project. */
async function importProjectFromZip(file: File): Promise<void> {
	const zip = await JSZip.loadAsync(file);
	const entries = Object.values(zip.files).filter(
		({ dir, name }) =>
			!dir &&
			!name.startsWith("__MACOSX/") &&
			!name.endsWith(".DS_Store") &&
			!name.split("/").includes(".."),
	);
	if (entries.length === 0) throw new Error("The archive contains no files.");

	// Zipping a project's folder, rather than exporting it, puts everything one level down.
	const top = entries[0].name.split("/")[0] + "/";
	const prefix = entries.every((e) => e.name.startsWith(top)) && top !== ".ngpf/" ? top : "";

	const files: ImportedFile[] = await Promise.all(
		entries.map(async (entry) => {
			const path = entry.name.slice(prefix.length);
			const mime = binaryMimeFor(path);
			return mime
				? { path, binaryContent: `data:${mime};base64,${await entry.async("base64")}` }
				: { path, content: await entry.async("text") };
		}),
	);
	await importProjectFiles(file.name.replace(/\.zip$/i, ""), files);
}

/** Import a project file, detecting its type. Reports problems to the user itself. */
export async function importProject(file: File): Promise<boolean> {
	try {
		if (/\.zip$/i.test(file.name)) {
			await importProjectFromZip(file);
			return true;
		}
		if (/\.json$/i.test(file.name)) {
			const project = parseJson<Project>(await file.text());
			if (!Array.isArray(project?.widgets)) throw new Error("Not a NuGenPyForge project file.");
			await importLegacyProject(project);
			return true;
		}
		throw new Error("Please choose a .zip or .ngpf.json file.");
	} catch (error) {
		console.error("Failed to import project:", error);
		toast.error(`Import failed: ${error instanceof Error ? error.message : "the file could not be read."}`);
		return false;
	}
}
