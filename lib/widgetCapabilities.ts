/**
 * Widget Capability Matrix
 *
 * Central registry defining which widgets and properties each framework supports.
 * Enables framework-aware UI, validation, auto-conversion, and warnings.
 */

import { Framework } from "./types/widget";

export type WidgetType =
	| "button"
	| "label"
	| "entry"
	| "textarea"
	| "checkbox"
	| "radio"
	| "slider"
	| "switch"
	| "toggle"
	| "progressbar"
	| "spinbox"
	| "combobox"
	| "listbox"
	| "frame"
	| "scrollframe"
	| "notebook"
	| "image"
	| "datepicker"
	| "timepicker"
	| "canvas"
	| "table"
	| "treeview"
	| "menubar"
	| "messagebox"
	| "filepicker"
	| "colorpicker"
	| "hyperlink"
	| "statusbar"
	| "toolbar"
	| "led"
	| "chart"
	| "timer"
	| "labelframe"
	| "panedwindow"
	| "separator"
	| "webview"
	| "calendar"
	| "activityindicator"
	| "doublespinbox"
	| "passwordinput"
	| "optionmenu"
	| "scrollbar"
	| "segmentedbutton"
	| "radiobox"
	| "checklistbox"
	| "dial"
	| "lcdnumber"
	| "stackedwidget"
	| "collapsiblepane"
	| "fontpicker"
	| "searchctrl"
	| "plaintextedit"
	| "inputdialog"
	| "dockwidget"
	| "systemtrayicon"
	| "detailedlist"
	| "video"
	| "recycleview";

export interface PropertyCapability {
	supported: boolean;
	mappedTo?: string; // Alternative property name in this framework
	defaultValue?: any;
	notes?: string;
}

export interface WidgetCapability {
	framework: Framework;
	widget: WidgetType;
	supported: boolean;
	className: string; // Actual class name in framework (e.g., "toga.Button", "wx.Button")
	alternativeWidget?: string; // Suggested alternative if not supported
	properties: {
		// Common properties
		text?: PropertyCapability;
		value?: PropertyCapability;
		enabled?: PropertyCapability;
		visible?: PropertyCapability;
		width?: PropertyCapability;
		height?: PropertyCapability;
		x?: PropertyCapability;
		y?: PropertyCapability;
		backgroundColor?: PropertyCapability;
		foregroundColor?: PropertyCapability;
		font?: PropertyCapability;
		fontSize?: PropertyCapability;
		fontWeight?: PropertyCapability;
		padding?: PropertyCapability;
		margin?: PropertyCapability;
		border?: PropertyCapability;
		borderRadius?: PropertyCapability;
		alignment?: PropertyCapability;
		placeholder?: PropertyCapability;
		readonly?: PropertyCapability;
		multiline?: PropertyCapability;
		maxLength?: PropertyCapability;
		min?: PropertyCapability;
		max?: PropertyCapability;
		step?: PropertyCapability;
		orientation?: PropertyCapability;
		items?: PropertyCapability;
		selectedIndex?: PropertyCapability;
		checked?: PropertyCapability;
		indeterminate?: PropertyCapability;
		image?: PropertyCapability;
		imageScale?: PropertyCapability;
		scrollable?: PropertyCapability;
		tabs?: PropertyCapability;
		columns?: PropertyCapability;
		rows?: PropertyCapability;
		selectionMode?: PropertyCapability;
		url?: PropertyCapability;
		running?: PropertyCapability;
	};
	events: string[]; // Supported event names (e.g., "on_press", "clicked", "EVT_BUTTON")
	layoutSupport: {
		absolutePositioning: boolean;
		gridLayout: boolean;
		packLayout: boolean;
		flexLayout: boolean;
		sizerLayout: boolean;
	};
	notes?: string;
}

/**
 * Widget Capability Matrix
 * Maps all widget types across all frameworks
 */
export const WIDGET_CAPABILITIES: WidgetCapability[] = [
	// ========== BUTTON ==========
	{
		framework: "tkinter",
		widget: "button",
		supported: true,
		className: "tkinter.Button",
		properties: {
			text: { supported: true },
			enabled: { supported: true, mappedTo: "state" },
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "bg" },
			foregroundColor: { supported: true, mappedTo: "fg" },
			font: { supported: true },
			padding: { supported: true, mappedTo: "padx/pady" },
			border: { supported: true, mappedTo: "borderwidth" },
			image: { supported: true },
		},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "pyqt",
		widget: "button",
		supported: true,
		className: "PyQt5.QtWidgets.QPushButton",
		properties: {
			text: { supported: true },
			enabled: { supported: true },
			visible: { supported: true },
			width: { supported: true, mappedTo: "setFixedWidth" },
			height: { supported: true, mappedTo: "setFixedHeight" },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
			font: { supported: true, mappedTo: "setFont" },
			image: { supported: true, mappedTo: "setIcon" },
		},
		events: ["clicked"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "button",
		supported: true,
		className: "customtkinter.CTkButton",
		properties: {
			text: { supported: true },
			enabled: { supported: true, mappedTo: "state" },
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "fg_color" },
			foregroundColor: { supported: true, mappedTo: "text_color" },
			font: { supported: true },
			borderRadius: { supported: true, mappedTo: "corner_radius" },
			border: { supported: true, mappedTo: "border_width" },
			image: { supported: true },
		},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "toga",
		widget: "button",
		supported: true,
		className: "toga.Button",
		properties: {
			text: { supported: true },
			enabled: { supported: true },
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			backgroundColor: { supported: true, notes: "Via style.background_color" },
			foregroundColor: { supported: true, notes: "Via style.color" },
			font: { supported: true, notes: "Via style.font" },
			padding: { supported: true, notes: "Via style.padding" },
			image: { supported: true, mappedTo: "icon" },
		},
		events: ["on_press"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
		notes: "Toga uses Pack-based layout with CSS-like styling",
	},
	{
		framework: "wxpython",
		widget: "button",
		supported: true,
		className: "wx.Button",
		properties: {
			text: { supported: true, mappedTo: "label" },
			enabled: { supported: true, mappedTo: "Enable" },
			visible: { supported: true, mappedTo: "Show" },
			width: { supported: true, mappedTo: "SetSize" },
			height: { supported: true, mappedTo: "SetSize" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
			backgroundColor: { supported: true, mappedTo: "SetBackgroundColour" },
			foregroundColor: { supported: true, mappedTo: "SetForegroundColour" },
			font: { supported: true, mappedTo: "SetFont" },
			image: { supported: true, mappedTo: "SetBitmap" },
		},
		events: ["EVT_BUTTON"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
	},

	// ========== LABEL ==========
	{
		framework: "tkinter",
		widget: "label",
		supported: true,
		className: "tkinter.Label",
		properties: {
			text: { supported: true },
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "bg" },
			foregroundColor: { supported: true, mappedTo: "fg" },
			font: { supported: true },
			padding: { supported: true, mappedTo: "padx/pady" },
			alignment: { supported: true, mappedTo: "anchor" },
			image: { supported: true },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "pyqt",
		widget: "label",
		supported: true,
		className: "PyQt5.QtWidgets.QLabel",
		properties: {
			text: { supported: true },
			width: { supported: true, mappedTo: "setFixedWidth" },
			height: { supported: true, mappedTo: "setFixedHeight" },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
			font: { supported: true, mappedTo: "setFont" },
			alignment: { supported: true, mappedTo: "setAlignment" },
			image: { supported: true, mappedTo: "setPixmap" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "label",
		supported: true,
		className: "customtkinter.CTkLabel",
		properties: {
			text: { supported: true },
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "fg_color" },
			foregroundColor: { supported: true, mappedTo: "text_color" },
			font: { supported: true },
			borderRadius: { supported: true, mappedTo: "corner_radius" },
			alignment: { supported: true, mappedTo: "anchor" },
			image: { supported: true },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "toga",
		widget: "label",
		supported: true,
		className: "toga.Label",
		properties: {
			text: { supported: true },
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			backgroundColor: { supported: true, notes: "Via style.background_color" },
			foregroundColor: { supported: true, notes: "Via style.color" },
			font: { supported: true, notes: "Via style.font" },
			padding: { supported: true, notes: "Via style.padding" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
	},
	{
		framework: "wxpython",
		widget: "label",
		supported: true,
		className: "wx.StaticText",
		properties: {
			text: { supported: true, mappedTo: "label" },
			width: { supported: true, mappedTo: "SetSize" },
			height: { supported: true, mappedTo: "SetSize" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
			backgroundColor: { supported: true, mappedTo: "SetBackgroundColour" },
			foregroundColor: { supported: true, mappedTo: "SetForegroundColour" },
			font: { supported: true, mappedTo: "SetFont" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
	},

	// ========== TEXT INPUT ==========
	{
		framework: "tkinter",
		widget: "entry",
		supported: true,
		className: "tkinter.Entry",
		properties: {
			value: { supported: true, mappedTo: "textvariable" },
			enabled: { supported: true, mappedTo: "state" },
			width: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "bg" },
			foregroundColor: { supported: true, mappedTo: "fg" },
			font: { supported: true },
			placeholder: { supported: false, notes: "Requires custom implementation" },
			readonly: { supported: true, mappedTo: "state='readonly'" },
		},
		events: ["validate", "invalidcommand"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "pyqt",
		widget: "entry",
		supported: true,
		className: "PyQt5.QtWidgets.QLineEdit",
		properties: {
			value: { supported: true, mappedTo: "text" },
			enabled: { supported: true },
			width: { supported: true, mappedTo: "setFixedWidth" },
			height: { supported: true, mappedTo: "setFixedHeight" },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
			font: { supported: true, mappedTo: "setFont" },
			placeholder: { supported: true, mappedTo: "setPlaceholderText" },
			readonly: { supported: true, mappedTo: "setReadOnly" },
			maxLength: { supported: true, mappedTo: "setMaxLength" },
		},
		events: ["textChanged", "returnPressed", "editingFinished"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "entry",
		supported: true,
		className: "customtkinter.CTkEntry",
		properties: {
			value: { supported: true, mappedTo: "textvariable" },
			enabled: { supported: true, mappedTo: "state" },
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "fg_color" },
			foregroundColor: { supported: true, mappedTo: "text_color" },
			font: { supported: true },
			borderRadius: { supported: true, mappedTo: "corner_radius" },
			placeholder: { supported: true, mappedTo: "placeholder_text" },
			border: { supported: true, mappedTo: "border_width" },
		},
		events: ["validate", "invalidcommand"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "toga",
		widget: "entry",
		supported: true,
		className: "toga.TextInput",
		properties: {
			value: { supported: true },
			enabled: { supported: true },
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			backgroundColor: { supported: true, notes: "Via style.background_color" },
			foregroundColor: { supported: true, notes: "Via style.color" },
			font: { supported: true, notes: "Via style.font" },
			padding: { supported: true, notes: "Via style.padding" },
			placeholder: { supported: true },
			readonly: { supported: true },
		},
		events: ["on_change", "on_confirm"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
	},
	{
		framework: "wxpython",
		widget: "entry",
		supported: true,
		className: "wx.TextCtrl",
		properties: {
			value: { supported: true, mappedTo: "SetValue" },
			enabled: { supported: true, mappedTo: "Enable" },
			width: { supported: true, mappedTo: "SetSize" },
			height: { supported: true, mappedTo: "SetSize" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
			backgroundColor: { supported: true, mappedTo: "SetBackgroundColour" },
			foregroundColor: { supported: true, mappedTo: "SetForegroundColour" },
			font: { supported: true, mappedTo: "SetFont" },
			placeholder: { supported: true, mappedTo: "SetHint" },
			readonly: { supported: true, mappedTo: "SetEditable(False)" },
			maxLength: { supported: true, mappedTo: "SetMaxLength" },
		},
		events: ["EVT_TEXT", "EVT_TEXT_ENTER"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
	},

	// ========== CHECKBOX ==========
	{
		framework: "tkinter",
		widget: "checkbox",
		supported: true,
		className: "tkinter.Checkbutton",
		properties: {
			text: { supported: true },
			checked: { supported: true, mappedTo: "variable" },
			enabled: { supported: true, mappedTo: "state" },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "bg" },
			foregroundColor: { supported: true, mappedTo: "fg" },
			font: { supported: true },
		},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "pyqt",
		widget: "checkbox",
		supported: true,
		className: "PyQt5.QtWidgets.QCheckBox",
		properties: {
			text: { supported: true },
			checked: { supported: true, mappedTo: "setChecked" },
			enabled: { supported: true },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
			font: { supported: true, mappedTo: "setFont" },
			indeterminate: { supported: true, mappedTo: "setTristate" },
		},
		events: ["stateChanged", "toggled"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "checkbox",
		supported: true,
		className: "customtkinter.CTkCheckBox",
		properties: {
			text: { supported: true },
			checked: { supported: true, mappedTo: "variable" },
			enabled: { supported: true, mappedTo: "state" },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "fg_color" },
			foregroundColor: { supported: true, mappedTo: "text_color" },
			font: { supported: true },
			borderRadius: { supported: true, mappedTo: "corner_radius" },
		},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "toga",
		widget: "checkbox",
		supported: true,
		className: "toga.Switch",
		properties: {
			text: { supported: true },
			checked: { supported: true, mappedTo: "value" },
			enabled: { supported: true },
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			padding: { supported: true, notes: "Via style.padding" },
		},
		events: ["on_change"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
		notes: "Toga uses Switch widget for checkbox functionality",
	},
	{
		framework: "wxpython",
		widget: "checkbox",
		supported: true,
		className: "wx.CheckBox",
		properties: {
			text: { supported: true, mappedTo: "label" },
			checked: { supported: true, mappedTo: "SetValue" },
			enabled: { supported: true, mappedTo: "Enable" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
			backgroundColor: { supported: true, mappedTo: "SetBackgroundColour" },
			foregroundColor: { supported: true, mappedTo: "SetForegroundColour" },
			font: { supported: true, mappedTo: "SetFont" },
			indeterminate: { supported: true, mappedTo: "Set3StateValue" },
		},
		events: ["EVT_CHECKBOX"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
	},

	// ========== SLIDER ==========
	{
		framework: "tkinter",
		widget: "slider",
		supported: true,
		className: "tkinter.Scale",
		properties: {
			value: { supported: true, mappedTo: "variable" },
			min: { supported: true, mappedTo: "from_" },
			max: { supported: true, mappedTo: "to" },
			step: { supported: true, mappedTo: "resolution" },
			orientation: { supported: true },
			enabled: { supported: true, mappedTo: "state" },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "bg" },
			foregroundColor: { supported: true, mappedTo: "fg" },
		},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "pyqt",
		widget: "slider",
		supported: true,
		className: "PyQt5.QtWidgets.QSlider",
		properties: {
			value: { supported: true, mappedTo: "setValue" },
			min: { supported: true, mappedTo: "setMinimum" },
			max: { supported: true, mappedTo: "setMaximum" },
			step: { supported: true, mappedTo: "setSingleStep" },
			orientation: { supported: true, mappedTo: "Qt.Orientation" },
			enabled: { supported: true },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
		},
		events: ["valueChanged", "sliderMoved", "sliderReleased"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "slider",
		supported: true,
		className: "customtkinter.CTkSlider",
		properties: {
			value: { supported: true, mappedTo: "variable" },
			min: { supported: true, mappedTo: "from_" },
			max: { supported: true, mappedTo: "to" },
			step: { supported: true, mappedTo: "number_of_steps" },
			orientation: { supported: true },
			enabled: { supported: true, mappedTo: "state" },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "fg_color" },
			borderRadius: { supported: true, mappedTo: "corner_radius" },
		},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "toga",
		widget: "slider",
		supported: true,
		className: "toga.Slider",
		properties: {
			value: { supported: true },
			min: { supported: true },
			max: { supported: true },
			enabled: { supported: true },
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			padding: { supported: true, notes: "Via style.padding" },
		},
		events: ["on_change"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
	},
	{
		framework: "wxpython",
		widget: "slider",
		supported: true,
		className: "wx.Slider",
		properties: {
			value: { supported: true, mappedTo: "SetValue" },
			min: { supported: true, mappedTo: "SetMin" },
			max: { supported: true, mappedTo: "SetMax" },
			orientation: { supported: true, notes: "Via style flag (wx.SL_HORIZONTAL/wx.SL_VERTICAL)" },
			enabled: { supported: true, mappedTo: "Enable" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
		},
		events: ["EVT_SLIDER"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
	},

	// ========== PROGRESS BAR ==========
	{
		framework: "tkinter",
		widget: "progressbar",
		supported: true,
		className: "tkinter.ttk.Progressbar",
		properties: {
			value: { supported: true },
			max: { supported: true, mappedTo: "maximum" },
			orientation: { supported: true },
			x: { supported: true },
			y: { supported: true },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Uses ttk.Progressbar from tkinter.ttk",
	},
	{
		framework: "pyqt",
		widget: "progressbar",
		supported: true,
		className: "PyQt5.QtWidgets.QProgressBar",
		properties: {
			value: { supported: true, mappedTo: "setValue" },
			min: { supported: true, mappedTo: "setMinimum" },
			max: { supported: true, mappedTo: "setMaximum" },
			orientation: { supported: true, mappedTo: "Qt.Orientation" },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
		},
		events: ["valueChanged"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "progressbar",
		supported: true,
		className: "customtkinter.CTkProgressBar",
		properties: {
			value: { supported: true, mappedTo: "set" },
			orientation: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "fg_color" },
			borderRadius: { supported: true, mappedTo: "corner_radius" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "toga",
		widget: "progressbar",
		supported: true,
		className: "toga.ProgressBar",
		properties: {
			value: { supported: true },
			max: { supported: true },
			enabled: { supported: true },
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			padding: { supported: true, notes: "Via style.padding" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
	},
	{
		framework: "wxpython",
		widget: "progressbar",
		supported: true,
		className: "wx.Gauge",
		properties: {
			value: { supported: true, mappedTo: "SetValue" },
			max: { supported: true, mappedTo: "SetRange" },
			orientation: { supported: true, notes: "Via style flag (wx.GA_HORIZONTAL/wx.GA_VERTICAL)" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
		notes: "wxPython uses wx.Gauge for progress bars",
	},

	// ========== DROPDOWN / COMBOBOX ==========
	{
		framework: "tkinter",
		widget: "combobox",
		supported: true,
		className: "tkinter.ttk.Combobox",
		properties: {
			items: { supported: true, mappedTo: "values" },
			value: { supported: true, mappedTo: "textvariable" },
			selectedIndex: { supported: true, mappedTo: "current" },
			enabled: { supported: true, mappedTo: "state" },
			width: { supported: true },
			x: { supported: true },
			y: { supported: true },
		},
		events: ["<<ComboboxSelected>>"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "pyqt",
		widget: "combobox",
		supported: true,
		className: "PyQt5.QtWidgets.QComboBox",
		properties: {
			items: { supported: true, mappedTo: "addItems" },
			value: { supported: true, mappedTo: "currentText" },
			selectedIndex: { supported: true, mappedTo: "setCurrentIndex" },
			enabled: { supported: true },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
		},
		events: ["currentIndexChanged", "currentTextChanged"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "combobox",
		supported: true,
		className: "customtkinter.CTkComboBox",
		properties: {
			items: { supported: true, mappedTo: "values" },
			value: { supported: true, mappedTo: "variable" },
			enabled: { supported: true, mappedTo: "state" },
			width: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "fg_color" },
			foregroundColor: { supported: true, mappedTo: "text_color" },
			borderRadius: { supported: true, mappedTo: "corner_radius" },
		},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "toga",
		widget: "combobox",
		supported: true,
		className: "toga.Selection",
		properties: {
			items: { supported: true },
			value: { supported: true },
			enabled: { supported: true },
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			padding: { supported: true, notes: "Via style.padding" },
		},
		events: ["on_change"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
		notes: "Toga uses Selection widget for dropdown functionality",
	},
	{
		framework: "wxpython",
		widget: "combobox",
		supported: true,
		className: "wx.ComboBox",
		properties: {
			items: { supported: true, mappedTo: "Append" },
			value: { supported: true, mappedTo: "SetValue" },
			selectedIndex: { supported: true, mappedTo: "SetSelection" },
			enabled: { supported: true, mappedTo: "Enable" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
			readonly: { supported: true, notes: "Via style flag (wx.CB_READONLY)" },
		},
		events: ["EVT_COMBOBOX", "EVT_TEXT"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
	},

	// ========== TEXT AREA (MULTILINE) ==========
	{
		framework: "tkinter",
		widget: "textarea",
		supported: true,
		className: "tkinter.Text",
		properties: {
			value: { supported: true, mappedTo: "get/insert" },
			enabled: { supported: true, mappedTo: "state" },
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "bg" },
			foregroundColor: { supported: true, mappedTo: "fg" },
			font: { supported: true },
			readonly: { supported: true, mappedTo: "state='disabled'" },
			scrollable: { supported: true, notes: "With Scrollbar widget" },
		},
		events: ["<<Modified>>"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "pyqt",
		widget: "textarea",
		supported: true,
		className: "PyQt5.QtWidgets.QTextEdit",
		properties: {
			value: { supported: true, mappedTo: "toPlainText/setPlainText" },
			enabled: { supported: true },
			width: { supported: true, mappedTo: "setFixedWidth" },
			height: { supported: true, mappedTo: "setFixedHeight" },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
			font: { supported: true, mappedTo: "setFont" },
			placeholder: { supported: true, mappedTo: "setPlaceholderText" },
			readonly: { supported: true, mappedTo: "setReadOnly" },
			scrollable: { supported: true, notes: "Built-in scrollbars" },
		},
		events: ["textChanged"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "textarea",
		supported: true,
		className: "customtkinter.CTkTextbox",
		properties: {
			value: { supported: true, mappedTo: "get/insert" },
			enabled: { supported: true, mappedTo: "state" },
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "fg_color" },
			foregroundColor: { supported: true, mappedTo: "text_color" },
			font: { supported: true },
			borderRadius: { supported: true, mappedTo: "corner_radius" },
			scrollable: { supported: true, notes: "Built-in scrollbar" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "toga",
		widget: "textarea",
		supported: true,
		className: "toga.MultilineTextInput",
		properties: {
			value: { supported: true },
			enabled: { supported: true },
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			backgroundColor: { supported: true, notes: "Via style.background_color" },
			foregroundColor: { supported: true, notes: "Via style.color" },
			font: { supported: true, notes: "Via style.font" },
			padding: { supported: true, notes: "Via style.padding" },
			placeholder: { supported: true },
			readonly: { supported: true },
			scrollable: { supported: true, notes: "Built-in scrolling" },
		},
		events: ["on_change"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
	},
	{
		framework: "wxpython",
		widget: "textarea",
		supported: true,
		className: "wx.TextCtrl",
		properties: {
			value: { supported: true, mappedTo: "SetValue" },
			enabled: { supported: true, mappedTo: "Enable" },
			width: { supported: true, mappedTo: "SetSize" },
			height: { supported: true, mappedTo: "SetSize" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
			backgroundColor: { supported: true, mappedTo: "SetBackgroundColour" },
			foregroundColor: { supported: true, mappedTo: "SetForegroundColour" },
			font: { supported: true, mappedTo: "SetFont" },
			placeholder: { supported: true, mappedTo: "SetHint" },
			readonly: { supported: true, mappedTo: "SetEditable(False)" },
			scrollable: { supported: true, notes: "Via wx.TE_MULTILINE style" },
		},
		events: ["EVT_TEXT"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
		notes: "Uses wx.TE_MULTILINE style flag",
	},

	// ========== SWITCH (TOGGLE) ==========
	{
		framework: "tkinter",
		widget: "switch",
		supported: false,
		className: "N/A",
		alternativeWidget: "Use Checkbutton as toggle",
		properties: {},
		events: [],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Not built-in. Use Checkbutton or custom implementation",
	},
	{
		framework: "pyqt",
		widget: "switch",
		supported: false,
		className: "N/A",
		alternativeWidget: "Use QCheckBox or custom QAbstractButton",
		properties: {},
		events: [],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Not built-in. Use QCheckBox or create custom widget",
	},
	{
		framework: "customtkinter",
		widget: "switch",
		supported: true,
		className: "customtkinter.CTkSwitch",
		properties: {
			text: { supported: true },
			checked: { supported: true, mappedTo: "variable" },
			enabled: { supported: true, mappedTo: "state" },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "fg_color" },
			foregroundColor: { supported: true, mappedTo: "text_color" },
			font: { supported: true },
		},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "toga",
		widget: "switch",
		supported: true,
		className: "toga.Switch",
		properties: {
			text: { supported: true },
			checked: { supported: true, mappedTo: "value" },
			enabled: { supported: true },
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			padding: { supported: true, notes: "Via style.padding" },
		},
		events: ["on_change"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
	},
	{
		framework: "wxpython",
		widget: "switch",
		supported: false,
		className: "N/A",
		alternativeWidget: "Use wx.CheckBox or wx.ToggleButton",
		properties: {},
		events: [],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Not built-in. Use wx.CheckBox or wx.ToggleButton",
	},

	// ========== TOGGLE ==========
	{
		framework: "tkinter",
		widget: "toggle",
		supported: false,
		className: "N/A",
		alternativeWidget: "Use Checkbutton as toggle",
		properties: {},
		events: [],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Not built-in. Use Checkbutton or custom implementation",
	},
	{
		framework: "pyqt",
		widget: "toggle",
		supported: true,
		className: "PyQt5.QtWidgets.QPushButton",
		properties: {
			text: { supported: true },
			checked: { supported: true, mappedTo: "setCheckable/setChecked" },
			enabled: { supported: true },
			visible: { supported: true },
			width: { supported: true, mappedTo: "setFixedWidth" },
			height: { supported: true, mappedTo: "setFixedHeight" },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
			font: { supported: true, mappedTo: "setFont" },
		},
		events: ["toggled", "clicked"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "QPushButton with setCheckable(True) creates a native toggle button",
	},
	{
		framework: "customtkinter",
		widget: "toggle",
		supported: false,
		className: "customtkinter.CTkSwitch",
		properties: {
			text: { supported: true },
			checked: { supported: true, mappedTo: "variable" },
			enabled: { supported: true, mappedTo: "state" },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "fg_color" },
			foregroundColor: { supported: true, mappedTo: "text_color" },
			font: { supported: true },
		},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "toga",
		widget: "toggle",
		supported: false,
		className: "toga.Switch",
		properties: {
			text: { supported: true },
			checked: { supported: true, mappedTo: "value" },
			enabled: { supported: true },
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			padding: { supported: true, notes: "Via style.padding" },
		},
		events: ["on_change"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
	},
	{
		framework: "wxpython",
		widget: "toggle",
		supported: true,
		className: "wx.ToggleButton",
		properties: {
			text: { supported: true, mappedTo: "label" },
			checked: { supported: true, mappedTo: "value" },
			enabled: { supported: true, mappedTo: "Enable" },
			width: { supported: true, mappedTo: "SetSize" },
			height: { supported: true, mappedTo: "SetSize" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
			backgroundColor: { supported: true, mappedTo: "SetBackgroundColour" },
			foregroundColor: { supported: true, mappedTo: "SetForegroundColour" },
			font: { supported: true, mappedTo: "SetFont" },
		},
		events: ["EVT_TOGGLEBUTTON"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
		notes: "Native wx.ToggleButton widget",
	},

	// ========== SPINNER (NUMBER INPUT) ==========
	{
		framework: "tkinter",
		widget: "spinbox",
		supported: true,
		className: "tkinter.Spinbox",
		properties: {
			value: { supported: true, mappedTo: "textvariable" },
			min: { supported: true, mappedTo: "from_" },
			max: { supported: true, mappedTo: "to" },
			step: { supported: true, mappedTo: "increment" },
			enabled: { supported: true, mappedTo: "state" },
			width: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "bg" },
			foregroundColor: { supported: true, mappedTo: "fg" },
			font: { supported: true },
		},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "pyqt",
		widget: "spinbox",
		supported: true,
		className: "PyQt5.QtWidgets.QSpinBox",
		properties: {
			value: { supported: true, mappedTo: "setValue" },
			min: { supported: true, mappedTo: "setMinimum" },
			max: { supported: true, mappedTo: "setMaximum" },
			step: { supported: true, mappedTo: "setSingleStep" },
			enabled: { supported: true },
			width: { supported: true, mappedTo: "setFixedWidth" },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
			font: { supported: true, mappedTo: "setFont" },
		},
		events: ["valueChanged"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "spinbox",
		supported: false,
		className: "N/A",
		alternativeWidget: "Use tkinter.Spinbox or CTkEntry with validation",
		properties: {},
		events: [],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Not built-in. Use tkinter.Spinbox or custom implementation",
	},
	{
		framework: "toga",
		widget: "spinbox",
		supported: true,
		className: "toga.NumberInput",
		properties: {
			value: { supported: true },
			min: { supported: true },
			max: { supported: true },
			step: { supported: true },
			enabled: { supported: true },
			width: { supported: true, notes: "Via style" },
			padding: { supported: true, notes: "Via style.padding" },
		},
		events: ["on_change"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
	},
	{
		framework: "wxpython",
		widget: "spinbox",
		supported: true,
		className: "wx.SpinCtrl",
		properties: {
			value: { supported: true, mappedTo: "SetValue" },
			min: { supported: true, mappedTo: "SetMin" },
			max: { supported: true, mappedTo: "SetMax" },
			enabled: { supported: true, mappedTo: "Enable" },
			width: { supported: true, mappedTo: "SetSize" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
			font: { supported: true, mappedTo: "SetFont" },
		},
		events: ["EVT_SPINCTRL"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
	},

	// ========== DIALOG (MESSAGE BOX) ==========
	{
		framework: "tkinter",
		widget: "messagebox",
		supported: true,
		className: "tkinter.messagebox",
		properties: {},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use showinfo(), showwarning(), showerror(), askquestion(), etc.",
	},
	{
		framework: "pyqt",
		widget: "messagebox",
		supported: true,
		className: "PyQt5.QtWidgets.QMessageBox",
		properties: {},
		events: ["accepted", "rejected", "finished"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use static methods: information(), warning(), critical(), question()",
	},
	{
		framework: "customtkinter",
		widget: "messagebox",
		supported: true,
		className: "tkinter.messagebox",
		properties: {},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use tkinter.messagebox (CustomTkinter doesn't override MessageBox)",
	},
	{
		framework: "toga",
		widget: "messagebox",
		supported: true,
		className: "toga.App.dialogs",
		properties: {},
		events: ["on_result"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use app.dialogs.info_dialog(), app.dialogs.question_dialog(), app.dialogs.error_dialog()",
	},
	{
		framework: "wxpython",
		widget: "messagebox",
		supported: true,
		className: "wx.MessageBox",
		properties: {},
		events: ["wx.EVT_BUTTON"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use wx.MessageBox() function or wx.MessageDialog class",
	},

	// ========== RADIO BUTTON ==========
	{
		framework: "tkinter",
		widget: "radio",
		supported: true,
		className: "tkinter.Radiobutton",
		properties: {
			text: { supported: true },
			value: { supported: true },
			checked: { supported: true, mappedTo: "variable" },
			enabled: { supported: true, mappedTo: "state" },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "bg" },
			foregroundColor: { supported: true, mappedTo: "fg" },
			font: { supported: true },
		},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "pyqt",
		widget: "radio",
		supported: true,
		className: "PyQt5.QtWidgets.QRadioButton",
		properties: {
			text: { supported: true },
			checked: { supported: true, mappedTo: "setChecked" },
			enabled: { supported: true },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
			font: { supported: true, mappedTo: "setFont" },
		},
		events: ["toggled"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "radio",
		supported: true,
		className: "customtkinter.CTkRadioButton",
		properties: {
			text: { supported: true },
			value: { supported: true },
			checked: { supported: true, mappedTo: "variable" },
			enabled: { supported: true, mappedTo: "state" },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "fg_color" },
			foregroundColor: { supported: true, mappedTo: "text_color" },
			font: { supported: true },
			borderRadius: { supported: true, mappedTo: "corner_radius" },
		},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "toga",
		widget: "radio",
		supported: false,
		className: "N/A",
		alternativeWidget: "Use Selection widget with items or Button group",
		properties: {},
		events: [],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Toga doesn't have explicit RadioButton - use Selection dropdown or manage button state",
	},
	{
		framework: "wxpython",
		widget: "radio",
		supported: true,
		className: "wx.RadioButton",
		properties: {
			text: { supported: true, mappedTo: "label" },
			checked: { supported: true, mappedTo: "SetValue" },
			enabled: { supported: true, mappedTo: "Enable" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
			backgroundColor: { supported: true, mappedTo: "SetBackgroundColour" },
			foregroundColor: { supported: true, mappedTo: "SetForegroundColour" },
			font: { supported: true, mappedTo: "SetFont" },
		},
		events: ["EVT_RADIOBUTTON"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
	},

	// ========== DATE INPUT (LIMITED SUPPORT) ==========
	{
		framework: "tkinter",
		widget: "datepicker",
		supported: true,
		className: "tkinter.Entry",
		properties: {},
		events: ["<<DateEntrySelected>>"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Entry with date validation and formatting",
	},
	{
		framework: "pyqt",
		widget: "datepicker",
		supported: true,
		className: "PyQt5.QtWidgets.QDateEdit",
		properties: {
			value: { supported: true, mappedTo: "setDate" },
			min: { supported: true, mappedTo: "setMinimumDate" },
			max: { supported: true, mappedTo: "setMaximumDate" },
			enabled: { supported: true },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
		},
		events: ["dateChanged"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "datepicker",
		supported: true,
		className: "customtkinter.CTkEntry",
		properties: {},
		events: ["<<DateEntrySelected>>"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "CTkEntry with date validation and formatting",
	},
	{
		framework: "toga",
		widget: "datepicker",
		supported: true,
		className: "toga.DateInput",
		properties: {
			value: { supported: true },
			min: { supported: true },
			max: { supported: true },
			enabled: { supported: true },
			width: { supported: true, notes: "Via style" },
			padding: { supported: true, notes: "Via style.padding" },
		},
		events: ["on_change"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
	},
	{
		framework: "wxpython",
		widget: "datepicker",
		supported: true,
		className: "wx.adv.DatePickerCtrl",
		properties: {
			value: { supported: true, mappedTo: "SetValue" },
			enabled: { supported: true, mappedTo: "Enable" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
		},
		events: ["EVT_DATE_CHANGED"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
		notes: "Part of wx.adv module",
	},

	// ========== LISTBOX ==========
	{
		framework: "tkinter",
		widget: "listbox",
		supported: true,
		className: "tkinter.Listbox",
		properties: {
			items: { supported: true, mappedTo: "insert" },
			selectedIndex: { supported: true, mappedTo: "curselection" },
			selectionMode: { supported: true, mappedTo: "selectmode" },
			enabled: { supported: true, mappedTo: "state" },
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "bg" },
			foregroundColor: { supported: true, mappedTo: "fg" },
			font: { supported: true },
			scrollable: { supported: true, notes: "With Scrollbar widget" },
		},
		events: ["<<ListboxSelect>>"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "pyqt",
		widget: "listbox",
		supported: true,
		className: "PyQt5.QtWidgets.QListWidget",
		properties: {
			items: { supported: true, mappedTo: "addItems" },
			selectedIndex: { supported: true, mappedTo: "currentRow" },
			selectionMode: { supported: true, mappedTo: "setSelectionMode" },
			enabled: { supported: true },
			width: { supported: true, mappedTo: "setFixedWidth" },
			height: { supported: true, mappedTo: "setFixedHeight" },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
			font: { supported: true, mappedTo: "setFont" },
			scrollable: { supported: true, notes: "Built-in scrollbars" },
		},
		events: ["currentRowChanged", "itemClicked", "itemSelectionChanged"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "listbox",
		supported: false,
		className: "N/A",
		alternativeWidget: "Use CTkScrollableFrame with CTkButton/CTkLabel widgets",
		properties: {},
		events: [],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Not built-in. Create custom with scrollable frame",
	},
	{
		framework: "toga",
		widget: "listbox",
		supported: true,
		className: "toga.Table",
		properties: {
			items: { supported: true, mappedTo: "data" },
			selectedIndex: { supported: true, mappedTo: "selection" },
			enabled: { supported: true },
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			padding: { supported: true, notes: "Via style.padding" },
			scrollable: { supported: true, notes: "Built-in scrolling" },
		},
		events: ["on_select"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
		notes: "Use toga.Table with single column for listbox behavior",
	},
	{
		framework: "wxpython",
		widget: "listbox",
		supported: true,
		className: "wx.ListBox",
		properties: {
			items: { supported: true, mappedTo: "Append" },
			selectedIndex: { supported: true, mappedTo: "SetSelection" },
			selectionMode: { supported: true, notes: "Via style flags" },
			enabled: { supported: true, mappedTo: "Enable" },
			width: { supported: true, mappedTo: "SetSize" },
			height: { supported: true, mappedTo: "SetSize" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
			backgroundColor: { supported: true, mappedTo: "SetBackgroundColour" },
			foregroundColor: { supported: true, mappedTo: "SetForegroundColour" },
			font: { supported: true, mappedTo: "SetFont" },
		},
		events: ["EVT_LISTBOX", "EVT_LISTBOX_DCLICK"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
	},

	// ========== FRAME (CONTAINER) ==========
	{
		framework: "tkinter",
		widget: "frame",
		supported: true,
		className: "tkinter.Frame",
		properties: {
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "bg" },
			border: { supported: true, mappedTo: "borderwidth" },
			padding: { supported: true, mappedTo: "padx/pady" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Container widget for grouping other widgets",
	},
	{
		framework: "pyqt",
		widget: "frame",
		supported: true,
		className: "PyQt5.QtWidgets.QFrame",
		properties: {
			width: { supported: true, mappedTo: "setFixedWidth" },
			height: { supported: true, mappedTo: "setFixedHeight" },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
			border: { supported: true, mappedTo: "setFrameStyle" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "frame",
		supported: true,
		className: "customtkinter.CTkFrame",
		properties: {
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "fg_color" },
			borderRadius: { supported: true, mappedTo: "corner_radius" },
			border: { supported: true, mappedTo: "border_width" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "toga",
		widget: "frame",
		supported: true,
		className: "toga.Box",
		properties: {
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			backgroundColor: { supported: true, notes: "Via style.background_color" },
			padding: { supported: true, notes: "Via style.padding" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
		notes: "toga.Box is the primary container widget",
	},
	{
		framework: "wxpython",
		widget: "frame",
		supported: true,
		className: "wx.Panel",
		properties: {
			width: { supported: true, mappedTo: "SetSize" },
			height: { supported: true, mappedTo: "SetSize" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
			backgroundColor: { supported: true, mappedTo: "SetBackgroundColour" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
	},

	// ========== TAB VIEW (NOTEBOOK) ==========
	{
		framework: "tkinter",
		widget: "notebook",
		supported: true,
		className: "tkinter.ttk.Notebook",
		properties: {
			tabs: { supported: true, notes: "Add tabs with add() method" },
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
		},
		events: ["<<NotebookTabChanged>>"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "pyqt",
		widget: "notebook",
		supported: true,
		className: "PyQt5.QtWidgets.QTabWidget",
		properties: {
			tabs: { supported: true, mappedTo: "addTab" },
			width: { supported: true, mappedTo: "setFixedWidth" },
			height: { supported: true, mappedTo: "setFixedHeight" },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
		},
		events: ["currentChanged", "tabCloseRequested"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "notebook",
		supported: true,
		className: "customtkinter.CTkTabview",
		properties: {
			tabs: { supported: true, mappedTo: "add" },
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "fg_color" },
			borderRadius: { supported: true, mappedTo: "corner_radius" },
		},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "toga",
		widget: "notebook",
		supported: true,
		className: "toga.OptionContainer",
		properties: {
			tabs: { supported: true, mappedTo: "content" },
			enabled: { supported: true },
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			padding: { supported: true, notes: "Via style.padding" },
		},
		events: ["on_select"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
		notes: "toga.OptionContainer provides tabbed interface",
	},
	{
		framework: "wxpython",
		widget: "notebook",
		supported: true,
		className: "wx.Notebook",
		properties: {
			tabs: { supported: true, mappedTo: "AddPage" },
			width: { supported: true, mappedTo: "SetSize" },
			height: { supported: true, mappedTo: "SetSize" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
		},
		events: ["EVT_NOTEBOOK_PAGE_CHANGED"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
	},

	// ========== SCROLL VIEW ==========
	{
		framework: "tkinter",
		widget: "scrollframe",
		supported: true,
		className: "tkinter.Frame + Scrollbar",
		properties: {
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "bg" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Requires custom implementation with Frame, Canvas, and Scrollbar",
	},
	{
		framework: "pyqt",
		widget: "scrollframe",
		supported: true,
		className: "PyQt5.QtWidgets.QScrollArea",
		properties: {
			width: { supported: true, mappedTo: "setFixedWidth" },
			height: { supported: true, mappedTo: "setFixedHeight" },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "scrollframe",
		supported: true,
		className: "customtkinter.CTkScrollableFrame",
		properties: {
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "fg_color" },
			borderRadius: { supported: true, mappedTo: "corner_radius" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "toga",
		widget: "scrollframe",
		supported: true,
		className: "toga.ScrollContainer",
		properties: {
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			backgroundColor: { supported: true, notes: "Via style.background_color" },
			padding: { supported: true, notes: "Via style.padding" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
	},
	{
		framework: "wxpython",
		widget: "scrollframe",
		supported: true,
		className: "wx.ScrolledWindow",
		properties: {
			width: { supported: true, mappedTo: "SetSize" },
			height: { supported: true, mappedTo: "SetSize" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
			backgroundColor: { supported: true, mappedTo: "SetBackgroundColour" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
	},

	// ========== IMAGE ==========
	{
		framework: "tkinter",
		widget: "image",
		supported: true,
		className: "tkinter.Label",
		properties: {
			image: { supported: true, notes: "Use PhotoImage or PIL" },
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "bg" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use Label widget with PhotoImage or PIL Image",
	},
	{
		framework: "pyqt",
		widget: "image",
		supported: true,
		className: "PyQt5.QtWidgets.QLabel",
		properties: {
			image: { supported: true, mappedTo: "setPixmap" },
			width: { supported: true, mappedTo: "setFixedWidth" },
			height: { supported: true, mappedTo: "setFixedHeight" },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
			imageScale: { supported: true, mappedTo: "scaledToWidth/scaledToHeight" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "image",
		supported: true,
		className: "customtkinter.CTkLabel",
		properties: {
			image: { supported: true },
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "fg_color" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use CTkLabel with CTkImage",
	},
	{
		framework: "toga",
		widget: "image",
		supported: true,
		className: "toga.ImageView",
		properties: {
			image: { supported: true },
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			padding: { supported: true, notes: "Via style.padding" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
	},
	{
		framework: "wxpython",
		widget: "image",
		supported: true,
		className: "wx.StaticBitmap",
		properties: {
			image: { supported: true, mappedTo: "SetBitmap" },
			width: { supported: true, mappedTo: "SetSize" },
			height: { supported: true, mappedTo: "SetSize" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
	},

	// ========== CANVAS ==========
	{
		framework: "tkinter",
		widget: "canvas",
		supported: true,
		className: "tkinter.Canvas",
		properties: {
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "bg" },
		},
		events: ["<Button-1>", "<Motion>", "<ButtonRelease-1>"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Supports drawing shapes, images, and custom graphics",
	},
	{
		framework: "pyqt",
		widget: "canvas",
		supported: true,
		className: "PyQt5.QtWidgets.QGraphicsView",
		properties: {
			width: { supported: true, mappedTo: "setFixedWidth" },
			height: { supported: true, mappedTo: "setFixedHeight" },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
			backgroundColor: { supported: true, mappedTo: "setBackgroundBrush" },
		},
		events: ["mousePressEvent", "mouseMoveEvent", "mouseReleaseEvent"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Uses Graphics View Framework with QGraphicsScene",
	},
	{
		framework: "customtkinter",
		widget: "canvas",
		supported: true,
		className: "tkinter.Canvas",
		properties: {
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			backgroundColor: { supported: true, mappedTo: "bg" },
		},
		events: ["<Button-1>", "<Motion>", "<ButtonRelease-1>"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Uses tkinter.Canvas directly",
	},
	{
		framework: "toga",
		widget: "canvas",
		supported: true,
		className: "toga.Canvas",
		properties: {
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			padding: { supported: true, notes: "Via style.padding" },
		},
		events: ["on_press", "on_release", "on_drag"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
		notes: "Supports drawing with context API",
	},
	{
		framework: "wxpython",
		widget: "canvas",
		supported: true,
		className: "wx.Panel",
		properties: {
			width: { supported: true, mappedTo: "SetSize" },
			height: { supported: true, mappedTo: "SetSize" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
			backgroundColor: { supported: true, mappedTo: "SetBackgroundColour" },
		},
		events: ["EVT_PAINT", "EVT_LEFT_DOWN", "EVT_MOTION"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
		notes: "Use wx.Panel with DC (Device Context) for drawing",
	},

	// ========== TABLE ==========
	{
		framework: "tkinter",
		widget: "table",
		supported: true,
		className: "tkinter.ttk.Treeview",
		properties: {
			columns: { supported: true },
			rows: { supported: true, mappedTo: "insert" },
			selectionMode: { supported: true, mappedTo: "selectmode" },
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			scrollable: { supported: true, notes: "With Scrollbar widget" },
		},
		events: ["<<TreeviewSelect>>"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use Treeview widget in table mode (show='tree headings')",
	},
	{
		framework: "pyqt",
		widget: "table",
		supported: true,
		className: "PyQt5.QtWidgets.QTableWidget",
		properties: {
			columns: { supported: true, mappedTo: "setColumnCount" },
			rows: { supported: true, mappedTo: "setRowCount" },
			selectionMode: { supported: true, mappedTo: "setSelectionMode" },
			width: { supported: true, mappedTo: "setFixedWidth" },
			height: { supported: true, mappedTo: "setFixedHeight" },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
			scrollable: { supported: true, notes: "Built-in scrollbars" },
		},
		events: ["cellClicked", "cellChanged", "currentCellChanged"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "table",
		supported: true,
		className: "tkinter.ttk.Treeview",
		properties: {
			columns: { supported: true },
			rows: { supported: true, mappedTo: "insert" },
			selectionMode: { supported: true, mappedTo: "selectmode" },
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
		},
		events: ["<<TreeviewSelect>>"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Uses tkinter.ttk.Treeview in table mode (show='headings'); CustomTkinter has no native table widget",
	},
	{
		framework: "toga",
		widget: "table",
		supported: true,
		className: "toga.Table",
		properties: {
			columns: { supported: true, mappedTo: "headings" },
			rows: { supported: true, mappedTo: "data" },
			enabled: { supported: true },
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			padding: { supported: true, notes: "Via style.padding" },
			scrollable: { supported: true, notes: "Built-in scrolling" },
		},
		events: ["on_select"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
	},
	{
		framework: "wxpython",
		widget: "table",
		supported: true,
		className: "wx.grid.Grid",
		properties: {
			columns: { supported: true, mappedTo: "CreateGrid" },
			rows: { supported: true, mappedTo: "CreateGrid" },
			selectionMode: { supported: true, mappedTo: "SetSelectionMode" },
			width: { supported: true, mappedTo: "SetSize" },
			height: { supported: true, mappedTo: "SetSize" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
			scrollable: { supported: true, notes: "Built-in scrollbars" },
		},
		events: ["EVT_GRID_SELECT_CELL", "EVT_GRID_CELL_CHANGED"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
		notes: "Part of wx.grid module",
	},

	// ========== TREE VIEW ==========
	{
		framework: "tkinter",
		widget: "treeview",
		supported: true,
		className: "tkinter.ttk.Treeview",
		properties: {
			columns: { supported: true },
			selectionMode: { supported: true, mappedTo: "selectmode" },
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
			scrollable: { supported: true, notes: "With Scrollbar widget" },
		},
		events: ["<<TreeviewSelect>>", "<<TreeviewOpen>>", "<<TreeviewClose>>"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "pyqt",
		widget: "treeview",
		supported: true,
		className: "PyQt5.QtWidgets.QTreeWidget",
		properties: {
			columns: { supported: true, mappedTo: "setColumnCount" },
			selectionMode: { supported: true, mappedTo: "setSelectionMode" },
			width: { supported: true, mappedTo: "setFixedWidth" },
			height: { supported: true, mappedTo: "setFixedHeight" },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
			scrollable: { supported: true, notes: "Built-in scrollbars" },
		},
		events: ["itemClicked", "itemSelectionChanged", "itemExpanded"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "treeview",
		supported: true,
		className: "tkinter.ttk.Treeview",
		properties: {
			columns: { supported: true },
			rows: { supported: true, mappedTo: "insert" },
			selectionMode: { supported: true, mappedTo: "selectmode" },
			width: { supported: true },
			height: { supported: true },
			x: { supported: true },
			y: { supported: true },
		},
		events: ["<<TreeviewSelect>>", "<<TreeviewOpen>>", "<<TreeviewClose>>"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Uses tkinter.ttk.Treeview; CustomTkinter has no native treeview widget",
	},
	{
		framework: "toga",
		widget: "treeview",
		supported: true,
		className: "toga.Tree",
		properties: {
			columns: { supported: true, mappedTo: "headings" },
			enabled: { supported: true },
			width: { supported: true, notes: "Via style" },
			height: { supported: true, notes: "Via style" },
			padding: { supported: true, notes: "Via style.padding" },
			scrollable: { supported: true, notes: "Built-in scrolling" },
		},
		events: ["on_select"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
	},
	{
		framework: "wxpython",
		widget: "treeview",
		supported: true,
		className: "wx.TreeCtrl",
		properties: {
			selectionMode: { supported: true, notes: "Via style flags" },
			width: { supported: true, mappedTo: "SetSize" },
			height: { supported: true, mappedTo: "SetSize" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
			backgroundColor: { supported: true, mappedTo: "SetBackgroundColour" },
			foregroundColor: { supported: true, mappedTo: "SetForegroundColour" },
			font: { supported: true, mappedTo: "SetFont" },
		},
		events: ["EVT_TREE_SEL_CHANGED", "EVT_TREE_ITEM_EXPANDED"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
	},

	// ========== TIME INPUT ==========
	{
		framework: "tkinter",
		widget: "timepicker",
		supported: true,
		className: "tkinter.Entry",
		properties: {},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Entry with time validation and formatting",
	},
	{
		framework: "pyqt",
		widget: "timepicker",
		supported: true,
		className: "PyQt5.QtWidgets.QTimeEdit",
		properties: {
			value: { supported: true, mappedTo: "setTime" },
			min: { supported: true, mappedTo: "setMinimumTime" },
			max: { supported: true, mappedTo: "setMaximumTime" },
			enabled: { supported: true },
			x: { supported: true, mappedTo: "move" },
			y: { supported: true, mappedTo: "move" },
		},
		events: ["timeChanged"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
	},
	{
		framework: "customtkinter",
		widget: "timepicker",
		supported: true,
		className: "customtkinter.CTkEntry",
		properties: {},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "CTkEntry with time validation and formatting",
	},
	{
		framework: "toga",
		widget: "timepicker",
		supported: true,
		className: "toga.TimeInput",
		properties: {
			value: { supported: true },
			min: { supported: true },
			max: { supported: true },
			enabled: { supported: true },
			width: { supported: true, notes: "Via style" },
			padding: { supported: true, notes: "Via style.padding" },
		},
		events: ["on_change"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: true,
			flexLayout: true,
			sizerLayout: false,
		},
	},
	{
		framework: "wxpython",
		widget: "timepicker",
		supported: true,
		className: "wx.adv.TimePickerCtrl",
		properties: {
			value: { supported: true, mappedTo: "SetValue" },
			enabled: { supported: true, mappedTo: "Enable" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
		},
		events: ["EVT_TIME_CHANGED"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
		notes: "Part of wx.adv module",
	},

	// ========== MENU BAR ==========
	{
		framework: "tkinter",
		widget: "menubar",
		supported: true,
		className: "tkinter.Menu",
		properties: {},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use Menu widget attached to root window with config(menu=...)",
	},
	{
		framework: "pyqt",
		widget: "menubar",
		supported: true,
		className: "PyQt5.QtWidgets.QMenuBar",
		properties: {},
		events: ["triggered", "aboutToShow"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Part of QMainWindow via menuBar() method",
	},
	{
		framework: "customtkinter",
		widget: "menubar",
		supported: true,
		className: "tkinter.Menu",
		properties: {},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use tkinter.Menu (CustomTkinter doesn't override Menu)",
	},
	{
		framework: "toga",
		widget: "menubar",
		supported: true,
		className: "toga.Command",
		properties: {},
		events: ["on_select"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use Command groups in app.main_window.toolbar or app.commands",
	},
	{
		framework: "wxpython",
		widget: "menubar",
		supported: true,
		className: "wx.MenuBar",
		properties: {},
		events: ["wx.EVT_MENU"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Part of wx.Frame via SetMenuBar() method",
	},

	// ========== FILE DIALOG ==========
	{
		framework: "tkinter",
		widget: "filepicker",
		supported: true,
		className: "tkinter.filedialog",
		properties: {},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use askopenfilename(), asksaveasfilename(), or askdirectory()",
	},
	{
		framework: "pyqt",
		widget: "filepicker",
		supported: true,
		className: "PyQt5.QtWidgets.QFileDialog",
		properties: {},
		events: ["fileSelected", "currentChanged"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use static methods: getOpenFileName(), getSaveFileName(), getExistingDirectory()",
	},
	{
		framework: "customtkinter",
		widget: "filepicker",
		supported: true,
		className: "tkinter.filedialog",
		properties: {},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use tkinter.filedialog (CustomTkinter doesn't override FileDialog)",
	},
	{
		framework: "toga",
		widget: "filepicker",
		supported: true,
		className: "toga.App.dialogs",
		properties: {},
		events: ["on_result"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use app.dialogs.open_file_dialog() or app.dialogs.save_file_dialog()",
	},
	{
		framework: "wxpython",
		widget: "filepicker",
		supported: true,
		className: "wx.FilePickerCtrl",
		properties: {},
		events: ["wx.EVT_FILEPICKER_CHANGED"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Embedded file picker control; use wx.FileDialog for a standalone dialog",
	},

	// ========== COLOR PICKER ==========
	{
		framework: "tkinter",
		widget: "colorpicker",
		supported: true,
		className: "tkinter.colorchooser",
		properties: {},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use askcolor() to open color dialog",
	},
	{
		framework: "pyqt",
		widget: "colorpicker",
		supported: true,
		className: "PyQt5.QtWidgets.QColorDialog",
		properties: {},
		events: ["currentColorChanged", "colorSelected"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use static method: getColor()",
	},
	{
		framework: "customtkinter",
		widget: "colorpicker",
		supported: true,
		className: "tkinter.colorchooser",
		properties: {},
		events: ["command"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Use tkinter.colorchooser.askcolor()",
	},
	{
		framework: "toga",
		widget: "colorpicker",
		supported: false,
		className: "N/A",
		alternativeWidget: "Custom implementation or use native platform dialogs",
		properties: {},
		events: ["on_change"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Not built-in. Would require custom implementation or platform-specific code",
	},
	{
		framework: "wxpython",
		widget: "colorpicker",
		supported: true,
		className: "wx.ColourPickerCtrl",
		properties: {
			value: { supported: true, mappedTo: "SetColour" },
			enabled: { supported: true, mappedTo: "Enable" },
			x: { supported: true, mappedTo: "SetPosition" },
			y: { supported: true, mappedTo: "SetPosition" },
		},
		events: ["EVT_COLOURPICKER_CHANGED"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: false,
			flexLayout: false,
			sizerLayout: true,
		},
		notes: "Widget with color button that opens color dialog",
	},

	// ========== SPECIALIZED WIDGETS ==========

	// Hyperlink
	{ framework: "tkinter", widget: "hyperlink", supported: true, className: "tkinter.Label", properties: {}, events: ["<Button-1>"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use Label with cursor and bind click event" },
	{ framework: "pyqt", widget: "hyperlink", supported: true, className: "PyQt5.QtWidgets.QLabel", properties: {}, events: ["linkActivated"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Use QLabel with openExternalLinks=True" },
	{ framework: "customtkinter", widget: "hyperlink", supported: true, className: "customtkinter.CTkLabel", properties: {}, events: ["<Button-1>"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use CTkLabel with cursor and bind click event" },
	{ framework: "toga", widget: "hyperlink", supported: true, className: "toga.Button", properties: {}, events: ["on_press"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: true, flexLayout: true, sizerLayout: false }, notes: "Use Button with webbrowser.open in handler" },
	{ framework: "wxpython", widget: "hyperlink", supported: true, className: "wx.adv.HyperlinkCtrl", properties: {}, events: ["EVT_HYPERLINK"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: true } },

	// StatusBar
	{ framework: "tkinter", widget: "statusbar", supported: true, className: "tkinter.Label", properties: {}, events: ["<Button-1>"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use Label at bottom of window" },
	{ framework: "pyqt", widget: "statusbar", supported: true, className: "PyQt5.QtWidgets.QStatusBar", properties: {}, events: ["messageChanged"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Use QMainWindow.statusBar()" },
	{ framework: "customtkinter", widget: "statusbar", supported: true, className: "customtkinter.CTkLabel", properties: {}, events: ["<Button-1>"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use CTkLabel at bottom of window" },
	{ framework: "toga", widget: "statusbar", supported: false, className: "N/A", alternativeWidget: "Use Label at bottom", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Toga doesn't have native status bars" },
	{ framework: "wxpython", widget: "statusbar", supported: true, className: "wx.StatusBar", properties: {}, events: ["wx.EVT_LEFT_DOWN"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Use Frame.CreateStatusBar()" },

	// LED
	{ framework: "tkinter", widget: "led", supported: true, className: "tkinter.Canvas", properties: {}, events: ["<Button-1>"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use Canvas with oval shape" },
	{ framework: "pyqt", widget: "led", supported: true, className: "PyQt5.QtWidgets.QWidget", properties: {}, events: ["clicked"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Custom widget with paintEvent" },
	{ framework: "customtkinter", widget: "led", supported: true, className: "customtkinter.CTkCanvas", properties: {}, events: ["<Button-1>"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use Canvas with oval shape" },
	{ framework: "toga", widget: "led", supported: true, className: "toga.Canvas", properties: {}, events: ["on_press"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: true, flexLayout: true, sizerLayout: false }, notes: "Use Canvas with arc/circle drawing" },
	{ framework: "wxpython", widget: "led", supported: true, className: "wx.Panel", properties: {}, events: ["wx.EVT_LEFT_DOWN"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: true }, notes: "Use Panel with SetBackgroundColour" },

	// Chart
	{ framework: "tkinter", widget: "chart", supported: false, className: "N/A", alternativeWidget: "Use matplotlib: pip install matplotlib", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "No native chart widget; use matplotlib or plotly" },
	{ framework: "pyqt", widget: "chart", supported: false, className: "N/A", alternativeWidget: "Use QtChart module or matplotlib", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "No native chart widget; use QtChart or matplotlib" },
	{ framework: "customtkinter", widget: "chart", supported: false, className: "N/A", alternativeWidget: "Use matplotlib: pip install matplotlib", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "No native chart widget; use matplotlib or plotly" },
	{ framework: "toga", widget: "chart", supported: false, className: "N/A", alternativeWidget: "Use matplotlib with toga.Canvas", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "No native chart widget; use matplotlib or plotly" },
	{ framework: "wxpython", widget: "chart", supported: false, className: "N/A", alternativeWidget: "Use wx.lib.plot or matplotlib", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "No native chart widget; use matplotlib or plotly" },

	// Timer
	{ framework: "tkinter", widget: "timer", supported: true, className: "tkinter.after", properties: {}, events: ["command"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Use widget.after(ms, callback)" },
	{ framework: "pyqt", widget: "timer", supported: true, className: "PyQt5.QtCore.QTimer", properties: {}, events: ["timeout"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "timer", supported: true, className: "tkinter.after", properties: {}, events: ["command"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Use widget.after(ms, callback)" },
	{ framework: "toga", widget: "timer", supported: true, className: "toga.App.add_background_task", properties: {}, events: ["on_tick"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Use async background tasks or threading" },
	{ framework: "wxpython", widget: "timer", supported: true, className: "wx.Timer", properties: {}, events: ["EVT_TIMER"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },

	// Separator
	{ framework: "tkinter", widget: "separator", supported: true, className: "tkinter.ttk.Separator", properties: {}, events: [], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "separator", supported: true, className: "PyQt5.QtWidgets.QFrame", properties: {}, events: [], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Use QFrame with setFrameShape(QFrame.HLine or QFrame.VLine)" },
	{ framework: "customtkinter", widget: "separator", supported: true, className: "customtkinter.CTkFrame", properties: {}, events: [], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use thin CTkFrame with height=2 or width=2" },
	{ framework: "toga", widget: "separator", supported: true, className: "toga.Divider", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: true, flexLayout: true, sizerLayout: false } },
	{ framework: "wxpython", widget: "separator", supported: true, className: "wx.StaticLine", properties: {}, events: [], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: true } },

	// LabelFrame
	{ framework: "tkinter", widget: "labelframe", supported: true, className: "tkinter.LabelFrame", properties: {}, events: ["<FocusIn>", "<FocusOut>"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "labelframe", supported: true, className: "PyQt5.QtWidgets.QGroupBox", properties: {}, events: ["focusInEvent", "focusOutEvent"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "labelframe", supported: true, className: "customtkinter.CTkFrame", properties: {}, events: ["<FocusIn>", "<FocusOut>"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use CTkFrame with CTkLabel for title" },
	{ framework: "toga", widget: "labelframe", supported: false, className: "N/A", alternativeWidget: "Use Box with Label", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Toga doesn't have native labeled frames" },
	{ framework: "wxpython", widget: "labelframe", supported: true, className: "wx.StaticBox", properties: {}, events: ["wx.EVT_SET_FOCUS", "wx.EVT_KILL_FOCUS"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: true }, notes: "Use wx.StaticBox with wx.StaticBoxSizer" },

	// PanedWindow
	{ framework: "tkinter", widget: "panedwindow", supported: true, className: "tkinter.PanedWindow", properties: {}, events: ["<B1-Motion>"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "panedwindow", supported: true, className: "PyQt5.QtWidgets.QSplitter", properties: {}, events: ["splitterMoved"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "panedwindow", supported: true, className: "tkinter.PanedWindow", properties: {}, events: ["<B1-Motion>"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use standard tkinter.PanedWindow" },
	{ framework: "toga", widget: "panedwindow", supported: true, className: "toga.SplitContainer", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: true, flexLayout: true, sizerLayout: false } },
	{ framework: "wxpython", widget: "panedwindow", supported: true, className: "wx.SplitterWindow", properties: {}, events: ["EVT_SPLITTER_SASH_POS_CHANGED"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: true } },

	// Toolbar
	{ framework: "tkinter", widget: "toolbar", supported: true, className: "tkinter.Frame", properties: {}, events: ["command"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use Frame with buttons" },
	{ framework: "pyqt", widget: "toolbar", supported: true, className: "PyQt5.QtWidgets.QToolBar", properties: {}, events: ["triggered", "actionTriggered"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Use QMainWindow.addToolBar()" },
	{ framework: "customtkinter", widget: "toolbar", supported: true, className: "customtkinter.CTkFrame", properties: {}, events: ["command"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use CTkFrame with CTkButtons" },
	{ framework: "toga", widget: "toolbar", supported: true, className: "toga.Command", properties: {}, events: ["on_press"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Use app.main_window.toolbar.add()" },
	{ framework: "wxpython", widget: "toolbar", supported: true, className: "wx.ToolBar", properties: {}, events: ["wx.EVT_TOOL"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Use Frame.CreateToolBar()" },

	// ========== WEBVIEW ==========
	{ framework: "tkinter", widget: "webview", supported: false, className: "N/A", alternativeWidget: "Use pywebview library separately", properties: {}, events: ["command"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Tkinter doesn't have native webview support" },
	{ framework: "pyqt", widget: "webview", supported: true, className: "PyQt5.QtWebEngineWidgets.QWebEngineView", properties: { url: { supported: true } }, events: ["loadFinished", "urlChanged"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Requires PyQtWebEngine package" },
	{ framework: "customtkinter", widget: "webview", supported: false, className: "N/A", alternativeWidget: "Use pywebview library separately", properties: {}, events: ["command"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "CustomTkinter doesn't have native webview support" },
	{ framework: "toga", widget: "webview", supported: true, className: "toga.WebView", properties: { url: { supported: true } }, events: ["on_webview_load"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: true, flexLayout: true, sizerLayout: false } },
	{ framework: "wxpython", widget: "webview", supported: true, className: "wx.html2.WebView", properties: { url: { supported: true } }, events: ["EVT_WEBVIEW_LOADED", "EVT_WEBVIEW_ERROR"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: true }, notes: "Use wx.html2.WebView.New()" },

	// ========== CALENDAR ==========
	{ framework: "tkinter", widget: "calendar", supported: false, className: "N/A", alternativeWidget: "Use tkcalendar library", properties: {}, events: ["<<DateEntrySelected>>"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Tkinter doesn't have native calendar widget" },
	{ framework: "pyqt", widget: "calendar", supported: true, className: "PyQt5.QtWidgets.QCalendarWidget", properties: {}, events: ["selectionChanged", "currentPageChanged"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "calendar", supported: false, className: "N/A", alternativeWidget: "Use tkcalendar library", properties: {}, events: ["<<DateEntrySelected>>"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "CustomTkinter doesn't have native calendar widget" },
	{ framework: "toga", widget: "calendar", supported: false, className: "N/A", alternativeWidget: "Use DateInput widget", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Toga doesn't have calendar widget, use DateInput instead" },
	{ framework: "wxpython", widget: "calendar", supported: true, className: "wx.adv.CalendarCtrl", properties: {}, events: ["EVT_CALENDAR", "EVT_CALENDAR_SEL_CHANGED"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: true }, notes: "Import from wx.adv" },

	// ========== ACTIVITY INDICATOR ==========
	{ framework: "tkinter", widget: "activityindicator", supported: true, className: "tkinter.ttk.Progressbar", properties: { running: { supported: true, mappedTo: "start/stop" }, width: { supported: true, mappedTo: "length" }, x: { supported: true }, y: { supported: true } }, events: ["<Configure>"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "ttk.Progressbar with mode='indeterminate'; call .start() to animate" },
	{ framework: "pyqt", widget: "activityindicator", supported: true, className: "PyQt5.QtWidgets.QProgressBar", properties: { running: { supported: true, mappedTo: "setRange(0, 0)" } }, events: ["valueChanged"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "QProgressBar with setRange(0, 0) for indeterminate busy indicator" },
	{ framework: "customtkinter", widget: "activityindicator", supported: true, className: "customtkinter.CTkProgressBar", properties: { running: { supported: true, mappedTo: "start/stop" }, width: { supported: true }, x: { supported: true }, y: { supported: true } }, events: ["<Configure>"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "CTkProgressBar with mode='indeterminate'; call .start() to animate" },
	{ framework: "toga", widget: "activityindicator", supported: true, className: "toga.ActivityIndicator", properties: { running: { supported: true } }, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: true, flexLayout: true, sizerLayout: false } },
	{ framework: "wxpython", widget: "activityindicator", supported: true, className: "wx.ActivityIndicator", properties: { running: { supported: true } }, events: [], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: true }, notes: "Native wx.ActivityIndicator widget (wxWidgets 3.1+)" },

	// ========== KIVY FRAMEWORK ==========

	// Button
	{
		framework: "kivy",
		widget: "button",
		supported: true,
		className: "Button",
		properties: {
			text: { supported: true },
			enabled: { supported: true, mappedTo: "disabled", notes: "Inverted: disabled=True means not enabled" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			backgroundColor: { supported: true, mappedTo: "background_color" },
			foregroundColor: { supported: true, mappedTo: "color" },
			font: { supported: true, mappedTo: "font_name" },
			fontSize: { supported: true, mappedTo: "font_size" },
			padding: { supported: true, mappedTo: "padding" },
			border: { supported: true, mappedTo: "border" },
			image: { supported: true, mappedTo: "background_normal" },
		},
		events: ["on_press", "on_release"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy Button from kivy.uix.button; uses .bind() for events",
	},

	// Label
	{
		framework: "kivy",
		widget: "label",
		supported: true,
		className: "Label",
		properties: {
			text: { supported: true },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			backgroundColor: { supported: false, notes: "Use canvas.before with Color + Rectangle" },
			foregroundColor: { supported: true, mappedTo: "color" },
			font: { supported: true, mappedTo: "font_name" },
			fontSize: { supported: true, mappedTo: "font_size" },
			padding: { supported: true, mappedTo: "padding" },
			alignment: { supported: true, mappedTo: "halign / valign" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy Label from kivy.uix.label; set text_size for alignment to work",
	},

	// Entry (TextInput single-line)
	{
		framework: "kivy",
		widget: "entry",
		supported: true,
		className: "TextInput",
		properties: {
			value: { supported: true, mappedTo: "text" },
			enabled: { supported: true, mappedTo: "disabled", notes: "Inverted: disabled=True means not enabled" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			backgroundColor: { supported: true, mappedTo: "background_color" },
			foregroundColor: { supported: true, mappedTo: "foreground_color" },
			font: { supported: true, mappedTo: "font_name" },
			fontSize: { supported: true, mappedTo: "font_size" },
			placeholder: { supported: true, mappedTo: "hint_text" },
			readonly: { supported: true, mappedTo: "readonly" },
			multiline: { supported: true, mappedTo: "multiline", defaultValue: false },
			padding: { supported: true, mappedTo: "padding" },
		},
		events: ["on_text", "on_text_validate", "on_focus"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy TextInput from kivy.uix.textinput; set multiline=False for single-line entry",
	},

	// Textarea (TextInput multiline)
	{
		framework: "kivy",
		widget: "textarea",
		supported: true,
		className: "TextInput",
		properties: {
			value: { supported: true, mappedTo: "text" },
			enabled: { supported: true, mappedTo: "disabled", notes: "Inverted" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			backgroundColor: { supported: true, mappedTo: "background_color" },
			foregroundColor: { supported: true, mappedTo: "foreground_color" },
			font: { supported: true, mappedTo: "font_name" },
			fontSize: { supported: true, mappedTo: "font_size" },
			placeholder: { supported: true, mappedTo: "hint_text" },
			readonly: { supported: true, mappedTo: "readonly" },
			scrollable: { supported: true, notes: "Built-in scrolling" },
			padding: { supported: true, mappedTo: "padding" },
		},
		events: ["on_text", "on_text_validate", "on_focus"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy TextInput from kivy.uix.textinput; multiline=True by default",
	},

	// Checkbox
	{
		framework: "kivy",
		widget: "checkbox",
		supported: true,
		className: "CheckBox",
		properties: {
			checked: { supported: true, mappedTo: "active" },
			enabled: { supported: true, mappedTo: "disabled", notes: "Inverted" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			backgroundColor: { supported: true, mappedTo: "background_checkbox_normal" },
		},
		events: ["on_active"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy CheckBox from kivy.uix.checkbox; bind to 'active' property for changes",
	},

	// Radio (CheckBox with group)
	{
		framework: "kivy",
		widget: "radio",
		supported: true,
		className: "CheckBox",
		properties: {
			checked: { supported: true, mappedTo: "active" },
			value: { supported: true, mappedTo: "group" },
			enabled: { supported: true, mappedTo: "disabled", notes: "Inverted" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
		},
		events: ["on_active"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy CheckBox with group property for radio behavior; from kivy.uix.checkbox",
	},

	// Switch
	{
		framework: "kivy",
		widget: "switch",
		supported: true,
		className: "Switch",
		properties: {
			checked: { supported: true, mappedTo: "active" },
			enabled: { supported: true, mappedTo: "disabled", notes: "Inverted" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
		},
		events: ["on_active"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy Switch from kivy.uix.switch; bind to 'active' property for changes",
	},

	// Toggle (ToggleButton)
	{
		framework: "kivy",
		widget: "toggle",
		supported: true,
		className: "ToggleButton",
		properties: {
			text: { supported: true },
			checked: { supported: true, mappedTo: "state", notes: "state is 'down' or 'normal'" },
			enabled: { supported: true, mappedTo: "disabled", notes: "Inverted" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			backgroundColor: { supported: true, mappedTo: "background_color" },
			foregroundColor: { supported: true, mappedTo: "color" },
			font: { supported: true, mappedTo: "font_name" },
			fontSize: { supported: true, mappedTo: "font_size" },
		},
		events: ["on_press", "on_release", "on_state"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy ToggleButton from kivy.uix.togglebutton; can use group for radio-like behavior",
	},

	// Slider
	{
		framework: "kivy",
		widget: "slider",
		supported: true,
		className: "Slider",
		properties: {
			value: { supported: true },
			min: { supported: true },
			max: { supported: true },
			step: { supported: true },
			orientation: { supported: true },
			enabled: { supported: true, mappedTo: "disabled", notes: "Inverted" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
		},
		events: ["on_value"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy Slider from kivy.uix.slider; bind to 'value' property for changes",
	},

	// Spinbox (TextInput workaround)
	{
		framework: "kivy",
		widget: "spinbox",
		supported: true,
		className: "TextInput",
		properties: {
			value: { supported: true, mappedTo: "text" },
			enabled: { supported: true, mappedTo: "disabled", notes: "Inverted" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			font: { supported: true, mappedTo: "font_name" },
			fontSize: { supported: true, mappedTo: "font_size" },
		},
		events: ["on_text", "on_text_validate"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "No native Kivy spinbox; use TextInput with input_filter='int' or 'float' and custom buttons",
	},

	// Combobox (Spinner)
	{
		framework: "kivy",
		widget: "combobox",
		supported: true,
		className: "Spinner",
		properties: {
			items: { supported: true, mappedTo: "values" },
			value: { supported: true, mappedTo: "text" },
			enabled: { supported: true, mappedTo: "disabled", notes: "Inverted" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			backgroundColor: { supported: true, mappedTo: "background_color" },
			foregroundColor: { supported: true, mappedTo: "color" },
			font: { supported: true, mappedTo: "font_name" },
			fontSize: { supported: true, mappedTo: "font_size" },
		},
		events: ["on_text"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy Spinner from kivy.uix.spinner; dropdown selection widget",
	},

	// Listbox (Spinner - dropdown list workaround)
	{
		framework: "kivy",
		widget: "listbox",
		supported: true,
		className: "Spinner",
		properties: {
			items: { supported: true, mappedTo: "data" },
			value: { supported: true, mappedTo: "selected" },
			enabled: { supported: true, mappedTo: "disabled", notes: "Inverted" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			scrollable: { supported: true, notes: "RecycleView is inherently scrollable" },
		},
		events: ["on_select"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "kivy.uix.recycleview.RecycleView for efficient scrollable list display",
	},

	// ProgressBar
	{
		framework: "kivy",
		widget: "progressbar",
		supported: true,
		className: "ProgressBar",
		properties: {
			value: { supported: true },
			max: { supported: true },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy ProgressBar from kivy.uix.progressbar",
	},

	// Frame (FloatLayout)
	{
		framework: "kivy",
		widget: "frame",
		supported: true,
		className: "FloatLayout",
		properties: {
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			backgroundColor: { supported: false, notes: "Use canvas.before with Color + Rectangle" },
			padding: { supported: true, mappedTo: "padding" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy FloatLayout from kivy.uix.floatlayout; container for absolute positioning",
	},

	// ScrollFrame (ScrollView)
	{
		framework: "kivy",
		widget: "scrollframe",
		supported: true,
		className: "ScrollView",
		properties: {
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			scrollable: { supported: true, notes: "Built-in scrolling with scroll_type" },
		},
		events: ["on_scroll_start", "on_scroll_move", "on_scroll_stop"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy ScrollView from kivy.uix.scrollview; wraps a single child widget",
	},

	// Notebook (TabbedPanel)
	{
		framework: "kivy",
		widget: "notebook",
		supported: true,
		className: "TabbedPanel",
		properties: {
			tabs: { supported: true, notes: "Add TabbedPanelItem children" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			backgroundColor: { supported: true, mappedTo: "background_color" },
		},
		events: ["on_tab_switch"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy TabbedPanel from kivy.uix.tabbedpanel; add TabbedPanelItem for each tab",
	},

	// Image
	{
		framework: "kivy",
		widget: "image",
		supported: true,
		className: "Image",
		properties: {
			image: { supported: true, mappedTo: "source" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			imageScale: { supported: true, mappedTo: "allow_stretch / keep_ratio" },
		},
		events: ["on_load"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy Image from kivy.uix.image; also supports AsyncImage for URL loading",
	},

	// DatePicker (TextInput workaround)
	{
		framework: "kivy",
		widget: "datepicker",
		supported: true,
		className: "TextInput",
		properties: {
			value: { supported: true, mappedTo: "text" },
			enabled: { supported: true, mappedTo: "disabled", notes: "Inverted" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			placeholder: { supported: true, mappedTo: "hint_text" },
		},
		events: ["on_text", "on_text_validate"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "No native Kivy date picker; use TextInput with date validation or KivyMD DatePicker",
	},

	// TimePicker (TextInput workaround)
	{
		framework: "kivy",
		widget: "timepicker",
		supported: true,
		className: "TextInput",
		properties: {
			value: { supported: true, mappedTo: "text" },
			enabled: { supported: true, mappedTo: "disabled", notes: "Inverted" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			placeholder: { supported: true, mappedTo: "hint_text" },
		},
		events: ["on_text", "on_text_validate"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "No native Kivy time picker; use TextInput with time validation or KivyMD TimePicker",
	},

	// Canvas (Widget)
	{
		framework: "kivy",
		widget: "canvas",
		supported: true,
		className: "Widget",
		properties: {
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			backgroundColor: { supported: true, notes: "Use canvas with Color + Rectangle instructions" },
		},
		events: ["on_touch_down", "on_touch_move", "on_touch_up"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Every Kivy Widget has a canvas for drawing; use canvas.add() with graphics instructions",
	},

	// Table (GridLayout)
	{
		framework: "kivy",
		widget: "table",
		supported: true,
		className: "GridLayout",
		properties: {
			columns: { supported: true, mappedTo: "cols" },
			rows: { supported: true, mappedTo: "rows" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			padding: { supported: true, mappedTo: "padding" },
			scrollable: { supported: true, notes: "Wrap in ScrollView for scrolling" },
		},
		events: [],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy GridLayout from kivy.uix.gridlayout; populate with Label/Button widgets for table cells",
	},

	// TreeView
	{
		framework: "kivy",
		widget: "treeview",
		supported: true,
		className: "TreeView",
		properties: {
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
			scrollable: { supported: true, notes: "Wrap in ScrollView for scrolling" },
		},
		events: ["on_node_expand", "on_node_collapse"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy TreeView from kivy.uix.treeview; add TreeViewLabel or TreeViewNode children",
	},

	// MenuBar (ActionBar)
	{
		framework: "kivy",
		widget: "menubar",
		supported: true,
		className: "ActionBar",
		properties: {
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			backgroundColor: { supported: true, mappedTo: "background_color" },
		},
		events: ["on_press"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy ActionBar from kivy.uix.actionbar; use ActionView, ActionButton, ActionGroup",
	},

	// MessageBox (Popup)
	{
		framework: "kivy",
		widget: "messagebox",
		supported: true,
		className: "Popup",
		properties: {
			text: { supported: true, mappedTo: "title" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
		},
		events: ["on_open", "on_dismiss"],
		layoutSupport: {
			absolutePositioning: false,
			gridLayout: false,
			packLayout: false,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy Popup from kivy.uix.popup; use open() and dismiss() methods",
	},

	// FilePicker (FileChooserListView)
	{
		framework: "kivy",
		widget: "filepicker",
		supported: true,
		className: "FileChooserListView",
		properties: {
			value: { supported: true, mappedTo: "selection" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
		},
		events: ["on_selection", "on_submit"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy FileChooserListView from kivy.uix.filechooser; also FileChooserIconView available",
	},

	// ColorPicker
	{
		framework: "kivy",
		widget: "colorpicker",
		supported: true,
		className: "ColorPicker",
		properties: {
			value: { supported: true, mappedTo: "color" },
			width: { supported: true, mappedTo: "size_hint_x / width" },
			height: { supported: true, mappedTo: "size_hint_y / height" },
			x: { supported: true, mappedTo: "pos[0]" },
			y: { supported: true, mappedTo: "pos[1]" },
		},
		events: ["on_color"],
		layoutSupport: {
			absolutePositioning: true,
			gridLayout: true,
			packLayout: true,
			flexLayout: false,
			sizerLayout: false,
		},
		notes: "Kivy ColorPicker from kivy.uix.colorpicker; bind to 'color' property for changes",
	},

	// Hyperlink (Button workaround)
	{ framework: "kivy", widget: "hyperlink", supported: true, className: "Button", properties: { text: { supported: true }, enabled: { supported: true, mappedTo: "disabled" } }, events: ["on_press", "on_release"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use Button with webbrowser.open in on_press handler; style with markup for underline" },

	// StatusBar (Label workaround)
	{ framework: "kivy", widget: "statusbar", supported: true, className: "Label", properties: { text: { supported: true }, foregroundColor: { supported: true, mappedTo: "color" }, font: { supported: true, mappedTo: "font_name" }, fontSize: { supported: true, mappedTo: "font_size" } }, events: [], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use Label positioned at bottom of layout for status bar behavior" },

	// Toolbar (ActionBar)
	{ framework: "kivy", widget: "toolbar", supported: true, className: "ActionBar", properties: { backgroundColor: { supported: true, mappedTo: "background_color" } }, events: ["on_press"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Kivy ActionBar from kivy.uix.actionbar; use ActionView with ActionButton/ActionGroup" },

	// LED (Widget with canvas)
	{ framework: "kivy", widget: "led", supported: true, className: "Widget", properties: { width: { supported: true, mappedTo: "size_hint_x / width" }, height: { supported: true, mappedTo: "size_hint_y / height" }, x: { supported: true, mappedTo: "pos[0]" }, y: { supported: true, mappedTo: "pos[1]" } }, events: ["on_touch_down"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use Widget with canvas Ellipse and Color instructions for LED indicator" },

	// Chart (not supported - use matplotlib)
	{ framework: "kivy", widget: "chart", supported: false, className: "N/A", alternativeWidget: "Use kivy-garden matplotlib", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "No native chart widget; use kivy-garden matplotlib or plotly" },

	// Timer (Widget with Clock)
	{ framework: "kivy", widget: "timer", supported: true, className: "Widget", properties: {}, events: ["on_tick"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Use kivy.clock.Clock.schedule_interval() or Clock.schedule_once() for timer functionality" },

	// LabelFrame (BoxLayout)
	{ framework: "kivy", widget: "labelframe", supported: true, className: "BoxLayout", properties: { width: { supported: true, mappedTo: "size_hint_x / width" }, height: { supported: true, mappedTo: "size_hint_y / height" }, x: { supported: true, mappedTo: "pos[0]" }, y: { supported: true, mappedTo: "pos[1]" }, padding: { supported: true, mappedTo: "padding" }, orientation: { supported: true } }, events: [], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use BoxLayout with a Label child for titled group; no native labeled frame in Kivy" },

	// PanedWindow (Splitter)
	{ framework: "kivy", widget: "panedwindow", supported: true, className: "Splitter", properties: { width: { supported: true, mappedTo: "size_hint_x / width" }, height: { supported: true, mappedTo: "size_hint_y / height" }, x: { supported: true, mappedTo: "pos[0]" }, y: { supported: true, mappedTo: "pos[1]" }, orientation: { supported: true, mappedTo: "sizable_from" } }, events: [], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Kivy Splitter from kivy.uix.splitter; use sizable_from for resize direction" },

	// Separator (Widget with canvas)
	{ framework: "kivy", widget: "separator", supported: true, className: "Widget", properties: { width: { supported: true, mappedTo: "size_hint_x / width" }, height: { supported: true, mappedTo: "size_hint_y / height" }, x: { supported: true, mappedTo: "pos[0]" }, y: { supported: true, mappedTo: "pos[1]" } }, events: [], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use Widget with canvas Line or thin Rectangle for separator line" },

	// WebView (not supported)
	{ framework: "kivy", widget: "webview", supported: false, className: "N/A", alternativeWidget: "Use kivy-webview package", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "No native Kivy webview; use kivy-webview or cefpython3 package" },

	// Calendar (GridLayout workaround)
	{ framework: "kivy", widget: "calendar", supported: true, className: "GridLayout", properties: { columns: { supported: true, mappedTo: "cols" }, rows: { supported: true, mappedTo: "rows" }, width: { supported: true, mappedTo: "size_hint_x / width" }, height: { supported: true, mappedTo: "size_hint_y / height" }, x: { supported: true, mappedTo: "pos[0]" }, y: { supported: true, mappedTo: "pos[1]" } }, events: ["on_press"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Build calendar with GridLayout of Buttons; or use KivyMD calendar widgets" },

	// ActivityIndicator (ProgressBar workaround)
	{ framework: "kivy", widget: "activityindicator", supported: true, className: "ProgressBar", properties: { value: { supported: true }, max: { supported: true }, running: { supported: true, notes: "Animate value with Clock.schedule_interval" } }, events: [], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use ProgressBar with Clock-driven animation or custom spinning Widget" },

	// --- doublespinbox ---
	{ framework: "tkinter", widget: "doublespinbox", supported: true, className: "tkinter.ttk.Spinbox", properties: { text: { supported: false }, value: { supported: true }, enabled: { supported: true }, backgroundColor: { supported: true }, foregroundColor: { supported: true } }, events: ["command", "validate"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "doublespinbox", supported: true, className: "CTkEntry", properties: { text: { supported: true, notes: "placeholder_text=" }, value: { supported: true }, enabled: { supported: true }, backgroundColor: { supported: true }, foregroundColor: { supported: true } }, events: [], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "CTk has no double spinbox — use CTkEntry with float validation" },
	{ framework: "pyqt", widget: "doublespinbox", supported: true, className: "QDoubleSpinBox", properties: { value: { supported: true }, enabled: { supported: true }, backgroundColor: { supported: true }, foregroundColor: { supported: true } }, events: ["valueChanged", "editingFinished"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "wxpython", widget: "doublespinbox", supported: true, className: "wx.SpinCtrlDouble", properties: { value: { supported: true }, enabled: { supported: true }, backgroundColor: { supported: true }, foregroundColor: { supported: true } }, events: ["EVT_SPINCTRLDOUBLE"], layoutSupport: { absolutePositioning: true, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: true } },
	{ framework: "toga", widget: "doublespinbox", supported: true, className: "toga.NumberInput", properties: { value: { supported: true }, enabled: { supported: true } }, events: ["on_change"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: true, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "doublespinbox", supported: true, className: "TextInput", properties: { text: { supported: true }, enabled: { supported: true } }, events: ["on_text"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Use TextInput with input_filter='float'" },

	// --- passwordinput ---
	{ framework: "tkinter", widget: "passwordinput", supported: true, className: "tkinter.ttk.Entry", properties: { text: { supported: true, notes: "show='*'" }, enabled: { supported: true }, backgroundColor: { supported: true }, foregroundColor: { supported: true } }, events: ["<Return>"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "passwordinput", supported: true, className: "CTkEntry", properties: { text: { supported: true, notes: "show='*'" }, enabled: { supported: true }, backgroundColor: { supported: true }, foregroundColor: { supported: true } }, events: [], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "passwordinput", supported: true, className: "QLineEdit", properties: { text: { supported: true, notes: "setEchoMode(QLineEdit.Password)" }, enabled: { supported: true }, backgroundColor: { supported: true }, foregroundColor: { supported: true } }, events: ["textChanged", "returnPressed"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "wxpython", widget: "passwordinput", supported: true, className: "wx.TextCtrl", properties: { text: { supported: true, notes: "style=wx.TE_PASSWORD" }, enabled: { supported: true }, backgroundColor: { supported: true }, foregroundColor: { supported: true } }, events: ["EVT_TEXT", "EVT_TEXT_ENTER"], layoutSupport: { absolutePositioning: true, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: true } },
	{ framework: "toga", widget: "passwordinput", supported: true, className: "toga.PasswordInput", properties: { text: { supported: true, notes: "placeholder=" }, enabled: { supported: true } }, events: ["on_change"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: true, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "passwordinput", supported: true, className: "TextInput", properties: { text: { supported: true, notes: "password=True" }, enabled: { supported: true } }, events: ["on_text"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false } },

	// --- optionmenu ---
	{ framework: "tkinter", widget: "optionmenu", supported: true, className: "tkinter.OptionMenu", properties: { text: { supported: false }, value: { supported: true }, enabled: { supported: true }, backgroundColor: { supported: true }, foregroundColor: { supported: true } }, events: ["command"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "optionmenu", supported: true, className: "CTkOptionMenu", properties: { value: { supported: true }, enabled: { supported: true }, backgroundColor: { supported: true }, foregroundColor: { supported: true } }, events: ["command"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "optionmenu", supported: false, className: "N/A", alternativeWidget: "combobox", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "wxpython", widget: "optionmenu", supported: false, className: "N/A", alternativeWidget: "combobox", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "toga", widget: "optionmenu", supported: false, className: "N/A", alternativeWidget: "combobox", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "optionmenu", supported: false, className: "N/A", alternativeWidget: "combobox", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },

	// --- scrollbar ---
	{ framework: "tkinter", widget: "scrollbar", supported: true, className: "tkinter.ttk.Scrollbar", properties: { enabled: { supported: true } }, events: [], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "scrollbar", supported: true, className: "CTkScrollbar", properties: { enabled: { supported: true } }, events: [], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "scrollbar", supported: false, className: "N/A", alternativeWidget: "scrollframe", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "wxpython", widget: "scrollbar", supported: false, className: "N/A", alternativeWidget: "scrollframe", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "toga", widget: "scrollbar", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "scrollbar", supported: false, className: "N/A", alternativeWidget: "scrollframe", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },

	// --- segmentedbutton ---
	{ framework: "tkinter", widget: "segmentedbutton", supported: false, className: "N/A", alternativeWidget: "radio", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "segmentedbutton", supported: true, className: "CTkSegmentedButton", properties: { value: { supported: true }, enabled: { supported: true }, backgroundColor: { supported: true }, foregroundColor: { supported: true } }, events: ["command"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "segmentedbutton", supported: false, className: "N/A", alternativeWidget: "radio", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "wxpython", widget: "segmentedbutton", supported: false, className: "N/A", alternativeWidget: "radio", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "toga", widget: "segmentedbutton", supported: false, className: "N/A", alternativeWidget: "radio", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "segmentedbutton", supported: false, className: "N/A", alternativeWidget: "radio", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },

	// --- radiobox ---
	{ framework: "tkinter", widget: "radiobox", supported: false, className: "N/A", alternativeWidget: "radio", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "radiobox", supported: false, className: "N/A", alternativeWidget: "radio", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "radiobox", supported: false, className: "N/A", alternativeWidget: "radio", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "wxpython", widget: "radiobox", supported: true, className: "wx.RadioBox", properties: { text: { supported: true, notes: "label=" }, value: { supported: true }, enabled: { supported: true } }, events: ["EVT_RADIOBOX"], layoutSupport: { absolutePositioning: true, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: true } },
	{ framework: "toga", widget: "radiobox", supported: false, className: "N/A", alternativeWidget: "radio", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "radiobox", supported: false, className: "N/A", alternativeWidget: "radio", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },

	// --- checklistbox ---
	{ framework: "tkinter", widget: "checklistbox", supported: false, className: "N/A", alternativeWidget: "listbox", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "checklistbox", supported: false, className: "N/A", alternativeWidget: "listbox", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "checklistbox", supported: true, className: "QListWidget", properties: { value: { supported: true }, enabled: { supported: true }, backgroundColor: { supported: true }, foregroundColor: { supported: true } }, events: ["itemChanged", "itemClicked"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Items have Qt.Unchecked/Checked state" },
	{ framework: "wxpython", widget: "checklistbox", supported: true, className: "wx.CheckListBox", properties: { value: { supported: true }, enabled: { supported: true }, backgroundColor: { supported: true }, foregroundColor: { supported: true } }, events: ["EVT_CHECKLISTBOX"], layoutSupport: { absolutePositioning: true, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: true } },
	{ framework: "toga", widget: "checklistbox", supported: false, className: "N/A", alternativeWidget: "listbox", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "checklistbox", supported: false, className: "N/A", alternativeWidget: "listbox", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },

	// --- dial ---
	{ framework: "tkinter", widget: "dial", supported: false, className: "N/A", alternativeWidget: "slider", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "dial", supported: false, className: "N/A", alternativeWidget: "slider", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "dial", supported: true, className: "QDial", properties: { value: { supported: true }, enabled: { supported: true } }, events: ["valueChanged", "sliderReleased"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "wxpython", widget: "dial", supported: false, className: "N/A", alternativeWidget: "slider", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "toga", widget: "dial", supported: false, className: "N/A", alternativeWidget: "slider", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "dial", supported: false, className: "N/A", alternativeWidget: "slider", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },

	// --- lcdnumber ---
	{ framework: "tkinter", widget: "lcdnumber", supported: false, className: "N/A", alternativeWidget: "label", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "lcdnumber", supported: false, className: "N/A", alternativeWidget: "label", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "lcdnumber", supported: true, className: "QLCDNumber", properties: { value: { supported: true }, enabled: { supported: true } }, events: ["overflow"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "wxpython", widget: "lcdnumber", supported: false, className: "N/A", alternativeWidget: "label", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "toga", widget: "lcdnumber", supported: false, className: "N/A", alternativeWidget: "label", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "lcdnumber", supported: false, className: "N/A", alternativeWidget: "label", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },

	// --- stackedwidget ---
	{ framework: "tkinter", widget: "stackedwidget", supported: false, className: "N/A", alternativeWidget: "notebook", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "stackedwidget", supported: false, className: "N/A", alternativeWidget: "notebook", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "stackedwidget", supported: true, className: "QStackedWidget", properties: { value: { supported: true, notes: "currentIndex" }, enabled: { supported: true } }, events: ["currentChanged"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "wxpython", widget: "stackedwidget", supported: false, className: "N/A", alternativeWidget: "notebook", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "toga", widget: "stackedwidget", supported: false, className: "N/A", alternativeWidget: "notebook", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "stackedwidget", supported: false, className: "N/A", alternativeWidget: "notebook", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },

	// --- collapsiblepane ---
	{ framework: "tkinter", widget: "collapsiblepane", supported: false, className: "N/A", alternativeWidget: "labelframe", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "collapsiblepane", supported: false, className: "N/A", alternativeWidget: "labelframe", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "collapsiblepane", supported: true, className: "QGroupBox", properties: { text: { supported: true, notes: "title" }, enabled: { supported: true } }, events: ["clicked", "toggled"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "QGroupBox with setCheckable(True)" },
	{ framework: "wxpython", widget: "collapsiblepane", supported: true, className: "wx.CollapsiblePane", properties: { text: { supported: true, notes: "label=" }, enabled: { supported: true } }, events: ["EVT_COLLAPSIBLEPANE_CHANGED"], layoutSupport: { absolutePositioning: true, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: true } },
	{ framework: "toga", widget: "collapsiblepane", supported: false, className: "N/A", alternativeWidget: "labelframe", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "collapsiblepane", supported: false, className: "N/A", alternativeWidget: "labelframe", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },

	// --- fontpicker ---
	{ framework: "tkinter", widget: "fontpicker", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "fontpicker", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "fontpicker", supported: true, className: "QFontDialog", properties: { text: { supported: true, notes: "button label" }, enabled: { supported: true } }, events: ["clicked"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Generated as QPushButton that opens QFontDialog.getFont()" },
	{ framework: "wxpython", widget: "fontpicker", supported: true, className: "wx.FontPickerCtrl", properties: { enabled: { supported: true } }, events: ["EVT_FONTPICKER_CHANGED"], layoutSupport: { absolutePositioning: true, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: true } },
	{ framework: "toga", widget: "fontpicker", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "fontpicker", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },

	// --- searchctrl ---
	{ framework: "tkinter", widget: "searchctrl", supported: false, className: "N/A", alternativeWidget: "entry", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "searchctrl", supported: false, className: "N/A", alternativeWidget: "entry", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "searchctrl", supported: true, className: "QLineEdit", properties: { text: { supported: true, notes: "placeholder" }, enabled: { supported: true }, backgroundColor: { supported: true }, foregroundColor: { supported: true } }, events: ["textChanged", "returnPressed"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "QLineEdit with setPlaceholderText + setClearButtonEnabled" },
	{ framework: "wxpython", widget: "searchctrl", supported: true, className: "wx.SearchCtrl", properties: { text: { supported: true }, enabled: { supported: true }, backgroundColor: { supported: true }, foregroundColor: { supported: true } }, events: ["EVT_TEXT", "EVT_SEARCHCTRL_SEARCH_BTN"], layoutSupport: { absolutePositioning: true, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: true } },
	{ framework: "toga", widget: "searchctrl", supported: false, className: "N/A", alternativeWidget: "entry", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "searchctrl", supported: false, className: "N/A", alternativeWidget: "entry", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },

	// --- plaintextedit ---
	{ framework: "tkinter", widget: "plaintextedit", supported: false, className: "N/A", alternativeWidget: "textarea", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "plaintextedit", supported: false, className: "N/A", alternativeWidget: "textarea", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "plaintextedit", supported: true, className: "QPlainTextEdit", properties: { text: { supported: true }, enabled: { supported: true }, backgroundColor: { supported: true }, foregroundColor: { supported: true } }, events: ["textChanged", "cursorPositionChanged"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "wxpython", widget: "plaintextedit", supported: true, className: "wx.richtext.RichTextCtrl", properties: { text: { supported: true }, enabled: { supported: true }, backgroundColor: { supported: true }, foregroundColor: { supported: true } }, events: ["EVT_TEXT"], layoutSupport: { absolutePositioning: true, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: true } },
	{ framework: "toga", widget: "plaintextedit", supported: false, className: "N/A", alternativeWidget: "textarea", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "plaintextedit", supported: false, className: "N/A", alternativeWidget: "textarea", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },

	// --- inputdialog ---
	{ framework: "tkinter", widget: "inputdialog", supported: true, className: "tkinter.simpledialog", properties: { text: { supported: true, notes: "button label" }, enabled: { supported: true } }, events: [], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false }, notes: "Button calls simpledialog.askstring()" },
	{ framework: "customtkinter", widget: "inputdialog", supported: false, className: "N/A", alternativeWidget: "messagebox", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "inputdialog", supported: true, className: "QInputDialog", properties: { text: { supported: true, notes: "button label" }, enabled: { supported: true } }, events: ["clicked"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Button calls QInputDialog.getText()" },
	{ framework: "wxpython", widget: "inputdialog", supported: false, className: "N/A", alternativeWidget: "messagebox", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "toga", widget: "inputdialog", supported: false, className: "N/A", alternativeWidget: "messagebox", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "inputdialog", supported: false, className: "N/A", alternativeWidget: "messagebox", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },

	// --- dockwidget ---
	{ framework: "tkinter", widget: "dockwidget", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "dockwidget", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "dockwidget", supported: true, className: "QDockWidget", properties: { text: { supported: true, notes: "title" }, enabled: { supported: true } }, events: ["visibilityChanged", "topLevelChanged"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "Added via self.addDockWidget() — no geometry" },
	{ framework: "wxpython", widget: "dockwidget", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "toga", widget: "dockwidget", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "dockwidget", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },

	// --- systemtrayicon ---
	{ framework: "tkinter", widget: "systemtrayicon", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "systemtrayicon", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "systemtrayicon", supported: true, className: "QSystemTrayIcon", properties: { text: { supported: true, notes: "tooltip" }, enabled: { supported: true } }, events: ["activated", "messageClicked"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "No geometry — system-level widget" },
	{ framework: "wxpython", widget: "systemtrayicon", supported: true, className: "wx.adv.TaskBarIcon", properties: { text: { supported: true, notes: "tooltip" }, enabled: { supported: true } }, events: ["EVT_TASKBAR_LEFT_DOWN"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false }, notes: "No geometry — system-level widget" },
	{ framework: "toga", widget: "systemtrayicon", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "systemtrayicon", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },

	// --- detailedlist ---
	{ framework: "tkinter", widget: "detailedlist", supported: false, className: "N/A", alternativeWidget: "treeview", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "detailedlist", supported: false, className: "N/A", alternativeWidget: "treeview", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "detailedlist", supported: false, className: "N/A", alternativeWidget: "treeview", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "wxpython", widget: "detailedlist", supported: false, className: "N/A", alternativeWidget: "treeview", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "toga", widget: "detailedlist", supported: true, className: "toga.DetailedList", properties: { enabled: { supported: true } }, events: ["on_select", "on_delete", "on_refresh"], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: true, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "detailedlist", supported: false, className: "N/A", alternativeWidget: "treeview", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },

	// --- video ---
	{ framework: "tkinter", widget: "video", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "video", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "video", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "wxpython", widget: "video", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "toga", widget: "video", supported: false, className: "N/A", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "video", supported: true, className: "VideoPlayer", properties: { text: { supported: false }, value: { supported: true, notes: "source=" } }, events: ["on_load", "on_error"], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false } },

	// --- recycleview ---
	{ framework: "tkinter", widget: "recycleview", supported: false, className: "N/A", alternativeWidget: "listbox", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "customtkinter", widget: "recycleview", supported: false, className: "N/A", alternativeWidget: "listbox", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "pyqt", widget: "recycleview", supported: false, className: "N/A", alternativeWidget: "listbox", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "wxpython", widget: "recycleview", supported: false, className: "N/A", alternativeWidget: "listbox", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "toga", widget: "recycleview", supported: false, className: "N/A", alternativeWidget: "listbox", properties: {}, events: [], layoutSupport: { absolutePositioning: false, gridLayout: false, packLayout: false, flexLayout: false, sizerLayout: false } },
	{ framework: "kivy", widget: "recycleview", supported: true, className: "RecycleView", properties: { enabled: { supported: true } }, events: [], layoutSupport: { absolutePositioning: true, gridLayout: true, packLayout: true, flexLayout: false, sizerLayout: false } },
];

/**
 * Helper Functions
 */

/**
 * Get capability for a specific widget in a specific framework
 */
export function getWidgetCapability(
	framework: Framework,
	widget: WidgetType
): WidgetCapability | undefined {
	// Normalize widget type to PascalCase for lookup
	const normalizedWidget = normalizeWidgetType(widget);
	return WIDGET_CAPABILITIES.find(
		(cap) => cap.framework === framework && cap.widget === normalizedWidget
	);
}

/**
 * Normalize widget type string to match capability matrix
 * Ensures lowercase format
 */
function normalizeWidgetType(widget: WidgetType | string): WidgetType {
	// All widget types are now lowercase, so just ensure lowercase
	return widget.toLowerCase() as WidgetType;
}

/**
 * Check if a widget is supported in a framework
 */
export function isWidgetSupported(framework: Framework, widget: WidgetType): boolean {
	const capability = getWidgetCapability(framework, widget);
	return capability?.supported ?? false;
}

/**
 * Check if a property is supported for a widget in a framework
 */
export function isPropertySupported(
	framework: Framework,
	widget: WidgetType,
	property: keyof WidgetCapability["properties"]
): boolean {
	const capability = getWidgetCapability(framework, widget);
	return capability?.properties[property]?.supported ?? true;
}

/**
 * Get the mapped property name for a framework (if different)
 */
export function getMappedPropertyName(
	framework: Framework,
	widget: WidgetType,
	property: keyof WidgetCapability["properties"]
): string {
	const capability = getWidgetCapability(framework, widget);
	const propCapability = capability?.properties[property];
	return propCapability?.mappedTo ?? property;
}

/**
 * Get all unsupported widgets for a framework
 */
export function getUnsupportedWidgets(framework: Framework): WidgetType[] {
	return WIDGET_CAPABILITIES.filter(
		(cap) => cap.framework === framework && !cap.supported
	).map((cap) => cap.widget);
}

/**
 * Get alternative widget suggestion for unsupported widget
 */
export function getAlternativeWidget(
	framework: Framework,
	widget: WidgetType
): string | undefined {
	const capability = getWidgetCapability(framework, widget);
	return capability?.alternativeWidget;
}

/**
 * Get all supported events for a widget in a framework
 */
export function getSupportedEvents(
	framework: Framework,
	widget: WidgetType
): string[] {
	const capability = getWidgetCapability(framework, widget);
	return capability?.events ?? [];
}

/**
 * Get layout support for a framework
 */
export function getLayoutSupport(
	framework: Framework,
	widget: WidgetType
): WidgetCapability["layoutSupport"] | undefined {
	const capability = getWidgetCapability(framework, widget);
	return capability?.layoutSupport;
}

/**
 * Validate a widget configuration for a framework
 * Returns array of validation errors/warnings
 */
export interface ValidationIssue {
	type: "error" | "warning";
	message: string;
	property?: string;
}

export function validateWidgetForFramework(
	framework: Framework,
	widget: WidgetType,
	properties: Record<string, any>
): ValidationIssue[] {
	const issues: ValidationIssue[] = [];
	const capability = getWidgetCapability(framework, widget);

	if (!capability) {
		issues.push({
			type: "error",
			message: `No capability definition found for ${widget} in ${framework}`,
		});
		return issues;
	}

	if (!capability.supported) {
		issues.push({
			type: "error",
			message: `${widget} is not supported in ${framework}. ${
				capability.alternativeWidget
					? `Consider using: ${capability.alternativeWidget}`
					: ""
			}`,
		});
		return issues;
	}

	// Check each property
	for (const [propName, propValue] of Object.entries(properties)) {
		const propKey = propName as keyof WidgetCapability["properties"];
		const propCapability = capability.properties[propKey];

		if (!propCapability?.supported) {
			issues.push({
				type: "warning",
				message: `Property '${propName}' is not supported for ${widget} in ${framework}`,
				property: propName,
			});
		}
	}

	return issues;
}

/**
 * Get a short, framework-specific display name for a widget's API class.
 *
 * Returns the conventional shorthand developers use in code, e.g.:
 *   customtkinter → "CTkButton"
 *   pyqt          → "QPushButton"
 *   tkinter       → "tk.Button" / "ttk.Progressbar"
 *   toga          → "toga.Button"
 *   wxpython      → "wx.Button"
 *   kivy          → "Button"
 *
 * Returns null when the widget is unsupported (className is "N/A") or has no entry.
 */
export function getWidgetDisplayClassName(
	framework: Framework,
	widget: WidgetType,
): string | null {
	const cap = getWidgetCapability(framework, widget);
	if (!cap?.className || cap.className === "N/A") return null;

	const parts = cap.className.split(".");
	const last = parts[parts.length - 1];

	// Self-explanatory framework-prefixed names — no extra qualifier needed
	if (last.startsWith("CTk")) return last; // CTkButton, CTkLabel …
	if (last.startsWith("Q")) return last;   // QPushButton, QLabel …

	switch (framework) {
		case "tkinter":
			// "tkinter.ttk.Progressbar" → "ttk.Progressbar"
			// "tkinter.Label"           → "tk.Label"
			return cap.className.includes(".ttk.") ? `ttk.${last}` : `tk.${last}`;
		case "wxpython": {
			// Preserve submodule paths: wx.adv.DatePickerCtrl, wx.grid.Grid, wx.html2.WebView
			const SUBMODULES = ["adv", "grid", "html2", "lib"];
			if (parts.length >= 3 && SUBMODULES.includes(parts[1])) {
				return `wx.${parts[1]}.${last}`;
			}
			return `wx.${last}`;   // wx.Button, wx.StaticText …
		}
		case "toga":
			return `toga.${last}`; // toga.Button, toga.Label …
		case "kivy":
			return last;           // bare class name matches KV-language convention
		default:
			return last;
	}
}
