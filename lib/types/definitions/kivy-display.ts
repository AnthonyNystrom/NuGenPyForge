// Kivy display widget definitions
import { WidgetDefinition } from "../widget";

export const kivyDisplayWidgets: Record<string, WidgetDefinition> = {
	image: {
		type: "image",
		label: "Image",
		icon: "ImageIcon",
		defaultSize: { width: 150, height: 150 },
		defaultProps: {
			imageSrc: "",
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
		],
	},
	separator: {
		type: "separator",
		label: "Separator",
		icon: "Minus",
		defaultSize: { width: 200, height: 2 },
		defaultProps: {
			// Visual
			bgColor: "#666666",
		} as any,
		properties: [
			{
				key: "bgColor",
				label: "Color",
				type: "color",
				defaultValue: "#666666",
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
			bgColor: "#ffffff",
		} as any,
		properties: [
			{
				key: "bgColor",
				label: "Background (background_color=)",
				type: "color",
				defaultValue: "#ffffff",
			},
		],
	},
};
