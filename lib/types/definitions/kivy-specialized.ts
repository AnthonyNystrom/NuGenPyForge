// Kivy specialized widget definitions
import { WidgetDefinition, WidgetProps } from "../widget";

export const kivySpecializedWidgets: Record<string, WidgetDefinition> = {
	// Kivy Popup for message dialogs
	messagebox: {
		type: "messagebox",
		label: "Popup Dialog",
		icon: "MessageSquare",
		defaultSize: { width: 300, height: 150 },
		defaultProps: {
			title: "Message",
			message: "Your message here",
			dialogType: "info",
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
		],
	},

	// Kivy FileChooser widget
	filepicker: {
		type: "filepicker",
		label: "File Chooser",
		icon: "FolderOpen",
		defaultSize: { width: 400, height: 300 },
		defaultProps: {
			pickerType: "open",
			fileTypes: "",
			multiselect: false,
			buttonText: "Choose",
		} as any,
		properties: [
			{
				key: "buttonText",
				label: "Button Text",
				type: "text",
				defaultValue: "Choose",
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
				label: "File Types (e.g., *.txt,*.py)",
				type: "text",
				defaultValue: "",
			},
			{
				key: "multiselect",
				label: "Multiple Selection",
				type: "boolean",
				defaultValue: false,
			},
		],
	},

	// Kivy ColorPicker: generates a colored Button that opens a Popup with the ColorPicker.
	// The canvas widget represents the button; the actual picker appears in a 400x400 Popup.
	colorpicker: {
		type: "colorpicker",
		label: "ColorPicker",
		icon: "Palette",
		defaultSize: { width: 180, height: 40 },
		defaultProps: {
			initialColor: "#ffffff",
		} as any,
		properties: [
			{
				key: "initialColor",
				label: "Initial Color",
				type: "color",
				defaultValue: "#ffffff",
			},
		],
	},

	// NOTE: Kivy does NOT have a native Hyperlink - use Label with markup and ref binding
	hyperlink: {
		type: "hyperlink",
		label: "Hyperlink",
		icon: "Link",
		defaultSize: { width: 150, height: 24 },
		defaultProps: {
			text: "Click here",
			url: "https://example.com",
			fgColor: "#2196F3",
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
				label: "Text Color (color=)",
				type: "color",
				defaultValue: "#2196F3",
			},
		],
	},

	// NOTE: Kivy does NOT have native LED - implement with Canvas Ellipse + Color instruction
	led: {
		type: "led",
		label: "LED Indicator",
		icon: "Circle",
		defaultSize: { width: 24, height: 24 },
		defaultProps: {
			state: false,
			onColor: "#00FF00",
			offColor: "#808080",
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
		],
	},

	// Kivy Clock.schedule_interval as timer
	timer: {
		type: "timer",
		label: "Timer",
		icon: "Clock",
		defaultSize: { width: 100, height: 36 },
		defaultProps: {
			interval: 1000,
			enabled: false,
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

	// NOTE: Kivy does NOT have native toolbar - implement with BoxLayout + Buttons
	toolbar: {
		type: "toolbar",
		label: "Toolbar",
		icon: "PanelTopOpen",
		defaultSize: { width: 400, height: 48 },
		defaultProps: {
			items: "New,Open,Save,|,Cut,Copy,Paste",
			// Size hint styling
			bgColor: "#333333",
			fgColor: "#ffffff",
		} as any,
		properties: [
			{
				key: "items",
				label: "Items (comma-separated, | = separator)",
				type: "text",
				defaultValue: "New,Open,Save,|,Cut,Copy,Paste",
			},
			{
				key: "bgColor",
				label: "Background (background_color=)",
				type: "color",
				defaultValue: "#333333",
			},
			{
				key: "fgColor",
				label: "Text Color (color=)",
				type: "color",
				defaultValue: "#ffffff",
			},
		],
	},

	// NOTE: Kivy does NOT have native menubar - implement with BoxLayout + DropDown
	menubar: {
		type: "menubar",
		label: "Menu Bar",
		icon: "Menu",
		defaultSize: { width: 400, height: 28 },
		defaultProps: {
			menus: "File,Edit,Help",
			// Visual
			bgColor: "#333333",
			fgColor: "#ffffff",
		} as any,
		properties: [
			{
				key: "menus",
				label: "Menu Items (comma-separated)",
				type: "text",
				defaultValue: "File,Edit,Help",
			},
			{
				key: "bgColor",
				label: "Background (background_color=)",
				type: "color",
				defaultValue: "#333333",
			},
			{
				key: "fgColor",
				label: "Text Color (color=)",
				type: "color",
				defaultValue: "#ffffff",
			},
		],
	},

	// NOTE: Kivy does NOT have native statusbar - implement with BoxLayout + Labels
	statusbar: {
		type: "statusbar",
		label: "Status Bar",
		icon: "Minus",
		defaultSize: { width: 400, height: 28 },
		defaultProps: {
			sections: "Ready,Row: 0,Col: 0",
			// Size hint styling
			bgColor: "#333333",
			fgColor: "#ffffff",
		} as any,
		properties: [
			{
				key: "sections",
				label: "Sections (comma-separated)",
				type: "text",
				defaultValue: "Ready,Row: 0,Col: 0",
			},
			{
				key: "bgColor",
				label: "Background (background_color=)",
				type: "color",
				defaultValue: "#333333",
			},
			{
				key: "fgColor",
				label: "Text Color (color=)",
				type: "color",
				defaultValue: "#ffffff",
			},
		],
	},

	// NOTE: Kivy does NOT have native DatePicker - implement with Spinner/TextInput + validation
	datepicker: {
		type: "datepicker",
		label: "Date Picker",
		icon: "Calendar",
		defaultSize: { width: 150, height: 40 },
		defaultProps: {
			// Size hint styling
			bgColor: "#ffffff",
			fgColor: "#000000",
		} as any,
		properties: [
			{
				key: "bgColor",
				label: "Background (background_color=)",
				type: "color",
				defaultValue: "#ffffff",
			},
			{
				key: "fgColor",
				label: "Text Color (color=)",
				type: "color",
				defaultValue: "#000000",
			},
		],
	},

	// NOTE: Kivy does NOT have native TimePicker - implement with Spinners for HH:MM:SS
	timepicker: {
		type: "timepicker",
		label: "Time Picker",
		icon: "Clock",
		defaultSize: { width: 120, height: 40 },
		defaultProps: {
			// Size hint styling
			bgColor: "#ffffff",
			fgColor: "#000000",
		} as any,
		properties: [
			{
				key: "bgColor",
				label: "Background (background_color=)",
				type: "color",
				defaultValue: "#ffffff",
			},
			{
				key: "fgColor",
				label: "Text Color (color=)",
				type: "color",
				defaultValue: "#000000",
			},
		],
	},

	// NOTE: Kivy does NOT have native ActivityIndicator - implement with Canvas rotation animation
	activityindicator: {
		type: "activityindicator",
		label: "Activity Indicator",
		icon: "Loader2",
		defaultSize: { width: 50, height: 50 },
		defaultProps: {
			running: true,
			// Size hint styling
		} as any,
		properties: [
			{
				key: "running",
				label: "Running",
				type: "boolean",
				defaultValue: true,
			},
		],
	},

	// NOTE: Kivy does NOT have native Table - implement with GridLayout
	table: {
		type: "table",
		label: "GridLayout",
		icon: "Table",
		defaultSize: { width: 400, height: 300 },
		defaultProps: {
			headings: "Column 1,Column 2,Column 3",
			// Visual
			bgColor: "#ffffff",
			fgColor: "#000000",
		} as any,
		properties: [
			{
				key: "headings",
				label: "Column Headings (comma-separated)",
				type: "text",
				defaultValue: "Column 1,Column 2,Column 3",
			},
			{
				key: "bgColor",
				label: "Background (background_color=)",
				type: "color",
				defaultValue: "#ffffff",
			},
			{
				key: "fgColor",
				label: "Text Color (color=)",
				type: "color",
				defaultValue: "#000000",
			},
		],
	},

	// Kivy Canvas widget for drawing
	canvas: {
		type: "canvas",
		label: "Canvas",
		icon: "PenTool",
		defaultSize: { width: 300, height: 200 },
		defaultProps: {
			// Visual
			bgColor: "#ffffff",
		} as any,
		properties: [
			{
				key: "bgColor",
				label: "Background (background_color=)",
				type: "color",
				defaultValue: "#ffffff",
			},
		],
	},
	video: {
		type: "video",
		label: "VideoPlayer",
		icon: "Play",
		defaultSize: { width: 320, height: 240 },
		defaultProps: {
			source: "",
			state: "stop",
			volume: 1.0,
		} as unknown as WidgetProps,
		properties: [
			{ key: "source", label: "Source File (source=)", type: "text", defaultValue: "" },
			{ key: "state", label: "State (state=)", type: "select", options: [{ label: "Stop", value: "stop" }, { label: "Play", value: "play" }, { label: "Pause", value: "pause" }], defaultValue: "stop" },
			{ key: "volume", label: "Volume (volume=)", type: "number", min: 0, max: 1, defaultValue: 1 },
		],
	},
	recycleview: {
		type: "recycleview",
		label: "RecycleView",
		icon: "RefreshCw",
		defaultSize: { width: 200, height: 300 },
		defaultProps: {
			itemCount: 20,
		} as WidgetProps,
		properties: [
			{ key: "itemCount", label: "Item Count (data list length)", type: "number", min: 1, max: 1000, defaultValue: 20 },
		],
	},
};
