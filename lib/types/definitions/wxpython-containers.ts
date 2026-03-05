// wxPython container widget definitions
import { WidgetDefinition, WidgetProps } from "../widget";

export const wxPythonContainerWidgets: Record<string, WidgetDefinition> = {
	scrollframe: {
		type: "scrollframe",
		label: "ScrolledWindow",
		icon: "ScrollText",
		defaultSize: { width: 250, height: 200 },
		defaultProps: {
			style: "wx.VSCROLL|wx.HSCROLL",
			// Sizer properties
			sizerProportion: 1,
			sizerFlag: "wx.ALL|wx.EXPAND",
			sizerBorder: 5,
			sizerOrientation: "wx.VERTICAL",
			// Visual
			bgColor: "#ffffff",
		} as any,
		properties: [
			{
				key: "style",
				label: "Scroll Bars",
				type: "select",
				options: [
					{ label: "Both", value: "wx.VSCROLL|wx.HSCROLL" },
					{ label: "Vertical Only", value: "wx.VSCROLL" },
					{ label: "Horizontal Only", value: "wx.HSCROLL" },
				],
				defaultValue: "wx.VSCROLL|wx.HSCROLL",
			},
			{
				key: "sizerOrientation",
				label: "Sizer Orientation",
				type: "select",
				options: [
					{ label: "Vertical", value: "wx.VERTICAL" },
					{ label: "Horizontal", value: "wx.HORIZONTAL" },
				],
				defaultValue: "wx.VERTICAL",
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
					{ label: "All + Expand", value: "wx.ALL|wx.EXPAND" },
					{ label: "All Sides", value: "wx.ALL" },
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
			{
				key: "bgColor",
				label: "Background (SetBackgroundColour)",
				type: "color",
				defaultValue: "#ffffff",
			},
		],
	},
	notebook: {
		type: "notebook",
		label: "Notebook",
		icon: "BookOpen",
		defaultSize: { width: 300, height: 250 },
		defaultProps: {
			tabs: "Tab 1,Tab 2,Tab 3",
			style: "wx.NB_TOP",
			// Sizer properties
			sizerProportion: 1,
			sizerFlag: "wx.ALL|wx.EXPAND",
			sizerBorder: 5,
			// Visual
			bgColor: "#f0f0f0",
		} as any,
		properties: [
			{
				key: "tabs",
				label: "Tabs (comma-separated)",
				type: "text",
				defaultValue: "Tab 1,Tab 2,Tab 3",
			},
			{
				key: "style",
				label: "Tab Position",
				type: "select",
				options: [
					{ label: "Top", value: "wx.NB_TOP" },
					{ label: "Bottom", value: "wx.NB_BOTTOM" },
					{ label: "Left", value: "wx.NB_LEFT" },
					{ label: "Right", value: "wx.NB_RIGHT" },
				],
				defaultValue: "wx.NB_TOP",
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
					{ label: "All + Expand", value: "wx.ALL|wx.EXPAND" },
					{ label: "All Sides", value: "wx.ALL" },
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
			{
				key: "bgColor",
				label: "Background (SetBackgroundColour)",
				type: "color",
				defaultValue: "#f0f0f0",
			},
		],
	},
	labelframe: {
		type: "labelframe",
		label: "StaticBox",
		icon: "PanelTop",
		defaultSize: { width: 250, height: 180 },
		defaultProps: {
			labelText: "Group",
			// Sizer properties
			sizerProportion: 1,
			sizerFlag: "wx.ALL|wx.EXPAND",
			sizerBorder: 10,
			sizerOrientation: "wx.VERTICAL",
			// Visual
			bgColor: "#f0f0f0",
			font: "Default",
			fontSize: 10,
		} as any,
		properties: [
			{
				key: "labelText",
				label: "Label",
				type: "text",
				defaultValue: "Group",
			},
			{
				key: "sizerOrientation",
				label: "Sizer Orientation",
				type: "select",
				options: [
					{ label: "Vertical", value: "wx.VERTICAL" },
					{ label: "Horizontal", value: "wx.HORIZONTAL" },
				],
				defaultValue: "wx.VERTICAL",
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
					{ label: "All + Expand", value: "wx.ALL|wx.EXPAND" },
					{ label: "All Sides", value: "wx.ALL" },
				],
				defaultValue: "wx.ALL|wx.EXPAND",
			},
			{
				key: "sizerBorder",
				label: "Border Width",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 10,
			},
			{
				key: "bgColor",
				label: "Background (SetBackgroundColour)",
				type: "color",
				defaultValue: "#f0f0f0",
			},
			{
				key: "font",
				label: "Font Family (SetFont)",
				type: "select",
				options: [
					{ label: "Default", value: "Default" },
					{ label: "Swiss", value: "Swiss" },
				],
				defaultValue: "Default",
			},
			{
				key: "fontSize",
				label: "Font Size",
				type: "number",
				min: 7,
				max: 72,
				defaultValue: 10,
			},
		],
	},
	panedwindow: {
		type: "panedwindow",
		label: "SplitterWindow",
		icon: "Columns",
		defaultSize: { width: 400, height: 250 },
		defaultProps: {
			style: "wx.SP_3D",
			orientation: "horizontal",
			sashPosition: 200,
			// Sizer properties
			sizerProportion: 1,
			sizerFlag: "wx.ALL|wx.EXPAND",
			sizerBorder: 5,
			// Visual
			bgColor: "#f0f0f0",
		} as any,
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
				key: "sashPosition",
				label: "Sash Position",
				type: "number",
				min: 50,
				max: 500,
				defaultValue: 200,
			},
			{
				key: "style",
				label: "Style",
				type: "select",
				options: [
					{ label: "3D", value: "wx.SP_3D" },
					{ label: "3D Border", value: "wx.SP_3D|wx.SP_BORDER" },
					{ label: "No XP Theme", value: "wx.SP_NO_XP_THEME" },
					{ label: "Live Update", value: "wx.SP_LIVE_UPDATE" },
				],
				defaultValue: "wx.SP_3D",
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
					{ label: "All + Expand", value: "wx.ALL|wx.EXPAND" },
					{ label: "All Sides", value: "wx.ALL" },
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
			{
				key: "bgColor",
				label: "Background (SetBackgroundColour)",
				type: "color",
				defaultValue: "#f0f0f0",
			},
		],
	},
	treeview: {
		type: "treeview",
		label: "TreeCtrl",
		icon: "FolderTree",
		defaultSize: { width: 250, height: 200 },
		defaultProps: {
			style: "wx.TR_DEFAULT_STYLE",
			// Sizer properties
			sizerProportion: 1,
			sizerFlag: "wx.ALL|wx.EXPAND",
			sizerBorder: 5,
			// Visual
			bgColor: "#ffffff",
			fgColor: "#000000",
			font: "Default",
			fontSize: 10,
		} as any,
		properties: [
			{
				key: "style",
				label: "Style",
				type: "select",
				options: [
					{ label: "Default", value: "wx.TR_DEFAULT_STYLE" },
					{ label: "Has Buttons", value: "wx.TR_HAS_BUTTONS" },
					{ label: "Lines at Root", value: "wx.TR_LINES_AT_ROOT" },
					{ label: "Multiple", value: "wx.TR_MULTIPLE" },
				],
				defaultValue: "wx.TR_DEFAULT_STYLE",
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
					{ label: "All + Expand", value: "wx.ALL|wx.EXPAND" },
					{ label: "All Sides", value: "wx.ALL" },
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
			{
				key: "bgColor",
				label: "Background (SetBackgroundColour)",
				type: "color",
				defaultValue: "#ffffff",
			},
			{
				key: "fgColor",
				label: "Text Color (SetForegroundColour)",
				type: "color",
				defaultValue: "#000000",
			},
			{
				key: "font",
				label: "Font Family (SetFont)",
				type: "select",
				options: [
					{ label: "Default", value: "Default" },
				],
				defaultValue: "Default",
			},
			{
				key: "fontSize",
				label: "Font Size",
				type: "number",
				min: 7,
				max: 72,
				defaultValue: 10,
			},
		],
	},
	menubar: {
		type: "menubar",
		label: "Menu Bar",
		icon: "Menu",
		defaultSize: { width: 400, height: 25 },
		defaultProps: {
			menus: "File,Edit,View,Help",
			// Visual
			bgColor: "#f0f0f0",
			fgColor: "#000000",
			font: "Default",
			fontSize: 9,
		} as any,
		properties: [
			{
				key: "menus",
				label: "Menus (comma-separated)",
				type: "text",
				defaultValue: "File,Edit,View,Help",
			},
			{
				key: "bgColor",
				label: "Background (SetBackgroundColour)",
				type: "color",
				defaultValue: "#f0f0f0",
			},
			{
				key: "fgColor",
				label: "Text Color (SetForegroundColour)",
				type: "color",
				defaultValue: "#000000",
			},
			{
				key: "font",
				label: "Font Family (SetFont)",
				type: "select",
				options: [
					{ label: "Default", value: "Default" },
				],
				defaultValue: "Default",
			},
			{
				key: "fontSize",
				label: "Font Size",
				type: "number",
				min: 7,
				max: 72,
				defaultValue: 9,
			},
		],
	},
	collapsiblepane: {
		type: "collapsiblepane",
		label: "CollapsiblePane",
		icon: "PanelTopOpen",
		defaultSize: { width: 280, height: 120 },
		defaultProps: {
			text: "Collapsible Section",
			collapsed: false,
		} as WidgetProps,
		properties: [
			{ key: "text", label: "Label (label=)", type: "text", defaultValue: "Collapsible Section" },
			{ key: "collapsed", label: "Initially Collapsed (Collapse)", type: "boolean", defaultValue: false },
		],
	},
};
