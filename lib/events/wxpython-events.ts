/**
 * wxPython Framework Event Mappings
 * Maps generic event names to wxPython-specific event types and Bind() calls
 */

export interface WxPythonEventBinding {
	eventType: string; // wx event constant (e.g., "wx.EVT_BUTTON")
	signature: string; // Python method signature
	example?: string; // Example implementation
	eventClass?: string; // Event class name for type hints
}

export const wxPythonEventMap: Record<string, WxPythonEventBinding> = {
	// Button events
	on_click: {
		eventType: "wx.EVT_BUTTON",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    print("Button clicked")\n    event.Skip()  # Allow event to propagate',
	},
	on_double_click: {
		eventType: "wx.EVT_LEFT_DCLICK",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    print("Double clicked")\n    event.Skip()',
	},
	on_right_click: {
		eventType: "wx.EVT_RIGHT_DOWN",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    print("Right clicked")\n    event.Skip()',
	},

	// TextCtrl events
	on_change: {
		eventType: "wx.EVT_TEXT",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    text = event.GetString()\n    print(f"Text changed: {text}")',
	},
	on_key_press: {
		eventType: "wx.EVT_KEY_DOWN",
		signature: "(self, event)",
		eventClass: "wx.KeyEvent",
		example: 'def handler(self, event):\n    keycode = event.GetKeyCode()\n    print(f"Key pressed: {keycode}")\n    event.Skip()',
	},
	on_return: {
		eventType: "wx.EVT_TEXT_ENTER",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    text = event.GetString()\n    print(f"Enter pressed: {text}")',
	},

	// Checkbox events
	on_toggle: {
		eventType: "wx.EVT_CHECKBOX",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    is_checked = event.IsChecked()\n    print(f"Checkbox: {is_checked}")',
	},

	// RadioButton events
	on_select: {
		eventType: "wx.EVT_RADIOBUTTON",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    print("Radio button selected")',
	},

	// Slider events
	on_slide: {
		eventType: "wx.EVT_SLIDER",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    value = event.GetInt()\n    print(f"Slider value: {value}")',
	},
	on_slider: {
		eventType: "wx.EVT_SLIDER",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    value = event.GetInt()\n    print(f"Slider value: {value}")\n    event.Skip()',
	},

	// ComboBox/Choice events
	on_combobox_select: {
		eventType: "wx.EVT_COMBOBOX",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    selection = event.GetString()\n    print(f"Selected: {selection}")',
	},
	on_choice_select: {
		eventType: "wx.EVT_CHOICE",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    selection = event.GetString()\n    print(f"Selected: {selection}")',
	},

	// ListBox events
	on_listbox_select: {
		eventType: "wx.EVT_LISTBOX",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    selection = event.GetString()\n    print(f"Selected: {selection}")',
	},
	on_listbox: {
		eventType: "wx.EVT_LISTBOX",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    selection = event.GetSelection()\n    print(f"Selected index: {selection}")\n    event.Skip()',
	},
	on_listbox_dclick: {
		eventType: "wx.EVT_LISTBOX_DCLICK",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    selection = event.GetString()\n    print(f"Double clicked: {selection}")',
	},

	// SpinCtrl events
	on_spin: {
		eventType: "wx.EVT_SPINCTRL",
		signature: "(self, event)",
		eventClass: "wx.SpinEvent",
		example: 'def handler(self, event):\n    value = event.GetInt()\n    print(f"Spin value: {value}")',
	},

	// DatePickerCtrl events
	on_date_select: {
		eventType: "wx.adv.EVT_DATE_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.adv.DateEvent",
		example: 'def handler(self, event):\n    date = event.GetDate()\n    print(f"Date: {date.FormatISODate()}")',
	},
	on_month_change: {
		eventType: "wx.adv.EVT_DATE_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.adv.DateEvent",
		example: 'def handler(self, event):\n    # Month change triggers EVT_DATE_CHANGED',
	},
	on_year_change: {
		eventType: "wx.adv.EVT_DATE_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.adv.DateEvent",
		example: 'def handler(self, event):\n    # Year change triggers EVT_DATE_CHANGED',
	},

	// TimePickerCtrl events
	on_time_select: {
		eventType: "wx.adv.EVT_TIME_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.adv.DateEvent",
		example: 'def handler(self, event):\n    time = event.GetDate()\n    print(f"Time: {time.FormatISOTime()}")',
	},
	on_hour_change: {
		eventType: "wx.adv.EVT_TIME_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.adv.DateEvent",
		example: 'def handler(self, event):\n    # Hour change triggers EVT_TIME_CHANGED',
	},
	on_minute_change: {
		eventType: "wx.adv.EVT_TIME_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.adv.DateEvent",
		example: 'def handler(self, event):\n    # Minute change triggers EVT_TIME_CHANGED',
	},

	// ColourPickerCtrl events
	on_pick: {
		eventType: "wx.EVT_COLOURPICKER_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.ColourPickerEvent",
		example: 'def handler(self, event):\n    color = event.GetColour()\n    print(f"Color: {color.GetAsString()}")',
	},
	on_color_change: {
		eventType: "wx.EVT_COLOURPICKER_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.ColourPickerEvent",
		example: 'def handler(self, event):\n    color = event.GetColour()\n    rgb = f"#{color.Red():02x}{color.Green():02x}{color.Blue():02x}"\n    print(f"Color: {rgb}")',
	},

	// HyperlinkCtrl events
	on_link_click: {
		eventType: "wx.adv.EVT_HYPERLINK",
		signature: "(self, event)",
		eventClass: "wx.adv.HyperlinkEvent",
		example: 'def handler(self, event):\n    url = event.GetURL()\n    print(f"Link clicked: {url}")',
	},

	// Mouse events (generic)
	on_mouse_enter: {
		eventType: "wx.EVT_ENTER_WINDOW",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    print("Mouse entered")\n    event.Skip()',
	},
	on_mouse_leave: {
		eventType: "wx.EVT_LEAVE_WINDOW",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    print("Mouse left")\n    event.Skip()',
	},
	on_mouse_move: {
		eventType: "wx.EVT_MOTION",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    x, y = event.GetPosition()\n    print(f"Mouse at: ({x}, {y})")\n    event.Skip()',
	},

	// Focus events
	on_focus: {
		eventType: "wx.EVT_SET_FOCUS",
		signature: "(self, event)",
		eventClass: "wx.FocusEvent",
		example: 'def handler(self, event):\n    print("Gained focus")\n    event.Skip()',
	},
	on_blur: {
		eventType: "wx.EVT_KILL_FOCUS",
		signature: "(self, event)",
		eventClass: "wx.FocusEvent",
		example: 'def handler(self, event):\n    print("Lost focus")\n    event.Skip()',
	},

	// Paint events (Canvas)
	on_paint: {
		eventType: "wx.EVT_PAINT",
		signature: "(self, event)",
		eventClass: "wx.PaintEvent",
		example: 'def handler(self, event):\n    dc = wx.PaintDC(self.widget)\n    dc.Clear()\n    # Draw with dc methods\n    dc.DrawLine(0, 0, 100, 100)',
	},
	on_draw: {
		eventType: "wx.EVT_PAINT",
		signature: "(self, event)",
		eventClass: "wx.PaintEvent",
		example: 'def handler(self, event):\n    dc = wx.PaintDC(self.widget)\n    dc.Clear()\n    # Custom drawing code',
	},

	// Resize events
	on_resize: {
		eventType: "wx.EVT_SIZE",
		signature: "(self, event)",
		eventClass: "wx.SizeEvent",
		example: 'def handler(self, event):\n    size = event.GetSize()\n    print(f"Resized: {size.width}x{size.height}")\n    event.Skip()',
	},

	// Timer events
	on_tick: {
		eventType: "wx.EVT_TIMER",
		signature: "(self, event)",
		eventClass: "wx.TimerEvent",
		example: 'def handler(self, event):\n    print("Timer tick")\n    # Timer fires at set interval',
	},
	on_timer: {
		eventType: "wx.EVT_TIMER",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Timer tick")\n    event.Skip()',
	},
	on_timer_start: {
		eventType: "Custom - call timer.Start()",
		signature: "(self)",
		example: 'def start_timer(self):\n    self.timer.Start(1000)  # milliseconds',
	},
	on_timer_stop: {
		eventType: "Custom - call timer.Stop()",
		signature: "(self)",
		example: 'def stop_timer(self):\n    self.timer.Stop()',
	},

	// TreeCtrl events
	on_tree_select: {
		eventType: "wx.EVT_TREE_SEL_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    item = event.GetItem()\n    text = self.tree.GetItemText(item)\n    print(f"Selected: {text}")',
	},
	on_expand: {
		eventType: "wx.EVT_TREE_ITEM_EXPANDING",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    item = event.GetItem()\n    print(f"Expanding: {item}")',
	},
	on_collapse: {
		eventType: "wx.EVT_TREE_ITEM_COLLAPSING",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    item = event.GetItem()\n    print(f"Collapsing: {item}")',
	},

	// Notebook events
	on_tab_change: {
		eventType: "wx.EVT_NOTEBOOK_PAGE_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.BookCtrlEvent",
		example: 'def handler(self, event):\n    page = event.GetSelection()\n    print(f"Tab changed to: {page}")',
	},

	// Splitter events
	on_sash_move: {
		eventType: "wx.EVT_SPLITTER_SASH_POS_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.SplitterEvent",
		example: 'def handler(self, event):\n    pos = event.GetSashPosition()\n    print(f"Sash position: {pos}")',
	},

	// MessageDialog/FileDialog events
	on_dialog_result: {
		eventType: "N/A - ShowModal() returns result",
		signature: "(result)",
		example: '# Dialogs are modal in wxPython\nresult = wx.MessageBox("Message", "Title", wx.OK | wx.CANCEL)\nif result == wx.OK:\n    print("OK clicked")',
	},
	on_file_select: {
		eventType: "N/A - ShowModal() returns result",
		signature: "(path)",
		example: '# File dialog example\ndlg = wx.FileDialog(self, "Choose file")\nif dlg.ShowModal() == wx.ID_OK:\n    path = dlg.GetPath()\n    print(f"Selected: {path}")\ndlg.Destroy()',
	},

	// StatusBar events
	on_statusbar_click: {
		eventType: "wx.EVT_LEFT_DOWN",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    print("Status bar clicked")\n    event.Skip()',
	},

	// Custom LED/Chart events
	on_state_change: {
		eventType: "Custom - trigger EVT_PAINT",
		signature: "(self)",
		example: 'def toggle_led(self):\n    self.led_state = not self.led_state\n    self.Refresh()  # Trigger repaint',
	},
	on_data_change: {
		eventType: "Custom - trigger EVT_PAINT",
		signature: "(self, data)",
		example: 'def update_chart(self, data):\n    self.chart_data = data\n    self.Refresh()  # Trigger repaint',
	},

	// --- StaticText (Label) click events ---
	on_label_click: {
		eventType: "wx.EVT_LEFT_DOWN",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    print("Label clicked")\n    event.Skip()',
	},

	// --- Image (wx.StaticBitmap) click ---
	on_image_click: {
		eventType: "wx.EVT_LEFT_DOWN",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    print("Image clicked")\n    event.Skip()',
	},

	// --- TextCtrl multi-line change ---
	on_text_change: {
		eventType: "wx.EVT_TEXT",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    text = event.GetString()\n    print(f"Text changed ({len(text)} chars)")',
	},

	// --- CheckBox toggle ---
	on_checkbox_toggle: {
		eventType: "wx.EVT_CHECKBOX",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    is_checked = event.IsChecked()\n    print(f"Checkbox: {is_checked}")',
	},
	on_checkbox: {
		eventType: "wx.EVT_CHECKBOX",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    is_checked = event.IsChecked()\n    print(f"Checkbox: {is_checked}")\n    event.Skip()',
	},

	// --- RadioButton select ---
	on_radio_select: {
		eventType: "wx.EVT_RADIOBUTTON",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    label = event.GetEventObject().GetLabel()\n    print(f"Radio selected: {label}")',
	},

	// --- ComboBox text change ---
	on_combobox_change: {
		eventType: "wx.EVT_TEXT",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    text = event.GetString()\n    print(f"ComboBox text changed: {text}")',
	},

	// --- Slider value change ---
	on_value_change: {
		eventType: "wx.EVT_SLIDER",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    value = event.GetInt()\n    print(f"Value changed: {value}")',
	},

	// --- SpinCtrl change ---
	on_spinbox_change: {
		eventType: "wx.EVT_SPINCTRL",
		signature: "(self, event)",
		eventClass: "wx.SpinEvent",
		example: 'def handler(self, event):\n    value = event.GetInt()\n    print(f"SpinCtrl changed: {value}")',
	},
	on_increment: {
		eventType: "wx.EVT_SPINCTRL",
		signature: "(self, event)",
		eventClass: "wx.SpinEvent",
		example: 'def handler(self, event):\n    value = event.GetInt()\n    print(f"Spin value: {value}")',
	},

	// --- Gauge (ProgressBar) complete ---
	on_progress_complete: {
		eventType: "Custom - check value manually",
		signature: "(self)",
		example: 'def check_progress(self):\n    if self.gauge.GetValue() >= self.gauge.GetRange():\n        print("Progress complete")',
	},

	// --- Notebook page change ---
	on_notebook_tab_change: {
		eventType: "wx.EVT_NOTEBOOK_PAGE_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.BookCtrlEvent",
		example: 'def handler(self, event):\n    page = event.GetSelection()\n    tab_text = self.notebook.GetPageText(page)\n    print(f"Tab changed to [{page}]: {tab_text}")',
	},

	// --- Canvas drag ---
	on_canvas_drag: {
		eventType: "wx.EVT_MOTION",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    if event.Dragging() and event.LeftIsDown():\n        x, y = event.GetPosition()\n        print(f"Dragging at ({x}, {y})")\n    event.Skip()',
	},

	// --- DatePickerCtrl date change ---
	on_date_change: {
		eventType: "wx.adv.EVT_DATE_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.adv.DateEvent",
		example: 'def handler(self, event):\n    date = event.GetDate()\n    print(f"Date changed: {date.FormatISODate()}")',
	},

	// --- TimePickerCtrl time change ---
	on_time_change: {
		eventType: "wx.adv.EVT_TIME_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.adv.DateEvent",
		example: 'def handler(self, event):\n    time = event.GetDate()\n    print(f"Time changed: {time.FormatISOTime()}")',
	},

	// --- ColourPickerCtrl color change (widget-specific) ---
	on_colorpicker_change: {
		eventType: "wx.EVT_COLOURPICKER_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.ColourPickerEvent",
		example: 'def handler(self, event):\n    color = event.GetColour()\n    rgb = f"#{color.Red():02x}{color.Green():02x}{color.Blue():02x}"\n    print(f"Color changed: {rgb}")',
	},

	// --- HyperlinkCtrl click ---
	on_hyperlink_click: {
		eventType: "wx.adv.EVT_HYPERLINK",
		signature: "(self, event)",
		eventClass: "wx.adv.HyperlinkEvent",
		example: 'def handler(self, event):\n    url = event.GetURL()\n    print(f"Hyperlink clicked: {url}")',
	},

	// --- FilePickerCtrl widget ---
	on_filepicker_select: {
		eventType: "wx.EVT_FILEPICKER_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.FileDirPickerEvent",
		example: 'def handler(self, event):\n    path = event.GetPath()\n    print(f"File selected: {path}")',
	},

	// --- Timer tick ---
	on_timer_tick: {
		eventType: "wx.EVT_TIMER",
		signature: "(self, event)",
		eventClass: "wx.TimerEvent",
		example: 'def handler(self, event):\n    print("Timer tick")',
	},

	// --- WebView navigate / load ---
	on_navigate: {
		eventType: "wx.html2.EVT_WEBVIEW_NAVIGATING",
		signature: "(self, event)",
		eventClass: "wx.html2.WebViewEvent",
		example: 'def handler(self, event):\n    url = event.GetURL()\n    print(f"WebView navigating to: {url}")',
	},
	on_load: {
		eventType: "wx.html2.EVT_WEBVIEW_LOADED",
		signature: "(self, event)",
		eventClass: "wx.html2.WebViewEvent",
		example: 'def handler(self, event):\n    url = event.GetURL()\n    print(f"WebView loaded: {url}")',
	},

	// --- Grid (table) ---
	on_table_select: {
		eventType: "wx.grid.EVT_GRID_SELECT_CELL",
		signature: "(self, event)",
		eventClass: "wx.grid.GridEvent",
		example: 'def handler(self, event):\n    print(f"Row {event.GetRow()}, column {event.GetCol()}")\n    event.Skip()',
	},
	on_table_sort: {
		eventType: "wx.grid.EVT_GRID_LABEL_LEFT_CLICK",
		signature: "(self, event)",
		eventClass: "wx.grid.GridEvent",
		example: 'def handler(self, event):\n    print(f"Row {event.GetRow()}, column {event.GetCol()}")\n    event.Skip()',
	},

	// --- Chart click (Panel-based) ---
	on_chart_click: {
		eventType: "wx.EVT_LEFT_DOWN",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    x, y = event.GetPosition()\n    print(f"Chart clicked at ({x}, {y})")\n    event.Skip()',
	},

	// --- LED toggle (Panel-based) ---
	on_led_toggle: {
		eventType: "Custom - trigger EVT_PAINT",
		signature: "(self)",
		example: 'def toggle_led(self):\n    self.led_on = not getattr(self, "led_on", False)\n    self.Refresh()\n    print(f"LED: {\'ON\' if self.led_on else \'OFF\'}")',
	},

	// --- CalendarCtrl date select ---
	on_calendar_select: {
		eventType: "wx.adv.EVT_CALENDAR_SEL_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.adv.CalendarEvent",
		example: 'def handler(self, event):\n    date = event.GetDate()\n    print(f"Calendar date: {date.FormatISODate()}")',
	},

	// --- StatusBar update ---
	on_statusbar_update: {
		eventType: "Custom - call SetStatusText()",
		signature: "(self)",
		example: 'def update_status(self, message):\n    self.GetStatusBar().SetStatusText(message)\n    print(f"Status bar: {message}")',
	},

	// --- MenuBar / Menu item ---
	on_menu_item_click: {
		eventType: "wx.EVT_MENU",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    menu_id = event.GetId()\n    print(f"Menu item clicked: id={menu_id}")',
	},

	// --- ToolBar button click ---
	on_toolbar_click: {
		eventType: "wx.EVT_TOOL",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    tool_id = event.GetId()\n    print(f"Toolbar tool clicked: id={tool_id}")',
	},

	// --- Toggle button (wx.ToggleButton) ---
	on_switch_toggle: {
		eventType: "wx.EVT_TOGGLEBUTTON",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    is_on = event.IsChecked()\n    print(f"Toggle: {\'ON\' if is_on else \'OFF\'}")',
	},

	// --- Scrollbar scroll ---
	on_scrollbar_scroll: {
		eventType: "wx.EVT_SCROLL",
		signature: "(self, event)",
		eventClass: "wx.ScrollEvent",
		example: 'def handler(self, event):\n    pos = event.GetPosition()\n    print(f"Scrollbar position: {pos}")',
	},

	// --- ScrolledWindow scroll ---
	on_scrollframe_scroll: {
		eventType: "wx.EVT_SCROLLWIN",
		signature: "(self, event)",
		eventClass: "wx.ScrollWinEvent",
		example: 'def handler(self, event):\n    pos = event.GetPosition()\n    print(f"ScrolledWindow position: {pos}")\n    event.Skip()',
	},

	// --- SplitterWindow sash ---
	on_panedwindow_sash: {
		eventType: "wx.EVT_SPLITTER_SASH_POS_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.SplitterEvent",
		example: 'def handler(self, event):\n    pos = event.GetSashPosition()\n    print(f"Sash moved to: {pos}")',
	},

	// --- Panel / StaticBox configure ---
	on_frame_configure: {
		eventType: "wx.EVT_SIZE",
		signature: "(self, event)",
		eventClass: "wx.SizeEvent",
		example: 'def handler(self, event):\n    size = event.GetSize()\n    print(f"Frame resized: {size.width}x{size.height}")\n    event.Skip()',
	},

	// --- ActivityIndicator (BusyCursor / custom panel) ---
	on_activity_start: {
		eventType: "Custom - show busy indicator",
		signature: "(self)",
		example: 'def start_activity(self):\n    wx.BeginBusyCursor()\n    print("Activity started")',
	},
	on_activity_stop: {
		eventType: "Custom - hide busy indicator",
		signature: "(self)",
		example: 'def stop_activity(self):\n    wx.EndBusyCursor()\n    print("Activity stopped")',
	},

	// --- MessageDialog result ---
	on_messagebox_result: {
		eventType: "N/A - ShowModal() returns result",
		signature: "(result)",
		example: 'def show_dialog(self):\n    result = wx.MessageBox("Proceed?", "Confirm", wx.YES_NO)\n    if result == wx.YES:\n        print("User clicked Yes")',
	},
	on_yes_clicked: {
		eventType: "wx.EVT_BUTTON",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Yes clicked")\n    event.Skip()',
	},
	on_no_clicked: {
		eventType: "wx.EVT_BUTTON",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("No clicked")\n    event.Skip()',
	},
	on_ok_clicked: {
		eventType: "wx.EVT_BUTTON",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("OK clicked")\n    event.Skip()',
	},
	on_cancel_clicked: {
		eventType: "wx.EVT_BUTTON",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Cancel clicked")\n    event.Skip()',
	},
	on_button_click: {
		eventType: "wx.EVT_BUTTON",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Button clicked")\n    event.Skip()',
	},

	// --- TextCtrl focus events ---
	on_entry_focus_in: {
		eventType: "wx.EVT_SET_FOCUS",
		signature: "(self, event)",
		eventClass: "wx.FocusEvent",
		example: 'def handler(self, event):\n    print("TextCtrl gained focus")\n    event.Skip()',
	},
	on_entry_focus_out: {
		eventType: "wx.EVT_KILL_FOCUS",
		signature: "(self, event)",
		eventClass: "wx.FocusEvent",
		example: 'def handler(self, event):\n    text = event.GetEventObject().GetValue()\n    print(f"TextCtrl lost focus, value: {text}")\n    event.Skip()',
	},
	on_entry_return: {
		eventType: "wx.EVT_TEXT_ENTER",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    text = event.GetString()\n    print(f"TextCtrl submitted: {text}")',
	},

	// --- Key press ---
	on_key_release: {
		eventType: "wx.EVT_KEY_UP",
		signature: "(self, event)",
		eventClass: "wx.KeyEvent",
		example: 'def handler(self, event):\n    keycode = event.GetKeyCode()\n    print(f"Key released: {keycode}")\n    event.Skip()',
	},

	// --- Mouse events (comprehensive) ---
	on_left_down: {
		eventType: "wx.EVT_LEFT_DOWN",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    x, y = event.GetPosition()\n    print(f"Left mouse down at ({x}, {y})")\n    event.Skip()',
	},
	on_left_up: {
		eventType: "wx.EVT_LEFT_UP",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    print("Left mouse up")\n    event.Skip()',
	},
	on_left_dclick: {
		eventType: "wx.EVT_LEFT_DCLICK",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    print("Left double-click")\n    event.Skip()',
	},
	on_right_down: {
		eventType: "wx.EVT_RIGHT_DOWN",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    x, y = event.GetPosition()\n    print(f"Right mouse down at ({x}, {y})")\n    event.Skip()',
	},
	on_right_up: {
		eventType: "wx.EVT_RIGHT_UP",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    print("Right mouse up")\n    event.Skip()',
	},
	on_right_dclick: {
		eventType: "wx.EVT_RIGHT_DCLICK",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    print("Right double-click")\n    event.Skip()',
	},
	on_middle_down: {
		eventType: "wx.EVT_MIDDLE_DOWN",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    print("Middle mouse down")\n    event.Skip()',
	},
	on_middle_up: {
		eventType: "wx.EVT_MIDDLE_UP",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    print("Middle mouse up")\n    event.Skip()',
	},
	on_middle_dclick: {
		eventType: "wx.EVT_MIDDLE_DCLICK",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    print("Middle double-click")\n    event.Skip()',
	},
	on_motion: {
		eventType: "wx.EVT_MOTION",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    x, y = event.GetPosition()\n    print(f"Mouse motion at ({x}, {y})")\n    event.Skip()',
	},
	on_enter_window: {
		eventType: "wx.EVT_ENTER_WINDOW",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    print("Mouse entered window")\n    event.Skip()',
	},
	on_leave_window: {
		eventType: "wx.EVT_LEAVE_WINDOW",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    print("Mouse left window")\n    event.Skip()',
	},
	on_mousewheel: {
		eventType: "wx.EVT_MOUSEWHEEL",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    rotation = event.GetWheelRotation()\n    print(f"Mouse wheel: {rotation}")\n    event.Skip()',
	},

	// --- Keyboard events ---
	on_key_down: {
		eventType: "wx.EVT_KEY_DOWN",
		signature: "(self, event)",
		eventClass: "wx.KeyEvent",
		example: 'def handler(self, event):\n    keycode = event.GetKeyCode()\n    print(f"Key down: {keycode}")\n    event.Skip()',
	},
	on_key_up: {
		eventType: "wx.EVT_KEY_UP",
		signature: "(self, event)",
		eventClass: "wx.KeyEvent",
		example: 'def handler(self, event):\n    keycode = event.GetKeyCode()\n    print(f"Key up: {keycode}")\n    event.Skip()',
	},
	on_char: {
		eventType: "wx.EVT_CHAR",
		signature: "(self, event)",
		eventClass: "wx.KeyEvent",
		example: 'def handler(self, event):\n    keycode = event.GetKeyCode()\n    print(f"Char event: {keycode}")\n    event.Skip()',
	},

	// --- Focus events ---
	on_set_focus: {
		eventType: "wx.EVT_SET_FOCUS",
		signature: "(self, event)",
		eventClass: "wx.FocusEvent",
		example: 'def handler(self, event):\n    print("Widget gained focus")\n    event.Skip()',
	},
	on_kill_focus: {
		eventType: "wx.EVT_KILL_FOCUS",
		signature: "(self, event)",
		eventClass: "wx.FocusEvent",
		example: 'def handler(self, event):\n    print("Widget lost focus")\n    event.Skip()',
	},

	// --- Window/Widget lifecycle events ---
	on_close: {
		eventType: "wx.EVT_CLOSE",
		signature: "(self, event)",
		eventClass: "wx.CloseEvent",
		example: 'def handler(self, event):\n    print("Window closing")\n    event.Skip()  # Or event.Veto() to prevent',
	},
	on_activate: {
		eventType: "wx.EVT_ACTIVATE",
		signature: "(self, event)",
		eventClass: "wx.ActivateEvent",
		example: 'def handler(self, event):\n    is_active = event.GetActive()\n    print(f"Window activate: {is_active}")\n    event.Skip()',
	},
	on_maximize: {
		eventType: "wx.EVT_MAXIMIZE",
		signature: "(self, event)",
		eventClass: "wx.MaximizeEvent",
		example: 'def handler(self, event):\n    print("Window maximized")\n    event.Skip()',
	},
	on_iconize: {
		eventType: "wx.EVT_ICONIZE",
		signature: "(self, event)",
		eventClass: "wx.IconizeEvent",
		example: 'def handler(self, event):\n    is_iconized = event.IsIconized()\n    print(f"Window iconized: {is_iconized}")\n    event.Skip()',
	},
	on_show: {
		eventType: "wx.EVT_SHOW",
		signature: "(self, event)",
		eventClass: "wx.ShowEvent",
		example: 'def handler(self, event):\n    is_shown = event.IsShown()\n    print(f"Window shown: {is_shown}")\n    event.Skip()',
	},
	on_size: {
		eventType: "wx.EVT_SIZE",
		signature: "(self, event)",
		eventClass: "wx.SizeEvent",
		example: 'def handler(self, event):\n    size = event.GetSize()\n    print(f"Size changed: {size.width}x{size.height}")\n    event.Skip()',
	},
	on_sizing: {
		eventType: "wx.EVT_SIZING",
		signature: "(self, event)",
		eventClass: "wx.SizeEvent",
		example: 'def handler(self, event):\n    print("Window sizing")\n    event.Skip()',
	},
	on_move: {
		eventType: "wx.EVT_MOVE",
		signature: "(self, event)",
		eventClass: "wx.MoveEvent",
		example: 'def handler(self, event):\n    pos = event.GetPosition()\n    print(f"Window moved to: ({pos.x}, {pos.y})")\n    event.Skip()',
	},
	on_moving: {
		eventType: "wx.EVT_MOVING",
		signature: "(self, event)",
		eventClass: "wx.MoveEvent",
		example: 'def handler(self, event):\n    print("Window moving")\n    event.Skip()',
	},
	on_erase_background: {
		eventType: "wx.EVT_ERASE_BACKGROUND",
		signature: "(self, event)",
		eventClass: "wx.EraseEvent",
		example: 'def handler(self, event):\n    # Handle background erase\n    event.Skip()',
	},

	// --- TextCtrl specific events ---
	on_text: {
		eventType: "wx.EVT_TEXT",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    text = event.GetString()\n    print(f"Text changed: {text}")',
	},
	on_text_enter: {
		eventType: "wx.EVT_TEXT_ENTER",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    text = event.GetString()\n    print(f"Enter pressed: {text}")',
	},
	on_text_maxlen: {
		eventType: "wx.EVT_TEXT_MAXLEN",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    print("Maximum text length reached")',
	},

	// --- Choice specific events ---
	on_choice: {
		eventType: "wx.EVT_CHOICE",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    selection = event.GetString()\n    print(f"Choice selected: {selection}")',
	},

	// --- ComboBox specific events ---
	on_combobox: {
		eventType: "wx.EVT_COMBOBOX",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    selection = event.GetString()\n    print(f"ComboBox selected: {selection}")',
	},
	on_combobox_dropdown: {
		eventType: "wx.EVT_COMBOBOX_DROPDOWN",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    print("ComboBox dropdown opened")',
	},
	on_combobox_closeup: {
		eventType: "wx.EVT_COMBOBOX_CLOSEUP",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    print("ComboBox dropdown closed")',
	},

	// --- RadioButton specific events ---
	on_radiobutton: {
		eventType: "wx.EVT_RADIOBUTTON",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    print("Radio button selected")',
	},

	// --- SpinCtrl specific events ---
	on_spinctrl: {
		eventType: "wx.EVT_SPINCTRL",
		signature: "(self, event)",
		eventClass: "wx.SpinEvent",
		example: 'def handler(self, event):\n    value = event.GetInt()\n    print(f"SpinCtrl value: {value}")',
	},
	on_spin_up: {
		eventType: "wx.EVT_SPIN_UP",
		signature: "(self, event)",
		eventClass: "wx.SpinEvent",
		example: 'def handler(self, event):\n    print("Spin up")\n    event.Skip()',
	},
	on_spin_down: {
		eventType: "wx.EVT_SPIN_DOWN",
		signature: "(self, event)",
		eventClass: "wx.SpinEvent",
		example: 'def handler(self, event):\n    print("Spin down")\n    event.Skip()',
	},

	// --- Grid (table) events ---
	on_grid_select_cell: {
		eventType: "wx.grid.EVT_GRID_SELECT_CELL",
		signature: "(self, event)",
		eventClass: "wx.grid.GridEvent",
		example: 'def handler(self, event):\n    print(f"Row {event.GetRow()}, column {event.GetCol()}")\n    event.Skip()',
	},
	on_grid_cell_left_click: {
		eventType: "wx.grid.EVT_GRID_CELL_LEFT_CLICK",
		signature: "(self, event)",
		eventClass: "wx.grid.GridEvent",
		example: 'def handler(self, event):\n    print(f"Row {event.GetRow()}, column {event.GetCol()}")\n    event.Skip()',
	},
	on_grid_cell_left_dclick: {
		eventType: "wx.grid.EVT_GRID_CELL_LEFT_DCLICK",
		signature: "(self, event)",
		eventClass: "wx.grid.GridEvent",
		example: 'def handler(self, event):\n    print(f"Row {event.GetRow()}, column {event.GetCol()}")\n    event.Skip()',
	},
	on_grid_cell_right_click: {
		eventType: "wx.grid.EVT_GRID_CELL_RIGHT_CLICK",
		signature: "(self, event)",
		eventClass: "wx.grid.GridEvent",
		example: 'def handler(self, event):\n    print(f"Row {event.GetRow()}, column {event.GetCol()}")\n    event.Skip()',
	},
	on_grid_cell_changed: {
		eventType: "wx.grid.EVT_GRID_CELL_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.grid.GridEvent",
		example: 'def handler(self, event):\n    print(f"Row {event.GetRow()}, column {event.GetCol()}")\n    event.Skip()',
	},
	on_grid_label_left_click: {
		eventType: "wx.grid.EVT_GRID_LABEL_LEFT_CLICK",
		signature: "(self, event)",
		eventClass: "wx.grid.GridEvent",
		example: 'def handler(self, event):\n    print(f"Column header clicked: {event.GetCol()}")\n    event.Skip()',
	},
	on_grid_label_right_click: {
		eventType: "wx.grid.EVT_GRID_LABEL_RIGHT_CLICK",
		signature: "(self, event)",
		eventClass: "wx.grid.GridEvent",
		example: 'def handler(self, event):\n    print(f"Column header right-clicked: {event.GetCol()}")\n    event.Skip()',
	},
	on_grid_editor_shown: {
		eventType: "wx.grid.EVT_GRID_EDITOR_SHOWN",
		signature: "(self, event)",
		eventClass: "wx.grid.GridEvent",
		example: 'def handler(self, event):\n    print(f"Row {event.GetRow()}, column {event.GetCol()}")\n    event.Skip()',
	},
	on_grid_col_size: {
		eventType: "wx.grid.EVT_GRID_COL_SIZE",
		signature: "(self, event)",
		eventClass: "wx.grid.GridSizeEvent",
		example: 'def handler(self, event):\n    print(f"Column resized: {event.GetRowOrCol()}")\n    event.Skip()',
	},

	// --- TreeCtrl events ---
	on_tree_sel_changed: {
		eventType: "wx.EVT_TREE_SEL_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    item = event.GetItem()\n    text = self.tree.GetItemText(item)\n    print(f"Selection changed: {text}")',
	},
	on_tree_item_expanding: {
		eventType: "wx.EVT_TREE_ITEM_EXPANDING",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    item = event.GetItem()\n    print(f"Item expanding: {item}")',
	},
	on_tree_item_expanded: {
		eventType: "wx.EVT_TREE_ITEM_EXPANDED",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    item = event.GetItem()\n    print(f"Item expanded: {item}")',
	},
	on_tree_item_collapsing: {
		eventType: "wx.EVT_TREE_ITEM_COLLAPSING",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    item = event.GetItem()\n    print(f"Item collapsing: {item}")',
	},
	on_tree_item_collapsed: {
		eventType: "wx.EVT_TREE_ITEM_COLLAPSED",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    item = event.GetItem()\n    print(f"Item collapsed: {item}")',
	},
	on_tree_item_activated: {
		eventType: "wx.EVT_TREE_ITEM_ACTIVATED",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    item = event.GetItem()\n    print(f"Item activated: {item}")',
	},
	on_tree_item_right_click: {
		eventType: "wx.EVT_TREE_ITEM_RIGHT_CLICK",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    item = event.GetItem()\n    print(f"Item right-clicked: {item}")',
	},
	on_tree_item_menu: {
		eventType: "wx.EVT_TREE_ITEM_MENU",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    item = event.GetItem()\n    print(f"Item menu: {item}")',
	},
	on_tree_key_down: {
		eventType: "wx.EVT_TREE_KEY_DOWN",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    keycode = event.GetKeyCode()\n    print(f"Tree key down: {keycode}")',
	},
	on_tree_state_image_click: {
		eventType: "wx.EVT_TREE_STATE_IMAGE_CLICK",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    item = event.GetItem()\n    print(f"State image clicked: {item}")',
	},
	on_tree_item_gettooltip: {
		eventType: "wx.EVT_TREE_ITEM_GETTOOLTIP",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    item = event.GetItem()\n    event.SetToolTip("Custom tooltip")',
	},
	on_tree_begin_label_edit: {
		eventType: "wx.EVT_TREE_BEGIN_LABEL_EDIT",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    item = event.GetItem()\n    print(f"Begin label edit: {item}")',
	},
	on_tree_end_label_edit: {
		eventType: "wx.EVT_TREE_END_LABEL_EDIT",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    item = event.GetItem()\n    label = event.GetLabel()\n    print(f"End label edit: {label}")',
	},
	on_tree_begin_drag: {
		eventType: "wx.EVT_TREE_BEGIN_DRAG",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    item = event.GetItem()\n    print(f"Begin drag: {item}")',
	},
	on_tree_begin_rdrag: {
		eventType: "wx.EVT_TREE_BEGIN_RDRAG",
		signature: "(self, event)",
		eventClass: "wx.TreeEvent",
		example: 'def handler(self, event):\n    item = event.GetItem()\n    print(f"Begin right drag: {item}")',
	},

	// --- Notebook events ---
	on_notebook_page_changed: {
		eventType: "wx.EVT_NOTEBOOK_PAGE_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.BookCtrlEvent",
		example: 'def handler(self, event):\n    page = event.GetSelection()\n    print(f"Page changed to: {page}")',
	},
	on_notebook_page_changing: {
		eventType: "wx.EVT_NOTEBOOK_PAGE_CHANGING",
		signature: "(self, event)",
		eventClass: "wx.BookCtrlEvent",
		example: 'def handler(self, event):\n    old_page = event.GetOldSelection()\n    new_page = event.GetSelection()\n    print(f"Page changing from {old_page} to {new_page}")',
	},
	on_notebook_page_left_click: {
		eventType: "wx.EVT_LEFT_DOWN",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    # Custom handler for notebook tab clicks\n    event.Skip()',
	},
	on_notebook_page_right_click: {
		eventType: "wx.EVT_RIGHT_DOWN",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    # Custom handler for notebook tab right-clicks\n    event.Skip()',
	},
	on_notebook_page_middle_click: {
		eventType: "wx.EVT_MIDDLE_DOWN",
		signature: "(self, event)",
		eventClass: "wx.MouseEvent",
		example: 'def handler(self, event):\n    # Custom handler for notebook tab middle-clicks\n    event.Skip()',
	},

	// --- ScrollBar events ---
	on_scroll: {
		eventType: "wx.EVT_SCROLL",
		signature: "(self, event)",
		eventClass: "wx.ScrollEvent",
		example: 'def handler(self, event):\n    pos = event.GetPosition()\n    print(f"Scroll position: {pos}")',
	},
	on_scrollwin: {
		eventType: "wx.EVT_SCROLLWIN",
		signature: "(self, event)",
		eventClass: "wx.ScrollWinEvent",
		example: 'def handler(self, event):\n    pos = event.GetPosition()\n    print(f"Scroll window position: {pos}")\n    event.Skip()',
	},
	on_scroll_top: {
		eventType: "wx.EVT_SCROLL_TOP",
		signature: "(self, event)",
		eventClass: "wx.ScrollEvent",
		example: 'def handler(self, event):\n    print("Scrolled to top")',
	},
	on_scroll_bottom: {
		eventType: "wx.EVT_SCROLL_BOTTOM",
		signature: "(self, event)",
		eventClass: "wx.ScrollEvent",
		example: 'def handler(self, event):\n    print("Scrolled to bottom")',
	},
	on_scroll_lineup: {
		eventType: "wx.EVT_SCROLL_LINEUP",
		signature: "(self, event)",
		eventClass: "wx.ScrollEvent",
		example: 'def handler(self, event):\n    print("Scroll line up")',
	},
	on_scroll_linedown: {
		eventType: "wx.EVT_SCROLL_LINEDOWN",
		signature: "(self, event)",
		eventClass: "wx.ScrollEvent",
		example: 'def handler(self, event):\n    print("Scroll line down")',
	},
	on_scroll_pageup: {
		eventType: "wx.EVT_SCROLL_PAGEUP",
		signature: "(self, event)",
		eventClass: "wx.ScrollEvent",
		example: 'def handler(self, event):\n    print("Scroll page up")',
	},
	on_scroll_pagedown: {
		eventType: "wx.EVT_SCROLL_PAGEDOWN",
		signature: "(self, event)",
		eventClass: "wx.ScrollEvent",
		example: 'def handler(self, event):\n    print("Scroll page down")',
	},
	on_scroll_thumbtrack: {
		eventType: "wx.EVT_SCROLL_THUMBTRACK",
		signature: "(self, event)",
		eventClass: "wx.ScrollEvent",
		example: 'def handler(self, event):\n    pos = event.GetPosition()\n    print(f"Thumb tracking: {pos}")',
	},
	on_scroll_thumbrelease: {
		eventType: "wx.EVT_SCROLL_THUMBRELEASE",
		signature: "(self, event)",
		eventClass: "wx.ScrollEvent",
		example: 'def handler(self, event):\n    pos = event.GetPosition()\n    print(f"Thumb released: {pos}")',
	},
	on_scroll_endscroll: {
		eventType: "wx.EVT_SCROLL_ENDSCROLL",
		signature: "(self, event)",
		eventClass: "wx.ScrollEvent",
		example: 'def handler(self, event):\n    print("Scroll ended")',
	},

	// --- SplitterWindow events ---
	on_splitter_sash_pos_changed: {
		eventType: "wx.EVT_SPLITTER_SASH_POS_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.SplitterEvent",
		example: 'def handler(self, event):\n    pos = event.GetSashPosition()\n    print(f"Sash position changed: {pos}")',
	},
	on_splitter_sash_pos_changing: {
		eventType: "wx.EVT_SPLITTER_SASH_POS_CHANGING",
		signature: "(self, event)",
		eventClass: "wx.SplitterEvent",
		example: 'def handler(self, event):\n    pos = event.GetSashPosition()\n    print(f"Sash position changing: {pos}")',
	},
	on_splitter_doubleclicked: {
		eventType: "wx.EVT_SPLITTER_DOUBLECLICKED",
		signature: "(self, event)",
		eventClass: "wx.SplitterEvent",
		example: 'def handler(self, event):\n    print("Sash double-clicked")',
	},
	on_splitter_unsplit: {
		eventType: "wx.EVT_SPLITTER_UNSPLIT",
		signature: "(self, event)",
		eventClass: "wx.SplitterEvent",
		example: 'def handler(self, event):\n    print("Splitter unsplit")',
	},

	// --- Menu events ---
	on_menu: {
		eventType: "wx.EVT_MENU",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    menu_id = event.GetId()\n    print(f"Menu item selected: {menu_id}")',
	},
	on_menu_highlight: {
		eventType: "wx.EVT_MENU_HIGHLIGHT",
		signature: "(self, event)",
		eventClass: "wx.MenuEvent",
		example: 'def handler(self, event):\n    menu_id = event.GetId()\n    print(f"Menu item highlighted: {menu_id}")',
	},
	on_menu_open: {
		eventType: "wx.EVT_MENU_OPEN",
		signature: "(self, event)",
		eventClass: "wx.MenuEvent",
		example: 'def handler(self, event):\n    print("Menu opened")',
	},
	on_menu_close: {
		eventType: "wx.EVT_MENU_CLOSE",
		signature: "(self, event)",
		eventClass: "wx.MenuEvent",
		example: 'def handler(self, event):\n    print("Menu closed")',
	},

	// --- Tool/ToolBar events ---
	on_tool: {
		eventType: "wx.EVT_TOOL",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    tool_id = event.GetId()\n    print(f"Tool clicked: {tool_id}")',
	},
	on_tool_enter: {
		eventType: "wx.EVT_TOOL_ENTER",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    tool_id = event.GetId()\n    print(f"Tool entered: {tool_id}")',
	},
	on_tool_rclicked: {
		eventType: "wx.EVT_TOOL_RCLICKED",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    tool_id = event.GetId()\n    print(f"Tool right-clicked: {tool_id}")',
	},
	on_tool_dropdown_clicked: {
		eventType: "wx.EVT_TOOL_DROPDOWN",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    tool_id = event.GetId()\n    print(f"Tool dropdown clicked: {tool_id}")',
	},

	// --- WebView events ---
	on_webview_navigating: {
		eventType: "wx.html2.EVT_WEBVIEW_NAVIGATING",
		signature: "(self, event)",
		eventClass: "wx.html2.WebViewEvent",
		example: 'def handler(self, event):\n    url = event.GetURL()\n    print(f"WebView navigating to: {url}")',
	},
	on_webview_navigated: {
		eventType: "wx.html2.EVT_WEBVIEW_NAVIGATED",
		signature: "(self, event)",
		eventClass: "wx.html2.WebViewEvent",
		example: 'def handler(self, event):\n    url = event.GetURL()\n    print(f"WebView navigated to: {url}")',
	},
	on_webview_loaded: {
		eventType: "wx.html2.EVT_WEBVIEW_LOADED",
		signature: "(self, event)",
		eventClass: "wx.html2.WebViewEvent",
		example: 'def handler(self, event):\n    url = event.GetURL()\n    print(f"WebView loaded: {url}")',
	},
	on_webview_error: {
		eventType: "wx.html2.EVT_WEBVIEW_ERROR",
		signature: "(self, event)",
		eventClass: "wx.html2.WebViewEvent",
		example: 'def handler(self, event):\n    url = event.GetURL()\n    print(f"WebView error: {url}")',
	},
	on_webview_title_changed: {
		eventType: "wx.html2.EVT_WEBVIEW_TITLE_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.html2.WebViewEvent",
		example: 'def handler(self, event):\n    title = event.GetString()\n    print(f"WebView title changed: {title}")',
	},
	on_webview_full_screen_changed: {
		eventType: "wx.html2.EVT_WEBVIEW_FULLSCREEN_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.html2.WebViewEvent",
		example: 'def handler(self, event):\n    print("WebView fullscreen changed")',
	},
	on_webview_script_message_received: {
		eventType: "wx.html2.EVT_WEBVIEW_SCRIPT_MESSAGE_RECEIVED",
		signature: "(self, event)",
		eventClass: "wx.html2.WebViewEvent",
		example: 'def handler(self, event):\n    message = event.GetString()\n    print(f"WebView script message: {message}")',
	},

	// --- Calendar events ---
	on_calendar_sel_changed: {
		eventType: "wx.adv.EVT_CALENDAR_SEL_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.adv.CalendarEvent",
		example: 'def handler(self, event):\n    date = event.GetDate()\n    print(f"Calendar selection changed: {date.FormatISODate()}")',
	},
	on_calendar_doubleclicked: {
		eventType: "wx.adv.EVT_CALENDAR",
		signature: "(self, event)",
		eventClass: "wx.adv.CalendarEvent",
		example: 'def handler(self, event):\n    date = event.GetDate()\n    print(f"Calendar double-clicked: {date.FormatISODate()}")',
	},
	on_calendar_weekday_clicked: {
		eventType: "wx.adv.EVT_CALENDAR_WEEKDAY_CLICKED",
		signature: "(self, event)",
		eventClass: "wx.adv.CalendarEvent",
		example: 'def handler(self, event):\n    weekday = event.GetWeekDay()\n    print(f"Weekday clicked: {weekday}")',
	},
	on_calendar_month_changed: {
		eventType: "wx.adv.EVT_CALENDAR_MONTH",
		signature: "(self, event)",
		eventClass: "wx.adv.CalendarEvent",
		example: 'def handler(self, event):\n    date = event.GetDate()\n    print(f"Month changed: {date.GetMonth()}")',
	},
	on_calendar_year_changed: {
		eventType: "wx.adv.EVT_CALENDAR_YEAR",
		signature: "(self, event)",
		eventClass: "wx.adv.CalendarEvent",
		example: 'def handler(self, event):\n    date = event.GetDate()\n    print(f"Year changed: {date.GetYear()}")',
	},
	on_calendar_page_changed: {
		eventType: "wx.adv.EVT_CALENDAR_PAGE_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.adv.CalendarEvent",
		example: 'def handler(self, event):\n    print("Calendar page changed")',
	},

	// --- Date/Time picker events ---
	on_date_changed: {
		eventType: "wx.adv.EVT_DATE_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.adv.DateEvent",
		example: 'def handler(self, event):\n    date = event.GetDate()\n    print(f"Date changed: {date.FormatISODate()}")',
	},
	on_time_changed: {
		eventType: "wx.adv.EVT_TIME_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.adv.DateEvent",
		example: 'def handler(self, event):\n    time = event.GetDate()\n    print(f"Time changed: {time.FormatISOTime()}")',
	},

	// --- ColorPicker events ---
	on_colourpicker_changed: {
		eventType: "wx.EVT_COLOURPICKER_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.ColourPickerEvent",
		example: 'def handler(self, event):\n    color = event.GetColour()\n    print(f"Color changed: {color.GetAsString()}")',
	},

	// --- FilePicker events ---
	on_filepicker_changed: {
		eventType: "wx.EVT_FILEPICKER_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.FileDirPickerEvent",
		example: 'def handler(self, event):\n    path = event.GetPath()\n    print(f"File selected: {path}")',
	},

	// --- ToggleButton events ---
	on_togglebutton: {
		eventType: "wx.EVT_TOGGLEBUTTON",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    is_toggled = event.IsChecked()\n    print(f"Toggle button: {is_toggled}")',
	},

	// --- Context menu events ---
	on_context_menu: {
		eventType: "wx.EVT_CONTEXT_MENU",
		signature: "(self, event)",
		eventClass: "wx.ContextMenuEvent",
		example: 'def handler(self, event):\n    pos = event.GetPosition()\n    print(f"Context menu at: {pos}")',
	},

	// --- Drop files events ---
	on_drop_files: {
		eventType: "wx.EVT_DROP_FILES",
		signature: "(self, event)",
		eventClass: "wx.DropFilesEvent",
		example: 'def handler(self, event):\n    files = event.GetFiles()\n    print(f"Files dropped: {files}")',
	},

	// --- Hyperlink events ---
	on_hyperlink: {
		eventType: "wx.adv.EVT_HYPERLINK",
		signature: "(self, event)",
		eventClass: "wx.adv.HyperlinkEvent",
		example: 'def handler(self, event):\n    url = event.GetURL()\n    print(f"Hyperlink clicked: {url}")',
	},

	// --- Events of the remaining controls ---
	on_spinctrldouble: {
		eventType: "wx.EVT_SPINCTRLDOUBLE",
		signature: "(self, event)",
		eventClass: "wx.SpinDoubleEvent",
		example: 'def handler(self, event):\n    print(f"Value: {event.GetValue()}")',
	},
	on_radiobox: {
		eventType: "wx.EVT_RADIOBOX",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    print(f"Selected: {event.GetString()}")',
	},
	on_checklistbox: {
		eventType: "wx.EVT_CHECKLISTBOX",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    print(f"Item toggled: {event.GetInt()}")',
	},
	on_search: {
		eventType: "wx.EVT_SEARCH",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    print(f"Search for: {event.GetString()}")',
	},
	on_search_cancel: {
		eventType: "wx.EVT_SEARCH_CANCEL",
		signature: "(self, event)",
		eventClass: "wx.CommandEvent",
		example: 'def handler(self, event):\n    print("Search cancelled")\n    event.Skip()',
	},
	on_fontpicker_changed: {
		eventType: "wx.EVT_FONTPICKER_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.FontPickerEvent",
		example: 'def handler(self, event):\n    print(f"Font: {event.GetFont().GetNativeFontInfoUserDesc()}")',
	},
	on_collapsiblepane_changed: {
		eventType: "wx.EVT_COLLAPSIBLEPANE_CHANGED",
		signature: "(self, event)",
		eventClass: "wx.CollapsiblePaneEvent",
		example: 'def handler(self, event):\n    print(f"Collapsed: {event.GetCollapsed()}")',
	},
	on_taskbar_left_down: {
		eventType: "wx.adv.EVT_TASKBAR_LEFT_DOWN",
		signature: "(self, event)",
		eventClass: "wx.adv.TaskBarIconEvent",
		example: 'def handler(self, event):\n    print("Tray icon clicked")',
	},
	on_taskbar_left_dclick: {
		eventType: "wx.adv.EVT_TASKBAR_LEFT_DCLICK",
		signature: "(self, event)",
		eventClass: "wx.adv.TaskBarIconEvent",
		example: 'def handler(self, event):\n    print("Tray icon double-clicked")',
	},
	on_taskbar_right_down: {
		eventType: "wx.adv.EVT_TASKBAR_RIGHT_DOWN",
		signature: "(self, event)",
		eventClass: "wx.adv.TaskBarIconEvent",
		example: 'def handler(self, event):\n    print("Tray icon right-clicked")',
	},
};

/** Events every control sends. */
const COMMON_EVENTS = [
  'left_down', 'left_up', 'left_dclick', 'right_down', 'right_up',
  'motion', 'enter_window', 'leave_window',
  'key_down', 'key_up', 'char', 'set_focus', 'kill_focus',
  'size', 'move', 'context_menu',
];

const WXPYTHON_WIDGET_EVENTS: Record<string, string[]> = {
  // Button - wx.Button
  button: [
    'click', 'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'middle_down', 'middle_up', 'middle_dclick',
    'motion', 'enter_window', 'leave_window', 'mousewheel',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // Label - wx.StaticText
  label: [
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'middle_down', 'middle_up', 'middle_dclick',
    'motion', 'enter_window', 'leave_window', 'mousewheel',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // Entry/TextCtrl - wx.TextCtrl (single line)
  entry: [
    'text', 'text_enter', 'text_maxlen',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // Text/TextArea - wx.TextCtrl (multi-line)
  text: [
    'text', 'text_enter', 'text_maxlen',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  textarea: [
    'text', 'text_enter', 'text_maxlen',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // CheckBox - wx.CheckBox
  checkbox: [
    'checkbox',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // RadioButton - wx.RadioButton
  radio: [
    'radiobutton',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // ComboBox - wx.ComboBox
  combobox: [
    'combobox', 'combobox_dropdown', 'combobox_closeup',
    'text',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // Choice - wx.Choice
  choice: [
    'choice',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // ListBox - wx.ListBox
  listbox: [
    'listbox', 'listbox_dclick',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // TreeView/TreeCtrl - wx.TreeCtrl
  treeview: [
    'tree_sel_changed', 'tree_item_expanding', 'tree_item_expanded',
    'tree_item_collapsing', 'tree_item_collapsed',
    'tree_item_activated', 'tree_item_right_click', 'tree_item_menu',
    'tree_key_down', 'tree_state_image_click',
    'tree_begin_label_edit', 'tree_end_label_edit',
    'tree_begin_drag', 'tree_begin_rdrag',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // Slider - wx.Slider
  slider: [
    'slider',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // SpinBox/SpinCtrl - wx.SpinCtrl
  spinbox: [
    'spinctrl',
    'text', 'text_enter',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // Notebook - wx.Notebook
  notebook: [
    'notebook_page_changed', 'notebook_page_changing',
    'notebook_page_left_click', 'notebook_page_right_click', 'notebook_page_middle_click',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // Canvas - wx.Panel for drawing
  canvas: [
    'paint', 'erase_background',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'middle_down', 'middle_up', 'middle_dclick',
    'motion', 'enter_window', 'leave_window', 'mousewheel',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'size', 'move',
    'context_menu', 'drop_files'
  ],

  // ProgressBar - wx.Gauge
  progressbar: [
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // DatePicker - wx.adv.DatePickerCtrl
  datepicker: [
    'date_changed',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // TimePicker - wx.adv.TimePickerCtrl
  timepicker: [
    'time_changed',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // ColorPicker - wx.ColourPickerCtrl
  colorpicker: [
    'colourpicker_changed',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // Hyperlink - wx.adv.HyperlinkCtrl
  hyperlink: [
    'hyperlink',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // FilePicker - wx.FilePickerCtrl
  filepicker: [
    'filepicker_changed',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // Timer - wx.Timer
  timer: [
    'timer'
  ],

  // WebView - wx.html2.WebView
  webview: [
    'webview_navigating', 'webview_navigated', 'webview_loaded', 'webview_error',
    'webview_title_changed', 'webview_full_screen_changed', 'webview_script_message_received',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // Image - wx.StaticBitmap
  image: [
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'middle_down', 'middle_up', 'middle_dclick',
    'motion', 'enter_window', 'leave_window',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // StatusBar - wx.StatusBar
  statusbar: [
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // ToolBar - wx.ToolBar
  toolbar: [
    'tool', 'tool_enter', 'tool_rclicked',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // MenuBar - wx.MenuBar
  menubar: [
    'menu', 'menu_highlight', 'menu_open', 'menu_close'
  ],

  // Menu - wx.Menu
  menu: [
    'menu', 'menu_highlight', 'menu_open', 'menu_close'
  ],

  // ActivityIndicator - wx.ActivityIndicator
  activityindicator: [
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // Calendar - wx.adv.CalendarCtrl
  calendar: [
    'calendar_sel_changed', 'calendar_doubleclicked',
    'calendar_weekday_clicked', 'calendar_month_changed',
    'calendar_year_changed', 'calendar_page_changed',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // Chart - Custom wx.Panel
  chart: [
    'paint', 'erase_background',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window', 'mousewheel',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'size', 'move',
    'context_menu'
  ],

  // LED - Custom wx.Panel
  led: [
    'paint', 'erase_background',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'size', 'move',
    'context_menu'
  ],

  // Separator - wx.StaticLine
  separator: [
    'paint', 'size', 'move'
  ],

  // Frame - wx.Panel. The first four are events of the window it is in.
  frame: [
    'close', 'activate', 'maximize', 'iconize',
    'size', 'move',
    'paint', 'erase_background',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'context_menu', 'drop_files'
  ],

  // LabelFrame/StaticBox - wx.StaticBox
  labelframe: [
    'paint', 'size', 'move',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'context_menu'
  ],

  // ScrollFrame - wx.ScrolledWindow
  scrollframe: [
    'scrollwin',
    'paint', 'erase_background',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window', 'mousewheel',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'size', 'move',
    'context_menu', 'drop_files'
  ],

  // PanedWindow - wx.SplitterWindow
  panedwindow: [
    'splitter_sash_pos_changed', 'splitter_sash_pos_changing',
    'splitter_doubleclicked',
    'paint', 'size', 'move',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'context_menu'
  ],

  // ScrollBar - wx.ScrollBar
  scrollbar: [
    'scroll', 'scrollwin',
    'scroll_top', 'scroll_bottom',
    'scroll_lineup', 'scroll_linedown',
    'scroll_pageup', 'scroll_pagedown',
    'scroll_thumbtrack', 'scroll_thumbrelease', 'scroll_endscroll',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // Table - wx.grid.Grid
  table: [
    'grid_select_cell', 'grid_cell_left_click', 'grid_cell_left_dclick', 'grid_cell_right_click',
    'grid_cell_changed', 'grid_editor_shown',
    'grid_label_left_click', 'grid_label_right_click', 'grid_col_size',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window', 'mousewheel',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // Toggle - wx.ToggleButton
  toggle: [
    'togglebutton',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // Switch - wx.ToggleButton (alternate name)
  switch: [
    'togglebutton',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'motion', 'enter_window', 'leave_window',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'paint', 'size', 'move',
    'context_menu'
  ],

  // Panel - wx.Panel
  panel: [
    'paint', 'erase_background',
    'left_down', 'left_up', 'left_dclick',
    'right_down', 'right_up', 'right_dclick',
    'middle_down', 'middle_up', 'middle_dclick',
    'motion', 'enter_window', 'leave_window', 'mousewheel',
    'key_down', 'key_up', 'char',
    'set_focus', 'kill_focus',
    'size', 'move',
    'context_menu', 'drop_files'
  ],

  // MessageBox - wx.MessageBox / wx.MessageDialog
  messagebox: ['yes_clicked', 'no_clicked', 'ok_clicked', 'cancel_clicked'],

  doublespinbox: ['spinctrldouble', ...COMMON_EVENTS],
  passwordinput: ['text', 'text_enter', ...COMMON_EVENTS],
  searchctrl: ['text', 'text_enter', 'search', 'search_cancel', ...COMMON_EVENTS],
  plaintextedit: ['text', ...COMMON_EVENTS],
  radiobox: ['radiobox', ...COMMON_EVENTS],
  checklistbox: ['checklistbox', 'listbox', 'listbox_dclick', ...COMMON_EVENTS],
  collapsiblepane: ['collapsiblepane_changed', ...COMMON_EVENTS],
  fontpicker: ['fontpicker_changed', ...COMMON_EVENTS],
  systemtrayicon: ['taskbar_left_down', 'taskbar_left_dclick', 'taskbar_right_down'],
};

export function getWidgetEventsForType(widgetType: string): string[] {
  return WXPYTHON_WIDGET_EVENTS[widgetType] || ['click'];
}

/** The event a control sends for its main action: what a `command` runs on. */
const PRIMARY_EVENTS: Record<string, string> = {
	button: "wx.EVT_BUTTON",
	toggle: "wx.EVT_TOGGLEBUTTON",
	checkbox: "wx.EVT_CHECKBOX",
	radio: "wx.EVT_RADIOBUTTON",
	radiobox: "wx.EVT_RADIOBOX",
	slider: "wx.EVT_SLIDER",
	combobox: "wx.EVT_COMBOBOX",
	listbox: "wx.EVT_LISTBOX",
	checklistbox: "wx.EVT_CHECKLISTBOX",
	spinbox: "wx.EVT_SPINCTRL",
	doublespinbox: "wx.EVT_SPINCTRLDOUBLE",
	entry: "wx.EVT_TEXT",
	textarea: "wx.EVT_TEXT",
	passwordinput: "wx.EVT_TEXT",
	searchctrl: "wx.EVT_TEXT",
	plaintextedit: "wx.EVT_TEXT",
	colorpicker: "wx.EVT_COLOURPICKER_CHANGED",
	fontpicker: "wx.EVT_FONTPICKER_CHANGED",
	filepicker: "wx.EVT_FILEPICKER_CHANGED",
	datepicker: "wx.adv.EVT_DATE_CHANGED",
	timepicker: "wx.adv.EVT_TIME_CHANGED",
	calendar: "wx.adv.EVT_CALENDAR_SEL_CHANGED",
	hyperlink: "wx.adv.EVT_HYPERLINK",
	notebook: "wx.EVT_NOTEBOOK_PAGE_CHANGED",
	panedwindow: "wx.EVT_SPLITTER_SASH_POS_CHANGED",
	collapsiblepane: "wx.EVT_COLLAPSIBLEPANE_CHANGED",
	treeview: "wx.EVT_TREE_SEL_CHANGED",
	table: "wx.grid.EVT_GRID_SELECT_CELL",
	timer: "wx.EVT_TIMER",
	menubar: "wx.EVT_MENU",
	toolbar: "wx.EVT_TOOL",
	webview: "wx.html2.EVT_WEBVIEW_LOADED",
	systemtrayicon: "wx.adv.EVT_TASKBAR_LEFT_DOWN",
	scrollframe: "wx.EVT_SCROLLWIN",
};

/** Low-level events that any window can send. */
const WINDOW_EVENT =
	/^wx\.EVT_(LEFT|RIGHT|MIDDLE|MOUSEWHEEL|MOTION|ENTER_WINDOW|LEAVE_WINDOW|KEY|CHAR|SET_FOCUS|KILL_FOCUS|PAINT|ERASE_BACKGROUND|SIZE|MOVE|CONTEXT_MENU|DROP_FILES)/;

/** Event names of earlier versions, which listed the events of wx.ListCtrl for tables. */
const LEGACY_TABLE_EVENTS: Record<string, string> = {
	list_item_selected: "grid_select_cell",
	list_item_focused: "grid_select_cell",
	list_item_activated: "grid_cell_left_dclick",
	list_item_right_click: "grid_cell_right_click",
	list_col_click: "grid_label_left_click",
	list_col_right_click: "grid_label_right_click",
	list_col_end_drag: "grid_col_size",
	list_begin_label_edit: "grid_editor_shown",
	list_end_label_edit: "grid_cell_changed",
};

export function getPrimaryWxEvent(widgetType: string): string | null {
	return PRIMARY_EVENTS[widgetType] ?? null;
}

/**
 * The wx event constant for an event name on a type of widget, or null when that
 * widget never sends it. Generic names ("change", "select") mean the main event.
 */
export function resolveWxEvent(widgetType: string, event: string): string | null {
	const name = widgetType === "table" ? (LEGACY_TABLE_EVENTS[event] ?? event) : event;
	const constant = wxPythonEventMap[`on_${name}`]?.eventType;
	if (!constant?.startsWith("wx.")) return null;
	const sent = (WXPYTHON_WIDGET_EVENTS[widgetType] ?? []).map((e) => wxPythonEventMap[`on_${e}`]?.eventType);
	if (sent.includes(constant) || WINDOW_EVENT.test(constant)) return constant;
	if (!Object.values(PRIMARY_EVENTS).includes(constant)) return null;
	return PRIMARY_EVENTS[widgetType] ?? (name === "click" ? "wx.EVT_LEFT_DOWN" : null);
}

/**
 * Get wxPython-specific event binding for a generic event name
 */
export function getWxPythonEventBinding(eventName: string): WxPythonEventBinding | null {
	// Direct lookup first (for already-extracted generic names like "on_mouse_enter")
	if (wxPythonEventMap[eventName]) return wxPythonEventMap[eventName];
	// Fallback: strip widget name prefix (e.g., "on_button1_click" -> "on_click")
	const genericEvent = eventName.replace(/_[a-z0-9]+_/i, "_");
	return wxPythonEventMap[genericEvent] || null;
}

/**
 * Extract generic event name from widget-specific event name
 * Handles widget names with underscores correctly
 */
function extractGenericEventName(eventName: string, widgetName: string): string {
	// If we have the widget name, use it for precise extraction
	// e.g., "on_button_1_click" with widgetName="button_1" -> "on_click"
	if (widgetName && eventName.startsWith(`on_${widgetName}_`)) {
		return eventName.replace(`on_${widgetName}`, 'on');
	}

	// Fallback to regex-based extraction
	return eventName.replace(/_[a-z0-9]+_/i, "_");
}

/**
 * Look up event binding in the wxPython event map with normalization fallback.
 */
function findWxBinding(genericName: string): WxPythonEventBinding | null {
	if (wxPythonEventMap[genericName]) return wxPythonEventMap[genericName];

	// Try removing "ed" suffix
	if (genericName.endsWith('ed')) {
		const withoutEd = genericName.slice(0, -2);
		if (wxPythonEventMap[withoutEd]) return wxPythonEventMap[withoutEd];
		const withoutD = genericName.slice(0, -1);
		if (wxPythonEventMap[withoutD]) return wxPythonEventMap[withoutD];
	}

	return null;
}

/**
 * Generate wxPython event handler code snippet
 */
export function generateWxPythonEventHandler(
	eventName: string,
	widgetName: string,
	widgetType: string
): string {
	// Extract generic event name using widgetName for accurate matching
	const genericEventName = extractGenericEventName(eventName, widgetName);

	// Use normalized lookup that handles naming mismatches
	const binding = findWxBinding(genericEventName);

	if (!binding) {
		return `def ${eventName}(self, event):\n    """Handle ${eventName}"""\n    print("${eventName} triggered")\n    event.Skip()`;
	}

	// Use example if available - replace the placeholder handler name with actual event name
	if (binding.example) {
		const codeWithCorrectName = binding.example.replace(/def\s+handler\s*\(/, `def ${eventName}(`);
		return codeWithCorrectName;
	}

	return `def ${eventName}${binding.signature}:\n    """Handle ${widgetName} ${eventName}"""\n    print("${eventName} triggered")\n    event.Skip()`;
}

/**
 * Generate wxPython event binding code
 */
export function generateWxPythonEventBinding(
	widgetVarName: string,
	eventName: string,
	handlerName: string
): string {
	const binding = getWxPythonEventBinding(eventName);
	if (!binding || binding.eventType.startsWith("N/A") || binding.eventType.startsWith("Custom")) {
		return `# ${eventName}: ${binding ? binding.eventType : "No direct event binding"}`;
	}

	return `self.${widgetVarName}.Bind(${binding.eventType}, self.${handlerName})`;
}
