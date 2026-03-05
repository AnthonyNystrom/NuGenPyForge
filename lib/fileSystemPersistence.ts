// Per-project IndexedDB persistence for the file system

const DB_VERSION = 2;
const STORE_NAME = "fileSystem";

let currentProjectId: string | null = null;

export function setCurrentProjectId(id: string): void {
	currentProjectId = id;
}

export function isIndexedDBAvailable(): boolean {
	return typeof window !== "undefined" && typeof indexedDB !== "undefined";
}

function getDbName(projectId?: string | null): string {
	const id = projectId ?? currentProjectId;
	if (id) {
		return `nugenpyforge-fs-${id}`;
	}
	return "nugenpyforge-fs";
}

function openDb(projectId?: string | null): Promise<IDBDatabase> {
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

export async function saveFileSystem(state: {
	nodes: Record<string, unknown>;
	rootId: string | null;
	openFileIds: string[];
	activeFileId: string | null;
}): Promise<void> {
	if (!isIndexedDBAvailable()) return;

	try {
		const db = await openDb();
		await new Promise<void>((resolve, reject) => {
			const tx = db.transaction(STORE_NAME, "readwrite");
			const store = tx.objectStore(STORE_NAME);
			store.put(state, "state");
			tx.oncomplete = () => { db.close(); resolve(); };
			tx.onerror = () => { db.close(); reject(tx.error); };
		});
	} catch (error) {
		console.error("Failed to save file system to IndexedDB:", error);
	}
}

export async function loadFileSystem(): Promise<{
	nodes: Record<string, unknown>;
	rootId: string | null;
	openFileIds: string[];
	activeFileId: string | null;
}> {
	const empty = { nodes: {}, rootId: null, openFileIds: [], activeFileId: null };

	if (!isIndexedDBAvailable()) return empty;

	try {
		const db = await openDb();
		const result = await new Promise<unknown>((resolve, reject) => {
			const tx = db.transaction(STORE_NAME, "readonly");
			const store = tx.objectStore(STORE_NAME);
			const request = store.get("state");
			request.onsuccess = () => { db.close(); resolve(request.result); };
			request.onerror = () => { db.close(); reject(request.error); };
		});
		return (result as typeof empty) ?? empty;
	} catch (error) {
		console.error("Failed to load file system from IndexedDB:", error);
		return empty;
	}
}

export async function clearFileSystem(): Promise<void> {
	if (!isIndexedDBAvailable()) return;

	try {
		const db = await openDb();
		await new Promise<void>((resolve, reject) => {
			const tx = db.transaction(STORE_NAME, "readwrite");
			const store = tx.objectStore(STORE_NAME);
			store.clear();
			tx.oncomplete = () => { db.close(); resolve(); };
			tx.onerror = () => { db.close(); reject(tx.error); };
		});
	} catch (error) {
		console.error("Failed to clear file system from IndexedDB:", error);
	}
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
