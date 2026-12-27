import { create } from "zustand";
import { useFileSystemStore } from "./fileSystemStore";

type SplitMode = "none" | "vertical";

interface EditorLayoutState {
	splitMode: SplitMode;
	leftPaneFileId: string | null;
	splitRatio: number; // 0-1, where 0.5 is 50/50 split

	// Actions
	enableSplitView: () => void;
	disableSplitView: () => void;
	setSplitRatio: (ratio: number) => void;
}

export const useEditorLayoutStore = create<EditorLayoutState>((set) => ({
	splitMode: "none",
	leftPaneFileId: null,
	splitRatio: 0.5,

	enableSplitView: () => {
		const { activeFileId } = useFileSystemStore.getState();
		set({
			splitMode: "vertical",
			leftPaneFileId: activeFileId,
		});
	},

	disableSplitView: () => {
		set({
			splitMode: "none",
			leftPaneFileId: null,
		});
	},

	setSplitRatio: (ratio: number) => {
		set({ splitRatio: Math.max(0.2, Math.min(0.8, ratio)) });
	},
}));
