import type { Completion } from "@codemirror/autocomplete";

// ─── Framework event maps ────────────────────────────────────────────────────

// Tkinter/CustomTkinter event names (used inside .bind('<...>'))
const tkinterEvents: Completion[] = [
	{ label: "Button-1", type: "constant", detail: "Left mouse click", boost: 10 },
	{ label: "Button-2", type: "constant", detail: "Middle mouse click" },
	{ label: "Button-3", type: "constant", detail: "Right mouse click" },
	{ label: "Double-Button-1", type: "constant", detail: "Left double-click", boost: 8 },
	{ label: "Double-Button-3", type: "constant", detail: "Right double-click" },
	{ label: "ButtonRelease-1", type: "constant", detail: "Left mouse button released" },
	{ label: "ButtonRelease-3", type: "constant", detail: "Right mouse button released" },
	{ label: "Motion", type: "constant", detail: "Mouse moved" },
	{ label: "B1-Motion", type: "constant", detail: "Mouse dragged with left button" },
	{ label: "Enter", type: "constant", detail: "Mouse entered widget" },
	{ label: "Leave", type: "constant", detail: "Mouse left widget" },
	{ label: "FocusIn", type: "constant", detail: "Widget gained keyboard focus" },
	{ label: "FocusOut", type: "constant", detail: "Widget lost keyboard focus" },
	{ label: "KeyPress", type: "constant", detail: "Any key pressed", boost: 6 },
	{ label: "KeyRelease", type: "constant", detail: "Any key released" },
	{ label: "Key-Return", type: "constant", detail: "Enter/Return key pressed", boost: 7 },
	{ label: "Key-Escape", type: "constant", detail: "Escape key pressed" },
	{ label: "Key-Tab", type: "constant", detail: "Tab key pressed" },
	{ label: "Key-BackSpace", type: "constant", detail: "Backspace key pressed" },
	{ label: "Key-Delete", type: "constant", detail: "Delete key pressed" },
	{ label: "Key-Up", type: "constant", detail: "Up arrow key pressed" },
	{ label: "Key-Down", type: "constant", detail: "Down arrow key pressed" },
	{ label: "Key-Left", type: "constant", detail: "Left arrow key pressed" },
	{ label: "Key-Right", type: "constant", detail: "Right arrow key pressed" },
	{ label: "Key-space", type: "constant", detail: "Space key pressed" },
	{ label: "Control-a", type: "constant", detail: "Ctrl+A pressed" },
	{ label: "Control-c", type: "constant", detail: "Ctrl+C pressed" },
	{ label: "Control-v", type: "constant", detail: "Ctrl+V pressed" },
	{ label: "Control-z", type: "constant", detail: "Ctrl+Z pressed" },
	{ label: "Control-s", type: "constant", detail: "Ctrl+S pressed" },
	{ label: "Configure", type: "constant", detail: "Widget resized or moved" },
	{ label: "Destroy", type: "constant", detail: "Widget destroyed" },
	{ label: "MouseWheel", type: "constant", detail: "Mouse wheel scrolled" },
	{ label: "Map", type: "constant", detail: "Widget made visible" },
	{ label: "Unmap", type: "constant", detail: "Widget hidden" },
	{ label: "Visibility", type: "constant", detail: "Widget visibility changed" },
];

// PyQt signal names (used in .connect())
const pyqtSignals: Completion[] = [
	// QPushButton / QAbstractButton
	{ label: "clicked", type: "property", detail: "clicked — Emitted on button click", boost: 10 },
	{ label: "pressed", type: "property", detail: "pressed — Emitted on button press" },
	{ label: "released", type: "property", detail: "released — Emitted on button release" },
	{ label: "toggled", type: "property", detail: "toggled(checked) — Emitted on toggle" },
	// QLineEdit
	{ label: "textChanged", type: "property", detail: "textChanged(text) — Emitted on text change", boost: 8 },
	{ label: "textEdited", type: "property", detail: "textEdited(text) — Emitted on user edit" },
	{ label: "returnPressed", type: "property", detail: "returnPressed — Emitted on Enter key", boost: 7 },
	{ label: "editingFinished", type: "property", detail: "editingFinished — Emitted on focus loss" },
	{ label: "selectionChanged", type: "property", detail: "selectionChanged — Emitted on selection change" },
	{ label: "cursorPositionChanged", type: "property", detail: "cursorPositionChanged(old, new)" },
	// QComboBox
	{ label: "currentIndexChanged", type: "property", detail: "currentIndexChanged(index) — Selection changed", boost: 6 },
	{ label: "currentTextChanged", type: "property", detail: "currentTextChanged(text) — Text changed" },
	{ label: "activated", type: "property", detail: "activated(index) — Item activated" },
	{ label: "highlighted", type: "property", detail: "highlighted(index) — Item highlighted" },
	// QCheckBox / QRadioButton
	{ label: "stateChanged", type: "property", detail: "stateChanged(state) — Check state changed" },
	// QSlider / QSpinBox
	{ label: "valueChanged", type: "property", detail: "valueChanged(value) — Value changed", boost: 6 },
	{ label: "sliderPressed", type: "property", detail: "sliderPressed — Slider handle pressed" },
	{ label: "sliderReleased", type: "property", detail: "sliderReleased — Slider handle released" },
	{ label: "sliderMoved", type: "property", detail: "sliderMoved(value) — Slider moved" },
	{ label: "rangeChanged", type: "property", detail: "rangeChanged(min, max) — Range changed" },
	// QTextEdit
	{ label: "textChanged", type: "property", detail: "textChanged — Text content changed" },
	// QListWidget
	{ label: "itemClicked", type: "property", detail: "itemClicked(item) — Item clicked" },
	{ label: "itemDoubleClicked", type: "property", detail: "itemDoubleClicked(item) — Item double-clicked" },
	{ label: "itemSelectionChanged", type: "property", detail: "itemSelectionChanged — Selection changed" },
	{ label: "currentItemChanged", type: "property", detail: "currentItemChanged(current, previous)" },
	{ label: "currentRowChanged", type: "property", detail: "currentRowChanged(row)" },
	// QTreeWidget
	{ label: "itemExpanded", type: "property", detail: "itemExpanded(item) — Item expanded" },
	{ label: "itemCollapsed", type: "property", detail: "itemCollapsed(item) — Item collapsed" },
	// QTabWidget
	{ label: "currentChanged", type: "property", detail: "currentChanged(index) — Tab changed", boost: 5 },
	{ label: "tabCloseRequested", type: "property", detail: "tabCloseRequested(index) — Tab close clicked" },
	// QAction / QMenu
	{ label: "triggered", type: "property", detail: "triggered — Action triggered" },
	// General
	{ label: "destroyed", type: "property", detail: "destroyed — Object destroyed" },
	{ label: "customContextMenuRequested", type: "property", detail: "customContextMenuRequested(pos)" },
];

// wxPython event types (used in .Bind(wx.EVT_...))
const wxpythonEvents: Completion[] = [
	// Mouse events
	{ label: "EVT_BUTTON", type: "constant", detail: "Button clicked", boost: 10 },
	{ label: "EVT_LEFT_DOWN", type: "constant", detail: "Left mouse button pressed" },
	{ label: "EVT_LEFT_UP", type: "constant", detail: "Left mouse button released" },
	{ label: "EVT_LEFT_DCLICK", type: "constant", detail: "Left double-click" },
	{ label: "EVT_RIGHT_DOWN", type: "constant", detail: "Right mouse button pressed" },
	{ label: "EVT_RIGHT_UP", type: "constant", detail: "Right mouse button released" },
	{ label: "EVT_RIGHT_DCLICK", type: "constant", detail: "Right double-click" },
	{ label: "EVT_MIDDLE_DOWN", type: "constant", detail: "Middle mouse button pressed" },
	{ label: "EVT_MIDDLE_UP", type: "constant", detail: "Middle mouse button released" },
	{ label: "EVT_MOTION", type: "constant", detail: "Mouse moved" },
	{ label: "EVT_ENTER_WINDOW", type: "constant", detail: "Mouse entered window" },
	{ label: "EVT_LEAVE_WINDOW", type: "constant", detail: "Mouse left window" },
	{ label: "EVT_MOUSEWHEEL", type: "constant", detail: "Mouse wheel scrolled" },
	// Keyboard events
	{ label: "EVT_KEY_DOWN", type: "constant", detail: "Key pressed" },
	{ label: "EVT_KEY_UP", type: "constant", detail: "Key released" },
	{ label: "EVT_CHAR", type: "constant", detail: "Character input" },
	// Widget events
	{ label: "EVT_TEXT", type: "constant", detail: "Text content changed", boost: 8 },
	{ label: "EVT_TEXT_ENTER", type: "constant", detail: "Enter pressed in text control" },
	{ label: "EVT_CHECKBOX", type: "constant", detail: "Checkbox toggled" },
	{ label: "EVT_RADIOBUTTON", type: "constant", detail: "Radio button selected" },
	{ label: "EVT_COMBOBOX", type: "constant", detail: "Combobox selection changed" },
	{ label: "EVT_CHOICE", type: "constant", detail: "Choice selection changed" },
	{ label: "EVT_LISTBOX", type: "constant", detail: "Listbox item selected" },
	{ label: "EVT_LISTBOX_DCLICK", type: "constant", detail: "Listbox item double-clicked" },
	{ label: "EVT_SLIDER", type: "constant", detail: "Slider value changed" },
	{ label: "EVT_SCROLL", type: "constant", detail: "Scroll event" },
	{ label: "EVT_SPINCTRL", type: "constant", detail: "Spin control value changed" },
	// Tree events
	{ label: "EVT_TREE_SEL_CHANGED", type: "constant", detail: "Tree selection changed" },
	{ label: "EVT_TREE_ITEM_ACTIVATED", type: "constant", detail: "Tree item activated" },
	{ label: "EVT_TREE_ITEM_EXPANDED", type: "constant", detail: "Tree item expanded" },
	{ label: "EVT_TREE_ITEM_COLLAPSED", type: "constant", detail: "Tree item collapsed" },
	// Notebook events
	{ label: "EVT_NOTEBOOK_PAGE_CHANGED", type: "constant", detail: "Notebook page changed" },
	{ label: "EVT_NOTEBOOK_PAGE_CHANGING", type: "constant", detail: "Notebook page changing" },
	// List control events
	{ label: "EVT_LIST_ITEM_SELECTED", type: "constant", detail: "List item selected" },
	{ label: "EVT_LIST_ITEM_ACTIVATED", type: "constant", detail: "List item activated" },
	{ label: "EVT_LIST_ITEM_DESELECTED", type: "constant", detail: "List item deselected" },
	// Menu events
	{ label: "EVT_MENU", type: "constant", detail: "Menu item selected" },
	{ label: "EVT_TOOL", type: "constant", detail: "Toolbar tool clicked" },
	// Window events
	{ label: "EVT_CLOSE", type: "constant", detail: "Window close requested", boost: 7 },
	{ label: "EVT_SIZE", type: "constant", detail: "Window resized" },
	{ label: "EVT_MOVE", type: "constant", detail: "Window moved" },
	{ label: "EVT_PAINT", type: "constant", detail: "Paint requested" },
	{ label: "EVT_ERASE_BACKGROUND", type: "constant", detail: "Background erase requested" },
	{ label: "EVT_SET_FOCUS", type: "constant", detail: "Widget gained focus" },
	{ label: "EVT_KILL_FOCUS", type: "constant", detail: "Widget lost focus" },
	{ label: "EVT_SHOW", type: "constant", detail: "Window shown/hidden" },
	{ label: "EVT_IDLE", type: "constant", detail: "Idle event" },
	{ label: "EVT_TIMER", type: "constant", detail: "Timer event" },
	// Context menu
	{ label: "EVT_CONTEXT_MENU", type: "constant", detail: "Context menu requested" },
	// Drag and drop
	{ label: "EVT_DROP_FILES", type: "constant", detail: "Files dropped" },
];

// Toga handler names (used as keyword arguments)
const togaEvents: Completion[] = [
	{ label: "on_press", type: "property", detail: "on_press — Button/widget press handler", boost: 10 },
	{ label: "on_change", type: "property", detail: "on_change — Value change handler", boost: 9 },
	{ label: "on_select", type: "property", detail: "on_select — Selection change handler", boost: 8 },
	{ label: "on_confirm", type: "property", detail: "on_confirm — Enter/confirm handler" },
	{ label: "on_close", type: "property", detail: "on_close — Window close handler" },
	{ label: "on_resize", type: "property", detail: "on_resize — Widget resize handler" },
	{ label: "on_gain_focus", type: "property", detail: "on_gain_focus — Focus gained handler" },
	{ label: "on_lose_focus", type: "property", detail: "on_lose_focus — Focus lost handler" },
	{ label: "on_scroll", type: "property", detail: "on_scroll — Scroll handler" },
	{ label: "on_activate", type: "property", detail: "on_activate — Row/item activated handler" },
	{ label: "on_release", type: "property", detail: "on_release — Release handler" },
	{ label: "on_drag", type: "property", detail: "on_drag — Drag handler" },
	{ label: "on_alt_press", type: "property", detail: "on_alt_press — Alt-click handler" },
	{ label: "on_webview_load", type: "property", detail: "on_webview_load — Webview page loaded" },
];

// Kivy event names (used in .bind(on_...=handler))
const kivyEvents: Completion[] = [
	// Button/Widget events
	{ label: "on_press", type: "property", detail: "on_press — Widget press handler", boost: 10 },
	{ label: "on_release", type: "property", detail: "on_release — Widget release handler", boost: 9 },
	// Property change events
	{ label: "text", type: "property", detail: "text — Text change handler (TextInput, Label)", boost: 8 },
	{ label: "active", type: "property", detail: "active — Active state handler (CheckBox, Switch)", boost: 8 },
	{ label: "value", type: "property", detail: "value — Value change handler (Slider, ProgressBar)", boost: 8 },
	{ label: "state", type: "property", detail: "state — State change handler (ToggleButton)" },
	{ label: "selection", type: "property", detail: "selection — File selection handler (FileChooser)" },
	{ label: "color", type: "property", detail: "color — Color change handler (ColorPicker)" },
	// Touch events
	{ label: "on_touch_down", type: "property", detail: "on_touch_down — Touch began handler", boost: 7 },
	{ label: "on_touch_move", type: "property", detail: "on_touch_move — Touch moved handler" },
	{ label: "on_touch_up", type: "property", detail: "on_touch_up — Touch ended handler" },
	// TextInput events
	{ label: "on_text_validate", type: "property", detail: "on_text_validate — Enter key in TextInput" },
	{ label: "focus", type: "property", detail: "focus — Focus change handler" },
	// Sizing
	{ label: "size", type: "property", detail: "size — Size change handler" },
	{ label: "pos", type: "property", detail: "pos — Position change handler" },
	// Popup
	{ label: "on_open", type: "property", detail: "on_open — Popup opened" },
	{ label: "on_dismiss", type: "property", detail: "on_dismiss — Popup dismissed" },
	// TabbedPanel
	{ label: "current_tab", type: "property", detail: "current_tab — Tab change handler" },
	// ScrollView
	{ label: "scroll_x", type: "property", detail: "scroll_x — Horizontal scroll handler" },
	{ label: "scroll_y", type: "property", detail: "scroll_y — Vertical scroll handler" },
];

// ─── Exported maps ──────────────────────────────────────────────────────────

export const frameworkEvents: Record<string, Completion[]> = {
	tkinter: tkinterEvents,
	customtkinter: tkinterEvents, // Same event system as Tkinter
	pyqt: pyqtSignals,
	wxpython: wxpythonEvents,
	toga: togaEvents,
	kivy: kivyEvents,
};
