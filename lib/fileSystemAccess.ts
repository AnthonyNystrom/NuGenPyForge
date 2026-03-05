// File System Access API helpers for writing/reading files to disk

/**
 * Check if the File System Access API is supported in this browser
 */
export function isFileSystemAccessSupported(): boolean {
	return typeof window !== "undefined" && "showOpenFilePicker" in window;
}

/**
 * Get the relative path by stripping the project root folder prefix.
 * FileNode paths are like "MyProject/src/main.py" — this returns "src/main.py".
 */
export function getRelativePath(path: string): string {
	const parts = path.split("/");
	if (parts.length <= 1) return path;
	return parts.slice(1).join("/");
}

/**
 * Write a file to disk using the File System Access API.
 * Only works if the user has granted directory access via showDirectoryPicker.
 */
export async function writeFileToDisk(
	relativePath: string,
	content: string,
): Promise<void> {
	if (!isFileSystemAccessSupported()) return;

	try {
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		const { useProjectStore } = require("./stores/projectStore");
		const { directoryHandle } = useProjectStore.getState();

		if (!directoryHandle) return;

		const parts = relativePath.split("/");
		const fileName = parts.pop()!;
		let dirHandle: FileSystemDirectoryHandle = directoryHandle;

		for (const part of parts) {
			if (!part) continue;
			dirHandle = await dirHandle.getDirectoryHandle(part, { create: true });
		}

		const fileHandle = await dirHandle.getFileHandle(fileName, { create: true });
		const writable = await fileHandle.createWritable();
		await writable.write(content);
		await writable.close();
	} catch (error) {
		// Non-critical — in-memory state is the source of truth
		console.error("Failed to write file to disk:", error);
	}
}

/**
 * Read a file from disk using the File System Access API.
 */
export async function readFileFromDisk(
	relativePath: string,
): Promise<string | null> {
	if (!isFileSystemAccessSupported()) return null;

	try {
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		const { useProjectStore } = require("./stores/projectStore");
		const { directoryHandle } = useProjectStore.getState();

		if (!directoryHandle) return null;

		const parts = relativePath.split("/");
		const fileName = parts.pop()!;
		let dirHandle: FileSystemDirectoryHandle = directoryHandle;

		for (const part of parts) {
			if (!part) continue;
			dirHandle = await dirHandle.getDirectoryHandle(part);
		}

		const fileHandle = await dirHandle.getFileHandle(fileName);
		const file = await fileHandle.getFile();
		return await file.text();
	} catch {
		return null;
	}
}

/**
 * Delete a file from disk using the File System Access API.
 */
export async function deleteFileFromDisk(
	relativePath: string,
): Promise<void> {
	if (!isFileSystemAccessSupported()) return;

	try {
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		const { useProjectStore } = require("./stores/projectStore");
		const { directoryHandle } = useProjectStore.getState();

		if (!directoryHandle) return;

		const parts = relativePath.split("/");
		const fileName = parts.pop()!;
		let dirHandle: FileSystemDirectoryHandle = directoryHandle;

		for (const part of parts) {
			if (!part) continue;
			dirHandle = await dirHandle.getDirectoryHandle(part);
		}

		await dirHandle.removeEntry(fileName);
	} catch {
		// Non-critical — file may not exist on disk
	}
}
