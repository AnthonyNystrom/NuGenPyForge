// Toga (BeeWare) display widget definitions
import { WidgetDefinition, WidgetProps } from "../widget";

export const togaDisplayWidgets: Record<string, WidgetDefinition> = {
	progressbar: {
		type: "progressbar",
		label: "ProgressBar",
		icon: "Loader",
		defaultSize: { width: 200, height: 24 },
		defaultProps: {
			max: 100,
			value: 0,
			running: false,
			// Pack styling
			packDirection: "ROW",
			packPadding: 5,
			packFlex: 1,
			packAlignment: "center",
		} as any,
		properties: [
			{
				key: "max",
				label: "Maximum",
				type: "number",
				min: 1,
				max: 1000,
				defaultValue: 100,
			},
			{
				key: "value",
				label: "Value",
				type: "number",
				min: 0,
				max: 100,
				defaultValue: 0,
			},
			{
				key: "running",
				label: "Running (indeterminate)",
				type: "boolean",
				defaultValue: false,
			},
			{
				key: "packDirection",
				label: "Pack Direction",
				type: "select",
				options: [
					{ label: "Row", value: "ROW" },
					{ label: "Column", value: "COLUMN" },
				],
				defaultValue: "ROW",
			},
			{
				key: "packPadding",
				label: "Padding",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
			{
				key: "packFlex",
				label: "Flex (0=fixed, 1=grow)",
				type: "number",
				min: 0,
				max: 10,
				defaultValue: 1,
			},
		],
	},
	separator: {
		type: "separator",
		label: "Divider",
		icon: "Minus",
		defaultSize: { width: 200, height: 2 },
		defaultProps: {
			direction: "horizontal",
			// Pack styling
			packDirection: "ROW",
			packPadding: 5,
			packFlex: 1,
			packAlignment: "center",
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
				key: "packDirection",
				label: "Pack Direction",
				type: "select",
				options: [
					{ label: "Row", value: "ROW" },
					{ label: "Column", value: "COLUMN" },
				],
				defaultValue: "ROW",
			},
			{
				key: "packPadding",
				label: "Padding",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
			{
				key: "packFlex",
				label: "Flex (0=fixed, 1=grow)",
				type: "number",
				min: 0,
				max: 10,
				defaultValue: 1,
			},
		],
	},
	canvas: {
		type: "canvas",
		label: "Canvas",
		icon: "PenTool",
		defaultSize: { width: 300, height: 200 },
		defaultProps: {
			// Pack styling
			packDirection: "ROW",
			packPadding: 5,
			packFlex: 1,
			packAlignment: "start",
			// Visual
			bgColor: "#ffffff",
		} as any,
		properties: [
			{
				key: "bgColor",
				label: "Background (style=Pack(background_color=))",
				type: "color",
				defaultValue: "#ffffff",
			},
			{
				key: "packDirection",
				label: "Pack Direction",
				type: "select",
				options: [
					{ label: "Row", value: "ROW" },
					{ label: "Column", value: "COLUMN" },
				],
				defaultValue: "ROW",
			},
			{
				key: "packPadding",
				label: "Padding",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
			{
				key: "packFlex",
				label: "Flex (0=fixed, 1=grow)",
				type: "number",
				min: 0,
				max: 10,
				defaultValue: 1,
			},
		],
	},
	image: {
		type: "image",
		label: "ImageView",
		icon: "ImageIcon",
		defaultSize: { width: 150, height: 150 },
		defaultProps: {
			imageSrc: "",
			// Pack styling
			packDirection: "ROW",
			packPadding: 5,
			packFlex: 0,
			packAlignment: "center",
			// Visual
			bgColor: "transparent",
		} as any,
		properties: [
			{
				key: "imageSrc",
				label: "Image",
				type: "image",
				defaultValue: "",
			},
			{
				key: "bgColor",
				label: "Background (style=Pack(background_color=))",
				type: "color",
				defaultValue: "transparent",
			},
			{
				key: "packDirection",
				label: "Pack Direction",
				type: "select",
				options: [
					{ label: "Row", value: "ROW" },
					{ label: "Column", value: "COLUMN" },
				],
				defaultValue: "ROW",
			},
			{
				key: "packPadding",
				label: "Padding",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
			{
				key: "packFlex",
				label: "Flex (0=fixed, 1=grow)",
				type: "number",
				min: 0,
				max: 10,
				defaultValue: 0,
			},
		],
	},
};
