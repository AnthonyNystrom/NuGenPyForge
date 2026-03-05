/**
 * Migration utility for adding layout field to existing widgets
 */
import { Widget } from "@/lib/types/widget";

/**
 * Migrate widgets that don't have a layout field
 * Automatically creates a PlaceLayout from position and size
 */
export function migrateWidgetLayouts(widgets: Widget[]): Widget[] {
	return widgets.map((widget) => {
		// If widget already has layout field, return as-is
		if (widget.layout) {
			return widget;
		}

		// Create PlaceLayout from position and size
		return {
			...widget,
			layout: {
				type: "place" as const,
				x: widget.position.x,
				y: widget.position.y,
				width: widget.size.width,
				height: widget.size.height,
			},
		};
	});
}
