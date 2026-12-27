// Mirrors project files to a real folder through the File System Access API.
// In-memory state (persisted to IndexedDB) stays the source of truth.

let projectDirectory: FileSystemDirectoryHandle | null = null;

// Disk operations run one at a time and in order, so a later save of a file can
// never be overtaken by an earlier one, or by the delete half of a rename.
let queue: Promise<void> = Promise.resolve();

/** Folder the current project mirrors to, or null to keep it in the browser only. */
export function setProjectDirectory(handle: FileSystemDirectoryHandle | null): void {
	projectDirectory = handle;
}

/** Ask the browser for write access again (needed after a reload). */
export async function ensureWriteAccess(handle: FileSystemDirectoryHandle): Promise<boolean> {
	type WithPermissions = FileSystemDirectoryHandle & {
		queryPermission?: (o: { mode: "readwrite" }) => Promise<PermissionState>;
		requestPermission?: (o: { mode: "readwrite" }) => Promise<PermissionState>;
	};
	const { queryPermission, requestPermission } = handle as WithPermissions;
	try {
		if (!queryPermission || !requestPermission) return true;
		if ((await queryPermission.call(handle, { mode: "readwrite" })) === "granted") return true;
		return (await requestPermission.call(handle, { mode: "readwrite" })) === "granted";
	} catch {
		return false;
	}
}

/**
 * Path below the project's root folder.
 * FileNode paths are like "MyProject/src/main.py"; this returns "src/main.py".
 */
export function getRelativePath(path: string): string {
	const slash = path.indexOf("/");
	return slash === -1 ? path : path.slice(slash + 1);
}

function enqueue(task: (root: FileSystemDirectoryHandle) => Promise<void>): void {
	const root = projectDirectory; // captured now: the project may change before the task runs
	if (!root) return;
	queue = queue
		.then(() => task(root))
		.catch((error) => console.error("Failed to mirror a file to disk:", error));
}

async function parentDirectory(
	root: FileSystemDirectoryHandle,
	relativePath: string,
	create: boolean,
): Promise<{ directory: FileSystemDirectoryHandle; name: string }> {
	const parts = relativePath.split("/").filter(Boolean);
	const name = parts.pop() ?? "";
	let directory = root;
	for (const part of parts) {
		directory = await directory.getDirectoryHandle(part, { create });
	}
	return { directory, name };
}

/** Write text, or bytes given as a base64 data URL. */
export function writeFileToDisk(
	relativePath: string,
	file: { content?: string; binaryContent?: string },
): void {
	enqueue(async (root) => {
		const { directory, name } = await parentDirectory(root, relativePath, true);
		const handle = await directory.getFileHandle(name, { create: true });
		const data = file.binaryContent
			? await (await fetch(file.binaryContent)).blob()
			: (file.content ?? "");
		const writable = await handle.createWritable();
		await writable.write(data);
		await writable.close();
	});
}

export function createFolderOnDisk(relativePath: string): void {
	enqueue(async (root) => {
		const { directory, name } = await parentDirectory(root, relativePath, true);
		await directory.getDirectoryHandle(name, { create: true });
	});
}

export function deleteFileFromDisk(relativePath: string): void {
	enqueue(async (root) => {
		try {
			const { directory, name } = await parentDirectory(root, relativePath, false);
			await directory.removeEntry(name);
		} catch (error) {
			if ((error as DOMException)?.name !== "NotFoundError") throw error;
		}
	});
}
