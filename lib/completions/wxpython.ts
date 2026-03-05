import type { MethodCompletion } from "./types";

// ─── wxPython completions ───────────────────────────────────────────────────

const wxCommon: MethodCompletion[] = [
	{ label: "SetBackgroundColour", type: "method", detail: "SetBackgroundColour(colour) — Set background colour" },
	{ label: "SetForegroundColour", type: "method", detail: "SetForegroundColour(colour) — Set foreground/text colour" },
	{ label: "SetFont", type: "method", detail: "SetFont(font) — Set widget font" },
	{ label: "SetSize", type: "method", detail: "SetSize(width, height) — Set widget size" },
	{ label: "SetPosition", type: "method", detail: "SetPosition(pt) — Set widget position" },
	{ label: "SetMinSize", type: "method", detail: "SetMinSize(size) — Set minimum size" },
	{ label: "SetMaxSize", type: "method", detail: "SetMaxSize(size) — Set maximum size" },
	{ label: "GetSize", type: "method", detail: "GetSize() → wx.Size" },
	{ label: "GetPosition", type: "method", detail: "GetPosition() → wx.Point" },
	{ label: "GetBestSize", type: "method", detail: "GetBestSize() → wx.Size — Get ideal size" },
	{ label: "Bind", type: "method", detail: "Bind(event, handler, source?) — Bind event handler" },
	{ label: "Unbind", type: "method", detail: "Unbind(event, handler?) — Unbind event handler" },
	{ label: "Enable", type: "method", detail: "Enable(enable=True) — Enable widget" },
	{ label: "Disable", type: "method", detail: "Disable() — Disable widget" },
	{ label: "IsEnabled", type: "method", detail: "IsEnabled() → bool" },
	{ label: "Show", type: "method", detail: "Show(show=True) — Show widget" },
	{ label: "Hide", type: "method", detail: "Hide() — Hide widget" },
	{ label: "IsShown", type: "method", detail: "IsShown() → bool" },
	{ label: "Destroy", type: "method", detail: "Destroy() — Destroy widget" },
	{ label: "Refresh", type: "method", detail: "Refresh() — Repaint widget" },
	{ label: "Update", type: "method", detail: "Update() — Process pending paint events" },
	{ label: "Layout", type: "method", detail: "Layout() — Lay out child windows" },
	{ label: "SetToolTip", type: "method", detail: "SetToolTip(tip) — Set tooltip text" },
	{ label: "SetCursor", type: "method", detail: "SetCursor(cursor) — Set mouse cursor" },
	{ label: "SetFocus", type: "method", detail: "SetFocus() — Set keyboard focus" },
	{ label: "HasFocus", type: "method", detail: "HasFocus() → bool" },
	{ label: "GetId", type: "method", detail: "GetId() → int — Get widget ID" },
	{ label: "GetParent", type: "method", detail: "GetParent() → wx.Window" },
	{ label: "GetName", type: "method", detail: "GetName() → str" },
	{ label: "SetName", type: "method", detail: "SetName(name) — Set widget name" },
];

const wxButton: MethodCompletion[] = [
	{ label: "SetLabel", type: "method", detail: "SetLabel(label) — Set button text" },
	{ label: "GetLabel", type: "method", detail: "GetLabel() → str — Get button text" },
	{ label: "SetBitmap", type: "method", detail: "SetBitmap(bitmap) — Set button icon" },
	{ label: "GetBitmap", type: "method", detail: "GetBitmap() → wx.Bitmap" },
	{ label: "SetBitmapLabel", type: "method", detail: "SetBitmapLabel(bitmap) — Set normal state bitmap" },
	{ label: "SetBitmapDisabled", type: "method", detail: "SetBitmapDisabled(bitmap) — Set disabled bitmap" },
	{ label: "SetDefault", type: "method", detail: "SetDefault() — Set as default button" },
];

const wxLabel: MethodCompletion[] = [
	{ label: "SetLabel", type: "method", detail: "SetLabel(label) — Set label text" },
	{ label: "GetLabel", type: "method", detail: "GetLabel() → str — Get label text" },
	{ label: "Wrap", type: "method", detail: "Wrap(width) — Wrap text at pixel width" },
	{ label: "SetLabelMarkup", type: "method", detail: "SetLabelMarkup(markup) — Set label with markup" },
];

const wxEntry: MethodCompletion[] = [
	{ label: "GetValue", type: "method", detail: "GetValue() → str — Get text content" },
	{ label: "SetValue", type: "method", detail: "SetValue(value) — Set text content" },
	{ label: "AppendText", type: "method", detail: "AppendText(text) — Append text" },
	{ label: "Clear", type: "method", detail: "Clear() — Clear all text" },
	{ label: "IsEditable", type: "method", detail: "IsEditable() → bool" },
	{ label: "SetEditable", type: "method", detail: "SetEditable(editable) — Set read-only state" },
	{ label: "SetMaxLength", type: "method", detail: "SetMaxLength(len) — Set max input length" },
	{ label: "SetHint", type: "method", detail: "SetHint(hint) — Set placeholder text" },
	{ label: "GetInsertionPoint", type: "method", detail: "GetInsertionPoint() → int — Get cursor position" },
	{ label: "SetInsertionPoint", type: "method", detail: "SetInsertionPoint(pos) — Set cursor position" },
	{ label: "SetInsertionPointEnd", type: "method", detail: "SetInsertionPointEnd() — Move cursor to end" },
	{ label: "GetSelection", type: "method", detail: "GetSelection() → (from, to) — Get selection range" },
	{ label: "SetSelection", type: "method", detail: "SetSelection(from, to) — Select text range" },
	{ label: "SelectAll", type: "method", detail: "SelectAll() — Select all text" },
	{ label: "WriteText", type: "method", detail: "WriteText(text) — Insert text at cursor" },
	{ label: "Remove", type: "method", detail: "Remove(from, to) — Remove text range" },
	{ label: "Replace", type: "method", detail: "Replace(from, to, value) — Replace text range" },
	{ label: "IsMultiLine", type: "method", detail: "IsMultiLine() → bool" },
	{ label: "GetNumberOfLines", type: "method", detail: "GetNumberOfLines() → int" },
	{ label: "GetLineLength", type: "method", detail: "GetLineLength(lineNo) → int" },
	{ label: "GetLineText", type: "method", detail: "GetLineText(lineNo) → str" },
	{ label: "ShowPosition", type: "method", detail: "ShowPosition(pos) — Scroll to position" },
	{ label: "SetStyle", type: "method", detail: "SetStyle(start, end, style) — Set text style" },
];

const wxCheckbox: MethodCompletion[] = [
	{ label: "GetValue", type: "method", detail: "GetValue() → bool — Get checked state" },
	{ label: "SetValue", type: "method", detail: "SetValue(state) — Set checked state" },
	{ label: "IsChecked", type: "method", detail: "IsChecked() → bool" },
	{ label: "Get3StateValue", type: "method", detail: "Get3StateValue() → wx.CheckBoxState" },
	{ label: "Set3StateValue", type: "method", detail: "Set3StateValue(state) — Set three-state value" },
	{ label: "Is3State", type: "method", detail: "Is3State() → bool" },
	{ label: "SetLabel", type: "method", detail: "SetLabel(label) — Set checkbox text" },
	{ label: "GetLabel", type: "method", detail: "GetLabel() → str" },
];

const wxRadio: MethodCompletion[] = [
	{ label: "GetValue", type: "method", detail: "GetValue() → bool — Get selected state" },
	{ label: "SetValue", type: "method", detail: "SetValue(value) — Set selected state" },
	{ label: "SetLabel", type: "method", detail: "SetLabel(label) — Set radio button text" },
	{ label: "GetLabel", type: "method", detail: "GetLabel() → str" },
];

const wxCombobox: MethodCompletion[] = [
	{ label: "GetValue", type: "method", detail: "GetValue() → str — Get current value" },
	{ label: "SetValue", type: "method", detail: "SetValue(value) — Set current value" },
	{ label: "Append", type: "method", detail: "Append(item) — Add item to list" },
	{ label: "Insert", type: "method", detail: "Insert(item, pos) — Insert item at position" },
	{ label: "Delete", type: "method", detail: "Delete(n) — Delete item at index" },
	{ label: "Clear", type: "method", detail: "Clear() — Remove all items" },
	{ label: "GetSelection", type: "method", detail: "GetSelection() → int — Get selected index" },
	{ label: "SetSelection", type: "method", detail: "SetSelection(n) — Set selected index" },
	{ label: "GetString", type: "method", detail: "GetString(n) → str — Get item text" },
	{ label: "SetString", type: "method", detail: "SetString(n, string) — Set item text" },
	{ label: "GetCount", type: "method", detail: "GetCount() → int — Get number of items" },
	{ label: "FindString", type: "method", detail: "FindString(string) → int — Find item index" },
	{ label: "GetStringSelection", type: "method", detail: "GetStringSelection() → str — Get selected text" },
	{ label: "SetStringSelection", type: "method", detail: "SetStringSelection(string) — Select by text" },
	{ label: "IsListEmpty", type: "method", detail: "IsListEmpty() → bool" },
	{ label: "SetEditable", type: "method", detail: "SetEditable(editable) — Set editable state" },
];

const wxListbox: MethodCompletion[] = [
	{ label: "Append", type: "method", detail: "Append(item) — Add item to list" },
	{ label: "Insert", type: "method", detail: "Insert(item, pos) — Insert item at position" },
	{ label: "Delete", type: "method", detail: "Delete(n) — Delete item at index" },
	{ label: "Clear", type: "method", detail: "Clear() — Remove all items" },
	{ label: "GetSelection", type: "method", detail: "GetSelection() → int — Get selected index" },
	{ label: "SetSelection", type: "method", detail: "SetSelection(n) — Set selected index" },
	{ label: "GetSelections", type: "method", detail: "GetSelections() → list — Get all selected indices" },
	{ label: "GetString", type: "method", detail: "GetString(n) → str — Get item text" },
	{ label: "SetString", type: "method", detail: "SetString(n, string) — Set item text" },
	{ label: "GetCount", type: "method", detail: "GetCount() → int — Get number of items" },
	{ label: "FindString", type: "method", detail: "FindString(string) → int — Find item index" },
	{ label: "GetStringSelection", type: "method", detail: "GetStringSelection() → str — Get selected text" },
	{ label: "SetStringSelection", type: "method", detail: "SetStringSelection(string) — Select by text" },
	{ label: "Deselect", type: "method", detail: "Deselect(n) — Deselect item" },
	{ label: "IsSelected", type: "method", detail: "IsSelected(n) → bool" },
	{ label: "EnsureVisible", type: "method", detail: "EnsureVisible(n) — Scroll to make item visible" },
	{ label: "SetFirstItem", type: "method", detail: "SetFirstItem(n) — Scroll to item" },
	{ label: "HitTest", type: "method", detail: "HitTest(point) → int — Get item at point" },
];

const wxSlider: MethodCompletion[] = [
	{ label: "GetValue", type: "method", detail: "GetValue() → int — Get current value" },
	{ label: "SetValue", type: "method", detail: "SetValue(value) — Set current value" },
	{ label: "GetMin", type: "method", detail: "GetMin() → int — Get minimum value" },
	{ label: "GetMax", type: "method", detail: "GetMax() → int — Get maximum value" },
	{ label: "SetMin", type: "method", detail: "SetMin(minValue) — Set minimum value" },
	{ label: "SetMax", type: "method", detail: "SetMax(maxValue) — Set maximum value" },
	{ label: "SetRange", type: "method", detail: "SetRange(minValue, maxValue) — Set value range" },
	{ label: "SetTickFreq", type: "method", detail: "SetTickFreq(freq) — Set tick mark frequency" },
	{ label: "GetTickFreq", type: "method", detail: "GetTickFreq() → int" },
	{ label: "SetLineSize", type: "method", detail: "SetLineSize(lineSize) — Set arrow key step" },
	{ label: "SetPageSize", type: "method", detail: "SetPageSize(pageSize) — Set page up/down step" },
];

const wxSpinbox: MethodCompletion[] = [
	{ label: "GetValue", type: "method", detail: "GetValue() → int — Get current value" },
	{ label: "SetValue", type: "method", detail: "SetValue(value) — Set current value" },
	{ label: "GetMin", type: "method", detail: "GetMin() → int — Get minimum value" },
	{ label: "GetMax", type: "method", detail: "GetMax() → int — Get maximum value" },
	{ label: "SetRange", type: "method", detail: "SetRange(minVal, maxVal) — Set value range" },
	{ label: "GetRange", type: "method", detail: "GetRange() → (min, max) — Get value range" },
];

const wxProgressbar: MethodCompletion[] = [
	{ label: "GetValue", type: "method", detail: "GetValue() → int — Get current value" },
	{ label: "SetValue", type: "method", detail: "SetValue(pos) — Set current value" },
	{ label: "GetRange", type: "method", detail: "GetRange() → int — Get maximum value" },
	{ label: "SetRange", type: "method", detail: "SetRange(range) — Set maximum value" },
	{ label: "Pulse", type: "method", detail: "Pulse() — Pulse for indeterminate mode" },
	{ label: "IsVertical", type: "method", detail: "IsVertical() → bool" },
];

const wxImage: MethodCompletion[] = [
	{ label: "SetBitmap", type: "method", detail: "SetBitmap(bitmap) — Set displayed image" },
	{ label: "GetBitmap", type: "method", detail: "GetBitmap() → wx.Bitmap — Get displayed image" },
	{ label: "SetIcon", type: "method", detail: "SetIcon(icon) — Set displayed icon" },
];

const wxTreeview: MethodCompletion[] = [
	{ label: "AddRoot", type: "method", detail: "AddRoot(text, image?, data?) → TreeItemId — Add root item" },
	{ label: "AppendItem", type: "method", detail: "AppendItem(parent, text, image?, data?) → TreeItemId — Append child" },
	{ label: "InsertItem", type: "method", detail: "InsertItem(parent, previous, text) → TreeItemId — Insert item" },
	{ label: "PrependItem", type: "method", detail: "PrependItem(parent, text) → TreeItemId — Prepend child" },
	{ label: "Delete", type: "method", detail: "Delete(item) — Delete item" },
	{ label: "DeleteAllItems", type: "method", detail: "DeleteAllItems() — Delete all items" },
	{ label: "DeleteChildren", type: "method", detail: "DeleteChildren(item) — Delete children of item" },
	{ label: "GetSelection", type: "method", detail: "GetSelection() → TreeItemId — Get selected item" },
	{ label: "SelectItem", type: "method", detail: "SelectItem(item, select=True) — Select item" },
	{ label: "GetItemText", type: "method", detail: "GetItemText(item) → str — Get item text" },
	{ label: "SetItemText", type: "method", detail: "SetItemText(item, text) — Set item text" },
	{ label: "GetItemData", type: "method", detail: "GetItemData(item) → object — Get item data" },
	{ label: "SetItemData", type: "method", detail: "SetItemData(item, data) — Set item data" },
	{ label: "GetItemParent", type: "method", detail: "GetItemParent(item) → TreeItemId" },
	{ label: "GetRootItem", type: "method", detail: "GetRootItem() → TreeItemId — Get root item" },
	{ label: "GetChildrenCount", type: "method", detail: "GetChildrenCount(item, recursively=True) → int" },
	{ label: "ItemHasChildren", type: "method", detail: "ItemHasChildren(item) → bool" },
	{ label: "Expand", type: "method", detail: "Expand(item) — Expand item" },
	{ label: "Collapse", type: "method", detail: "Collapse(item) — Collapse item" },
	{ label: "CollapseAndReset", type: "method", detail: "CollapseAndReset(item) — Collapse and delete children" },
	{ label: "IsExpanded", type: "method", detail: "IsExpanded(item) → bool" },
	{ label: "EnsureVisible", type: "method", detail: "EnsureVisible(item) — Scroll to make item visible" },
	{ label: "SortChildren", type: "method", detail: "SortChildren(item) — Sort children alphabetically" },
	{ label: "GetCount", type: "method", detail: "GetCount() → int — Get total number of items" },
	{ label: "UnselectAll", type: "method", detail: "UnselectAll() — Clear selection" },
];

const wxNotebook: MethodCompletion[] = [
	{ label: "AddPage", type: "method", detail: "AddPage(page, text, select?, imageId?) — Add page" },
	{ label: "InsertPage", type: "method", detail: "InsertPage(index, page, text, select?) — Insert page" },
	{ label: "RemovePage", type: "method", detail: "RemovePage(page) — Remove page (don't delete)" },
	{ label: "DeletePage", type: "method", detail: "DeletePage(page) — Remove and delete page" },
	{ label: "DeleteAllPages", type: "method", detail: "DeleteAllPages() — Remove and delete all pages" },
	{ label: "GetSelection", type: "method", detail: "GetSelection() → int — Get selected page index" },
	{ label: "SetSelection", type: "method", detail: "SetSelection(page) — Select page by index" },
	{ label: "GetPageCount", type: "method", detail: "GetPageCount() → int — Get number of pages" },
	{ label: "GetPageText", type: "method", detail: "GetPageText(page) → str — Get page title" },
	{ label: "SetPageText", type: "method", detail: "SetPageText(page, text) — Set page title" },
	{ label: "GetPage", type: "method", detail: "GetPage(page) → wx.Window — Get page widget" },
	{ label: "GetCurrentPage", type: "method", detail: "GetCurrentPage() → wx.Window — Get selected page" },
];

const wxFrame: MethodCompletion[] = [
	{ label: "SetSizer", type: "method", detail: "SetSizer(sizer) — Set layout sizer" },
	{ label: "GetSizer", type: "method", detail: "GetSizer() → wx.Sizer" },
	{ label: "SetAutoLayout", type: "method", detail: "SetAutoLayout(autoLayout) — Enable auto layout" },
	{ label: "Fit", type: "method", detail: "Fit() — Resize to fit contents" },
	{ label: "FitInside", type: "method", detail: "FitInside() — Resize to fit virtual size" },
];

const wxMenubar: MethodCompletion[] = [
	{ label: "Append", type: "method", detail: "Append(menu, title) — Add menu to bar" },
	{ label: "Insert", type: "method", detail: "Insert(pos, menu, title) — Insert menu at position" },
	{ label: "Remove", type: "method", detail: "Remove(pos) → wx.Menu — Remove menu at position" },
	{ label: "GetMenu", type: "method", detail: "GetMenu(index) → wx.Menu — Get menu by index" },
	{ label: "GetMenuCount", type: "method", detail: "GetMenuCount() → int" },
	{ label: "FindMenu", type: "method", detail: "FindMenu(title) → int — Find menu index by title" },
	{ label: "FindMenuItem", type: "method", detail: "FindMenuItem(menuString, itemString) → int" },
	{ label: "Check", type: "method", detail: "Check(id, check) — Check/uncheck menu item" },
	{ label: "EnableTop", type: "method", detail: "EnableTop(pos, enable) — Enable/disable top-level menu" },
	{ label: "IsEnabledTop", type: "method", detail: "IsEnabledTop(pos) → bool" },
	{ label: "GetLabelTop", type: "method", detail: "GetLabelTop(pos) → str" },
	{ label: "SetLabelTop", type: "method", detail: "SetLabelTop(pos, label) — Set menu label" },
];

const wxStatusbar: MethodCompletion[] = [
	{ label: "SetStatusText", type: "method", detail: "SetStatusText(text, number=0) — Set status text" },
	{ label: "GetStatusText", type: "method", detail: "GetStatusText(number=0) → str — Get status text" },
	{ label: "SetFieldsCount", type: "method", detail: "SetFieldsCount(number) — Set number of fields" },
	{ label: "GetFieldsCount", type: "method", detail: "GetFieldsCount() → int" },
	{ label: "SetStatusWidths", type: "method", detail: "SetStatusWidths(widths) — Set field widths" },
	{ label: "PushStatusText", type: "method", detail: "PushStatusText(text, number=0) — Push status text" },
	{ label: "PopStatusText", type: "method", detail: "PopStatusText(number=0) — Pop status text" },
];

const wxToolbar: MethodCompletion[] = [
	{ label: "AddTool", type: "method", detail: "AddTool(toolId, label, bitmap, ...) — Add tool button" },
	{ label: "AddSeparator", type: "method", detail: "AddSeparator() — Add separator" },
	{ label: "AddStretchableSpace", type: "method", detail: "AddStretchableSpace() — Add flexible space" },
	{ label: "AddControl", type: "method", detail: "AddControl(control) — Add custom control" },
	{ label: "InsertTool", type: "method", detail: "InsertTool(pos, toolId, label, bitmap) — Insert tool" },
	{ label: "DeleteTool", type: "method", detail: "DeleteTool(toolId) — Delete tool by ID" },
	{ label: "DeleteToolByPos", type: "method", detail: "DeleteToolByPos(pos) — Delete tool by position" },
	{ label: "EnableTool", type: "method", detail: "EnableTool(toolId, enable) — Enable/disable tool" },
	{ label: "ToggleTool", type: "method", detail: "ToggleTool(toolId, toggle) — Toggle tool state" },
	{ label: "GetToolState", type: "method", detail: "GetToolState(toolId) → bool — Get toggle state" },
	{ label: "Realize", type: "method", detail: "Realize() — Apply toolbar changes" },
	{ label: "GetToolsCount", type: "method", detail: "GetToolsCount() → int" },
	{ label: "ClearTools", type: "method", detail: "ClearTools() — Remove all tools" },
];

const wxCanvas: MethodCompletion[] = [
	{ label: "SetBitmap", type: "method", detail: "SetBitmap(bitmap) — Set displayed bitmap" },
	{ label: "GetBitmap", type: "method", detail: "GetBitmap() → wx.Bitmap" },
];

const wxPanedwindow: MethodCompletion[] = [
	{ label: "SplitVertically", type: "method", detail: "SplitVertically(win1, win2, sashPos?) — Split vertically" },
	{ label: "SplitHorizontally", type: "method", detail: "SplitHorizontally(win1, win2, sashPos?) — Split horizontally" },
	{ label: "Unsplit", type: "method", detail: "Unsplit(toRemove?) — Unsplit window" },
	{ label: "IsSplit", type: "method", detail: "IsSplit() → bool" },
	{ label: "SetSashPosition", type: "method", detail: "SetSashPosition(position) — Set sash position" },
	{ label: "GetSashPosition", type: "method", detail: "GetSashPosition() → int" },
	{ label: "SetMinimumPaneSize", type: "method", detail: "SetMinimumPaneSize(paneSize) — Set min pane size" },
	{ label: "GetWindow1", type: "method", detail: "GetWindow1() → wx.Window" },
	{ label: "GetWindow2", type: "method", detail: "GetWindow2() → wx.Window" },
];

const wxScrollframe: MethodCompletion[] = [
	{ label: "SetScrollbars", type: "method", detail: "SetScrollbars(pixelsPerUnitX, pixelsPerUnitY, noUnitsX, noUnitsY)" },
	{ label: "SetScrollRate", type: "method", detail: "SetScrollRate(xstep, ystep) — Set scroll step size" },
	{ label: "Scroll", type: "method", detail: "Scroll(x, y) — Scroll to position" },
	{ label: "GetViewStart", type: "method", detail: "GetViewStart() → (x, y) — Get scroll position" },
	{ label: "SetVirtualSize", type: "method", detail: "SetVirtualSize(width, height) — Set virtual area size" },
	{ label: "EnableScrolling", type: "method", detail: "EnableScrolling(xScrolling, yScrolling)" },
	{ label: "SetSizer", type: "method", detail: "SetSizer(sizer) — Set layout sizer" },
];

// ─── Export ────────────────────────────────────────────────────────────────

export const wxpythonCompletions: Record<string, MethodCompletion[]> = {
	button: [...wxCommon, ...wxButton],
	label: [...wxCommon, ...wxLabel],
	entry: [...wxCommon, ...wxEntry],
	textarea: [...wxCommon, ...wxEntry],
	frame: [...wxCommon, ...wxFrame],
	checkbox: [...wxCommon, ...wxCheckbox],
	radio: [...wxCommon, ...wxRadio],
	combobox: [...wxCommon, ...wxCombobox],
	slider: [...wxCommon, ...wxSlider],
	spinbox: [...wxCommon, ...wxSpinbox],
	listbox: [...wxCommon, ...wxListbox],
	progressbar: [...wxCommon, ...wxProgressbar],
	separator: [...wxCommon],
	canvas: [...wxCommon, ...wxCanvas],
	image: [...wxCommon, ...wxImage],
	menubar: [...wxCommon, ...wxMenubar],
	treeview: [...wxCommon, ...wxTreeview],
	notebook: [...wxCommon, ...wxNotebook],
	labelframe: [...wxCommon, ...wxFrame],
	messagebox: [...wxCommon, ...wxButton],
	filepicker: [...wxCommon, ...wxEntry],
	scrollframe: [...wxCommon, ...wxScrollframe],
	panedwindow: [...wxCommon, ...wxPanedwindow],
	statusbar: [...wxCommon, ...wxStatusbar],
	toolbar: [...wxCommon, ...wxToolbar],
	datepicker: [...wxCommon, { label: "GetValue", type: "method", detail: "GetValue() → wx.DateTime" }, { label: "SetValue", type: "method", detail: "SetValue(dt) — Set date" }, { label: "SetRange", type: "method", detail: "SetRange(dt1, dt2) — Set date range" }],
	colorpicker: [...wxCommon, { label: "GetColour", type: "method", detail: "GetColour() → wx.Colour" }, { label: "SetColour", type: "method", detail: "SetColour(colour) — Set colour" }],
	hyperlink: [...wxCommon, { label: "GetURL", type: "method", detail: "GetURL() → str" }, { label: "SetURL", type: "method", detail: "SetURL(url) — Set link URL" }, { label: "GetLabel", type: "method", detail: "GetLabel() → str" }, { label: "SetLabel", type: "method", detail: "SetLabel(label) — Set link text" }],
	timer: [...wxCommon, ...wxLabel],
	led: [...wxCommon, ...wxCanvas],
	chart: [...wxCommon, ...wxCanvas],
	toggle: [...wxCommon, { label: "GetValue", type: "method", detail: "GetValue() → bool" }, { label: "SetValue", type: "method", detail: "SetValue(state) — Set toggle state" }, { label: "SetLabel", type: "method", detail: "SetLabel(label) — Set toggle text" }],
	switch: [...wxCommon, { label: "GetValue", type: "method", detail: "GetValue() → bool" }, { label: "SetValue", type: "method", detail: "SetValue(state) — Set switch state" }],
};
