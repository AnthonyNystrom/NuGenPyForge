import { create } from "zustand";
import { useFileSystemStore } from "./fileSystemStore";

interface RevealState {
	/** Line an editor should scroll to once it shows the file. */
	target: { fileId: string; line: number } | null;
	done: () => void;
}

export const useRevealStore = create<RevealState>((set) => ({
	target: null,
	done: () => set({ target: null }),
}));

/** Open a file and put the cursor on a line. */
export function revealLine(fileId: string, line: number): void {
	useFileSystemStore.getState().openFile(fileId);
	useRevealStore.setState({ target: { fileId, line } });
}
