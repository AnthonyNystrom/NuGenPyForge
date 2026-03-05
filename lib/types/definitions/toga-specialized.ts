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
			packDirection: "ROW",
			packPadding: 5,
			packFlex: 0,
			packAlignment: "center",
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
			{
				key: "packAlignment",
				label: "Alignment",
				type: "select",
				options: [
					{ label: "Center", value: "center" },
					{ label: "Start (Top/Left)", value: "start" },
					{ label: "End (Bottom/Right)", value: "end" },
				],
				defaultValue: "center",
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
			packDirection: "ROW",
			packPadding: 5,
			packFlex: 0,
			packAlignment: "center",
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
			{
				key: "packAlignment",
				label: "Alignment",
				type: "select",
				options: [
					{ label: "Center", value: "center" },
					{ label: "Start (Top/Left)", value: "start" },
					{ label: "End (Bottom/Right)", value: "end" },
				],
				defaultValue: "center",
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
			packDirection: "ROW",
			packPadding: 5,
			packFlex: 0,
			packAlignment: "center",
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
			{
				key: "packAlignment",
				label: "Alignment",
				type: "select",
				options: [
					{ label: "Center", value: "center" },
					{ label: "Start (Top/Left)", value: "start" },
					{ label: "End (Bottom/Right)", value: "end" },
				],
				defaultValue: "center",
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
			packDirection: "ROW",
			packPadding: 5,
			packFlex: 0,
			packAlignment: "center",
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
			{
				key: "packAlignment",
				label: "Alignment",
				type: "select",
				options: [
					{ label: "Center", value: "center" },
					{ label: "Start (Top/Left)", value: "start" },
					{ label: "End (Bottom/Right)", value: "end" },
				],
				defaultValue: "center",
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
			packDirection: "ROW",
			packPadding: 5,
			packFlex: 0,
			packAlignment: "center",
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
			{
				key: "packAlignment",
				label: "Alignment",
				type: "select",
				options: [
					{ label: "Center", value: "center" },
					{ label: "Start (Top/Left)", value: "start" },
					{ label: "End (Bottom/Right)", value: "end" },
				],
				defaultValue: "center",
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
			packDirection: "ROW",
			packPadding: 5,
			packFlex: 0,
			packAlignment: "center",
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
			{
				key: "packAlignment",
				label: "Alignment",
				type: "select",
				options: [
					{ label: "Center", value: "center" },
					{ label: "Start (Top/Left)", value: "start" },
					{ label: "End (Bottom/Right)", value: "end" },
				],
				defaultValue: "center",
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
			packDirection: "ROW",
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
			packDirection: "COLUMN",
			packPadding: 0,
			packFlex: 1,
			packAlignment: "center",
		} as any,
		properties: [
			{
				key: "url",
				label: "URL",
				type: "text",
				defaultValue: "https://www.example.com",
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
			{
				key: "packAlignment",
				label: "Alignment",
				type: "select",
				options: [
					{ label: "Center", value: "center" },
					{ label: "Start (Top/Left)", value: "start" },
					{ label: "End (Bottom/Right)", value: "end" },
				],
				defaultValue: "center",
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
			packDirection: "ROW",
			packPadding: 5,
			packFlex: 0,
			packAlignment: "center",
		} as any,
		properties: [
			{
				key: "running",
				label: "Running",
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
			{
				key: "packAlignment",
				label: "Alignment",
				type: "select",
				options: [
					{ label: "Center", value: "center" },
					{ label: "Start (Top/Left)", value: "start" },
					{ label: "End (Bottom/Right)", value: "end" },
				],
				defaultValue: "center",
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
			// Implemented as Box container with buttons in Toga
			packDirection: "ROW",
			packPadding: 5,
			packFlex: 0,
			packAlignment: "center",
		} as any,
		properties: [
			{
				key: "items",
				label: "Items (comma-separated, | = separator)",
				type: "text",
				defaultValue: "New,Open,Save,|,Cut,Copy,Paste",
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
			{
				key: "packAlignment",
				label: "Alignment",
				type: "select",
				options: [
					{ label: "Center", value: "center" },
					{ label: "Start (Top/Left)", value: "start" },
					{ label: "End (Bottom/Right)", value: "end" },
				],
				defaultValue: "center",
			},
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
