// wxPython specialized widget definitions
import { WidgetDefinition, WidgetProps } from "../widget";

export const wxPythonSpecializedWidgets: Record<string, WidgetDefinition> = {
	messagebox: {
		type: "messagebox",
		label: "Message Dialog",
		icon: "MessageSquare",
		defaultSize: { width: 300, height: 150 },
		defaultProps: {
			title: "Message",
			message: "Your message here",
			style: "wx.OK | wx.ICON_INFORMATION",
			// Sizer styling
			sizerProportion: 0,
			sizerFlag: "wx.ALL",
			sizerBorder: 5,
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
				key: "style",
				label: "Dialog Style",
				type: "select",
				options: [
					{ label: "OK", value: "wx.OK | wx.ICON_INFORMATION" },
					{ label: "Yes/No", value: "wx.YES_NO | wx.ICON_QUESTION" },
					{ label: "Error", value: "wx.OK | wx.ICON_ERROR" },
					{ label: "Warning", value: "wx.OK | wx.ICON_WARNING" },
				],
				defaultValue: "wx.OK | wx.ICON_INFORMATION",
			},
			{
				key: "sizerProportion",
				label: "Proportion",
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
				label: "Border",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
		],
	},

	filepicker: {
		type: "filepicker",
		label: "File Picker",
		icon: "FolderOpen",
		defaultSize: { width: 200, height: 28 },
		defaultProps: {
			message: "Select a file",
			wildcard: "All files (*.*)|*.*",
			style: "wx.FLP_OPEN | wx.FLP_FILE_MUST_EXIST",
			// Sizer styling
			sizerProportion: 0,
			sizerFlag: "wx.ALL",
			sizerBorder: 5,
		} as any,
		properties: [
			{
				key: "message",
				label: "Dialog Message",
				type: "text",
				defaultValue: "Select a file",
			},
			{
				key: "wildcard",
				label: "File Filter",
				type: "text",
				defaultValue: "All files (*.*)|*.*",
			},
			{
				key: "style",
				label: "Picker Style",
				type: "select",
				options: [
					{ label: "Open File", value: "wx.FLP_OPEN | wx.FLP_FILE_MUST_EXIST" },
					{ label: "Save File", value: "wx.FLP_SAVE | wx.FLP_OVERWRITE_PROMPT" },
				],
				defaultValue: "wx.FLP_OPEN | wx.FLP_FILE_MUST_EXIST",
			},
			{
				key: "sizerProportion",
				label: "Proportion",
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
				label: "Border",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
		],
	},

	datepicker: {
		type: "datepicker",
		label: "Date Picker",
		icon: "Calendar",
		defaultSize: { width: 150, height: 28 },
		defaultProps: {
			style: "wx.adv.DP_DEFAULT | wx.adv.DP_SHOWCENTURY",
			// Sizer styling
			sizerProportion: 0,
			sizerFlag: "wx.ALL",
			sizerBorder: 5,
		} as any,
		properties: [
			{
				key: "style",
				label: "Style",
				type: "select",
				options: [
					{ label: "Default", value: "wx.adv.DP_DEFAULT | wx.adv.DP_SHOWCENTURY" },
					{ label: "Dropdown", value: "wx.adv.DP_DROPDOWN | wx.adv.DP_SHOWCENTURY" },
					{ label: "Spin", value: "wx.adv.DP_SPIN | wx.adv.DP_SHOWCENTURY" },
				],
				defaultValue: "wx.adv.DP_DEFAULT | wx.adv.DP_SHOWCENTURY",
			},
			{
				key: "sizerProportion",
				label: "Proportion",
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
				label: "Border",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
		],
	},

	timepicker: {
		type: "timepicker",
		label: "Time Picker",
		icon: "Clock",
		defaultSize: { width: 120, height: 28 },
		defaultProps: {
			// Sizer styling
			sizerProportion: 0,
			sizerFlag: "wx.ALL",
			sizerBorder: 5,
		} as any,
		properties: [
			{
				key: "sizerProportion",
				label: "Proportion",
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
				label: "Border",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
		],
	},

	colorpicker: {
		type: "colorpicker",
		label: "Color Picker",
		icon: "Palette",
		defaultSize: { width: 100, height: 28 },
		defaultProps: {
			initialColor: "#000000",
			// Sizer styling
			sizerProportion: 0,
			sizerFlag: "wx.ALL",
			sizerBorder: 5,
		} as any,
		properties: [
			{
				key: "initialColor",
				label: "Initial Color",
				type: "color",
				defaultValue: "#000000",
			},
			{
				key: "sizerProportion",
				label: "Proportion",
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
				label: "Border",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
		],
	},

	hyperlink: {
		type: "hyperlink",
		label: "Hyperlink",
		icon: "Link",
		defaultSize: { width: 150, height: 24 },
		defaultProps: {
			label: "Click here",
			url: "https://example.com",
			// Sizer styling
			sizerProportion: 0,
			sizerFlag: "wx.ALL",
			sizerBorder: 5,
		} as any,
		properties: [
			{
				key: "label",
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
				key: "sizerProportion",
				label: "Proportion",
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
				label: "Border",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
		],
	},

	// wxPython has wx.StatusBar
	statusbar: {
		type: "statusbar",
		label: "StatusBar",
		icon: "AlignJustify",
		defaultSize: { width: 400, height: 24 },
		defaultProps: {
			text: "Ready",
			fields: 1,
		} as any,
		properties: [
			{
				key: "text",
				label: "Status Text",
				type: "text",
				defaultValue: "Ready",
			},
			{
				key: "fields",
				label: "Number of Fields",
				type: "number",
				min: 1,
				max: 10,
				defaultValue: 1,
			},
		],
	},

	// wxPython has wx.Panel for LED-like indicators
	led: {
		type: "led",
		label: "LED Indicator",
		icon: "Circle",
		defaultSize: { width: 24, height: 24 },
		defaultProps: {
			state: false,
			onColor: "#00FF00",
			offColor: "#808080",
			// Sizer styling
			sizerProportion: 0,
			sizerFlag: "wx.ALL",
			sizerBorder: 5,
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
				key: "sizerProportion",
				label: "Proportion",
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
				label: "Border",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
		],
	},

	// Timer - wx.Timer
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

	// wxPython WebView - wx.html2.WebView
	webview: {
		type: "webview",
		label: "Web View",
		icon: "Globe",
		defaultSize: { width: 600, height: 400 },
		defaultProps: {
			url: "https://www.example.com",
			// Sizer styling
			sizerProportion: 1,
			sizerFlag: "wx.ALL|wx.EXPAND",
			sizerBorder: 5,
		} as any,
		properties: [
			{
				key: "url",
				label: "URL",
				type: "text",
				defaultValue: "https://www.example.com",
			},
			{
				key: "sizerProportion",
				label: "Proportion",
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
				label: "Border",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
		],
	},

	// wxPython Calendar - wx.adv.CalendarCtrl
	calendar: {
		type: "calendar",
		label: "Calendar",
		icon: "Calendar",
		defaultSize: { width: 300, height: 250 },
		defaultProps: {
			style: "wx.adv.CAL_SHOW_HOLIDAYS | wx.adv.CAL_MONDAY_FIRST",
			// Sizer styling
			sizerProportion: 0,
			sizerFlag: "wx.ALL",
			sizerBorder: 5,
		} as any,
		properties: [
			{
				key: "style",
				label: "Style",
				type: "select",
				options: [
					{
						label: "Default",
						value: "wx.adv.CAL_SHOW_HOLIDAYS | wx.adv.CAL_MONDAY_FIRST",
					},
					{
						label: "Sunday First",
						value: "wx.adv.CAL_SHOW_HOLIDAYS | wx.adv.CAL_SUNDAY_FIRST",
					},
					{
						label: "No Month Change",
						value:
							"wx.adv.CAL_SHOW_HOLIDAYS | wx.adv.CAL_MONDAY_FIRST | wx.adv.CAL_NO_MONTH_CHANGE",
					},
				],
				defaultValue: "wx.adv.CAL_SHOW_HOLIDAYS | wx.adv.CAL_MONDAY_FIRST",
			},
			{
				key: "sizerProportion",
				label: "Proportion",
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
				label: "Border",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
		],
	},

	// wxPython Activity Indicator - wx.ActivityIndicator
	activityindicator: {
		type: "activityindicator",
		label: "Activity Indicator",
		icon: "Loader2",
		defaultSize: { width: 50, height: 50 },
		defaultProps: {
			running: true,
			// Sizer styling
			sizerProportion: 0,
			sizerFlag: "wx.ALL | wx.ALIGN_CENTER",
			sizerBorder: 5,
		} as any,
		properties: [
			{
				key: "running",
				label: "Running",
				type: "boolean",
				defaultValue: true,
			},
			{
				key: "sizerProportion",
				label: "Proportion",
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
				label: "Border",
				type: "number",
				min: 0,
				max: 50,
				defaultValue: 5,
			},
		],
	},

	// wxPython Toolbar - wx.ToolBar
	toolbar: {
		type: "toolbar",
		label: "ToolBar",
		icon: "PanelTopOpen",
		defaultSize: { width: 400, height: 40 },
		defaultProps: {
			toolbarItems: "New,Open,Save,|,Cut,Copy,Paste",
			style: "wx.TB_HORIZONTAL | wx.TB_FLAT",
		} as any,
		properties: [
			{
				key: "toolbarItems",
				label: "Items (comma-separated, | = separator)",
				type: "text",
				defaultValue: "New,Open,Save,|,Cut,Copy,Paste",
			},
			{
				key: "style",
				label: "Style",
				type: "select",
				options: [
					{ label: "Horizontal Flat", value: "wx.TB_HORIZONTAL | wx.TB_FLAT" },
					{ label: "Vertical Flat", value: "wx.TB_VERTICAL | wx.TB_FLAT" },
					{ label: "Horizontal Text", value: "wx.TB_HORIZONTAL | wx.TB_TEXT" },
				],
				defaultValue: "wx.TB_HORIZONTAL | wx.TB_FLAT",
			},
		],
	},
	checklistbox: {
		type: "checklistbox",
		label: "CheckListBox",
		icon: "CheckSquare",
		defaultSize: { width: 200, height: 150 },
		defaultProps: {
			items: "Item 1,Item 2,Item 3",
			bgColor: "#ffffff",
			fgColor: "#000000",
		} as unknown as WidgetProps,
		properties: [
			{ key: "items", label: "Items (choices=)", type: "text", defaultValue: "Item 1,Item 2,Item 3" },
			{ key: "bgColor", label: "Background (SetBackgroundColour)", type: "color", defaultValue: "#ffffff" },
			{ key: "fgColor", label: "Text Color (SetForegroundColour)", type: "color", defaultValue: "#000000" },
		],
	},
	fontpicker: {
		type: "fontpicker",
		label: "FontPickerCtrl",
		icon: "Type",
		defaultSize: { width: 200, height: 36 },
		defaultProps: {
			bgColor: "#ffffff",
		} as WidgetProps,
		properties: [
			{ key: "bgColor", label: "Background (SetBackgroundColour)", type: "color", defaultValue: "#ffffff" },
		],
	},
	systemtrayicon: {
		type: "systemtrayicon",
		label: "TaskBarIcon",
		icon: "BellRing",
		defaultSize: { width: 100, height: 60 },
		defaultProps: {
			tooltip: "Application",
		} as WidgetProps,
		properties: [
			{ key: "tooltip", label: "Tooltip (SetIcon with tooltip)", type: "text", defaultValue: "Application" },
		],
	},
};
