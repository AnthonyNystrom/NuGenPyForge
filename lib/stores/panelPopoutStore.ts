import { create } from "zustand";
import { persist } from "zustand/middleware";

export type PanelId =
	| "explorer"
	| "widgets"
	| "structure"
	| "properties"
	| "code-preview"
	| "problems"
	| "documentation"
	| "code-metrics"
	| "ai-chat";

export interface PoppedPanel {
	isPopped: boolean;
	x: number;
	y: number;
	width: number;
	height: number;
	isMinimized: boolean;
	zIndex: number;
}

interface PanelPopoutState {
	panels: Record<PanelId, PoppedPanel>;
	topZ: number;
	popOut: (id: PanelId) => void;
	dock: (id: PanelId) => void;
	move: (id: PanelId, x: number, y: number) => void;
	resize: (id: PanelId, width: number, height: number) => void;
	toggleMinimize: (id: PanelId) => void;
	bringToFront: (id: PanelId) => void;
}

// Staggered defaults so panels don't all open on top of each other
const defaultPositions: Record<PanelId, { x: number; y: number; width: number; height: number }> = {
	"explorer":      { x: 80,  y: 80,  width: 260, height: 360 },
	"widgets":       { x: 100, y: 100, width: 280, height: 420 },
	"structure":     { x: 120, y: 120, width: 260, height: 320 },
	"properties":    { x: 140, y: 80,  width: 300, height: 380 },
	"code-preview":  { x: 160, y: 100, width: 380, height: 440 },
	"problems":      { x: 140, y: 80,  width: 300, height: 260 },
	"documentation": { x: 160, y: 100, width: 320, height: 420 },
	"code-metrics":  { x: 180, y: 120, width: 280, height: 300 },
	"ai-chat":       { x: 200, y: 80,  width: 360, height: 480 },
};

const BASE_Z = 1000;

function makeDefault(id: PanelId): PoppedPanel {
	const pos = defaultPositions[id];
	return {
		isPopped: false,
		x: pos.x,
		y: pos.y,
		width: pos.width,
		height: pos.height,
		isMinimized: false,
		zIndex: BASE_Z,
	};
}

const defaultPanels: Record<PanelId, PoppedPanel> = {
	"explorer":      makeDefault("explorer"),
	"widgets":       makeDefault("widgets"),
	"structure":     makeDefault("structure"),
	"properties":    makeDefault("properties"),
	"code-preview":  makeDefault("code-preview"),
	"problems":      makeDefault("problems"),
	"documentation": makeDefault("documentation"),
	"code-metrics":  makeDefault("code-metrics"),
	"ai-chat":       makeDefault("ai-chat"),
};

export const usePanelPopoutStore = create<PanelPopoutState>()(
	persist(
		(set, get) => ({
			panels: { ...defaultPanels },
			topZ: BASE_Z,

			popOut: (id) => {
				const newZ = get().topZ + 1;
				set((state) => ({
					panels: {
						...state.panels,
						[id]: { ...state.panels[id], isPopped: true, isMinimized: false, zIndex: newZ },
					},
					topZ: newZ,
				}));
			},

			dock: (id) => {
				set((state) => ({
					panels: {
						...state.panels,
						[id]: { ...state.panels[id], isPopped: false, isMinimized: false },
					},
				}));
			},

			move: (id, x, y) => {
				set((state) => ({
					panels: { ...state.panels, [id]: { ...state.panels[id], x, y } },
				}));
			},

			resize: (id, width, height) => {
				set((state) => ({
					panels: { ...state.panels, [id]: { ...state.panels[id], width, height } },
				}));
			},

			toggleMinimize: (id) => {
				set((state) => ({
					panels: {
						...state.panels,
						[id]: { ...state.panels[id], isMinimized: !state.panels[id].isMinimized },
					},
				}));
			},

			bringToFront: (id) => {
				const { topZ, panels } = get();
				if (panels[id].zIndex === topZ) return;
				const newZ = topZ + 1;
				set((state) => ({
					panels: { ...state.panels, [id]: { ...state.panels[id], zIndex: newZ } },
					topZ: newZ,
				}));
			},
		}),
		{
			name: "nugenpyforge-panel-popout",
			partialize: (state) => ({
				panels: Object.fromEntries(
					Object.entries(state.panels).map(([k, v]) => [
						k,
						{
							isPopped: v.isPopped,
							x: v.x,
							y: v.y,
							width: v.width,
							height: v.height,
							isMinimized: v.isMinimized,
							zIndex: BASE_Z,
						},
					]),
				) as Record<PanelId, PoppedPanel>,
			}),
		},
	),
);
