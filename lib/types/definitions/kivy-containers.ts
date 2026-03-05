// Kivy container widget definitions
import { WidgetDefinition, WidgetProps } from "../widget";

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
			size_hint_x: 1,
			size_hint_y: 1,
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
			size_hint_x: 1,
			size_hint_y: 1,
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
			// Size hint styling
			size_hint_x: 1,
			size_hint_y: 1,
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
			// Size hint styling
			size_hint_x: 1,
			size_hint_y: 1,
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
			// Size hint styling
			size_hint_x: 1,
			size_hint_y: 1,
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
	// Kivy Splitter widget as paned window
	panedwindow: {
		type: "panedwindow",
		label: "Splitter",
		icon: "Columns",
		defaultSize: { width: 400, height: 250 },
		defaultProps: {
			orientation: "horizontal",
			// Size hint styling
			size_hint_x: 1,
			size_hint_y: 1,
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
			{
				key: "bgColor",
				label: "Background (background_color=)",
				type: "color",
				defaultValue: "#f3f4f6",
			},
		],
	},
};
