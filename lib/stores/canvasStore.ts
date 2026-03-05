// Canvas Store - Manages canvas view settings (zoom, pan, grid, guides)
import { create } from "zustand";

interface CanvasState {
	// View settings
	zoom: number; // 0.1 to 2.0
	panOffset: { x: number; y: number };
	showGrid: boolean;
	gridSize: number; // pixels
	snapToGrid: boolean;
	showGuides: boolean;

	// Actions
	setZoom: (zoom: number) => void;
	zoomIn: () => void;
	zoomOut: () => void;
	resetZoom: () => void;
	setPanOffset: (offset: { x: number; y: number }) => void;
	toggleGrid: () => void;
	toggleSnapToGrid: () => void;
	toggleGuides: () => void;
	setGridSize: (size: number) => void;
}

export const useCanvasStore = create<CanvasState>((set, get) => ({
	// Default values
	zoom: 1.0,
	panOffset: { x: 0, y: 0 },
	showGrid: true,
	gridSize: 20,
	snapToGrid: false,
	showGuides: true,

	// Zoom actions
	setZoom: (zoom: number) => {
		// Clamp zoom between 0.1 and 2.0
		const clampedZoom = Math.min(Math.max(zoom, 0.1), 2.0);
		set({ zoom: clampedZoom });
	},

	zoomIn: () => {
		const currentZoom = get().zoom;
		const newZoom = Math.min(currentZoom + 0.1, 2.0);
		set({ zoom: newZoom });
	},

	zoomOut: () => {
		const currentZoom = get().zoom;
		const newZoom = Math.max(currentZoom - 0.1, 0.1);
		set({ zoom: newZoom });
	},

	resetZoom: () => {
		set({ zoom: 1.0, panOffset: { x: 0, y: 0 } });
	},

	// Pan actions
	setPanOffset: (offset: { x: number; y: number }) => {
		set({ panOffset: offset });
	},

	// Grid actions
	toggleGrid: () => {
		set((state) => ({ showGrid: !state.showGrid }));
	},

	toggleSnapToGrid: () => {
		set((state) => ({ snapToGrid: !state.snapToGrid }));
	},

	setGridSize: (size: number) => {
		// Clamp grid size between 5 and 100
		const clampedSize = Math.min(Math.max(size, 5), 100);
		set({ gridSize: clampedSize });
	},

	// Guides actions
	toggleGuides: () => {
		set((state) => ({ showGuides: !state.showGuides }));
	},
}));
