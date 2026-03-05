/**
 * Toga (BeeWare) Framework Event Mappings
 * Maps generic event names to Toga-specific callback parameters
 */

export interface TogaEventBinding {
	callback: string; // Toga callback parameter name (e.g., "on_press", "on_change")
	signature: string; // Python method signature
	example?: string; // Example implementation
}

export const togaEventMap: Record<string, TogaEventBinding> = {
	// Button events
	on_click: {
		callback: "on_press",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    print("Button pressed")',
	},
	on_press: {
		callback: "on_press",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    print("Button pressed")',
	},
	on_double_click: {
		callback: "on_press",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    # Double-click not natively supported in Toga',
	},

	// TextInput events
	on_change: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    text = widget.value\n    print(f"Text changed: {text}")',
	},
	on_confirm: {
		callback: "on_confirm",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    # Triggered when user presses Enter\n    print("Input confirmed")',
	},
	on_gain_focus: {
		callback: "on_gain_focus",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    print("Input gained focus")',
	},
	on_lose_focus: {
		callback: "on_lose_focus",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    print("Input lost focus")',
	},

	// Switch (Checkbox) events
	on_toggle: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    is_on = widget.value\n    print(f"Switch is: {is_on}")',
	},

	// Slider events
	on_slide: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    value = widget.value\n    print(f"Slider value: {value}")',
	},
	on_slider_press: {
		callback: "N/A - use on_change for value updates",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    # Toga sliders don\'t have discrete press/release\n    # Use on_change to track value updates\n    print(f"Slider value: {widget.value}")',
	},
	on_slider_release: {
		callback: "N/A - use on_change for value updates",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    # Toga sliders don\'t have discrete press/release\n    # Use on_change to track value updates\n    print(f"Slider value: {widget.value}")',
	},

	// Selection (Dropdown/Combobox) events
	on_select: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    selected = widget.value\n    print(f"Selected: {selected}")',
	},

	// DatePicker events
	on_date_select: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    date = widget.value\n    print(f"Date selected: {date}")',
	},
	on_month_change: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    # Month change handled by on_change',
	},
	on_year_change: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    # Year change handled by on_change',
	},

	// TimePicker events
	on_time_select: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    time = widget.value\n    print(f"Time selected: {time}")',
	},
	on_hour_change: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    # Hour change handled by on_change',
	},
	on_minute_change: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    # Minute change handled by on_change',
	},

	// ColorPicker events (TextInput workaround in Toga)
	on_pick: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    color = widget.value\n    if color.startswith("#") and len(color) == 7:\n        print(f"Color: {color}")',
	},
	on_color_change: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    color = widget.value\n    # Validate hex color format\n    print(f"Color changed: {color}")',
	},

	// Canvas events
	on_draw: {
		callback: "on_draw",
		signature: "(self, widget, context)",
		example: 'def handler(self, widget, context):\n    # Draw on canvas with context\n    pass',
	},
	on_resize: {
		callback: "on_resize",
		signature: "(self, widget, width, height)",
		example: 'def handler(self, widget, width, height):\n    print(f"Canvas resized: {width}x{height}")',
	},
	on_mouse_press: {
		callback: "on_press",
		signature: "(self, widget, x, y)",
		example: 'def handler(self, widget, x, y):\n    print(f"Mouse pressed at: ({x}, {y})")',
	},
	on_mouse_release: {
		callback: "on_release",
		signature: "(self, widget, x, y)",
		example: 'def handler(self, widget, x, y):\n    print(f"Mouse released at: ({x}, {y})")',
	},
	on_drag: {
		callback: "on_drag",
		signature: "(self, widget, x, y)",
		example: 'def handler(self, widget, x, y):\n    print(f"Dragging at: ({x}, {y})")',
	},
	on_release: {
		callback: "on_release",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    print("Released")',
	},
	on_activate: {
		callback: "on_activate",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    print("Activated (double-click or Enter)")',
	},

	// Table/DetailedList events
	on_row_select: {
		callback: "on_select",
		signature: "(self, widget, row)",
		example: 'def handler(self, widget, row):\n    if row:\n        print(f"Selected row: {row}")',
	},

	// OptionContainer (TabView/Notebook) events
	on_tab_change: {
		callback: "on_select",
		signature: "(self, widget, option)",
		example: 'def handler(self, widget, option):\n    print(f"Tab changed to: {option.text}")',
	},

	// MessageBox/Dialog events (via main_window methods)
	on_dialog_result: {
		callback: "N/A - Returns value directly",
		signature: "(result)",
		example: '# Dialogs are async/await in Toga\nresult = await self.main_window.info_dialog("Title", "Message")\nprint(f"Dialog result: {result}")',
	},

	// FilePicker events (via main_window methods)
	on_file_select: {
		callback: "N/A - Returns path directly",
		signature: "(path)",
		example: '# File dialogs return path\nfile_path = await self.main_window.open_file_dialog("Select file")\nif file_path:\n    print(f"Selected: {file_path}")',
	},
	on_browse: {
		callback: "N/A - Returns path directly",
		signature: "(path)",
		example: '# Same as on_file_select',
	},

	// Timer events (background tasks)
	on_tick: {
		callback: "Background task function",
		signature: "(self)",
		example: 'async def timer_handler(self):\n    while True:\n        print("Tick")\n        await asyncio.sleep(1)  # Interval\n\n# In startup:\nself.add_background_task(self.timer_handler)',
	},

	// Hyperlink events (Button workaround)
	on_link_click: {
		callback: "on_press",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    import webbrowser\n    webbrowser.open("https://example.com")',
	},

	// LED/Chart events (Canvas-based)
	on_state_change: {
		callback: "Custom implementation",
		signature: "(self)",
		example: 'def toggle_led(self):\n    self.led_state = not self.led_state\n    self.canvas.redraw()  # Trigger redraw',
	},
	on_data_change: {
		callback: "Custom implementation",
		signature: "(self, data)",
		example: 'def update_chart(self, data):\n    self.chart_data = data\n    self.canvas.redraw()  # Trigger redraw',
	},

	// --- Label click (Button workaround - Toga labels are not clickable natively) ---
	on_label_click: {
		callback: "on_press (use toga.Button styled as label)",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    # Toga labels cannot be clicked natively\n    # Use a Button with flat styling instead\n    print("Label-style button pressed")',
	},

	// --- Image click (use Button with image) ---
	on_image_click: {
		callback: "on_press",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    # Use toga.Button with an image icon\n    print("Image button pressed")',
	},

	// --- MultilineTextInput change ---
	on_text_change: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    content = widget.value\n    print(f"Text changed ({len(content)} chars)")',
	},

	// --- Checkbox (toga.Switch) toggle ---
	on_checkbox_toggle: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    is_on = widget.value\n    print(f"Checkbox/Switch: {is_on}")',
	},

	// --- RadioButton (toga.Selection workaround) ---
	on_radio_select: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    selected = widget.value\n    print(f"Selected: {selected}")',
	},

	// --- Combobox (toga.Selection) change ---
	on_combobox_change: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    value = widget.value\n    print(f"ComboBox changed: {value}")',
	},

	// --- Combobox select ---
	on_combobox_select: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    selected = widget.value\n    print(f"ComboBox selected: {selected}")',
	},

	// --- Slider value change ---
	on_value_change: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    value = widget.value\n    print(f"Value changed: {value}")',
	},

	// --- Spinbox (toga.NumberInput) ---
	on_spinbox_change: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    value = widget.value\n    print(f"Number input changed: {value}")',
	},
	on_increment: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    value = widget.value\n    print(f"Spinbox value: {value}")',
	},

	// --- ProgressBar complete ---
	on_progress_complete: {
		callback: "Custom - check value",
		signature: "(self)",
		example: 'def check_progress(self):\n    # Toga ProgressBar has no completion event\n    if self.progress_bar.value >= self.progress_bar.max:\n        print("Progress complete")',
	},

	// --- OptionContainer (Notebook) tab change ---
	on_notebook_tab_change: {
		callback: "on_select",
		signature: "(self, widget, option)",
		example: 'def handler(self, widget, option):\n    print(f"Tab changed to: {option.text}")',
	},

	// --- Canvas drag ---
	on_canvas_drag: {
		callback: "on_drag",
		signature: "(self, widget, x, y)",
		example: 'def handler(self, widget, x, y):\n    print(f"Canvas drag at ({x}, {y})")',
	},
	on_alt_press: {
		callback: "on_alt_press",
		signature: "(self, widget, x, y)",
		example: 'def handler(self, widget, x, y):\n    print(f"Alt press at ({x}, {y})")',
	},
	on_alt_release: {
		callback: "on_alt_release",
		signature: "(self, widget, x, y)",
		example: 'def handler(self, widget, x, y):\n    print(f"Alt release at ({x}, {y})")',
	},

	// --- DatePicker date change ---
	on_date_change: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    date = widget.value\n    print(f"Date changed: {date}")',
	},

	// --- TimePicker time change ---
	on_time_change: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    time = widget.value\n    print(f"Time changed: {time}")',
	},

	// --- ColorPicker color select ---
	on_colorpicker_change: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    color = widget.value\n    print(f"Color changed: {color}")',
	},

	// --- Hyperlink (Button) click ---
	on_hyperlink_click: {
		callback: "on_press",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    import webbrowser\n    webbrowser.open("https://example.com")',
	},

	// --- FilePicker select ---
	on_filepicker_select: {
		callback: "N/A - Returns path directly",
		signature: "(path)",
		example: '# File dialogs return path\nasync def pick_file(self):\n    file_path = await self.main_window.open_file_dialog("Select file")\n    if file_path:\n        print(f"Selected: {file_path}")',
	},

	// --- Timer tick ---
	on_timer_tick: {
		callback: "Background task function",
		signature: "(self)",
		example: 'async def timer_handler(self):\n    while True:\n        print("Timer tick")\n        await asyncio.sleep(1)\n\n# In startup:\nself.add_background_task(self.timer_handler)',
	},

	// --- WebView navigate ---
	on_navigate: {
		callback: "on_webview_load",
		signature: "(self, widget, url)",
		example: 'def handler(self, widget, url):\n    print(f"WebView navigating to: {url}")',
	},
	on_load: {
		callback: "on_webview_load",
		signature: "(self, widget, url)",
		example: 'def handler(self, widget, url):\n    print(f"WebView loaded: {url}")',
	},

	// --- Table (DetailedList) select ---
	on_table_select: {
		callback: "on_select",
		signature: "(self, widget, row)",
		example: 'def handler(self, widget, row):\n    if row:\n        print(f"Row selected: {row}")',
	},
	on_table_sort: {
		callback: "Custom - not natively supported",
		signature: "(self)",
		example: '# Toga DetailedList does not support column sorting natively\n# Implement sorting by reloading data',
	},

	// --- Chart click (Canvas-based) ---
	on_chart_click: {
		callback: "on_press",
		signature: "(self, widget, x, y)",
		example: 'def handler(self, widget, x, y):\n    print(f"Chart clicked at ({x}, {y})")',
	},
	on_chart_press: {
		callback: "on_press",
		signature: "(self, widget, x, y)",
		example: 'def handler(self, widget, x, y):\n    print(f"Chart pressed at ({x}, {y})")',
	},
	on_chart_release: {
		callback: "on_release",
		signature: "(self, widget, x, y)",
		example: 'def handler(self, widget, x, y):\n    print(f"Chart released at ({x}, {y})")',
	},
	on_chart_drag: {
		callback: "on_drag",
		signature: "(self, widget, x, y)",
		example: 'def handler(self, widget, x, y):\n    print(f"Chart drag at ({x}, {y})")',
	},

	// --- LED toggle (Canvas-based) ---
	on_led_toggle: {
		callback: "Custom implementation",
		signature: "(self)",
		example: 'def toggle_led(self):\n    self.led_on = not getattr(self, "led_on", False)\n    self.canvas.redraw()\n    print(f"LED: {\'ON\' if self.led_on else \'OFF\'}")',
	},

	// --- Calendar date select ---
	on_calendar_select: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    # Use toga.DateInput for date selection\n    date = widget.value\n    print(f"Calendar date: {date}")',
	},

	// --- StatusBar update ---
	on_statusbar_update: {
		callback: "Custom - set label text",
		signature: "(self)",
		example: 'def update_status(self, message):\n    # Toga uses main_window status bar\n    self.main_window.statusbar.insert(message)',
	},

	// --- MenuBar item click ---
	on_menu_item_click: {
		callback: "on_press (Command handler)",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    print("Menu command activated")\n\n# Create command:\n# cmd = toga.Command(self.handler, "Menu Item")',
	},
	on_menubar_menu_opened: {
		callback: "N/A - Toga menus use app-level commands",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    # Toga menubars don\'t have open events\n    # Use app.main_window.info_dialog() for feedback\n    print("Menu interaction")',
	},

	// --- Toolbar button click ---
	on_toolbar_click: {
		callback: "on_press (Command handler)",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    print("Toolbar button activated")\n\n# Add to toolbar:\n# self.main_window.toolbar.add(toga.Command(self.handler, "Tool"))',
	},
	on_toolbar_button_click: {
		callback: "on_button_click",
		signature: "(self, widget, button_id)",
		example: 'def handler(self, widget, button_id):\n    print(f"Toolbar button clicked: {button_id}")',
	},
	on_toolbar_item_select: {
		callback: "on_item_select",
		signature: "(self, widget, item)",
		example: 'def handler(self, widget, item):\n    print(f"Toolbar item selected: {item}")',
	},
	on_toolbar_item_press: {
		callback: "on_item_press",
		signature: "(self, widget, item)",
		example: 'def handler(self, widget, item):\n    print(f"Toolbar item pressed: {item}")',
	},
	on_button_click: {
		callback: "on_press (Command handler)",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    print("Button clicked")',
	},
	on_item_select: {
		callback: "on_press (Command handler)",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    print("Item selected")',
	},
	on_item_press: {
		callback: "on_press (Command handler)",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    print("Item pressed")',
	},
	on_item_click: {
		callback: "on_press (Command handler)",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    print("Item clicked")',
	},
	on_menu_opened: {
		callback: "N/A - Toga menus don't have open events",
		signature: "(self)",
		example: 'def handler(self):\n    # Toga Command-based menus activate on selection only\n    print("Menu opened event not supported")',
	},

	// --- Switch (toggle) ---
	on_switch_toggle: {
		callback: "on_change",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    is_on = widget.value\n    print(f"Switch toggled: {is_on}")',
	},

	// --- ScrollContainer scroll ---
	on_scrollbar_scroll: {
		callback: "on_scroll",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    print("ScrollContainer scrolled")',
	},
	on_scrollframe_scroll: {
		callback: "on_scroll",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    print("ScrollContainer scrolled")',
	},

	// --- SplitContainer sash ---
	on_panedwindow_sash: {
		callback: "Custom - not directly supported",
		signature: "(self)",
		example: '# Toga SplitContainer does not emit sash-move events\n# Monitor layout changes instead',
	},

	// --- Box/Frame configure ---
	on_frame_configure: {
		callback: "Custom - not directly supported",
		signature: "(self)",
		example: '# Toga boxes do not emit resize/configure events directly\n# Override layout() or use on_resize on Canvas',
	},

	// --- ActivityIndicator start/stop ---
	on_activity_start: {
		callback: "Custom - call start()",
		signature: "(self)",
		example: 'def start_activity(self):\n    self.activity_indicator.start()\n    print("Activity started")',
	},
	on_activity_stop: {
		callback: "Custom - call stop()",
		signature: "(self)",
		example: 'def stop_activity(self):\n    self.activity_indicator.stop()\n    print("Activity stopped")',
	},

	// --- Dialog result ---
	on_messagebox_result: {
		callback: "N/A - Returns value directly (async)",
		signature: "(result)",
		example: 'async def show_dialog(self):\n    result = await self.main_window.question_dialog("Question", "Continue?")\n    print(f"User chose: {result}")',
	},

	// --- TextInput focus events ---
	on_entry_focus_in: {
		callback: "on_gain_focus",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    print("TextInput gained focus")',
	},
	on_entry_focus_out: {
		callback: "on_lose_focus",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    print(f"TextInput lost focus, value: {widget.value}")',
	},
	on_entry_return: {
		callback: "on_confirm",
		signature: "(self, widget)",
		example: 'def handler(self, widget):\n    print(f"TextInput confirmed: {widget.value}")',
	},

	// --- Treeview expand/collapse ---
	on_expand: {
		callback: "Custom - not natively supported",
		signature: "(self)",
		example: '# Toga Table/DetailedList does not support tree expand/collapse\n# Use custom implementation with nested data',
	},
	on_collapse: {
		callback: "Custom - not natively supported",
		signature: "(self)",
		example: '# Toga Table/DetailedList does not support tree collapse\n# Use custom implementation with nested data',
	},
	on_tree_select: {
		callback: "on_select",
		signature: "(self, widget, row)",
		example: 'def handler(self, widget, row):\n    if row:\n        print(f"Tree row selected: {row}")',
	},
};

/**
 * COMPREHENSIVE Toga Widget Event Mappings
 *
 * IMPORTANT: Toga is a LIMITED framework compared to tkinter/PyQt. Many widgets
 * only support on_change and on_press. Empty arrays indicate NO event support.
 *
 * Event naming convention:
 * - 'press' = on_press callback
 * - 'change' = on_change callback
 * - 'select' = on_select callback
 * - 'confirm' = on_confirm callback (TextInput only)
 * - 'gain_focus' / 'lose_focus' = focus callbacks
 * - 'draw', 'resize', 'drag' = Canvas-specific callbacks
 * - 'load', 'error' = WebView callbacks
 * - 'activate' = on_activate callback (double-click/enter on DetailedList)
 *
 * Limitations documented inline for each widget type.
 */
const TOGA_WIDGET_EVENTS: Record<string, string[]> = {
  // ===== BUTTON WIDGETS =====
  // toga.Button supports: on_press, on_gain_focus, on_lose_focus
  button: ['press', 'gain_focus', 'lose_focus'],

  // ===== TEXT INPUT WIDGETS =====
  // toga.TextInput supports: on_change, on_confirm (Enter key), on_gain_focus, on_lose_focus
  entry: ['change', 'confirm', 'gain_focus', 'lose_focus'],

  // toga.MultilineTextInput supports: on_change, on_gain_focus, on_lose_focus
  // NOTE: No on_confirm for multiline text
  text: ['change', 'gain_focus', 'lose_focus'],
  textarea: ['change', 'gain_focus', 'lose_focus'],

  // ===== TOGGLE/SWITCH WIDGETS =====
  // toga.Switch supports: on_change, on_gain_focus, on_lose_focus
  checkbox: ['change', 'gain_focus', 'lose_focus'],
  switch: ['change', 'gain_focus', 'lose_focus'],
  toggle: ['change', 'gain_focus', 'lose_focus'],

  // ===== RADIO BUTTON =====
  // Toga has NO native radio button - use Selection widget with single choice
  // or a group of Buttons with mutual exclusion logic
  radio: ['change', 'gain_focus', 'lose_focus'],

  // ===== SLIDER WIDGET =====
  // toga.Slider supports: on_change, on_press, on_release, on_gain_focus, on_lose_focus
  slider: ['change', 'press', 'release', 'gain_focus', 'lose_focus'],

  // ===== NUMBER INPUT =====
  // toga.NumberInput supports: on_change, on_gain_focus, on_lose_focus
  spinbox: ['change', 'gain_focus', 'lose_focus'],

  // ===== SELECTION/DROPDOWN WIDGETS =====
  // toga.Selection supports: on_change, on_gain_focus, on_lose_focus
  combobox: ['change', 'gain_focus', 'lose_focus'],

  // ===== LIST/TABLE WIDGETS =====
  // toga.DetailedList supports: on_select, on_activate (double-click or Enter), on_gain_focus, on_lose_focus
  // NOTE: Toga uses DetailedList for both listbox and table functionality
  listbox: ['select', 'activate', 'gain_focus', 'lose_focus'],
  treeview: ['select', 'activate', 'gain_focus', 'lose_focus'],
  table: ['select', 'activate', 'gain_focus', 'lose_focus'],

  // ===== PROGRESSBAR =====
  // toga.ProgressBar has NO events - must poll value to check completion
  progressbar: [],

  // ===== CANVAS WIDGET =====
  // toga.Canvas supports comprehensive event set:
  // - on_draw, on_resize (layout events)
  // - on_press, on_release, on_drag (mouse events)
  // - on_activate, on_alt_press, on_alt_release (additional mouse events)
  canvas: ['draw', 'resize', 'press', 'release', 'drag', 'activate', 'alt_press', 'alt_release'],

  // ===== DATE/TIME PICKERS =====
  // toga.DateInput supports: on_change, on_gain_focus, on_lose_focus
  datepicker: ['change', 'gain_focus', 'lose_focus'],

  // toga.TimeInput supports: on_change, on_gain_focus, on_lose_focus
  timepicker: ['change', 'gain_focus', 'lose_focus'],

  // ===== COLORPICKER =====
  // Toga has NO native ColorPicker - use TextInput with validation
  colorpicker: ['change', 'gain_focus', 'lose_focus'],

  // ===== WEBVIEW =====
  // toga.WebView supports: on_webview_load, errors, and focus events
  webview: ['load', 'error', 'gain_focus', 'lose_focus'],

  // ===== OPTIONCONTAINER (TABS/NOTEBOOK) =====
  // toga.OptionContainer supports: on_select (fires when tab changes)
  notebook: ['select', 'gain_focus', 'lose_focus'],

  // ===== LABEL =====
  // toga.Label has NO events - labels cannot be clicked natively
  // Use toga.Button with flat styling for clickable labels
  label: [],

  // ===== IMAGE =====
  // toga.ImageView has NO events - use Button with image for clickable images
  image: [],

  // ===== HYPERLINK =====
  // Toga has NO native Hyperlink widget - use Button with on_press
  hyperlink: ['press', 'gain_focus', 'lose_focus'],

  // ===== FILE/FOLDER PICKERS =====
  // Toga file dialogs are async methods on main_window, NOT widgets with events
  // They return values directly (not via callbacks)
  filepicker: [],

  // ===== TIMER =====
  // Toga timers use background tasks (add_background_task), NOT event callbacks
  timer: [],

  // ===== ACTIVITY INDICATOR =====
  // toga.ActivityIndicator has NO events - must call start()/stop() manually
  activityindicator: [],

  // ===== CALENDAR =====
  // Toga has NO native Calendar widget - use DateInput instead
  calendar: ['change', 'gain_focus', 'lose_focus'],

  // ===== SEPARATOR =====
  // toga.Divider has NO events - purely visual
  separator: [],

  // ===== FRAME/BOX WIDGETS =====
  // toga.Box has NO resize/configure events
  // Use Canvas.on_resize if you need layout change notifications
  frame: [],
  labelframe: [],

  // ===== SCROLL WIDGETS =====
  // toga.ScrollContainer has NO scroll events
  scrollframe: [],
  scrollbar: [],

  // ===== SPLITCONTAINER/PANEDWINDOW =====
  // toga.SplitContainer has NO sash-move events
  panedwindow: [],

  // ===== STATUSBAR =====
  // Toga StatusBar is NOT a widget - it's a main_window property (no events)
  statusbar: [],

  // ===== TOOLBAR =====
  // Toga Toolbar uses Commands (same as menubar) - on_press via Command handler
  toolbar: ['button_click', 'item_select', 'item_press'],

  // ===== MENUBAR =====
  // Toga MenuBar uses Commands - on_press via Command handler
  menubar: ['item_click', 'item_select', 'menu_opened'],

  // ===== CHART (CUSTOM) =====
  // Toga has NO native Chart widget - use Canvas with custom drawing
  chart: ['press', 'release', 'drag'],

  // ===== LED (CUSTOM) =====
  // Toga has NO native LED widget - use Canvas with custom drawing
  led: [],

  // ===== MESSAGEBOX =====
  // Toga dialogs are async methods on main_window (info_dialog, question_dialog, etc.)
  // They return values directly (not via callbacks)
  messagebox: [],
};

export function getWidgetEventsForType(widgetType: string): string[] {
  return TOGA_WIDGET_EVENTS[widgetType] || ['press'];
}

/**
 * Get Toga-specific event binding for a generic event name
 */
export function getTogaEventBinding(eventName: string): TogaEventBinding | null {
	// Direct lookup first (for already-extracted generic names like "on_press")
	if (togaEventMap[eventName]) return togaEventMap[eventName];
	// Fallback: strip widget name prefix (e.g., "on_button1_click" -> "on_click")
	const genericEvent = eventName.replace(/_[a-z0-9]+_/i, "_");
	return togaEventMap[genericEvent] || null;
}

/**
 * Extract generic event name from widget-specific event name
 * Handles widget names with underscores correctly
 */
function extractGenericEventName(eventName: string, widgetName: string): string {
	// If we have the widget name, use it for precise extraction
	// e.g., "on_button_1_press" with widgetName="button_1" -> "on_press"
	if (widgetName && eventName.startsWith(`on_${widgetName}_`)) {
		return eventName.replace(`on_${widgetName}`, 'on');
	}

	// Fallback to regex-based extraction
	return eventName.replace(/_[a-z0-9]+_/i, "_");
}

/**
 * Look up event binding in the Toga event map with normalization fallback.
 */
function findTogaBinding(genericName: string): TogaEventBinding | null {
	if (togaEventMap[genericName]) return togaEventMap[genericName];

	// Toga uses "on_press" style - try common aliases
	const aliases: Record<string, string> = {
		'on_click': 'on_press',
		'on_clicked': 'on_press',
	};
	const aliased = aliases[genericName];
	if (aliased && togaEventMap[aliased]) return togaEventMap[aliased];

	return null;
}

/**
 * Generate Toga event handler code snippet
 */
export function generateTogaEventHandler(
	eventName: string,
	widgetName: string,
	widgetType: string
): string {
	// Extract generic event name using widgetName for accurate matching
	const genericEventName = extractGenericEventName(eventName, widgetName);
	const binding = findTogaBinding(genericEventName);

	if (!binding) {
		return `def ${eventName}(self, widget):\n    """Handle ${eventName}"""\n    print("${eventName} triggered")`;
	}

	// Use example if available - replace the placeholder handler name with actual event name
	if (binding.example) {
		// The example includes "def handler(...)" - replace "handler" with actual event name
		const codeWithCorrectName = binding.example.replace(/def\s+handler\s*\(/, `def ${eventName}(`);
		return codeWithCorrectName;
	}

	return `def ${eventName}${binding.signature}:\n    """Handle ${widgetName} ${eventName}"""\n    print("${eventName} triggered")`;
}
