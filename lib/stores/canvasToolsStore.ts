import { create } from "zustand";
import { persist } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";
import type {
	GridSettings,
	ZoomSettings,
	RulerSettings,
	Guide,
} from "@/lib/canvasTools";
import {
	DEFAULT_GRID_SETTINGS,
	DEFAULT_ZOOM_SETTINGS,
	DEFAULT_RULER_SETTINGS,
	ZOOM_LEVELS,
} from "@/lib/canvasTools";

interface CanvasToolsState {
	// Settings
	gridSettings: GridSettings;
	zoomSettings: ZoomSettings;
	rulerSettings: RulerSettings;
	guides: Guide[];

	// Grid Actions
	toggleGrid: () => void;
	toggleGridSnap: () => void;
	toggleGridVisible: () => void;
	setGridSize: (size: number) => void;
	updateGridSettings: (settings: Partial<GridSettings>) => void;

	// Zoom Actions
	setZoomLevel: (level: number) => void;
	zoomIn: () => void;
	zoomOut: () => void;
	zoomToFit: (
		contentWidth: number,
		contentHeight: number,
		viewportWidth: number,
		viewportHeight: number,
	) => void;
	resetZoom: () => void;
	setPan: (panX: number, panY: number) => void;
	updatePan: (deltaX: number, deltaY: number) => void;

	// Ruler Actions
	toggleRulers: () => void;
	setRulerUnits: (units: "px" | "cm" | "in") => void;
	updateRulerSettings: (settings: Partial<RulerSettings>) => void;

	// Guide Actions
	addGuide: (type: "horizontal" | "vertical", position: number) => string;
	removeGuide: (id: string) => void;
	updateGuide: (id: string, updates: Partial<Guide>) => void;
	toggleGuideLock: (id: string) => void;
	clearGuides: () => void;
	clearGuidesOfType: (type: "horizontal" | "vertical") => void;

	// Reset Actions
	resetAllSettings: () => void;
}

export const useCanvasToolsStore = create<CanvasToolsState>()(
	persist(
		(set, get) => ({
			// Initial State
			gridSettings: DEFAULT_GRID_SETTINGS,
			zoomSettings: DEFAULT_ZOOM_SETTINGS,
			rulerSettings: DEFAULT_RULER_SETTINGS,
			guides: [],

			// Grid Actions
			toggleGrid: () => {
				set((state) => ({
					gridSettings: {
						...state.gridSettings,
						enabled: !state.gridSettings.enabled,
					},
				}));
			},

			toggleGridSnap: () => {
				set((state) => ({
					gridSettings: {
						...state.gridSettings,
						snap: !state.gridSettings.snap,
					},
				}));
			},

			toggleGridVisible: () => {
				set((state) => ({
					gridSettings: {
						...state.gridSettings,
						visible: !state.gridSettings.visible,
					},
				}));
			},

			setGridSize: (size: number) => {
				set((state) => ({
					gridSettings: {
						...state.gridSettings,
						size: Math.max(1, Math.min(100, size)), // Clamp between 1-100
					},
				}));
			},

			updateGridSettings: (settings: Partial<GridSettings>) => {
				set((state) => ({
					gridSettings: {
						...state.gridSettings,
						...settings,
					},
				}));
			},

			// Zoom Actions
			setZoomLevel: (level: number) => {
				set((state) => ({
					zoomSettings: {
						...state.zoomSettings,
						level: Math.max(25, Math.min(400, level)), // Clamp between 25-400%
					},
				}));
			},

			zoomIn: () => {
				const { level } = get().zoomSettings;
				get().setZoomLevel(ZOOM_LEVELS.find((next) => next > level) ?? level);
			},

			zoomOut: () => {
				const { level } = get().zoomSettings;
				get().setZoomLevel(ZOOM_LEVELS.findLast((next) => next < level) ?? level);
			},

			zoomToFit: (
				contentWidth: number,
				contentHeight: number,
				viewportWidth: number,
				viewportHeight: number,
			) => {
				// Room for the rulers and tool bars around the design
				const padding = 60;
				const scale = Math.min(
					(viewportWidth - padding * 2) / contentWidth,
					(viewportHeight - padding * 2) / contentHeight,
				);
				get().setPan(0, 0);
				get().setZoomLevel(Math.floor(scale * 100));
			},

			resetZoom: () => {
				set((state) => ({
					zoomSettings: {
						...state.zoomSettings,
						level: 100,
						panX: 0,
						panY: 0,
					},
				}));
			},

			setPan: (panX: number, panY: number) => {
				set((state) => ({
					zoomSettings: {
						...state.zoomSettings,
						panX,
						panY,
					},
				}));
			},

			updatePan: (deltaX: number, deltaY: number) => {
				set((state) => ({
					zoomSettings: {
						...state.zoomSettings,
						panX: state.zoomSettings.panX + deltaX,
						panY: state.zoomSettings.panY + deltaY,
					},
				}));
			},

			// Ruler Actions
			toggleRulers: () => {
				set((state) => ({
					rulerSettings: {
						...state.rulerSettings,
						enabled: !state.rulerSettings.enabled,
					},
				}));
			},

			setRulerUnits: (units: "px" | "cm" | "in") => {
				set((state) => ({
					rulerSettings: {
						...state.rulerSettings,
						units,
					},
				}));
			},

			updateRulerSettings: (settings: Partial<RulerSettings>) => {
				set((state) => ({
					rulerSettings: {
						...state.rulerSettings,
						...settings,
					},
				}));
			},

			// Guide Actions
			addGuide: (type: "horizontal" | "vertical", position: number) => {
				const id = uuidv4();
				const guide: Guide = {
					id,
					type,
					position,
					color: "#3b82f6", // Blue-500
					locked: false,
				};
				set((state) => ({
					guides: [...state.guides, guide],
				}));
				return id;
			},

			removeGuide: (id: string) => {
				set((state) => ({
					guides: state.guides.filter((g) => g.id !== id),
				}));
			},

			updateGuide: (id: string, updates: Partial<Guide>) => {
				set((state) => ({
					guides: state.guides.map((g) =>
						g.id === id ? { ...g, ...updates } : g,
					),
				}));
			},

			toggleGuideLock: (id: string) => {
				set((state) => ({
					guides: state.guides.map((g) =>
						g.id === id ? { ...g, locked: !g.locked } : g,
					),
				}));
			},

			clearGuides: () => {
				set({ guides: [] });
			},

			clearGuidesOfType: (type: "horizontal" | "vertical") => {
				set((state) => ({
					guides: state.guides.filter((g) => g.type !== type),
				}));
			},

			// Reset Actions
			resetAllSettings: () => {
				set({
					gridSettings: DEFAULT_GRID_SETTINGS,
					zoomSettings: DEFAULT_ZOOM_SETTINGS,
					rulerSettings: DEFAULT_RULER_SETTINGS,
					guides: [],
				});
			},
		}),
		{
			name: "nugenpyforge-canvas-tools",
			partialize: (state) => ({
				gridSettings: state.gridSettings,
				zoomSettings: state.zoomSettings,
				rulerSettings: state.rulerSettings,
				guides: state.guides,
			}),
		},
	),
);
