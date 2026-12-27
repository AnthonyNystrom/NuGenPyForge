// PyQt5/PySide6 code generator
import type { GeneratorOptions, Widget } from "@/lib/types";
import { region } from "@/lib/codeMerge";
import { QT_EVENT_TYPES, QT_SIGNAL_PARAMS, canonicalQtEvent, hasQtSignal } from "@/lib/events/pyqt-events";
import { escapePyString } from "./propertyFormatter";
import { getWidgetDefinitions } from "@/lib/types/definitions";
import { readableOn, withReadableText } from "./backdrop";
import { barsOf, liftBelow } from "./bars";
import { commandName, handlerMethod, normalizeWidgets, widgetEvents, type HandlerOptions } from "./handlers";
import { Props, fileTypes, menuSlug, py, pyBool, pyList, textColor, toolSlug, uniqueSlugs } from "./props";

const PARENT = "self.central_widget";

/** The signal a widget's `command` property is connected to. */
const COMMAND_SIGNAL: Record<string, string> = {
	button: "clicked",
	checkbox: "stateChanged",
	switch: "stateChanged",
	toggle: "toggled",
	radio: "toggled",
};

/** Mouse events of these go to the scroll area's viewport instead of the widget. */
const SCROLL_AREAS = new Set([
	"textarea", "plaintextedit", "canvas", "scrollframe", "listbox", "checklistbox", "table", "treeview",
]);
const VIEWPORT_EVENTS = new Set([
	"click", "double_click", "mouse_down", "mouse_up", "mouse_move", "drag", "scroll", "paint",
]);
/** Widgets that don't take the keyboard focus on their own. */
const NEEDS_FOCUS_POLICY = new Set(["label", "image", "frame", "lcdnumber"]);

const ALIGNMENT: Record<string, string> = {
	AlignLeft: "Qt.AlignLeft | Qt.AlignVCenter",
	AlignCenter: "Qt.AlignCenter",
	AlignRight: "Qt.AlignRight | Qt.AlignVCenter",
	AlignTop: "Qt.AlignTop",
	AlignBottom: "Qt.AlignBottom",
	AlignVCenter: "Qt.AlignVCenter",
};

const CURSOR: Record<string, string> = {
	"Pointing Hand": "PointingHandCursor",
	Wait: "WaitCursor",
	IBeam: "IBeamCursor",
	Cross: "CrossCursor",
};

/** Boolean properties with a setter of the same meaning, and the value Qt starts with. */
const FLAGS: Record<string, [setter: string, qtDefault: boolean]> = {
	checkable: ["setCheckable", false],
	flat: ["setFlat", false],
	autoDefault: ["setAutoDefault", false],
	wordWrap: ["setWordWrap", false],
	scaledContents: ["setScaledContents", false],
	openExternalLinks: ["setOpenExternalLinks", false],
	readOnly: ["setReadOnly", false],
	clearButtonEnabled: ["setClearButtonEnabled", false],
	acceptRichText: ["setAcceptRichText", true],
	tristate: ["setTristate", false],
	editable: ["setEditable", false],
	duplicatesEnabled: ["setDuplicatesEnabled", false],
	tracking: ["setTracking", true],
	wrapping: ["setWrapping", false],
	notchesVisible: ["setNotchesVisible", false],
	alternatingRowColors: ["setAlternatingRowColors", false],
	sortingEnabled: ["setSortingEnabled", false],
	textVisible: ["setTextVisible", true],
	movable: ["setMovable", false],
	widgetResizable: ["setWidgetResizable", false],
	opaqueResize: ["setOpaqueResize", true],
};

/** Whole-number properties: setter, the value Qt starts with, and the smallest one it accepts. */
const NUMBERS: Record<string, [setter: string, qtDefault: number, minimum: number]> = {
	minimumWidth: ["setMinimumWidth", 0, 0],
	minimumHeight: ["setMinimumHeight", 0, 0],
	indent: ["setIndent", -1, -1],
	margin: ["setMargin", 0, 0],
	maxLength: ["setMaxLength", 32767, 0],
	cursorPosition: ["setCursorPosition", 0, 0],
	maxCount: ["setMaxCount", 2147483647, 0],
	tickInterval: ["setTickInterval", 0, 0],
	pageStep: ["setPageStep", 10, 0],
	lineWidth: ["setLineWidth", 1, 0],
	handleWidth: ["setHandleWidth", -1, 0],
	currentIndex: ["setCurrentIndex", 0, 0],
};

const TEXTS: Record<string, string> = {
	toolTip: "setToolTip",
	shortcut: "setShortcut",
	inputMask: "setInputMask",
	suffix: "setSuffix",
	prefix: "setPrefix",
	format: "setFormat",
};

/** Properties whose value names a constant of a Qt class. */
const CONSTANTS: Record<string, [setter: string, owner: string, values: string]> = {
	echoMode: ["setEchoMode", "QLineEdit", "Password NoEcho PasswordEchoOnEdit"],
	lineWrapMode: ["setLineWrapMode", "QTextEdit", "NoWrap"],
	tickPosition: ["setTickPosition", "QSlider", "TicksAbove TicksBelow TicksBothSides"],
	selectionMode: [
		"setSelectionMode", "QAbstractItemView",
		"SingleSelection MultiSelection ExtendedSelection ContiguousSelection NoSelection",
	],
	frameShape: ["setFrameShape", "QFrame", "NoFrame Box Panel StyledPanel HLine VLine WinPanel"],
	frameShadow: ["setFrameShadow", "QFrame", "Plain Raised Sunken"],
	tabPosition: ["setTabPosition", "QTabWidget", "South West East"],
	segmentStyle: ["setSegmentStyle", "QLCDNumber", "Flat Outline Filled"],
};

/** Local class the event filters are made of; it lives in the widget region, next to its uses. */
const EVENT_FILTER = [
	"class EventFilter(QObject):",
	'    """Calls a handler when the widget receives one of the given events"""',
	"    def __init__(self, widget, handlers):",
	"        super().__init__(widget)",
	"        self.handlers = handlers",
	"        widget.installEventFilter(self)",
	"",
	"    def eventFilter(self, widget, event):",
	"        if event.type() in self.handlers:",
	"            self.handlers[event.type()](event)",
	"        return False",
];

class QtForm {
	readonly lines: string[] = [];
	readonly methods = new Map<string, HandlerOptions>();
	/** Handlers every widget of a kind has; they come before those of events. */
	readonly ownHandlers = new Set<string>();
	readonly imports = new Set<string>();
	needsEventFilter = false;

	constructor(readonly widgets: Widget[]) {}

	line(text: string) {
		this.lines.push(text ? `        ${text}` : "");
	}

	methodLines(): string[] {
		const code = new Map<string, string>();
		for (const widget of this.widgets) {
			for (const [name, text] of Object.entries(widget.events ?? {})) {
				if (text?.trim()) code.set(name, text);
				if (!this.methods.has(name)) this.methods.set(name, { params: "self, *args" });
			}
		}
		const own = ([name]: [string, HandlerOptions]) => (this.ownHandlers.has(name) ? 0 : 1);
		return [...this.methods].sort((a, b) => own(a) - own(b)).flatMap(([name, options]) => [
			...handlerMethod(name, code.get(name), options),
			"    ",
		]);
	}
}

class QtWidget {
	readonly p: Props;
	readonly name: string;
	readonly ref: string;
	readonly width: number;
	readonly height: number;
	private pending: [event: string, handler: string][];

	constructor(
		readonly form: QtForm,
		readonly widget: Widget,
	) {
		this.p = new Props(widget);
		this.name = widget.name;
		this.ref = `self.${widget.name}`;
		this.width = Math.round(widget.size.width);
		this.height = Math.round(widget.size.height);
		this.pending = widgetEvents(widget).map(([event, handler]) => [canonicalQtEvent(widget.type, event), handler]);
	}

	line(text: string) {
		this.form.line(text);
	}

	/** Call a setter on the widget. */
	set(setter: string, ...args: (string | number)[]) {
		this.line(`${this.ref}.${setter}(${args.join(", ")})`);
	}

	method(name: string, signal: string, defaultBody?: string[]) {
		if (this.form.methods.has(name) && !defaultBody) return;
		const params = QT_SIGNAL_PARAMS[signal];
		this.form.methods.set(name, { params: `self${params ? `, ${params}` : ""}`, defaultBody });
	}

	ownHandler(name: string, body?: string[], signal = "clicked") {
		this.form.ownHandlers.add(name);
		this.method(name, signal, body);
	}

	/** Handlers of the event, which the caller now connects. */
	take(event: string): string[] {
		const taken = this.pending.filter(([name]) => name === event).map(([, handler]) => handler);
		this.pending = this.pending.filter(([name]) => name !== event);
		for (const handler of taken) this.method(handler, event);
		return taken;
	}

	has(event: string): boolean {
		return this.pending.some(([name]) => name === event);
	}

	/** Lines connecting a dialog's signals to the handlers of this widget. */
	dialogConnections(): string[] {
		return this.pending
			.filter(([event]) => hasQtSignal(this.widget.type, event))
			.flatMap(([event]) => this.take(event).map((handler) => `dialog.${event}.connect(self.${handler})`));
	}

	/** Connect a button to the handler that opens its dialog; users can replace that handler. */
	opens(button: string, name: string, body: string[]) {
		this.ownHandler(name, body);
		this.line(`${button}.clicked.connect(self.${name})`);
		for (const handler of [...this.take("clicked"), ...this.take("click")]) {
			if (handler !== name) this.line(`${button}.clicked.connect(self.${handler})`);
		}
	}

	/** Connect the `command` property and all events. */
	connectEvents(only?: (event: string) => boolean) {
		const { form, ref, widget } = this;
		const command = commandName(this.p.raw("command"));
		const signal = COMMAND_SIGNAL[widget.type];
		if (command && signal) {
			this.method(command, signal);
			this.line(`${ref}.${signal}.connect(self.${command})`);
			this.pending = this.pending.filter(([, handler]) => handler !== command);
		}

		const filters = new Map<string, string[]>(); // "viewport|EventType" → callbacks
		for (const [event, handler] of [...this.pending]) {
			if (only && !only(event)) continue;
			this.pending = this.pending.filter(([, other]) => other !== handler);
			if (hasQtSignal(widget.type, event)) {
				this.method(handler, event);
				if (event === "customContextMenuRequested") this.set("setContextMenuPolicy", "Qt.CustomContextMenu");
				if (event === "tabCloseRequested") this.set("setTabsClosable", "True");
				if (/^section/.test(event)) {
					const header = widget.type === "table" ? "horizontalHeader" : "header";
					this.line(`${ref}.${header}().setSectionsClickable(True)`);
					this.line(`${ref}.${header}().${event}.connect(self.${handler})`);
				} else if (event === "itemEntered" || event === "cellEntered") {
					this.set("setMouseTracking", "True");
					this.line(`${ref}.${event}.connect(self.${handler})`);
				} else if (/^aboutTo/.test(event)) {
					for (const slug of this.menus().values()) this.line(`${ref}_${slug}.${event}.connect(self.${handler})`);
				} else {
					this.line(`${ref}${widget.type === "timer" && event === "timeout" ? "_timer" : ""}.${event}.connect(self.${handler})`);
				}
				continue;
			}
			const type = QT_EVENT_TYPES[event];
			// Anything else is unknown to this widget: the method is still generated, for the user to call.
			if (!type) continue;
			form.methods.set(handler, { params: "self, event=None" });
			if (event === "mouse_move") {
				this.line(`${ref}${SCROLL_AREAS.has(widget.type) ? ".viewport()" : ""}.setMouseTracking(True)`);
			}
			if (/^(key_|focus|blur)/.test(event) && NEEDS_FOCUS_POLICY.has(widget.type)) {
				this.set("setFocusPolicy", "Qt.StrongFocus");
			}
			const callback =
				event === "click"
					? `event.button() == Qt.LeftButton and self.${handler}(event)`
					: event === "drag"
						? `event.buttons() and self.${handler}(event)`
						: `self.${handler}(event)`;
			const target = SCROLL_AREAS.has(widget.type) && VIEWPORT_EVENTS.has(event) ? `${ref}.viewport()` : ref;
			const key = `${target}|${type}`;
			filters.set(key, [...(filters.get(key) ?? []), callback]);
		}
		if (filters.size === 0) return;
		form.needsEventFilter = true;
		for (const target of new Set([...filters.keys()].map((key) => key.split("|")[0]))) {
			this.line(`EventFilter(${target}, {`);
			for (const [key, callbacks] of filters) {
				const [owner, type] = key.split("|");
				if (owner !== target) continue;
				const plain = callbacks.length === 1 && callbacks[0].match(/^(self\.\w+)\(event\)$/)?.[1];
				const callback = plain || `lambda event: ${callbacks.length > 1 ? `(${callbacks.join(", ")})` : callbacks[0]}`;
				this.line(`    QEvent.${type}: ${callback},`);
			}
			this.line("})");
		}
	}

	/** Titles of a menu bar with the name each has in the code. */
	menus(): Map<string, string> {
		return uniqueSlugs(this.p.list("menus", ["File", "Edit", "View", "Help"]).filter(Boolean), menuSlug);
	}

	/** Position and size; grid and pack designs get a real layout at the end instead. */
	geometry(target = this.ref) {
		if (inLayout(this.form.widgets, this.widget)) {
			const setter = ["led", "image"].includes(this.widget.type) ? "setFixedSize" : "setMinimumSize";
			this.line(`${target}.${setter}(${this.width}, ${this.height})`);
			return;
		}
		const { layout, position, size } = this.widget;
		const at = layout.type === "place" ? { ...position, ...size, ...layout } : { ...position, ...size };
		const box = [at.x ?? position.x, at.y ?? position.y, at.width || size.width, at.height || size.height].map(Math.round);
		this.line(`${target}.setGeometry(${box.join(", ")})`);
	}

	part(target: string, offset: number, width: number) {
		const { position } = this.widget;
		this.line(
			`${target}.setGeometry(${Math.round(position.x) + offset}, ${Math.round(position.y)}, ${width}, ${this.height})`,
		);
	}

	font(target = this.ref) {
		const font = this.p.font();
		if (!font) return;
		const args = [py(font.family ?? "Arial"), font.size ?? 12, ...(font.bold ? ["QFont.Bold"] : [])];
		this.line(`${target}.setFont(QFont(${args.join(", ")}))`);
	}

	/** Background and text colour as style sheet declarations. */
	colors(background = this.p.color("bgColor")): string[] {
		const text = textColor(this.p);
		return [...(background ? [`background-color: ${background};`] : []), ...(text ? [`color: ${text};`] : [])];
	}

	buttonStyle() {
		const padding = this.p.integer("padding");
		const extra = padding !== undefined && padding !== 8 ? [`padding: ${padding}px;`] : [];
		const background = this.p.color("bgColor");
		const dark = background && darker(background);
		if (!dark) return this.style([...this.colors(), ...extra]);
		// The system's own buttons ignore a background colour unless they have a border, too.
		const rules = [...this.colors(), `border: 1px solid ${dark};`, "border-radius: 4px;", ...extra];
		const active = this.widget.type === "toggle" || this.p.bool("checkable") ? ":pressed, QPushButton:checked" : ":pressed";
		this.style([`QPushButton { ${rules.join(" ")} }`, `QPushButton${active} { background-color: ${dark}; }`]);
	}

	style(rules: string[], target = this.ref) {
		if (rules.length > 0) this.line(`${target}.setStyleSheet("${rules.join(" ")}")`);
	}

	/** Everything that is one setter call per property. */
	setters() {
		const { p, ref } = this;
		const { type, props } = this.widget;
		const definition = getWidgetDefinitions("pyqt")[type];
		const known = definition && new Set([...Object.keys(definition.defaultProps), ...definition.properties.map((property) => property.key)]);
		for (const [key, value] of Object.entries(props)) {
			if (value === undefined || value === null || value === "") continue;
			if (known && !known.has(key)) continue; // left over from another framework
			if (key === "checkable" && (type === "toggle" || type === "collapsiblepane")) continue; // always are
			if (FLAGS[key] && p.bool(key) !== undefined && p.bool(key) !== FLAGS[key][1]) {
				this.set(FLAGS[key][0], pyBool(p.bool(key)!));
			} else if (NUMBERS[key]) {
				const [setter, initial, minimum] = NUMBERS[key];
				const number = p.integer(key);
				if (number !== undefined && number !== initial && number >= minimum) this.set(setter, number);
			} else if (TEXTS[key] && p.text(key)) this.set(TEXTS[key], py(p.text(key)!));
			else if (CONSTANTS[key]?.[2].split(" ").includes(String(value))) {
				this.set(CONSTANTS[key][0], `${CONSTANTS[key][1]}.${value}`);
			} else if (key === "alignment" && ALIGNMENT[String(value)]) this.set("setAlignment", ALIGNMENT[String(value)]);
			else if (key === "cursor" && CURSOR[String(value)]) this.set("setCursor", `Qt.${CURSOR[String(value)]}`);
		}
		if (p.bool("enabled") === false) this.set("setEnabled", "False");
		if (p.bool("visible") === false) this.line(`${ref}.hide()`);
	}

	/** Expression for a picture: an uploaded one is part of the code, others are loaded from their path. */
	pixmap(source: string): string {
		const data = source.match(/^data:[^,]*;base64,([\s\S]*)$/)?.[1];
		if (!data) return `QPixmap(${py(source)})`;
		this.line(`${this.ref}_pixmap = QPixmap()`);
		this.line(`${this.ref}_pixmap.loadFromData(QByteArray.fromBase64(b"${data.replace(/\s/g, "")}"))`);
		return `${this.ref}_pixmap`;
	}

	/** Show a picture on a label, scaled to its size. */
	picture(source: string) {
		const pixmap = this.pixmap(source);
		if (this.p.bool("scaledContents")) return this.set("setPixmap", pixmap);
		if (pixmap.startsWith("QPixmap(")) this.line(`${this.ref}_pixmap = ${pixmap}`);
		this.line(`if not ${this.ref}_pixmap.isNull():`);
		this.line(
			`    ${this.ref}.setPixmap(${this.ref}_pixmap.scaled(${this.width}, ${this.height}, Qt.KeepAspectRatio, Qt.SmoothTransformation))`,
		);
	}
}

function buildWidget(w: QtWidget) {
	const { p, ref, name, widget, width, height } = w;
	const create = (type: string, ...args: string[]) => w.line(`${ref} = ${type}(${[...args, PARENT].join(", ")})`);

	switch (widget.type) {
		case "button": {
			create("QPushButton", py(p.text("text") ?? "Button"));
			w.geometry();
			w.font();
			w.buttonStyle();
			const icon = p.text("icon") ?? p.text("image");
			if (icon) w.set("setIcon", `QIcon(${w.pixmap(icon)})`);
			const iconSize = p.integer("iconSize");
			if (iconSize) w.set("setIconSize", `QSize(${iconSize}, ${iconSize})`);
			break;
		}

		case "toggle": {
			create("QPushButton", py(p.text("text") ?? ""));
			w.geometry();
			w.set("setCheckable", "True");
			if (p.bool("checked")) w.set("setChecked", "True");
			w.font();
			w.buttonStyle();
			break;
		}

		case "checkbox":
		case "switch":
			create("QCheckBox", py(p.text("text") ?? (widget.type === "switch" ? "" : "Checkbox")));
			w.geometry();
			if (p.bool("checked")) w.set("setChecked", "True");
			w.font();
			w.style(w.colors());
			break;

		case "radio":
			create("QRadioButton", py(p.text("text") ?? "Radio Option"));
			w.geometry();
			if (p.text("value")) w.set("setProperty", '"value"', py(p.text("value")!));
			w.font();
			w.style(w.colors());
			break;

		case "label":
			create("QLabel", py(p.text("text") ?? "Label"));
			w.geometry();
			w.font();
			w.style(w.colors());
			if (!p.text("alignment")) w.set("setAlignment", "Qt.AlignCenter");
			if (p.text("pixmap") ?? p.text("image")) w.picture((p.text("pixmap") ?? p.text("image"))!);
			break;

		case "image": {
			create("QLabel");
			w.geometry();
			w.style(w.colors());
			const source = p.text("imageSrc");
			if (source) w.picture(source);
			else w.set("setText", '"[Image]"');
			break;
		}

		case "entry":
		case "passwordinput":
		case "searchctrl":
			create("QLineEdit");
			w.geometry();
			if (widget.type === "passwordinput" || p.text("show")) w.set("setEchoMode", "QLineEdit.Password");
			if (widget.type === "searchctrl") {
				w.set("setPlaceholderText", py(p.text("text") ?? "Search..."));
				w.set("setClearButtonEnabled", "True");
			} else if (p.text("placeholder")) w.set("setPlaceholderText", py(p.text("placeholder")!));
			w.font();
			w.style([...w.colors(), ...lineBorder(p)]);
			break;

		case "textarea":
		case "plaintextedit":
			create(widget.type === "textarea" ? "QTextEdit" : "QPlainTextEdit");
			w.geometry();
			if (p.text("text")) w.set("setPlainText", py(p.text("text")!));
			w.font();
			w.style([...w.colors(), ...lineBorder(p)]);
			if (p.text("lineWrapMode") === "FixedPixelWidth") {
				w.set("setLineWrapMode", "QTextEdit.FixedPixelWidth");
				w.set("setLineWrapColumnOrWidth", width);
			}
			break;

		case "frame":
			create("QFrame");
			w.geometry();
			if (!p.text("frameShape")) w.set("setFrameShape", "QFrame.Box");
			w.style(w.colors());
			break;

		case "combobox":
			create("QComboBox");
			w.geometry();
			w.set("addItems", pyList(p.list("values", ["Option 1", "Option 2", "Option 3"])));
			w.font();
			w.style(w.colors());
			break;

		case "progressbar":
		case "activityindicator": {
			create("QProgressBar");
			w.geometry();
			const isActivity = widget.type === "activityindicator";
			if (isActivity) w.set("setTextVisible", "False");
			if (isActivity && p.bool("running") === false) w.line(`${ref}.setRange(0, 1)  # setRange(0, 0) starts the animation`);
			else if (isActivity || p.text("mode") === "indeterminate") w.line(`${ref}.setRange(0, 0)  # Busy: moves without a value`);
			else {
				w.set("setMaximum", p.integer("maximum") || 100);
				w.line(`# Set value: ${ref}.setValue(50)`);
			}
			w.font();
			const [background, bar] = [p.color("bgColor"), p.color("fgColor")];
			w.style([
				...(background ? [`QProgressBar { background-color: ${background}; }`] : []),
				...(bar ? [`QProgressBar::chunk { background-color: ${bar}; }`] : []),
			]);
			break;
		}

		case "slider": {
			const vertical = p.text("orient") === "vertical";
			create("QSlider", vertical ? "Qt.Vertical" : "Qt.Horizontal");
			w.geometry();
			w.set("setRange", ...range(p, 0, 100));
			if ((p.integer("singleStep") ?? 1) !== 1) w.set("setSingleStep", p.integer("singleStep")!);
			// The designer's default grey stands for the system's own slider.
			const groove = p.color("bgColor");
			if (groove && groove !== "#e5e7eb") {
				const side = vertical ? "vertical" : "horizontal";
				w.style([
					`QSlider::groove:${side} { background: ${groove}; ${vertical ? "width" : "height"}: 6px; border-radius: 3px; }`,
					`QSlider::handle:${side} { background: #3b82f6; width: 16px; height: 16px; margin: ${vertical ? "0 -5px" : "-5px 0"}; border-radius: 8px; }`,
				]);
			}
			break;
		}

		case "dial":
			create("QDial");
			w.geometry();
			w.set("setRange", ...range(p, 0, 100));
			if (p.integer("value")) w.set("setValue", p.integer("value")!);
			break;

		case "spinbox":
			create("QSpinBox");
			w.geometry();
			w.set("setRange", ...range(p, 0, 100));
			if ((p.integer("singleStep") ?? p.integer("increment") ?? 1) !== 1) {
				w.set("setSingleStep", (p.integer("singleStep") ?? p.integer("increment"))!);
			}
			w.font();
			w.style(w.colors());
			break;

		case "doublespinbox": {
			create("QDoubleSpinBox");
			w.geometry();
			w.set("setDecimals", Math.max(0, p.integer("decimals") ?? 2));
			const [from, to] = [p.number("from") ?? 0, p.number("to") ?? 99.99];
			w.set("setRange", Math.min(from, to), Math.max(from, to));
			w.set("setSingleStep", p.number("singleStep") ?? 0.1);
			if (p.number("value")) w.set("setValue", p.number("value")!);
			w.style(w.colors());
			break;
		}

		case "lcdnumber":
			create("QLCDNumber");
			w.geometry();
			w.set("setDigitCount", Math.max(1, p.integer("digits") ?? 5));
			w.set("display", p.number("value") ?? 0);
			w.style(w.colors());
			break;

		case "listbox":
			create("QListWidget");
			w.geometry();
			w.set("addItems", pyList(p.list("items", ["Item 1", "Item 2", "Item 3"])));
			w.font();
			w.style(w.colors());
			break;

		case "checklistbox":
			create("QListWidget");
			w.geometry();
			w.line(`for text in ${pyList(p.list("items", ["Item 1", "Item 2", "Item 3"]))}:`);
			w.line(`    item = QListWidgetItem(text, ${ref})`);
			w.line("    item.setCheckState(Qt.Unchecked)");
			w.style(w.colors());
			break;

		case "table": {
			const columns = p.list("columns", ["Name", "Value"]).filter(Boolean);
			create("QTableWidget", "10", String(columns.length));
			w.geometry();
			w.set("setHorizontalHeaderLabels", pyList(columns));
			w.line(`${ref}.horizontalHeader().setStretchLastSection(True)`);
			if (p.bool("heading") === false) w.line(`${ref}.horizontalHeader().hide()`);
			w.font();
			w.style(w.colors());
			break;
		}

		case "treeview":
			create("QTreeWidget");
			w.geometry();
			w.set("setHeaderLabels", pyList(p.list("columns", ["Name", "Value", "Type"]).filter(Boolean)));
			if (p.bool("heading") === false) w.set("setHeaderHidden", "True");
			w.font();
			w.style(w.colors());
			break;

		case "canvas": {
			create("QGraphicsView");
			w.line(`${ref}_scene = QGraphicsScene()`);
			w.set("setScene", `${ref}_scene`);
			w.geometry();
			const background = p.color("canvasBgColor");
			w.style([...(background ? [`background-color: ${background};`] : []), ...lineBorder(p)]);
			break;
		}

		case "separator": {
			create("QFrame");
			w.geometry();
			w.set("setFrameShape", p.text("orientation") === "vertical" ? "QFrame.VLine" : "QFrame.HLine");
			const color = p.color("bgColor");
			if (color) w.style([`background-color: ${color};`, "border: none;"]);
			else w.set("setFrameShadow", "QFrame.Sunken");
			break;
		}

		case "menubar": {
			w.line(`${ref} = self.menuBar()`);
			w.font();
			w.style(w.colors());
			for (const [title, slug] of w.menus()) {
				const handler = `on_${name}_${slug}_item`;
				w.ownHandler(handler);
				w.line(`${ref}_${slug} = ${ref}.addMenu(${py(title)})`);
				for (const item of ["Item 1", "Item 2"]) {
					w.line(`${ref}_${slug}.addAction("${item}").triggered.connect(self.${handler})`);
				}
			}
			break;
		}

		case "toolbar":
			w.line(`${ref} = QToolBar("Main Toolbar", self)`);
			w.line(`self.addToolBar(${ref})`);
			w.font();
			w.style(w.colors());
			const items = p.list("toolbarItems", ["New", "Open", "Save"]).filter(Boolean);
			const slugs = uniqueSlugs(items, toolSlug);
			for (const item of items) {
				if (item === "|") {
					w.set("addSeparator");
					continue;
				}
				const action = `self.${name}_action_${slugs.get(item)}`;
				const handler = `on_${name}_${slugs.get(item)}`;
				w.ownHandler(handler);
				w.line(`${action} = ${ref}.addAction(${py(item)})`);
				w.line(`${action}.triggered.connect(self.${handler})`);
			}
			break;

		case "statusbar":
			w.line(`${ref} = self.statusBar()`);
			w.font();
			w.style(w.colors());
			w.set("showMessage", py(p.list("sections", ["Ready"]).filter((s) => s && s !== "|").join("  |  ")));
			break;

		case "notebook":
			create("QTabWidget");
			w.geometry();
			p.list("tabs", ["Tab 1", "Tab 2", "Tab 3"]).forEach((tab, i) => {
				w.line(`${ref}_tab_${i} = QWidget()`);
				w.set("addTab", `${ref}_tab_${i}`, py(tab));
			});
			w.style(w.colors());
			break;

		case "labelframe":
			create("QGroupBox", py(p.text("labelText") ?? "Group"));
			w.geometry();
			w.font();
			w.style(w.colors());
			break;

		case "collapsiblepane": {
			const open = p.bool("collapsed") !== true;
			create("QGroupBox", py(p.text("text") ?? "Collapsible Group"));
			w.geometry();
			w.set("setCheckable", "True");
			w.style(w.colors());
			w.line(`# Unchecking the title collapses the pane`);
			w.line(`${ref}.toggled.connect(lambda expanded: ${ref}.setMaximumHeight(${height} if expanded else 24))`);
			if (!open) w.set("setChecked", "False");
			break;
		}

		case "scrollframe":
			create("QScrollArea");
			w.geometry();
			w.line(`${ref}_content = QWidget()  # Put widgets into this one`);
			w.set("setWidget", `${ref}_content`);
			w.style(w.colors());
			break;

		case "panedwindow":
			create("QSplitter", (p.text("orient") ?? p.text("orientation")) === "vertical" ? "Qt.Vertical" : "Qt.Horizontal");
			w.geometry();
			for (const pane of [`${ref}_pane1`, `${ref}_pane2`]) {
				w.line(`${pane} = QWidget()`);
				w.set("addWidget", pane);
			}
			w.style(w.colors());
			break;

		case "stackedwidget":
			create("QStackedWidget");
			w.geometry();
			for (const page of [`${ref}_page1`, `${ref}_page2`]) {
				w.line(`${page} = QWidget()`);
				w.set("addWidget", page);
			}
			w.style(w.colors());
			break;

		case "dockwidget": {
			const area = p.choice("area", ["Left", "Right", "Top", "Bottom"]) ?? "Left";
			w.line(`${ref} = QDockWidget(${py(p.text("text") ?? "Dock")}, self)`);
			w.line(`self.addDockWidget(Qt.${area}DockWidgetArea, ${ref})`);
			if (p.bool("floating")) w.set("setFloating", "True");
			break;
		}

		case "datepicker": {
			create("QDateEdit");
			w.geometry();
			w.set("setCalendarPopup", "True");
			w.set("setDate", "QDate.currentDate()");
			w.set("setDisplayFormat", py((p.text("dateFormat") ?? "yyyy-mm-dd").replace("mm", "MM")));
			w.font();
			w.style(w.colors());
			break;
		}

		case "timepicker":
			create("QTimeEdit");
			w.geometry();
			w.set("setTime", "QTime.currentTime()");
			w.set("setDisplayFormat", p.text("timeFormat") === "12h" ? '"hh:mm:ss AP"' : '"HH:mm:ss"');
			w.font();
			w.style(w.colors());
			break;

		case "calendar":
			create("QCalendarWidget");
			w.geometry();
			w.style(w.colors());
			break;

		case "hyperlink": {
			create("QLabel");
			w.geometry();
			const escape = (text: string) =>
				text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
			const color = p.color("fgColor") ?? "#3b82f6";
			const link = `<a href="${escape(p.text("url") ?? "https://example.com")}" style="color: ${color}">${escape(p.text("text") ?? "Click here")}</a>`;
			w.set("setText", py(link));
			// Qt opens the link itself, unless there is a handler for it.
			if (!w.has("linkActivated")) w.set("setOpenExternalLinks", "True");
			w.font();
			break;
		}

		case "timer": {
			create("QLabel", py(p.text("text") ?? "00:00:00"));
			w.geometry();
			w.set("setAlignment", "Qt.AlignCenter");
			w.font();
			w.style(w.colors());
			w.line(`${ref}_seconds = 0`);
			w.line(`${ref}_timer = QTimer(self)`);
			w.line(`${ref}_timer.setInterval(${Math.max(1, p.integer("interval") ?? 1000)})`);
			w.line(`${ref}_timer.timeout.connect(self.on_${name}_tick)`);
			w.ownHandler(`on_${name}_tick`, [
				`${ref}_seconds += 1`,
				`${ref}.setText(QTime(0, 0).addSecs(${ref}_seconds).toString("HH:mm:ss"))`,
			], "timeout");
			w.line(p.bool("running") ? `${ref}_timer.start()` : `# Call ${ref}_timer.start() to begin`);
			break;
		}

		case "led": {
			create("QPushButton");
			w.geometry();
			w.set("setCheckable", "True");
			if (p.bool("on") !== false) w.set("setChecked", "True");
			w.style([
				`QPushButton { background-color: #6b7280; border: 1px solid #d1d5db; border-radius: ${Math.floor(Math.min(width, height) / 2)}px; }`,
				`QPushButton:checked { background-color: ${p.color("ledColor") ?? "#22c55e"}; }`,
			]);
			if (!w.has("toggled") && !w.has("clicked")) {
				w.line(`${ref}.setAttribute(Qt.WA_TransparentForMouseEvents)  # A light: switch it with setChecked()`);
			}
			break;
		}

		case "webview": {
			const box = `${ref}.setGeometry(${Math.round(widget.position.x)}, ${Math.round(widget.position.y)}, ${width}, ${height})`;
			w.line("# WebView - requires: pip install PyQtWebEngine");
			w.line("if WEBENGINE_AVAILABLE:");
			const start = w.form.lines.length;
			create("QWebEngineView");
			w.line(`${ref}.load(QUrl(${py(p.text("url") ?? "https://www.example.com")}))`);
			if (p.color("bgColor")) w.line(`${ref}.page().setBackgroundColor(QColor("${p.color("bgColor")}"))`);
			w.connectEvents((event) => hasQtSignal("webview", event) && !hasQtSignal("", event));
			for (let i = start; i < w.form.lines.length; i++) w.form.lines[i] = `    ${w.form.lines[i]}`;
			w.line("else:");
			w.line(`    ${ref} = QLabel("WebView unavailable (install PyQtWebEngine)", ${PARENT})`);
			w.line(box);
			break;
		}

		case "messagebox": {
			create("QPushButton", py(p.text("text") ?? "Show Message"));
			w.geometry();
			w.font();
			w.buttonStyle();
			w.opens(ref, commandName(p.raw("command")) || `on_${name}_click`, messageBody(w));
			break;
		}

		case "filepicker": {
			const button = 70;
			w.line(`${ref}_entry = QLineEdit(${PARENT})`);
			w.part(`${ref}_entry`, 0, width - button - 4);
			if (p.text("placeholder")) w.line(`${ref}_entry.setPlaceholderText(${py(p.text("placeholder")!)})`);
			w.line(`${ref} = ${ref}_entry`);
			w.font();
			w.style(w.colors());
			w.line(`${ref}_btn = QPushButton("Browse", ${PARENT})`);
			w.part(`${ref}_btn`, width - button, button);
			w.opens(`${ref}_btn`, `on_${name}_browse`, fileBody(w));
			break;
		}

		case "colorpicker": {
			create("QPushButton", py(p.text("text") ?? "Choose Color"));
			w.geometry();
			w.font();
			w.buttonStyle();
			w.line(`${ref}_color = QColor("${p.color("defaultColor") ?? "#3b82f6"}")`);
			const chosen = [
				`${ref}_color = color`,
				`${ref}.setStyleSheet(f"background-color: {color.name()}; border: 1px solid gray; border-radius: 4px;")`,
			];
			const connections = w.dialogConnections();
			w.opens(ref, commandName(p.raw("command")) || `on_${name}_pick`, connections.length > 0
				? [
						`dialog = QColorDialog(${ref}_color, self)`,
						...connections,
						"if dialog.exec_():",
						"    color = dialog.selectedColor()",
						...chosen.map((line) => `    ${line}`),
					]
				: [`color = QColorDialog.getColor(${ref}_color, self)`, "if color.isValid():", ...chosen.map((line) => `    ${line}`)]);
			break;
		}

		case "fontpicker": {
			create("QPushButton", py(p.text("text") ?? "Select Font..."));
			w.geometry();
			w.buttonStyle();
			const connections = w.dialogConnections();
			w.opens(ref, `${name}_handler`, connections.length > 0
				? [
						`dialog = QFontDialog(${ref}.font(), self)`,
						...connections,
						"if dialog.exec_():",
						`    ${ref}.setFont(dialog.selectedFont())`,
					]
				: [`font, ok = QFontDialog.getFont(${ref}.font(), self)`, "if ok:", `    ${ref}.setFont(font)`]);
			break;
		}

		case "inputdialog": {
			create("QPushButton", py(p.text("text") ?? "Ask Input..."));
			w.geometry();
			w.buttonStyle();
			const [title, prompt, initial] = [p.text("title") ?? "Input", p.text("prompt") ?? "Enter a value:", p.text("defaultValue")];
			const connections = w.dialogConnections();
			w.opens(ref, `${name}_handler`, connections.length > 0
				? [
						"dialog = QInputDialog(self)",
						`dialog.setWindowTitle(${py(title)})`,
						`dialog.setLabelText(${py(prompt)})`,
						...(initial ? [`dialog.setTextValue(${py(initial)})`] : []),
						...connections,
						"dialog.exec_()",
					]
				: [
						`text, ok = QInputDialog.getText(self, ${py(title)}, ${py(prompt)}${initial ? `, QLineEdit.Normal, ${py(initial)}` : ""})`,
						"if ok:",
						'    print(f"Entered: {text}")',
					]);
			break;
		}

		case "systemtrayicon":
			w.line(`${ref} = QSystemTrayIcon(self.style().standardIcon(QStyle.SP_ComputerIcon), self)`);
			w.set("setToolTip", py(p.text("tooltip") ?? "Application"));
			w.set("setVisible", pyBool(p.bool("visible") !== false));
			w.connectEvents();
			return;

		// Not in the PyQt palette, but a design can bring it along from another framework.
		case "chart":
			w.line("# Placeholder: a real chart needs a library such as matplotlib or pyqtgraph");
			create("QLabel", py(p.text("chartTitle") ?? "Chart"));
			w.geometry();
			w.set("setAlignment", "Qt.AlignCenter");
			w.style([...w.colors(), "border: 1px solid #d1d5db;"]);
			break;

		default:
			w.line(`# WARNING: Widget type '${widget.type}' is not supported by PyQt5`);
			return;
	}
	w.setters();
	w.connectEvents();
}

/** A #rrggbb colour with 80% of its brightness; undefined for colour names. */
function darker(color: string): string | undefined {
	const channels = color.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i)?.slice(1);
	return channels && `#${channels.map((c) => Math.round(parseInt(c, 16) * 0.8).toString(16).padStart(2, "0")).join("")}`;
}

function lineBorder(p: Props): string[] {
	const color = p.color("borderColor");
	const width = p.integer("borderWidth");
	return color ? [`border: ${width ?? 1}px solid ${color};`] : width !== undefined ? [`border-width: ${width}px;`] : [];
}

/** (from, to) as whole numbers in ascending order. */
function range(p: Props, from: number, to: number): [number, number] {
	const [a, b] = [p.integer("from") ?? from, p.integer("to") ?? to];
	return [Math.min(a, b), Math.max(a, b)];
}

function messageBody(w: QtWidget): string[] {
	const { p } = w;
	const type = p.choice("messageType", ["info", "warning", "error", "question"]) ?? "info";
	const text = `${py(p.text("messageTitle") ?? "Information")}, ${py(p.text("messageText") ?? "This is a message.")}`;
	const wantsNo = w.has("rejected");
	const connections = w.dialogConnections();
	if (connections.length > 0) {
		const icon = { info: "Information", warning: "Warning", error: "Critical", question: "Question" }[type];
		const [yes, no] = type === "question" ? ["Yes", "No"] : ["Ok", "Cancel"];
		const buttons = `QMessageBox.${yes}${type === "question" || wantsNo ? ` | QMessageBox.${no}` : ""}`;
		return [`dialog = QMessageBox(QMessageBox.${icon}, ${text}, ${buttons}, self)`, ...connections, "dialog.exec_()"];
	}
	if (type === "question") {
		return [
			`answer = QMessageBox.question(self, ${text})`,
			'print("Yes" if answer == QMessageBox.Yes else "No")',
		];
	}
	return [`QMessageBox.${{ info: "information", warning: "warning", error: "critical" }[type]}(self, ${text})`];
}

function fileBody(w: QtWidget): string[] {
	const { p, ref } = w;
	const kind = p.choice("filetype", ["file", "folder", "save"]) ?? "file";
	const mode = p.choice("fileMode", ["AnyFile", "ExistingFile", "Directory", "ExistingFiles"]) ?? "ExistingFile";
	const folder = kind === "folder" || mode === "Directory";
	const title = folder ? "Select Folder" : kind === "save" ? "Save File" : "Open File";
	const types = fileTypes(p.text("filetypes")).map(([label, patterns]) => `${label} (${patterns.join(" ")})`);
	const filter = py([...types, "All Files (*)"].join(";;"));
	const connections = w.dialogConnections();
	if (connections.length > 0 || (kind === "file" && mode === "AnyFile")) {
		return [
			`dialog = QFileDialog(self, "${title}", "", ${filter})`,
			`dialog.setFileMode(QFileDialog.${folder ? "Directory" : kind === "save" ? "AnyFile" : mode})`,
			...(kind === "save" ? ["dialog.setAcceptMode(QFileDialog.AcceptSave)"] : []),
			...connections,
			"if dialog.exec_():",
			`    ${ref}.setText("; ".join(dialog.selectedFiles()))`,
		];
	}
	if (folder) return [`path = QFileDialog.getExistingDirectory(self, "${title}")`, "if path:", `    ${ref}.setText(path)`];
	if (kind === "file" && mode === "ExistingFiles") {
		return [
			`paths, _ = QFileDialog.getOpenFileNames(self, "Open Files", "", ${filter})`,
			"if paths:",
			`    ${ref}.setText("; ".join(paths))`,
		];
	}
	const method = kind === "save" ? "getSaveFileName" : "getOpenFileName";
	return [`path, _ = QFileDialog.${method}(self, "${title}", "", ${filter})`, "if path:", `    ${ref}.setText(path)`];
}

// ── Layouts and groups ───────────────────────────────────────────────────────

/** Built from several parts, or placed by the main window: never in a layout. */
const NOT_IN_LAYOUT = new Set([
	"filepicker", "webview", "menubar", "toolbar", "statusbar", "dockwidget", "systemtrayicon",
]);

/** Which Qt layout the window's grid or pack design becomes; a window has only one. */
function layoutKind(widgets: Widget[]): "grid" | "vertical" | "horizontal" | null {
	const managed = widgets.filter((w) => !NOT_IN_LAYOUT.has(w.type));
	const grid = managed.filter((w) => w.layout.type === "grid").length;
	const sides = managed.flatMap((w) => (w.layout.type === "pack" ? [w.layout.side ?? "top"] : []));
	if (grid === 0 && sides.length === 0) return null;
	if (grid >= sides.length) return "grid";
	if (sides.every((side) => side === "top" || side === "bottom")) return "vertical";
	if (sides.every((side) => side === "left" || side === "right")) return "horizontal";
	return null; // Mixed sides have no Qt counterpart: the designer's positions are used
}

function inLayout(widgets: Widget[], widget: Widget): boolean {
	const kind = layoutKind(widgets);
	if (!kind || NOT_IN_LAYOUT.has(widget.type)) return false;
	return widget.layout.type === (kind === "grid" ? "grid" : "pack");
}

function layoutLines(form: QtForm, widgets: Widget[]) {
	const kind = layoutKind(widgets);
	if (!kind) return;
	const members = widgets.filter((w) => inLayout(widgets, w));
	const spacing = Math.max(0, ...members.map((w) => (w.layout.type === "place" ? 0 : Math.max(w.layout.padx ?? 0, w.layout.pady ?? 0))));
	form.line("");
	form.line("# Layout");
	if (kind === "grid") {
		form.line(`layout = QGridLayout(${PARENT})`);
		if (spacing > 0) form.line(`layout.setSpacing(${spacing})`);
		for (const { name, layout } of members) {
			if (layout.type !== "grid") continue;
			const spans = `${layout.rowspan ?? 1}, ${layout.columnspan ?? 1}`;
			const align = stickyAlignment(layout.sticky);
			const extra = align ? `, ${spans}, ${align}` : spans === "1, 1" ? "" : `, ${spans}`;
			form.line(`layout.addWidget(self.${name}, ${layout.row ?? 0}, ${layout.column ?? 0}${extra})`);
		}
		return;
	}
	const vertical = kind === "vertical";
	form.line(`layout = ${vertical ? "QVBoxLayout" : "QHBoxLayout"}(${PARENT})`);
	if (spacing > 0) form.line(`layout.setSpacing(${spacing})`);
	const side = (w: Widget) => (w.layout.type === "pack" ? (w.layout.side ?? "top") : "");
	const add = (w: Widget) => {
		if (w.layout.type !== "pack") return;
		const fills = [vertical ? "x" : "y", "both"].includes(w.layout.fill ?? "none");
		const align = fills ? "" : vertical ? "Qt.AlignHCenter" : "Qt.AlignVCenter";
		const stretch = w.layout.expand ? 1 : 0;
		form.line(`layout.addWidget(self.${w.name}${stretch || align ? `, ${stretch}` : ""}${align ? `, ${align}` : ""})`);
	};
	const first = vertical ? "top" : "left";
	members.filter((w) => side(w) === first).forEach(add);
	if (!members.some((w) => w.layout.type === "pack" && w.layout.expand)) form.line("layout.addStretch()");
	members.filter((w) => side(w) !== first).reverse().forEach(add);
}

/** Tk's sticky as a Qt alignment; undefined when the widget fills its cell. */
function stickyAlignment(sticky: string | undefined): string | undefined {
	const s = sticky ?? "";
	const across = s.includes("e") && s.includes("w") ? "" : s.includes("w") ? "Qt.AlignLeft" : s.includes("e") ? "Qt.AlignRight" : "Qt.AlignHCenter";
	const down = s.includes("n") && s.includes("s") ? "" : s.includes("n") ? "Qt.AlignTop" : s.includes("s") ? "Qt.AlignBottom" : "Qt.AlignVCenter";
	return [across, down].filter(Boolean).join(" | ") || undefined;
}

/** Radio buttons with the same variable exclude each other; the first one starts selected. */
function radioGroups(form: QtForm, widgets: Widget[]) {
	const groups = new Map<string, string[]>();
	for (const widget of widgets.filter((w) => w.type === "radio")) {
		const variable = commandName(widget.props.variable);
		groups.set(variable, [...(groups.get(variable) ?? []), `self.${widget.name}`]);
	}
	for (const [variable, buttons] of groups) {
		form.line("");
		// Buttons without a variable are exclusive on their own: Qt groups them by parent.
		if (variable) {
			form.line(`self.${variable}_group = QButtonGroup(self)`);
			for (const button of buttons) form.line(`self.${variable}_group.addButton(${button})`);
		}
		form.line(`${buttons[0]}.setChecked(True)`);
	}
}

export function generatePyQtCode(
	widgets: Widget[],
	options: GeneratorOptions,
): string {
	const readable = withReadableText(normalizeWidgets(widgets, "pyqt", options), "#000000");
	widgets = options.isMainForm === false ? readable.widgets : liftBelow(readable.widgets, barsOf(readable.widgets));
	const lines: string[] = [];

	// These belong to a QMainWindow; other forms are dialogs.
	const windowOnly = ["menubar", "statusbar", "toolbar", "dockwidget"];
	const form = new QtForm(widgets);
	const used = options.isMainForm === false ? widgets.filter((w) => !windowOnly.includes(w.type)) : widgets;
	for (const widget of widgets) {
		form.line("");
		if (!used.includes(widget)) {
			form.line(`# ${widget.name}: a ${widget.type} is not supported on QDialog forms (requires QMainWindow)`);
			continue;
		}
		form.line(`# ${widget.name}`);
		buildWidget(new QtWidget(form, widget));
	}
	radioGroups(form, used);
	layoutLines(form, used);
	const methods = form.methodLines();

	// Imports
	lines.push('"""');
	lines.push("This code uses PyQt5. To use PySide6 instead, replace:");
	lines.push(
		"  from PyQt5.QtWidgets import ... -> from PySide6.QtWidgets import ...",
	);
	lines.push(
		"  from PyQt5.QtCore import ... -> from PySide6.QtCore import ...",
	);
	lines.push("  from PyQt5.QtGui import ... -> from PySide6.QtGui import ...");
	lines.push("  app.exec_() -> app.exec()");
	lines.push("");
	lines.push("Required libraries:");
	lines.push("pip install PyQt5");
	lines.push('"""');
	lines.push("# ruff: noqa: F401, E402");
	lines.push("");
	lines.push("import sys");
	lines.push("from PyQt5.QtWidgets import (");
	lines.push("    QApplication, QMainWindow, QDialog, QWidget, QPushButton, QLabel,");
	lines.push("    QLineEdit, QFrame, QCheckBox, QRadioButton, QComboBox,");
	lines.push("    QTextEdit, QButtonGroup, QListWidget, QGraphicsView, QGraphicsScene,");
	lines.push("    QMenuBar, QMenu, QAction, QTreeWidget, QTreeWidgetItem,");
	lines.push("    QTabWidget, QGroupBox, QMessageBox, QFileDialog, QScrollArea,");
	lines.push("    QSplitter, QStatusBar, QToolBar, QDateEdit, QTimeEdit, QColorDialog,");
	lines.push("    QSpinBox, QSlider, QProgressBar, QCalendarWidget, QHBoxLayout, QVBoxLayout,");
	lines.push("    QAbstractItemView, QDoubleSpinBox, QDial, QLCDNumber, QStackedWidget,");
	lines.push("    QPlainTextEdit, QInputDialog, QDockWidget, QSystemTrayIcon, QFontDialog,");
	lines.push("    QListWidgetItem, QGridLayout, QStyle");
	lines.push(")");
	lines.push("from PyQt5.QtCore import Qt, QByteArray, QTimer, QDate, QTime, QSize, QObject, QEvent");
	lines.push("from PyQt5.QtGui import QFont, QIcon, QPixmap, QImage, QCursor, QColor");
	// Conditional imports based on widgets used
	if (widgets.some(w => w.type === "webview")) {
		lines.push("try:");
		lines.push("    from PyQt5.QtWebEngineWidgets import QWebEngineView");
		lines.push("    from PyQt5.QtCore import QUrl");
		lines.push("    WEBENGINE_AVAILABLE = True");
		lines.push("except ImportError:");
		lines.push("    WEBENGINE_AVAILABLE = False");
	}
	if (widgets.some(w => w.type === "table")) {
		lines.push("from PyQt5.QtWidgets import QTableWidget, QTableWidgetItem");
	}
	if (widgets.some((w) => w.type === "hyperlink" || Object.values(w.events ?? {}).some((code) => code?.includes("webbrowser")))) {
		lines.push("import webbrowser");
	}
	lines.push("");
	lines.push("");

	// Add cross-form imports
	if (options.siblingForms && options.siblingForms.length > 0) {
		lines.push(
			...region("forms", [
				"# Other forms in this project",
				...options.siblingForms.map(
					(form) => `from ${form.pyFileName.replace(/\.py$/, "")} import ${form.className}`,
				),
			]),
		);
		lines.push("");
	}

	// Class definition
	if (options.isMainForm === false) {
		lines.push(`class ${options.className}(QDialog):`);
		lines.push("    def __init__(self, parent=None):");
		lines.push("        super().__init__(parent)");
	} else {
		lines.push(`class ${options.className}(QMainWindow):`);
		lines.push("    def __init__(self):");
		lines.push("        super().__init__()");
	}
	lines.push(`        self.setWindowTitle("${escapePyString(options.windowTitle)}")`);
	lines.push("        # @NgPyForge:setup-begin");
	lines.push(
		`        self.setGeometry(100, 100, ${Math.round(options.windowSize.width)}, ${Math.round(options.windowSize.height)})`,
	);
	lines.push("        ");

	// Add Icon if present
	if (options.icon) {
		const base64Data = options.icon.split(",")[1] || options.icon;
		lines.push("        # Set Window Icon (including taskbar)");
		lines.push("        try:");
		lines.push("            import ctypes");
		lines.push("            import sys");
		lines.push("            if sys.platform == 'win32':");
		lines.push("                # Fix taskbar icon on Windows");
		lines.push(
			`                ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID('nugenpyforge.app')`,
		);
		lines.push(
			`            icon_data = QByteArray.fromBase64(b"${base64Data}")`,
		);
		lines.push("            image = QImage.fromData(icon_data)");
		lines.push("            pixmap = QPixmap.fromImage(image)");
		lines.push("            self.setWindowIcon(QIcon(pixmap))");
		lines.push("        except Exception as e:");
		lines.push('            print(f"Failed to set icon: {e}")');
		lines.push("        ");
	}
	lines.push("        # @NgPyForge:setup-end");
	lines.push("        ");
	lines.push("        # Central widget");
	if (options.isMainForm === false) {
		lines.push("        self.central_widget = self");
	} else {
		lines.push("        self.central_widget = QWidget()");
		lines.push("        self.setCentralWidget(self.central_widget)");
	}
	lines.push("        ");
	lines.push("        # Create widgets");
	lines.push("        self._create_widgets()");
	lines.push("    ");
	lines.push("    def _create_widgets(self):");
	lines.push('        """Create and place all widgets"""');
	lines.push("        # @NgPyForge:widget-begin");

	if (readable.ground) {
		// Widgets without colors of their own take them from here.
		lines.push(
			"        palette = self.central_widget.palette()",
			`        palette.setColor(palette.Window, QColor("${readable.ground}"))`,
			`        palette.setColor(palette.WindowText, QColor("${readableOn(readable.ground)}"))`,
			"        self.central_widget.setPalette(palette)",
			"        self.central_widget.setAutoFillBackground(True)",
		);
	}
	if (form.needsEventFilter) lines.push(...EVENT_FILTER.map((line) => (line ? `        ${line}` : "")));
	lines.push(...form.lines);

	if (widgets.length === 0) {
		lines.push("        pass  # Add your widgets here");
	}

	lines.push("        # @NgPyForge:widget-end");
	lines.push("    ");

	// Generate event handler methods
	// MARKER: everything from here on is in the "user zone" — preserved on widget sync
	lines.push("    # @NgPyForge:user-section");
	lines.push("    # ==========================================");
	lines.push("    # Event Handlers - Implement your logic here");
	lines.push("    # ==========================================");
	lines.push("    ");

	lines.push(...methods);

	// Main block
	lines.push("");
	lines.push('if __name__ == "__main__":');
	// Always emitted: this block is only written once, and a webview may be added later.
	lines.push("    QApplication.setAttribute(Qt.AA_ShareOpenGLContexts)  # Required for QWebEngineView");
	lines.push("    app = QApplication(sys.argv)");
	lines.push(`    window = ${options.className}()`);
	lines.push("    window.show()");
	lines.push("    sys.exit(app.exec_())");
	lines.push("");

	return lines.join("\n");
}
