import { NextRequest, NextResponse } from "next/server";
import { generateTkinterCode } from "@/lib/generators/tkinter";
import { generateCustomTkinterCode } from "@/lib/generators/customtkinter";
import { generatePyQtCode } from "@/lib/generators/pyqt";
import { generateTogaCode } from "@/lib/generators/toga";
import { generateWxPythonCode } from "@/lib/generators/wxpython";
import { generateKivyCode } from "@/lib/generators/kivy";
import { Widget, GeneratorOptions } from "@/lib/types";

// Canonical GeneratorOptions used for all tests
const TEST_OPTIONS: GeneratorOptions = {
	className: "TestApp",
	windowTitle: "Test Window",
	windowSize: { width: 800, height: 600 },
	includeComments: false,
};

// Widget-specific default props to prevent null-access errors in generators
function getWidgetDefaults(type: string): Record<string, unknown> {
	const defaults: Record<string, Record<string, unknown>> = {
		button: { command: "on_test_button_click" },
		combobox: { values: ["Option 1", "Option 2", "Option 3"], state: "readonly" },
		listbox: { items: ["Item 1", "Item 2", "Item 3"], selectMode: "single" },
		slider: { from: 0, to: 100, orient: "horizontal" },
		spinbox: { from: 0, to: 100, increment: 1 },
		progressbar: { mode: "determinate", maximum: 100 },
		separator: { orientation: "horizontal" },
		textarea: { wrap: "word" },
		image: { imageSrc: "" },
		menubar: { menus: "File,Edit,Help" },
		treeview: { columns: "Name,Value", heading: true },
		notebook: { tabs: "Tab 1,Tab 2,Tab 3" },
		labelframe: { labelText: "Group Label" },
		messagebox: { messageType: "info", messageTitle: "Info", messageText: "Test message" },
		filepicker: { filetype: "file", filetypes: "All Files (*.*)" },
		panedwindow: { orient: "horizontal", sashWidth: 4 },
		statusbar: { sections: "Ready,Row: 0,Col: 0" },
		toolbar: { toolbarItems: "New,Open,Save,|,Cut,Copy,Paste" },
		datepicker: { dateFormat: "%Y-%m-%d" },
		timepicker: { dateFormat: "%H:%M:%S" },
		colorpicker: { defaultColor: "#ff0000" },
		hyperlink: { url: "https://example.com", text: "Click Here" },
		timer: { interval: 1000, running: false },
		led: { ledColor: "#22c55e", on: false },
		chart: { chartType: "bar", chartTitle: "Test Chart" },
		table: { columns: "Name,Age,City", items: [] },
		radio: { variable: "radio_var", value: "option1" },
		checkbox: { variable: "check_var" },
		toggle: { variable: "toggle_var" },
		switch: { variable: "switch_var" },
		scrollframe: {},
		frame: {},
		canvas: { canvasBgColor: "#ffffff" },
		calendar: {},
		activityindicator: {},
		webview: { url: "https://example.com" },
	};
	return defaults[type] ?? {};
}

// Build a complete Widget object for any widget type
function createTestWidget(type: string, x = 10, y = 10, index = 0): Widget {
	return {
		id: `test_${type}_${String(index).padStart(3, "0")}`,
		type: type as Widget["type"],
		name: `${type}_${index + 1}`,
		position: { x, y },
		size: { width: 360, height: 50 },
		layout: { type: "place", x, y },
		zIndex: index,
		props: {
			text: type.charAt(0).toUpperCase() + type.slice(1),
			bgColor: "#ffffff",
			fgColor: "#000000",
			font: "Arial",
			fontSize: 12,
			fontWeight: "normal",
			borderWidth: 1,
			borderColor: "#cccccc",
			padding: 5,
			disabled: false,
			visible: true,
			...getWidgetDefaults(type),
		},
		events: {},
	};
}

// All 38 widget types in a fixed order for the gallery
const ALL_WIDGET_TYPES = [
	"button", "label", "entry", "frame", "checkbox", "toggle", "radio",
	"combobox", "textarea", "slider", "spinbox", "listbox", "progressbar",
	"separator", "canvas", "image", "menubar", "treeview", "notebook",
	"labelframe", "messagebox", "filepicker", "scrollframe", "panedwindow",
	"statusbar", "toolbar", "datepicker", "timepicker", "colorpicker",
	"hyperlink", "timer", "led", "chart", "webview", "calendar",
	"activityindicator", "switch", "table",
];

// Gallery excludes webview — QWebEngineView causes native SIGSEGV in many environments
// (conda/macOS Qt WebEngine subprocess issue). Syntax is tested by the 190-test suite.
const GALLERY_WIDGET_TYPES = ALL_WIDGET_TYPES.filter(t => t !== "webview");

// Build all gallery widgets laid out in a 2-column grid
function createGalleryWidgets(): Widget[] {
	return GALLERY_WIDGET_TYPES.map((type, index) => {
		const col = index % 2;
		const row = Math.floor(index / 2);
		const x = col === 0 ? 10 : 390;
		const y = 10 + row * 65;
		return createTestWidget(type, x, y, index);
	});
}

const GENERATORS: Record<string, (widgets: Widget[], options: GeneratorOptions) => string> = {
	tkinter: generateTkinterCode,
	customtkinter: generateCustomTkinterCode,
	pyqt: generatePyQtCode,
	toga: generateTogaCode,
	wxpython: generateWxPythonCode,
	kivy: generateKivyCode,
};

export async function GET(request: NextRequest) {
	const { searchParams } = new URL(request.url);
	const framework = searchParams.get("framework");
	const widgetType = searchParams.get("widget");

	// Return list of all supported frameworks and widgets
	if (!framework && !widgetType) {
		return NextResponse.json({
			frameworks: Object.keys(GENERATORS),
			widgets: ALL_WIDGET_TYPES,
		});
	}

	if (!framework || !widgetType) {
		return NextResponse.json(
			{ error: "Provide both ?framework=<name>&widget=<type|all>" },
			{ status: 400 }
		);
	}

	const generator = GENERATORS[framework];
	if (!generator) {
		return NextResponse.json(
			{ error: `Unknown framework: ${framework}. Valid: ${Object.keys(GENERATORS).join(", ")}` },
			{ status: 400 }
		);
	}

	// Gallery mode: generate one app containing all 38 widgets
	if (widgetType === "all") {
		try {
			const galleryWidgets = createGalleryWidgets();
			const galleryOptions: GeneratorOptions = {
				...TEST_OPTIONS,
				className: "GalleryApp",
				windowTitle: `${framework} Widget Gallery`,
				windowSize: { width: 780, height: 1350 },
			};
			const code = generator(galleryWidgets, galleryOptions);
			return NextResponse.json({
				code,
				widget: "all",
				framework,
				widgetCount: galleryWidgets.length,
				length: code.length,
			});
		} catch (error: unknown) {
			const message = error instanceof Error ? error.message : String(error);
			const stack = error instanceof Error ? error.stack : undefined;
			return NextResponse.json(
				{ error: message, stack, widget: "all", framework },
				{ status: 500 }
			);
		}
	}

	try {
		const widget = createTestWidget(widgetType);
		const code = generator([widget], TEST_OPTIONS);
		return NextResponse.json({ code, widget: widgetType, framework, length: code.length });
	} catch (error: unknown) {
		const message = error instanceof Error ? error.message : String(error);
		const stack = error instanceof Error ? error.stack : undefined;
		return NextResponse.json(
			{ error: message, stack, widget: widgetType, framework },
			{ status: 500 }
		);
	}
}
