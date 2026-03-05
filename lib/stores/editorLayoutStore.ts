import { create } from "zustand";

type SplitMode = "none" | "vertical";

interface EditorLayoutState {
	splitMode: SplitMode;
	leftPaneFileId: string | null;
	rightPaneFileId: string | null;
	splitRatio: number; // 0-1, where 0.5 is 50/50 split

	// Actions
	enableSplitView: () => void;
	disableSplitView: () => void;
	setSplitRatio: (ratio: number) => void;
	setLeftPaneFile: (fileId: string | null) => void;
	setRightPaneFile: (fileId: string | null) => void;
}

export const useEditorLayoutStore = create<EditorLayoutState>((set, get) => ({
	splitMode: "none",
	leftPaneFileId: null,
	rightPaneFileId: null,
	splitRatio: 0.5,

	enableSplitView: () => {
		const { activeFileId } = require("./fileSystemStore").useFileSystemStore.getState();
		set({
			splitMode: "vertical",
			leftPaneFileId: activeFileId,
			rightPaneFileId: null,
		});
	},

	disableSplitView: () => {
		set({
			splitMode: "none",
			leftPaneFileId: null,
			rightPaneFileId: null,
		});
	},

	setSplitRatio: (ratio: number) => {
		set({ splitRatio: Math.max(0.2, Math.min(0.8, ratio)) });
	},

	setLeftPaneFile: (fileId: string | null) => {
		set({ leftPaneFileId: fileId });
	},

	setRightPaneFile: (fileId: string | null) => {
		set({ rightPaneFileId: fileId });
	},
}));
