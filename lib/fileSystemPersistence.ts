// Per-project IndexedDB persistence for the file system

const DB_VERSION = 2;
const STORE_NAME = "fileSystem";

let currentProjectId: string | null = null;

/** Which project's database saves go to. Null means "nothing is open": saves are dropped. */
export function setCurrentProjectId(id: string | null): void {
	currentProjectId = id;
}

export interface SavedFileSystem {
	nodes: Record<string, unknown>;
	rootId: string | null;
	openFileIds: string[];
	activeFileId: string | null;
}

export function isIndexedDBAvailable(): boolean {
	return typeof window !== "undefined" && typeof indexedDB !== "undefined";
}

function getDbName(projectId: string): string {
	return `nugenpyforge-fs-${projectId}`;
}

function openDb(projectId: string): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const dbName = getDbName(projectId);
		const request = indexedDB.open(dbName, DB_VERSION);

		request.onupgradeneeded = (event) => {
			const db = (event.target as IDBOpenDBRequest).result;
			// Remove any stores from old schema versions
			Array.from(db.objectStoreNames).forEach((name) => {
				if (name !== STORE_NAME) db.deleteObjectStore(name);
			});
			if (!db.objectStoreNames.contains(STORE_NAME)) {
				db.createObjectStore(STORE_NAME);
			}
		};

		request.onsuccess = (event) => {
			resolve((event.target as IDBOpenDBRequest).result);
		};

		request.onerror = (event) => {
			reject((event.target as IDBOpenDBRequest).error);
		};
	});
}

async function write(projectId: string, key: string, value: unknown): Promise<void> {
	const db = await openDb(projectId);
	try {
		await new Promise<void>((resolve, reject) => {
			const tx = db.transaction(STORE_NAME, "readwrite");
			tx.objectStore(STORE_NAME).put(value, key);
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
			tx.onabort = () => reject(tx.error);
		});
	} finally {
		db.close();
	}
}

async function read<T>(projectId: string, key: string): Promise<T | undefined> {
	const db = await openDb(projectId);
	try {
		return await new Promise<T | undefined>((resolve, reject) => {
			const request = db.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(key);
			request.onsuccess = () => resolve(request.result as T | undefined);
			request.onerror = () => reject(request.error);
		});
	} finally {
		db.close();
	}
}

/** Save the open project's files. Rejects if the browser refuses (e.g. disk quota). */
export async function saveFileSystem(state: SavedFileSystem): Promise<void> {
	if (!currentProjectId || !isIndexedDBAvailable()) return;
	await write(currentProjectId, "state", state);
}

/** Files of a project, or null if none are stored. Rejects if the database can't be read. */
export async function loadFileSystem(projectId: string): Promise<SavedFileSystem | null> {
	if (!isIndexedDBAvailable()) return null;
	const saved = await read<SavedFileSystem>(projectId, "state");
	return saved?.rootId && saved.nodes?.[saved.rootId] ? saved : null;
}

/** Remember the folder a project mirrors to, so it can be reconnected later. */
export async function saveDirectoryHandle(
	projectId: string,
	handle: FileSystemDirectoryHandle,
): Promise<void> {
	if (!isIndexedDBAvailable()) return;
	await write(projectId, "directoryHandle", handle).catch(() => {
		// Some browsers can't store handles; the folder is then only used this session.
	});
}

export async function loadDirectoryHandle(
	projectId: string,
): Promise<FileSystemDirectoryHandle | null> {
	if (!isIndexedDBAvailable()) return null;
	return (await read<FileSystemDirectoryHandle>(projectId, "directoryHandle").catch(() => undefined)) ?? null;
}

export async function deleteProjectFileSystem(projectId: string): Promise<void> {
	if (!isIndexedDBAvailable()) return;

	const dbName = getDbName(projectId);
	await new Promise<void>((resolve) => {
		const request = indexedDB.deleteDatabase(dbName);
		request.onsuccess = () => resolve();
		request.onerror = () => resolve(); // Non-critical
		request.onblocked = () => resolve(); // Non-critical
	});
}
