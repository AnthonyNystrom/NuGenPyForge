import { create } from "zustand";

interface CodeEditorState {
	editorCode: string;

	setEditorCode: (code: string) => void;
	updateGeneratedCode: (code: string) => void;
	reset: () => void;
}

export const useCodeEditorStore = create<CodeEditorState>((set) => ({
	editorCode: "",

	setEditorCode: (code: string) => {
		set({ editorCode: code });
	},

	updateGeneratedCode: (code: string) => {
		set({ editorCode: code });
	},

	reset: () =>
		set({
			editorCode: "",
		}),
}));
