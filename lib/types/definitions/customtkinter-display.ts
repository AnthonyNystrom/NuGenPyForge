// CustomTkinter display widget definitions
// Based on CustomTkinter's modern themed display set
import { WidgetDefinition, WidgetProps } from "../widget";

export const customtkinterDisplayWidgets: Record<string, WidgetDefinition> = {
	progressbar: {
		type: "progressbar",
		label: "ProgressBar",
		icon: "Loader",
		defaultSize: { width: 200, height: 24 },
		defaultProps: {
			mode: "determinate",
			maximum: 100,
			corner_radius: 1000,
			border_width: 0,
			progress_color: "#3b82f6",
			border_color: "#565b5e",
			bgColor: "#e5e7eb",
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
				key: "corner_radius",
				label: "Corner Radius",
				type: "number",
				min: 0,
				max: 1000,
				defaultValue: 1000,
			},
			{
				key: "border_width",
				label: "Border Width",
				type: "number",
				min: 0,
				max: 5,
				defaultValue: 0,
			},
			{
				key: "progress_color",
				label: "Progress Color",
				type: "color",
				defaultValue: "#3b82f6",
			},
			{
				key: "border_color",
				label: "Border Color",
				type: "color",
				defaultValue: "#565b5e",
			},
			{
				key: "bgColor",
				label: "Track Color (fg_color)",
				type: "color",
				defaultValue: "#e5e7eb",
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
				label: "Color (fg_color)",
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
				label: "Background (fg_color)",
				type: "color",
				defaultValue: "transparent",
			},
		],
	},
	scrollbar: {
		type: "scrollbar",
		label: "Scrollbar",
		icon: "SlidersHorizontal",
		defaultSize: { width: 16, height: 200 },
		defaultProps: {
			orientation: "vertical",
			bgColor: "#2b2b2b",
		} as WidgetProps,
		properties: [
			{ key: "orientation", label: "Orientation (orientation=)", type: "select", options: [{ label: "Vertical", value: "vertical" }, { label: "Horizontal", value: "horizontal" }], defaultValue: "vertical" },
			{ key: "bgColor", label: "Background (fg_color)", type: "color", defaultValue: "#2b2b2b" },
		],
	},
};
