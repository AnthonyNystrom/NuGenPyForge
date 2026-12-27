// Tkinter container widget definitions
// Properties are listed explicitly — no commonProperties spread
import { WidgetDefinition, WidgetProps } from "../widget";

export const tkinterContainerWidgets: Record<string, WidgetDefinition> = {
	menubar: {
		type: "menubar",
		label: "Menu Bar",
		icon: "Menu",
		defaultSize: { width: 400, height: 25 },
		defaultProps: {
			menus: "File,Edit,View,Help",
			bgColor: "#f3f4f6",
			fgColor: "#000000",
			font: "Arial",
			fontSize: 11,
			fontWeight: "normal",
		} as WidgetProps,
		properties: [
			{ key: "menus", label: "Menu Items (comma-separated)", type: "text", defaultValue: "File,Edit,View,Help" },
			{ key: "bgColor", label: "Background (bg=)", type: "color", defaultValue: "#f3f4f6" },
			{ key: "fgColor", label: "Text Color (fg=)", type: "color", defaultValue: "#000000" },
			{
				key: "font",
				label: "Font Family (font=)",
				type: "select",
				options: [
					{ label: "Arial", value: "Arial" },
					{ label: "Helvetica", value: "Helvetica" },
					{ label: "Times New Roman", value: "Times New Roman" },
					{ label: "Courier New", value: "Courier New" },
					{ label: "Verdana", value: "Verdana" },
					{ label: "TkDefaultFont", value: "TkDefaultFont" },
				],
				defaultValue: "Arial",
			},
			{ key: "fontSize", label: "Font Size", type: "number", min: 8, max: 72, defaultValue: 11 },
			{
				key: "fontWeight",
				label: "Font Weight",
				type: "select",
				options: [
					{ label: "Normal", value: "normal" },
					{ label: "Bold", value: "bold" },
				],
				defaultValue: "normal",
			},
		],
	},

	treeview: {
		type: "treeview",
		label: "Treeview",
		icon: "FolderTree",
		defaultSize: { width: 250, height: 200 },
		defaultProps: {
			columns: "Name,Value,Type",
			heading: true,
			bgColor: "#ffffff",
			fgColor: "#000000",
			font: "Arial",
			fontSize: 12,
			fontWeight: "normal",
		} as WidgetProps,
		properties: [
			{ key: "columns", label: "Columns (comma-separated)", type: "text", defaultValue: "Name,Value,Type" },
			{ key: "heading", label: "Show Headings", type: "boolean", defaultValue: true },
			{ key: "bgColor", label: "Background (bg=)", type: "color", defaultValue: "#ffffff" },
			{ key: "fgColor", label: "Text Color (fg=)", type: "color", defaultValue: "#000000" },
			{
				key: "font",
				label: "Font Family (font=)",
				type: "select",
				options: [
					{ label: "Arial", value: "Arial" },
					{ label: "Helvetica", value: "Helvetica" },
					{ label: "Times New Roman", value: "Times New Roman" },
					{ label: "Courier New", value: "Courier New" },
					{ label: "Verdana", value: "Verdana" },
					{ label: "TkDefaultFont", value: "TkDefaultFont" },
				],
				defaultValue: "Arial",
			},
			{ key: "fontSize", label: "Font Size", type: "number", min: 8, max: 72, defaultValue: 12 },
			{
				key: "fontWeight",
				label: "Font Weight",
				type: "select",
				options: [
					{ label: "Normal", value: "normal" },
					{ label: "Bold", value: "bold" },
				],
				defaultValue: "normal",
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
			bgColor: "#f3f4f6",
			fgColor: "#000000",
			font: "Arial",
			fontSize: 12,
			fontWeight: "normal",
		} as WidgetProps,
		properties: [
			{ key: "tabs", label: "Tabs (comma-separated)", type: "text", defaultValue: "Tab 1,Tab 2,Tab 3" },
			{ key: "bgColor", label: "Background (bg=)", type: "color", defaultValue: "#f3f4f6" },
			{ key: "fgColor", label: "Text Color (fg=)", type: "color", defaultValue: "#000000" },
			{
				key: "font",
				label: "Font Family (font=)",
				type: "select",
				options: [
					{ label: "Arial", value: "Arial" },
					{ label: "Helvetica", value: "Helvetica" },
					{ label: "Times New Roman", value: "Times New Roman" },
					{ label: "Courier New", value: "Courier New" },
					{ label: "Verdana", value: "Verdana" },
					{ label: "TkDefaultFont", value: "TkDefaultFont" },
				],
				defaultValue: "Arial",
			},
			{ key: "fontSize", label: "Font Size", type: "number", min: 8, max: 72, defaultValue: 12 },
			{
				key: "fontWeight",
				label: "Font Weight",
				type: "select",
				options: [
					{ label: "Normal", value: "normal" },
					{ label: "Bold", value: "bold" },
				],
				defaultValue: "normal",
			},
		],
	},

	labelframe: {
		type: "labelframe",
		label: "LabelFrame",
		icon: "PanelTop",
		defaultSize: { width: 250, height: 180 },
		defaultProps: {
			labelText: "Group",
			relief: "groove",
			bgColor: "#f3f4f6",
			fgColor: "#000000",
			font: "Arial",
			fontSize: 12,
			fontWeight: "normal",
			borderWidth: 1,
			borderColor: "#e5e7eb",
		} as WidgetProps,
		properties: [
			{ key: "labelText", label: "Title", type: "text", defaultValue: "Group" },
			{
				key: "relief",
				label: "Relief",
				type: "select",
				options: [
					{ label: "Flat", value: "flat" },
					{ label: "Raised", value: "raised" },
					{ label: "Sunken", value: "sunken" },
					{ label: "Groove", value: "groove" },
					{ label: "Ridge", value: "ridge" },
				],
				defaultValue: "groove",
			},
			{ key: "bgColor", label: "Background (bg=)", type: "color", defaultValue: "#f3f4f6" },
			{ key: "fgColor", label: "Text Color (fg=)", type: "color", defaultValue: "#000000" },
			{
				key: "font",
				label: "Font Family (font=)",
				type: "select",
				options: [
					{ label: "Arial", value: "Arial" },
					{ label: "Helvetica", value: "Helvetica" },
					{ label: "Times New Roman", value: "Times New Roman" },
					{ label: "Courier New", value: "Courier New" },
					{ label: "Verdana", value: "Verdana" },
					{ label: "TkDefaultFont", value: "TkDefaultFont" },
				],
				defaultValue: "Arial",
			},
			{ key: "fontSize", label: "Font Size", type: "number", min: 8, max: 72, defaultValue: 12 },
			{
				key: "fontWeight",
				label: "Font Weight",
				type: "select",
				options: [
					{ label: "Normal", value: "normal" },
					{ label: "Bold", value: "bold" },
				],
				defaultValue: "normal",
			},
			{ key: "borderWidth", label: "Border Width", type: "number", min: 0, max: 10, defaultValue: 1 },
			{ key: "borderColor", label: "Border Color", type: "color", defaultValue: "#e5e7eb" },
		],
	},

	scrollframe: {
		type: "scrollframe",
		label: "Scrollable Frame",
		icon: "ScrollText",
		defaultSize: { width: 250, height: 200 },
		defaultProps: {
			bgColor: "#f3f4f6",
			borderWidth: 1,
			borderColor: "#e5e7eb",
		} as WidgetProps,
		properties: [
			{ key: "bgColor", label: "Background (bg=)", type: "color", defaultValue: "#f3f4f6" },
			{ key: "borderWidth", label: "Border Width", type: "number", min: 0, max: 10, defaultValue: 1 },
			{ key: "borderColor", label: "Border Color", type: "color", defaultValue: "#e5e7eb" },
		],
	},

	panedwindow: {
		type: "panedwindow",
		label: "PanedWindow",
		icon: "Columns",
		defaultSize: { width: 400, height: 250 },
		defaultProps: {
			orientation: "horizontal",
			sashWidth: 4,
			bgColor: "#f3f4f6",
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
			{ key: "sashWidth", label: "Divider Width", type: "number", min: 1, max: 20, defaultValue: 4 },
			{ key: "bgColor", label: "Background (bg=)", type: "color", defaultValue: "#f3f4f6" },
		],
	},
};
