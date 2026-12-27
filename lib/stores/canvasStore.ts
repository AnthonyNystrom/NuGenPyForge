// Canvas display preferences that are not part of the grid/zoom/ruler tools
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CanvasState {
	/** Dashed lines shown when the selected widget lines up with another one. */
	showGuides: boolean;
	toggleGuides: () => void;
}

export const useCanvasStore = create<CanvasState>()(
	persist(
		(set) => ({
			showGuides: true,
			toggleGuides: () => set((state) => ({ showGuides: !state.showGuides })),
		}),
		{ name: "nugenpyforge-canvas" },
	),
);
