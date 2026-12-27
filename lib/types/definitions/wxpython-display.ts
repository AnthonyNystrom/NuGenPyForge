// wxPython display widget definitions
import { WidgetDefinition } from "../widget";

export const wxPythonDisplayWidgets: Record<string, WidgetDefinition> = {
	progressbar: {
		type: "progressbar",
		label: "Gauge",
		icon: "Loader",
		defaultSize: { width: 200, height: 24 },
		defaultProps: {
			range: 100,
			value: 0,
			style: "wx.GA_HORIZONTAL",
			// Sizer properties
			sizerProportion: 1,
			sizerFlag: "wx.ALL|wx.EXPAND",
			sizerBorder: 5,
			sizerAlign: "wx.ALIGN_CENTER_VERTICAL",
		} as any,
		properties: [
			{
				key: "range",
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
				key: "style",
				label: "Style",
				type: "select",
				options: [
					{ label: "Horizontal", value: "wx.GA_HORIZONTAL" },
					{ label: "Vertical", value: "wx.GA_VERTICAL" },
					{ label: "Smooth", value: "wx.GA_HORIZONTAL|wx.GA_SMOOTH" },
				],
				defaultValue: "wx.GA_HORIZONTAL",
			},
			{
				key: "sizerProportion",
				label: "Proportion (0=fixed)",
				type: "number",
				min: 0,
				max: 10,
				defaultValue: 1,
			},
			{
				key: "sizerFlag",
				label: "Sizer Flags",
				type: "select",
				options: [
					{ label: "All Sides", value: "wx.ALL" },
					{ label: "All Sides + Expand", value: "wx.ALL|wx.EXPAND" },
					{ label: "Top & Bottom", value: "wx.TOP|wx.BOTTOM" },
					{ label: "Left & Right", value: "wx.LEFT|wx.RIGHT" },
				],
				defaultValue: "wx.ALL|wx.EXPAND",
			},
			{
				key: "sizerBorder",
				label: "Border Width",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
		],
	},
	separator: {
		type: "separator",
		label: "StaticLine",
		icon: "Minus",
		defaultSize: { width: 200, height: 2 },
		defaultProps: {
			style: "wx.LI_HORIZONTAL",
			// Sizer properties
			sizerProportion: 0,
			sizerFlag: "wx.ALL|wx.EXPAND",
			sizerBorder: 5,
		} as any,
		properties: [
			{
				key: "style",
				label: "Orientation",
				type: "select",
				options: [
					{ label: "Horizontal", value: "wx.LI_HORIZONTAL" },
					{ label: "Vertical", value: "wx.LI_VERTICAL" },
				],
				defaultValue: "wx.LI_HORIZONTAL",
			},
			{
				key: "sizerProportion",
				label: "Proportion (0=fixed)",
				type: "number",
				min: 0,
				max: 10,
				defaultValue: 0,
			},
			{
				key: "sizerFlag",
				label: "Sizer Flags",
				type: "select",
				options: [
					{ label: "All Sides", value: "wx.ALL" },
					{ label: "All Sides + Expand", value: "wx.ALL|wx.EXPAND" },
					{ label: "Top & Bottom", value: "wx.TOP|wx.BOTTOM" },
					{ label: "Left & Right", value: "wx.LEFT|wx.RIGHT" },
				],
				defaultValue: "wx.ALL|wx.EXPAND",
			},
			{
				key: "sizerBorder",
				label: "Border Width",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
		],
	},
	canvas: {
		type: "canvas",
		label: "Panel (DC)",
		icon: "PenTool",
		defaultSize: { width: 300, height: 200 },
		defaultProps: {
			// Sizer properties
			sizerProportion: 1,
			sizerFlag: "wx.ALL|wx.EXPAND",
			sizerBorder: 5,
			// Visual
			bgColor: "#ffffff",
		} as any,
		properties: [
			{
				key: "bgColor",
				label: "Background (SetBackgroundColour)",
				type: "color",
				defaultValue: "#ffffff",
			},
			{
				key: "sizerProportion",
				label: "Proportion (0=fixed)",
				type: "number",
				min: 0,
				max: 10,
				defaultValue: 1,
			},
			{
				key: "sizerFlag",
				label: "Sizer Flags",
				type: "select",
				options: [
					{ label: "All Sides", value: "wx.ALL" },
					{ label: "All Sides + Expand", value: "wx.ALL|wx.EXPAND" },
					{ label: "Top & Bottom", value: "wx.TOP|wx.BOTTOM" },
					{ label: "Left & Right", value: "wx.LEFT|wx.RIGHT" },
				],
				defaultValue: "wx.ALL|wx.EXPAND",
			},
			{
				key: "sizerBorder",
				label: "Border Width",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
		],
	},
	image: {
		type: "image",
		label: "StaticBitmap",
		icon: "ImageIcon",
		defaultSize: { width: 150, height: 150 },
		defaultProps: {
			imageSrc: "",
			// Sizer properties
			sizerProportion: 0,
			sizerFlag: "wx.ALL",
			sizerBorder: 5,
			sizerAlign: "wx.ALIGN_CENTER",
			// Visual
			bgColor: "transparent",
		} as any,
		properties: [
			{
				key: "imageSrc",
				label: "Image Path",
				type: "image",
				defaultValue: "",
			},
			{
				key: "bgColor",
				label: "Background (SetBackgroundColour)",
				type: "color",
				defaultValue: "transparent",
			},
			{
				key: "sizerProportion",
				label: "Proportion (0=fixed)",
				type: "number",
				min: 0,
				max: 10,
				defaultValue: 0,
			},
			{
				key: "sizerFlag",
				label: "Sizer Flags",
				type: "select",
				options: [
					{ label: "All Sides", value: "wx.ALL" },
					{ label: "Top & Bottom", value: "wx.TOP|wx.BOTTOM" },
					{ label: "Left & Right", value: "wx.LEFT|wx.RIGHT" },
				],
				defaultValue: "wx.ALL",
			},
			{
				key: "sizerBorder",
				label: "Border Width",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
			{
				key: "sizerAlign",
				label: "Alignment",
				type: "select",
				options: [
					{ label: "Center", value: "wx.ALIGN_CENTER" },
					{ label: "Left", value: "wx.ALIGN_LEFT" },
					{ label: "Right", value: "wx.ALIGN_RIGHT" },
				],
				defaultValue: "wx.ALIGN_CENTER",
			},
		],
	},
};
