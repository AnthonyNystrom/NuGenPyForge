// Undo/Redo history state management
import { create } from "zustand";
import { Widget } from "@/lib/types";

/** Edits with the same key closer together than this form one undo step. */
const COALESCE_MS = 1000;

interface HistoryState {
	// Widget lists are never mutated, so entries are references, not copies.
	past: Widget[][];
	future: Widget[][];
	maxHistorySize: number;
	scope: string | null;

	/**
	 * Record the state before an edit. Pass `coalesceKey` for edits that arrive
	 * as a stream (typing, dragging a colour, arrow keys) to make them one step.
	 */
	push: (widgets: Widget[], coalesceKey?: string) => void;
	undo: (current: Widget[]) => Widget[] | null;
	redo: (current: Widget[]) => Widget[] | null;
	clear: () => void;
	/** Start fresh when a different form is being edited. Returns true if it changed. */
	setScope: (scope: string) => boolean;
	canUndo: () => boolean;
	canRedo: () => boolean;
}

let lastEdit: { key: string; time: number } | null = null;

export const useHistoryStore = create<HistoryState>((set, get) => ({
	past: [],
	future: [],
	maxHistorySize: 50,
	scope: null,

	push: (widgets, coalesceKey) => {
		const now = Date.now();
		const continues =
			coalesceKey !== undefined && lastEdit?.key === coalesceKey && now - lastEdit.time < COALESCE_MS;
		lastEdit = coalesceKey === undefined ? null : { key: coalesceKey, time: now };

		const { past, maxHistorySize } = get();
		if ((continues && past.length > 0) || past[past.length - 1] === widgets) {
			set({ future: [] });
			return;
		}
		set({ past: [...past, widgets].slice(-maxHistorySize), future: [] });
	},

	undo: (current) => {
		lastEdit = null;
		const past = [...get().past];
		// Skip entries for edits that turned out to change nothing.
		while (past.length > 0 && past[past.length - 1] === current) past.pop();
		const previous = past.pop();
		set({ past, ...(previous && { future: [current, ...get().future] }) });
		return previous ?? null;
	},

	redo: (current) => {
		lastEdit = null;
		const [next, ...future] = get().future;
		if (!next) return null;
		set({ past: [...get().past, current], future });
		return next;
	},

	clear: () => {
		lastEdit = null;
		set({ past: [], future: [] });
	},

	setScope: (scope) => {
		if (get().scope === scope) return false;
		get().clear();
		set({ scope });
		return true;
	},

	canUndo: () => get().past.length > 0,
	canRedo: () => get().future.length > 0,
}));
