/**
 * Canvas tools for enhanced visual design workflow
 * Includes grid settings, zoom controls, rulers, and guides
 */

export interface GridSettings {
	enabled: boolean;
	size: number; // Grid cell size in pixels (5, 10, 20, etc.)
	snap: boolean; // Snap to grid when moving widgets
	visible: boolean; // Show grid lines
	color: string;
	opacity: number;
}

export interface ZoomSettings {
	level: number; // Zoom percentage (25, 50, 100, 150, 200)
	panX: number; // Canvas pan offset X
	panY: number; // Canvas pan offset Y
}

export interface RulerSettings {
	enabled: boolean;
	units: "px" | "cm" | "in";
	color: string;
}

export interface Guide {
	id: string;
	type: "horizontal" | "vertical";
	position: number; // pixels from top/left
	color: string;
	locked: boolean;
}

export const DEFAULT_GRID_SETTINGS: GridSettings = {
	enabled: false,
	size: 10,
	snap: false,
	visible: true,
	color: "#e5e7eb",
	opacity: 0.5,
};

export const DEFAULT_ZOOM_SETTINGS: ZoomSettings = {
	level: 100,
	panX: 0,
	panY: 0,
};

export const DEFAULT_RULER_SETTINGS: RulerSettings = {
	enabled: false,
	units: "px",
	color: "#9ca3af",
};

export const ZOOM_LEVELS = [25, 33, 50, 67, 75, 90, 100, 110, 125, 150, 175, 200, 250, 300, 400];

/**
 * Snap coordinate to grid
 */
export function snapToGrid(value: number, gridSize: number): number {
	return Math.round(value / gridSize) * gridSize;
}

/**
 * Snap position to grid if enabled
 */
export function snapPositionToGrid(
	x: number,
	y: number,
	gridSettings: GridSettings
): { x: number; y: number } {
	if (!gridSettings.snap) {
		return { x, y };
	}

	return {
		x: snapToGrid(x, gridSettings.size),
		y: snapToGrid(y, gridSettings.size),
	};
}

/**
 * Get next zoom level (in or out)
 */
export function getNextZoomLevel(currentLevel: number, direction: "in" | "out"): number {
	const currentIndex = ZOOM_LEVELS.findIndex((level) => level >= currentLevel);

	if (direction === "in") {
		const nextIndex = Math.min(currentIndex + 1, ZOOM_LEVELS.length - 1);
		return ZOOM_LEVELS[nextIndex];
	} else {
		const prevIndex = Math.max(currentIndex - 1, 0);
		return ZOOM_LEVELS[prevIndex];
	}
}

/**
 * Calculate zoom to fit canvas content
 */
export function calculateZoomToFit(
	contentWidth: number,
	contentHeight: number,
	viewportWidth: number,
	viewportHeight: number,
	padding: number = 50
): number {
	const availableWidth = viewportWidth - padding * 2;
	const availableHeight = viewportHeight - padding * 2;

	const scaleX = availableWidth / contentWidth;
	const scaleY = availableHeight / contentHeight;

	const scale = Math.min(scaleX, scaleY);
	const zoomPercent = Math.round(scale * 100);

	// Find closest zoom level
	const closestLevel = ZOOM_LEVELS.reduce((prev, curr) => {
		return Math.abs(curr - zoomPercent) < Math.abs(prev - zoomPercent) ? curr : prev;
	});

	return closestLevel;
}

/**
 * Convert screen coordinates to canvas coordinates (accounting for zoom and pan)
 */
export function screenToCanvas(
	screenX: number,
	screenY: number,
	zoom: ZoomSettings,
	canvasOffset: { x: number; y: number }
): { x: number; y: number } {
	const scale = zoom.level / 100;

	return {
		x: (screenX - canvasOffset.x - zoom.panX) / scale,
		y: (screenY - canvasOffset.y - zoom.panY) / scale,
	};
}

/**
 * Convert canvas coordinates to screen coordinates
 */
export function canvasToScreen(
	canvasX: number,
	canvasY: number,
	zoom: ZoomSettings,
	canvasOffset: { x: number; y: number }
): { x: number; y: number } {
	const scale = zoom.level / 100;

	return {
		x: canvasX * scale + canvasOffset.x + zoom.panX,
		y: canvasY * scale + canvasOffset.y + zoom.panY,
	};
}

/**
 * Check if a point is near a guide (for snapping)
 */
export function isNearGuide(position: number, guidePosition: number, threshold: number = 5): boolean {
	return Math.abs(position - guidePosition) < threshold;
}

/**
 * Find nearest guide within threshold
 */
export function findNearestGuide(
	position: number,
	guides: Guide[],
	type: "horizontal" | "vertical",
	threshold: number = 5
): Guide | null {
	const relevantGuides = guides.filter((g) => g.type === type);

	let nearest: Guide | null = null;
	let minDistance = threshold;

	for (const guide of relevantGuides) {
		const distance = Math.abs(position - guide.position);
		if (distance < minDistance) {
			minDistance = distance;
			nearest = guide;
		}
	}

	return nearest;
}

/**
 * Snap position to nearest guide if within threshold
 */
export function snapToGuides(
	x: number,
	y: number,
	guides: Guide[],
	threshold: number = 5
): { x: number; y: number; snappedX: boolean; snappedY: boolean } {
	let newX = x;
	let newY = y;
	let snappedX = false;
	let snappedY = false;

	// Snap to vertical guides (affects X position)
	const verticalGuide = findNearestGuide(x, guides, "vertical", threshold);
	if (verticalGuide) {
		newX = verticalGuide.position;
		snappedX = true;
	}

	// Snap to horizontal guides (affects Y position)
	const horizontalGuide = findNearestGuide(y, guides, "horizontal", threshold);
	if (horizontalGuide) {
		newY = horizontalGuide.position;
		snappedY = true;
	}

	return { x: newX, y: newY, snappedX, snappedY };
}

/**
 * Generate smart guides from widget edges
 * Used to show alignment lines when dragging widgets
 */
export function generateSmartGuides(
	widgets: Array<{ id: string; position: { x: number; y: number }; size?: { width: number; height: number } }>
): { horizontal: number[]; vertical: number[] } {
	const horizontal: number[] = [];
	const vertical: number[] = [];

	for (const widget of widgets) {
		const { x, y } = widget.position;
		const width = widget.size?.width || 100;
		const height = widget.size?.height || 30;

		// Vertical guides (align to left, center, right edges)
		vertical.push(x); // Left edge
		vertical.push(x + width / 2); // Center
		vertical.push(x + width); // Right edge

		// Horizontal guides (align to top, middle, bottom edges)
		horizontal.push(y); // Top edge
		horizontal.push(y + height / 2); // Middle
		horizontal.push(y + height); // Bottom edge
	}

	// Remove duplicates
	return {
		horizontal: [...new Set(horizontal)].sort((a, b) => a - b),
		vertical: [...new Set(vertical)].sort((a, b) => a - b),
	};
}

/**
 * Convert pixels to other units
 */
export function convertUnits(pixels: number, unit: "px" | "cm" | "in", dpi: number = 96): number {
	switch (unit) {
		case "px":
			return pixels;
		case "cm":
			return (pixels / dpi) * 2.54;
		case "in":
			return pixels / dpi;
		default:
			return pixels;
	}
}

/**
 * Format ruler label
 */
export function formatRulerLabel(pixels: number, unit: "px" | "cm" | "in", dpi: number = 96): string {
	const value = convertUnits(pixels, unit, dpi);

	switch (unit) {
		case "px":
			return `${Math.round(value)}`;
		case "cm":
			return `${value.toFixed(1)}`;
		case "in":
			return `${value.toFixed(2)}`;
		default:
			return `${Math.round(value)}`;
	}
}
