// Toga (BeeWare) container widget definitions
import { WidgetDefinition } from "../widget";

export const togaContainerWidgets: Record<string, WidgetDefinition> = {
	frame: {
		type: "frame",
		label: "Box",
		icon: "Square",
		defaultSize: { width: 250, height: 200 },
		defaultProps: {
			// Pack styling for container
			packDirection: "COLUMN",
			packPadding: 10,
			packFlex: 1,
			packAlignment: "start",
			// Visual
			bgColor: "#f3f4f6",
		} as any,
		properties: [
			{
				key: "packDirection",
				label: "Pack Direction",
				type: "select",
				options: [
					{ label: "Row", value: "ROW" },
					{ label: "Column", value: "COLUMN" },
				],
				defaultValue: "COLUMN",
			},
			{
				key: "packPadding",
				label: "Padding",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 10,
			},
			{
				key: "packFlex",
				label: "Flex (0=fixed, 1=grow)",
				type: "number",
				min: 0,
				max: 10,
				defaultValue: 1,
			},
			{
				key: "packAlignment",
				label: "Alignment",
				type: "select",
				options: [
					{ label: "Center", value: "center" },
					{ label: "Start (Top/Left)", value: "start" },
					{ label: "End (Bottom/Right)", value: "end" },
				],
				defaultValue: "start",
			},
			{
				key: "bgColor",
				label: "Background (style=Pack(background_color=))",
				type: "color",
				defaultValue: "#f3f4f6",
			},
		],
	},
	scrollframe: {
		type: "scrollframe",
		label: "ScrollContainer",
		icon: "ScrollText",
		defaultSize: { width: 250, height: 200 },
		defaultProps: {
			horizontal: true,
			vertical: true,
			// Pack styling
			packDirection: "COLUMN",
			packPadding: 5,
			packFlex: 1,
			// Visual
			bgColor: "#ffffff",
		} as any,
		properties: [
			{
				key: "horizontal",
				label: "Horizontal Scroll",
				type: "boolean",
				defaultValue: true,
			},
			{
				key: "vertical",
				label: "Vertical Scroll",
				type: "boolean",
				defaultValue: true,
			},
			{
				key: "packDirection",
				label: "Pack Direction",
				type: "select",
				options: [
					{ label: "Row", value: "ROW" },
					{ label: "Column", value: "COLUMN" },
				],
				defaultValue: "COLUMN",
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
			{
				key: "bgColor",
				label: "Background (style=Pack(background_color=))",
				type: "color",
				defaultValue: "#ffffff",
			},
		],
	},
	notebook: {
		type: "notebook",
		label: "OptionContainer",
		icon: "BookOpen",
		defaultSize: { width: 300, height: 250 },
		defaultProps: {
			tabs: "Tab 1,Tab 2,Tab 3",
			// Pack styling
			packPadding: 0,
			packFlex: 1,
			// Visual
			bgColor: "#f3f4f6",
		} as any,
		properties: [
			{
				key: "tabs",
				label: "Tabs (comma-separated)",
				type: "text",
				defaultValue: "Tab 1,Tab 2,Tab 3",
			},
			{
				key: "packFlex",
				label: "Flex (0=fixed, 1=grow)",
				type: "number",
				min: 0,
				max: 10,
				defaultValue: 1,
			},
			{
				key: "bgColor",
				label: "Background (style=Pack(background_color=))",
				type: "color",
				defaultValue: "#f3f4f6",
			},
		],
	},
	panedwindow: {
		type: "panedwindow",
		label: "SplitContainer",
		icon: "Columns",
		defaultSize: { width: 400, height: 250 },
		defaultProps: {
			direction: "horizontal",
			// Pack styling
			packPadding: 0,
			packFlex: 1,
			// Visual
			bgColor: "#f3f4f6",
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
				key: "packFlex",
				label: "Flex (0=fixed, 1=grow)",
				type: "number",
				min: 0,
				max: 10,
				defaultValue: 1,
			},
			{
				key: "bgColor",
				label: "Background (style=Pack(background_color=))",
				type: "color",
				defaultValue: "#f3f4f6",
			},
		],
	},
	treeview: {
		type: "treeview",
		label: "Tree",
		icon: "FolderTree",
		defaultSize: { width: 250, height: 200 },
		defaultProps: {
			headings: ["Name", "Value"],
			multiple_select: false,
			// Pack styling
			packPadding: 5,
			packFlex: 1,
			// Visual
			bgColor: "#ffffff",
			fgColor: "#000000",
			font: "System",
			fontSize: 13,
		} as any,
		properties: [
			{
				key: "headings",
				label: "Headings (comma-separated)",
				type: "text",
				defaultValue: "Name,Value",
			},
			{
				key: "multiple_select",
				label: "Multiple Selection",
				type: "boolean",
				defaultValue: false,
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
			{
				key: "bgColor",
				label: "Background (style=Pack(background_color=))",
				type: "color",
				defaultValue: "#ffffff",
			},
			{
				key: "fgColor",
				label: "Text Color (style=Pack(color=))",
				type: "color",
				defaultValue: "#000000",
			},
			{
				key: "font",
				label: "Font Family (style=Pack(font_family=))",
				type: "select",
				options: [
					{ label: "System", value: "System" },
					{ label: "Monospace", value: "Monospace" },
				],
				defaultValue: "System",
			},
			{
				key: "fontSize",
				label: "Font Size",
				type: "number",
				min: 8,
				max: 72,
				defaultValue: 13,
			},
		],
	},
	listbox: {
		type: "listbox",
		label: "Table",
		icon: "List",
		defaultSize: { width: 250, height: 150 },
		defaultProps: {
			headings: ["Item"],
			multiple_select: false,
			// Pack styling
			packPadding: 5,
			packFlex: 1,
			// Visual
			bgColor: "#ffffff",
			fgColor: "#000000",
			font: "System",
			fontSize: 13,
		} as any,
		properties: [
			{
				key: "headings",
				label: "Headings (comma-separated)",
				type: "text",
				defaultValue: "Item",
			},
			{
				key: "multiple_select",
				label: "Multiple Selection",
				type: "boolean",
				defaultValue: false,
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
			{
				key: "bgColor",
				label: "Background (style=Pack(background_color=))",
				type: "color",
				defaultValue: "#ffffff",
			},
			{
				key: "fgColor",
				label: "Text Color (style=Pack(color=))",
				type: "color",
				defaultValue: "#000000",
			},
			{
				key: "font",
				label: "Font Family (style=Pack(font_family=))",
				type: "select",
				options: [
					{ label: "System", value: "System" },
					{ label: "Monospace", value: "Monospace" },
				],
				defaultValue: "System",
			},
			{
				key: "fontSize",
				label: "Font Size",
				type: "number",
				min: 8,
				max: 72,
				defaultValue: 13,
			},
		],
	},
	menubar: {
		type: "menubar",
		label: "Menu Bar",
		icon: "Menu",
		defaultSize: { width: 400, height: 28 },
		defaultProps: {
			menus: "File,Edit,Help",
		} as any,
		properties: [
			{
				key: "menus",
				label: "Menu Items (comma-separated)",
				type: "text",
				defaultValue: "File,Edit,Help",
			},
		],
	},
};
