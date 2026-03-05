// Kivy display widget definitions
import { WidgetDefinition, WidgetProps } from "../widget";

export const kivyDisplayWidgets: Record<string, WidgetDefinition> = {
	image: {
		type: "image",
		label: "Image",
		icon: "ImageIcon",
		defaultSize: { width: 150, height: 150 },
		defaultProps: {
			imageSrc: "",
			// Size hint styling
			size_hint_x: 1,
			size_hint_y: 1,
			// Visual
			bgColor: "transparent",
		} as any,
		properties: [
			{
				key: "imageSrc",
				label: "Image Source",
				type: "image",
				defaultValue: "",
			},
			{
				key: "bgColor",
				label: "Background (background_color=)",
				type: "color",
				defaultValue: "transparent",
			},
			{
				key: "size_hint_x",
				label: "Size Hint X (0-1, None=fixed)",
				type: "number",
				min: 0,
				max: 1,
				defaultValue: 1,
			},
			{
				key: "size_hint_y",
				label: "Size Hint Y (0-1, None=fixed)",
				type: "number",
				min: 0,
				max: 1,
				defaultValue: 1,
			},
		],
	},
	separator: {
		type: "separator",
		label: "Separator",
		icon: "Minus",
		defaultSize: { width: 200, height: 2 },
		defaultProps: {
			direction: "horizontal",
			// Size hint styling
			size_hint_x: 1,
			size_hint_y: 1,
			// Visual
			bgColor: "#666666",
		} as any,
		properties: [
			{
				key: "direction",
				label: "Direction",
				type: "select",
				options: [
					{ label: "Horizontal", value: "horizontal" },
					{ label: "Vertical", value: "vertical" },
				],
				defaultValue: "horizontal",
			},
			{
				key: "bgColor",
				label: "Color",
				type: "color",
				defaultValue: "#666666",
			},
			{
				key: "size_hint_x",
				label: "Size Hint X (0-1, None=fixed)",
				type: "number",
				min: 0,
				max: 1,
				defaultValue: 1,
			},
			{
				key: "size_hint_y",
				label: "Size Hint Y (0-1, None=fixed)",
				type: "number",
				min: 0,
				max: 1,
				defaultValue: 1,
			},
		],
	},
	// NOTE: Kivy does NOT have a native Calendar widget - implement with GridLayout + Buttons
	calendar: {
		type: "calendar",
		label: "Calendar",
		icon: "Calendar",
		defaultSize: { width: 300, height: 250 },
		defaultProps: {
			// Implemented as GridLayout with custom date buttons in Kivy
			size_hint_x: 1,
			size_hint_y: 1,
			bgColor: "#ffffff",
		} as any,
		properties: [
			{
				key: "bgColor",
				label: "Background (background_color=)",
				type: "color",
				defaultValue: "#ffffff",
			},
			{
				key: "size_hint_x",
				label: "Size Hint X (0-1, None=fixed)",
				type: "number",
				min: 0,
				max: 1,
				defaultValue: 1,
			},
			{
				key: "size_hint_y",
				label: "Size Hint Y (0-1, None=fixed)",
				type: "number",
				min: 0,
				max: 1,
				defaultValue: 1,
			},
		],
	},
};
