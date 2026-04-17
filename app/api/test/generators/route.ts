import { NextRequest, NextResponse } from "next/server";
import { generateTkinterCode } from "@/lib/generators/tkinter";
import { generateCustomTkinterCode } from "@/lib/generators/customtkinter";
import { generatePyQtCode } from "@/lib/generators/pyqt";
import { generateTogaCode } from "@/lib/generators/toga";
import { generateWxPythonCode } from "@/lib/generators/wxpython";
import { generateKivyCode } from "@/lib/generators/kivy";
import { Widget, GeneratorOptions, Framework } from "@/lib/types";
import { projectTemplates } from "@/lib/templates/index";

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
		doublespinbox: { from: 0, to: 99.99, singleStep: 0.1, decimals: 2 },
		passwordinput: { placeholder: "Enter password", show: "•" },
		optionmenu: { values: "Option 1,Option 2,Option 3" },
		scrollbar: { orientation: "vertical" },
		segmentedbutton: { values: "Seg1,Seg2,Seg3" },
		radiobox: { items: ["Radio A", "Radio B", "Radio C"] },
		checklistbox: { items: ["Check 1", "Check 2", "Check 3"] },
		dial: { from: 0, to: 100 },
		lcdnumber: { digits: 5, value: 42 },
		stackedwidget: {},
		collapsiblepane: { labelText: "Collapsible" },
		fontpicker: {},
		searchctrl: { placeholder: "Search..." },
		plaintextedit: { text: "Plain text content" },
		inputdialog: { title: "Input", prompt: "Enter a value:", defaultValue: "" },
		dockwidget: { text: "Dock Panel", area: "Left" },
		systemtrayicon: { tooltip: "Application" },
		detailedlist: { data: [] },
		video: { url: "video.mp4" },
		recycleview: { items: ["Item 1", "Item 2", "Item 3"] },
	};
	return defaults[type] ?? {};
}

// Build a complete Widget object for any widget type
// Uses realistic props including "transparent" bgColor (like real templates use)
function createTestWidget(type: string, x = 10, y = 10, index = 0): Widget {
	// Labels, checkboxes, and text-overlay widgets commonly use transparent backgrounds
	const transparentBgTypes = ["label", "checkbox", "radio", "toggle", "switch", "hyperlink"];
	const bgColor = transparentBgTypes.includes(type) ? "transparent" : "#ffffff";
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
			bgColor,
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

// All 58 widget types in a fixed order for testing
const ALL_WIDGET_TYPES = [
	"button", "label", "entry", "frame", "checkbox", "toggle", "radio",
	"combobox", "textarea", "slider", "spinbox", "listbox", "progressbar",
	"separator", "canvas", "image", "menubar", "treeview", "notebook",
	"labelframe", "messagebox", "filepicker", "scrollframe", "panedwindow",
	"statusbar", "toolbar", "datepicker", "timepicker", "colorpicker",
	"hyperlink", "timer", "led", "chart", "webview", "calendar",
	"activityindicator", "switch", "table",
	"doublespinbox", "passwordinput", "optionmenu", "scrollbar",
	"segmentedbutton", "radiobox", "checklistbox", "dial", "lcdnumber",
	"stackedwidget", "collapsiblepane", "fontpicker", "searchctrl",
	"plaintextedit", "inputdialog", "dockwidget", "systemtrayicon",
	"detailedlist", "video", "recycleview",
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

// Stress-test widget with realistic prop combinations
// The property panel in the UI only exposes certain props per widget type.
// This test mirrors real user behavior — transparent colors, bold fonts, etc.
// but respects widget-type capabilities.
function createStressTestWidget(type: string, x = 10, y = 10, index = 0): Widget {
	// Props ALL widgets get — these flow through the generic system
	const baseStressProps: Record<string, unknown> = {
		text: type.charAt(0).toUpperCase() + type.slice(1),
		bgColor: "transparent",
		fgColor: "#374151",
		font: "Arial",
		fontSize: 24,
		fontWeight: "bold",
		borderWidth: 0,
		borderColor: "#d1d5db",
		padding: 5,
		disabled: false,
		visible: true,
	};

	// Widget-type-specific props (mimics what the UI property panel exposes)
	const entryTypes = ["entry", "passwordinput", "textarea", "searchctrl", "plaintextedit"];
	const textContainerTypes = ["label", "button", "checkbox", "radio", "toggle", "switch", "hyperlink"];
	const frameTypes = ["frame", "labelframe", "scrollframe", "panedwindow"];

	const typeSpecificProps: Record<string, unknown> = {};
	if (entryTypes.includes(type)) {
		typeSpecificProps.show = "•";
	}
	if (textContainerTypes.includes(type)) {
		typeSpecificProps.anchor = "w";
	}
	if (frameTypes.includes(type) || type === "button" || type === "label") {
		typeSpecificProps.relief = "flat";
	}

	const stressProps: Record<string, unknown> = {
		...baseStressProps,
		...typeSpecificProps,
		...getWidgetDefaults(type),
	};
	return {
		id: `stress_${type}_${String(index).padStart(3, "0")}`,
		type: type as Widget["type"],
		name: `${type}_${index + 1}`,
		position: { x, y },
		size: { width: 360, height: 50 },
		layout: { type: "place", x, y },
		zIndex: index,
		props: stressProps,
		events: {},
	};
}

export async function GET(request: NextRequest) {
	const { searchParams } = new URL(request.url);
	const framework = searchParams.get("framework");
	const widgetType = searchParams.get("widget");
	const mode = searchParams.get("mode");

	// Mode: templates — generate code for each real project template
	if (mode === "templates") {
		const results: Array<{ id: string; framework: string; error?: string; length?: number }> = [];
		const targetFramework = framework || undefined;

		for (const template of projectTemplates) {
			if (!template.widgets || template.widgets.length === 0) continue;
			if (targetFramework && template.framework !== targetFramework) continue;

			const generator = GENERATORS[template.framework];
			if (!generator) continue;

			const options: GeneratorOptions = {
				className: "TemplateApp",
				windowTitle: template.name || "Test",
				windowSize: template.canvasSize || { width: 800, height: 600 },
				includeComments: false,
			};

			try {
				const code = generator(template.widgets, options);
				results.push({ id: template.id, framework: template.framework, length: code.length });
			} catch (error: unknown) {
				const message = error instanceof Error ? error.message : String(error);
				results.push({ id: template.id, framework: template.framework, error: message });
			}
		}

		const failures = results.filter(r => r.error);
		return NextResponse.json({
			mode: "templates",
			total: results.length,
			pass: results.length - failures.length,
			fail: failures.length,
			failures,
			results,
		});
	}

	// Mode: template-code — generate code for a specific template by ID
	if (mode === "template-code") {
		const templateId = searchParams.get("id");
		if (!templateId) {
			return NextResponse.json({ error: "Provide ?id=<template-id>" }, { status: 400 });
		}
		const template = projectTemplates.find(t => t.id === templateId);
		if (!template) {
			return NextResponse.json({ error: `Template not found: ${templateId}` }, { status: 404 });
		}
		const generator = GENERATORS[template.framework];
		if (!generator) {
			return NextResponse.json({ error: `No generator for ${template.framework}` }, { status: 400 });
		}
		const options: GeneratorOptions = {
			className: "TemplateApp",
			windowTitle: template.name || "Test",
			windowSize: template.canvasSize || { width: 800, height: 600 },
			includeComments: false,
		};
		try {
			const code = generator(template.widgets, options);
			return NextResponse.json({ code, id: templateId, framework: template.framework, length: code.length });
		} catch (error: unknown) {
			const message = error instanceof Error ? error.message : String(error);
			return NextResponse.json({ error: message, id: templateId, framework: template.framework }, { status: 500 });
		}
	}

	// Mode: stress-code — generate code for a single stress widget (for runtime testing)
	if (mode === "stress-code") {
		if (!framework || !widgetType) {
			return NextResponse.json({ error: "Provide ?framework=X&widget=Y" }, { status: 400 });
		}
		const generator = GENERATORS[framework];
		if (!generator) {
			return NextResponse.json({ error: `Unknown framework: ${framework}` }, { status: 400 });
		}
		try {
			const widget = createStressTestWidget(widgetType);
			const code = generator([widget], TEST_OPTIONS);
			return NextResponse.json({ code, widget: widgetType, framework, length: code.length });
		} catch (error: unknown) {
			const message = error instanceof Error ? error.message : String(error);
			return NextResponse.json({ error: message, widget: widgetType, framework }, { status: 500 });
		}
	}

	// Mode: gallery-code — generate code for all widgets together (runtime test)
	if (mode === "gallery-code") {
		if (!framework) {
			return NextResponse.json({ error: "Provide ?framework=X" }, { status: 400 });
		}
		const generator = GENERATORS[framework];
		if (!generator) {
			return NextResponse.json({ error: `Unknown framework: ${framework}` }, { status: 400 });
		}
		try {
			const galleryWidgets = createGalleryWidgets();
			const galleryOptions: GeneratorOptions = {
				...TEST_OPTIONS,
				className: "GalleryApp",
				windowTitle: `${framework} Gallery`,
				windowSize: { width: 780, height: 2000 },
			};
			const code = generator(galleryWidgets, galleryOptions);
			return NextResponse.json({ code, framework, widgetCount: galleryWidgets.length, length: code.length });
		} catch (error: unknown) {
			const message = error instanceof Error ? error.message : String(error);
			return NextResponse.json({ error: message, framework }, { status: 500 });
		}
	}

	// Mode: random-code — generate code for N random widgets together (combination test)
	if (mode === "random-code") {
		if (!framework) {
			return NextResponse.json({ error: "Provide ?framework=X" }, { status: 400 });
		}
		const generator = GENERATORS[framework];
		if (!generator) {
			return NextResponse.json({ error: `Unknown framework: ${framework}` }, { status: 400 });
		}
		const seedStr = searchParams.get("seed") || "1";
		const count = parseInt(searchParams.get("count") || "8");
		// Deterministic "random" using seed
		let seed = parseInt(seedStr);
		const rand = () => {
			seed = (seed * 1664525 + 1013904223) % 4294967296;
			return seed / 4294967296;
		};
		const pickedTypes: string[] = [];
		for (let i = 0; i < count; i++) {
			const idx = Math.floor(rand() * ALL_WIDGET_TYPES.length);
			pickedTypes.push(ALL_WIDGET_TYPES[idx]);
		}
		const randomWidgets = pickedTypes.map((type, index) => {
			const col = index % 2;
			const row = Math.floor(index / 2);
			const x = col === 0 ? 10 : 390;
			const y = 10 + row * 75;
			// Use stress widget so we cover challenging props too
			return createStressTestWidget(type, x, y, index);
		});
		const options: GeneratorOptions = {
			...TEST_OPTIONS,
			className: "RandomApp",
			windowTitle: `${framework} Random Combo ${seedStr}`,
			windowSize: { width: 780, height: 800 },
		};
		try {
			const code = generator(randomWidgets, options);
			return NextResponse.json({ code, framework, seed: seedStr, widgets: pickedTypes, length: code.length });
		} catch (error: unknown) {
			const message = error instanceof Error ? error.message : String(error);
			return NextResponse.json({ error: message, framework, seed: seedStr, widgets: pickedTypes }, { status: 500 });
		}
	}

	// Mode: stress — generate code with every challenging prop value
	if (mode === "stress") {
		const targetFramework = framework ? [framework] : Object.keys(GENERATORS);
		const results: Array<{ widget: string; framework: string; error?: string }> = [];

		for (const fw of targetFramework) {
			const generator = GENERATORS[fw];
			if (!generator) continue;

			for (const wt of ALL_WIDGET_TYPES) {
				try {
					const widget = createStressTestWidget(wt);
					generator([widget], TEST_OPTIONS);
					results.push({ widget: wt, framework: fw });
				} catch (error: unknown) {
					const message = error instanceof Error ? error.message : String(error);
					results.push({ widget: wt, framework: fw, error: message });
				}
			}
		}

		const failures = results.filter(r => r.error);
		return NextResponse.json({
			mode: "stress",
			total: results.length,
			pass: results.length - failures.length,
			fail: failures.length,
			failures,
		});
	}

	// Return list of all supported frameworks and widgets
	if (!framework && !widgetType) {
		return NextResponse.json({
			frameworks: Object.keys(GENERATORS),
			widgets: ALL_WIDGET_TYPES,
			modes: ["templates", "template-code", "stress"],
		});
	}

	if (!framework || !widgetType) {
		return NextResponse.json(
			{ error: "Provide both ?framework=<name>&widget=<type|all> or ?mode=templates|stress" },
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
