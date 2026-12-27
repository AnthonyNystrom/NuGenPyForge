import { create } from "zustand";

export interface ReplEntry {
	id: string;
	type: "input" | "output" | "error";
	content: string;
	timestamp: number;
}

interface ReplState {
	entries: ReplEntry[];
	isExecuting: boolean;
	sessionId: string | null;
	commandHistory: string[];
	historyIndex: number;

	addEntry: (entry: Omit<ReplEntry, "id" | "timestamp">) => void;
	clearEntries: () => void;
	setExecuting: (executing: boolean) => void;
	setSessionId: (id: string | null) => void;
	addToHistory: (command: string) => void;
	navigateHistory: (direction: "up" | "down") => string | null;
	resetHistoryIndex: () => void;
}

export const useReplStore = create<ReplState>((set, get) => ({
	entries: [],
	isExecuting: false,
	sessionId: null,
	commandHistory: [],
	historyIndex: -1,

	addEntry: (entry) => {
		set((state) => ({
			entries: [
				...state.entries,
				{
					...entry,
					id: `${Date.now()}-${Math.random()}`,
					timestamp: Date.now(),
				},
			],
		}));
	},

	clearEntries: () => {
		set({ entries: [] });
	},

	setExecuting: (executing) => {
		set({ isExecuting: executing });
	},

	setSessionId: (id) => {
		set({ sessionId: id });
	},

	addToHistory: (command) => {
		if (!command.trim()) return;
		set((state) => ({
			commandHistory: [...state.commandHistory, command],
			historyIndex: -1,
		}));
	},

	navigateHistory: (direction) => {
		const { commandHistory, historyIndex } = get();
		if (commandHistory.length === 0) return null;

		let newIndex = historyIndex;
		if (direction === "up") {
			newIndex =
				historyIndex === -1
					? commandHistory.length - 1
					: Math.max(0, historyIndex - 1);
		} else {
			// Past the newest entry is the empty line you started from
			if (historyIndex === -1) return null; // keep what is being typed
			newIndex = historyIndex === commandHistory.length - 1 ? -1 : historyIndex + 1;
		}

		set({ historyIndex: newIndex });
		return newIndex === -1 ? "" : commandHistory[newIndex];
	},

	resetHistoryIndex: () => {
		set({ historyIndex: -1 });
	},
}));
