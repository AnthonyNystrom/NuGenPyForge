// wxPython code generator
import { Widget, GeneratorOptions } from "@/lib/types";
import { normalizeWidgetNames } from "@/lib/pythonNames";
import { getWidgetCapability, isWidgetSupported } from "@/lib/widgetCapabilities";
import { generateGenericParameters, escapePyString } from "./propertyFormatter";
import type { SpecialCasesMap } from "./propertyFormatter";

/** Coerce a (possibly string/foreign) value to a finite number, else the default —
 *  prevents `SetValue(Item)` / `initial=Item` crashes after a framework switch. */
const num = (v: unknown, d: number): number => {
	const n = Number(v);
	return Number.isFinite(n) ? n : d;
};
import { wxPythonEventMap } from "@/lib/events/wxpython-events";

/**
 * Map font family name to wxPython font family constant
 */
function mapWxFontFamily(fontName: string): string {
	switch (fontName) {
		case "Swiss": return "wx.FONTFAMILY_SWISS";
		case "Roman": return "wx.FONTFAMILY_ROMAN";
		case "Modern": return "wx.FONTFAMILY_MODERN";
		case "Teletype": return "wx.FONTFAMILY_TELETYPE";
		case "Decorative": return "wx.FONTFAMILY_DECORATIVE";
		case "Script": return "wx.FONTFAMILY_SCRIPT";
		default: return "wx.FONTFAMILY_DEFAULT";
	}
}

/**
 * Generate wxPython widget properties using generic system
 * Note: wxPython uses method calls rather than constructor parameters
 *
 * @param widget - The widget to generate properties for
 * @param widgetName - The name of the widget variable
 * @param indent - The indentation string
 * @param specialCases - Properties to exclude (already handled specially)
 * @returns Array of property setter lines formatted for wxPython
 */
function generateWxProperties(
	widget: Widget,
	widgetName: string,
	indent: string,
	specialCases: string[]
): string[] {
	const lines: string[] = [];
	const genericParams = generateGenericParameters(widget, 'wxpython', {
		[widget.type]: specialCases
	});

	// wxPython uses SetBackgroundColour, SetForegroundColour for colors
	genericParams.forEach(param => {
		// Use safe split at first '=' only (values may contain '=')
		const eqIdx = param.indexOf('=');
		if (eqIdx === -1) return;
		const key = param.slice(0, eqIdx);
		const cleanValue = param.slice(eqIdx + 1).replace(/,$/, '');

		if (key === 'bgColor' || key === 'backgroundColor') {
			lines.push(`${indent}self.${widgetName}.SetBackgroundColour(${cleanValue})`);
		} else if (key === 'fgColor' || key === 'foregroundColor' || key === 'textColor') {
			lines.push(`${indent}self.${widgetName}.SetForegroundColour(${cleanValue})`);
		} else if (key === 'enabled') {
			const pyValue = cleanValue === 'true' || cleanValue === 'True' ? 'True' : 'False';
			lines.push(`${indent}self.${widgetName}.Enable(${pyValue})`);
		} else if (key === 'visible') {
			const pyValue = cleanValue === 'true' || cleanValue === 'True' ? 'True' : 'False';
			lines.push(`${indent}self.${widgetName}.Show(${pyValue})`);
		} else if (key === 'toolTip' || key === 'tooltip') {
			lines.push(`${indent}self.${widgetName}.SetToolTip(${cleanValue})`);
		} else if (key === 'cursor') {
			if (cleanValue && cleanValue !== '""' && cleanValue !== "''") {
				const strVal = cleanValue.replace(/^"|"$/g, '');
				const cursorMap: Record<string, string> = {
					Default: 'CURSOR_DEFAULT', Arrow: 'CURSOR_DEFAULT',
					Hand: 'CURSOR_HAND', 'Pointing Hand': 'CURSOR_HAND',
					Wait: 'CURSOR_WAIT', IBeam: 'CURSOR_IBEAM', Cross: 'CURSOR_CROSS',
				};
				const wxCursor = cursorMap[strVal] || 'CURSOR_DEFAULT';
				lines.push(`${indent}self.${widgetName}.SetCursor(wx.Cursor(wx.${wxCursor}))`);
			}
		} else if (key === 'font') {
			// Font handled separately via wx.Font constructor
		}
		// Other properties not listed above are framework-specific and handled inline
	});

	return lines;
}

/**
 * Map PyDesigner widget types to wxPython widget classes
 */
function mapWidgetToWxClass(widgetType: string): string {
	const capability = getWidgetCapability("wxpython", widgetType as any);
	if (capability?.className) {
		return capability.className;
	}

	// Comprehensive fallback mappings
	const mapping: Record<string, string> = {
		button: "wx.Button",
		label: "wx.StaticText",
		entry: "wx.TextCtrl",
		textarea: "wx.TextCtrl",
		checkbox: "wx.CheckBox",
		toggle: "wx.ToggleButton",
		radio: "wx.RadioButton",
		slider: "wx.Slider",
		progressbar: "wx.Gauge",
		combobox: "wx.ComboBox",
		listbox: "wx.ListBox",
		spinbox: "wx.SpinCtrl",
		frame: "wx.Panel",
		scrollframe: "wx.ScrolledWindow",
		notebook: "wx.Notebook",
		image: "wx.StaticBitmap",
		canvas: "wx.Panel",
		treeview: "wx.TreeCtrl",
		filepicker: "wx.FilePickerCtrl",
		datepicker: "wx.adv.DatePickerCtrl",
		timepicker: "wx.adv.TimePickerCtrl",  // Windows-only; falls back gracefully on other platforms
		colorpicker: "wx.ColourPickerCtrl",
	};

	return mapping[widgetType] || "wx.Panel";
}

/**
 * Generate widget style flags for wxPython
 */
function generateWxStyle(widget: Widget): string {
	// Use framework-specific style property if available
	if (widget.props.style && typeof widget.props.style === 'string' && widget.props.style.startsWith('wx.')) {
		let styleStr = widget.props.style;
		// Ensure datepicker/timepicker constants use wx.adv namespace, not root wx
		if (["datepicker", "timepicker"].includes(widget.type)) {
			styleStr = styleStr.replace(/\bwx\.DP_/g, 'wx.adv.DP_').replace(/\bwx\.TP_/g, 'wx.adv.TP_');
		}
		return styleStr;
	}

	// Handle style values without "wx." prefix (e.g., "BU_LEFT" → "wx.BU_LEFT")
	if (widget.props.style && typeof widget.props.style === 'string'
		&& widget.props.style !== 'Default' && widget.props.style !== '') {
		return `wx.${widget.props.style}`;
	}

	// Datepicker: always use wx.adv namespace for style constants
	if (widget.type === "datepicker") {
		return "wx.adv.DP_DEFAULT | wx.adv.DP_SHOWCENTURY";
	}
	if (widget.type === "timepicker") {
		return "wx.adv.TP_DEFAULT";
	}

	const styles: string[] = [];

	switch (widget.type) {
		case "textarea":
			if (widget.props.style && typeof widget.props.style === 'string') {
				return widget.props.style;
			}
			styles.push("wx.TE_MULTILINE");
			if (widget.props.readonly) {
				styles.push("wx.TE_READONLY");
			}
			break;

		case "entry":
			if (widget.props.style && typeof widget.props.style === 'string') {
				return widget.props.style;
			}
			if (widget.props.show || widget.props.password) {
				styles.push("wx.TE_PASSWORD");
			}
			if (widget.props.readonly) {
				styles.push("wx.TE_READONLY");
			}
			break;

		case "slider":
			if (widget.props.orientation === "vertical" || widget.props.orient === "vertical") {
				styles.push("wx.SL_VERTICAL");
			} else {
				styles.push("wx.SL_HORIZONTAL");
			}
			styles.push("wx.SL_LABELS");
			styles.push("wx.SL_VALUE_LABEL");
			break;

		case "progressbar":
			if (widget.props.orientation === "vertical" || widget.props.orient === "vertical") {
				styles.push("wx.GA_VERTICAL");
			} else {
				styles.push("wx.GA_HORIZONTAL");
			}
			if (widget.props.smooth) {
				styles.push("wx.GA_SMOOTH");
			}
			break;

		case "combobox":
			if (widget.props.readonly) {
				styles.push("wx.CB_READONLY");
			}
			styles.push("wx.CB_DROPDOWN");
			break;

		case "listbox":
			if (widget.props.selectionMode === "multiple") {
				styles.push("wx.LB_MULTIPLE");
			} else if (widget.props.selectionMode === "extended") {
				styles.push("wx.LB_EXTENDED");
			} else {
				styles.push("wx.LB_SINGLE");
			}
			if (widget.props.sort) {
				styles.push("wx.LB_SORT");
			}
			break;

		case "scrollframe":
			styles.push("wx.VSCROLL");
			styles.push("wx.HSCROLL");
			break;

		case "treeview":
			styles.push("wx.TR_DEFAULT_STYLE");
			if (widget.props.hasButtons !== false) {
				styles.push("wx.TR_HAS_BUTTONS");
			}
			if (widget.props.linesAtRoot !== false) {
				styles.push("wx.TR_LINES_AT_ROOT");
			}
			break;

		case "canvas":
			styles.push("wx.BORDER_SIMPLE");
			break;

		case "label":
			// Apply text alignment as style flags (wx.ALIGN_LEFT/CENTER/RIGHT)
			if (widget.props.anchor && typeof widget.props.anchor === 'string' && widget.props.anchor.startsWith('wx.')) {
				styles.push(widget.props.anchor as string);
			}
			break;

		case "frame":
			if (widget.props.border) {
				styles.push("wx.BORDER_SIMPLE");
			}
			break;

		case "radio":
			if (widget.props.group === "first") {
				styles.push("wx.RB_GROUP");
			}
			break;

		case "checkbox":
			if (widget.props.indeterminate) {
				styles.push("wx.CHK_3STATE");
			}
			break;
	}

	return styles.length > 0 ? styles.join(" | ") : "0";
}

/**
 * Generate sizer flags for widget positioning and sizing
 * wxPython uses Sizers for layout: BoxSizer, GridSizer, GridBagSizer
 */
function generateSizerFlags(widget: Widget): string[] {
	// Use framework-specific sizerFlag property if available
	if (widget.props.sizerFlag) {
		// Split by | to get individual flags
		return String(widget.props.sizerFlag).split("|").map(f => f.trim());
	}

	const flags: string[] = ["wx.ALL"];  // Default: border on all sides

	// Expansion flags
	if (widget.layout?.type === "pack") {
		if (widget.layout.fill === "both" || widget.layout.fill === "x" || widget.layout.fill === "y") {
			flags.push("wx.EXPAND");
		}
	} else if (["textarea", "treeview", "canvas", "scrollframe"].includes(widget.type)) {
		// These widgets should expand by default
		flags.push("wx.EXPAND");
	}

	// Alignment flags - use framework-specific sizerAlign property
	const align = widget.props.sizerAlign || widget.props.alignment || widget.props.align;
	if (align) {
		const alignStr = typeof align === 'string' ? align : String(align);
		// If it already looks like a wx constant, use it directly
		if (alignStr.startsWith("wx.")) {
			flags.push(alignStr);
		} else {
			// Map common alignment values
			switch (alignStr.toLowerCase()) {
				case "center":
					flags.push("wx.ALIGN_CENTER");
					break;
				case "left":
					flags.push("wx.ALIGN_LEFT");
					break;
				case "right":
					flags.push("wx.ALIGN_RIGHT");
					break;
				case "top":
					flags.push("wx.ALIGN_TOP");
					break;
				case "bottom":
					flags.push("wx.ALIGN_BOTTOM");
					break;
				case "center_vertical":
					flags.push("wx.ALIGN_CENTER_VERTICAL");
					break;
				case "center_horizontal":
					flags.push("wx.ALIGN_CENTER_HORIZONTAL");
					break;
			}
		}
	}

	// Shaped flag for maintaining aspect ratio
	if (widget.props.aspectRatio || widget.type === "image") {
		flags.push("wx.SHAPED");
	}

	// Fixed size flag
	if (widget.props.fixedSize || (widget.size?.width && widget.size?.height && !flags.includes("wx.EXPAND"))) {
		flags.push("wx.FIXED_MINSIZE");
	}

	return flags;
}

/**
 * Get proportion for sizer (0 = fixed size, 1+ = grows proportionally)
 */
function getSizerProportion(widget: Widget): number {
	// Use framework-specific sizerProportion property first
	if (widget.props.sizerProportion !== undefined) {
		return Number(widget.props.sizerProportion);
	}

	// Fallback to generic proportion
	if (widget.props.proportion !== undefined) {
		return Number(widget.props.proportion);
	}

	// Auto-determine based on widget type
	if (["textarea", "treeview", "canvas", "scrollframe"].includes(widget.type)) {
		return 1;  // Should grow to fill available space
	}

	// Check layout fill setting
	if (widget.layout?.type === "pack" && (widget.layout.fill === "both" || widget.layout.fill === "y")) {
		return 1;
	}

	return 0;  // Fixed size by default
}

/**
 * Determine if we should use GridBagSizer for complex layouts
 */
function shouldUseGridBagSizer(widgets: Widget[]): boolean {
	// Use GridBagSizer if any widgets have grid layout with row/column span
	return widgets.some(w =>
		w.layout?.type === "grid" &&
		((w.layout.rowspan ?? 1) > 1 || (w.layout.columnspan ?? 1) > 1)
	);
}

/**
 * Generate specialized widget code for wxPython
 */
function generateSpecializedWidget(widget: Widget, indent: string = "        "): string[] {
	const widgetName = widget.name || widget.id;
	const lines: string[] = [];

	switch (widget.type) {
		case "messagebox":
			// wxPython message boxes are shown with wx.MessageBox function
			lines.push(`${indent}# Message Dialog: ${widgetName}`);
			lines.push(`${indent}# Note: Message dialogs are shown with wx.MessageBox, not created as widgets`);
			const style = widget.props.style || "wx.OK | wx.ICON_INFORMATION";
			lines.push(`${indent}# Example: wx.MessageBox("${escapePyString(String(widget.props.message || "Your message here"))}", "${escapePyString(String(widget.props.title || "Message"))}", ${style})`);
			break;

		case "statusbar":
			// StatusBar is attached to the frame, not added to sizer
			lines.push(`${indent}# Status Bar: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = self.CreateStatusBar(${widget.props.fields || 1})`);
			lines.push(`${indent}self.${widgetName}.SetStatusText("${escapePyString(String(widget.props.text || "Ready"))}", 0)`);
			break;

		case "hyperlink":
			// wxPython has wx.adv.HyperlinkCtrl
			lines.push(`${indent}# Hyperlink: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = wx.adv.HyperlinkCtrl(`);
			lines.push(`${indent}    panel, wx.ID_ANY,`);
			lines.push(`${indent}    label="${escapePyString(String(widget.props.label || "Click here"))}",`);
			lines.push(`${indent}    url="${escapePyString(String(widget.props.url || "https://example.com"))}",`);
			lines.push(`${indent}    pos=wx.DefaultPosition,`);

			const hSize = widget.size?.width && widget.size?.height
				? `(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)})`
				: "wx.DefaultSize";
			lines.push(`${indent}    size=${hSize}`);
			lines.push(`${indent})`);
			break;

		case "led":
			// LED indicator using wx.Panel with custom paint
			lines.push(`${indent}# LED Indicator: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = wx.Panel(panel, wx.ID_ANY, pos=wx.DefaultPosition,`);

			const ledSize = widget.size?.width && widget.size?.height
				? `(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)})`
				: "(24, 24)";
			lines.push(`${indent}    size=${ledSize})`);
			lines.push(`${indent}self.${widgetName}.state = ${String(widget.props.state) === "true" || String(widget.props.state) === "True" ? "True" : "False"}`);
			lines.push(`${indent}self.${widgetName}.on_color = "${escapePyString(String(widget.props.onColor || "#00FF00"))}"`);
			lines.push(`${indent}self.${widgetName}.off_color = "${escapePyString(String(widget.props.offColor || "#808080"))}"`);
			lines.push(`${indent}self.${widgetName}.Bind(wx.EVT_PAINT, self.on_${widgetName}_paint)`);
			break;

		case "chart":
			// Chart using wx.Panel with custom paint (would use wx.lib.plot in real implementation)
			lines.push(`${indent}# Chart: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = wx.Panel(panel, wx.ID_ANY, pos=wx.DefaultPosition,`);

			const chartSize = widget.size?.width && widget.size?.height
				? `(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)})`
				: "(400, 300)";
			lines.push(`${indent}    size=${chartSize}, style=wx.BORDER_SIMPLE)`);
			lines.push(`${indent}self.${widgetName}.chart_type = "${escapePyString(String(widget.props.chartType || "line"))}"`);
			lines.push(`${indent}self.${widgetName}.title = "${escapePyString(String(widget.props.title || "Chart Title"))}"`);
			lines.push(`${indent}self.${widgetName}.Bind(wx.EVT_PAINT, self.on_${widgetName}_paint)`);
			lines.push(`${indent}# Note: Use wx.lib.plot for actual chart rendering`);
			break;

		case "timer":
			// wxPython Timer
			lines.push(`${indent}# Timer: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = wx.Timer(self)`);
			lines.push(`${indent}self.Bind(wx.EVT_TIMER, self.on_${widgetName}_event, self.${widgetName})`);
			if (widget.props.enabled) {
				lines.push(`${indent}self.${widgetName}.Start(${widget.props.interval || 1000})  # Interval in milliseconds`);
			} else {
				lines.push(`${indent}# Timer is disabled. Start with: self.${widgetName}.Start(${widget.props.interval || 1000})`);
			}
			break;

		case "separator":
			const orientation = widget.props.orientation || "horizontal";
			const sepStyle = orientation === "horizontal" ? "wx.LI_HORIZONTAL" : "wx.LI_VERTICAL";
			lines.push(`${indent}# Separator: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = wx.StaticLine(panel, wx.ID_ANY,`);
			lines.push(`${indent}    pos=wx.DefaultPosition, size=wx.DefaultSize,`);
			lines.push(`${indent}    style=${sepStyle})`);
			// NOTE: no inline sizer.Add here — this generator uses absolute
			// positioning (SetPosition), so no `sizer` variable exists. Sizer
			// placement (when used) is handled by the shared layout path below.
			break;

		case "webview":
			lines.push(`${indent}# WebView: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = wx.html2.WebView.New(panel, wx.ID_ANY)`);
			lines.push(`${indent}self.${widgetName}.LoadURL("${escapePyString(String(widget.props.url || "https://www.example.com"))}")`);
			break;

		case "calendar": {
			const calW = Math.round(widget.size?.width || 250);
			const calH = Math.round(widget.size?.height || 200);
			lines.push(`${indent}# Calendar: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = wx.adv.CalendarCtrl(panel, wx.ID_ANY,`);
			lines.push(`${indent}    pos=wx.DefaultPosition, size=(${calW}, ${calH}),`);
			lines.push(`${indent}    style=wx.adv.CAL_SHOW_HOLIDAYS | wx.adv.CAL_SHOW_SURROUNDING_WEEKS)`);
			// Ensure the calendar uses its best size if default is too small
			lines.push(`${indent}self.${widgetName}.SetSize(self.${widgetName}.GetBestSize())`);
			break;
		}

		case "activityindicator":
			lines.push(`${indent}# Activity Indicator (Gauge in pulse mode): ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = wx.Gauge(panel, wx.ID_ANY, range=100,`);
			lines.push(`${indent}    pos=wx.DefaultPosition, size=wx.DefaultSize,`);
			lines.push(`${indent}    style=wx.GA_HORIZONTAL)`);
			if (widget.props.running !== false) {
				lines.push(`${indent}# Use wx.Timer to continuously pulse the gauge`);
				lines.push(`${indent}self.${widgetName}_timer = wx.Timer(self)`);
				lines.push(`${indent}self.Bind(wx.EVT_TIMER, lambda e: self.${widgetName}.Pulse(), self.${widgetName}_timer)`);
				lines.push(`${indent}self.${widgetName}_timer.Start(50)  # Pulse every 50ms`);
			}
			break;

		case "table": {
			// Table using wx.grid.Grid
			const columnsStr = (widget.props.columns as string || "Name,Value");
			const tableColumns = columnsStr.split(",").map((s: string) => s.trim()).filter((s: string) => s);
			const numCols = tableColumns.length || 2;
			const numRows = (widget.props.rows as number) ?? 10;
			lines.push(`${indent}# Table: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = wx.grid.Grid(panel, wx.ID_ANY,`);
			lines.push(`${indent}    pos=wx.DefaultPosition, size=wx.DefaultSize)`);
			lines.push(`${indent}self.${widgetName}.CreateGrid(${numRows}, ${numCols})  # ${numRows} rows, ${numCols} columns`);
			tableColumns.forEach((col: string, i: number) => {
				lines.push(`${indent}self.${widgetName}.SetColLabelValue(${i}, "${escapePyString(col)}")`);
			});
			lines.push(`${indent}self.${widgetName}.AutoSizeColumns()`);
			// Apply editable property (wx.grid.Grid is editable by default)
			if (widget.props.editable === false) {
				lines.push(`${indent}self.${widgetName}.EnableEditing(False)`);
			}
			break;
		}

		case "menubar": {
			// wxPython MenuBar - attached to Frame via SetMenuBar(), not a panel child
			const menus = ((widget.props.menus as string) || "File,Edit,Help").split(",").map((s: string) => s.trim()).filter(Boolean);
			lines.push(`${indent}# Menu Bar: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = wx.MenuBar()`);
			menus.forEach((menu: string) => {
				const menuVar = menu.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "menu";
				lines.push(`${indent}self.${widgetName}_${menuVar} = wx.Menu()`);
				lines.push(`${indent}self.${widgetName}_${menuVar}.Append(wx.ID_ANY, "Item 1")`);
				lines.push(`${indent}self.${widgetName}_${menuVar}.Append(wx.ID_ANY, "Item 2")`);
				lines.push(`${indent}self.${widgetName}.Append(self.${widgetName}_${menuVar}, "${escapePyString(menu)}")`);
			});
			lines.push(`${indent}self.SetMenuBar(self.${widgetName})`);
			break;
		}

		case "toolbar": {
			// wxPython ToolBar - must be created via CreateToolBar() on the Frame
			const toolbarItemsStr = (widget.props.toolbarItems as string) || "New,Open,Save";
			const toolbarItems2 = toolbarItemsStr.split(",").map((s: string) => s.trim());
			lines.push(`${indent}# Toolbar: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = self.CreateToolBar()`);
			toolbarItems2.forEach((item: string) => {
				if (item === "|") {
					lines.push(`${indent}self.${widgetName}.AddSeparator()`);
				} else {
					const handlerName2 = `on_${widgetName}_${item.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;
					lines.push(`${indent}self.${widgetName}_${item.toLowerCase().replace(/[^a-z0-9]/g, "_")}_id = wx.NewIdRef()`);
					lines.push(`${indent}self.${widgetName}.AddTool(self.${widgetName}_${item.toLowerCase().replace(/[^a-z0-9]/g, "_")}_id, "${escapePyString(item)}", wx.Bitmap(16, 16))`);
					lines.push(`${indent}self.Bind(wx.EVT_TOOL, self.${handlerName2}, id=self.${widgetName}_${item.toLowerCase().replace(/[^a-z0-9]/g, "_")}_id)`);
				}
			});
			lines.push(`${indent}self.${widgetName}.Realize()`);
			break;
		}

		case "panedwindow": {
			// wxPython SplitterWindow with two panels
			const orientStr = (widget.props.orient as string) || (widget.props.orientation as string) || "horizontal";
			const splitMethod = orientStr === "vertical" ? "SplitVertically" : "SplitHorizontally";
			const sashPos = Math.floor((widget.size?.width || 200) / 2);
			lines.push(`${indent}# Paned Window: ${widgetName}`);
			lines.push(`${indent}self.${widgetName} = wx.SplitterWindow(panel, wx.ID_ANY,`);
			lines.push(`${indent}    pos=wx.DefaultPosition, size=(${Math.round(widget.size?.width || 400)}, ${Math.round(widget.size?.height || 300)}))`);
			lines.push(`${indent}self.${widgetName}_pane1 = wx.Panel(self.${widgetName})`);
			lines.push(`${indent}self.${widgetName}_pane2 = wx.Panel(self.${widgetName})`);
			lines.push(`${indent}self.${widgetName}.${splitMethod}(self.${widgetName}_pane1, self.${widgetName}_pane2, ${sashPos})`);
			break;
		}

		case "doublespinbox": {
			const dsbFrom = num(widget.props.from, 0);
			const dsbTo = num(widget.props.to, 100);
			const dsbVal = num(widget.props.value, 0);
			const dsbStep = num(widget.props.singleStep, 0.1);
			const dsbW = Math.round(widget.size?.width ?? 120);
			const dsbH = Math.round(widget.size?.height ?? 30);
			lines.push(`${indent}self.${widgetName} = wx.SpinCtrlDouble(panel, wx.ID_ANY, min=${dsbFrom}, max=${dsbTo}, initial=${dsbVal}, inc=${dsbStep}, pos=wx.DefaultPosition, size=(${dsbW}, ${dsbH}))`); 
			break;
		}

		case "passwordinput": {
			const piW = Math.round(widget.size?.width ?? 150);
			const piH = Math.round(widget.size?.height ?? 28);
			lines.push(`${indent}self.${widgetName} = wx.TextCtrl(panel, wx.ID_ANY, style=wx.TE_PASSWORD, pos=wx.DefaultPosition, size=(${piW}, ${piH}))`);
			if (widget.props.placeholder) {
				lines.push(`${indent}self.${widgetName}.SetHint("${escapePyString(String(widget.props.placeholder))}")`);
			}
			break;
		}

		case "radiobox": {
			const rbLabel = String(widget.props.text || "Options");
			const rbChoices = String(widget.props.choices || "Option 1,Option 2,Option 3").split(",").map((s: string) => s.trim());
			const rbSelected = Number(widget.props.selected ?? 0);
			const rbStyle = (widget.props.orientation === "horizontal") ? "wx.RA_SPECIFY_COLS" : "wx.RA_SPECIFY_ROWS";
			const rbW = Math.round(widget.size?.width ?? 200);
			const rbH = Math.round(widget.size?.height ?? 80);
			lines.push(`${indent}self.${widgetName} = wx.RadioBox(panel, wx.ID_ANY, label="${escapePyString(rbLabel)}", choices=[${rbChoices.map((c: string) => `"${escapePyString(c)}"`).join(", ")}], majorDimension=1, style=${rbStyle}, pos=wx.DefaultPosition, size=(${rbW}, ${rbH}))`);
			lines.push(`${indent}self.${widgetName}.SetSelection(${rbSelected})`);
			break;
		}

		case "checklistbox": {
			const clbItems = String(widget.props.items || "Item 1,Item 2,Item 3").split(",").map((s: string) => s.trim());
			const clbW = Math.round(widget.size?.width ?? 150);
			const clbH = Math.round(widget.size?.height ?? 120);
			lines.push(`${indent}self.${widgetName} = wx.CheckListBox(panel, wx.ID_ANY, choices=[${clbItems.map((c: string) => `"${escapePyString(c)}"`).join(", ")}], pos=wx.DefaultPosition, size=(${clbW}, ${clbH}))`);
			break;
		}

		case "collapsiblepane": {
			const cpLabel = String(widget.props.text || "Collapsible Section");
			const cpCollapsed = widget.props.collapsed === true;
			const cpW = Math.round(widget.size?.width ?? 200);
			const cpH = Math.round(widget.size?.height ?? 60);
			lines.push(`${indent}self.${widgetName} = wx.CollapsiblePane(panel, wx.ID_ANY, label="${escapePyString(cpLabel)}", pos=wx.DefaultPosition, size=(${cpW}, ${cpH}), style=wx.CP_DEFAULT_STYLE)`);
			if (cpCollapsed) {
				lines.push(`${indent}self.${widgetName}.Collapse(True)`);
			}
			break;
		}

		case "fontpicker": {
			const fpW = Math.round(widget.size?.width ?? 200);
			const fpH = Math.round(widget.size?.height ?? 30);
			lines.push(`${indent}self.${widgetName} = wx.FontPickerCtrl(panel, wx.ID_ANY, pos=wx.DefaultPosition, size=(${fpW}, ${fpH}), style=wx.FNTP_DEFAULT_STYLE)`);
			break;
		}

		case "searchctrl": {
			const scVal = String(widget.props.text || "");
			const scCancel = widget.props.cancelButtonShown !== false;
			const scW = Math.round(widget.size?.width ?? 200);
			const scH = Math.round(widget.size?.height ?? 28);
			lines.push(`${indent}self.${widgetName} = wx.SearchCtrl(panel, wx.ID_ANY, value="${escapePyString(scVal)}", pos=wx.DefaultPosition, size=(${scW}, ${scH}))`);
			lines.push(`${indent}self.${widgetName}.ShowSearchButton(True)`);
			lines.push(`${indent}self.${widgetName}.ShowCancelButton(${scCancel ? "True" : "False"})`);
			break;
		}

		case "plaintextedit": {
			const pteText = String(widget.props.text || "");
			const pteW = Math.round(widget.size?.width ?? 300);
			const pteH = Math.round(widget.size?.height ?? 200);
			lines.push(`${indent}self.${widgetName} = wx.richtext.RichTextCtrl(panel, wx.ID_ANY, value="${escapePyString(pteText)}", pos=wx.DefaultPosition, size=(${pteW}, ${pteH}), style=wx.VSCROLL | wx.HSCROLL | wx.NO_BORDER | wx.WANTS_CHARS)`);
			if (widget.props.readOnly === true) {
				lines.push(`${indent}self.${widgetName}.SetEditable(False)`);
			}
			break;
		}

		case "systemtrayicon": {
			const stiTooltip = String(widget.props.tooltip || "Application");
			lines.push(`${indent}self.${widgetName} = wx.adv.TaskBarIcon()`);
			lines.push(`${indent}self.${widgetName}.SetIcon(wx.NullIcon, "${escapePyString(stiTooltip)}")`);
			break;
		}

		default:
			return [`${indent}# WARNING: Widget type '${widget.type}' is not supported by wxPython`];
	}

	return lines;
}

/**
 * Look up the correct wx event type for a handler name.
 * Returns null if the event is not bindable (N/A, Custom, etc.).
 */
function getWxEventForHandler(
	handlerName: string,
	widgetName: string
): string | null {
	const suffix = handlerName.replace(`on_${widgetName}_`, '');
	const key = `on_${suffix}`;
	const entry = wxPythonEventMap[key];
	if (!entry) return null;
	if (entry.eventType.startsWith("N/A") || entry.eventType.startsWith("Custom")) {
		return null;
	}
	return entry.eventType;
}

/**
 * Generate wxPython code
 */
export function generateWxPythonCode(
	widgets: Widget[],
	options: GeneratorOptions
): string {
	widgets = normalizeWidgetNames(widgets);
	const lines: string[] = [];

	// Header comment
	lines.push('"""');
	lines.push(`${options.windowTitle}`);
	lines.push("");
	lines.push("wxPython Application");
	lines.push("Install: pip install wxPython");
	lines.push('"""');
	lines.push("# ruff: noqa: F401, E402");
	lines.push("");

	// Imports
	lines.push("import wx");

	// Conditional imports based on widgets used
	const needsAdv = widgets.some(w => ["datepicker", "timepicker", "hyperlink", "calendar", "systemtrayicon"].includes(w.type));
	const needsGrid = widgets.some(w => w.type === "table");
	const needsHtml2 = widgets.some(w => w.type === "webview");
	const needsRichText = widgets.some(w => w.type === "plaintextedit");
	const needsWebbrowser = widgets.some(w => w.type === "hyperlink") ||
		widgets.some(w => w.events && Object.values(w.events).some(code => code && code.includes("webbrowser")));

	if (needsAdv) {
		lines.push("import wx.adv");
	}
	if (needsGrid) {
		lines.push("import wx.grid");
	}
	if (needsHtml2) {
		lines.push("import wx.html2");
	}
	if (needsWebbrowser) {
		lines.push("import webbrowser");
	}
	if (needsRichText) {
		lines.push("import wx.richtext");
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

	// Main frame class
	if (options.isMainForm === false) {
		lines.push(`class ${options.className}(wx.Dialog):`);
		lines.push("    def __init__(self, parent):");
		lines.push(`        super().__init__(parent, title="${escapePyString(options.windowTitle)}", `);
		lines.push(`                         size=(${options.windowSize.width}, ${options.windowSize.height}))`);
	} else {
		lines.push(`class ${options.className}(wx.Frame):`);
		lines.push("    def __init__(self, parent):");
		lines.push(`        super().__init__(parent, title="${escapePyString(options.windowTitle)}", `);
		lines.push(`                         size=(${options.windowSize.width}, ${options.windowSize.height}))`);
	}
	lines.push("        ");

	// Create main panel
	lines.push("        # Create main panel");
	lines.push("        panel = wx.Panel(self)");
	lines.push("        ");
	lines.push("        # @NgPyForge:widget-begin");

	// Track sizer insertion point - only emit sizer code if widgets actually use it
	const sizerInsertIndex = lines.length;
	let sizerHasChildren = false;

	// Generate widgets
	if (widgets.length > 0) {
		lines.push("        # Create widgets");
		lines.push("");

		for (const widget of widgets) {
			const widgetName = widget.name || widget.id;

			// Check if widget is supported in wxPython
			if (!isWidgetSupported("wxpython", widget.type as any)) {
				lines.push(`        # Warning: ${widget.type} is not supported in wxPython`);
				const capability = getWidgetCapability("wxpython", widget.type as any);
				if (capability?.alternativeWidget) {
					lines.push(`        # Alternative: ${capability.alternativeWidget}`);
				}
				lines.push("");
				continue;
			}

			// Skip widgets that require wx.Frame methods when on a Dialog
			const frameOnlyWidgets = ["statusbar", "toolbar", "menubar"];
			if (options.isMainForm === false && frameOnlyWidgets.includes(widget.type)) {
				lines.push(`        # ${widget.type} is not supported on Dialog forms (requires wx.Frame)`);
				lines.push("");
				continue;
			}

			// Handle specialized widgets
			const specializedWidgets = ["messagebox", "statusbar", "hyperlink", "led", "chart", "timer", "webview", "calendar", "activityindicator", "table", "menubar", "toolbar", "panedwindow", "separator", "doublespinbox", "passwordinput", "radiobox", "checklistbox", "collapsiblepane", "fontpicker", "searchctrl", "plaintextedit", "systemtrayicon"];
			if (specializedWidgets.includes(widget.type)) {
				const specializedLines = generateSpecializedWidget(widget, "        ");
				lines.push(...specializedLines);

				// For visual specialized widgets: apply absolute positioning or add to sizer
				const visualSpecialized = ["hyperlink", "led", "chart", "webview", "calendar", "activityindicator", "table", "panedwindow", "separator", "doublespinbox", "passwordinput", "radiobox", "checklistbox", "collapsiblepane", "fontpicker", "searchctrl", "plaintextedit"];
				if (visualSpecialized.includes(widget.type)) {
					if (widget.layout?.type === "place" && widget.layout.x !== undefined && widget.layout.y !== undefined) {
						lines.push(`        self.${widgetName}.SetPosition(wx.Point(${Math.round(widget.layout.x)}, ${Math.round(widget.layout.y)}))`);
					} else {
						const flags = generateSizerFlags(widget);
						const proportion = getSizerProportion(widget);
						const border = widget.props.sizerBorder ?? widget.props.padding ?? widget.props.margin ?? 5;
						lines.push(`        sizer.Add(self.${widgetName}, ${proportion}, ${flags.join(" | ")}, ${border})`);
						sizerHasChildren = true;
					}
				}
				lines.push("");
				continue;
			}

			const wxClass = mapWidgetToWxClass(widget.type);
			const style = generateWxStyle(widget);

			// Regular widget initialization
				const params: string[] = ["panel"];  // Parent
				params.push("wx.ID_ANY");

				// Label/Text (for widgets that support it)
				if (widget.props.text && ["button", "label", "checkbox", "radio", "toggle"].includes(widget.type)) {
					params.push(`label="${escapePyString(String(widget.props.text))}"`);
				}

				// Value parameter for some widgets
				if (widget.type === "entry" && widget.props.value) {
					params.push(`value="${escapePyString(String(widget.props.value))}"`);
				}

				// Initial colour for ColourPickerCtrl
				if (widget.type === "colorpicker") {
					const initColor = widget.props.initialColor || widget.props.defaultColor;
					if (initColor) {
						params.push(`colour=wx.Colour("${initColor}")`);
					}
				}

				// Position
				if (widget.layout?.type === "place" && widget.layout.x !== undefined && widget.layout.y !== undefined) {
					params.push(`pos=(${Math.round(widget.layout.x)}, ${Math.round(widget.layout.y)})`);
				} else {
					params.push("pos=wx.DefaultPosition");
				}

				// Size
				if (widget.size?.width || widget.size?.height) {
					const w = Math.round(widget.size.width) || -1;
					const h = Math.round(widget.size.height) || -1;
					params.push(`size=(${w}, ${h})`);
				} else {
					params.push("size=wx.DefaultSize");
				}

				// Style
				if (style !== "0") {
					params.push(`style=${style}`);
				}

				lines.push(`        self.${widgetName} = ${wxClass}(${params.join(", ")})`);

			// Set widget properties after creation
			if (widget.props.placeholder && ["entry", "textarea"].includes(widget.type)) {
				lines.push(`        self.${widgetName}.SetHint("${escapePyString(String(widget.props.placeholder))}")`);
			}

			if (widget.props.bgColor || widget.props.backgroundColor) {
				const color = String(widget.props.bgColor || widget.props.backgroundColor);
				// Skip "transparent" — not a valid wxPython colour
				if (color !== "transparent") {
					lines.push(`        self.${widgetName}.SetBackgroundColour(wx.Colour("${color}"))`);
				}
			}

			if (widget.props.fgColor || widget.props.foregroundColor) {
				const color = String(widget.props.fgColor || widget.props.foregroundColor);
				if (color !== "transparent") {
					lines.push(`        self.${widgetName}.SetForegroundColour(wx.Colour("${color}"))`);
				}
			}

			// Font — skip when set to "Default" (use system font)
			if (widget.props.font && String(widget.props.font) !== "Default") {
				const fontSize = widget.props.fontSize || 10;
				const fontFamily = mapWxFontFamily(String(widget.props.font));
				const fontWeight = String(widget.props.fontWeight) === "bold" ? "wx.FONTWEIGHT_BOLD" : "wx.FONTWEIGHT_NORMAL";
				lines.push(`        font = wx.Font(${fontSize}, ${fontFamily}, wx.FONTSTYLE_NORMAL, ${fontWeight})`);
				lines.push(`        self.${widgetName}.SetFont(font)`);
			}

			if (widget.props.enabled === false) {
				lines.push(`        self.${widgetName}.Enable(False)`);
			}

			// Widget-specific properties
			switch (widget.type) {
				case "combobox":
				case "listbox": {
					// values may be a comma-separated string or an array
					const rawVals = widget.props.values || widget.props.items;
					const rawValsStr = String(rawVals || "Option 1,Option 2,Option 3");
					const wxComboValues: string[] = Array.isArray(rawVals)
						? (rawVals as string[])
						: rawValsStr.split(",").map((s: string) => s.trim()).filter(Boolean);
					wxComboValues.forEach((val: string) => {
						lines.push(`        self.${widgetName}.Append("${escapePyString(val)}")`);
					});
					if (widget.props.selectedIndex !== undefined) {
						lines.push(`        self.${widgetName}.SetSelection(${widget.props.selectedIndex})`);
					}
					// AUTO-GENERATED properties (style handled by generateWxStyle → constructor)
					const wxComboGenericProps = generateWxProperties(widget, widgetName, "        ", ['values', 'items', 'font', 'fontSize', 'style']);
					lines.push(...wxComboGenericProps);
					break;
				}

				case "slider": {
					// Support both generic (from/to/min/max) and wxpython-specific (minValue/maxValue) prop names
					const sliderMin = widget.props.minValue ?? widget.props.min ?? widget.props.from;
					const sliderMax = widget.props.maxValue ?? widget.props.max ?? widget.props.to;
					if (sliderMin !== undefined) {
						lines.push(`        self.${widgetName}.SetMin(${num(sliderMin, 0)})`);
					}
					if (sliderMax !== undefined) {
						lines.push(`        self.${widgetName}.SetMax(${num(sliderMax, 100)})`);
					}
					if (widget.props.value !== undefined) {
						lines.push(`        self.${widgetName}.SetValue(${num(widget.props.value, 0)})`);
					}
					// AUTO-GENERATED properties
					const sliderGenericProps = generateWxProperties(widget, widgetName, "        ", ['orient', 'from', 'to', 'minValue', 'maxValue', 'style', 'value']);
					lines.push(...sliderGenericProps);
					break;
				}

				case "spinbox": {
					// Support both generic (from/to/min/max) and wxpython-specific (min/max/initial) prop names
					const spinMin = widget.props.min ?? widget.props.from;
					const spinMax = widget.props.max ?? widget.props.to;
					const spinInitial = widget.props.initial ?? widget.props.value;
					if (spinMin !== undefined) {
						lines.push(`        self.${widgetName}.SetMin(${num(spinMin, 0)})`);
					}
					if (spinMax !== undefined) {
						lines.push(`        self.${widgetName}.SetMax(${num(spinMax, 100)})`);
					}
					if (spinInitial !== undefined) {
						lines.push(`        self.${widgetName}.SetValue(${num(spinInitial, 0)})`);
					}
					// AUTO-GENERATED properties
					const spinboxGenericProps = generateWxProperties(widget, widgetName, "        ", ['from', 'to', 'increment', 'min', 'max', 'initial', 'value']);
					lines.push(...spinboxGenericProps);
					break;
				}

				case "progressbar":
					if (widget.props.max !== undefined) {
						lines.push(`        self.${widgetName}.SetRange(${num(widget.props.max, 100)})`);
					}
					if (widget.props.value !== undefined) {
						lines.push(`        self.${widgetName}.SetValue(${num(widget.props.value, 0)})`);
					}
					// AUTO-GENERATED properties
					const progressbarGenericProps = generateWxProperties(widget, widgetName, "        ", ['maximum']);
					lines.push(...progressbarGenericProps);
					break;

				case "checkbox":
				case "toggle":
					if (widget.props.checked || widget.props.value) {
						lines.push(`        self.${widgetName}.SetValue(True)`);
					}
					// AUTO-GENERATED properties
					const checkboxGenericProps = generateWxProperties(widget, widgetName, "        ", ['text', 'command', 'variable']);
					lines.push(...checkboxGenericProps);
					break;

				case "scrollframe":
					lines.push(`        self.${widgetName}.SetScrollRate(5, 5)`);
					// AUTO-GENERATED properties
					const scrollframeGenericProps = generateWxProperties(widget, widgetName, "        ", []);
					lines.push(...scrollframeGenericProps);
					break;

				case "image":
					if (widget.props.imageSrc || widget.props.image || widget.props.src) {
						const imgPath = widget.props.imageSrc || widget.props.image || widget.props.src;
						lines.push(`        try:`);
						lines.push(`            img = wx.Image("${imgPath}", wx.BITMAP_TYPE_ANY)`);
						lines.push(`            self.${widgetName}.SetBitmap(wx.Bitmap(img))`);
						lines.push(`        except:`);
						lines.push(`            print("Error loading image: ${imgPath}")`);
					}
					// AUTO-GENERATED properties
					const imageGenericProps = generateWxProperties(widget, widgetName, "        ", ['imageSrc']);
					lines.push(...imageGenericProps);
					break;

				case "canvas":
					lines.push(`        self.${widgetName}.Bind(wx.EVT_PAINT, self.on_${widgetName}_paint)`);
					// AUTO-GENERATED properties
					const canvasGenericProps = generateWxProperties(widget, widgetName, "        ", ['canvasBgColor']);
					lines.push(...canvasGenericProps);
					break;
				case "button": {
					// AUTO-GENERATED properties (style handled by constructor)
					const buttonGenericProps = generateWxProperties(widget, widgetName, "        ", ['text', 'font', 'fontSize', 'bgColor', 'fgColor', 'command', 'style']);
					lines.push(...buttonGenericProps);
					break;
				}
				case "label": {
					// AUTO-GENERATED properties (anchor/style handled by generateWxStyle → constructor)
					const labelGenericProps = generateWxProperties(widget, widgetName, "        ", ['text', 'font', 'fontSize', 'bgColor', 'fgColor', 'anchor', 'style']);
					lines.push(...labelGenericProps);
					break;
				}
				case "entry": {
					// AUTO-GENERATED properties (style handled by generateWxStyle → constructor)
					const entryGenericProps = generateWxProperties(widget, widgetName, "        ", ['font', 'fontSize', 'placeholder', 'show', 'style', 'value']);
					lines.push(...entryGenericProps);
					break;
				}
				case "textarea": {
					// AUTO-GENERATED properties (style handled by generateWxStyle → constructor)
					const textareaGenericProps = generateWxProperties(widget, widgetName, "        ", ['font', 'fontSize', 'style', 'value']);
					lines.push(...textareaGenericProps);
					break;
				}
				case "radio": {
					// AUTO-GENERATED properties
					const radioGenericProps = generateWxProperties(widget, widgetName, "        ", ['text', 'command', 'variable', 'value', 'style']);
					lines.push(...radioGenericProps);
					break;
				}
				case "frame": {
					// AUTO-GENERATED properties
					const frameGenericProps = generateWxProperties(widget, widgetName, "        ", ['bgColor', 'relief', 'style']);
					lines.push(...frameGenericProps);
					break;
				}
				case "treeview": {
					// wx.TreeCtrl requires AddRoot() before items can be added
					lines.push(`        root_${widgetName} = self.${widgetName}.AddRoot("Root")`);
					lines.push(`        self.${widgetName}.AppendItem(root_${widgetName}, "Item 1")`);
					lines.push(`        self.${widgetName}.AppendItem(root_${widgetName}, "Item 2")`);
					lines.push(`        self.${widgetName}.Expand(root_${widgetName})`);
					// AUTO-GENERATED properties
					const treeviewGenericProps = generateWxProperties(widget, widgetName, "        ", ['columns', 'heading', 'style']);
					lines.push(...treeviewGenericProps);
					break;
				}
				case "notebook": {
					// Add pages to notebook
					const tabsList = ((widget.props.tabs as string) || "Tab 1,Tab 2,Tab 3").split(",").map((s: string) => s.trim()).filter(Boolean);
					tabsList.forEach((tab: string, i: number) => {
						const tabVar = `${widgetName}_page${i + 1}`;
						lines.push(`        ${tabVar} = wx.Panel(self.${widgetName})`);
						lines.push(`        self.${widgetName}.AddPage(${tabVar}, "${escapePyString(tab)}")`);
					});
					// AUTO-GENERATED properties
					const notebookGenericProps = generateWxProperties(widget, widgetName, "        ", ['tabs']);
					lines.push(...notebookGenericProps);
					break;
				}
				case "filepicker": {
					// AUTO-GENERATED properties
					const filepickerGenericProps = generateWxProperties(widget, widgetName, "        ", ['placeholder', 'filetype']);
					lines.push(...filepickerGenericProps);
					break;
				}
				case "datepicker": {
					// AUTO-GENERATED properties
					const datepickerGenericProps = generateWxProperties(widget, widgetName, "        ", ['font', 'fontSize']);
					lines.push(...datepickerGenericProps);
					break;
				}
				case "timepicker": {
					// AUTO-GENERATED properties
					const timepickerGenericProps = generateWxProperties(widget, widgetName, "        ", ['font', 'fontSize']);
					lines.push(...timepickerGenericProps);
					break;
				}
				case "colorpicker": {
					// AUTO-GENERATED properties
					const colorpickerGenericProps = generateWxProperties(widget, widgetName, "        ", ['text', 'command']);
					lines.push(...colorpickerGenericProps);
					break;
				}
			}

			// Event bindings
			const eventTypeMap: Record<string, string> = {
				button: "wx.EVT_BUTTON",
				checkbox: "wx.EVT_CHECKBOX",
				radio: "wx.EVT_RADIOBUTTON",
				toggle: "wx.EVT_TOGGLEBUTTON",
				slider: "wx.EVT_SLIDER",
				combobox: "wx.EVT_COMBOBOX",
				listbox: "wx.EVT_LISTBOX",
				spinbox: "wx.EVT_SPINCTRL",
				entry: "wx.EVT_TEXT",
				textarea: "wx.EVT_TEXT",
				colorpicker: "wx.EVT_COLOURPICKER_CHANGED",
				datepicker: "wx.adv.EVT_DATE_CHANGED",
				timepicker: "wx.adv.EVT_TIME_CHANGED",
			};
			const eventType = eventTypeMap[widget.type];

			// Only create default event binding if the user has defined a command
			// prop (but NOT custom events). When custom events exist, they get
			// their own Bind calls below — emitting the default binding here
			// would reference on_${widgetName}_event which is never defined
			// (the handler generator skips it when custom events are present).
			const hasWxCommand = widget.props.command && String(widget.props.command).trim();
			const hasWxEvents = widget.events && Object.keys(widget.events).length > 0;
			if (eventType && !["canvas", "image"].includes(widget.type) && hasWxCommand && !hasWxEvents) {
				lines.push(`        self.${widgetName}.Bind(${eventType}, self.on_${widgetName}_event)`);
			}

			// Emit Bind calls for widget.events using event map lookup
			if (widget.events) {
				Object.keys(widget.events).forEach((handlerName: string) => {
					const wxEvt = getWxEventForHandler(handlerName, widgetName);
					if (wxEvt) {
						lines.push(`        self.Bind(${wxEvt}, self.${handlerName}, source=self.${widgetName})`);
					}
				});
			}

			// For absolute positioning: call SetPosition() to guarantee position
			// regardless of sizer state on the panel
			if (widget.layout?.type === "place" && widget.layout.x !== undefined && widget.layout.y !== undefined) {
				lines.push(`        self.${widgetName}.SetPosition(wx.Point(${Math.round(widget.layout.x)}, ${Math.round(widget.layout.y)}))`);
			}

			// Add to sizer (if not using absolute positioning)
			if (widget.layout?.type !== "place") {
				const flags = generateSizerFlags(widget);
				const proportion = getSizerProportion(widget);
				// Use framework-specific sizerBorder property first
				const border = widget.props.sizerBorder ?? widget.props.padding ?? widget.props.margin ?? 5;

				// For GridBagSizer, add position information
				if (widget.layout?.type === "grid" && widget.layout.row !== undefined && widget.layout.column !== undefined) {
					const row = widget.layout.row;
					const col = widget.layout.column;
					const rowSpan = widget.layout.rowspan || 1;
					const colSpan = widget.layout.columnspan || 1;
					lines.push(`        # Grid position: row=${row}, col=${col}, rowspan=${rowSpan}, colspan=${colSpan}`);
					lines.push(`        sizer.Add(self.${widgetName}, ${proportion}, ${flags.join(" | ")}, ${border})`);
					sizerHasChildren = true;
					lines.push(`        # Note: For GridBagSizer, use: sizer.Add(self.${widgetName}, pos=(${row}, ${col}), span=(${rowSpan}, ${colSpan}), flag=${flags.join(" | ")}, border=${border})`);
				} else {
					lines.push(`        sizer.Add(self.${widgetName}, ${proportion}, ${flags.join(" | ")}, ${border})`);
					sizerHasChildren = true;
				}
			}

			lines.push("");
		}
	} else {
		lines.push("        # No widgets added yet");
		lines.push("        label = wx.StaticText(panel, wx.ID_ANY, 'Hello, wxPython!')");
		lines.push("        sizer.Add(label, 0, wx.ALL, 10)");
		sizerHasChildren = true;
		lines.push("");
	}

	// Insert sizer creation and setup only if widgets actually use it
	if (sizerHasChildren) {
		lines.splice(sizerInsertIndex, 0,
			"        # Create sizer for layout",
			"        sizer = wx.BoxSizer(wx.VERTICAL)",
			"        "
		);
		lines.push("        # Set sizer");
		lines.push("        panel.SetSizer(sizer)");
	}
	lines.push("        ");

	// Auto-install a default menu bar on main-form frames that don't have a
	// user-defined MenuBar widget. Without this, macOS shows only the app name
	// in the menu bar (no About / Quit items). The nested `_ngpf_about` closure
	// reads live metadata from the build-generated app_info.py and falls back
	// to the frame title when that module isn't present.
	const hasUserMenuBar = widgets.some((w) => w.type === "menubar");
	if (options.isMainForm !== false && !hasUserMenuBar) {
		lines.push("        # Default menu bar (auto-generated — add a MenuBar widget to customize)");
		lines.push("        self._ngpf_menubar = wx.MenuBar()");
		lines.push("        _ngpf_file_menu = wx.Menu()");
		lines.push('        _ngpf_file_menu.Append(wx.ID_EXIT, "&Quit\\tCtrl+Q")');
		lines.push("        _ngpf_help_menu = wx.Menu()");
		lines.push('        _ngpf_help_menu.Append(wx.ID_ABOUT, "&About")');
		lines.push('        self._ngpf_menubar.Append(_ngpf_file_menu, "&File")');
		lines.push('        self._ngpf_menubar.Append(_ngpf_help_menu, "&Help")');
		lines.push("        self.SetMenuBar(self._ngpf_menubar)");
		lines.push("");
		lines.push("        def _ngpf_about(event):");
		lines.push("            try:");
		lines.push("                from app_info import APP_NAME, VERSION, DESCRIPTION, AUTHOR, COPYRIGHT");
		lines.push("            except ImportError:");
		lines.push('                APP_NAME = self.GetTitle() or "Application"');
		lines.push('                VERSION = DESCRIPTION = AUTHOR = COPYRIGHT = ""');
		lines.push("            parts = [APP_NAME]");
		lines.push("            if VERSION:");
		lines.push('                parts.append(f"Version {VERSION}")');
		lines.push("            if DESCRIPTION:");
		lines.push("                parts.append(DESCRIPTION)");
		lines.push("            if AUTHOR:");
		lines.push("                parts.append(AUTHOR)");
		lines.push("            if COPYRIGHT:");
		lines.push("                parts.append(COPYRIGHT)");
		lines.push('            wx.MessageBox("\\n\\n".join(parts), f"About {APP_NAME}", wx.OK | wx.ICON_INFORMATION, self)');
		lines.push("");
		lines.push("        self.Bind(wx.EVT_MENU, lambda e: self.Close(True), id=wx.ID_EXIT)");
		lines.push("        self.Bind(wx.EVT_MENU, _ngpf_about, id=wx.ID_ABOUT)");
		lines.push("        ");
	}

	// Center and show
	lines.push("        # Center and show frame");
	lines.push("        self.Centre()");
	lines.push("        self.Show()");
	lines.push("        ");

	lines.push("        # @NgPyForge:widget-end");

	// MARKER: everything from here on is in the "user zone" — preserved on widget sync
	lines.push("    # @NgPyForge:user-section");

	// Event handlers
	const interactiveWidgets = widgets.filter(w =>
		["button", "checkbox", "toggle", "radio", "slider", "combobox",
		 "listbox", "spinbox", "entry", "textarea", "colorpicker", "datepicker",
		 "timepicker", "canvas", "treeview", "led", "chart", "timer"].includes(w.type)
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
			const basicTypes = ["button", "checkbox", "toggle", "radio", "slider", "combobox",
				"listbox", "spinbox", "entry", "textarea", "colorpicker", "datepicker", "timepicker"];
			if (basicTypes.includes(widget.type) && !hasCommand) {
				continue;
			}

			switch (widget.type) {
				case "button":
					lines.push(`    def on_${widgetName}_event(self, event):`);
					lines.push(`        """Handle ${widgetName} button click"""`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					} else {
						lines.push(`        wx.MessageBox('${widgetName} clicked!', 'Info', wx.OK | wx.ICON_INFORMATION)`);
					}
					lines.push("");
					break;

				case "checkbox":
					lines.push(`    def on_${widgetName}_event(self, event):`);
					lines.push(`        """Handle ${widgetName} checkbox toggle"""`);
					lines.push(`        is_checked = self.${widgetName}.GetValue()`);
					lines.push(`        print(f"${widgetName} is now: {'checked' if is_checked else 'unchecked'}")`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "toggle":
					lines.push(`    def on_${widgetName}_event(self, event):`);
					lines.push(`        """Handle ${widgetName} toggle button"""`);
					lines.push(`        is_pressed = self.${widgetName}.GetValue()`);
					lines.push(`        print(f"${widgetName} is now: {'pressed' if is_pressed else 'not pressed'}")`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "radio":
					lines.push(`    def on_${widgetName}_event(self, event):`);
					lines.push(`        """Handle ${widgetName} radio button selection"""`);
					lines.push(`        print(f"${widgetName} selected")`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "slider":
					lines.push(`    def on_${widgetName}_event(self, event):`);
					lines.push(`        """Handle ${widgetName} slider change"""`);
					lines.push(`        value = self.${widgetName}.GetValue()`);
					lines.push(`        print(f"${widgetName} value: {value}")`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "combobox":
					lines.push(`    def on_${widgetName}_event(self, event):`);
					lines.push(`        """Handle ${widgetName} selection change"""`);
					lines.push(`        selection = self.${widgetName}.GetStringSelection()`);
					lines.push(`        print(f"${widgetName} selected: {selection}")`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "listbox":
					lines.push(`    def on_${widgetName}_event(self, event):`);
					lines.push(`        """Handle ${widgetName} selection"""`);
					lines.push(`        selection = self.${widgetName}.GetStringSelection()`);
					lines.push(`        print(f"${widgetName} selected: {selection}")`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "spinbox":
					lines.push(`    def on_${widgetName}_event(self, event):`);
					lines.push(`        """Handle ${widgetName} value change"""`);
					lines.push(`        value = self.${widgetName}.GetValue()`);
					lines.push(`        print(f"${widgetName} value: {value}")`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "entry":
				case "textarea":
					lines.push(`    def on_${widgetName}_event(self, event):`);
					lines.push(`        """Handle ${widgetName} text change"""`);
					lines.push(`        text = self.${widgetName}.GetValue()`);
					lines.push(`        # Handle text change here`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "colorpicker":
					lines.push(`    def on_${widgetName}_event(self, event):`);
					lines.push(`        """Handle ${widgetName} color change"""`);
					lines.push(`        color = self.${widgetName}.GetColour()`);
					lines.push(`        print(f"${widgetName} color: {color.GetAsString()}")`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "datepicker":
				case "timepicker":
					lines.push(`    def on_${widgetName}_event(self, event):`);
					lines.push(`        """Handle ${widgetName} change"""`);
					lines.push(`        value = self.${widgetName}.GetValue()`);
					lines.push(`        print(f"${widgetName} value: {value}")`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;

				case "canvas":
					lines.push(`    def on_${widgetName}_paint(self, event):`);
					lines.push(`        """Handle ${widgetName} paint event"""`);
					lines.push(`        dc = wx.PaintDC(self.${widgetName})`);
					lines.push(`        dc.Clear()`);
					lines.push(`        # Add your drawing code here`);
					lines.push(`        # Example: dc.DrawLine(0, 0, 100, 100)`);
					lines.push("");
					break;

				case "led":
					lines.push(`    def on_${widgetName}_paint(self, event):`);
					lines.push(`        """Handle ${widgetName} LED paint event"""`);
					lines.push(`        dc = wx.PaintDC(self.${widgetName})`);
					lines.push(`        dc.Clear()`);
					lines.push(`        # Draw LED indicator`);
					lines.push(`        size = self.${widgetName}.GetSize()`);
					lines.push(`        radius = min(size.width, size.height) // 2 - 2`);
					lines.push(`        center_x, center_y = size.width // 2, size.height // 2`);
					lines.push(`        # Set color based on state`);
					lines.push(`        color = self.${widgetName}.on_color if self.${widgetName}.state else self.${widgetName}.off_color`);
					lines.push(`        dc.SetBrush(wx.Brush(color))`);
					lines.push(`        dc.SetPen(wx.Pen(wx.BLACK, 1))`);
					lines.push(`        dc.DrawCircle(center_x, center_y, radius)`);
					lines.push("");
					break;

				case "chart":
					lines.push(`    def on_${widgetName}_paint(self, event):`);
					lines.push(`        """Handle ${widgetName} chart paint event"""`);
					lines.push(`        dc = wx.PaintDC(self.${widgetName})`);
					lines.push(`        dc.Clear()`);
					lines.push(`        # Draw chart placeholder`);
					lines.push(`        dc.DrawText(f"Chart: {self.${widgetName}.title}", 10, 10)`);
					lines.push(`        dc.DrawText(f"Type: {self.${widgetName}.chart_type}", 10, 30)`);
					lines.push(`        # Use wx.lib.plot for actual chart rendering`);
					lines.push("");
					break;

				case "timer":
					lines.push(`    def on_${widgetName}_event(self, event):`);
					lines.push(`        """Handle ${widgetName} timer tick"""`);
					lines.push(`        print("Timer ${widgetName} tick")`);
					if (widget.props.command) {
						lines.push(`        pass  # TODO: ${widget.props.command}()`);
					}
					lines.push("");
					break;
			}
		}
	}
	// Generate toolbar event handlers (one per toolbar item)
	const toolbarWidgets = widgets.filter((w) => w.type === "toolbar");
	for (const tbWidget of toolbarWidgets) {
		const tbName = tbWidget.name || tbWidget.id;
		const tbItemsStr = (tbWidget.props.toolbarItems as string) || "New,Open,Save";
		const tbItems = tbItemsStr.split(",").map((s: string) => s.trim()).filter((s: string) => s && s !== "|");
		for (const item of tbItems) {
			const handlerName = `on_${tbName}_${item.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;
			lines.push(`    def ${handlerName}(self, event):`);
			lines.push(`        """Handle ${tbName} toolbar ${escapePyString(item)} action"""`);
			lines.push(`        pass`);
			lines.push("");
		}
	}

	// Generate menubar event handlers (one per menu group)
	const menubarWidgets = widgets.filter((w) => w.type === "menubar");
	for (const mbWidget of menubarWidgets) {
		const mbName = mbWidget.name || mbWidget.id;
		const menus = ((mbWidget.props.menus as string) || "File,Edit,Help").split(",").map((s: string) => s.trim());
		for (const menu of menus) {
			const menuKey = menu.toLowerCase().replace(/[^a-z0-9]/g, "_");
			lines.push(`    def on_${mbName}_${menuKey}_item(self, event):`);
			lines.push(`        """Handle ${mbName} ${escapePyString(menu)} menu item"""`);
			lines.push(`        pass`);
			lines.push("");
		}
	}

	// Generate stubs for widget.events custom handlers
	const wxEventHandlers = new Map<string, string>();
	widgets.forEach((widget: Widget) => {
		if (widget.events) {
			Object.keys(widget.events).forEach((handlerName: string) => {
				const handlerCode = widget.events![handlerName];
				wxEventHandlers.set(handlerName, handlerCode);
			});
		}
	});
	if (wxEventHandlers.size > 0) {
		lines.push("");
		lines.push("    # Custom event handlers from widget.events");
		wxEventHandlers.forEach((handlerCode: string, handlerName: string) => {
			// Insert the actual handler code from widget.events
			// The code is already formatted with proper indentation
			if (handlerCode && handlerCode.trim()) {
				// Detect whether the stored code already includes a `def` line
				// (prebuilt handlers do; user-typed body-only code does not).
				const hasDefLine = /^\s*(async\s+)?def\s+\w+\s*\(/m.test(handlerCode);

				if (hasDefLine) {
					// Split into lines and ensure proper indentation (4 spaces for class methods)
					const codeLines = handlerCode.split('\n');
					// Ensure wxPython handler has correct (self, event) signature
					if (codeLines[0] && /^\s*(?:async\s+)?def\s+\w+\(self\)\s*:/.test(codeLines[0])) {
						codeLines[0] = codeLines[0].replace(/\(self\)\s*:/, '(self, event):');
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
					lines.push(`    def ${handlerName}(self, event):`);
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
				lines.push(`    def ${handlerName}(self, event):`);
				lines.push(`        """Handle ${handlerName} event"""`);
				lines.push(`        pass`);
			}
			lines.push("");
		});
	}

	// Main entry point
	lines.push("");
	lines.push("");
	lines.push("def main():");
	lines.push("    app = wx.App()");
	if (options.isMainForm === false) {
		// Dialog needs a hidden Frame parent for standalone execution
		lines.push("    _frame = wx.Frame(None)");
		lines.push(`    dlg = ${options.className}(_frame)`);
		lines.push("    app.SetTopWindow(dlg)");
		lines.push("    dlg.Raise()");
		lines.push("    dlg.ShowModal()");
		lines.push("    dlg.Destroy()");
		lines.push("    _frame.Destroy()");
	} else {
		lines.push(`    frame = ${options.className}(None)`);
		// Explicit SetTopWindow + Raise() is required on macOS when launched as
		// a PyInstaller --windowed bundle: without it the process stays in the
		// background and the window never receives focus on first launch.
		lines.push("    app.SetTopWindow(frame)");
		lines.push("    frame.Raise()");
		lines.push("    frame.RequestUserAttention()");
		lines.push("    app.MainLoop()");
	}
	lines.push("");
	lines.push("");
	lines.push('if __name__ == "__main__":');
	lines.push("    main()");
	lines.push("");

	return lines.join("\n");
}
