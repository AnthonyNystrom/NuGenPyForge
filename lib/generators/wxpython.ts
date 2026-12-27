// wxPython code generator
import type { GeneratorOptions, Widget } from "@/lib/types";
import { region } from "@/lib/codeMerge";
import { getWidgetCapability, isWidgetSupported } from "@/lib/widgetCapabilities";
import { getPrimaryWxEvent, resolveWxEvent, wxPythonEventMap } from "@/lib/events/wxpython-events";
import { readableOn, withReadableText } from "./backdrop";
import { barsOf, liftBelow } from "./bars";
import { commandName, handlerMethod, normalizeWidgets } from "./handlers";
import { escapePyString } from "./propertyFormatter";
import { type Handler, handlerSection, indent } from "./sections";
import {
	backgroundOf,
	dataUrlPayload,
	docText,
	foregroundOf,
	hexColor,
	isTrue,
	list,
	menuEntries,
	menuItems,
	num,
	str,
	strList,
	widgetEvents,
} from "./values";

const HANDLER_PARAMS = "self, event";

/** Widgets that belong to the window rather than to its panel. */
const FRAME_ONLY = ["statusbar", "toolbar", "menubar"];
/** Widgets without a place in the layout. */
const NOT_IN_LAYOUT = [...FRAME_ONLY, "timer", "systemtrayicon"];

/** Events that must be passed on (Skip) for the control to keep working normally. */
const NEEDS_SKIP =
	/EVT_(LEFT|RIGHT|MIDDLE|MOUSEWHEEL|MOTION|ENTER_WINDOW|LEAVE_WINDOW|KEY|CHAR|SET_FOCUS|KILL_FOCUS|PAINT|ERASE_BACKGROUND|SIZE|MOVE|SCROLL|GRID_|HYPERLINK|MENU|TOOL|CLOSE|ACTIVATE|ICONIZE|MAXIMIZE|SHOW|TREE_KEY_DOWN)/;

/** Events of the window itself, or that menus and toolbars deliver to it. */
const WINDOW_LEVEL = /^wx\.EVT_(CLOSE|ACTIVATE|ICONIZE|MAXIMIZE|SHOW|MENU\w*)$/;

const FONT_FAMILIES: Record<string, string> = {
	Swiss: "wx.FONTFAMILY_SWISS",
	Roman: "wx.FONTFAMILY_ROMAN",
	Modern: "wx.FONTFAMILY_MODERN",
	Teletype: "wx.FONTFAMILY_TELETYPE",
	Decorative: "wx.FONTFAMILY_DECORATIVE",
	Script: "wx.FONTFAMILY_SCRIPT",
};
/** Size the designer shows for "Default"; wx then uses the platform's own font. */
const DEFAULT_FONT_SIZE = 10;

const CURSORS: Record<string, string> = {
	Hand: "wx.CURSOR_HAND",
	"Pointing Hand": "wx.CURSOR_HAND",
	Wait: "wx.CURSOR_WAIT",
	IBeam: "wx.CURSOR_IBEAM",
	Cross: "wx.CURSOR_CROSS",
};

/** Stock icons for common toolbar buttons. */
const TOOL_ART: Record<string, string> = {
	new: "wx.ART_NEW",
	open: "wx.ART_FILE_OPEN",
	save: "wx.ART_FILE_SAVE",
	cut: "wx.ART_CUT",
	copy: "wx.ART_COPY",
	paste: "wx.ART_PASTE",
	undo: "wx.ART_UNDO",
	redo: "wx.ART_REDO",
	delete: "wx.ART_DELETE",
	print: "wx.ART_PRINT",
	find: "wx.ART_FIND",
	help: "wx.ART_HELP",
	quit: "wx.ART_QUIT",
};

// ── Widgets ──────────────────────────────────────────────────────────────────

/** "wx.TE_LEFT|TE_READONLY" → "wx.TE_LEFT | wx.TE_READONLY"; null when it isn't a list of wx flags. */
function wxFlags(value: unknown): string | null {
	const flags = String(value ?? "")
		.split("|")
		.map((flag) => flag.trim())
		.filter(Boolean)
		.map((flag) => (flag.startsWith("wx.") ? flag : `wx.${flag}`));
	const valid = flags.length > 0 && flags.every((flag) => /^wx\.(adv\.)?[A-Z][A-Z0-9_]+$/.test(flag));
	return valid ? flags.join(" | ") : null;
}

function isVertical(widget: Widget): boolean {
	return String(widget.props.orientation ?? widget.props.orient).toLowerCase().startsWith("v");
}

function styleOf(widget: Widget): string | null {
	const { props } = widget;
	const chosen = wxFlags(props.style);
	const pick = (...flags: unknown[]) => flags.filter(Boolean).join(" | ") || null;

	switch (widget.type) {
		case "label":
			return pick(wxFlags(props.anchor), chosen !== wxFlags(props.anchor) && chosen);
		case "entry":
			return chosen ?? pick((props.show || props.password) && "wx.TE_PASSWORD", isTrue(props.readonly) && "wx.TE_READONLY");
		case "textarea":
			if (chosen) return chosen.includes("TE_MULTILINE") ? chosen : `wx.TE_MULTILINE | ${chosen}`;
			return pick("wx.TE_MULTILINE", isTrue(props.readonly) && "wx.TE_READONLY");
		case "slider":
			return chosen ?? `${isVertical(widget) ? "wx.SL_VERTICAL" : "wx.SL_HORIZONTAL"}${isVertical(widget) || widget.size.height >= 40 ? " | wx.SL_LABELS" : ""}`;
		case "progressbar":
			return chosen ?? (isVertical(widget) ? "wx.GA_VERTICAL" : "wx.GA_HORIZONTAL");
		case "separator":
			return chosen ?? (isVertical(widget) ? "wx.LI_VERTICAL" : "wx.LI_HORIZONTAL");
		case "combobox":
			return chosen ?? "wx.CB_READONLY";
		case "listbox":
			return chosen ?? (props.selectionMode === "multiple" ? "wx.LB_MULTIPLE" : "wx.LB_SINGLE");
		case "scrollframe":
			return chosen ?? "wx.VSCROLL | wx.HSCROLL";
		case "canvas":
			return "wx.BORDER_SIMPLE";
		case "datepicker":
			// Only Windows has the variant with arrows.
			if (chosen?.includes("DP_SPIN")) return 'wx.adv.DP_SPIN if wx.Platform == "__WXMSW__" else wx.adv.DP_DEFAULT';
			return chosen?.replace(/wx\.DP_/g, "wx.adv.DP_") ?? "wx.adv.DP_DEFAULT | wx.adv.DP_SHOWCENTURY";
		case "calendar":
			return chosen ?? "wx.adv.CAL_SHOW_HOLIDAYS | wx.adv.CAL_SHOW_SURROUNDING_WEEKS";
		case "filepicker": {
			// Earlier versions offered the flags of wx.FileDialog (FD_…).
			const flags = chosen?.replace(/wx\.FD_/g, "wx.FLP_").split(" | ").filter((f) => f !== "wx.FLP_MULTIPLE");
			return flags ? [...new Set([...flags, "wx.FLP_USE_TEXTCTRL"])].join(" | ") : null;
		}
		case "toolbar":
			return chosen;
		case "timepicker":
			return null; // it has a single style
		default:
			return chosen;
	}
}

interface Placement {
	/** `pos=(x, y)` for widgets placed by coordinates. */
	pos?: string;
	size?: string;
}

function placementOf(widget: Widget): Placement {
	const { layout, size } = widget;
	const width = Math.round(num(size?.width, 0));
	const height = Math.round(num(size?.height, 0));
	return {
		pos: layout?.type === "place" ? `pos=(${Math.round(num(layout.x, 0))}, ${Math.round(num(layout.y, 0))})` : undefined,
		size: width > 0 || height > 0 ? `size=(${width || -1}, ${height || -1})` : undefined,
	};
}

/** Lines that create the control and set what its constructor can't. */
function createWidget(widget: Widget, events: string[], startsRadioGroup: boolean): string[] {
	const { props } = widget;
	const self = `self.${widget.name}`;
	const { pos, size } = placementOf(widget);
	let style = styleOf(widget);
	if (events.includes("wx.EVT_TEXT_ENTER")) style = [style, "wx.TE_PROCESS_ENTER"].filter(Boolean).join(" | ");

	const make = (className: string, ...args: (string | null | undefined | false)[]) =>
		`${self} = ${className}(${["panel", ...args, pos, size, style && `style=${style}`].filter(Boolean).join(", ")})`;
	const label = `label=${str(props.text ?? props.label)}`;
	const text = str(props.value ?? props.text);
	const hint = props.placeholder ? [`${self}.SetHint(${str(props.placeholder)})`] : [];

	/** min, max and a value inside them; the native controls reject anything else. */
	const range = (minimum: unknown[], maximum: unknown[], value: unknown[], digits = 0) => {
		const round = (n: number) => Number(n.toFixed(digits));
		const min = round(num(minimum, 0));
		const max = Math.max(round(num(maximum, 100)), min + 1);
		return { min, max, value: Math.min(max, Math.max(min, round(num(value, min)))) };
	};

	switch (widget.type) {
		case "button":
			return [make("wx.Button", label)];
		case "label":
			return [make("wx.StaticText", label)];
		case "checkbox":
			return [make("wx.CheckBox", label), ...checkedLine(widget)];
		case "toggle":
			return [make("wx.ToggleButton", label), ...checkedLine(widget)];
		case "radio":
			style = startsRadioGroup ? "wx.RB_GROUP" : null;
			return [make("wx.RadioButton", label), ...checkedLine(widget)];

		case "entry":
		case "textarea":
			return [make("wx.TextCtrl", text !== '""' && `value=${text}`), ...hint];
		case "passwordinput":
			style = ["wx.TE_PASSWORD", style].filter(Boolean).join(" | ");
			return [make("wx.TextCtrl"), ...hint];
		case "searchctrl":
			return [
				make("wx.SearchCtrl", text !== '""' && `value=${text}`),
				`${self}.ShowCancelButton(${isTrue(props.cancelButtonShown ?? true) ? "True" : "False"})`,
				...(props.placeholder ? [`${self}.SetDescriptiveText(${str(props.placeholder)})`] : []),
			];
		case "plaintextedit":
			style = "wx.VSCROLL | wx.HSCROLL | wx.WANTS_CHARS";
			return [
				make("wx.richtext.RichTextCtrl", text !== '""' && `value=${text}`),
				...(isTrue(props.readOnly) ? [`${self}.SetEditable(False)`] : []),
			];

		case "combobox":
		case "listbox": {
			const choices = strList(list(props.values ?? props.items, "Option 1,Option 2,Option 3"));
			const selected = num(props.selectedIndex, -1);
			return [
				make(widget.type === "combobox" ? "wx.ComboBox" : "wx.ListBox", `choices=${choices}`),
				...(selected >= 0 ? [`${self}.SetSelection(${selected})`] : []),
			];
		}
		case "checklistbox":
			return [make("wx.CheckListBox", `choices=${strList(list(props.items, "Item 1,Item 2,Item 3"))}`)];
		case "radiobox": {
			const choices = list(props.choices, "Option 1,Option 2,Option 3");
			const selected = Math.min(choices.length - 1, Math.max(0, Math.round(num(props.selected, 0))));
			style = props.orientation === "horizontal" ? "wx.RA_SPECIFY_ROWS" : "wx.RA_SPECIFY_COLS";
			return [
				make("wx.RadioBox", `label=${str(props.text ?? "Options")}`, `choices=${strList(choices)}`, "majorDimension=1"),
				...(selected > 0 ? [`${self}.SetSelection(${selected})`] : []),
			];
		}

		case "slider": {
			const { min, max, value } = range([props.minValue, props.min, props.from], [props.maxValue, props.max, props.to], [props.value]);
			return [make("wx.Slider", `value=${value}`, `minValue=${min}`, `maxValue=${max}`)];
		}
		case "spinbox": {
			const { min, max, value } = range([props.min, props.from], [props.max, props.to], [props.initial, props.value]);
			if (style) style = `wx.SP_ARROW_KEYS | ${style}`;
			return [make("wx.SpinCtrl", `min=${min}`, `max=${max}`, `initial=${value}`)];
		}
		case "doublespinbox": {
			const digits = Math.min(20, Math.max(0, Math.round(num(props.digits, 2))));
			const { min, max, value } = range([props.from], [props.to], [props.value], 6);
			return [
				make("wx.SpinCtrlDouble", `min=${min}`, `max=${max}`, `initial=${value}`, `inc=${num(props.singleStep, 0.1)}`),
				`${self}.SetDigits(${digits})`,
			];
		}
		case "progressbar": {
			const { max, value } = range([0], [props.range, props.max, props.maximum], [props.value]);
			return [make("wx.Gauge", `range=${max}`), ...(value > 0 ? [`${self}.SetValue(${value})`] : [])];
		}
		case "activityindicator":
			style = "wx.GA_HORIZONTAL";
			return [
				make("wx.Gauge", "range=100"),
				...(isTrue(props.running ?? true)
					? [
							`${self}_timer = wx.Timer(self)`,
							`self.Bind(wx.EVT_TIMER, lambda event: ${self}.Pulse(), ${self}_timer)`,
							`${self}_timer.Start(50)`,
						]
					: []),
			];

		case "frame":
			return [make("wx.Panel")];
		case "labelframe":
			return [make("wx.StaticBox", `label=${str(props.labelText ?? props.text ?? "Group")}`)];
		case "scrollframe":
			return [make("wx.ScrolledWindow"), `${self}.SetScrollRate(5, 5)`];
		case "collapsiblepane":
			return [
				make("wx.CollapsiblePane", `label=${str(props.text ?? "Collapsible Section")}`),
				`${self}.Collapse(${isTrue(props.collapsed) ? "True" : "False"})`,
			];
		case "notebook":
			return [
				make("wx.Notebook"),
				...list(props.tabs, "Tab 1,Tab 2,Tab 3").flatMap((tab, i) => [
					`${self}_page${i + 1} = wx.Panel(${self})`,
					`${self}.AddPage(${self}_page${i + 1}, ${str(tab)})`,
				]),
			];
		case "panedwindow": {
			const split = isVertical(widget) ? "SplitVertically" : "SplitHorizontally";
			const extent = isVertical(widget) ? widget.size?.width : widget.size?.height;
			const sash = Math.round(num([props.sashPosition], num(extent, 200) / 2));
			return [
				make("wx.SplitterWindow"),
				`${self}_pane1 = wx.Panel(${self})`,
				`${self}_pane2 = wx.Panel(${self})`,
				`${self}.${split}(${self}_pane1, ${self}_pane2, ${sash})`,
			];
		}
		case "separator":
			return [make("wx.StaticLine")];

		case "image":
			return [make("wx.StaticBitmap"), ...imageLines(widget)];
		case "canvas":
			return [make("wx.Panel")];
		case "led":
			return [
				make("wx.Panel"),
				`${self}.state = ${isTrue(props.state) ? "True" : "False"}`,
				`${self}.on_color = "${hexColor(props.onColor) ?? "#00ff00"}"`,
				`${self}.off_color = "${hexColor(props.offColor) ?? "#808080"}"`,
			];

		case "treeview":
			return [
				make("wx.TreeCtrl"),
				`root = ${self}.AddRoot("Root")`,
				`${self}.AppendItem(root, "Item 1")`,
				`${self}.AppendItem(root, "Item 2")`,
				`${self}.Expand(root)`,
			];
		case "table": {
			const columns = list(props.columns, "Name,Value");
			const rows = Math.max(0, Math.round(num(props.rows, 10)));
			return [
				make("wx.grid.Grid"),
				`${self}.CreateGrid(${rows}, ${columns.length})`,
				...columns.map((column, i) => `${self}.SetColLabelValue(${i}, ${str(column)})`),
				`${self}.AutoSizeColumns()`,
				...(isTrue(props.editable ?? true) ? [] : [`${self}.EnableEditing(False)`]),
			];
		}

		case "datepicker":
			return [make("wx.adv.DatePickerCtrl")];
		case "timepicker":
			return [make("wx.adv.TimePickerCtrl")];
		case "calendar":
			return [make("wx.adv.CalendarCtrl"), `${self}.SetSize(${self}.GetBestSize())  # never cut off days`];
		case "colorpicker": {
			const color = hexColor(props.initialColor ?? props.defaultColor);
			return [make("wx.ColourPickerCtrl", color && `colour=wx.Colour("${color}")`)];
		}
		case "fontpicker":
			style = "wx.FNTP_DEFAULT_STYLE";
			return [make("wx.FontPickerCtrl")];
		case "filepicker": {
			const filter = String(props.wildcard || "All files (*.*)|*.*");
			return [
				make(
					"wx.FilePickerCtrl",
					`message=${str(props.message ?? props.title ?? "Select a file")}`,
					// wx wants "description|pattern"
					`wildcard=${str(filter.includes("|") ? filter : `${filter}|${filter}`)}`,
				),
			];
		}
		case "hyperlink":
			style = null;
			return [make("wx.adv.HyperlinkCtrl", `label=${str(props.label || props.text || "Click here")}`, `url=${str(props.url || "https://example.com")}`)];
		case "webview":
			return [
				`${self} = wx.html2.WebView.New(${["panel", `url=${str(props.url || "https://www.example.com")}`, pos, size].filter(Boolean).join(", ")})`,
			];
		case "messagebox":
			style = null;
			return [make("wx.Button", 'label="Show Message"')];

		case "timer": {
			const interval = Math.max(1, Math.round(num(props.interval, 1000)));
			return [
				`${self} = wx.Timer(self)`,
				isTrue(props.enabled)
					? `${self}.Start(${interval})  # milliseconds`
					: `# Start it with: ${self}.Start(${interval})`,
			];
		}
		case "statusbar": {
			const sections = props.sections ? list(props.sections) : [String(props.text ?? "Ready")];
			return [
				`${self} = self.CreateStatusBar(${Math.max(1, sections.length, Math.round(num(props.fields, 1)))})`,
				...sections.map((section, i) => `${self}.SetStatusText(${str(section)}${i > 0 ? `, ${i}` : ""})`),
			];
		}
		case "systemtrayicon":
			return [
				`${self} = wx.adv.TaskBarIcon()`,
				`${self}.SetIcon(wx.ArtProvider.GetIcon(wx.ART_INFORMATION), ${str(props.tooltip ?? "Application")})`,
				`self.Bind(wx.EVT_WINDOW_DESTROY, lambda event: (${self}.Destroy(), event.Skip()), self)`,
			];
		case "menubar":
			return [
				`${self} = wx.MenuBar()`,
				...menuItems(list(props.menus, "File,Edit,Help")).flatMap(({ label: menu, key }) => [
					`${self}_${key} = wx.Menu()`,
					...menuEntries(menu).flatMap((entry) => [
						`item = ${self}_${key}.Append(wx.ID_ANY, ${str(entry)})`,
						`self.Bind(wx.EVT_MENU, self.on_${widget.name}_${key}_item, item)`,
					]),
					`${self}.Append(${self}_${key}, ${str(menu)})`,
				]),
				`self.SetMenuBar(${self})`,
			];
		case "toolbar": {
			const keys = menuItems(toolLabels(widget));
			let next = 0;
			return [
				`${self} = self.CreateToolBar(${style ?? ""})`,
				...list(props.toolbarItems, "New,Open,Save").flatMap((entry) => {
					if (entry === "|") return [`${self}.AddSeparator()`];
					const { label: tool, key } = keys[next++];
					const art = TOOL_ART[tool.toLowerCase()] ?? "wx.ART_NORMAL_FILE";
					return [
						`tool = ${self}.AddTool(wx.ID_ANY, ${str(tool)}, wx.ArtProvider.GetBitmap(${art}, wx.ART_TOOLBAR))`,
						`self.Bind(wx.EVT_TOOL, self.on_${widget.name}_${key}, tool)`,
					];
				}),
				`${self}.Realize()`,
			];
		}

		default:
			return [make(getWidgetCapability("wxpython", widget.type)?.className ?? "wx.Panel")];
	}
}

function toolLabels(widget: Widget): string[] {
	return list(widget.props.toolbarItems, "New,Open,Save").filter((entry) => entry !== "|");
}

function checkedLine(widget: Widget): string[] {
	const on = isTrue(widget.props.value) || isTrue(widget.props.checked);
	return on ? [`self.${widget.name}.SetValue(True)`] : [];
}

function imageSource(widget: Widget): string {
	return String(widget.props.imageSrc || widget.props.image || widget.props.src || "");
}

function imageLines(widget: Widget): string[] {
	const source = imageSource(widget);
	if (!source) return [];
	const data = dataUrlPayload(source);
	const width = Math.round(num(widget.size?.width, 100));
	const height = Math.round(num(widget.size?.height, 100));
	return [
		"try:",
		data ? `    image = wx.Image(io.BytesIO(base64.b64decode("${data}")))` : `    image = wx.Image(${str(source)})`,
		`    scale = min(${width} / image.GetWidth(), ${height} / image.GetHeight())`,
		"    image.Rescale(max(1, int(image.GetWidth() * scale)), max(1, int(image.GetHeight() * scale)), wx.IMAGE_QUALITY_HIGH)",
		`    self.${widget.name}.SetBitmap(wx.Bitmap(image))`,
		"except Exception as e:",
		'    print(f"Could not load image: {e}")',
	];
}

/** Colors, font, tooltip and state, which wx sets through methods. */
function appearanceLines(widget: Widget): string[] {
	const { props } = widget;
	const self = `self.${widget.name}`;
	const lines: string[] = [];
	const background = backgroundOf(widget);
	const foreground = foregroundOf(widget);

	const family = FONT_FAMILIES[String(props.font)];
	const size = Math.max(1, Math.round(num(props.fontSize, DEFAULT_FONT_SIZE)));
	const bold = props.fontWeight === "bold";
	const font =
		family || bold || size !== DEFAULT_FONT_SIZE
			? `wx.Font(${size}, ${family ?? "wx.FONTFAMILY_DEFAULT"}, wx.FONTSTYLE_NORMAL, wx.FONTWEIGHT_${bold ? "BOLD" : "NORMAL"})`
			: null;

	if (widget.type === "table") {
		if (background) lines.push(`${self}.SetDefaultCellBackgroundColour(wx.Colour("${background}"))`);
		if (foreground) lines.push(`${self}.SetDefaultCellTextColour(wx.Colour("${foreground}"))`);
		if (font) lines.push(`${self}.SetDefaultCellFont(${font})`);
	} else {
		const targets = widget.type === "panedwindow" ? [`${self}_pane1`, `${self}_pane2`] : [self];
		if (background) lines.push(...targets.map((target) => `${target}.SetBackgroundColour(wx.Colour("${background}"))`));
		if (foreground) lines.push(`${self}.SetForegroundColour(wx.Colour("${foreground}"))`);
		if (font) lines.push(`${self}.SetFont(${font})`);
	}
	const tooltip = props.tooltip || props.toolTip;
	if (tooltip) lines.push(`${self}.SetToolTip(${str(tooltip)})`);
	const cursor = CURSORS[String(props.cursor)];
	if (cursor) lines.push(`${self}.SetCursor(wx.Cursor(${cursor}))`);
	if (String(props.enabled) === "false") lines.push(`${self}.Disable()`);
	if (String(props.visible) === "false") lines.push(`${self}.Hide()`);
	return lines;
}

// ── Events ───────────────────────────────────────────────────────────────────

interface Wiring {
	/** wx event constants the widget is bound to. */
	events: string[];
	bindings: string[];
	/** Methods the generated code needs, unless the user supplies one with the same name. */
	defaults: Handler[];
	/** Methods with the user's code. */
	custom: Handler[];
}

function method(name: string, body: string[]): Handler {
	return { name, lines: handlerMethod(name, undefined, { params: HANDLER_PARAMS, defaultBody: body }) };
}

/** What the handler of a widget's main event shows when the user hasn't written any code. */
function reportBody(widget: Widget): string {
	const self = `self.${widget.name}`;
	const value: Record<string, string> = {
		combobox: `${self}.GetStringSelection()`,
		listbox: `${self}.GetStringSelection()`,
		colorpicker: `${self}.GetColour().GetAsString()`,
	};
	return widget.type === "button"
		? `print("${widget.name} clicked")`
		: `print(f"${widget.name}: {${value[widget.type] ?? `${self}.GetValue()`}}")`;
}

const COMMAND_TYPES = [
	"button", "checkbox", "toggle", "radio", "slider", "combobox", "listbox", "spinbox",
	"entry", "textarea", "colorpicker", "datepicker", "timepicker",
];

function wireEvents(widget: Widget): Wiring {
	const self = `self.${widget.name}`;
	const known = Object.keys(wxPythonEventMap)
		.map((key) => key.slice("on_".length))
		.filter((event) => resolveWxEvent(widget.type, event));
	const primary = getPrimaryWxEvent(widget.type);
	const wiring: Wiring = { events: [], bindings: [], defaults: [], custom: [] };
	const results: Record<string, string> = {};

	for (const { handler, code, event } of widgetEvents(widget, known)) {
		const constant = event === null ? primary : resolveWxEvent(widget.type, event);
		const isShared = constant !== null && wiring.events.includes(constant);
		if (widget.type === "messagebox") {
			const answer = event?.match(/^(yes|no|ok|cancel)_clicked$/)?.[1].toUpperCase() ?? "OK";
			results[answer] = handler;
		} else if (!constant) {
			wiring.bindings.push(`# ${handler} is not bound: this widget has no "${event}" event`);
		} else {
			wiring.events.push(constant);
			wiring.bindings.push(bindLine(widget, constant, handler));
		}
		const passOn =
			constant && (isShared || NEEDS_SKIP.test(constant)) && widget.type !== "messagebox" && !/\bevent\.(Skip|Veto)\(/.test(code);
		wiring.custom.push({
			name: handler,
			lines: handlerMethod(handler, code, {
				params: HANDLER_PARAMS,
				prologue: passOn ? ["event.Skip()  # pass the event on"] : undefined,
			}),
		});
	}
	if (wiring.events.includes("wx.EVT_DROP_FILES")) wiring.bindings.unshift(`${self}.DragAcceptFiles(True)`);

	const isBound = primary !== null && wiring.events.includes(primary);
	const command = COMMAND_TYPES.includes(widget.type) ? commandName(widget.props.command) : "";
	if (command && !isBound && primary) {
		const name = `on_${widget.name}_event`;
		wiring.bindings.unshift(bindLine(widget, primary, name));
		wiring.defaults.push(method(name, [`"""Run ${command} for ${widget.name}"""`, `self.${command}()`]), {
			name: command,
			lines: [`    def ${command}(self):`, `        ${reportBody(widget)}`],
		});
	}

	addBuiltInHandlers(widget, wiring, isBound, results);
	return wiring;
}

function bindLine(widget: Widget, constant: string, handler: string): string {
	const self = `self.${widget.name}`;
	if (widget.type === "timer") return `self.Bind(${constant}, self.${handler}, ${self})`;
	if (WINDOW_LEVEL.test(constant)) return `self.Bind(${constant}, self.${handler})`;
	// The cells are drawn by a window inside the grid, which is what the mouse is over.
	const target =
		widget.type === "table" && /^wx\.EVT_(LEFT|RIGHT|MIDDLE|MO|ENTER|LEAVE)/.test(constant) ? `${self}.GetGridWindow()` : self;
	return `${target}.Bind(${constant}, self.${handler})`;
}

/** Handlers that make a widget work: drawing, timers, menus, message boxes. */
function addBuiltInHandlers(widget: Widget, wiring: Wiring, isBound: boolean, answers: Record<string, string>): void {
	const { name, props } = widget;
	const self = `self.${name}`;
	const paints = wiring.events.includes("wx.EVT_PAINT");

	switch (widget.type) {
		case "canvas":
			if (paints) return;
			wiring.bindings.unshift(`${self}.Bind(wx.EVT_PAINT, self.on_${name}_paint)`);
			wiring.defaults.push(
				method(`on_${name}_paint`, [
					`"""Draw the contents of ${name}"""`,
					`dc = wx.PaintDC(${self})`,
					"dc.Clear()",
					"# Add your drawing code here, for example:",
					"# dc.DrawLine(0, 0, 100, 100)",
				]),
			);
			return;
		case "led":
			if (paints) return;
			wiring.bindings.unshift(`${self}.Bind(wx.EVT_PAINT, self.on_${name}_paint)`);
			wiring.defaults.push(
				method(`on_${name}_paint`, [
					`"""Draw the LED. Set ${self}.state and call ${self}.Refresh() to switch it."""`,
					`dc = wx.PaintDC(${self})`,
					"dc.Clear()",
					`width, height = ${self}.GetClientSize()`,
					`dc.SetBrush(wx.Brush(${self}.on_color if ${self}.state else ${self}.off_color))`,
					"dc.SetPen(wx.Pen(wx.BLACK, 1))",
					"dc.DrawCircle(width // 2, height // 2, max(1, min(width, height) // 2 - 2))",
				]),
			);
			return;
		case "timer":
			if (isBound) return;
			wiring.bindings.unshift(`self.Bind(wx.EVT_TIMER, self.on_${name}_event, ${self})`);
			wiring.defaults.push(method(`on_${name}_event`, [`"""Handle ${name} timer tick"""`, `print("Timer ${name} tick")`]));
			return;
		case "messagebox": {
			const style = wxFlags(props.style) ?? "wx.OK | wx.ICON_INFORMATION";
			const call = `wx.MessageBox(${str(props.message ?? "Your message here")}, ${str(props.title ?? "Message")}, ${style}, self)`;
			const entries = Object.entries(answers);
			wiring.bindings.unshift(`${self}.Bind(wx.EVT_BUTTON, self.on_${name}_show)`);
			wiring.defaults.push(
				method(`on_${name}_show`, [
					`"""Show the message box ${name}"""`,
					entries.length > 0 ? `result = ${call}` : call,
					...entries.flatMap(([answer, handler]) => [`if result == wx.${answer}:`, `    self.${handler}(event)`]),
				]),
			);
			return;
		}
		case "menubar":
			for (const { label, key } of menuItems(list(props.menus, "File,Edit,Help"))) {
				wiring.defaults.push(
					method(`on_${name}_${key}_item`, [
						`"""Handle the items of the ${docText(label)} menu"""`,
						`print(f"Menu item: {${self}.GetLabel(event.GetId())}")`,
					]),
				);
			}
			return;
		case "toolbar":
			for (const { label, key } of menuItems(toolLabels(widget))) {
				wiring.defaults.push(
					method(`on_${name}_${key}`, [
						`"""Handle the ${docText(label)} button of ${name}"""`,
						`print(${str(`${name}: ${label}`)})`,
					]),
				);
			}
			return;
	}
}

// ── Layout ───────────────────────────────────────────────────────────────────

/** Adds the widgets that aren't placed by coordinates to sizers. */
class SizerLayout {
	private readonly boxLines = new Map<Widget, string>();
	private readonly occupied = new Set<string>();
	private readonly growable = { rows: new Set<number>(), columns: new Set<number>() };
	private readonly hasGrid: boolean;
	private readonly hasBox: boolean;

	constructor(widgets: Widget[]) {
		const inSizer = widgets.filter((w) => w.layout?.type !== "place" && !NOT_IN_LAYOUT.includes(w.type));
		this.hasGrid = inSizer.some((w) => w.layout?.type === "grid");
		this.hasBox = widgets.length === 0 || inSizer.some((w) => w.layout?.type !== "grid");
	}

	private get gridName(): string {
		return this.hasBox ? "grid" : "sizer";
	}

	before(): string[] {
		if (!this.hasBox && !this.hasGrid) return [];
		return [
			"# Create sizer for layout",
			...(this.hasBox ? ["sizer = wx.BoxSizer(wx.VERTICAL)"] : []),
			...(this.hasGrid ? [`${this.gridName} = wx.GridBagSizer()`] : []),
			"",
		];
	}

	add(widget: Widget): string[] {
		const { layout, props } = widget;
		if (!layout || layout.type === "place" || NOT_IN_LAYOUT.includes(widget.type)) return [];
		const border = Math.max(0, Math.round(num([layout.padx, layout.pady, props.sizerBorder, props.padding, props.margin], 5)));
		const flags = (wxFlags(props.sizerFlag) ?? "wx.ALL").split(" | ").filter((flag) => !/ALIGN|EXPAND/.test(flag));
		const align = String(props.sizerAlign ?? "");

		if (layout.type === "grid") {
			const { row, column, rowspan, columnspan } = this.reserve(layout);
			const sticky = layout.sticky ?? "";
			const wide = sticky.includes("e") && sticky.includes("w");
			const tall = sticky.includes("n") && sticky.includes("s");
			if (wide) this.growable.columns.add(column);
			if (tall) this.growable.rows.add(row);
			if (wide || tall) flags.push("wx.EXPAND");
			else {
				if (/e/.test(sticky)) flags.push("wx.ALIGN_RIGHT");
				if (/s/.test(sticky)) flags.push("wx.ALIGN_BOTTOM");
				if (!sticky) {
					if (/ALIGN_CENTER(_VERTICAL)?$/.test(align)) flags.push("wx.ALIGN_CENTER_VERTICAL");
					if (/ALIGN_CENTER(_HORIZONTAL)?$/.test(align)) flags.push("wx.ALIGN_CENTER_HORIZONTAL");
					if (/ALIGN_(RIGHT|BOTTOM)$/.test(align)) flags.push(`wx.${align.split(".").pop()}`);
				}
			}
			const span = rowspan > 1 || columnspan > 1 ? `, span=(${rowspan}, ${columnspan})` : "";
			return [`${this.gridName}.Add(self.${widget.name}, pos=(${row}, ${column})${span}, flag=${flags.join(" | ")}, border=${border})`];
		}

		const fill = layout.fill ?? "none";
		const expand = fill === "both" || fill === "x" || /EXPAND/.test(String(props.sizerFlag));
		if (expand) flags.push("wx.EXPAND");
		else if (/ALIGN_CENTER(_HORIZONTAL)?$/.test(align)) flags.push("wx.ALIGN_CENTER_HORIZONTAL");
		else if (/ALIGN_RIGHT$/.test(align)) flags.push("wx.ALIGN_RIGHT");
		const proportion = Math.max(0, Math.round(num([props.sizerProportion, props.proportion], fill === "both" || fill === "y" ? 1 : 0)));
		return [`sizer.Add(self.${widget.name}, ${proportion}, ${flags.join(" | ")}, ${border})`];
	}

	after(): string[] {
		if (!this.hasBox && !this.hasGrid) return [];
		return [
			...[...this.growable.rows].map((row) => `${this.gridName}.AddGrowableRow(${row})`),
			...[...this.growable.columns].map((column) => `${this.gridName}.AddGrowableCol(${column})`),
			...(this.hasBox && this.hasGrid ? [`sizer.Add(${this.gridName}, 1, wx.EXPAND)`] : []),
			"panel.SetSizer(sizer)",
			"",
		];
	}

	/** GridBagSizer refuses two items in one cell, so a widget in a taken cell moves down. */
	private reserve(layout: Extract<Widget["layout"], { type: "grid" }>) {
		const int = (value: unknown, minimum: number) => Math.max(minimum, Math.round(num(value, minimum)));
		const column = int(layout.column, 0);
		const rowspan = int(layout.rowspan, 1);
		const columnspan = int(layout.columnspan, 1);
		const cells = (row: number) =>
			Array.from({ length: rowspan * columnspan }, (_, i) => `${row + Math.floor(i / columnspan)},${column + (i % columnspan)}`);
		let row = int(layout.row, 0);
		while (cells(row).some((cell) => this.occupied.has(cell))) row++;
		cells(row).forEach((cell) => this.occupied.add(cell));
		return { row, column, rowspan, columnspan };
	}
}

// ── The form ─────────────────────────────────────────────────────────────────

const DEFAULT_MENU_BAR = `
        # Default menu bar (auto-generated — add a MenuBar widget to customize)
        self._ngpf_menubar = wx.MenuBar()
        _ngpf_file_menu = wx.Menu()
        _ngpf_file_menu.Append(wx.ID_EXIT, "&Quit\\tCtrl+Q")
        _ngpf_help_menu = wx.Menu()
        _ngpf_help_menu.Append(wx.ID_ABOUT, "&About")
        self._ngpf_menubar.Append(_ngpf_file_menu, "&File")
        self._ngpf_menubar.Append(_ngpf_help_menu, "&Help")
        self.SetMenuBar(self._ngpf_menubar)

        def _ngpf_about(event):
            try:
                from app_info import APP_NAME, VERSION, DESCRIPTION, AUTHOR, COPYRIGHT
            except ImportError:
                APP_NAME = self.GetTitle() or "Application"
                VERSION = DESCRIPTION = AUTHOR = COPYRIGHT = ""
            parts = [APP_NAME]
            if VERSION:
                parts.append(f"Version {VERSION}")
            parts += [text for text in (DESCRIPTION, AUTHOR, COPYRIGHT) if text]
            wx.MessageBox("\\n\\n".join(parts), f"About {APP_NAME}", wx.OK | wx.ICON_INFORMATION, self)

        self.Bind(wx.EVT_MENU, lambda e: self.Close(True), id=wx.ID_EXIT)
        self.Bind(wx.EVT_MENU, _ngpf_about, id=wx.ID_ABOUT)
`
	.trim()
	.split("\n")
	.map((line, i) => (i === 0 ? `        ${line}` : line));

function importLines(widgets: Widget[], options: GeneratorOptions): string[] {
	const uses = (...types: string[]) => widgets.some((w) => types.includes(w.type));
	const code = widgets.flatMap((w) => Object.values(w.events ?? {})).join("\n");
	const embedsImage = widgets.some((w) => w.type === "image" && dataUrlPayload(imageSource(w)));
	return [
		...(embedsImage || options.icon ? ["import base64", "import io"] : []),
		...(/\bwebbrowser\b/.test(code) ? ["import webbrowser"] : []),
		...(embedsImage || options.icon || /\bwebbrowser\b/.test(code) ? [""] : []),
		"import wx",
		...(uses("datepicker", "timepicker", "hyperlink", "calendar", "systemtrayicon") ? ["import wx.adv"] : []),
		...(uses("table") ? ["import wx.grid"] : []),
		...(uses("webview") ? ["import wx.html2"] : []),
		...(uses("plaintextedit") ? ["import wx.richtext"] : []),
	];
}

function setupLines(options: GeneratorOptions): string[] {
	const setup = [`self.SetSize((${options.windowSize.width}, ${options.windowSize.height}))`];
	if (options.icon) {
		const data = (dataUrlPayload(options.icon) ?? options.icon).replace(/\s+/g, "");
		setup.push(
			"try:",
			`    icon = wx.Image(io.BytesIO(base64.b64decode("${data}")))`,
			"    self.SetIcon(wx.Icon(wx.Bitmap(icon)))",
			"except Exception as e:",
			'    print(f"Failed to set icon: {e}")',
		);
	}
	return setup;
}

/** The first radio button of each group (same `variable`) starts a new one. */
function radioGroupStarts(widgets: Widget[]): Set<Widget> {
	const seen = new Set<string>();
	return new Set(
		widgets.filter((widget) => {
			if (widget.type !== "radio") return false;
			const group = String(widget.props.variable ?? "");
			if (seen.has(group)) return false;
			seen.add(group);
			return true;
		}),
	);
}

export function generateWxPythonCode(allWidgets: Widget[], options: GeneratorOptions): string {
	const isMain = options.isMainForm !== false;
	const readable = withReadableText(normalizeWidgets(allWidgets, "wxpython", options), "#000000", true);
	const { ground } = readable;
	const bars = barsOf(isMain ? readable.widgets : []);
	const named = liftBelow(readable.widgets, bars);
	// Radio buttons of one group have to be created one after the other.
	const groupOf = (w: Widget) => named.findIndex((o) => o.type === "radio" && o.props.variable === w.props.variable);
	const widgets = named
		.map((widget, i) => ({ widget, at: widget.type === "radio" ? groupOf(widget) : i, i }))
		.sort((a, b) => a.at - b.at || a.i - b.i)
		.map(({ widget }) => widget);

	const layout = new SizerLayout(widgets);
	const groupStarts = radioGroupStarts(widgets);
	const body: string[] = [];
	const defaults: Handler[] = [];
	const custom: Handler[] = [];

	for (const widget of widgets) {
		const wiring = wireEvents(widget);
		custom.push(...wiring.custom);
		if (!isWidgetSupported("wxpython", widget.type)) {
			body.push(`# Warning: ${widget.type} is not supported in wxPython`);
			const alternative = getWidgetCapability("wxpython", widget.type)?.alternativeWidget;
			if (alternative) body.push(`# Alternative: ${alternative}`);
			body.push("");
			continue;
		}
		if (!isMain && FRAME_ONLY.includes(widget.type)) {
			body.push(`# ${widget.type} is not supported on Dialog forms (requires wx.Frame)`, "");
			continue;
		}
		if (["menubar", "statusbar"].includes(widget.type) && named.find((w) => w.type === widget.type) !== widget) {
			body.push(`# ${widget.name} is left out: a wx.Frame has only one ${widget.type}`, "");
			continue;
		}
		defaults.push(...wiring.defaults);
		body.push(
			...createWidget(widget, wiring.events, groupStarts.has(widget)),
			...(["timer", "systemtrayicon", ...FRAME_ONLY].includes(widget.type) ? [] : appearanceLines(widget)),
			...wiring.bindings,
			...layout.add(widget),
			"",
		);
	}
	if (widgets.length === 0) {
		body.push('label = wx.StaticText(panel, label="Hello, wxPython!")', "sizer.Add(label, 0, wx.ALL, 10)", "");
	}

	return [
		'"""',
		docText(options.windowTitle),
		"",
		"wxPython Application",
		"Install: pip install wxPython",
		'"""',
		"# ruff: noqa: F401, E402",
		"",
		...importLines(widgets, options),
		"",
		"",
		...(options.siblingForms?.length
			? [
					...region("forms", [
						"# Other forms in this project",
						...options.siblingForms.map((form) => `from ${form.pyFileName.replace(/\.py$/, "")} import ${form.className}`),
					]),
					"",
				]
			: []),
		`class ${options.className}(${isMain ? "wx.Frame" : "wx.Dialog"}):`,
		"    def __init__(self, parent):",
		`        super().__init__(parent, title="${escapePyString(options.windowTitle)}")`,
		...region("setup", indent(setupLines(options)), "        "),
		"        ",
		"        # Create main panel",
		"        panel = wx.Panel(self)",
		"        ",
		...region(
			"widget",
			[
				...indent([
					...(ground
						? [
								`panel.SetBackgroundColour(wx.Colour("${ground}"))`,
								`panel.SetForegroundColour(wx.Colour("${readableOn(ground)}"))`,
							]
						: []),
					...layout.before(),
					"# Create widgets", ...body, ...layout.after()]),
				...(isMain && !widgets.some((w) => w.type === "menubar") ? [...DEFAULT_MENU_BAR, ""] : []),
				...indent([
					"# Make room for the title, menu, tool and status bars around the design",
					`self.SetClientSize((${options.windowSize.width}, ${options.windowSize.height - bars.top - bars.bottom}))`,
					"# Center and show the window", "self.Centre()", "self.Show()"]),
			],
			"        ",
		),
		"    # @NgPyForge:user-section",
		...handlerSection(defaults, custom),
		"",
		"",
		"def main():",
		"    app = wx.App()",
		...(isMain
			? [
					`    frame = ${options.className}(None)`,
					// Without this the window of a macOS app bundle stays in the background.
					"    app.SetTopWindow(frame)",
					"    frame.Raise()",
					"    app.MainLoop()",
				]
			: [
					// A dialog needs a (hidden) parent frame to run on its own.
					"    _frame = wx.Frame(None)",
					`    dlg = ${options.className}(_frame)`,
					"    app.SetTopWindow(dlg)",
					"    dlg.Raise()",
					"    dlg.ShowModal()",
					"    dlg.Destroy()",
					"    _frame.Destroy()",
				]),
		"",
		"",
		'if __name__ == "__main__":',
		"    main()",
		"",
	].join("\n");
}
