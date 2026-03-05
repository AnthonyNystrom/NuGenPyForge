import type { MethodCompletion } from "./types";

// ─── Kivy completions ───────────────────────────────────────────────────────

const kivyCommon: MethodCompletion[] = [
	{ label: "size", type: "property", detail: "size — Widget size as [width, height]" },
	{ label: "pos", type: "property", detail: "pos — Widget position as [x, y]" },
	{ label: "size_hint", type: "property", detail: "size_hint — Proportional size hint (0.0–1.0 or None)" },
	{ label: "pos_hint", type: "property", detail: "pos_hint — Proportional position hint dict" },
	{ label: "opacity", type: "property", detail: "opacity — Widget opacity (0.0–1.0)" },
	{ label: "disabled", type: "property", detail: "disabled — Whether widget is disabled (bool)" },
	{ label: "canvas", type: "property", detail: "canvas — Canvas for drawing instructions" },
	{ label: "width", type: "property", detail: "width — Widget width in pixels" },
	{ label: "height", type: "property", detail: "height — Widget height in pixels" },
	{ label: "x", type: "property", detail: "x — X position of widget" },
	{ label: "y", type: "property", detail: "y — Y position of widget" },
	{ label: "center_x", type: "property", detail: "center_x — X center of widget" },
	{ label: "center_y", type: "property", detail: "center_y — Y center of widget" },
	{ label: "right", type: "property", detail: "right — Right edge position (x + width)" },
	{ label: "top", type: "property", detail: "top — Top edge position (y + height)" },
	{ label: "parent", type: "property", detail: "parent — Reference to the parent widget" },
	{ label: "children", type: "property", detail: "children — List of child widgets" },
	{ label: "id", type: "property", detail: "id — Widget identifier string" },
	{ label: "add_widget", type: "method", detail: "add_widget(widget) — Add a child widget" },
	{ label: "remove_widget", type: "method", detail: "remove_widget(widget) — Remove a child widget" },
	{ label: "clear_widgets", type: "method", detail: "clear_widgets() — Remove all child widgets" },
	{ label: "bind", type: "method", detail: "bind(**kwargs) — Bind callbacks to properties" },
	{ label: "unbind", type: "method", detail: "unbind(**kwargs) — Unbind callbacks from properties" },
];

const kivyButton: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Button label text" },
	{ label: "font_size", type: "property", detail: "font_size — Font size in pixels or sp units" },
	{ label: "background_color", type: "property", detail: "background_color — Background color as [r, g, b, a]" },
	{ label: "background_normal", type: "property", detail: "background_normal — Background image path (normal state)" },
	{ label: "background_down", type: "property", detail: "background_down — Background image path (pressed state)" },
	{ label: "color", type: "property", detail: "color — Text color as [r, g, b, a]" },
	{ label: "bold", type: "property", detail: "bold — Whether text is bold (bool)" },
	{ label: "italic", type: "property", detail: "italic — Whether text is italic (bool)" },
	{ label: "on_press", type: "property", detail: "on_press — Event fired when button is pressed" },
	{ label: "on_release", type: "property", detail: "on_release — Event fired when button is released" },
];

const kivyLabel: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Label display text" },
	{ label: "font_size", type: "property", detail: "font_size — Font size in pixels or sp units" },
	{ label: "color", type: "property", detail: "color — Text color as [r, g, b, a]" },
	{ label: "bold", type: "property", detail: "bold — Whether text is bold (bool)" },
	{ label: "italic", type: "property", detail: "italic — Whether text is italic (bool)" },
	{ label: "halign", type: "property", detail: "halign — Horizontal alignment ('left', 'center', 'right', 'justify')" },
	{ label: "valign", type: "property", detail: "valign — Vertical alignment ('top', 'middle', 'bottom')" },
	{ label: "text_size", type: "property", detail: "text_size — Bounding box for text wrapping [width, height]" },
	{ label: "markup", type: "property", detail: "markup — Enable BBCode markup in text (bool)" },
];

const kivyTextInput: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Current text content" },
	{ label: "hint_text", type: "property", detail: "hint_text — Placeholder text when empty" },
	{ label: "multiline", type: "property", detail: "multiline — Allow multiple lines (bool)" },
	{ label: "password", type: "property", detail: "password — Mask text input (bool)" },
	{ label: "readonly", type: "property", detail: "readonly — Whether input is read-only (bool)" },
	{ label: "font_size", type: "property", detail: "font_size — Font size in pixels or sp units" },
	{ label: "foreground_color", type: "property", detail: "foreground_color — Text color as [r, g, b, a]" },
	{ label: "background_color", type: "property", detail: "background_color — Background color as [r, g, b, a]" },
	{ label: "cursor_color", type: "property", detail: "cursor_color — Cursor color as [r, g, b, a]" },
	{ label: "focus", type: "property", detail: "focus — Whether input has keyboard focus (bool)" },
	{ label: "select_all", type: "method", detail: "select_all() — Select all text" },
	{ label: "copy", type: "method", detail: "copy() — Copy selected text to clipboard" },
	{ label: "paste", type: "method", detail: "paste() — Paste from clipboard" },
	{ label: "cut", type: "method", detail: "cut() — Cut selected text to clipboard" },
];

const kivyCheckBox: MethodCompletion[] = [
	{ label: "active", type: "property", detail: "active — Whether checkbox is checked (bool)" },
	{ label: "group", type: "property", detail: "group — Group name for radio-button behavior" },
	{ label: "color", type: "property", detail: "color — Checkbox color as [r, g, b, a]" },
];

const kivySwitch: MethodCompletion[] = [
	{ label: "active", type: "property", detail: "active — Whether switch is on (bool)" },
];

const kivyToggleButton: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Toggle button label text" },
	{ label: "state", type: "property", detail: "state — Current state ('normal' or 'down')" },
	{ label: "group", type: "property", detail: "group — Group name for mutual exclusion" },
];

const kivySlider: MethodCompletion[] = [
	{ label: "value", type: "property", detail: "value — Current slider value" },
	{ label: "min", type: "property", detail: "min — Minimum value" },
	{ label: "max", type: "property", detail: "max — Maximum value" },
	{ label: "step", type: "property", detail: "step — Step size for value changes" },
	{ label: "orientation", type: "property", detail: "orientation — Slider orientation ('horizontal' or 'vertical')" },
	{ label: "value_normalized", type: "property", detail: "value_normalized — Normalized value (0.0–1.0)" },
];

const kivySpinner: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Currently selected value" },
	{ label: "values", type: "property", detail: "values — List of selectable string values" },
	{ label: "is_open", type: "property", detail: "is_open — Whether dropdown is open (bool)" },
];

const kivyProgressBar: MethodCompletion[] = [
	{ label: "value", type: "property", detail: "value — Current progress value" },
	{ label: "max", type: "property", detail: "max — Maximum progress value" },
];

const kivyImage: MethodCompletion[] = [
	{ label: "source", type: "property", detail: "source — Image file path or URL" },
	{ label: "allow_stretch", type: "property", detail: "allow_stretch — Allow image to stretch beyond natural size (bool)" },
	{ label: "keep_ratio", type: "property", detail: "keep_ratio — Maintain aspect ratio when stretching (bool)" },
	{ label: "anim_delay", type: "property", detail: "anim_delay — Delay between animation frames (seconds)" },
];

const kivyBoxLayout: MethodCompletion[] = [
	{ label: "orientation", type: "property", detail: "orientation — Layout direction ('horizontal' or 'vertical')" },
	{ label: "padding", type: "property", detail: "padding — Padding around children [left, top, right, bottom]" },
	{ label: "spacing", type: "property", detail: "spacing — Spacing between children in pixels" },
];

const kivyGridLayout: MethodCompletion[] = [
	{ label: "cols", type: "property", detail: "cols — Number of columns" },
	{ label: "rows", type: "property", detail: "rows — Number of rows" },
	{ label: "spacing", type: "property", detail: "spacing — Spacing between cells [horizontal, vertical]" },
	{ label: "padding", type: "property", detail: "padding — Padding around grid [left, top, right, bottom]" },
	{ label: "col_default_width", type: "property", detail: "col_default_width — Default column width" },
	{ label: "row_default_height", type: "property", detail: "row_default_height — Default row height" },
	{ label: "col_force_default", type: "property", detail: "col_force_default — Force default column width (bool)" },
	{ label: "row_force_default", type: "property", detail: "row_force_default — Force default row height (bool)" },
];

const kivyScrollView: MethodCompletion[] = [
	{ label: "scroll_x", type: "property", detail: "scroll_x — Horizontal scroll position (0.0–1.0)" },
	{ label: "scroll_y", type: "property", detail: "scroll_y — Vertical scroll position (0.0–1.0)" },
	{ label: "bar_width", type: "property", detail: "bar_width — Scrollbar width in pixels" },
	{ label: "bar_color", type: "property", detail: "bar_color — Scrollbar color as [r, g, b, a]" },
	{ label: "bar_inactive_color", type: "property", detail: "bar_inactive_color — Inactive scrollbar color" },
	{ label: "scroll_to", type: "method", detail: "scroll_to(widget) — Scroll to make widget visible" },
	{ label: "do_scroll_x", type: "property", detail: "do_scroll_x — Enable horizontal scrolling (bool)" },
	{ label: "do_scroll_y", type: "property", detail: "do_scroll_y — Enable vertical scrolling (bool)" },
];

const kivyTabbedPanel: MethodCompletion[] = [
	{ label: "default_tab_text", type: "property", detail: "default_tab_text — Default tab header text" },
	{ label: "tab_list", type: "property", detail: "tab_list — List of tab header widgets" },
	{ label: "tab_width", type: "property", detail: "tab_width — Width of each tab header" },
	{ label: "tab_height", type: "property", detail: "tab_height — Height of tab header bar" },
	{ label: "tab_pos", type: "property", detail: "tab_pos — Tab position ('top_left', 'top_right', 'bottom_left', etc.)" },
	{ label: "current_tab", type: "property", detail: "current_tab — Currently selected tab widget" },
	{ label: "switch_to", type: "method", detail: "switch_to(header) — Switch to specified tab" },
];

const kivyTreeView: MethodCompletion[] = [
	{ label: "root_options", type: "property", detail: "root_options — Dict of options for root node" },
	{ label: "hide_root", type: "property", detail: "hide_root — Whether to hide root node (bool)" },
	{ label: "indent_level", type: "property", detail: "indent_level — Indentation per level in pixels" },
	{ label: "minimum_height", type: "property", detail: "minimum_height — Minimum tree height" },
	{ label: "add_node", type: "method", detail: "add_node(node, parent) — Add a tree node" },
	{ label: "remove_node", type: "method", detail: "remove_node(node) — Remove a tree node" },
	{ label: "iterate_all_nodes", type: "method", detail: "iterate_all_nodes(node) — Iterator over all nodes" },
	{ label: "select_node", type: "method", detail: "select_node(node) — Select a tree node" },
	{ label: "selected_node", type: "property", detail: "selected_node — Currently selected node" },
];

const kivyColorPicker: MethodCompletion[] = [
	{ label: "color", type: "property", detail: "color — Selected color as [r, g, b, a]" },
	{ label: "hex_color", type: "property", detail: "hex_color — Selected color as hex string" },
];

const kivyFileChooser: MethodCompletion[] = [
	{ label: "path", type: "property", detail: "path — Current directory path" },
	{ label: "selection", type: "property", detail: "selection — List of selected file paths" },
	{ label: "filters", type: "property", detail: "filters — File filter patterns list" },
	{ label: "multiselect", type: "property", detail: "multiselect — Allow multiple file selection (bool)" },
	{ label: "dirselect", type: "property", detail: "dirselect — Allow directory selection (bool)" },
	{ label: "rootpath", type: "property", detail: "rootpath — Root path that cannot be navigated above" },
	{ label: "show_hidden", type: "property", detail: "show_hidden — Show hidden files (bool)" },
];

const kivyPopup: MethodCompletion[] = [
	{ label: "title", type: "property", detail: "title — Popup title text" },
	{ label: "content", type: "property", detail: "content — Popup content widget" },
	{ label: "size_hint", type: "property", detail: "size_hint — Popup size hint (overrides common)" },
	{ label: "auto_dismiss", type: "property", detail: "auto_dismiss — Dismiss on outside touch (bool)" },
	{ label: "title_size", type: "property", detail: "title_size — Title font size" },
	{ label: "title_color", type: "property", detail: "title_color — Title text color as [r, g, b, a]" },
	{ label: "separator_color", type: "property", detail: "separator_color — Title separator color" },
	{ label: "open", type: "method", detail: "open() — Open the popup" },
	{ label: "dismiss", type: "method", detail: "dismiss() — Dismiss the popup" },
];

const kivyCanvas: MethodCompletion[] = [
	{ label: "before", type: "property", detail: "before — Canvas instructions drawn before children" },
	{ label: "after", type: "property", detail: "after — Canvas instructions drawn after children" },
	{ label: "clear", type: "method", detail: "clear() — Clear all canvas instructions" },
	{ label: "add", type: "method", detail: "add(instruction) — Add a drawing instruction" },
	{ label: "remove", type: "method", detail: "remove(instruction) — Remove a drawing instruction" },
	{ label: "ask_update", type: "method", detail: "ask_update() — Request canvas redraw" },
];

const kivyActionBar: MethodCompletion[] = [
	{ label: "action_view", type: "property", detail: "action_view — ActionView child for action items" },
	{ label: "background_color", type: "property", detail: "background_color — Bar background color as [r, g, b, a]" },
	{ label: "background_image", type: "property", detail: "background_image — Bar background image path" },
];

const kivySplitter: MethodCompletion[] = [
	{ label: "sizable_from", type: "property", detail: "sizable_from — Resize direction ('left', 'right', 'top', 'bottom')" },
	{ label: "min_size", type: "property", detail: "min_size — Minimum size of sizable side" },
	{ label: "max_size", type: "property", detail: "max_size — Maximum size of sizable side" },
	{ label: "strip_size", type: "property", detail: "strip_size — Width of the splitter strip" },
	{ label: "rescale_with_parent", type: "property", detail: "rescale_with_parent — Rescale on parent resize (bool)" },
];

const kivyWebView: MethodCompletion[] = [
	{ label: "url", type: "property", detail: "url — URL to load in webview" },
	{ label: "enable_javascript", type: "property", detail: "enable_javascript — Enable JavaScript (bool)" },
];

const kivySeparator: MethodCompletion[] = [
	{ label: "orientation", type: "property", detail: "orientation — Separator direction ('horizontal' or 'vertical')" },
];

const kivyListView: MethodCompletion[] = [
	{ label: "data", type: "property", detail: "data — List of data dicts for RecycleView" },
	{ label: "viewclass", type: "property", detail: "viewclass — Widget class used for each item" },
	{ label: "refresh_from_data", type: "method", detail: "refresh_from_data() — Refresh view from data" },
	{ label: "layout_manager", type: "property", detail: "layout_manager — RecycleView layout manager" },
];

const kivyDatePicker: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Selected date as text" },
	{ label: "font_size", type: "property", detail: "font_size — Font size of date text" },
];

const kivyHyperlink: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Link display text" },
	{ label: "markup", type: "property", detail: "markup — Enable markup for styling (bool)" },
	{ label: "color", type: "property", detail: "color — Link text color as [r, g, b, a]" },
	{ label: "font_size", type: "property", detail: "font_size — Font size of link text" },
];

const kivyStatusBar: MethodCompletion[] = [
	{ label: "text", type: "property", detail: "text — Status bar text" },
	{ label: "font_size", type: "property", detail: "font_size — Font size of status text" },
	{ label: "color", type: "property", detail: "color — Text color as [r, g, b, a]" },
	{ label: "halign", type: "property", detail: "halign — Horizontal alignment ('left', 'center', 'right')" },
];

const kivyCalendar: MethodCompletion[] = [
	{ label: "active_date", type: "property", detail: "active_date — Currently selected date" },
	{ label: "month", type: "property", detail: "month — Displayed month (1–12)" },
	{ label: "year", type: "property", detail: "year — Displayed year" },
];

// ─── Export ─────────────────────────────────────────────────────────────────

export const kivyCompletions: Record<string, MethodCompletion[]> = {
	button: [...kivyCommon, ...kivyButton],
	label: [...kivyCommon, ...kivyLabel],
	entry: [...kivyCommon, ...kivyTextInput],
	textarea: [...kivyCommon, ...kivyTextInput, { label: "multiline", type: "property", detail: "multiline — Always True for textarea" }],
	frame: [...kivyCommon, ...kivyBoxLayout],
	checkbox: [...kivyCommon, ...kivyCheckBox],
	toggle: [...kivyCommon, ...kivyToggleButton],
	switch: [...kivyCommon, ...kivySwitch],
	radio: [...kivyCommon, ...kivyCheckBox],
	combobox: [...kivyCommon, ...kivySpinner],
	slider: [...kivyCommon, ...kivySlider],
	spinbox: [...kivyCommon, ...kivySlider, { label: "text", type: "property", detail: "text — Current value as text" }],
	listbox: [...kivyCommon, ...kivyListView],
	progressbar: [...kivyCommon, ...kivyProgressBar],
	activityindicator: [...kivyCommon, ...kivyProgressBar],
	separator: [...kivyCommon, ...kivySeparator],
	canvas: [...kivyCommon, ...kivyCanvas],
	image: [...kivyCommon, ...kivyImage],
	menubar: [...kivyCommon, ...kivyActionBar],
	treeview: [...kivyCommon, ...kivyTreeView],
	table: [...kivyCommon, ...kivyGridLayout],
	notebook: [...kivyCommon, ...kivyTabbedPanel],
	labelframe: [...kivyCommon, ...kivyBoxLayout, { label: "title", type: "property", detail: "title — Group box title text" }],
	messagebox: [...kivyCommon, ...kivyPopup],
	filepicker: [...kivyCommon, ...kivyFileChooser],
	scrollframe: [...kivyCommon, ...kivyScrollView],
	panedwindow: [...kivyCommon, ...kivySplitter],
	statusbar: [...kivyCommon, ...kivyStatusBar],
	toolbar: [...kivyCommon, ...kivyActionBar],
	datepicker: [...kivyCommon, ...kivyDatePicker],
	colorpicker: [...kivyCommon, ...kivyColorPicker],
	hyperlink: [...kivyCommon, ...kivyHyperlink, { label: "url", type: "property", detail: "url — Link URL (handled via on_ref_press)" }, { label: "on_ref_press", type: "property", detail: "on_ref_press — Callback when markup ref is pressed" }],
	timer: [...kivyCommon, ...kivyLabel, { label: "interval", type: "property", detail: "interval — Timer interval in seconds" }],
	led: [...kivyCommon, ...kivyCanvas, { label: "color", type: "property", detail: "color — LED indicator color as [r, g, b, a]" }],
	chart: [...kivyCommon, ...kivyCanvas, { label: "data", type: "property", detail: "data — Chart data source" }],
	webview: [...kivyCommon, ...kivyWebView],
	calendar: [...kivyCommon, ...kivyCalendar],
};
