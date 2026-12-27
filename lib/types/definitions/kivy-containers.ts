// Kivy container widget definitions
import { WidgetDefinition } from "../widget";

export const kivyContainerWidgets: Record<string, WidgetDefinition> = {
	// Kivy FloatLayout as basic frame container
	frame: {
		type: "frame",
		label: "FloatLayout",
		icon: "Square",
		defaultSize: { width: 250, height: 200 },
		defaultProps: {
			orientation: "vertical",
			// Size hint styling
			padding: 10,
			spacing: 5,
			// Visual
			bgColor: "#f3f4f6",
		} as any,
		properties: [
			{
				key: "orientation",
				label: "Orientation",
				type: "select",
				options: [
					{ label: "Vertical", value: "vertical" },
					{ label: "Horizontal", value: "horizontal" },
				],
				defaultValue: "vertical",
			},
			{
				key: "padding",
				label: "Padding",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 10,
			},
			{
				key: "spacing",
				label: "Spacing",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
			{
				key: "bgColor",
				label: "Background (background_color=)",
				type: "color",
				defaultValue: "#f3f4f6",
			},
		],
	},
	// Kivy BoxLayout with a Label header to simulate LabelFrame
	labelframe: {
		type: "labelframe",
		label: "Label Frame",
		icon: "RectangleHorizontal",
		defaultSize: { width: 250, height: 180 },
		defaultProps: {
			labelText: "Group",
			orientation: "vertical",
			// Size hint styling
			padding: 5,
			spacing: 5,
			// Visual
			bgColor: "#f3f4f6",
			fgColor: "#ffffff",
		} as any,
		properties: [
			{
				key: "labelText",
				label: "Group Label",
				type: "text",
				defaultValue: "Group",
			},
			{
				key: "orientation",
				label: "Orientation",
				type: "select",
				options: [
					{ label: "Vertical", value: "vertical" },
					{ label: "Horizontal", value: "horizontal" },
				],
				defaultValue: "vertical",
			},
			{
				key: "padding",
				label: "Padding",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
			{
				key: "spacing",
				label: "Spacing",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
			{
				key: "bgColor",
				label: "Background (background_color=)",
				type: "color",
				defaultValue: "#f3f4f6",
			},
			{
				key: "fgColor",
				label: "Label Color (color=)",
				type: "color",
				defaultValue: "#ffffff",
			},
		],
	},
	// Kivy ScrollView as scroll container
	scrollframe: {
		type: "scrollframe",
		label: "ScrollView",
		icon: "ScrollText",
		defaultSize: { width: 250, height: 200 },
		defaultProps: {
			horizontal: true,
			vertical: true,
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
				key: "bgColor",
				label: "Background (background_color=)",
				type: "color",
				defaultValue: "#ffffff",
			},
		],
	},
	// Kivy TabbedPanel as notebook/tab container
	notebook: {
		type: "notebook",
		label: "TabbedPanel",
		icon: "BookOpen",
		defaultSize: { width: 300, height: 250 },
		defaultProps: {
			tabs: "Tab 1,Tab 2,Tab 3",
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
				key: "bgColor",
				label: "Background (background_color=)",
				type: "color",
				defaultValue: "#f3f4f6",
			},
		],
	},
	// Kivy TreeView widget for hierarchical data
	treeview: {
		type: "treeview",
		label: "TreeView",
		icon: "FolderTree",
		defaultSize: { width: 250, height: 200 },
		defaultProps: {
			root_options: '{"text": "Root"}',
			// Visual
			bgColor: "#222222",
			fgColor: "#ffffff",
		} as any,
		properties: [
			{
				key: "root_options",
				label: "Root Node Options",
				type: "text",
				defaultValue: '{"text": "Root"}',
			},
			{
				key: "bgColor",
				label: "Background (background_color=)",
				type: "color",
				defaultValue: "#222222",
			},
			{
				key: "fgColor",
				label: "Text Color (color=)",
				type: "color",
				defaultValue: "#ffffff",
			},
		],
	},
	// Kivy Splitter widget as paned window
	panedwindow: {
		type: "panedwindow",
		label: "Splitter",
		icon: "Columns",
		defaultSize: { width: 400, height: 250 },
		defaultProps: {
			orientation: "horizontal",
			// Visual
			bgColor: "#f3f4f6",
		} as any,
		properties: [
			{
				key: "orientation",
				label: "Direction (sizable_from=)",
				type: "select",
				options: [
					{ label: "Horizontal (resize from right)", value: "horizontal" },
					{ label: "Vertical (resize from bottom)", value: "vertical" },
				],
				defaultValue: "horizontal",
			},
			{
				key: "bgColor",
				label: "Background (background_color=)",
				type: "color",
				defaultValue: "#f3f4f6",
			},
		],
	},
};
