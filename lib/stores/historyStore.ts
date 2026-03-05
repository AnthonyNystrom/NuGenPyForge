// Undo/Redo history state management
import { create } from "zustand";
import { Widget } from "@/lib/types";

interface HistoryEntry {
	widgets: Widget[];
	timestamp: number;
}

interface HistoryState {
	past: HistoryEntry[];
	future: HistoryEntry[];
	maxHistorySize: number;

	// Actions
	push: (widgets: Widget[]) => void;
	undo: () => Widget[] | null;
	redo: () => Widget[] | null;
	clear: () => void;
	canUndo: () => boolean;
	canRedo: () => boolean;
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
	past: [],
	future: [],
	maxHistorySize: 50,

	push: (widgets: Widget[]) => {
		set((state) => {
			const newPast = [
				...state.past,
				{ widgets: JSON.parse(JSON.stringify(widgets)), timestamp: Date.now() },
			];

			// Keep only the last maxHistorySize entries
			if (newPast.length > state.maxHistorySize) {
				newPast.shift();
			}

			return {
				past: newPast,
				future: [], // Clear future on new action
			};
		});
	},

	undo: () => {
		const { past, future } = get();
		if (past.length === 0) return null;

		const previousEntry = past[past.length - 1];

		set({
			past: past.slice(0, -1),
			future: [previousEntry, ...future],
		});

		// Return the previous state (one before the popped one)
		if (past.length > 1) {
			return past[past.length - 2].widgets;
		}
		return []; // Return empty if we're at the beginning
	},

	redo: () => {
		const { past, future } = get();
		if (future.length === 0) return null;

		const nextEntry = future[0];

		set({
			past: [...past, nextEntry],
			future: future.slice(1),
		});

		return nextEntry.widgets;
	},

	clear: () => {
		set({ past: [], future: [] });
	},

	canUndo: () => get().past.length > 0,
	canRedo: () => get().future.length > 0,
}));
