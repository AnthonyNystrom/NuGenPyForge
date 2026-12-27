/**
 * Events of the PyQt5 widgets.
 *
 * An event is stored on a widget as `on_<widget>_<event>`. Camel-case names are
 * Qt signals and are connected; the lower-case ones (`click`, `key_press`, …)
 * are Qt events, which the generated code catches with an event filter.
 * Every event listed for a widget must be wired by the generator
 * (npm run verify:events checks it).
 */

/** Parameters of the signals' handlers. Signals that aren't listed pass nothing. */
export const QT_SIGNAL_PARAMS: Record<string, string> = {
	clicked: "checked=False",
	toggled: "checked=False",
	stateChanged: "state=None",
	triggered: "action=None",
	hovered: "action=None",
	customContextMenuRequested: "pos=None",
	objectNameChanged: "name=None",
	textChanged: "text=None",
	textEdited: "text=None",
	currentTextChanged: "text=None",
	editTextChanged: "text=None",
	textActivated: "text=None",
	textHighlighted: "text=None",
	cursorPositionChanged: "old=None, new=None",
	copyAvailable: "available=None",
	undoAvailable: "available=None",
	redoAvailable: "available=None",
	currentIndexChanged: "index=None",
	activated: "index=None",
	highlighted: "index=None",
	currentChanged: "index=None",
	tabBarClicked: "index=None",
	tabBarDoubleClicked: "index=None",
	tabCloseRequested: "index=None",
	sectionClicked: "index=None",
	sectionDoubleClicked: "index=None",
	valueChanged: "value=None",
	sliderMoved: "value=None",
	rangeChanged: "minimum=None, maximum=None",
	actionTriggered: "action=None",
	splitterMoved: "pos=None, index=None",
	linkActivated: "link=None",
	linkHovered: "link=None",
	itemActivated: "item=None, column=0",
	itemClicked: "item=None, column=0",
	itemDoubleClicked: "item=None, column=0",
	itemPressed: "item=None, column=0",
	itemEntered: "item=None, column=0",
	itemChanged: "item=None, column=0",
	itemExpanded: "item=None",
	itemCollapsed: "item=None",
	currentItemChanged: "current=None, previous=None",
	currentRowChanged: "row=None",
	currentCellChanged: "row=None, column=None, previous_row=None, previous_column=None",
	cellActivated: "row=None, column=None",
	cellClicked: "row=None, column=None",
	cellDoubleClicked: "row=None, column=None",
	cellEntered: "row=None, column=None",
	cellPressed: "row=None, column=None",
	dateChanged: "date=None",
	timeChanged: "time=None",
	dateTimeChanged: "date_time=None",
	currentPageChanged: "year=None, month=None",
	messageChanged: "message=None",
	movableChanged: "movable=None",
	allowedAreasChanged: "areas=None",
	orientationChanged: "orientation=None",
	iconSizeChanged: "size=None",
	toolButtonStyleChanged: "style=None",
	topLevelChanged: "floating=None",
	visibilityChanged: "visible=None",
	dockLocationChanged: "area=None",
	loadProgress: "progress=None",
	loadFinished: "ok=None",
	titleChanged: "title=None",
	urlChanged: "url=None",
	iconChanged: "icon=None",
	renderProcessTerminated: "status=None, exit_code=None",
	buttonClicked: "button=None",
	finished: "result=None",
	fileSelected: "path=None",
	filesSelected: "paths=None",
	directoryEntered: "directory=None",
	filterSelected: "filter=None",
	urlSelected: "url=None",
	currentColorChanged: "color=None",
	colorSelected: "color=None",
	currentFontChanged: "font=None",
	fontSelected: "font=None",
	textValueChanged: "text=None",
	textValueSelected: "text=None",
};

/** Qt event types behind the lower-case event names. */
export const QT_EVENT_TYPES: Record<string, string> = {
	click: "MouseButtonRelease",
	double_click: "MouseButtonDblClick",
	mouse_down: "MouseButtonPress",
	mouse_up: "MouseButtonRelease",
	mouse_move: "MouseMove",
	drag: "MouseMove",
	mouse_enter: "Enter",
	mouse_leave: "Leave",
	key_press: "KeyPress",
	key_release: "KeyRelease",
	focus: "FocusIn",
	blur: "FocusOut",
	scroll: "Wheel",
	resize: "Resize",
	paint: "Paint",
};

const ANY_WIDGET = ["customContextMenuRequested", "destroyed", "objectNameChanged"];
const BUTTON = ["clicked", "pressed", "released", "toggled"];
const LINE_EDIT = [
	"textChanged", "textEdited", "returnPressed", "editingFinished", "cursorPositionChanged",
	"selectionChanged", "inputRejected",
];
const TEXT_EDIT = [
	"textChanged", "copyAvailable", "cursorPositionChanged", "selectionChanged", "undoAvailable", "redoAvailable",
];
const SLIDER = ["valueChanged", "sliderPressed", "sliderMoved", "sliderReleased", "rangeChanged", "actionTriggered"];
const ITEMS = [
	"itemSelectionChanged", "itemActivated", "itemClicked", "itemDoubleClicked", "itemPressed",
	"itemEntered", "itemChanged", "currentItemChanged",
];
const DATE_TIME = ["editingFinished", "dateTimeChanged"];
const DIALOG = ["accepted", "rejected", "finished"];

/** The signals each widget (or the dialog it opens) really has, main one first. */
export const QT_WIDGET_SIGNALS: Record<string, string[]> = {
	button: BUTTON,
	checkbox: ["stateChanged", ...BUTTON],
	switch: ["stateChanged", ...BUTTON],
	toggle: ["toggled", "clicked", "pressed", "released"],
	radio: ["toggled", "clicked", "pressed", "released"],
	led: ["toggled", "clicked"],
	label: ["linkActivated", "linkHovered"],
	hyperlink: ["linkActivated", "linkHovered"],
	entry: LINE_EDIT,
	passwordinput: LINE_EDIT,
	searchctrl: LINE_EDIT,
	textarea: TEXT_EDIT,
	plaintextedit: TEXT_EDIT,
	combobox: [
		"currentIndexChanged", "currentTextChanged", "activated", "highlighted", "textActivated",
		"textHighlighted", "editTextChanged",
	],
	slider: SLIDER,
	dial: SLIDER,
	spinbox: ["valueChanged", "editingFinished", "textChanged"],
	doublespinbox: ["valueChanged", "editingFinished", "textChanged"],
	listbox: [...ITEMS, "currentRowChanged"],
	checklistbox: ["itemChanged", ...ITEMS.filter((s) => s !== "itemChanged"), "currentRowChanged"],
	table: [
		...ITEMS, "cellActivated", "cellClicked", "cellDoubleClicked", "cellEntered", "cellPressed",
		"currentCellChanged", "sectionClicked", "sectionDoubleClicked",
	],
	treeview: [...ITEMS, "itemExpanded", "itemCollapsed", "sectionClicked"],
	progressbar: ["valueChanged"],
	lcdnumber: ["overflow"],
	menubar: ["triggered", "hovered", "aboutToShow", "aboutToHide"],
	toolbar: [
		"actionTriggered", "movableChanged", "allowedAreasChanged", "orientationChanged", "iconSizeChanged",
		"toolButtonStyleChanged", "topLevelChanged", "visibilityChanged",
	],
	statusbar: ["messageChanged"],
	notebook: ["currentChanged", "tabBarClicked", "tabBarDoubleClicked", "tabCloseRequested"],
	stackedwidget: ["currentChanged"],
	labelframe: ["toggled", "clicked"],
	collapsiblepane: ["toggled", "clicked"],
	panedwindow: ["splitterMoved"],
	dockwidget: ["visibilityChanged", "topLevelChanged", "dockLocationChanged"],
	datepicker: ["dateChanged", ...DATE_TIME],
	timepicker: ["timeChanged", ...DATE_TIME],
	calendar: ["selectionChanged", "clicked", "activated", "currentPageChanged"],
	timer: ["timeout"],
	systemtrayicon: ["activated", "messageClicked"],
	webview: [
		"loadStarted", "loadProgress", "loadFinished", "titleChanged", "urlChanged", "iconChanged",
		"selectionChanged", "renderProcessTerminated",
	],
	// Signals of the dialog the button opens
	messagebox: ["buttonClicked", ...DIALOG],
	filepicker: ["fileSelected", "filesSelected", "currentChanged", "directoryEntered", "filterSelected", "urlSelected", ...DIALOG],
	colorpicker: ["colorSelected", "currentColorChanged", ...DIALOG],
	fontpicker: ["fontSelected", "currentFontChanged", ...DIALOG],
	inputdialog: ["textValueSelected", "textValueChanged", ...DIALOG],
};

const HOVER = ["mouse_enter", "mouse_leave"];
const MOUSE = ["click", "double_click", "mouse_down", "mouse_up", "mouse_move", ...HOVER];
const FOCUS = ["focus", "blur"];
const KEYS = ["key_press", "key_release"];

/** Qt events offered next to the signals. */
const QT_WIDGET_EVENTS: Record<string, string[]> = {
	button: [...HOVER, ...FOCUS, ...KEYS],
	label: MOUSE,
	image: MOUSE,
	hyperlink: ["click", ...HOVER],
	lcdnumber: MOUSE,
	activityindicator: MOUSE,
	led: HOVER,
	entry: [...FOCUS, ...KEYS],
	passwordinput: [...FOCUS, ...KEYS],
	searchctrl: [...FOCUS, ...KEYS],
	textarea: [...FOCUS, ...KEYS],
	plaintextedit: [...FOCUS, ...KEYS],
	frame: ["resize", ...FOCUS, ...HOVER, "click"],
	labelframe: ["resize"],
	scrollframe: ["scroll", "resize"],
	checkbox: FOCUS,
	switch: FOCUS,
	radio: FOCUS,
	combobox: FOCUS,
	spinbox: FOCUS,
	doublespinbox: FOCUS,
	datepicker: FOCUS,
	timepicker: FOCUS,
	canvas: [...MOUSE, "drag", "paint", "resize", ...KEYS],
};

/** Not QWidgets with a context menu of their own. */
const NO_COMMON_SIGNALS = new Set(["systemtrayicon", "messagebox", "filepicker", "colorpicker", "fontpicker", "inputdialog"]);

export function getWidgetEventsForType(widgetType: string): string[] {
	const signals = QT_WIDGET_SIGNALS[widgetType] ?? [];
	const events = QT_WIDGET_EVENTS[widgetType] ?? [];
	const specific = widgetType === "canvas" ? [...events, ...signals] : [...signals, ...events];
	return [...specific, ...(NO_COMMON_SIGNALS.has(widgetType) ? [] : ANY_WIDGET)];
}

/** Other names projects may still use, by widget type. */
export function canonicalQtEvent(widgetType: string, event: string): string {
	const signals = QT_WIDGET_SIGNALS[widgetType] ?? [];
	if (event === "stateChanged" && !signals.includes(event) && signals.includes("toggled")) return "toggled";
	if (event === "click" && signals.includes("clicked")) return "clicked";
	return event;
}

/** Does this widget have the signal? */
export function hasQtSignal(widgetType: string, event: string): boolean {
	return (QT_WIDGET_SIGNALS[widgetType] ?? []).includes(event)
		|| (!NO_COMMON_SIGNALS.has(widgetType) && ANY_WIDGET.includes(event));
}
