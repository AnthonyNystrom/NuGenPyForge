// Kivy code generator
import { Widget, GeneratorOptions } from "@/lib/types";
import { normalizeWidgetNames } from "@/lib/pythonNames";
import { getWidgetCapability, isWidgetSupported } from "@/lib/widgetCapabilities";
import { generateGenericParameters, escapePyString } from "./propertyFormatter";
import type { SpecialCasesMap } from "./propertyFormatter";
import { kivyEventMap } from "@/lib/events/kivy-events";

// ============================================================================
// Widget Type Mapping
// ============================================================================

/**
 * Map PyDesigner widget types to Kivy class names
 */
function mapWidgetToKivyClass(widgetType: string): string {
	const capability = getWidgetCapability("kivy", widgetType as any);
	if (capability?.className) {
		// Extract the final class name component to avoid module-prefix leftovers
		// e.g. "kivy.uix.recycleview.RecycleView" → "RecycleView"
		return capability.className.split(".").pop() || capability.className;
	}

	// Comprehensive fallback mappings
	const mapping: Record<string, string> = {
		button: "Button",
		label: "Label",
		entry: "TextInput",
		textarea: "TextInput",
		checkbox: "CheckBox",
		radio: "CheckBox",
		switch: "Switch",
		toggle: "ToggleButton",
		slider: "Slider",
		spinbox: "TextInput",
		progressbar: "ProgressBar",
		combobox: "Spinner",
		listbox: "Spinner",
		frame: "BoxLayout",
		scrollframe: "ScrollView",
		notebook: "TabbedPanel",
		image: "Image",
		canvas: "Widget",
		table: "GridLayout",
		treeview: "TreeView",
		datepicker: "TextInput",
		timepicker: "TextInput",
		colorpicker: "ColorPicker",
		filepicker: "FileChooserListView",
		hyperlink: "Button",
		led: "Widget",
		chart: "Widget",
		separator: "Widget",
		panedwindow: "Splitter",
		labelframe: "BoxLayout",
		messagebox: "Popup",
		statusbar: "Label",
		toolbar: "ActionBar",
		menubar: "ActionBar",
		webview: "Widget",
		calendar: "GridLayout",
		activityindicator: "ProgressBar",
		timer: "Widget",
	};

	return mapping[widgetType] || "Widget";
}

// ============================================================================
// Color Conversion
// ============================================================================

/**
 * Convert a hex color string like "#FF0000" to Kivy RGBA tuple "(1.0, 0.0, 0.0, 1.0)"
 * Also handles "#RRGGBBAA" 8-character hex strings.
 */
function hexToKivyRGBA(hex: string): string {
	if (!hex || !hex.startsWith("#")) {
		return "(1, 1, 1, 1)";
	}

	// Remove the # prefix
	let h = hex.slice(1);

	// Handle shorthand hex (#RGB -> #RRGGBB)
	if (h.length === 3) {
		h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
	}

	const r = parseInt(h.substring(0, 2), 16) / 255;
	const g = parseInt(h.substring(2, 4), 16) / 255;
	const b = parseInt(h.substring(4, 6), 16) / 255;
	let a = 1.0;
	if (h.length === 8) {
		a = parseInt(h.substring(6, 8), 16) / 255;
	}

	// Round to 3 decimal places to keep output clean
	const rr = Math.round(r * 1000) / 1000;
	const gg = Math.round(g * 1000) / 1000;
	const bb = Math.round(b * 1000) / 1000;
	const aa = Math.round(a * 1000) / 1000;

	return `(${rr}, ${gg}, ${bb}, ${aa})`;
}

// ============================================================================
// Import Generation
// ============================================================================

/**
 * Build dynamic import statements based on which widgets are used
 */
function generateKivyImports(widgets: Widget[]): string[] {
	const imports: string[] = [];

	// Track which modules are needed
	const needsButton = widgets.some((w: Widget) => w.type === "button" || w.type === "hyperlink" || w.type === "calendar" || w.type === "colorpicker" || w.type === "messagebox");
	const needsLabel = widgets.length === 0 || widgets.some((w: Widget) =>
		["label", "statusbar", "calendar", "messagebox", "table", "notebook", "labelframe", "webview"].includes(w.type)
	);
	const needsTextInput = widgets.some((w: Widget) =>
		["entry", "textarea", "spinbox", "datepicker", "timepicker", "doublespinbox", "passwordinput", "searchctrl"].includes(w.type)
	);
	const needsVideoPlayer = widgets.some((w: Widget) => w.type === "video");
	const needsRecycleView = widgets.some((w: Widget) => w.type === "recycleview");
	const needsCheckBox = widgets.some((w: Widget) => w.type === "checkbox" || w.type === "radio");
	const needsSwitch = widgets.some((w: Widget) => w.type === "switch");
	const needsToggleButton = widgets.some((w: Widget) => w.type === "toggle");
	const needsSlider = widgets.some((w: Widget) => w.type === "slider");
	const needsProgressBar = widgets.some((w: Widget) =>
		w.type === "progressbar" || w.type === "activityindicator"
	);
	const needsSpinner = widgets.some((w: Widget) => w.type === "combobox" || w.type === "listbox");
	const needsImage = widgets.some((w: Widget) => w.type === "image");
	const needsBoxLayout = widgets.some((w: Widget) =>
		["frame", "labelframe", "scrollframe", "panedwindow", "filepicker"].includes(w.type)
	);
	const needsGridLayout = widgets.some((w: Widget) =>
		["table", "calendar"].includes(w.type)
	);
	const needsScrollView = widgets.some((w: Widget) => w.type === "scrollframe");
	const needsTabbedPanel = widgets.some((w: Widget) => w.type === "notebook");
	const needsTreeView = widgets.some((w: Widget) => w.type === "treeview");
	const needsColorPicker = widgets.some((w: Widget) => w.type === "colorpicker");
	const needsFileChooser = widgets.some((w: Widget) => w.type === "filepicker");
	const needsActionBar = widgets.some((w: Widget) =>
		w.type === "toolbar" || w.type === "menubar"
	);
	const needsPopup = widgets.some((w: Widget) => w.type === "messagebox" || w.type === "colorpicker");
	const needsSplitter = widgets.some((w: Widget) => w.type === "panedwindow");
	const needsWidget = widgets.some((w: Widget) =>
		["canvas", "led", "chart", "separator", "webview", "timer"].includes(w.type)
	);
	const needsClock = widgets.some((w: Widget) => w.type === "timer" || w.type === "activityindicator");
	const needsGraphics = widgets.some((w: Widget) =>
		["led", "chart", "separator", "canvas"].includes(w.type)
	);

	// Standard library imports (before kivy)
	if (needsFileChooser) {
		imports.push("import os");
		imports.push("");
	}
	if (widgets.some((w: Widget) => w.type === "hyperlink")) {
		imports.push("import webbrowser");
		imports.push("");
	}

	// Core imports
	imports.push("import kivy");
	imports.push("kivy.require('2.3.0')");
	imports.push("");
	imports.push("from kivy.app import App");
	imports.push("from kivy.uix.floatlayout import FloatLayout");

	// Conditional widget imports
	if (needsButton) {
		imports.push("from kivy.uix.button import Button");
	}
	if (needsLabel) {
		imports.push("from kivy.uix.label import Label");
	}
	if (needsTextInput) {
		imports.push("from kivy.uix.textinput import TextInput");
	}
	if (needsCheckBox) {
		imports.push("from kivy.uix.checkbox import CheckBox");
	}
	if (needsSwitch) {
		imports.push("from kivy.uix.switch import Switch");
	}
	if (needsToggleButton) {
		imports.push("from kivy.uix.togglebutton import ToggleButton");
	}
	if (needsSlider) {
		imports.push("from kivy.uix.slider import Slider");
	}
	if (needsProgressBar) {
		imports.push("from kivy.uix.progressbar import ProgressBar");
	}
	if (needsSpinner) {
		imports.push("from kivy.uix.spinner import Spinner");
	}
	if (needsImage) {
		imports.push("from kivy.uix.image import Image");
	}
	if (needsBoxLayout) {
		imports.push("from kivy.uix.boxlayout import BoxLayout");
	}
	if (needsGridLayout) {
		imports.push("from kivy.uix.gridlayout import GridLayout");
	}
	if (needsScrollView) {
		imports.push("from kivy.uix.scrollview import ScrollView");
	}
	if (needsTabbedPanel) {
		imports.push("from kivy.uix.tabbedpanel import TabbedPanel, TabbedPanelItem");
	}
	if (needsTreeView) {
		imports.push("from kivy.uix.treeview import TreeView, TreeViewLabel");
	}
	if (needsColorPicker) {
		imports.push("from kivy.uix.colorpicker import ColorPicker");
	}
	if (needsFileChooser) {
		imports.push("from kivy.uix.filechooser import FileChooserListView");
	}
	if (needsActionBar) {
		imports.push("from kivy.uix.actionbar import ActionBar, ActionView, ActionPrevious, ActionButton, ActionOverflow");
	}
	if (needsPopup) {
		imports.push("from kivy.uix.popup import Popup");
	}
	if (needsSplitter) {
		imports.push("from kivy.uix.splitter import Splitter");
	}
	if (needsWidget) {
		imports.push("from kivy.uix.widget import Widget");
	}
	if (needsClock) {
		imports.push("from kivy.clock import Clock");
	}
	if (needsGraphics) {
		imports.push("from kivy.graphics import Color, Ellipse, Rectangle, Line");
	}
	if (needsVideoPlayer) {
		imports.push("from kivy.uix.videoplayer import VideoPlayer");
	}
	if (needsRecycleView) {
		imports.push("from kivy.uix.recycleview import RecycleView");
		imports.push("from kivy.uix.boxlayout import BoxLayout");
		imports.push("from kivy.metrics import dp");
	}
	return imports;
}

// ============================================================================
// Widget Parameter Generation
// ============================================================================

/**
 * Generate constructor keyword arguments for each widget type.
 * Returns an array of "key=value" strings for the Kivy widget constructor.
 */
function generateWidgetParams(
	widget: Widget,
	windowHeight: number
): string[] {
	const params: string[] = [];
	const widgetName = widget.name || widget.id;

	// Kivy Y-axis is bottom-up. Convert from top-down canvas coordinates.
	const kivyY = Math.round(windowHeight - widget.position.y - widget.size.height);

	// Switch requires minimum 83×32 px (documented image asset minimum).
	const wWidth = Math.round(widget.type === "switch" ? Math.max(widget.size.width, 83) : widget.size.width);
	const wHeight = Math.round(widget.type === "switch" ? Math.max(widget.size.height, 32) : widget.size.height);

	// Common positioning parameters for FloatLayout absolute placement
	params.push("size_hint=(None, None)");
	params.push(`size=(${wWidth}, ${wHeight})`);
	params.push(`pos=(${Math.round(widget.position.x)}, ${kivyY})`);

	// Define special cases for property formatter exclusion
	const specialCases: SpecialCasesMap = {
		button: ["text", "command", "icon"],
		label: ["text", "textAlignment", "align", "anchor"],
		entry: ["text", "placeholder", "show"],
		textarea: ["text", "placeholder", "wrap"],
		checkbox: ["text", "checked", "variable", "onValue", "offValue"],
		radio: ["text", "checked", "variable", "value", "onValue", "offValue"],
		switch: ["text", "checked", "variable"],
		toggle: ["text", "checked", "variable"],
		slider: ["orient", "orientation", "from", "to"],
		spinbox: ["increment", "from", "to"],
		progressbar: ["mode", "maximum"],
		combobox: ["values", "state"],
		listbox: ["values", "items", "selectMode", "selectmode"],
		image: ["image", "src", "imageSrc"],
		treeview: ["columns", "data", "headings", "heading"],
		notebook: ["tabs"],
		canvas: ["canvasBgColor"],
		panedwindow: ["orient", "sashWidth", "orientation"],
		datepicker: ["dateFormat"],
		timepicker: ["dateFormat"],
		colorpicker: ["defaultColor"],
		filepicker: ["filetype", "filetypes"],
		hyperlink: ["url", "text"],
		timer: ["interval", "running"],
		led: ["ledColor", "on"],
		chart: ["chartType", "chartTitle"],
		messagebox: ["messageType", "messageTitle", "messageText"],
		statusbar: ["sections"],
		toolbar: ["toolbarItems"],
		menubar: ["menus"],
		separator: ["orientation"],
		labelframe: ["labelText"],
		frame: [],
		scrollframe: [],
		table: ["columns"],
		webview: ["url"],
		calendar: [],
		activityindicator: [],
	};

	switch (widget.type) {
		case "button":
			if (widget.props.text) {
				params.push(`text="${escapePyString(widget.props.text)}"`);
			}
			if (widget.props.bold === true || widget.props.italic === true) {
				// Kivy Button doesn't have bold/italic constructor kwargs.
				// Use markup instead: wrap text in [b] / [i] tags.
				params.push("markup=True");
			}
			break;

		case "label":
			if (widget.props.text) {
				params.push(`text="${escapePyString(widget.props.text)}"`);
			}
			if (widget.props.textAlignment || widget.props.anchor) {
				const align = String(widget.props.textAlignment || widget.props.anchor || "center");
				const halignMap: Record<string, string> = {
					left: "left", w: "left", nw: "left", sw: "left",
					center: "center", n: "center", s: "center",
					right: "right", e: "right", ne: "right", se: "right",
				};
				params.push(`halign="${halignMap[align] || "left"}"`);
			}
			if (widget.props.bold === true || widget.props.italic === true) {
				// Kivy Label doesn't have bold/italic constructor kwargs.
				// Use markup instead: wrap text in [b] / [i] tags.
				params.push("markup=True");
			} else if (widget.props.markup !== undefined && widget.props.markup !== false) {
				params.push(`markup=${widget.props.markup ? "True" : "False"}`);
			}
			if (widget.props.text_size && typeof widget.props.text_size === 'string' && widget.props.text_size !== '') {
				params.push(`text_size=(${widget.props.text_size}, None)`);
			} else if (typeof widget.props.text_size === 'number' && widget.props.text_size > 0) {
				params.push(`text_size=(${widget.props.text_size}, None)`);
			}
			break;

		case "entry":
			params.push(`multiline=${widget.props.multiline ? "True" : "False"}`);
			if (widget.props.placeholder) {
				params.push(`hint_text="${escapePyString(widget.props.placeholder)}"`);
			}
			if (widget.props.text) {
				params.push(`text="${escapePyString(widget.props.text)}"`);
			}
			if (widget.props.show) {
				params.push(`password=True`);
			}
			if (widget.props.readonly === true) {
				params.push("readonly=True");
			}
			if (widget.props.font_name && typeof widget.props.font_name === 'string' && widget.props.font_name !== '') {
				params.push(`font_name="${escapePyString(widget.props.font_name)}"`);
			}
			if (widget.props.cursor_color && typeof widget.props.cursor_color === 'string' && widget.props.cursor_color !== '') {
				// No trailing comment: params are joined with ",\n", which would land
				// the separating comma inside the comment and break the next arg.
				params.push(`cursor_color=${hexToKivyRGBA(widget.props.cursor_color as string)}`);
			}
			break;

		case "textarea":
			params.push("multiline=True");
			if (widget.props.placeholder) {
				params.push(`hint_text="${escapePyString(widget.props.placeholder)}"`);
			}
			if (widget.props.text) {
				params.push(`text="${escapePyString(widget.props.text)}"`);
			}
			break;

		case "checkbox":
			{
				const cbActive = widget.props.value ?? widget.props.checked;
				if (cbActive !== undefined) {
					params.push(`active=${cbActive ? "True" : "False"}`);
				}
			}
			break;

		case "radio":
			if (widget.props.variable) {
				params.push(`group="${escapePyString(widget.props.variable)}"`);
			} else {
				params.push(`group="radio_group"`);
			}
			if (widget.props.checked !== undefined) {
				params.push(`active=${widget.props.checked ? "True" : "False"}`);
			}
			break;

		case "switch":
			{
				const swActive = widget.props.value ?? widget.props.checked;
				if (swActive !== undefined) {
					params.push(`active=${swActive ? "True" : "False"}`);
				}
			}
			break;

		case "toggle":
			if (widget.props.text) {
				params.push(`text="${escapePyString(widget.props.text)}"`);
			}
			if ((widget.props.value ?? widget.props.checked) !== undefined) {
				const tgDown = widget.props.value ?? widget.props.checked;
				params.push(`state="${tgDown ? "down" : "normal"}"`);
			}
			break;

		case "slider": {
			const minVal = widget.props.min ?? (widget.props as any)["from"] ?? 0;
			const maxVal = widget.props.max ?? widget.props.to ?? 100;
			params.push(`min=${minVal}`);
			params.push(`max=${maxVal}`);
			if (widget.props.value !== undefined) {
				params.push(`value=${widget.props.value}`);
			} else {
				params.push(`value=${minVal}`);
			}
			const rawOrient = String(widget.props.orient || widget.props.orientation || "horizontal").toLowerCase();
			const orientMap: Record<string, string> = {
				h: "horizontal", horiz: "horizontal", horizontal: "horizontal",
				v: "vertical", vert: "vertical", vertical: "vertical",
			};
			params.push(`orientation="${orientMap[rawOrient] || "horizontal"}"`);
			break;
		}

		case "spinbox": {
			// Kivy has no native Spinbox; use TextInput with input_filter
			params.push("multiline=False");
			params.push("input_filter='int'");
			if (widget.props.text || widget.props.value !== undefined) {
				const val = widget.props.text || String(widget.props.value || "0");
				params.push(`text="${escapePyString(val)}"`);
			}
			if (widget.props.placeholder) {
				params.push(`hint_text="${escapePyString(widget.props.placeholder)}"`);
			}
			break;
		}

		case "progressbar": {
			const maxProg = widget.props.maximum ?? 100;
			params.push(`max=${maxProg}`);
			if (widget.props.value !== undefined) {
				params.push(`value=${widget.props.value}`);
			} else {
				params.push("value=0");
			}
			break;
		}

		case "combobox": {
			if (widget.props.text) {
				params.push(`text="${escapePyString(widget.props.text)}"`);
			} else {
				params.push(`text="Select"`);
			}
			// values may be a JavaScript array (from defaultProps) or a comma-string (from user edit)
			const cbRaw = widget.props.values;
			const cbRawStr = String(cbRaw || "Option 1,Option 2,Option 3");
			const cbItems: string[] = Array.isArray(cbRaw)
				? (cbRaw as string[])
				: cbRawStr.split(",").map((s: string) => s.trim()).filter(Boolean);
			const cbValuesStr = cbItems.map((v: string) => `"${escapePyString(v)}"`).join(", ");
			params.push(`values=[${cbValuesStr}]`);
			break;
		}

		case "listbox": {
			// Using Spinner as workaround for listbox
			if (widget.props.text) {
				params.push(`text="${escapePyString(widget.props.text)}"`);
			} else {
				params.push(`text="Select"`);
			}
			// Definition stores items in "headings" as comma-string; also support items/values
			const lbRaw = widget.props.headings || widget.props.items || widget.props.values;
			const lbRawStr = String(lbRaw || "Item 1,Item 2,Item 3");
			const lbItems: string[] = Array.isArray(lbRaw)
				? (lbRaw as string[])
				: lbRawStr.split(",").map((s: string) => s.trim()).filter(Boolean);
			const lbValuesStr = lbItems.map((v: string) => `"${escapePyString(v)}"`).join(", ");
			params.push(`values=[${lbValuesStr}]`);
			break;
		}

		case "image":
			if (widget.props.imageSrc || widget.props.image || widget.props.src) {
				const imgPath = widget.props.imageSrc || widget.props.image || widget.props.src;
				params.push(`source="${escapePyString(String(imgPath))}"`);
			}
			// fit_mode='contain' preserves aspect ratio within the widget bounds (Kivy 2.2+)
			params.push("fit_mode='contain'");
			break;

		case "datepicker":
		case "timepicker":
			// Kivy has no native date/time picker; use TextInput placeholder
			params.push("multiline=False");
			params.push("readonly=True");
			if (widget.type === "datepicker") {
				params.push(`hint_text="YYYY-MM-DD"`);
				params.push(`text="${escapePyString(widget.props.text || "")}"`);
			} else {
				params.push(`hint_text="HH:MM:SS"`);
				params.push(`text="${escapePyString(widget.props.text || "")}"`);
			}
			break;
	}

	// Font properties (applicable to most text widgets)
	const textWidgets = ["button", "label", "entry", "textarea", "toggle", "spinbox", "combobox", "listbox", "hyperlink", "statusbar", "datepicker", "timepicker"];
	if (textWidgets.includes(widget.type)) {
		if (widget.props.fontSize) {
			params.push(`font_size=${widget.props.fontSize}`);
		}
		// TextInput (entry/textarea/spinbox/datepicker/timepicker) has no bold property
		if (widget.props.fontWeight === "bold" && !["entry", "textarea", "spinbox", "datepicker", "timepicker"].includes(widget.type)) {
			params.push("bold=True");
		}
	}

	// Background color — widgets that support background_color as a constructor kwarg
	// Label does NOT have background_color (requires canvas.before); all others listed here do
	const bgColorWidgets = ["button", "toggle", "entry", "textarea"];
	if (bgColorWidgets.includes(widget.type) && (widget.props.bgColor || widget.props.backgroundColor)) {
		const color = (widget.props.bgColor || widget.props.backgroundColor) as string;
		params.push(`background_color=${hexToKivyRGBA(color)}`);
		// Only Button/ToggleButton have background_normal/background_down texture props.
		// TextInput (entry/textarea) does NOT support background_down.
		if (["button", "toggle"].includes(widget.type)) {
			params.push(`background_normal=''`);
			params.push(`background_down=''`);
		}
	}

	// Foreground/text color
	// TextInput (entry/textarea) uses foreground_color; Label/Button family uses color
	const fgColorWidgets = ["button", "label", "entry", "textarea", "toggle", "combobox", "listbox", "hyperlink", "statusbar"];
	if (fgColorWidgets.includes(widget.type) && (widget.props.fgColor || widget.props.foregroundColor || widget.props.textColor)) {
		const color = (widget.props.fgColor || widget.props.foregroundColor || widget.props.textColor) as string;
		const colorProp = ["entry", "textarea"].includes(widget.type) ? "foreground_color" : "color";
		params.push(`${colorProp}=${hexToKivyRGBA(color)}`);
	}

	// Disabled state
	if (widget.props.disabled === true || widget.props.enabled === false) {
		params.push("disabled=True");
	}

	return params;
}

// ============================================================================
// Specialized Widget Code Generation
// ============================================================================

/**
 * Generate code for complex/specialized widgets that do not map 1:1
 * to a single Kivy widget constructor call.
 */
function generateSpecializedWidget(
	widget: Widget,
	indent: string,
	windowHeight: number
): string[] {
	const widgetName = widget.name || widget.id;
	const lines: string[] = [];
	const kivyY = Math.round(windowHeight - widget.position.y - widget.size.height);

	switch (widget.type) {
		case "messagebox": {
			// Kivy Popup with Label content
			const title = String(widget.props.title || widget.props.messageTitle || "Message");
			const message = String(widget.props.message || widget.props.messageText || "Your message here");
			lines.push(`${indent}# Message Dialog (Popup): ${widgetName}`);
			lines.push(`${indent}self.${widgetName}_content = Label(text="${escapePyString(message)}")`);
			lines.push(`${indent}self.${widgetName} = Popup(`);
			lines.push(`${indent}    title="${escapePyString(title)}",`);
			lines.push(`${indent}    content=self.${widgetName}_content,`);
			lines.push(`${indent}    size_hint=(0.6, 0.4),`);
			lines.push(`${indent}    auto_dismiss=True,`);
			lines.push(`${indent})`);
			lines.push(`${indent}# To show the popup: self.${widgetName}.open()`);
			lines.push(`${indent}# Trigger button for the popup`);
			const btnText = String(widget.props.text || widget.props.buttonText || "Show Message");
			lines.push(`${indent}self.${widgetName}_button = Button(`);
			lines.push(`${indent}    text="${escapePyString(btnText)}",`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent})`);
			lines.push(`${indent}self.${widgetName}_button.bind(on_press=self.${widgetName}_handler)`);
			break;
		}

		case "filepicker": {
			// FileChooserListView wrapped in a BoxLayout so the internal RecycleView
			// receives proper layout passes. Setting size_hint=(None,None) directly on
			// FileChooserListView inside FloatLayout causes RecycleView items to render
			// only at y=0. The BoxLayout holds the absolute position; the
			// FileChooserListView fills it with the default size_hint=(1,1).
			const multiselect = widget.props.multiselect === true || widget.props.multiselect === "true";
			const fileTypesRaw = (widget.props.fileTypes || widget.props.filetypes || widget.props.filetype || "") as string;
			const fileFilters = fileTypesRaw
				? fileTypesRaw.split(",").map((f: string) => `"${escapePyString(f.trim())}"`).join(", ")
				: null;
			lines.push(`${indent}# File Picker (FileChooserListView): ${widgetName}`);
			lines.push(`${indent}# BoxLayout wrapper ensures RecycleView gets correct size for item layout`);
			lines.push(`${indent}self.${widgetName}_container = BoxLayout(`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent})`);
			lines.push(`${indent}self.${widgetName} = FileChooserListView(`);
			lines.push(`${indent}    path=os.path.expanduser('~'),`);
			if (multiselect) {
				lines.push(`${indent}    multiselect=True,`);
			}
			if (fileFilters) {
				lines.push(`${indent}    filters=[${fileFilters}],`);
			}
			lines.push(`${indent})`);
			lines.push(`${indent}self.${widgetName}.bind(selection=self.${widgetName}_handler)`);
			lines.push(`${indent}self.${widgetName}_container.add_widget(self.${widgetName})`);
			break;
		}

		case "colorpicker": {
			// Kivy ColorPicker cannot be reliably embedded with absolute sizing.
			// Idiomatic pattern: a colored Button opens a Popup containing the ColorPicker.
			const initialColor = widget.props.initialColor || widget.props.defaultColor || "#ffffff";
			const colorRGBA = hexToKivyRGBA(initialColor as string);
			lines.push(`${indent}# Color Picker: ${widgetName} (button opens a color picker popup)`);
			lines.push(`${indent}self.${widgetName}_color = list(${colorRGBA})`);
			lines.push(`${indent}self.${widgetName} = Button(`);
			lines.push(`${indent}    text="",`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent}    background_color=self.${widgetName}_color,`);
			lines.push(`${indent}    background_normal='',`);
			lines.push(`${indent}    background_down='',`);
			lines.push(`${indent})`);
			lines.push(`${indent}self.${widgetName}.bind(on_press=lambda _: self.${widgetName}_popup.open())`);
			lines.push(`${indent}# ColorPicker inside a Popup`);
			lines.push(`${indent}self.${widgetName}_picker = ColorPicker(color=self.${widgetName}_color)`);
			lines.push(`${indent}self.${widgetName}_picker.bind(color=self.${widgetName}_handler)`);
			lines.push(`${indent}self.${widgetName}_popup = Popup(`);
			lines.push(`${indent}    title="Choose Color",`);
			lines.push(`${indent}    content=self.${widgetName}_picker,`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(400, 400),`);
			lines.push(`${indent})`);
			break;
		}

		case "hyperlink": {
			// Button styled as a hyperlink
			const linkText = widget.props.text || "Click here";
			const linkUrl = widget.props.url || "https://example.com";
			lines.push(`${indent}# Hyperlink (Button styled as link): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = Button(`);
			lines.push(`${indent}    text="[ref=${widgetName}][color=3391ff]${escapePyString(linkText)}[/color][/ref]",`);
			lines.push(`${indent}    markup=True,`);
			lines.push(`${indent}    background_color=(0, 0, 0, 0),`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent})`);
			lines.push(`${indent}self.${widgetName}.bind(on_press=self.${widgetName}_handler)`);
			lines.push(`${indent}self.${widgetName}_url = "${escapePyString(linkUrl)}"`);
			break;
		}

		case "led": {
			// Widget with canvas Ellipse for LED indicator
			// Definition uses onColor/offColor/state props
			const ledOnColor = (widget.props.onColor || widget.props.ledColor || "#00FF00") as string;
			const ledOffColor = (widget.props.offColor || "#808080") as string;
			const ledOn = String(widget.props.state) === "true" || (widget.props as any).on === true || (widget.props as any).state === true;
			const onRGBA = hexToKivyRGBA(ledOnColor);
			const offRGBA = hexToKivyRGBA(ledOffColor);
			lines.push(`${indent}# LED Indicator (Canvas Ellipse): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = Widget(`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent})`);
			lines.push(`${indent}self.${widgetName}_on = ${ledOn ? "True" : "False"}`);
			lines.push(`${indent}self.${widgetName}_on_color = ${onRGBA}`);
			lines.push(`${indent}self.${widgetName}_off_color = ${offRGBA}`);
			lines.push(`${indent}with self.${widgetName}.canvas:`);
			if (ledOn) {
				lines.push(`${indent}    Color(*${onRGBA})`);
			} else {
				lines.push(`${indent}    Color(*${offRGBA})`);
			}
			lines.push(`${indent}    Ellipse(pos=self.${widgetName}.pos, size=self.${widgetName}.size)`);
			break;
		}

		case "chart": {
			// Canvas-based chart placeholder
			const chartType = widget.props.chartType || "line";
			const chartTitle = widget.props.chartTitle || widget.props.title || "Chart";
			lines.push(`${indent}# Chart Placeholder (Canvas): ${widgetName}`);
			lines.push(`${indent}# Chart type: ${chartType}, title: "${chartTitle}"`);
			lines.push(`${indent}# Note: For real charts, use kivy-garden matplotlib or similar`);
			lines.push(`${indent}self.${widgetName} = Widget(`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent})`);
			lines.push(`${indent}with self.${widgetName}.canvas:`);
			lines.push(`${indent}    Color(0.9, 0.9, 0.9, 1)`);
			lines.push(`${indent}    Rectangle(pos=self.${widgetName}.pos, size=self.${widgetName}.size)`);
			lines.push(`${indent}    Color(0.2, 0.2, 0.2, 1)`);
			lines.push(`${indent}    Line(rectangle=(self.${widgetName}.x, self.${widgetName}.y, self.${widgetName}.width, self.${widgetName}.height))`);
			break;
		}

		case "timer": {
			// Clock.schedule_interval based timer
			const interval = widget.props.interval || 1000;
			const running = widget.props.enabled !== false && widget.props.running !== false;
			lines.push(`${indent}# Timer: ${widgetName}`);
			lines.push(`${indent}self.${widgetName}_interval = ${interval / 1000}  # seconds`);
			lines.push(`${indent}self.${widgetName}_running = ${running ? "True" : "False"}`);
			lines.push(`${indent}self.${widgetName}_event = None`);
			if (running) {
				lines.push(`${indent}self.${widgetName}_event = Clock.schedule_interval(self.${widgetName}_tick, self.${widgetName}_interval)`);
			}
			break;
		}

		case "toolbar": {
			// ActionBar with ActionButton children
			const toolbarItemsStr = String(widget.props.items || widget.props.toolbarItems || "New,Open,Save");
			const toolbarItems = toolbarItemsStr.split(",").map((s: string) => s.trim()).filter((s: string) => s && s !== "|");
			lines.push(`${indent}# Toolbar (ActionBar): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = ActionBar(`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent})`);
			lines.push(`${indent}self.${widgetName}_view = ActionView()`);
			lines.push(`${indent}self.${widgetName}_view.add_widget(ActionPrevious(title="Toolbar", with_previous=False))`);
			toolbarItems.forEach((item: string) => {
				const safeItem = item.toLowerCase().replace(/[^a-z0-9]/g, "_");
				lines.push(`${indent}self.${widgetName}_btn_${safeItem} = ActionButton(text="${escapePyString(item)}")`);
				lines.push(`${indent}self.${widgetName}_btn_${safeItem}.bind(on_press=self.on_${widgetName}_${safeItem})`);
				lines.push(`${indent}self.${widgetName}_view.add_widget(self.${widgetName}_btn_${safeItem})`);
			});
			lines.push(`${indent}self.${widgetName}.add_widget(self.${widgetName}_view)`);
			break;
		}

		case "menubar": {
			// ActionBar used as menubar with action buttons
			const menuStr = (widget.props.menus as string) || "File,Edit,Help";
			const menus = menuStr.split(",").map((s: string) => s.trim()).filter(Boolean);
			lines.push(`${indent}# Menubar (ActionBar): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = ActionBar(`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent})`);
			lines.push(`${indent}self.${widgetName}_view = ActionView()`);
			lines.push(`${indent}self.${widgetName}_view.add_widget(ActionPrevious(title="Menu", with_previous=False))`);
			// Add overflow for items that don't fit
			lines.push(`${indent}self.${widgetName}_overflow = ActionOverflow()`);
			menus.forEach((menu: string) => {
				const safeMenu = menu.toLowerCase().replace(/[^a-z0-9]/g, "_");
				lines.push(`${indent}self.${widgetName}_btn_${safeMenu} = ActionButton(text="${escapePyString(menu)}")`);
				lines.push(`${indent}self.${widgetName}_btn_${safeMenu}.bind(on_press=self.on_${widgetName}_${safeMenu})`);
				lines.push(`${indent}self.${widgetName}_view.add_widget(self.${widgetName}_btn_${safeMenu})`);
			});
			lines.push(`${indent}self.${widgetName}_view.add_widget(self.${widgetName}_overflow)`);
			lines.push(`${indent}self.${widgetName}.add_widget(self.${widgetName}_view)`);
			break;
		}

		case "statusbar": {
			// Label at bottom styled as status bar
			const sections = (widget.props.sections as string) || "Ready";
			const firstSection = sections.split(",")[0].trim();
			lines.push(`${indent}# Status Bar (Label): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = Label(`);
			lines.push(`${indent}    text="${escapePyString(firstSection)}",`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent}    halign="left",`);
			lines.push(`${indent}    valign="middle",`);
			lines.push(`${indent})`);
			lines.push(`${indent}self.${widgetName}.bind(size=self.${widgetName}.setter('text_size'))`);
			break;
		}

		case "table": {
			// GridLayout with Label headers and data cells
			const columnsStr = (widget.props.headings as string) || (widget.props.columns as string) || "Name,Value";
			const columns = columnsStr.split(",").map((s: string) => s.trim()).filter(Boolean);
			lines.push(`${indent}# Table (GridLayout): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = GridLayout(`);
			lines.push(`${indent}    cols=${columns.length},`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent}    spacing=1,`);
			lines.push(`${indent})`);
			// Add header labels
			columns.forEach((col: string) => {
				lines.push(`${indent}self.${widgetName}.add_widget(Label(text="[b]${escapePyString(col)}[/b]", markup=True, size_hint_y=None, height=30))`);
			});
			// Add placeholder data row
			columns.forEach((_col: string) => {
				lines.push(`${indent}self.${widgetName}.add_widget(Label(text="---", size_hint_y=None, height=30))`);
			});
			break;
		}

		case "separator": {
			// Widget with canvas.Line
			const orient = widget.props.direction || widget.props.orientation || "horizontal";
			lines.push(`${indent}# Separator (Canvas Line): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = Widget(`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent})`);
			lines.push(`${indent}with self.${widgetName}.canvas:`);
			lines.push(`${indent}    Color(0.5, 0.5, 0.5, 1)`);
			if (orient === "horizontal") {
				lines.push(`${indent}    Line(points=[self.${widgetName}.x, self.${widgetName}.center_y, self.${widgetName}.right, self.${widgetName}.center_y], width=1)`);
			} else {
				lines.push(`${indent}    Line(points=[self.${widgetName}.center_x, self.${widgetName}.y, self.${widgetName}.center_x, self.${widgetName}.top], width=1)`);
			}
			break;
		}

		case "webview": {
			// WebView is not natively supported in Kivy
			const url = widget.props.url || "https://www.example.com";
			lines.push(`${indent}# WebView: ${widgetName} (NOT natively supported in Kivy)`);
			lines.push(`${indent}# Consider using kivy-webview package or platform-specific solution`);
			lines.push(`${indent}self.${widgetName} = Label(`);
			lines.push(`${indent}    text="[WebView placeholder]\\n${escapePyString(url)}",`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent}    halign="center",`);
			lines.push(`${indent}    valign="middle",`);
			lines.push(`${indent})`);
			lines.push(`${indent}self.${widgetName}.bind(size=self.${widgetName}.setter('text_size'))`);
			break;
		}

		case "activityindicator": {
			// ProgressBar in indeterminate-style mode
			lines.push(`${indent}# Activity Indicator (ProgressBar): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = ProgressBar(`);
			lines.push(`${indent}    max=100,`);
			lines.push(`${indent}    value=0,`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent})`);
			if (widget.props.running !== false) {
				lines.push(`${indent}# Animate the progress bar to simulate activity indicator`);
				lines.push(`${indent}self.${widgetName}_anim_value = 0`);
				lines.push(`${indent}Clock.schedule_interval(self.${widgetName}_animate, 0.05)`);
			}
			break;
		}

		case "scrollframe": {
			// ScrollView containing a BoxLayout
			// horizontal/vertical props control which axes scroll (do_scroll_x / do_scroll_y)
			const doScrollX = widget.props.horizontal !== false;
			const doScrollY = widget.props.vertical !== false;
			// Content BoxLayout orientation: vertical stacking = vertical scroll; horizontal = horizontal scroll
			const contentOrient = doScrollX && !doScrollY ? "horizontal" : "vertical";
			lines.push(`${indent}# ScrollView with BoxLayout: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = ScrollView(`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent}    do_scroll_x=${doScrollX ? "True" : "False"},`);
			lines.push(`${indent}    do_scroll_y=${doScrollY ? "True" : "False"},`);
			lines.push(`${indent})`);
			if (contentOrient === "horizontal") {
				lines.push(`${indent}self.${widgetName}_content = BoxLayout(`);
				lines.push(`${indent}    orientation="horizontal",`);
				lines.push(`${indent}    size_hint_x=None,`);
				lines.push(`${indent})`);
				lines.push(`${indent}self.${widgetName}_content.bind(minimum_width=self.${widgetName}_content.setter('width'))`);
			} else {
				lines.push(`${indent}self.${widgetName}_content = BoxLayout(`);
				lines.push(`${indent}    orientation="vertical",`);
				lines.push(`${indent}    size_hint_y=None,`);
				lines.push(`${indent})`);
				lines.push(`${indent}self.${widgetName}_content.bind(minimum_height=self.${widgetName}_content.setter('height'))`);
			}
			lines.push(`${indent}self.${widgetName}.add_widget(self.${widgetName}_content)`);
			break;
		}

		case "notebook": {
			// TabbedPanel with TabbedPanelItem children
			const tabsStr = (widget.props.tabs as string) || "Tab 1,Tab 2";
			const tabs = tabsStr.split(",").map((s: string) => s.trim()).filter(Boolean);
			lines.push(`${indent}# Tabbed Panel: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = TabbedPanel(`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent}    do_default_tab=False,`);
			lines.push(`${indent})`);
			tabs.forEach((tab: string) => {
				const safeTab = tab.toLowerCase().replace(/[^a-z0-9]/g, "_");
				lines.push(`${indent}self.${widgetName}_tab_${safeTab} = TabbedPanelItem(text="${escapePyString(tab)}")`);
				lines.push(`${indent}self.${widgetName}_tab_${safeTab}.content = Label(text="${escapePyString(tab)} content")`);
				lines.push(`${indent}self.${widgetName}.add_widget(self.${widgetName}_tab_${safeTab})`);
			});
			break;
		}

		case "treeview": {
			// TreeView with TreeViewLabel children
			// Definition stores root node options as JSON string in root_options
			let tvRootText = "Root";
			const rootOptsRaw = widget.props.root_options as string;
			if (rootOptsRaw) {
				try {
					const parsed = JSON.parse(rootOptsRaw);
					if (parsed && parsed.text) tvRootText = parsed.text;
				} catch (_) {
					tvRootText = rootOptsRaw;
				}
			}
			lines.push(`${indent}# TreeView: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = TreeView(`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent}    hide_root=False,`);
			lines.push(`${indent}    root_options=dict(text="${escapePyString(tvRootText)}"),`);
			lines.push(`${indent})`);
			lines.push(`${indent}# Add tree nodes`);
			lines.push(`${indent}self.${widgetName}_node1 = self.${widgetName}.add_node(TreeViewLabel(text="Item 1"))`);
			lines.push(`${indent}self.${widgetName}.add_node(TreeViewLabel(text="Child 1"), self.${widgetName}_node1)`);
			lines.push(`${indent}self.${widgetName}.add_node(TreeViewLabel(text="Child 2"), self.${widgetName}_node1)`);
			lines.push(`${indent}self.${widgetName}.add_node(TreeViewLabel(text="Item 2"))`);
			lines.push(`${indent}self.${widgetName}.bind(selected_node=self.${widgetName}_handler)`);
			break;
		}

		case "canvas": {
			// Raw Widget with canvas for custom drawing
			const bgColor = widget.props.canvasBgColor || widget.props.bgColor || "#FFFFFF";
			lines.push(`${indent}# Canvas (Widget): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = Widget(`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent})`);
			lines.push(`${indent}with self.${widgetName}.canvas:`);
			lines.push(`${indent}    Color(*${hexToKivyRGBA(bgColor as string)})`);
			lines.push(`${indent}    Rectangle(pos=self.${widgetName}.pos, size=self.${widgetName}.size)`);
			lines.push(`${indent}self.${widgetName}.bind(on_touch_down=self.${widgetName}_handler)`);
			break;
		}

		case "labelframe": {
			// BoxLayout with a Label header
			const labelText = widget.props.labelText || widget.props.text || "Group";
			lines.push(`${indent}# Label Frame (BoxLayout with header): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = BoxLayout(`);
			lines.push(`${indent}    orientation="vertical",`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent})`);
			lines.push(`${indent}self.${widgetName}_header = Label(`);
			lines.push(`${indent}    text="${escapePyString(labelText)}",`);
			lines.push(`${indent}    size_hint_y=None,`);
			lines.push(`${indent}    height=30,`);
			lines.push(`${indent}    halign="left",`);
			lines.push(`${indent}    valign="middle",`);
			lines.push(`${indent})`);
			lines.push(`${indent}self.${widgetName}_header.bind(size=self.${widgetName}_header.setter('text_size'))`);
			lines.push(`${indent}self.${widgetName}.add_widget(self.${widgetName}_header)`);
			break;
		}

		case "panedwindow": {
			// Splitter — accepts exactly ONE child widget
			const rawOrientPaned = String(widget.props.orient || widget.props.orientation || "horizontal").toLowerCase();
			const isHoriz = rawOrientPaned === "h" || rawOrientPaned === "horiz" || rawOrientPaned === "horizontal";
			const sizableFrom = isHoriz ? "right" : "bottom";
			lines.push(`${indent}# Paned Window (Splitter): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = Splitter(`);
			lines.push(`${indent}    sizable_from="${sizableFrom}",`);
			lines.push(`${indent}    keep_within_parent=True,`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent})`);
			lines.push(`${indent}# Splitter requires exactly one child`);
			lines.push(`${indent}self.${widgetName}_content = BoxLayout(orientation="${isHoriz ? "vertical" : "horizontal"}")`);
			lines.push(`${indent}self.${widgetName}.add_widget(self.${widgetName}_content)`);
			break;
		}

		case "calendar": {
			// GridLayout placeholder calendar
			lines.push(`${indent}# Calendar (GridLayout placeholder): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = GridLayout(`);
			lines.push(`${indent}    cols=7,`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent})`);
			lines.push(`${indent}# Add day headers`);
			const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
			days.forEach((day: string) => {
				lines.push(`${indent}self.${widgetName}.add_widget(Label(text="${escapePyString(day)}", size_hint_y=None, height=30))`);
			});
			lines.push(`${indent}# Add placeholder day buttons`);
			lines.push(`${indent}for day in range(1, 32):`);
			lines.push(`${indent}    btn = Button(text=str(day), size_hint_y=None, height=30)`);
			lines.push(`${indent}    btn.bind(on_press=self.${widgetName}_handler)`);
			lines.push(`${indent}    self.${widgetName}.add_widget(btn)`);
			break;
		}

		case "doublespinbox": {
			const dsbVal = String(widget.props.value || "0.0");
			const dsbHint = String(widget.props.hint_text || "Float value...");
			lines.push(`${indent}self.${widgetName} = TextInput(`);
			lines.push(`${indent}    text="${escapePyString(dsbVal)}",`);
			lines.push(`${indent}    hint_text="${escapePyString(dsbHint)}",`);
			lines.push(`${indent}    multiline=False,`);
			lines.push(`${indent}    input_filter="float",`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent})`);
			break;
		}

		case "passwordinput": {
			const passHint = String(widget.props.hint_text || "Enter password...");
			lines.push(`${indent}self.${widgetName} = TextInput(`);
			lines.push(`${indent}    password=True,`);
			lines.push(`${indent}    hint_text="${escapePyString(passHint)}",`);
			lines.push(`${indent}    multiline=False,`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent})`);
			break;
		}

		case "video": {
			const videoSrc = String(widget.props.source || "");
			const videoState = String(widget.props.state || "stop");
			const videoVol = Number(widget.props.volume ?? 1.0);
			lines.push(`${indent}self.${widgetName} = VideoPlayer(`);
			if (videoSrc) lines.push(`${indent}    source="${escapePyString(videoSrc)}",`);
			lines.push(`${indent}    state="${videoState}",`);
			lines.push(`${indent}    volume=${videoVol},`);
			lines.push(`${indent}    allow_fullscreen=False,`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent})`);
			break;
		}

		case "recycleview": {
			const itemCount = Number(widget.props.itemCount ?? 20);
			lines.push(`${indent}self.${widgetName} = RecycleView(`);
			lines.push(`${indent}    size_hint=(None, None),`);
			lines.push(`${indent}    size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}),`);
			lines.push(`${indent}    pos=(${Math.round(widget.position.x)}, ${kivyY}),`);
			lines.push(`${indent})`);
			lines.push(`${indent}self.${widgetName}.data = [{"text": f"Item {i}"} for i in range(${itemCount})]`);
			lines.push(`${indent}self.${widgetName}.viewclass = "Label"`);
			break;
		}

		default:
			return [`${indent}# WARNING: Widget type '${widget.type}' is not supported by Kivy`];
	}

	return lines;
}

// ============================================================================
// Event Lookup Helper
// ============================================================================

/**
 * Look up the correct Kivy event binding name for a handler.
 * Returns null if the event is not a standard bindable event.
 */
function getKivyCallbackForHandler(
	handlerName: string,
	widgetName: string
): string | null {
	const suffix = handlerName.replace(`on_${widgetName}_`, "");
	const key = `on_${suffix}`;
	const entry = kivyEventMap[key];
	if (!entry) return null;
	// Skip non-bindable callbacks
	if (
		entry.callback.startsWith("N/A") ||
		entry.callback.startsWith("Custom") ||
		entry.callback.startsWith("Clock") ||
		entry.callback.includes(" ")
	) {
		return null;
	}
	return entry.callback;
}

// ============================================================================
// Main Generator
// ============================================================================

/**
 * Generate complete Kivy Python application code from widgets and options.
 */
export function generateKivyCode(
	widgets: Widget[],
	options: GeneratorOptions
): string {
	widgets = normalizeWidgetNames(widgets);
	const lines: string[] = [];
	const windowWidth = options.windowSize.width;
	const windowHeight = options.windowSize.height;
	const isMainForm = options.isMainForm !== false;

	// ---- Header comment ----
	lines.push('"""');
	lines.push(`${options.windowTitle}`);
	lines.push("");
	lines.push("Kivy Application");
	lines.push("Install: pip install kivy");
	lines.push('"""');
	lines.push("# ruff: noqa: F401, E402");
	lines.push("");

	// ---- Imports ----
	// CRITICAL: Config.set() MUST come before "from kivy.app import App" because
	// importing App triggers window creation. Window.size is read-only (AliasProperty)
	// and cannot be assigned after creation.
	const importLines = generateKivyImports(widgets);
	if (isMainForm) {
		// Find "from kivy.app import App" and insert Config.set lines before it.
		// Config.set() MUST precede App import because importing App triggers window creation.
		const appIdx = importLines.indexOf("from kivy.app import App");
		const insertAt = appIdx >= 0 ? appIdx : 0;
		importLines.splice(insertAt, 0,
			"from kivy.config import Config",
			`Config.set('graphics', 'width', '${windowWidth}')`,
			`Config.set('graphics', 'height', '${windowHeight}')`,
			""
		);
	}
	lines.push(...importLines);
	if (!isMainForm) {
		lines.push("from kivy.uix.popup import Popup");
		lines.push("from kivy.clock import Clock");
	}
	lines.push("");
	lines.push("");

	// Add cross-form imports
	if (options.siblingForms && options.siblingForms.length > 0) {
		lines.push("# Other forms in this project");
		for (const form of options.siblingForms) {
			const moduleName = form.pyFileName.replace(/\.py$/, "");
			lines.push(`from ${moduleName} import ${form.className}`);
		}
		lines.push("");
	}

	// ---- Determine all specialized widget types ----
	const specializedWidgetTypes = [
		"messagebox", "filepicker", "colorpicker", "hyperlink", "led", "chart",
		"timer", "toolbar", "menubar", "statusbar", "table", "separator",
		"webview", "activityindicator", "scrollframe", "notebook", "treeview",
		"canvas", "labelframe", "panedwindow", "calendar", "video", "recycleview",
		"doublespinbox", "passwordinput",
	];

	if (isMainForm) {
		// ---- App subclass ----
		lines.push(`class ${options.className}(App):`);
		lines.push("");
		lines.push("    def build(self):");
		lines.push(`        self.title = "${escapePyString(options.windowTitle)}"`);
		lines.push(`        root = FloatLayout(size=(${windowWidth}, ${windowHeight}))`);
		lines.push("        # @NgPyForge:widget-begin");
		lines.push("");

		// ---- Generate widgets ----
		if (widgets.length > 0) {
			lines.push("        # Create widgets");
			lines.push("");

			for (const widget of widgets) {
				const widgetName = widget.name || widget.id;

				// Check if widget is supported in Kivy
				if (!isWidgetSupported("kivy", widget.type as any)) {
					lines.push(`        # Warning: ${widget.type} is not supported in Kivy`);
					const capability = getWidgetCapability("kivy", widget.type as any);
					if (capability?.alternativeWidget) {
						lines.push(`        # Alternative: ${capability.alternativeWidget}`);
					}
					lines.push("");
					continue;
				}

				// Handle specialized widgets
				if (specializedWidgetTypes.includes(widget.type)) {
					const specializedLines = generateSpecializedWidget(widget, "        ", windowHeight);
					if (specializedLines.length > 0) {
						lines.push(...specializedLines);

						// Add to root layout
						if (widget.type === "messagebox") {
							lines.push(`        root.add_widget(self.${widgetName}_button)`);
						} else if (widget.type === "filepicker") {
							lines.push(`        root.add_widget(self.${widgetName}_container)`);
						} else if (widget.type === "timer") {
							// Timer has no visual widget to add
						} else {
							lines.push(`        root.add_widget(self.${widgetName})`);
						}
						lines.push("");
						continue;
					}
				}

				// Standard widget generation
				const kivyClass = mapWidgetToKivyClass(widget.type);
				const params = generateWidgetParams(widget, windowHeight);
				const paramsStr = params.join(",\n            ");

				lines.push(`        self.${widgetName} = ${kivyClass}(`);
				lines.push(`            ${paramsStr},`);
				lines.push("        )");

				// Event binding via .bind()
				generateEventBindings(widget, lines, "        ");

				// Label: bind text_size so halign/valign take effect
				if (widget.type === "label") {
					lines.push(`        self.${widgetName}.bind(size=self.${widgetName}.setter('text_size'))`);
				}

				// Add widget to root
				lines.push(`        root.add_widget(self.${widgetName})`);
				lines.push("");
			}
		} else {
			lines.push("        # No widgets added yet");
			lines.push("        label = Label(text='Hello, Kivy!', size_hint=(None, None), size=(200, 50), pos=(100, 100))");
			lines.push("        root.add_widget(label)");
			lines.push("");
		}

		lines.push("        # @NgPyForge:widget-end");
		lines.push("        return root");
		lines.push("");

		// MARKER: everything from here on is in the "user zone" — preserved on widget sync
		lines.push("    # @NgPyForge:user-section");
		lines.push("");

		// ---- Event handler methods ----
		generateEventHandlers(widgets, lines, windowHeight, specializedWidgetTypes);

	} else {
		// ---- Non-main form: Popup subclass (can be called from main via .open()) ----
		lines.push(`class ${options.className}(Popup):`);
		lines.push("");
		lines.push("    def __init__(self, **kwargs):");
		lines.push(`        super().__init__(title="${escapePyString(options.windowTitle)}", size_hint=(None, None), size=(${windowWidth}, ${windowHeight}), **kwargs)`);
		lines.push(`        content = FloatLayout(size=(${windowWidth}, ${windowHeight}))`);
		lines.push("        # @NgPyForge:widget-begin");
		lines.push("");

		if (widgets.length > 0) {
			lines.push("        # Create widgets");
			lines.push("");

			for (const widget of widgets) {
				const widgetName = widget.name || widget.id;

				if (!isWidgetSupported("kivy", widget.type as any)) {
					lines.push(`        # Warning: ${widget.type} is not supported in Kivy`);
					lines.push("");
					continue;
				}

				if (specializedWidgetTypes.includes(widget.type)) {
					const specializedLines = generateSpecializedWidget(widget, "        ", windowHeight);
					if (specializedLines.length > 0) {
						lines.push(...specializedLines);
						if (widget.type === "messagebox") {
							lines.push(`        content.add_widget(self.${widgetName}_button)`);
						} else if (widget.type === "timer") {
							// Timer has no visual widget
						} else if (widget.type === "filepicker") {
							lines.push(`        content.add_widget(self.${widgetName}_container)`);
						} else {
							lines.push(`        content.add_widget(self.${widgetName})`);
						}
						lines.push("");
						continue;
					}
				}

				const kivyClass = mapWidgetToKivyClass(widget.type);
				const params = generateWidgetParams(widget, windowHeight);
				const paramsStr = params.join(",\n            ");

				lines.push(`        self.${widgetName} = ${kivyClass}(`);
				lines.push(`            ${paramsStr},`);
				lines.push("        )");

				generateEventBindings(widget, lines, "        ");

				// Label: bind text_size so halign/valign take effect
				if (widget.type === "label") {
					lines.push(`        self.${widgetName}.bind(size=self.${widgetName}.setter('text_size'))`);
				}

				lines.push(`        content.add_widget(self.${widgetName})`);
				lines.push("");
			}
		}

		lines.push("        # @NgPyForge:widget-end");
		lines.push("        self.content = content");

		// MARKER: everything from here on is in the "user zone" — preserved on widget sync
		lines.push("    # @NgPyForge:user-section");
		lines.push("");

		// Event handlers for non-main form
		generateEventHandlers(widgets, lines, windowHeight, specializedWidgetTypes);
	}

	// ---- Main entry point ----
	lines.push("");
	lines.push("");
	lines.push('if __name__ == "__main__":');
	if (isMainForm) {
		lines.push(`    ${options.className}().run()`);
	} else {
		// Non-main forms extend Popup — open it from a minimal App
		lines.push(`    class _PreviewApp(App):`);
		lines.push(`        def build(self):`);
		lines.push(`            self.title = "${escapePyString(options.windowTitle)}"`);
		lines.push(`            root = FloatLayout()`);
		lines.push(`            popup = ${options.className}()`);
		lines.push(`            Clock.schedule_once(lambda dt: popup.open(), 0)`);
		lines.push(`            return root`);
		lines.push(`    _PreviewApp().run()`);
	}
	lines.push("");

	return lines.join("\n");
}

// ============================================================================
// Event Binding Code Generation
// ============================================================================

/**
 * Generate .bind() statements for a widget's events.
 */
function generateEventBindings(
	widget: Widget,
	lines: string[],
	indent: string
): void {
	const widgetName = widget.name || widget.id;

	// Determine default event binding based on widget type
	const defaultBindings: Record<string, string[]> = {
		button: ["on_press"],
		toggle: ["on_press"],
		checkbox: ["active"],
		radio: ["active"],
		switch: ["active"],
		slider: ["value"],
		combobox: ["text"],
		listbox: ["text"],
		spinbox: ["text"],
		entry: ["text"],
		textarea: ["text"],
		datepicker: ["text"],
		timepicker: ["text"],
	};

	// If widget has custom events defined, bind those
	if (widget.events && Object.keys(widget.events).length > 0) {
		Object.keys(widget.events).forEach((handlerName: string) => {
			const callback = getKivyCallbackForHandler(handlerName, widgetName);
			if (callback) {
				lines.push(`${indent}self.${widgetName}.bind(${callback}=self.${handlerName})`);
			} else {
				// Fallback: use the widget type's default binding (e.g., on_press for buttons)
				const fallbackBindings = defaultBindings[widget.type];
				if (fallbackBindings && fallbackBindings.length > 0) {
					lines.push(`${indent}self.${widgetName}.bind(${fallbackBindings[0]}=self.${handlerName})`);
				}
			}
		});
		return;
	}

	// Default event bindings — only emit if the user has defined events or an explicit command.
	// Without either, a fresh widget should NOT auto-wire to a non-existent handler.
	const hasCommand = widget.props.command && String(widget.props.command).trim();
	const bindings = defaultBindings[widget.type];
	if (bindings && hasCommand) {
		bindings.forEach((binding: string) => {
			lines.push(`${indent}self.${widgetName}.bind(${binding}=self.${widgetName}_handler)`);
		});
	}
}

// ============================================================================
// Event Handler Stub Generation
// ============================================================================

/**
 * Generate event handler method stubs for all interactive widgets.
 */
function generateEventHandlers(
	widgets: Widget[],
	lines: string[],
	windowHeight: number,
	specializedWidgetTypes: string[]
): void {
	// Collect all widgets needing event handlers
	const interactiveTypes = [
		"button", "checkbox", "radio", "switch", "toggle",
		"slider", "spinbox", "combobox", "listbox",
		"entry", "textarea", "datepicker", "timepicker",
		"colorpicker", "hyperlink", "messagebox", "filepicker",
		"timer", "toolbar", "menubar", "canvas", "treeview",
		"table", "calendar", "activityindicator",
	];

	const interactiveWidgets = widgets.filter((w: Widget) =>
		interactiveTypes.includes(w.type)
	);

	if (interactiveWidgets.length > 0) {
		lines.push("    # ---- Event Handlers ----");
		lines.push("");

		for (const widget of interactiveWidgets) {
			const widgetName = widget.name || widget.id;

			// Skip default handlers if widget has custom events
			if (widget.events && Object.keys(widget.events).length > 0) {
				continue;
			}

			// For basic interactive widgets, only generate stubs if the user
			// has defined an explicit command prop. A fresh widget with no
			// events and no command should NOT get auto-generated handler stubs.
			const hasCommand = widget.props.command && String(widget.props.command).trim();
			const basicTypes = ["button", "checkbox", "radio", "switch", "toggle",
				"slider", "spinbox", "combobox", "listbox", "entry", "textarea",
				"datepicker", "timepicker"];
			if (basicTypes.includes(widget.type) && !hasCommand) {
				continue;
			}

			switch (widget.type) {
				case "button":
					lines.push(`    def ${widgetName}_handler(self, instance):`);
					lines.push(`        """Handle ${widgetName} button press"""`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					} else {
						lines.push(`        print("${widgetName} clicked")`);
					}
					lines.push("");
					break;

				case "checkbox":
				case "radio":
					lines.push(`    def ${widgetName}_handler(self, instance, value):`);
					lines.push(`        """Handle ${widgetName} toggle"""`);
					lines.push(`        print(f"${widgetName} is now: {value}")`);
					if (widget.props.command) {
						lines.push(`        # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "switch":
					lines.push(`    def ${widgetName}_handler(self, instance, value):`);
					lines.push(`        """Handle ${widgetName} switch toggle"""`);
					lines.push(`        print(f"${widgetName} is now: {value}")`);
					if (widget.props.command) {
						lines.push(`        # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "toggle":
					lines.push(`    def ${widgetName}_handler(self, instance):`);
					lines.push(`        """Handle ${widgetName} toggle button"""`);
					lines.push(`        print(f"${widgetName} state: {instance.state}")`);
					if (widget.props.command) {
						lines.push(`        # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "slider":
					lines.push(`    def ${widgetName}_handler(self, instance, value):`);
					lines.push(`        """Handle ${widgetName} value change"""`);
					lines.push(`        print(f"${widgetName} value: {value}")`);
					if (widget.props.command) {
						lines.push(`        # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "spinbox":
					lines.push(`    def ${widgetName}_handler(self, instance, value):`);
					lines.push(`        """Handle ${widgetName} value change"""`);
					lines.push(`        print(f"${widgetName} value: {value}")`);
					if (widget.props.command) {
						lines.push(`        # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "combobox":
				case "listbox":
					lines.push(`    def ${widgetName}_handler(self, instance, value):`);
					lines.push(`        """Handle ${widgetName} selection change"""`);
					lines.push(`        print(f"${widgetName} selected: {value}")`);
					if (widget.props.command) {
						lines.push(`        # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "entry":
				case "textarea":
					lines.push(`    def ${widgetName}_handler(self, instance, value):`);
					lines.push(`        """Handle ${widgetName} text change"""`);
					lines.push(`        print(f"${widgetName} text: {value}")`);
					if (widget.props.command) {
						lines.push(`        # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "datepicker":
					lines.push(`    def ${widgetName}_handler(self, instance, value):`);
					lines.push(`        """Handle ${widgetName} date change"""`);
					lines.push(`        print(f"${widgetName} date: {value}")`);
					if (widget.props.command) {
						lines.push(`        # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "timepicker":
					lines.push(`    def ${widgetName}_handler(self, instance, value):`);
					lines.push(`        """Handle ${widgetName} time change"""`);
					lines.push(`        print(f"${widgetName} time: {value}")`);
					if (widget.props.command) {
						lines.push(`        # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "colorpicker":
					lines.push(`    def ${widgetName}_handler(self, instance, value):`);
					lines.push(`        """Handle ${widgetName} color change — updates button preview"""`);
					lines.push(`        self.${widgetName}_color = list(value)`);
					lines.push(`        self.${widgetName}.background_color = value`);
					lines.push(`        print(f"${widgetName} color: {list(value)}")`);
					if (widget.props.command) {
						lines.push(`        # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "hyperlink":
					lines.push(`    def ${widgetName}_handler(self, instance):`);
					lines.push(`        """Handle ${widgetName} click - open URL"""`);
					lines.push(`        url = self.${widgetName}_url`);
					lines.push(`        webbrowser.open(url)`);
					lines.push(`        print(f"Opening: {url}")`);
					if (widget.props.command) {
						lines.push(`        # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "messagebox":
					lines.push(`    def ${widgetName}_handler(self, instance):`);
					lines.push(`        """Handle ${widgetName} - open popup"""`);
					lines.push(`        self.${widgetName}.open()`);
					if (widget.props.command) {
						lines.push(`        # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "filepicker":
					lines.push(`    def ${widgetName}_handler(self, instance, selection):`);
					lines.push(`        """Handle ${widgetName} file selection"""`);
					lines.push(`        if selection:`);
					lines.push(`            print(f"Selected: {selection[0]}")`);
					if (widget.props.command) {
						lines.push(`            # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "timer":
					lines.push(`    def ${widgetName}_tick(self, dt):`);
					lines.push(`        """Timer tick handler for ${widgetName}"""`);
					lines.push(`        print("Timer tick")`);
					if (widget.props.command) {
						lines.push(`        # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					lines.push(`    def ${widgetName}_start(self):`);
					lines.push(`        """Start the ${widgetName} timer"""`);
					lines.push(`        if not self.${widgetName}_running:`);
					lines.push(`            self.${widgetName}_running = True`);
					lines.push(`            self.${widgetName}_event = Clock.schedule_interval(self.${widgetName}_tick, self.${widgetName}_interval)`);
					lines.push("");
					lines.push(`    def ${widgetName}_stop(self):`);
					lines.push(`        """Stop the ${widgetName} timer"""`);
					lines.push(`        if self.${widgetName}_running:`);
					lines.push(`            self.${widgetName}_running = False`);
					lines.push(`            if self.${widgetName}_event:`);
					lines.push(`                self.${widgetName}_event.cancel()`);
					lines.push("");
					break;

				case "toolbar": {
					const toolbarItemsStr = String(widget.props.items || widget.props.toolbarItems || "New,Open,Save");
					const toolbarItems = toolbarItemsStr.split(",").map((s: string) => s.trim()).filter((s: string) => s && s !== "|");
					toolbarItems.forEach((item: string) => {
						const safeItem = item.toLowerCase().replace(/[^a-z0-9]/g, "_");
						lines.push(`    def on_${widgetName}_${safeItem}(self, instance):`);
						lines.push(`        """Handle toolbar '${escapePyString(item)}' button"""`);
						lines.push(`        print("Toolbar '${escapePyString(item)}' clicked")`);
						lines.push("");
					});
					break;
				}

				case "menubar": {
					const menuStr = (widget.props.menus as string) || "File,Edit,Help";
					const menus = menuStr.split(",").map((s: string) => s.trim()).filter(Boolean);
					menus.forEach((menu: string) => {
						const safeMenu = menu.toLowerCase().replace(/[^a-z0-9]/g, "_");
						lines.push(`    def on_${widgetName}_${safeMenu}(self, instance):`);
						lines.push(`        """Handle menu '${escapePyString(menu)}' click"""`);
						lines.push(`        print("Menu '${escapePyString(menu)}' clicked")`);
						lines.push("");
					});
					break;
				}

				case "canvas":
					lines.push(`    def ${widgetName}_handler(self, instance, touch):`);
					lines.push(`        """Handle ${widgetName} touch event"""`);
					lines.push(`        if self.${widgetName}.collide_point(*touch.pos):`);
					lines.push(`            print(f"Canvas touch at: ({touch.x}, {touch.y})")`);
					lines.push("");
					break;

				case "treeview":
					lines.push(`    def ${widgetName}_handler(self, instance, node):`);
					lines.push(`        """Handle ${widgetName} node selection"""`);
					lines.push(`        if node:`);
					lines.push(`            print(f"${widgetName} selected: {node.text}")`);
					if (widget.props.command) {
						lines.push(`            # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "table":
					lines.push(`    def ${widgetName}_handler(self, instance):`);
					lines.push(`        """Handle ${widgetName} cell press"""`);
					lines.push(`        print(f"${widgetName} cell: {instance.text}")`);
					if (widget.props.command) {
						lines.push(`        # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "calendar":
					lines.push(`    def ${widgetName}_handler(self, instance):`);
					lines.push(`        """Handle ${widgetName} day selection"""`);
					lines.push(`        print(f"${widgetName} selected day: {instance.text}")`);
					if (widget.props.command) {
						lines.push(`        # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "activityindicator":
					lines.push(`    def ${widgetName}_animate(self, dt):`);
					lines.push(`        """Animate ${widgetName} activity indicator"""`);
					lines.push(`        self.${widgetName}_anim_value = (self.${widgetName}_anim_value + 2) % 100`);
					lines.push(`        self.${widgetName}.value = self.${widgetName}_anim_value`);
					lines.push("");
					break;
			}
		}
	}

	// ---- Generate stubs for widget.events handlers ----
	const eventHandlers = new Map<string, string>();
	widgets.forEach((widget: Widget) => {
		if (widget.events) {
			Object.keys(widget.events).forEach((handlerName: string) => {
				const handlerCode = widget.events![handlerName];
				eventHandlers.set(handlerName, handlerCode);
			});
		}
	});

	if (eventHandlers.size > 0) {
		lines.push("    # ---- Custom Event Handlers ----");
		lines.push("");
		eventHandlers.forEach((handlerCode: string, handlerName: string) => {
			if (handlerCode && handlerCode.trim()) {
				// Detect whether the stored code already includes a `def` line
				// (prebuilt handlers do; user-typed body-only code does not).
				const hasDefLine = /^\s*(async\s+)?def\s+\w+\s*\(/m.test(handlerCode);

				if (hasDefLine) {
					// Treat as a complete method — just re-indent to class level
					const codeLines = handlerCode.split("\n");
					codeLines.forEach((line: string) => {
						if (line.trim()) {
							lines.push(`    ${line}`);
						} else {
							lines.push("");
						}
					});
				} else {
					// Body only — wrap in a `def` and indent the body 8 spaces (method body level)
					lines.push(`    def ${handlerName}(self, instance):`);
					const codeLines = handlerCode.split("\n");
					const nonEmpty = codeLines.filter((l: string) => l.trim()).length > 0;
					if (nonEmpty) {
						codeLines.forEach((line: string) => {
							if (line.trim()) {
								lines.push(`        ${line}`);
							} else {
								lines.push("");
							}
						});
					} else {
						lines.push(`        pass`);
					}
				}
			} else {
				// Empty stub fallback
				lines.push(`    def ${handlerName}(self, instance, *args):`);
				lines.push(`        """Handle ${handlerName} event"""`);
				lines.push(`        pass`);
			}
			lines.push("");
		});
	}
}
