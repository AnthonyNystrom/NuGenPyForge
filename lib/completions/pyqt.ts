import type { MethodCompletion } from "./types";

// ─── PyQt5 completions ──────────────────────────────────────────────────────

const pyqtCommon: MethodCompletion[] = [
	{ label: "setEnabled", type: "method", detail: "setEnabled(bool) — Enable/disable widget" },
	{ label: "isEnabled", type: "method", detail: "isEnabled() → bool" },
	{ label: "setVisible", type: "method", detail: "setVisible(bool) — Show/hide widget" },
	{ label: "isVisible", type: "method", detail: "isVisible() → bool" },
	{ label: "setStyleSheet", type: "method", detail: "setStyleSheet(str) — Set CSS style" },
	{ label: "setGeometry", type: "method", detail: "setGeometry(x, y, w, h) — Set position and size" },
	{ label: "resize", type: "method", detail: "resize(w, h) — Resize widget" },
	{ label: "move", type: "method", detail: "move(x, y) — Move widget" },
	{ label: "show", type: "method", detail: "show() — Show widget" },
	{ label: "hide", type: "method", detail: "hide() — Hide widget" },
	{ label: "setToolTip", type: "method", detail: "setToolTip(str) — Set tooltip text" },
	{ label: "setFont", type: "method", detail: "setFont(QFont) — Set widget font" },
	{ label: "deleteLater", type: "method", detail: "deleteLater() — Schedule for deletion" },
	{ label: "update", type: "method", detail: "update() — Update widget" },
	{ label: "repaint", type: "method", detail: "repaint() — Force repaint" },
	{ label: "setObjectName", type: "method", detail: "setObjectName(str) — Set object name" },
	{ label: "width", type: "method", detail: "width() → int" },
	{ label: "height", type: "method", detail: "height() → int" },
	{ label: "setMinimumSize", type: "method", detail: "setMinimumSize(w, h) — Set minimum size" },
	{ label: "setMaximumSize", type: "method", detail: "setMaximumSize(w, h) — Set maximum size" },
];

const pyqtButton: MethodCompletion[] = [
	{ label: "setText", type: "method", detail: "setText(str) — Set button text" },
	{ label: "text", type: "method", detail: "text() → str — Get button text" },
	{ label: "setIcon", type: "method", detail: "setIcon(QIcon) — Set button icon" },
	{ label: "clicked", type: "property", detail: "clicked — Signal emitted on click" },
	{ label: "setCheckable", type: "method", detail: "setCheckable(bool) — Make toggle button" },
	{ label: "isChecked", type: "method", detail: "isChecked() → bool" },
	{ label: "setChecked", type: "method", detail: "setChecked(bool) — Set checked state" },
	{ label: "setFlat", type: "method", detail: "setFlat(bool) — Set flat appearance" },
];

const pyqtLabel: MethodCompletion[] = [
	{ label: "setText", type: "method", detail: "setText(str) — Set label text" },
	{ label: "text", type: "method", detail: "text() → str — Get label text" },
	{ label: "setPixmap", type: "method", detail: "setPixmap(QPixmap) — Set label image" },
	{ label: "setAlignment", type: "method", detail: "setAlignment(Qt.Alignment) — Set text alignment" },
	{ label: "setWordWrap", type: "method", detail: "setWordWrap(bool) — Enable word wrap" },
	{ label: "setScaledContents", type: "method", detail: "setScaledContents(bool) — Scale pixmap to fit" },
];

const pyqtEntry: MethodCompletion[] = [
	{ label: "text", type: "method", detail: "text() → str — Get text" },
	{ label: "setText", type: "method", detail: "setText(str) — Set text" },
	{ label: "setPlaceholderText", type: "method", detail: "setPlaceholderText(str) — Set placeholder" },
	{ label: "clear", type: "method", detail: "clear() — Clear text" },
	{ label: "setReadOnly", type: "method", detail: "setReadOnly(bool) — Set read-only" },
	{ label: "setEchoMode", type: "method", detail: "setEchoMode(mode) — Set echo mode (password)" },
	{ label: "selectAll", type: "method", detail: "selectAll() — Select all text" },
	{ label: "textChanged", type: "property", detail: "textChanged — Signal on text change" },
	{ label: "returnPressed", type: "property", detail: "returnPressed — Signal on Enter key" },
];

const pyqtTextarea: MethodCompletion[] = [
	{ label: "toPlainText", type: "method", detail: "toPlainText() → str — Get plain text" },
	{ label: "setPlainText", type: "method", detail: "setPlainText(str) — Set plain text" },
	{ label: "toHtml", type: "method", detail: "toHtml() → str — Get HTML content" },
	{ label: "setHtml", type: "method", detail: "setHtml(str) — Set HTML content" },
	{ label: "append", type: "method", detail: "append(str) — Append text" },
	{ label: "clear", type: "method", detail: "clear() — Clear content" },
	{ label: "setReadOnly", type: "method", detail: "setReadOnly(bool) — Set read-only" },
	{ label: "textChanged", type: "property", detail: "textChanged — Signal on text change" },
];

const pyqtCheckbox: MethodCompletion[] = [
	{ label: "isChecked", type: "method", detail: "isChecked() → bool" },
	{ label: "setChecked", type: "method", detail: "setChecked(bool) — Set checked state" },
	{ label: "setText", type: "method", detail: "setText(str) — Set label text" },
	{ label: "text", type: "method", detail: "text() → str — Get label text" },
	{ label: "stateChanged", type: "property", detail: "stateChanged — Signal on state change" },
];

const pyqtRadio: MethodCompletion[] = [
	{ label: "isChecked", type: "method", detail: "isChecked() → bool" },
	{ label: "setChecked", type: "method", detail: "setChecked(bool) — Set checked state" },
	{ label: "setText", type: "method", detail: "setText(str) — Set label text" },
	{ label: "text", type: "method", detail: "text() → str — Get label text" },
	{ label: "toggled", type: "property", detail: "toggled — Signal on toggle" },
];

const pyqtCombobox: MethodCompletion[] = [
	{ label: "currentText", type: "method", detail: "currentText() → str — Get selected text" },
	{ label: "currentIndex", type: "method", detail: "currentIndex() → int — Get selected index" },
	{ label: "addItem", type: "method", detail: "addItem(str) — Add item" },
	{ label: "addItems", type: "method", detail: "addItems(list) — Add multiple items" },
	{ label: "setCurrentIndex", type: "method", detail: "setCurrentIndex(int) — Set selected index" },
	{ label: "setCurrentText", type: "method", detail: "setCurrentText(str) — Set selected text" },
	{ label: "clear", type: "method", detail: "clear() — Remove all items" },
	{ label: "count", type: "method", detail: "count() → int — Get item count" },
	{ label: "currentIndexChanged", type: "property", detail: "currentIndexChanged — Signal on selection change" },
];

const pyqtSlider: MethodCompletion[] = [
	{ label: "value", type: "method", detail: "value() → int — Get current value" },
	{ label: "setValue", type: "method", detail: "setValue(int) — Set current value" },
	{ label: "setMinimum", type: "method", detail: "setMinimum(int) — Set minimum value" },
	{ label: "setMaximum", type: "method", detail: "setMaximum(int) — Set maximum value" },
	{ label: "setRange", type: "method", detail: "setRange(min, max) — Set value range" },
	{ label: "setOrientation", type: "method", detail: "setOrientation(Qt.Orientation)" },
	{ label: "valueChanged", type: "property", detail: "valueChanged — Signal on value change" },
];

const pyqtSpinbox: MethodCompletion[] = [
	{ label: "value", type: "method", detail: "value() → int — Get current value" },
	{ label: "setValue", type: "method", detail: "setValue(int) — Set current value" },
	{ label: "setMinimum", type: "method", detail: "setMinimum(int) — Set minimum" },
	{ label: "setMaximum", type: "method", detail: "setMaximum(int) — Set maximum" },
	{ label: "setSingleStep", type: "method", detail: "setSingleStep(int) — Set step size" },
	{ label: "setRange", type: "method", detail: "setRange(min, max) — Set value range" },
	{ label: "valueChanged", type: "property", detail: "valueChanged — Signal on value change" },
];

const pyqtListbox: MethodCompletion[] = [
	{ label: "addItem", type: "method", detail: "addItem(str) — Add item" },
	{ label: "addItems", type: "method", detail: "addItems(list) — Add multiple items" },
	{ label: "currentItem", type: "method", detail: "currentItem() → QListWidgetItem" },
	{ label: "currentRow", type: "method", detail: "currentRow() → int — Get selected row" },
	{ label: "item", type: "method", detail: "item(row) → QListWidgetItem" },
	{ label: "count", type: "method", detail: "count() → int — Get item count" },
	{ label: "clear", type: "method", detail: "clear() — Remove all items" },
	{ label: "takeItem", type: "method", detail: "takeItem(row) — Remove and return item" },
	{ label: "insertItem", type: "method", detail: "insertItem(row, str) — Insert item at row" },
	{ label: "itemClicked", type: "property", detail: "itemClicked — Signal on item click" },
];

const pyqtProgressbar: MethodCompletion[] = [
	{ label: "setValue", type: "method", detail: "setValue(int) — Set progress value" },
	{ label: "value", type: "method", detail: "value() → int — Get progress value" },
	{ label: "setMinimum", type: "method", detail: "setMinimum(int) — Set minimum" },
	{ label: "setMaximum", type: "method", detail: "setMaximum(int) — Set maximum" },
	{ label: "setRange", type: "method", detail: "setRange(min, max) — Set value range" },
	{ label: "reset", type: "method", detail: "reset() — Reset progress" },
];

const pyqtTreeview: MethodCompletion[] = [
	{ label: "setColumnCount", type: "method", detail: "setColumnCount(int) — Set number of columns" },
	{ label: "setHeaderLabels", type: "method", detail: "setHeaderLabels(list) — Set column headers" },
	{ label: "addTopLevelItem", type: "method", detail: "addTopLevelItem(QTreeWidgetItem)" },
	{ label: "currentItem", type: "method", detail: "currentItem() → QTreeWidgetItem" },
	{ label: "clear", type: "method", detail: "clear() — Remove all items" },
	{ label: "itemClicked", type: "property", detail: "itemClicked — Signal on item click" },
];

const pyqtNotebook: MethodCompletion[] = [
	{ label: "addTab", type: "method", detail: "addTab(widget, label) — Add tab" },
	{ label: "removeTab", type: "method", detail: "removeTab(index) — Remove tab" },
	{ label: "setCurrentIndex", type: "method", detail: "setCurrentIndex(int) — Select tab" },
	{ label: "currentIndex", type: "method", detail: "currentIndex() → int" },
	{ label: "count", type: "method", detail: "count() → int — Get tab count" },
	{ label: "tabText", type: "method", detail: "tabText(index) → str" },
	{ label: "currentChanged", type: "property", detail: "currentChanged — Signal on tab change" },
];

export const pyqtCompletions: Record<string, MethodCompletion[]> = {
	button: [...pyqtCommon, ...pyqtButton],
	label: [...pyqtCommon, ...pyqtLabel],
	entry: [...pyqtCommon, ...pyqtEntry],
	frame: [...pyqtCommon],
	checkbox: [...pyqtCommon, ...pyqtCheckbox],
	radio: [...pyqtCommon, ...pyqtRadio],
	combobox: [...pyqtCommon, ...pyqtCombobox],
	textarea: [...pyqtCommon, ...pyqtTextarea],
	slider: [...pyqtCommon, ...pyqtSlider],
	spinbox: [...pyqtCommon, ...pyqtSpinbox],
	listbox: [...pyqtCommon, ...pyqtListbox],
	progressbar: [...pyqtCommon, ...pyqtProgressbar],
	separator: [...pyqtCommon],
	canvas: [...pyqtCommon],
	image: [...pyqtCommon, ...pyqtLabel],
	menubar: [...pyqtCommon, { label: "addMenu", type: "method", detail: "addMenu(menu) — Add menu to bar" }, { label: "clear", type: "method", detail: "clear() — Remove all menus" }],
	treeview: [...pyqtCommon, ...pyqtTreeview],
	notebook: [...pyqtCommon, ...pyqtNotebook],
	labelframe: [...pyqtCommon, { label: "setTitle", type: "method", detail: "setTitle(str) — Set group title" }, { label: "title", type: "method", detail: "title() → str" }],
	messagebox: [...pyqtCommon, ...pyqtButton],
	filepicker: [...pyqtCommon, ...pyqtEntry],
	scrollframe: [...pyqtCommon, { label: "setWidgetResizable", type: "method", detail: "setWidgetResizable(bool)" }, { label: "setWidget", type: "method", detail: "setWidget(widget) — Set scrollable content" }],
	panedwindow: [...pyqtCommon, { label: "addWidget", type: "method", detail: "addWidget(widget) — Add pane" }, { label: "setSizes", type: "method", detail: "setSizes(list) — Set pane sizes" }, { label: "sizes", type: "method", detail: "sizes() → list" }],
	statusbar: [...pyqtCommon, { label: "showMessage", type: "method", detail: "showMessage(str, timeout?) — Show status message" }, { label: "clearMessage", type: "method", detail: "clearMessage() — Clear status message" }],
	toolbar: [...pyqtCommon, { label: "addAction", type: "method", detail: "addAction(action) — Add toolbar action" }, { label: "addSeparator", type: "method", detail: "addSeparator() — Add separator" }],
	datepicker: [...pyqtCommon, { label: "date", type: "method", detail: "date() → QDate" }, { label: "setDate", type: "method", detail: "setDate(QDate) — Set date" }, { label: "setCalendarPopup", type: "method", detail: "setCalendarPopup(bool)" }],
	colorpicker: [...pyqtCommon, ...pyqtButton],
	hyperlink: [...pyqtCommon, ...pyqtLabel, { label: "setOpenExternalLinks", type: "method", detail: "setOpenExternalLinks(bool)" }],
	timer: [...pyqtCommon, ...pyqtLabel],
	led: [...pyqtCommon, ...pyqtLabel],
	chart: [...pyqtCommon, ...pyqtLabel],
};
