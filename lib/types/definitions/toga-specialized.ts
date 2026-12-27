// Toga (BeeWare) specialized widget definitions
import { WidgetDefinition, WidgetProps } from "../widget";

export const togaSpecializedWidgets: Record<string, WidgetDefinition> = {
	// Toga has InfoDialog for message boxes
	messagebox: {
		type: "messagebox",
		label: "Message Dialog",
		icon: "MessageSquare",
		defaultSize: { width: 300, height: 150 },
		defaultProps: {
			title: "Message",
			message: "Your message here",
			dialogType: "info",
			// Pack styling
			packPadding: 5,
			packFlex: 0,
		} as any,
		properties: [
			{
				key: "title",
				label: "Title",
				type: "text",
				defaultValue: "Message",
			},
			{
				key: "message",
				label: "Message",
				type: "text",
				defaultValue: "Your message here",
			},
			{
				key: "dialogType",
				label: "Dialog Type",
				type: "select",
				options: [
					{ label: "Info", value: "info" },
					{ label: "Error", value: "error" },
					{ label: "Question", value: "question" },
					{ label: "Confirm", value: "confirm" },
				],
				defaultValue: "info",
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

	// Toga has native file/folder selection
	filepicker: {
		type: "filepicker",
		label: "File Picker",
		icon: "FolderOpen",
		defaultSize: { width: 200, height: 36 },
		defaultProps: {
			pickerType: "open",
			fileTypes: "",
			multiselect: false,
			buttonText: "Browse...",
			// Pack styling
			packPadding: 5,
			packFlex: 0,
		} as any,
		properties: [
			{
				key: "buttonText",
				label: "Button Text",
				type: "text",
				defaultValue: "Browse...",
			},
			{
				key: "pickerType",
				label: "Picker Type",
				type: "select",
				options: [
					{ label: "Open File", value: "open" },
					{ label: "Save File", value: "save" },
					{ label: "Select Folder", value: "select_folder" },
				],
				defaultValue: "open",
			},
			{
				key: "fileTypes",
				label: "File Types (e.g., .txt,.py)",
				type: "text",
				defaultValue: "",
			},
			{
				key: "multiselect",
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
				defaultValue: 0,
			},
		],
	},

	// Toga DateInput widget
	datepicker: {
		type: "datepicker",
		label: "DateInput",
		icon: "Calendar",
		defaultSize: { width: 150, height: 36 },
		defaultProps: {
			minDate: "",
			maxDate: "",
			// Pack styling
			packPadding: 5,
			packFlex: 0,
		} as any,
		properties: [
			{
				key: "minDate",
				label: "Min Date (YYYY-MM-DD)",
				type: "text",
				defaultValue: "",
			},
			{
				key: "maxDate",
				label: "Max Date (YYYY-MM-DD)",
				type: "text",
				defaultValue: "",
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

	// Toga TimeInput widget
	timepicker: {
		type: "timepicker",
		label: "Time Picker",
		icon: "Clock",
		defaultSize: { width: 120, height: 36 },
		defaultProps: {
			// Pack styling
			packPadding: 5,
			packFlex: 0,
		} as any,
		properties: [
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

	// NOTE: Toga does NOT have native Hyperlink widget - use Button with on_press
	hyperlink: {
		type: "hyperlink",
		label: "Hyperlink",
		icon: "Link",
		defaultSize: { width: 150, height: 24 },
		defaultProps: {
			text: "Click here",
			url: "https://example.com",
			fgColor: "#0000FF",
			// Pack styling
			packPadding: 5,
			packFlex: 0,
		} as any,
		properties: [
			{
				key: "text",
				label: "Link Text",
				type: "text",
				defaultValue: "Click here",
			},
			{
				key: "url",
				label: "URL",
				type: "text",
				defaultValue: "https://example.com",
			},
			{
				key: "fgColor",
				label: "Text Color",
				type: "color",
				defaultValue: "#0000FF",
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

	// NOTE: Toga does NOT have LED/indicator - implement with Canvas + drawing
	led: {
		type: "led",
		label: "LED Indicator",
		icon: "Circle",
		defaultSize: { width: 24, height: 24 },
		defaultProps: {
			state: false,
			onColor: "#00FF00",
			offColor: "#808080",
			// Implemented using Canvas in Toga
			packPadding: 5,
			packFlex: 0,
		} as any,
		properties: [
			{
				key: "state",
				label: "State (On/Off)",
				type: "boolean",
				defaultValue: false,
			},
			{
				key: "onColor",
				label: "On Color",
				type: "color",
				defaultValue: "#00FF00",
			},
			{
				key: "offColor",
				label: "Off Color",
				type: "color",
				defaultValue: "#808080",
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

	// Timer - use toga.App.add_background_task or asyncio
	timer: {
		type: "timer",
		label: "Timer",
		icon: "Clock",
		defaultSize: { width: 100, height: 36 },
		defaultProps: {
			interval: 1000,
			enabled: false,
			// Not a visible widget, but can be represented
			packPadding: 5,
			packFlex: 0,
		} as any,
		properties: [
			{
				key: "interval",
				label: "Interval (ms)",
				type: "number",
				min: 100,
				max: 60000,
				defaultValue: 1000,
			},
			{
				key: "enabled",
				label: "Enabled",
				type: "boolean",
				defaultValue: false,
			},
		],
	},

	// Toga WebView widget
	webview: {
		type: "webview",
		label: "WebView",
		icon: "Globe",
		defaultSize: { width: 600, height: 400 },
		defaultProps: {
			url: "https://www.example.com",
			// Pack styling
			packPadding: 0,
			packFlex: 1,
		} as any,
		properties: [
			{
				key: "url",
				label: "URL",
				type: "text",
				defaultValue: "https://www.example.com",
			},
			{
				key: "packPadding",
				label: "Padding",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 0,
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

	// Toga ActivityIndicator widget
	activityindicator: {
		type: "activityindicator",
		label: "Activity Indicator",
		icon: "Loader2",
		defaultSize: { width: 50, height: 50 },
		defaultProps: {
			running: true,
			// Pack styling
			packPadding: 5,
			packFlex: 0,
		} as any,
		properties: [
			{
				key: "running",
				label: "Running",
				type: "boolean",
				defaultValue: true,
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

	// NOTE: Toga does NOT have native toolbar - use Box with buttons
	toolbar: {
		type: "toolbar",
		label: "Toolbar",
		icon: "PanelTopOpen",
		defaultSize: { width: 400, height: 40 },
		defaultProps: {
			items: "New,Open,Save,|,Cut,Copy,Paste",
		} as any,
		properties: [
			{
				key: "items",
				label: "Items (comma-separated, | = separator)",
				type: "text",
				defaultValue: "New,Open,Save,|,Cut,Copy,Paste",
			},
		],
	},
	// Toga has no status bar of its own: this is a label at the bottom of the window
	statusbar: {
		type: "statusbar",
		label: "Status Bar",
		icon: "Minus",
		defaultSize: { width: 400, height: 28 },
		defaultProps: {
			sections: "Ready,Ln 1,Col 1",
		} as any,
		properties: [
			{ key: "sections", label: "Sections (comma-separated)", type: "text", defaultValue: "Ready,Ln 1,Col 1" },
			{ key: "bgColor", label: "Background Color", type: "color", defaultValue: "transparent" },
			{ key: "fgColor", label: "Text Color", type: "color", defaultValue: "#000000" },
		],
	},
	detailedlist: {
		type: "detailedlist",
		label: "DetailedList",
		icon: "List",
		defaultSize: { width: 300, height: 250 },
		defaultProps: {
			itemCount: 3,
		} as WidgetProps,
		properties: [
			{ key: "itemCount", label: "Sample Item Count", type: "number", min: 1, max: 20, defaultValue: 3 },
		],
	},
};
