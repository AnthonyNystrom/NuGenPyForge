// Display widget definitions
import { WidgetDefinition, WidgetProps } from "../widget";

export const displayWidgets: Record<string, WidgetDefinition> = {
	progressbar: {
		type: "progressbar",
		label: "Progress Bar",
		icon: "Loader",
		defaultSize: { width: 200, height: 24 },
		defaultProps: {
			mode: "determinate",
			maximum: 100,
			bgColor: "#e5e7eb",
			fgColor: "#3b82f6",
		} as WidgetProps,
		properties: [
			{
				key: "mode",
				label: "Mode",
				type: "select",
				options: [
					{ label: "Determinate", value: "determinate" },
					{ label: "Indeterminate", value: "indeterminate" },
				],
				defaultValue: "determinate",
			},
			{
				key: "maximum",
				label: "Maximum",
				type: "number",
				min: 1,
				max: 1000,
				defaultValue: 100,
			},
			{
				key: "bgColor",
				label: "Background",
				type: "color",
				defaultValue: "#e5e7eb",
			},
			{
				key: "fgColor",
				label: "Progress Color",
				type: "color",
				defaultValue: "#3b82f6",
			},
		],
	},
	separator: {
		type: "separator",
		label: "Separator",
		icon: "Minus",
		defaultSize: { width: 200, height: 2 },
		defaultProps: {
			orientation: "horizontal",
			bgColor: "#e5e7eb",
		} as WidgetProps,
		properties: [
			{
				key: "orientation",
				label: "Orientation",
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
				defaultValue: "#e5e7eb",
			},
		],
	},
	canvas: {
		type: "canvas",
		label: "Canvas",
		icon: "PenTool",
		defaultSize: { width: 300, height: 200 },
		defaultProps: {
			canvasBgColor: "#ffffff",
			borderWidth: 1,
			borderColor: "#d1d5db",
		} as WidgetProps,
		properties: [
			{
				key: "canvasBgColor",
				label: "Background",
				type: "color",
				defaultValue: "#ffffff",
			},
			{
				key: "borderWidth",
				label: "Border Width",
				type: "number",
				min: 0,
				max: 10,
				defaultValue: 1,
			},
			{
				key: "borderColor",
				label: "Border Color",
				type: "color",
				defaultValue: "#d1d5db",
			},
		],
	},
	image: {
		type: "image",
		label: "Image",
		icon: "ImageIcon",
		defaultSize: { width: 150, height: 150 },
		defaultProps: {
			imageSrc: "",
			bgColor: "transparent",
		} as WidgetProps,
		properties: [
			{
				key: "imageSrc",
				label: "Image",
				type: "image",
				defaultValue: "",
			},
			{
				key: "bgColor",
				label: "Background",
				type: "color",
				defaultValue: "transparent",
			},
		],
	},
};
