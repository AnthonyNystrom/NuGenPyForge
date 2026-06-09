// Toga (BeeWare) code generator
import { Widget, GeneratorOptions } from "@/lib/types";
import { normalizeWidgetNames } from "@/lib/pythonNames";
import { getWidgetCapability, isWidgetSupported } from "@/lib/widgetCapabilities";
import { generateGenericParameters, escapePyString } from "./propertyFormatter";
import type { SpecialCasesMap } from "./propertyFormatter";

/** Coerce a (possibly string/foreign) value to a finite number, else the default —
 *  prevents `NumberInput(value=Hello)` style crashes after a framework switch. */
const num = (v: unknown, d: number): number => {
	const n = Number(v);
	return Number.isFinite(n) ? n : d;
};
import { togaEventMap } from "@/lib/events/toga-events";

/**
 * Map PyDesigner widget types to Toga widget classes
 */
function mapWidgetToTogaClass(widgetType: string): string {
	const capability = getWidgetCapability("toga", widgetType as any);
	if (capability?.className) {
		// Strip "toga." prefix, then extract only the first component to avoid
		// deep paths like "App.add_background_task" passing through as-is
		const stripped = capability.className.replace("toga.", "");
		return stripped.split(".")[0] || stripped;
	}

	// Comprehensive fallback mappings
	const mapping: Record<string, string> = {
		button: "Button",
		label: "Label",
		entry: "TextInput",
		textarea: "MultilineTextInput",
		checkbox: "Switch",
		switch: "Switch",
		slider: "Slider",
		progressbar: "ProgressBar",
		dropdown: "Selection",
		combobox: "Selection",
		listbox: "Table",  // Single column table
		spinner: "NumberInput",
		frame: "Box",
		scrollframe: "ScrollContainer",
		scrollview: "ScrollContainer",
		notebook: "OptionContainer",
		tabview: "OptionContainer",
		image: "ImageView",
		canvas: "Canvas",
		table: "Table",
		treeview: "Table",  // toga.Tree was removed in Toga 0.4+
		datepicker: "DateInput",
		timepicker: "TimeInput",
	};

	return mapping[widgetType] || "Box";
}

/**
 * Generate Toga Pack style for a widget
 * Pack is a CSS-like layout system: direction (ROW/COLUMN), padding, flex, alignment
 */
function generatePackStyle(widget: Widget): string {
	const styles: string[] = [];

	// Direction (for container widgets like Box, ScrollContainer)
	// Use framework-specific packDirection property
	if (["frame", "scrollview", "scrollframe"].includes(widget.type)) {
		const direction = widget.props.packDirection || widget.props.orientation || "COLUMN";
		if (direction === "ROW" || direction === "horizontal") {
			styles.push("direction=ROW");
		} else {
			styles.push("direction=COLUMN");
		}
	}

	// Margin (Toga 0.5+ Pack uses margin, padding is deprecated)
	if (widget.props.paddingTop || widget.props.paddingRight || widget.props.paddingBottom || widget.props.paddingLeft) {
		const top = widget.props.paddingTop ?? widget.props.packPadding ?? widget.props.padding ?? 5;
		const right = widget.props.paddingRight ?? widget.props.packPadding ?? widget.props.padding ?? 5;
		const bottom = widget.props.paddingBottom ?? widget.props.packPadding ?? widget.props.padding ?? 5;
		const left = widget.props.paddingLeft ?? widget.props.packPadding ?? widget.props.padding ?? 5;
		styles.push(`margin=(${top}, ${right}, ${bottom}, ${left})`);
	} else if (widget.props.packPadding !== undefined) {
		styles.push(`margin=${widget.props.packPadding}`);
	} else if (widget.props.padding !== undefined) {
		styles.push(`margin=${widget.props.padding}`);
	} else {
		styles.push("margin=5");  // Default margin
	}

	// Width and height with support for min/max
	if (widget.size?.width || widget.props.width) {
		const width = widget.size?.width || widget.props.width;
		styles.push(`width=${width}`);
	}
	if (widget.size?.height || widget.props.height) {
		const height = widget.size?.height || widget.props.height;
		styles.push(`height=${height}`);
	}

	// Note: Toga Pack does not support min_width/max_width/min_height/max_height.
	// Use flex and explicit width/height for sizing control.

	// Flex for responsive sizing (0 = fixed, 1 = grow to fill)
	// Use framework-specific packFlex property
	if (widget.props.packFlex !== undefined) {
		styles.push(`flex=${widget.props.packFlex}`);
	} else if (widget.props.flex !== undefined) {
		styles.push(`flex=${widget.props.flex}`);
	} else if (["textarea", "table", "treeview", "canvas"].includes(widget.type)) {
		// Default flex=1 for widgets that should expand
		styles.push("flex=1");
	}

	// Alignment (Toga Pack `alignment` attribute).
	// Only `center` is safe across Toga's layout directions. The cross-axis
	// values (left/right/top/bottom) trip Toga's deprecated `alignment`→
	// `align_items` conversion, which errors (`None`) when the value doesn't
	// apply to the container's direction (e.g. 'left' inside a COLUMN box).
	// Emitting only `center` guarantees the app runs.
	if (widget.props.packAlignment || widget.props.alignment || widget.props.textAlign) {
		const align = String(
			widget.props.packAlignment || widget.props.alignment || widget.props.textAlign,
		).toLowerCase();
		if (align === "center" || align === "middle") {
			styles.push(`alignment='center'`);
		}
	}

	// Text alignment (for labels, buttons)
	// Use framework-specific textAlignment property (lowercase for Toga)
	if ((widget.props.textAlignment || widget.props.textAlign) && ["label", "button"].includes(widget.type)) {
		// Toga text_align valid values: center, justify, left, right (lowercase).
		const textAlignMap: Record<string, string> = {
			left: "left",
			center: "center",
			right: "right",
			justify: "justify",
			justified: "justify",
			start: "left",
			end: "right",
		};
		const togaTextAlign = textAlignMap[String(widget.props.textAlignment || widget.props.textAlign).toLowerCase()] || "left";
		styles.push(`text_align='${togaTextAlign}'`);
	}

	// Background color (skip "transparent" — not supported by Toga Pack)
	if (widget.props.bgColor || widget.props.backgroundColor) {
		const color = widget.props.bgColor || widget.props.backgroundColor;
		if (color !== 'transparent') {
			styles.push(`background_color='${color}'`);
		}
	}

	// Foreground/text color (skip "transparent")
	if (widget.props.fgColor || widget.props.foregroundColor || widget.props.textColor) {
		const color = widget.props.fgColor || widget.props.foregroundColor || widget.props.textColor;
		if (color !== 'transparent') {
			styles.push(`color='${color}'`);
		}
	}

	// Font properties
	if (widget.props.font || widget.props.fontFamily) {
		const fontFamily = widget.props.font || widget.props.fontFamily;
		styles.push(`font_family='${escapePyString(String(fontFamily))}'`);
	}
	if (widget.props.fontSize) {
		styles.push(`font_size=${widget.props.fontSize}`);
	}
	if (widget.props.fontWeight === "bold" || String(widget.props.fontWeight) === "700") {
		styles.push("font_weight='bold'");
	}
	if (widget.props.fontStyle === "italic") {
		styles.push("font_style='italic'");
	}

	// Visibility
	if (widget.props.visible === false || widget.props.display === "none") {
		styles.push("visibility='hidden'");
	}

	return styles.join(", ");
}

/**
 * Generate specialized widget code for Toga
 */
function generateSpecializedWidget(widget: Widget, indent: string = "        "): string[] {
	const widgetName = widget.name || widget.id;
	const lines: string[] = [];

	switch (widget.type) {
		case "messagebox":
			// Generate button that triggers message dialog
			lines.push(`${indent}# Message Dialog Button: ${widgetName}`);
			const msgButtonText = String(widget.props.buttonText || widget.props.text || "Show Message");
			lines.push(`${indent}self.${widgetName}_button = toga.Button(`);
			lines.push(`${indent}    "${escapePyString(msgButtonText)}",`);
			lines.push(`${indent}    on_press=self.${widgetName}_handler,`);
			lines.push(`${indent}    style=Pack(${generatePackStyle(widget)})`);
			lines.push(`${indent})`);
			break;

		case "filepicker":
			// Generate button that triggers file picker dialog
			lines.push(`${indent}# File Picker Button: ${widgetName}`);
			const fileButtonText = String(widget.props.buttonText || widget.props.text || "Browse...");
			lines.push(`${indent}self.${widgetName}_button = toga.Button(`);
			lines.push(`${indent}    "${escapePyString(fileButtonText)}",`);
			lines.push(`${indent}    on_press=self.${widgetName}_handler,`);
			lines.push(`${indent}    style=Pack(${generatePackStyle(widget)})`);
			lines.push(`${indent})`);
			break;

		case "colorpicker":
			// Toga doesn't have native color picker - use TextInput workaround
			lines.push(`${indent}# Color Picker (TextInput workaround): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = toga.TextInput(`);
			lines.push(`${indent}    placeholder="Enter hex color (e.g., #FF0000)",`);
			lines.push(`${indent}    value="${escapePyString(String(widget.props.initialColor || "#000000"))}",`);
			lines.push(`${indent}    on_change=self.${widgetName}_handler,`);
			lines.push(`${indent}    style=Pack(${generatePackStyle(widget)})`);
			lines.push(`${indent})`);
			break;

		case "hyperlink":
			// Toga doesn't have native hyperlink - use Button workaround
			lines.push(`${indent}# Hyperlink (Button workaround): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = toga.Button(`);
			lines.push(`${indent}    "${escapePyString(widget.props.text || "Click here")}",`);
			lines.push(`${indent}    on_press=lambda widget: self.${widgetName}_handler(widget),`);
			lines.push(`${indent}    style=Pack(${generatePackStyle(widget)})`);
			lines.push(`${indent})`);
			lines.push(`${indent}# Note: Handler should open URL with webbrowser.open("${escapePyString(widget.props.url || "https://example.com")}")`);
			break;

		case "led":
			// Toga LED indicator using Canvas
			lines.push(`${indent}# LED Indicator (Canvas): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = toga.Canvas(`);
			lines.push(`${indent}    style=Pack(${generatePackStyle(widget)})`);
			lines.push(`${indent})`);
			lines.push(`${indent}# Draw LED circle based on state: ${widget.props.state || false}`);
			lines.push(`${indent}# Color when on: ${widget.props.onColor || "#00FF00"}, off: ${widget.props.offColor || "#808080"}`);
			break;

		case "chart":
			// Toga chart using Canvas + matplotlib
			lines.push(`${indent}# Chart (Canvas + matplotlib): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = toga.Canvas(`);
			lines.push(`${indent}    style=Pack(${generatePackStyle(widget)})`);
			lines.push(`${indent})`);
			lines.push(`${indent}# Chart type: ${widget.props.chartType || "line"}, title: "${widget.props.title || "Chart Title"}"`);
			lines.push(`${indent}# Note: Use matplotlib to render chart to canvas`);
			break;

		case "timer":
			// Generate timer control button
			lines.push(`${indent}# Timer Control: ${widgetName}`);
			const timerButtonText = String(widget.props.buttonText || widget.props.text || "Start Timer");
			const timerInterval = widget.props.interval || 1000;
			lines.push(`${indent}self.${widgetName}_button = toga.Button(`);
			lines.push(`${indent}    "${escapePyString(timerButtonText)}",`);
			lines.push(`${indent}    on_press=self.${widgetName}_start,`);
			lines.push(`${indent}    style=Pack(${generatePackStyle(widget)})`);
			lines.push(`${indent})`);
			lines.push(`${indent}self.${widgetName}_interval = ${timerInterval / 1000}  # seconds`);
			lines.push(`${indent}self.${widgetName}_running = ${widget.props.enabled === true ? "True" : "False"}`);
			break;

		case "separator":
			const orientation = widget.props.orientation || "horizontal";
			lines.push(`${indent}# Separator (Divider): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = toga.Divider(`);
			lines.push(`${indent}    direction=toga.Divider.${orientation === "horizontal" ? "HORIZONTAL" : "VERTICAL"},`);
			lines.push(`${indent}    style=Pack(${generatePackStyle(widget)})`);
			lines.push(`${indent})`);
			break;

		case "webview": {
			// Toga WebView only accepts http(s) URLs — fall back to a valid one
			// if the configured value isn't a proper URL.
			const rawUrl = String(widget.props.url ?? "");
			const wvUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : "https://www.example.com";
			lines.push(`${indent}# WebView: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = toga.WebView(`);
			lines.push(`${indent}    url="${escapePyString(wvUrl)}",`);
			lines.push(`${indent}    style=Pack(${generatePackStyle(widget)})`);
			lines.push(`${indent})`);
			break;
		}

		case "toolbar": {
			// Toga toolbar uses toga.Command objects added to self.commands
			const toolbarItemsStr = (widget.props.toolbarItems as string) || "New,Open,Save";
			const toolbarItems = toolbarItemsStr.split(",").map((s: string) => s.trim()).filter((s: string) => s && s !== "|");
			lines.push(`${indent}# Toolbar: ${widgetName} (Toga uses app commands for toolbar)`);
			toolbarItems.forEach((item: string) => {
				const cmdVar = `${widgetName}_cmd_${item.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;
				lines.push(`${indent}self.${cmdVar} = toga.Command(`);
				lines.push(`${indent}    action=self.on_${widgetName}_${item.toLowerCase().replace(/[^a-z0-9]/g, "_")},`);
				lines.push(`${indent}    text="${escapePyString(item)}",`);
				lines.push(`${indent})`);
			});
			if (toolbarItems.length > 0) {
				const cmdVars = toolbarItems.map((item: string) =>
					`self.${widgetName}_cmd_${item.toLowerCase().replace(/[^a-z0-9]/g, "_")}`
				).join(", ");
				lines.push(`${indent}self.commands.add(${cmdVars})`);
			}
			break;
		}

		case "menubar": {
			// Toga menubar: create groups with multiple placeholder commands each
			const menuStr = (widget.props.menus as string) || "File,Edit,Help";
			const menus = menuStr.split(",").map((s: string) => s.trim()).filter(Boolean);
			// Common item names per menu group
			const MENU_ITEMS: Record<string, string[]> = {
				file: ["New", "Open", "Save"],
				edit: ["Cut", "Copy", "Paste"],
				view: ["Zoom In", "Zoom Out"],
				help: ["About"],
			};
			lines.push(`${indent}# Menubar: ${widgetName} (Toga uses command groups for menus)`);
			menus.forEach((menu: string) => {
				const groupVar = `${widgetName}_group_${menu.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;
				const menuKey = menu.toLowerCase();
				const items = MENU_ITEMS[menuKey] || [`${menu} 1`, `${menu} 2`];
				lines.push(`${indent}self.${groupVar} = toga.Group("${escapePyString(menu)}")`);
				items.forEach((itemName: string) => {
					const safeItem = itemName.toLowerCase().replace(/[^a-z0-9]/g, "_");
					const cmdVar = `${widgetName}_cmd_${safeItem}`;
					lines.push(`${indent}self.${cmdVar} = toga.Command(`);
					lines.push(`${indent}    action=self.on_${widgetName}_${safeItem},`);
					lines.push(`${indent}    text="${escapePyString(itemName)}",`);
					lines.push(`${indent}    group=self.${groupVar},`);
					lines.push(`${indent})`);
					lines.push(`${indent}self.commands.add(self.${cmdVar})`);
				});
			});
			break;
		}

		case "statusbar":
			// Toga has no native statusbar - use a Label at the bottom
			lines.push(`${indent}# Status Bar: ${widgetName} (implemented as a Label in Toga)`);
			lines.push(`${indent}self.${widgetName} = toga.Label(`);
			lines.push(`${indent}    "${escapePyString((widget.props.sections as string || "Ready").split(",")[0].trim())}",`);
			lines.push(`${indent}    style=Pack(margin=2)`);
			lines.push(`${indent})`);
			break;

		case "table": {
			// Toga Table with required headings
			const tableColumnsStr = (widget.props.columns as string) || "Name,Value";
			const tableHeadings = tableColumnsStr.split(",").map((s: string) => s.trim()).filter(Boolean);
			const headingsList = tableHeadings.map((h: string) => `"${escapePyString(h)}"`).join(", ");
			lines.push(`${indent}# Table: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = toga.Table(`);
			lines.push(`${indent}    headings=[${headingsList}],`);
			lines.push(`${indent}    data=[],`);
			lines.push(`${indent}    style=Pack(${generatePackStyle(widget)})`);
			lines.push(`${indent})`);
			break;
		}

		case "activityindicator":
			lines.push(`${indent}# Activity Indicator: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = toga.ActivityIndicator(`);
			lines.push(`${indent}    style=Pack(${generatePackStyle(widget)})`);
			lines.push(`${indent})`);
			if (widget.props.running !== false) {
				lines.push(`${indent}self.${widgetName}.start()`);
			}
			break;

		case "doublespinbox": {
			const dsbMin = num(widget.props.from, 0);
			const dsbMax = num(widget.props.to, 100);
			const dsbVal = num(widget.props.value, 0);
			const dsbStep = num(widget.props.singleStep, 0.1);
			lines.push(`${indent}self.${widgetName} = toga.NumberInput(min=${dsbMin}, max=${dsbMax}, step=${dsbStep}, value=${dsbVal})`);
			lines.push(`${indent}main_box.add(self.${widgetName})`);
			break;
		}

		case "passwordinput": {
			const passPlaceholder = String(widget.props.placeholder || "Enter password...");
			lines.push(`${indent}self.${widgetName} = toga.PasswordInput(placeholder="${escapePyString(passPlaceholder)}")`);
			lines.push(`${indent}main_box.add(self.${widgetName})`);
			break;
		}

		case "detailedlist": {
			const itemCount = Number(widget.props.itemCount ?? 3);
			const items = Array.from({ length: itemCount }, (_: unknown, i: number) => `{"title": "Item ${i + 1}", "subtitle": "Subtitle ${i + 1}", "icon": None}`);
			lines.push(`${indent}self.${widgetName} = toga.DetailedList(`);
			lines.push(`${indent}    data=[`);
			for (const item of items) {
				lines.push(`${indent}        ${item},`);
			}
			lines.push(`${indent}    ]`);
			lines.push(`${indent})`);
			lines.push(`${indent}main_box.add(self.${widgetName})`);
			break;
		}

		default:
			return [`${indent}# WARNING: Widget type '${widget.type}' is not supported by Toga`];
	}

	return lines;
}

/**
 * Generate widget-specific parameters for Toga widgets
 *
 * NEW APPROACH: Uses generic property reflection to automatically include ALL properties.
 * Only widgets with truly special requirements need explicit handling (event handlers,
 * positional parameters, complex transformations).
 */
function generateWidgetParams(widget: Widget): string[] {
	const params: string[] = [];
	const paramParts: string[] = [];

	// Define special cases - properties that need custom handling and should be
	// excluded from generic parameter generation
	const specialCases: SpecialCasesMap = {
		button: ['text', 'icon', 'command'], // text is positional, icon handled below, command is tkinter-only
		label: ['text', 'textAlignment', 'align', 'anchor'], // text is positional; alignment via Pack style; anchor is tkinter-only
		checkbox: ['text', 'checked', 'variable'], // text is positional, checked → value, variable is tkinter-only
		switch: ['text', 'checked', 'variable'], // same; toggle widget uses this too
		toggle: ['text', 'checked', 'variable'],
		slider: ['orient', 'orientation'], // toga.Slider has no orient param (always horizontal)
		spinbox: ['increment', 'from', 'to'], // increment→step; from/to→min/max handled below
		progressbar: ['mode', 'maximum'], // mode is tkinter-only; maximum→max handled below
		combobox: ['values', 'state'], // values needs special 'items' mapping; state is tkinter-only
		listbox: ['values', 'columns', 'selectMode', 'selectmode', 'headings', 'multiple_select', 'items'], // Table-specific handling
		treeview: ['columns', 'data', 'headings', 'multiple_select', 'heading'], // Table-specific handling; heading=True is not a toga.Tree param
		image: ['image', 'src', 'imageSrc'], // Custom property mapping
		canvas: ['canvasBgColor'], // canvasBgColor is tkinter-only; canvas background set via style
		panedwindow: ['orient', 'sashWidth', 'orientation'], // handled below with toga.SplitContainer.HORIZONTAL
		datepicker: ['dateFormat'], // toga.DateInput has no dateFormat param
		timepicker: ['dateFormat'], // toga.TimeInput has no dateFormat param
		entry: [], // All properties can be generic now!
		textarea: ['wrap'], // wrap is tkinter-only (toga.MultilineTextInput has no wrap param)
		webview: [], // All properties can be generic now!
		activityindicator: [], // All properties can be generic now!
		notebook: [], // Tabs handled separately
		frame: [],
		scrollframe: [],
	};

	// Handle special cases FIRST (positional params, event handlers, custom mappings)
	switch (widget.type) {
		case "button": {
			// Text is positional parameter in Toga
			if (widget.props.text) {
				params.push(`"${escapePyString(widget.props.text)}"`);
			}
			// Wire on_press: prefer explicit command prop, then check if custom
			// events provide an on_press handler, and fall back to default.
			const hasOnPressEvent = widget.events && Object.keys(widget.events).some((e: string) => {
				const cb = getTogaCallbackForHandler(e, widget.name || widget.id);
				return cb === 'on_press';
			});
			const hasCommand = widget.props.command && String(widget.props.command).trim();
			const hasAnyEvent = widget.events && Object.keys(widget.events).length > 0;
			if (hasCommand) {
				// Explicit command → wire directly to that method name
				paramParts.push(`on_press=self.${widget.props.command}`);
			} else if (!hasOnPressEvent && hasAnyEvent) {
				paramParts.push(`on_press=self.${widget.name || widget.id}_handler`);
			}
			// Icon handled specially
			if (widget.props.icon) {
				paramParts.push(`icon='${widget.props.icon}'`);
			}
			break;
		}

		case "label":
			// Text is positional parameter
			if (widget.props.text) {
				params.push(`"${escapePyString(widget.props.text)}"`);
			}
			break;

		case "checkbox":
		case "switch":
		case "toggle": {
			// Text is positional parameter
			if (widget.props.text) {
				params.push(`"${escapePyString(widget.props.text)}"`);
			}
			// checked → value mapping for Toga
			if (widget.props.checked !== undefined) {
				paramParts.push(`value=${widget.props.checked ? 'True' : 'False'}`);
			}
			// Only wire on_change if user has defined events or an explicit command
			const hasCbCommand = widget.props.command && String(widget.props.command).trim();
			const hasCbAnyEvent = widget.events && Object.keys(widget.events).length > 0;
			if (hasCbCommand || hasCbAnyEvent) {
				const hasOnChangeEvent = widget.events && Object.keys(widget.events).some((e: string) => {
					const cb = getTogaCallbackForHandler(e, widget.name || widget.id);
					return cb === 'on_change';
				});
				if (!hasOnChangeEvent) {
					paramParts.push(`on_change=self.${widget.name || widget.id}_handler`);
				}
			}
			break;
		}

		case "slider": {
			// Only wire on_change if user has defined events or an explicit command
			const hasSliderCommand = widget.props.command && String(widget.props.command).trim();
			const hasSliderAnyEvent = widget.events && Object.keys(widget.events).length > 0;
			if (hasSliderCommand || hasSliderAnyEvent) {
				const hasSliderChangeEvent = widget.events && Object.keys(widget.events).some((e: string) => {
					const cb = getTogaCallbackForHandler(e, widget.name || widget.id);
					return cb === 'on_change';
				});
				if (!hasSliderChangeEvent) {
					paramParts.push(`on_change=self.${widget.name || widget.id}_handler`);
				}
			}
			break;
		}

		case "spinbox": {
			// Map tkinter-style props to toga.NumberInput params
			if (widget.props.increment !== undefined) {
				paramParts.push(`step=${num(widget.props.increment, 1)}`);
			}
			if (widget.props.from !== undefined) {
				paramParts.push(`min=${num(widget.props.from, 0)}`);
			}
			if (widget.props.to !== undefined) {
				paramParts.push(`max=${num(widget.props.to, 100)}`);
			}
			// Only wire on_change if user has defined events or an explicit command
			const hasSpinCommand = widget.props.command && String(widget.props.command).trim();
			const hasSpinAnyEvent = widget.events && Object.keys(widget.events).length > 0;
			if (hasSpinCommand || hasSpinAnyEvent) {
				const hasSpinChangeEvent = widget.events && Object.keys(widget.events).some((e: string) => {
					const cb = getTogaCallbackForHandler(e, widget.name || widget.id);
					return cb === 'on_change';
				});
				if (!hasSpinChangeEvent) {
					paramParts.push(`on_change=self.${widget.name || widget.id}_handler`);
				}
			}
			break;
		}

		case "progressbar":
			// Map maximum→max; mode is tkinter-only (toga uses running=True for indeterminate)
			if (widget.props.maximum !== undefined) {
				paramParts.push(`max=${num(widget.props.maximum, 100)}`);
			}
			break;

		case "combobox": {
			// values → items mapping for Toga Selection widget
			if (widget.props.values && Array.isArray(widget.props.values)) {
				paramParts.push(`items=${JSON.stringify(widget.props.values)}`);
			}
			// Only wire on_change if user has defined events or an explicit command
			const hasComboCommand = widget.props.command && String(widget.props.command).trim();
			const hasComboAnyEvent = widget.events && Object.keys(widget.events).length > 0;
			if (hasComboCommand || hasComboAnyEvent) {
				const hasComboChangeEvent = widget.events && Object.keys(widget.events).some((e: string) => {
					const cb = getTogaCallbackForHandler(e, widget.name || widget.id);
					return cb === 'on_change';
				});
				if (!hasComboChangeEvent) {
					paramParts.push(`on_change=self.${widget.name || widget.id}_handler`);
				}
			}
			break;
		}

		case "listbox": {
			// For listbox, use toga.Table with single column
			// Use widget.props.headings if available, otherwise default to ['Items']
			const lbHeadings: string[] = Array.isArray(widget.props.headings)
				? (widget.props.headings as string[])
				: ['Items'];
			paramParts.push(`headings=${JSON.stringify(lbHeadings)}`);
			// Items / data
			const lbItems = widget.props.items || widget.props.values;
			if (lbItems && Array.isArray(lbItems)) {
				paramParts.push(`data=${JSON.stringify((lbItems as any[]).map((v: any) => [v]))}`);
			}
			// multiple_select (only pass if true; false is the default)
			if (widget.props.multiple_select === true) {
				paramParts.push(`multiple_select=True`);
			}
			// Only wire on_select if user has defined events or an explicit command
			const hasLbCommand = widget.props.command && String(widget.props.command).trim();
			const hasLbAnyEvent = widget.events && Object.keys(widget.events).length > 0;
			if (hasLbCommand || hasLbAnyEvent) {
				const hasLbSelectEvent = widget.events && Object.keys(widget.events).some((e: string) => {
					const cb = getTogaCallbackForHandler(e, widget.name || widget.id);
					return cb === 'on_select';
				});
				if (!hasLbSelectEvent) {
					paramParts.push(`on_select=self.${widget.name || widget.id}_handler`);
				}
			}
			break;
		}

		case "treeview": {
			// Use headings prop (array) or columns prop (string or array)
			let tvHeadings: string[];
			if (Array.isArray(widget.props.headings)) {
				tvHeadings = widget.props.headings as string[];
			} else if (typeof widget.props.headings === 'string' && widget.props.headings) {
				tvHeadings = (widget.props.headings as string).split(',').map((s: string) => s.trim());
			} else if (Array.isArray(widget.props.columns)) {
				tvHeadings = widget.props.columns as string[];
			} else if (typeof widget.props.columns === 'string' && widget.props.columns) {
				tvHeadings = (widget.props.columns as string).split(',').map((s: string) => s.trim());
			} else {
				tvHeadings = ['Name', 'Value'];
			}
			paramParts.push(`headings=${JSON.stringify(tvHeadings)}`);
			// multiple_select (only pass if true; false is the default)
			if (widget.props.multiple_select === true) {
				paramParts.push(`multiple_select=True`);
			}
			// Only wire on_select if user has defined events or an explicit command
			const hasTvCommand = widget.props.command && String(widget.props.command).trim();
			const hasTvAnyEvent = widget.events && Object.keys(widget.events).length > 0;
			if (hasTvCommand || hasTvAnyEvent) {
				const hasTvSelectEvent = widget.events && Object.keys(widget.events).some((e: string) => {
					const cb = getTogaCallbackForHandler(e, widget.name || widget.id);
					return cb === 'on_select';
				});
				if (!hasTvSelectEvent) {
					paramParts.push(`on_select=self.${widget.name || widget.id}_handler`);
				}
			}
			break;
		}

		case "image":
			// Handle multiple image property names — toga.ImageView expects a toga.Image object
			if (widget.props.imageSrc || widget.props.image || widget.props.src) {
				const imgPath = widget.props.imageSrc || widget.props.image || widget.props.src;
				paramParts.push(`image=toga.Image('${escapePyString(String(imgPath))}')`);
			}
			break;

		case "canvas":
			// Canvas event handlers
			paramParts.push(`on_press=self.${widget.name || widget.id}_press`);
			paramParts.push(`on_drag=self.${widget.name || widget.id}_drag`);
			break;

		case "datepicker":
		case "timepicker": {
			// Only wire on_change if user has defined events or an explicit command
			const hasDtCommand = widget.props.command && String(widget.props.command).trim();
			const hasDtAnyEvent = widget.events && Object.keys(widget.events).length > 0;
			if (hasDtCommand || hasDtAnyEvent) {
				const hasDtChangeEvent = widget.events && Object.keys(widget.events).some((e: string) => {
					const cb = getTogaCallbackForHandler(e, widget.name || widget.id);
					return cb === 'on_change';
				});
				if (!hasDtChangeEvent) {
					paramParts.push(`on_change=self.${widget.name || widget.id}_handler`);
				}
			}
			break;
		}

		case "notebook":
			// Tab widgets are handled separately with addTab logic
			break;

		case "frame":
		case "scrollframe":
			// Container widgets - all properties are generic
			break;

		case "panedwindow": {
			// toga.SplitContainer uses direction= enum, not orient= string
			const orientVal = (widget.props.orient as string) || (widget.props.orientation as string) || "horizontal";
			const dirConst = orientVal === "horizontal" ? "HORIZONTAL" : "VERTICAL";
			paramParts.push(`direction=toga.SplitContainer.${dirConst}`);
			paramParts.push(`content=[toga.Box(), toga.Box()]`);
			break;
		}
	}

	// AUTOMATIC PROPERTY INCLUSION: Add ALL remaining properties that weren't handled above
	// This is the key innovation - properties work automatically without explicit coding
	const genericParams = generateGenericParameters(widget, 'toga', specialCases);
	paramParts.push(...genericParams);

	// Style parameter (always add)
	paramParts.push(`style=Pack(${generatePackStyle(widget)})`);

	// Combine positional and named parameters
	if (params.length > 0 && paramParts.length > 0) {
		return [params.join(", "), paramParts.join(", ")];
	} else if (params.length > 0) {
		return [params.join(", ")];
	} else {
		return [paramParts.join(", ")];
	}
}

/**
 * Look up the correct Toga callback attribute for a handler name.
 * Returns null if the event is not bindable (N/A, Custom, etc.).
 */
function getTogaCallbackForHandler(
	handlerName: string,
	widgetName: string
): string | null {
	const suffix = handlerName.replace(`on_${widgetName}_`, '');
	const key = `on_${suffix}`;
	const entry = togaEventMap[key];
	if (!entry) return null;
	// Skip non-bindable callbacks
	if (entry.callback.startsWith("N/A") || entry.callback.startsWith("Custom") || entry.callback.includes(" ")) {
		return null;
	}
	return entry.callback;
}

/**
 * Generate Toga code
 */
export function generateTogaCode(
	widgets: Widget[],
	options: GeneratorOptions
): string {
	widgets = normalizeWidgetNames(widgets);
	const lines: string[] = [];

	// Header comment
	lines.push('"""');
	lines.push(`${options.windowTitle}`);
	lines.push("");
	lines.push("Toga (BeeWare) Application");
	lines.push("Install: pip install toga");
	lines.push('"""');
	lines.push("# ruff: noqa: F401, E402");
	lines.push("");

	// Imports
	lines.push("import toga");
	lines.push("from toga.style import Pack");
	lines.push("from toga.style.pack import COLUMN, ROW");
	if (widgets.some(w => w.type === "hyperlink") ||
		widgets.some(w => w.events && Object.values(w.events).some(code => code && code.includes("webbrowser")))) {
		lines.push("import webbrowser");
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

	// Main app class — main forms extend toga.App; secondary forms are
	// plain classes that create a toga.Window owned by the parent app.
	if (options.isMainForm === false) {
		lines.push(`# Secondary form — call from your main form like:`);
		lines.push(`#     dialog = ${options.className}(self)   # 'self' is your main toga.App`);
		lines.push("");
		lines.push(`class ${options.className}:`);
		lines.push("    def __init__(self, parent_app):");
		lines.push(`        """Build a secondary toga.Window owned by parent_app."""`);
		lines.push("        self.parent_app = parent_app");
		lines.push(`        self.window = toga.Window(title="${escapePyString(options.windowTitle)}")`);
		lines.push("        ");
		lines.push("        # Create main container");
		lines.push("        main_box = toga.Box(style=Pack(direction=COLUMN))");
		lines.push("        ");
		lines.push("        # @NgPyForge:widget-begin");
	} else {
		lines.push(`class ${options.className}(toga.App):`);
		lines.push("    def startup(self):");
		lines.push(`        """Create and show the main window."""`);
		lines.push("        ");

		// Create main box container
		lines.push("        # Create main container");
		lines.push("        main_box = toga.Box(style=Pack(direction=COLUMN))");
		lines.push("        ");
		lines.push("        # @NgPyForge:widget-begin");
	}

	// Generate widgets
	if (widgets.length > 0) {
		lines.push("        # Create widgets");
		lines.push("");

		for (const widget of widgets) {
			const widgetName = widget.name || widget.id;

			// Check if widget is supported in Toga
			if (!isWidgetSupported("toga", widget.type as any)) {
				lines.push(`        # Warning: ${widget.type} is not supported in Toga`);
				const capability = getWidgetCapability("toga", widget.type as any);
				if (capability?.alternativeWidget) {
					lines.push(`        # Alternative: ${capability.alternativeWidget}`);
				}
				lines.push("");
				continue;
			}

			// Skip widgets that require App context when on a secondary form
			const appOnlyWidgets = ["toolbar", "menubar", "timer"];
			if (options.isMainForm === false && appOnlyWidgets.includes(widget.type)) {
				lines.push(`        # ${widget.type} is not supported on secondary forms (requires toga.App)`);
				lines.push("");
				continue;
			}

			// Handle specialized widgets
			const specializedWidgets = ["messagebox", "filepicker", "colorpicker", "hyperlink", "led", "chart", "timer", "toolbar", "menubar", "statusbar", "separator", "activityindicator", "webview", "table", "doublespinbox", "passwordinput", "detailedlist"];
			if (specializedWidgets.includes(widget.type)) {
				const specializedLines = generateSpecializedWidget(widget, "        ");
				lines.push(...specializedLines);

				// Add to main_box - some specialized widgets generate actual UI elements
				// toolbar/menubar use self.commands.add() (already in generated code, no main_box add)
				if (["messagebox", "filepicker", "timer"].includes(widget.type)) {
					lines.push(`        main_box.add(self.${widgetName}_button)`);
				} else if (["colorpicker", "hyperlink", "led", "chart", "statusbar", "separator", "activityindicator", "webview", "table"].includes(widget.type)) {
					lines.push(`        main_box.add(self.${widgetName})`);
				}
				// toolbar and menubar: no main_box.add() - they use self.commands.add()
				lines.push("");
				continue;
			}

			const togaClass = mapWidgetToTogaClass(widget.type);
			const paramsList = generateWidgetParams(widget);
			const fullParams = paramsList.join(", ");

			// Container widgets (Frame, ScrollView, TabView) - special handling
			if (["frame", "scrollview", "scrollframe"].includes(widget.type)) {
				lines.push(`        # Container: ${widgetName}`);
				lines.push(`        self.${widgetName} = toga.${togaClass}(${fullParams})`);
				lines.push(`        # Add child widgets to self.${widgetName} here`);
				lines.push(`        main_box.add(self.${widgetName})`);
			} else if (["tabview", "notebook"].includes(widget.type)) {
				lines.push(`        # Tab Container: ${widgetName}`);
				lines.push(`        self.${widgetName} = toga.${togaClass}(${fullParams})`);
				lines.push(`        # Add tabs with: self.${widgetName}.content.append('Tab Name', content_box)`);
				lines.push(`        main_box.add(self.${widgetName})`);
			} else if (widget.type === "image") {
				lines.push(`        # Image: ${widgetName}`);
				if (widget.props.image || widget.props.src) {
					const imgPath = widget.props.image || widget.props.src;
					lines.push(`        try:`);
					lines.push(`            self.${widgetName}_img = toga.Image('${escapePyString(String(imgPath))}')`);
					lines.push(`            self.${widgetName} = toga.${togaClass}(self.${widgetName}_img, ${fullParams})`);
					lines.push(`            main_box.add(self.${widgetName})`);
					lines.push(`        except Exception as e:`);
					lines.push(`            print(f"Error loading image: {e}")`);
				} else {
					lines.push(`        # No image source specified for ${widgetName}`);
				}
			} else {
				// Regular widget
				lines.push(`        self.${widgetName} = toga.${togaClass}(${fullParams})`);

				// Set additional properties not in constructor
				if (widget.props.enabled === false) {
					lines.push(`        self.${widgetName}.enabled = False`);
				}

				// Assign event handlers from widget.events using event map lookup
				if (widget.events) {
					// Default callback names per widget type for fallback
					const defaultCallbacks: Record<string, string> = {
						button: "on_press", toggle: "on_press",
						checkbox: "on_change", switch: "on_change",
						slider: "on_change", spinbox: "on_change",
						combobox: "on_change", entry: "on_change",
						textarea: "on_change", datepicker: "on_change",
						timepicker: "on_change", listbox: "on_select",
						treeview: "on_select",
					};
					Object.keys(widget.events).forEach((handlerName: string) => {
						const callback = getTogaCallbackForHandler(handlerName, widgetName);
						if (callback) {
							lines.push(`        self.${widgetName}.${callback} = self.${handlerName}`);
						} else {
							// Fallback: use widget type's default callback
							const fallback = defaultCallbacks[widget.type];
							if (fallback) {
								lines.push(`        self.${widgetName}.${fallback} = self.${handlerName}`);
							}
						}
					});
				}

				lines.push(`        main_box.add(self.${widgetName})`);
			}
			lines.push("");
		}
	} else {
		lines.push("        # No widgets added yet");
		lines.push("        label = toga.Label('Hello, Toga!', style=Pack(margin=10))");
		lines.push("        main_box.add(label)");
		lines.push("");
	}

	if (options.isMainForm === false) {
		// Secondary form: attach the box to the secondary window and show it
		// via the parent app's window registry.
		lines.push("        self.window.content = main_box");
		lines.push("        parent_app.windows.add(self.window)");
		lines.push("        self.window.show()");
		lines.push("        ");
		lines.push("        # @NgPyForge:widget-end");
	} else {
		// Main form: create the toga.MainWindow
		lines.push("        # Create and show main window");
		lines.push("        self.main_window = toga.MainWindow(title=self.formal_name)");
		// Add toolbar commands to window toolbar (must be after main_window creation)
		const toolbarWidgets = widgets.filter(w => w.type === "toolbar");
		for (const tbWidget of toolbarWidgets) {
			const tbName = tbWidget.name || tbWidget.id;
			const tbItemsStr = (tbWidget.props.toolbarItems as string) || "New,Open,Save";
			const tbItems = tbItemsStr.split(",").map((s: string) => s.trim()).filter((s: string) => s && s !== "|");
			if (tbItems.length > 0) {
				const tbCmdVars = tbItems.map((item: string) =>
					`self.${tbName}_cmd_${item.toLowerCase().replace(/[^a-z0-9]/g, "_")}`
				).join(", ");
				lines.push(`        self.main_window.toolbar.add(${tbCmdVars})`);
			}
		}
		lines.push("        self.main_window.content = main_box");
		lines.push("        self.main_window.show()");
		lines.push("        ");

		lines.push("        # @NgPyForge:widget-end");
	}

	// MARKER: everything from here on is in the "user zone" — preserved on widget sync
	lines.push("    # @NgPyForge:user-section");

	// Event handlers
	const interactiveWidgets = widgets.filter(w =>
		["button", "checkbox", "switch", "toggle", "slider", "spinbox", "combobox",
		 "listbox", "treeview", "canvas", "datepicker", "timepicker",
		 "colorpicker", "hyperlink", "messagebox", "filepicker", "timer",
		 "toolbar", "menubar"].includes(w.type)
	);

	if (interactiveWidgets.length > 0) {
		lines.push("");
		lines.push("    # Event handlers");
		for (const widget of interactiveWidgets) {
			const widgetName = widget.name || widget.id;

			// Skip default event handlers if widget has custom events
			if (widget.events && Object.keys(widget.events).length > 0) {
				continue;
			}

			// For basic interactive widgets, only generate stubs if the user
			// has defined an explicit command prop. A fresh widget with no
			// events and no command should NOT get auto-generated handler stubs.
			const hasCommand = widget.props.command && String(widget.props.command).trim();
			const basicTypes = ["button", "checkbox", "switch", "toggle", "slider", "spinbox",
				"combobox", "listbox", "treeview", "datepicker", "timepicker"];
			if (basicTypes.includes(widget.type) && !hasCommand) {
				continue;
			}

			switch (widget.type) {
				case "button": {
					const btnHandlerName = widget.props.command
						? String(widget.props.command)
						: `${widgetName}_handler`;
					lines.push(`    def ${btnHandlerName}(self, widget):`);
					lines.push(`        """Handle ${widgetName} button press"""`);
					lines.push(`        print("${widgetName} clicked")`);
					lines.push("");
					break;
				}

				case "checkbox":
					lines.push(`    def ${widgetName}_handler(self, widget, **kwargs):`);
					lines.push(`        """Handle ${widgetName} toggle"""`);
					lines.push(`        print(f"${widgetName} is now: {self.${widgetName}.value}")`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "switch":
				case "toggle":
					lines.push(`    def ${widgetName}_handler(self, widget, **kwargs):`);
					lines.push(`        """Handle ${widgetName} toggle"""`);
					lines.push(`        print(f"${widgetName} is now: {self.${widgetName}.value}")`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "spinbox":
				case "slider":
					lines.push(`    def ${widgetName}_handler(self, widget, **kwargs):`);
					lines.push(`        """Handle ${widgetName} value change"""`);
					lines.push(`        print(f"${widgetName} value: {self.${widgetName}.value}")`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "combobox":
					lines.push(`    def ${widgetName}_handler(self, widget, **kwargs):`);
					lines.push(`        """Handle ${widgetName} selection change"""`);
					lines.push(`        print(f"${widgetName} selected: {self.${widgetName}.value}")`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "listbox":
				case "treeview":
					lines.push(`    def ${widgetName}_handler(self, widget, **kwargs):`);
					lines.push(`        """Handle ${widgetName} selection"""`);
					lines.push(`        if self.${widgetName}.selection:`);
					lines.push(`            print(f"${widgetName} selected: {self.${widgetName}.selection}")`);
					if (widget.props.command) {
						lines.push(`            pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "canvas":
					lines.push(`    def ${widgetName}_press(self, widget, x, y):`);
					lines.push(`        """Handle ${widgetName} press event"""`);
					lines.push(`        print(f"Canvas pressed at ({x}, {y})")`);
					lines.push("");
					lines.push(`    def ${widgetName}_drag(self, widget, x, y):`);
					lines.push(`        """Handle ${widgetName} drag event"""`);
					lines.push(`        print(f"Canvas drag at ({x}, {y})")`);
					lines.push("");
					break;

				case "datepicker":
				case "timepicker":
					lines.push(`    def ${widgetName}_handler(self, widget, **kwargs):`);
					lines.push(`        """Handle ${widgetName} change"""`);
					lines.push(`        print(f"${widgetName} value: {self.${widgetName}.value}")`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "colorpicker":
					lines.push(`    def ${widgetName}_handler(self, widget, **kwargs):`);
					lines.push(`        """Handle ${widgetName} color change"""`);
					lines.push(`        color = self.${widgetName}.value`);
					lines.push(`        # Validate hex color format`);
					lines.push(`        if color.startswith('#') and len(color) == 7:`);
					lines.push(`            print(f"${widgetName} color: {color}")`);
					lines.push(`        else:`);
					lines.push(`            print(f"Invalid color format: {color}")`);
					if (widget.props.command) {
						lines.push(`            pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "hyperlink":
					lines.push(`    def ${widgetName}_handler(self, widget):`);
					lines.push(`        """Handle ${widgetName} click - open URL"""`);
					lines.push(`        import webbrowser`);
					lines.push(`        url = "${escapePyString(widget.props.url || "https://example.com")}"`);
					lines.push(`        webbrowser.open(url)`);
					lines.push(`        print(f"Opening: {url}")`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "messagebox": {
					// Toga 0.4+: async handlers + await window.dialog(toga.XxxDialog(...))
					lines.push(`    async def ${widgetName}_handler(self, widget, **kwargs):`);
					lines.push(`        """Handle ${widgetName} message dialog"""`);
					const dialogType = String(widget.props.dialogType || widget.props.messageType || "info");
					const dialogClassMap: Record<string, string> = {
						info: "InfoDialog",
						error: "ErrorDialog",
						question: "QuestionDialog",
						confirm: "ConfirmDialog",
						warning: "InfoDialog",
					};
					const dialogClass = dialogClassMap[dialogType] || "InfoDialog";
					const dialogTitle = String(widget.props.title || widget.props.messageTitle || "Message");
					const dialogMessage = String(widget.props.message || widget.props.messageText || "Your message here");
					const togaWindow = options.isMainForm === false ? "self.window" : "self.main_window";
					lines.push(`        await ${togaWindow}.dialog(toga.${dialogClass}("${escapePyString(dialogTitle)}", "${escapePyString(dialogMessage)}"))`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;
				}

				case "filepicker": {
					// Toga 0.4+: async handlers + await window.dialog(toga.XxxDialog(...))
					lines.push(`    async def ${widgetName}_handler(self, widget, **kwargs):`);
					lines.push(`        """Handle ${widgetName} file picker dialog"""`);
					const pickerType = String(widget.props.pickerType || widget.props.filetype || "open");
					const pickerClassMap: Record<string, string> = {
						open: "OpenFileDialog",
						file: "OpenFileDialog",
						save: "SaveFileDialog",
						folder: "SelectFolderDialog",
						directory: "SelectFolderDialog",
					};
					const pickerClass = pickerClassMap[pickerType] || "OpenFileDialog";
					const pickerTitle = String(widget.props.title || "Select File");
					const togaWindow = options.isMainForm === false ? "self.window" : "self.main_window";
					lines.push(`        file_path = await ${togaWindow}.dialog(toga.${pickerClass}("${escapePyString(pickerTitle)}"))`);
					lines.push(`        if file_path:`);
					lines.push(`            print(f"Selected: {file_path}")`);
					if (widget.props.command) {
						lines.push(`            pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;
				}

				case "timer":
					lines.push(`    def ${widgetName}_start(self, widget):`);
					lines.push(`        """Start/stop ${widgetName} timer"""`);
					lines.push(`        if not self.${widgetName}_running:`);
					lines.push(`            self.${widgetName}_running = True`);
					lines.push(`            self.${widgetName}_button.text = "Stop Timer"`);
					lines.push(`            self.add_background_task(self.${widgetName}_task)`);
					lines.push(`        else:`);
					lines.push(`            self.${widgetName}_running = False`);
					lines.push(`            self.${widgetName}_button.text = "Start Timer"`);
					lines.push("");
					lines.push(`    async def ${widgetName}_task(self, widget):`);
					lines.push(`        """Timer background task for ${widgetName}"""`);
					lines.push(`        import asyncio`);
					lines.push(`        while self.${widgetName}_running:`);
					lines.push(`            await asyncio.sleep(self.${widgetName}_interval)`);
					lines.push(`            if self.${widgetName}_running:`);
					lines.push(`                await self.${widgetName}_handler()`);
					lines.push("");
					lines.push(`    async def ${widgetName}_handler(self):`);
					lines.push(`        """Timer tick handler for ${widgetName}"""`);
					lines.push(`        print("Timer tick")`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "toolbar": {
					// Generate handler methods for each toolbar item
					const toolbarItemsStr2 = (widget.props.toolbarItems as string) || "New,Open,Save";
					const toolbarItems2 = toolbarItemsStr2.split(",").map((s: string) => s.trim()).filter((s: string) => s && s !== "|");
					toolbarItems2.forEach((item: string) => {
						const handlerName = `on_${widgetName}_${item.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;
						lines.push(`    def ${handlerName}(self, widget, **kwargs):`);
						lines.push(`        """Handle ${widgetName} toolbar '${escapePyString(item)}' command"""`);
						lines.push(`        print("Toolbar '${escapePyString(item)}' clicked")`);
						lines.push("");
					});
					break;
				}

				case "menubar": {
					// Generate handler methods for each menu item within each group
					const menuStr2 = (widget.props.menus as string) || "File,Edit,Help";
					const menus2 = menuStr2.split(",").map((s: string) => s.trim()).filter(Boolean);
					const MENU_ITEMS2: Record<string, string[]> = {
						file: ["New", "Open", "Save"],
						edit: ["Cut", "Copy", "Paste"],
						view: ["Zoom In", "Zoom Out"],
						help: ["About"],
					};
					menus2.forEach((menu: string) => {
						const menuKey2 = menu.toLowerCase();
						const items2 = MENU_ITEMS2[menuKey2] || [`${menu} 1`, `${menu} 2`];
						items2.forEach((itemName: string) => {
							const safeItem2 = itemName.toLowerCase().replace(/[^a-z0-9]/g, "_");
							const handlerName2 = `on_${widgetName}_${safeItem2}`;
							lines.push(`    def ${handlerName2}(self, widget, **kwargs):`);
							lines.push(`        """Handle ${widgetName} menu '${escapePyString(itemName)}' command"""`);
							lines.push(`        print("Menu '${escapePyString(itemName)}' selected")`);
							lines.push("");
						});
					});
					break;
				}
			}
		}
	}

	// Generate stubs for widget.events handlers not already covered by interactiveWidgets
	const togaEventHandlers = new Map<string, string>();
	widgets.forEach((widget: Widget) => {
		if (widget.events) {
			Object.keys(widget.events).forEach((handlerName: string) => {
				const handlerCode = widget.events![handlerName];
				togaEventHandlers.set(handlerName, handlerCode);
			});
		}
	});
	if (togaEventHandlers.size > 0) {
		lines.push("");
		lines.push("    # Custom event handlers from widget.events");
		togaEventHandlers.forEach((handlerCode: string, handlerName: string) => {
			// Insert the actual handler code from widget.events
			// The code is already formatted with proper indentation
			if (handlerCode && handlerCode.trim()) {
				// Detect whether the stored code already includes a `def` line
				// (prebuilt handlers do; user-typed body-only code does not).
				const hasDefLine = /^\s*(async\s+)?def\s+\w+\s*\(/m.test(handlerCode);

				if (hasDefLine) {
					// Split into lines and ensure proper indentation (4 spaces for class methods)
					const codeLines = handlerCode.split('\n');
					// Ensure Toga handler has correct (self, widget, **kwargs) signature
					if (codeLines[0] && /^\s*(?:async\s+)?def\s+\w+\(self\)\s*:/.test(codeLines[0])) {
						codeLines[0] = codeLines[0].replace(/\(self\)\s*:/, '(self, widget, **kwargs):');
					}
					codeLines.forEach((line: string) => {
						// Add base indentation if line is not empty
						if (line.trim()) {
							lines.push(`    ${line}`);
						} else {
							lines.push('');
						}
					});
				} else {
					// Body only — wrap in a `def` and indent the body 8 spaces (method body level)
					lines.push(`    def ${handlerName}(self, widget, **kwargs):`);
					const codeLines = handlerCode.split('\n');
					const nonEmpty = codeLines.filter((l: string) => l.trim()).length > 0;
					if (nonEmpty) {
						codeLines.forEach((line: string) => {
							if (line.trim()) {
								lines.push(`        ${line}`);
							} else {
								lines.push('');
							}
						});
					} else {
						lines.push(`        pass`);
					}
				}
			} else {
				// Fallback to empty stub if no code provided
				lines.push(`    def ${handlerName}(self, widget, **kwargs):`);
				lines.push(`        """Handle ${handlerName} event"""`);
				lines.push(`        pass`);
			}
			lines.push("");
		});
	}

	// Main entry point
	lines.push("");
	lines.push("");
	if (options.isMainForm === false) {
		// Standalone preview wrapper for secondary forms.
		// Creates a tiny toga.App that immediately opens the secondary form
		// so the user can preview/test it without writing a main app.
		lines.push(`class _PreviewApp(toga.App):`);
		lines.push("    def startup(self):");
		lines.push("        # Create a hidden main window so the app stays alive");
		lines.push("        self.main_window = toga.MainWindow(title=self.formal_name)");
		lines.push("        self.main_window.content = toga.Box()");
		lines.push("        self.main_window.show()");
		lines.push(`        # Open the secondary form`);
		lines.push(`        self._dialog = ${options.className}(self)`);
		lines.push("");
		lines.push("def main():");
		lines.push(`    return _PreviewApp("${escapePyString(options.windowTitle)}", "${options.className.toLowerCase()}.preview")`);
		lines.push("");
		lines.push("");
		lines.push('if __name__ == "__main__":');
		lines.push("    main().main_loop()");
	} else {
		lines.push("def main():");
		lines.push(`    return ${options.className}('${escapePyString(options.windowTitle)}', '${options.className.toLowerCase()}')`);
		lines.push("");
		lines.push("");
		lines.push('if __name__ == "__main__":');
		lines.push("    main().main_loop()");
	}
	lines.push("");

	return lines.join("\n");
}
