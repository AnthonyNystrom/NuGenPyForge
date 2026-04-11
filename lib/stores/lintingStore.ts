import { create } from "zustand";

/** Framework-agnostic diagnostic — works with both CodeMirror and Monaco */
export interface EditorDiagnostic {
	from: number;
	to: number;
	severity: "error" | "warning" | "info" | "hint";
	message: string;
	source?: string;
}

interface FileDiagnostics {
	fileId: string;
	fileName: string;
	diagnostics: EditorDiagnostic[];
	timestamp: number;
}

interface LintingState {
	// Map of fileId to diagnostics
	fileDiagnostics: Map<string, FileDiagnostics>;

	// Update diagnostics for a specific file
	setFileDiagnostics: (
		fileId: string,
		fileName: string,
		diagnostics: EditorDiagnostic[],
	) => void;

	// Clear diagnostics for a specific file
	clearFileDiagnostics: (fileId: string) => void;

	// Get diagnostics for a specific file
	getFileDiagnostics: (fileId: string) => FileDiagnostics | undefined;

	// Get all diagnostics across all files
	getAllDiagnostics: () => FileDiagnostics[];

	// Clear all diagnostics
	clearAllDiagnostics: () => void;

	// Remove diagnostics for files that no longer exist
	pruneDeletedFiles: (validFileIds: Set<string>) => void;
}

export const useLintingStore = create<LintingState>((set, get) => ({
	fileDiagnostics: new Map(),

	setFileDiagnostics: (fileId, fileName, diagnostics) => {
		set((state) => {
			const newMap = new Map(state.fileDiagnostics);
			newMap.set(fileId, {
				fileId,
				fileName,
				diagnostics,
				timestamp: Date.now(),
			});
			return { fileDiagnostics: newMap };
		});
	},

	clearFileDiagnostics: (fileId) => {
		set((state) => {
			const newMap = new Map(state.fileDiagnostics);
			newMap.delete(fileId);
			return { fileDiagnostics: newMap };
		});
	},

	getFileDiagnostics: (fileId) => {
		return get().fileDiagnostics.get(fileId);
	},

	getAllDiagnostics: () => {
		return Array.from(get().fileDiagnostics.values());
	},

	clearAllDiagnostics: () => {
		set({ fileDiagnostics: new Map() });
	},

	pruneDeletedFiles: (validFileIds) => {
		set((state) => {
			const newMap = new Map(state.fileDiagnostics);
			let pruned = false;
			for (const key of newMap.keys()) {
				if (!validFileIds.has(key)) {
					newMap.delete(key);
					pruned = true;
				}
			}
			return pruned ? { fileDiagnostics: newMap } : state;
		});
	},
}));
