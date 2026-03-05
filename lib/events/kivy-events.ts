/**
 * Kivy Framework Event Mappings
 * Maps generic event names to Kivy-specific callback parameters
 *
 * Kivy uses a property-binding + touch event system:
 * - Property binding: widget.bind(property_name=callback) -> def callback(instance, value)
 * - Event binding: widget.bind(on_press=callback) -> def callback(instance)
 * - Touch events: Override on_touch_down/up/move -> def on_touch_down(self, touch)
 * - Clock events: Clock.schedule_interval(callback, interval) -> def callback(dt)
 */

export interface KivyEventBinding {
	callback: string; // Kivy .bind() parameter name (e.g., "on_press", "on_text", "active")
	signature: string; // Python method signature
	example?: string; // Example implementation
}

export const kivyEventMap: Record<string, KivyEventBinding> = {
	// Button events
	on_click: {
		callback: "on_press",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    print("Button pressed")',
	},
	on_press: {
		callback: "on_press",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    print("Button pressed")',
	},
	on_release: {
		callback: "on_release",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    print("Button released")',
	},
	on_double_click: {
		callback: "on_touch_down",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if instance.collide_point(*touch.pos) and touch.is_double_tap:\n        print("Double tap detected")',
	},

	// TextInput events
	on_change: {
		callback: "text",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Text changed: {value}")',
	},
	on_confirm: {
		callback: "on_text_validate",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    # Triggered when user presses Enter (requires multiline=False)\n    print(f"Input confirmed: {instance.text}")',
	},
	on_gain_focus: {
		callback: "focus",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    if value:\n        print("Input gained focus")',
	},
	on_lose_focus: {
		callback: "focus",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    if not value:\n        print("Input lost focus")',
	},

	// Switch/CheckBox events
	on_toggle: {
		callback: "active",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Switch is: {value}")',
	},

	// Slider events
	on_slide: {
		callback: "value",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Slider value: {value}")',
	},
	on_slider_press: {
		callback: "on_touch_down",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if instance.collide_point(*touch.pos):\n        print(f"Slider touched, value: {instance.value}")',
	},
	on_slider_release: {
		callback: "on_touch_up",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if instance.collide_point(*touch.pos):\n        print(f"Slider released, value: {instance.value}")',
	},

	// Selection (Spinner/Dropdown) events
	on_select: {
		callback: "text",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Selected: {value}")',
	},

	// DatePicker events (Kivy has no native DatePicker - use custom or kivy-garden)
	on_date_select: {
		callback: "on_select (custom DatePicker)",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Date selected: {value}")',
	},
	on_month_change: {
		callback: "on_month (custom DatePicker)",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Month changed: {value}")',
	},
	on_year_change: {
		callback: "on_year (custom DatePicker)",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Year changed: {value}")',
	},

	// TimePicker events (Kivy has no native TimePicker - use custom or kivy-garden)
	on_time_select: {
		callback: "on_time (custom TimePicker)",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Time selected: {value}")',
	},
	on_hour_change: {
		callback: "on_time (custom TimePicker)",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    # Hour change handled by on_time property',
	},
	on_minute_change: {
		callback: "on_time (custom TimePicker)",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    # Minute change handled by on_time property',
	},

	// ColorPicker events
	on_pick: {
		callback: "color",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    r, g, b, a = value\n    print(f"Color picked: rgba({r:.2f}, {g:.2f}, {b:.2f}, {a:.2f})")',
	},
	on_color_change: {
		callback: "color",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    r, g, b, a = value\n    print(f"Color changed: rgba({r:.2f}, {g:.2f}, {b:.2f}, {a:.2f})")',
	},

	// Canvas/Widget touch events
	on_draw: {
		callback: "canvas (use with keyword)",
		signature: "(self)",
		example: 'def draw_handler(self):\n    from kivy.graphics import Color, Rectangle\n    with self.canvas:\n        Color(1, 0, 0)\n        Rectangle(pos=self.pos, size=self.size)',
	},
	on_resize: {
		callback: "size",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    width, height = value\n    print(f"Widget resized: {width}x{height}")',
	},
	on_mouse_press: {
		callback: "on_touch_down",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if instance.collide_point(*touch.pos):\n        print(f"Touch down at: ({touch.x}, {touch.y})")',
	},
	on_mouse_release: {
		callback: "on_touch_up",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if instance.collide_point(*touch.pos):\n        print(f"Touch up at: ({touch.x}, {touch.y})")',
	},
	on_drag: {
		callback: "on_touch_move",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if instance.collide_point(*touch.pos):\n        print(f"Dragging at: ({touch.x}, {touch.y})")',
	},
	on_activate: {
		callback: "on_press",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    print("Activated")',
	},

	// Table/RecycleView events
	on_row_select: {
		callback: "on_touch_down (custom selection via RecycleView)",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if instance.collide_point(*touch.pos):\n        # Use RecycleView layout to determine selected index\n        print("Row selected")',
	},

	// TabbedPanel events
	on_tab_change: {
		callback: "on_current_tab",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Tab changed to: {value.text}")',
	},

	// Popup/Dialog events
	on_dialog_result: {
		callback: "on_dismiss",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    print("Popup dismissed")\n    # Access result via popup content widgets',
	},

	// FileChooser events
	on_file_select: {
		callback: "on_selection",
		signature: "(self, instance, selection)",
		example: 'def handler(self, instance, selection):\n    if selection:\n        print(f"Selected: {selection[0]}")',
	},
	on_browse: {
		callback: "on_selection",
		signature: "(self, instance, selection)",
		example: 'def handler(self, instance, selection):\n    if selection:\n        print(f"Browsed to: {selection[0]}")',
	},

	// Timer events (Clock-based)
	on_tick: {
		callback: "Clock.schedule_interval",
		signature: "(self, dt)",
		example: 'def timer_handler(self, dt):\n    print(f"Tick (delta: {dt})")\n\n# Schedule:\n# from kivy.clock import Clock\n# Clock.schedule_interval(self.timer_handler, 1.0)',
	},

	// Hyperlink events (Label with markup or Button workaround)
	on_link_click: {
		callback: "on_ref_press (Label with markup=True)",
		signature: "(self, instance, ref)",
		example: 'def handler(self, instance, ref):\n    import webbrowser\n    webbrowser.open(ref)',
	},

	// LED/Chart custom events (Canvas-based)
	on_state_change: {
		callback: "Custom property binding",
		signature: "(self, instance, value)",
		example: 'def toggle_led(self, instance, value):\n    self.led_state = value\n    self.canvas.clear()\n    with self.canvas:\n        from kivy.graphics import Color, Ellipse\n        Color(0, 1, 0) if value else Color(0.3, 0.3, 0.3)\n        Ellipse(pos=self.pos, size=self.size)',
	},
	on_data_change: {
		callback: "Custom property binding",
		signature: "(self, instance, value)",
		example: 'def update_chart(self, instance, value):\n    self.chart_data = value\n    self.canvas.clear()\n    self.draw_chart()',
	},

	// --- Label click (Label with on_touch_down or markup ref_press) ---
	on_label_click: {
		callback: "on_touch_down (Label not natively clickable without touch override)",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if instance.collide_point(*touch.pos):\n        print("Label touched")',
	},

	// --- Image click (Image with on_touch_down) ---
	on_image_click: {
		callback: "on_touch_down",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if instance.collide_point(*touch.pos):\n        print("Image touched")',
	},

	// --- MultilineTextInput (TextInput with multiline=True) change ---
	on_text_change: {
		callback: "text",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Text changed ({len(value)} chars)")',
	},

	// --- CheckBox toggle ---
	on_checkbox_toggle: {
		callback: "active",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Checkbox: {value}")',
	},

	// --- RadioButton (CheckBox with group property) ---
	on_radio_select: {
		callback: "active (use CheckBox with group='group_name')",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    if value:\n        print(f"Radio selected: {instance.group}")',
	},

	// --- Combobox (Spinner) change ---
	on_combobox_change: {
		callback: "text",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Spinner changed: {value}")',
	},

	// --- Combobox select ---
	on_combobox_select: {
		callback: "text",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Spinner selected: {value}")',
	},

	// --- Slider value change ---
	on_value_change: {
		callback: "value",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Value changed: {value}")',
	},

	// --- Spinbox (TextInput with numeric input_filter) ---
	on_spinbox_change: {
		callback: "text",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    try:\n        num = float(value)\n        print(f"Number input changed: {num}")\n    except ValueError:\n        pass',
	},
	on_increment: {
		callback: "Custom implementation",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    # Kivy has no native Spinbox - implement increment manually\n    current = float(self.text_input.text or "0")\n    self.text_input.text = str(current + self.step)',
	},

	// --- ProgressBar complete ---
	on_progress_complete: {
		callback: "value (check if value >= max)",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    if value >= instance.max:\n        print("Progress complete")',
	},

	// --- TabbedPanel tab change ---
	on_notebook_tab_change: {
		callback: "on_current_tab",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Tab changed to: {value.text}")',
	},

	// --- Canvas drag ---
	on_canvas_drag: {
		callback: "on_touch_move",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if instance.collide_point(*touch.pos):\n        print(f"Canvas drag at ({touch.x}, {touch.y})")',
	},
	on_alt_press: {
		callback: "on_touch_down (check touch.button for right-click)",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if touch.button == "right" and instance.collide_point(*touch.pos):\n        print(f"Right-click at ({touch.x}, {touch.y})")',
	},
	on_alt_release: {
		callback: "on_touch_up (check touch.button for right-click)",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if touch.button == "right" and instance.collide_point(*touch.pos):\n        print(f"Right-click release at ({touch.x}, {touch.y})")',
	},

	// --- DatePicker date change ---
	on_date_change: {
		callback: "on_select (custom DatePicker)",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Date changed: {value}")',
	},

	// --- TimePicker time change ---
	on_time_change: {
		callback: "on_time (custom TimePicker)",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Time changed: {value}")',
	},

	// --- ColorPicker color select ---
	on_colorpicker_change: {
		callback: "color",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    r, g, b, a = value\n    print(f"Color changed: rgba({r:.2f}, {g:.2f}, {b:.2f}, {a:.2f})")',
	},

	// --- Hyperlink (Label with markup) click ---
	on_hyperlink_click: {
		callback: "on_ref_press (Label with markup=True)",
		signature: "(self, instance, ref)",
		example: 'def handler(self, instance, ref):\n    import webbrowser\n    webbrowser.open(ref)\n\n# Label: text=\'[ref=https://example.com]Click here[/ref]\', markup=True',
	},

	// --- FilePicker select ---
	on_filepicker_select: {
		callback: "on_selection",
		signature: "(self, instance, selection)",
		example: 'def handler(self, instance, selection):\n    if selection:\n        print(f"Selected: {selection[0]}")',
	},

	// --- Timer tick ---
	on_timer_tick: {
		callback: "Clock.schedule_interval",
		signature: "(self, dt)",
		example: 'def timer_handler(self, dt):\n    print(f"Timer tick (dt: {dt})")\n\n# from kivy.clock import Clock\n# Clock.schedule_interval(self.timer_handler, 1.0)',
	},

	// --- WebView navigate (not natively supported) ---
	on_navigate: {
		callback: "N/A - WebView not natively supported in Kivy",
		signature: "(self, instance, url)",
		example: 'def handler(self, instance, url):\n    # Kivy has no built-in WebView\n    # Use kivy-webview or platform-specific APIs\n    print(f"Navigating to: {url}")',
	},
	on_load: {
		callback: "N/A - WebView not natively supported in Kivy",
		signature: "(self, instance, url)",
		example: 'def handler(self, instance, url):\n    # Kivy has no built-in WebView\n    print(f"Page loaded: {url}")',
	},

	// --- Table (RecycleView) select ---
	on_table_select: {
		callback: "on_touch_down (custom selection via RecycleView)",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if instance.collide_point(*touch.pos):\n        # Use RecycleView layout manager to get selected index\n        print("Row selected")',
	},
	on_table_sort: {
		callback: "Custom - sort data and refresh RecycleView",
		signature: "(self, column)",
		example: 'def sort_by_column(self, column):\n    self.data.sort(key=lambda x: x[column])\n    self.recycleview.data = self.data\n    print(f"Sorted by: {column}")',
	},

	// --- Chart click (Canvas-based) ---
	on_chart_click: {
		callback: "on_touch_down",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if instance.collide_point(*touch.pos):\n        print(f"Chart touched at ({touch.x}, {touch.y})")',
	},
	on_chart_press: {
		callback: "on_touch_down",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if instance.collide_point(*touch.pos):\n        print(f"Chart pressed at ({touch.x}, {touch.y})")',
	},
	on_chart_release: {
		callback: "on_touch_up",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if instance.collide_point(*touch.pos):\n        print(f"Chart released at ({touch.x}, {touch.y})")',
	},
	on_chart_drag: {
		callback: "on_touch_move",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if instance.collide_point(*touch.pos):\n        print(f"Chart drag at ({touch.x}, {touch.y})")',
	},

	// --- LED toggle (Canvas-based custom widget) ---
	on_led_toggle: {
		callback: "Custom property binding",
		signature: "(self, instance, value)",
		example: 'def toggle_led(self, instance, value):\n    self.led_on = not getattr(self, "led_on", False)\n    self.canvas.clear()\n    with self.canvas:\n        from kivy.graphics import Color, Ellipse\n        Color(0, 1, 0) if self.led_on else Color(0.3, 0.3, 0.3)\n        Ellipse(pos=self.pos, size=self.size)\n    print(f"LED: {\'ON\' if self.led_on else \'OFF\'}")',
	},

	// --- Calendar date select (custom or kivy-garden) ---
	on_calendar_select: {
		callback: "on_select (custom Calendar widget)",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Calendar date: {value}")',
	},

	// --- StatusBar update (Label at bottom of layout) ---
	on_statusbar_update: {
		callback: "Custom - set Label text property",
		signature: "(self, message)",
		example: 'def update_status(self, message):\n    self.status_label.text = message\n    print(f"Status: {message}")',
	},

	// --- MenuBar item click (Kivy has no native MenuBar - use DropDown + Button) ---
	on_menu_item_click: {
		callback: "on_press (DropDown item Button)",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    print(f"Menu item clicked: {instance.text}")\n\n# Create menu:\n# dropdown = DropDown()\n# btn = Button(text="Item", size_hint_y=None, height=44)\n# btn.bind(on_press=handler)\n# dropdown.add_widget(btn)',
	},
	on_menubar_menu_opened: {
		callback: "on_press (DropDown trigger Button)",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    self.dropdown.open(instance)\n    print("Menu opened")',
	},

	// --- Toolbar button click (ActionBar or BoxLayout with Buttons) ---
	on_toolbar_click: {
		callback: "on_press",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    print(f"Toolbar button pressed: {instance.text}")',
	},
	on_toolbar_button_click: {
		callback: "on_press",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    print(f"Toolbar button clicked: {instance.text}")',
	},
	on_toolbar_item_select: {
		callback: "on_press",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    print(f"Toolbar item selected: {instance.text}")',
	},
	on_toolbar_item_press: {
		callback: "on_press",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    print(f"Toolbar item pressed: {instance.text}")',
	},
	on_button_click: {
		callback: "on_press",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    print("Button clicked")',
	},
	on_item_select: {
		callback: "on_press",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    print("Item selected")',
	},
	on_item_press: {
		callback: "on_press",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    print("Item pressed")',
	},
	on_item_click: {
		callback: "on_press",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    print("Item clicked")',
	},
	on_menu_opened: {
		callback: "Custom - Kivy has no native menu open event",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    # Use DropDown.open() to display menu\n    self.dropdown.open(instance)\n    print("Menu opened")',
	},

	// --- Switch (toggle) ---
	on_switch_toggle: {
		callback: "active",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    print(f"Switch toggled: {value}")',
	},

	// --- ScrollView scroll ---
	on_scrollbar_scroll: {
		callback: "on_scroll_start",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    print(f"Scroll started at {touch.pos}")',
	},
	on_scrollframe_scroll: {
		callback: "on_scroll_stop",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    print(f"Scroll stopped at {touch.pos}")',
	},

	// --- SplitContainer (Splitter widget) ---
	on_panedwindow_sash: {
		callback: "on_touch_move (Splitter widget)",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    if instance.collide_point(*touch.pos):\n        print(f"Splitter moved to {touch.pos}")',
	},

	// --- Box/Frame configure ---
	on_frame_configure: {
		callback: "size",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    width, height = value\n    print(f"Layout resized: {width}x{height}")',
	},

	// --- ActivityIndicator (custom animated widget) start/stop ---
	on_activity_start: {
		callback: "Custom - start Animation",
		signature: "(self)",
		example: 'def start_activity(self):\n    from kivy.animation import Animation\n    anim = Animation(angle=360, duration=1)\n    anim += Animation(angle=0, duration=0)\n    anim.repeat = True\n    anim.start(self.spinner_widget)\n    print("Activity started")',
	},
	on_activity_stop: {
		callback: "Custom - stop Animation",
		signature: "(self)",
		example: 'def stop_activity(self):\n    from kivy.animation import Animation\n    Animation.cancel_all(self.spinner_widget)\n    print("Activity stopped")',
	},

	// --- Popup/Dialog result ---
	on_messagebox_result: {
		callback: "on_dismiss",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    # Access result from popup content widgets\n    print("Popup dismissed")\n\n# popup = Popup(title="Question", content=content)\n# popup.bind(on_dismiss=self.handler)\n# popup.open()',
	},

	// --- TextInput focus events ---
	on_entry_focus_in: {
		callback: "focus",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    if value:\n        print("TextInput gained focus")',
	},
	on_entry_focus_out: {
		callback: "focus",
		signature: "(self, instance, value)",
		example: 'def handler(self, instance, value):\n    if not value:\n        print(f"TextInput lost focus, value: {instance.text}")',
	},
	on_entry_return: {
		callback: "on_text_validate",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    print(f"TextInput confirmed: {instance.text}")',
	},

	// --- TreeView expand/collapse ---
	on_expand: {
		callback: "on_node_expand (TreeView)",
		signature: "(self, instance, node)",
		example: 'def handler(self, instance, node):\n    if node.is_open:\n        print(f"Node expanded: {node.text}")',
	},
	on_collapse: {
		callback: "on_node_collapse (TreeView)",
		signature: "(self, instance, node)",
		example: 'def handler(self, instance, node):\n    if not node.is_open:\n        print(f"Node collapsed: {node.text}")',
	},
	on_tree_select: {
		callback: "on_touch_down (TreeView node selection)",
		signature: "(self, instance, touch)",
		example: 'def handler(self, instance, touch):\n    node = instance.get_selected_node()\n    if node:\n        print(f"Tree node selected: {node.text}")',
	},

	// --- Popup open/dismiss ---
	on_popup_open: {
		callback: "on_open",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    print("Popup opened")',
	},
	on_popup_dismiss: {
		callback: "on_dismiss",
		signature: "(self, instance)",
		example: 'def handler(self, instance):\n    print("Popup dismissed")',
	},

	// --- Touch events (inherited by all Widget subclasses) ---
	on_touch_down: {
		callback: "on_touch_down",
		signature: "(self, touch)",
		example: 'def on_touch_down(self, touch):\n    if self.collide_point(*touch.pos):\n        print(f"Touch at: ({touch.x}, {touch.y})")\n        return True\n    return super().on_touch_down(touch)',
	},
	on_touch_move: {
		callback: "on_touch_move",
		signature: "(self, touch)",
		example: 'def on_touch_move(self, touch):\n    if self.collide_point(*touch.pos):\n        print(f"Touch move at: ({touch.x}, {touch.y})")\n        return True\n    return super().on_touch_move(touch)',
	},
	on_touch_up: {
		callback: "on_touch_up",
		signature: "(self, touch)",
		example: 'def on_touch_up(self, touch):\n    if self.collide_point(*touch.pos):\n        print(f"Touch up at: ({touch.x}, {touch.y})")\n        return True\n    return super().on_touch_up(touch)',
	},
};

/**
 * COMPREHENSIVE Kivy Widget Event Mappings
 *
 * IMPORTANT: Kivy uses a property-binding + touch event system. Most widget events
 * are either property callbacks (widget.bind(prop=callback)) or touch events.
 * ALL widgets inherit on_touch_down/up/move from the base Widget class.
 *
 * Event naming convention:
 * - 'press' = on_press callback (Button/ToggleButton)
 * - 'release' = on_release callback (Button/ToggleButton)
 * - 'text' = on_text property callback (TextInput, Spinner)
 * - 'text_validate' = on_text_validate callback (TextInput, Enter key)
 * - 'active' = on_active property callback (CheckBox, Switch)
 * - 'value' = on_value property callback (Slider, ProgressBar)
 * - 'focus' = on_focus property callback (TextInput)
 * - 'touch_down' / 'touch_up' / 'touch_move' = inherited touch callbacks
 * - 'current_tab' = on_current_tab callback (TabbedPanel)
 * - 'color' = on_color property callback (ColorPicker)
 * - 'selection' = on_selection property callback (FileChooser)
 * - 'open' / 'dismiss' = Popup lifecycle callbacks
 * - 'scroll_start' / 'scroll_stop' / 'scroll_move' = ScrollView callbacks
 * - 'node_expand' / 'node_collapse' = TreeView node callbacks
 * - 'ref_press' = Label markup reference callback
 *
 * Kivy binding patterns:
 * - Property binding:  widget.bind(text=callback)     -> def callback(instance, value)
 * - Event binding:     widget.bind(on_press=callback)  -> def callback(instance)
 * - Touch override:    def on_touch_down(self, touch)  -> use collide_point() to filter
 * - Clock scheduling:  Clock.schedule_interval(cb, dt) -> def callback(dt)
 */
export const KIVY_WIDGET_EVENTS: Record<string, string[]> = {
	// ===== BUTTON WIDGETS =====
	// kivy.uix.button.Button supports: on_press, on_release
	// Also inherits on_touch_down, on_touch_up, on_touch_move from Widget
	button: ["press", "release", "touch_down", "touch_up"],

	// ===== TEXT INPUT WIDGETS =====
	// kivy.uix.textinput.TextInput supports:
	// - on_text (property callback when text changes)
	// - on_text_validate (Enter key, requires multiline=False)
	// - on_focus (property callback for focus changes)
	// - on_double_tap, on_triple_tap (tap gestures)
	entry: ["text", "text_validate", "focus", "double_tap", "touch_down", "touch_up"],

	// TextInput with multiline=True - same events minus on_text_validate
	// NOTE: on_text_validate only fires when multiline=False
	text: ["text", "focus", "double_tap", "touch_down", "touch_up"],
	textarea: ["text", "focus", "double_tap", "touch_down", "touch_up"],

	// ===== TOGGLE/SWITCH WIDGETS =====
	// kivy.uix.checkbox.CheckBox supports: on_active (property callback)
	// kivy.uix.switch.Switch supports: on_active (property callback)
	checkbox: ["active", "touch_down", "touch_up"],
	switch: ["active", "touch_down", "touch_up"],
	// kivy.uix.togglebutton.ToggleButton supports: on_press, on_release, on_state
	toggle: ["press", "release", "state", "touch_down", "touch_up"],

	// ===== RADIO BUTTON =====
	// Kivy uses CheckBox with group property for radio behavior
	// CheckBox(group="my_group") - only one in group can be active
	radio: ["active", "touch_down", "touch_up"],

	// ===== SLIDER WIDGET =====
	// kivy.uix.slider.Slider supports: on_value (property callback)
	// NOTE: Kivy Slider uses on_value, NOT on_change
	// Also supports on_touch_down/up/move for drag interaction
	slider: ["value", "touch_down", "touch_up", "touch_move"],

	// ===== NUMBER INPUT =====
	// Kivy has NO native Spinbox - use TextInput with input_filter="int" or "float"
	// Events are same as TextInput
	spinbox: ["text", "text_validate", "focus", "touch_down", "touch_up"],

	// ===== SELECTION/DROPDOWN WIDGETS =====
	// kivy.uix.spinner.Spinner supports: on_text (fires when selection changes)
	// kivy.uix.dropdown.DropDown supports: on_select, on_dismiss
	combobox: ["text", "touch_down", "touch_up"],

	// ===== LIST/TABLE WIDGETS =====
	// kivy.uix.recycleview.RecycleView - virtualized list
	// Selection via SelectableRecycleBoxLayout + custom selection logic
	listbox: ["touch_down", "touch_up"],
	// kivy.uix.treeview.TreeView supports: node expand/collapse, touch for selection
	treeview: ["touch_down", "touch_up", "node_expand", "node_collapse"],
	// RecycleView-based table - selection via touch events
	table: ["touch_down", "touch_up"],

	// ===== PROGRESSBAR =====
	// kivy.uix.progressbar.ProgressBar has on_value property but NO completion event
	// Bind to on_value and check if value >= max for completion detection
	progressbar: [],

	// ===== CANVAS WIDGET =====
	// All Kivy widgets have canvas access (canvas, canvas.before, canvas.after)
	// Touch events: on_touch_down, on_touch_up, on_touch_move
	// Size tracking: bind to size property for resize detection
	canvas: ["touch_down", "touch_up", "touch_move", "size"],

	// ===== DATE/TIME PICKERS =====
	// Kivy has NO native DatePicker - use kivy-garden or custom widget
	datepicker: ["select"],

	// Kivy has NO native TimePicker - use kivy-garden or custom widget
	timepicker: ["select"],

	// ===== COLORPICKER =====
	// kivy.uix.colorpicker.ColorPicker supports: on_color (rgba tuple property)
	colorpicker: ["color"],

	// ===== WEBVIEW =====
	// Kivy has NO built-in WebView
	// Use platform-specific (e.g., android.webkit) or kivy-webview package
	webview: [],

	// ===== TABBEDPANEL (TABS/NOTEBOOK) =====
	// kivy.uix.tabbedpanel.TabbedPanel supports: on_current_tab (tab change)
	notebook: ["current_tab"],

	// ===== LABEL =====
	// kivy.uix.label.Label inherits Widget touch events
	// With markup=True: supports on_ref_press for [ref=name]text[/ref] markup
	// Labels are touchable via on_touch_down (unlike Toga where labels have NO events)
	label: ["touch_down", "ref_press"],

	// ===== IMAGE =====
	// kivy.uix.image.Image inherits Widget touch events
	// Can detect clicks via on_touch_down + collide_point()
	image: ["touch_down", "touch_up"],

	// ===== HYPERLINK =====
	// Use Label with markup=True and [ref=url]text[/ref] syntax
	// on_ref_press fires when a [ref] region is touched
	hyperlink: ["ref_press", "touch_down"],

	// ===== FILE/FOLDER PICKERS =====
	// kivy.uix.filechooser.FileChooserListView / FileChooserIconView
	// supports: on_selection (fires when files are selected)
	// Also: on_path (directory change), on_submit (double-tap/enter on file)
	filepicker: ["selection", "submit"],

	// ===== TIMER =====
	// kivy.clock.Clock - not a widget, uses schedule_interval/schedule_once
	// Clock.schedule_interval(callback, interval) - repeating timer
	// Clock.schedule_once(callback, timeout) - one-shot timer
	timer: [],

	// ===== ACTIVITY INDICATOR =====
	// Kivy has NO native ActivityIndicator - use Animation with custom widget
	// or kivy.uix.progressbar.ProgressBar without max (indeterminate mode)
	activityindicator: [],

	// ===== CALENDAR =====
	// Kivy has NO native Calendar widget - use kivy-garden or custom implementation
	calendar: ["select"],

	// ===== SEPARATOR =====
	// Kivy has NO native Separator - use Widget with fixed size and background color
	separator: [],

	// ===== FRAME/BOX WIDGETS =====
	// kivy.uix.boxlayout.BoxLayout, kivy.uix.gridlayout.GridLayout,
	// kivy.uix.floatlayout.FloatLayout, kivy.uix.relativelayout.RelativeLayout
	// Layout widgets support on_size, on_pos (property callbacks)
	frame: ["size", "pos"],
	labelframe: ["size", "pos"],

	// ===== SCROLL WIDGETS =====
	// kivy.uix.scrollview.ScrollView supports:
	// on_scroll_start, on_scroll_stop, on_scroll_move (touch-based scroll events)
	scrollframe: ["scroll_start", "scroll_stop", "scroll_move"],
	scrollbar: ["scroll_start", "scroll_stop"],

	// ===== SPLITCONTAINER/PANEDWINDOW =====
	// kivy.uix.splitter.Splitter supports touch events for resize handle dragging
	panedwindow: ["touch_down", "touch_up", "touch_move"],

	// ===== STATUSBAR =====
	// Kivy has NO native StatusBar - use Label in a BoxLayout at screen bottom
	statusbar: [],

	// ===== TOOLBAR =====
	// kivy.uix.actionbar.ActionBar (deprecated) or custom BoxLayout with Buttons
	// ActionButton supports: on_press, on_release
	toolbar: ["press", "release"],

	// ===== MENUBAR =====
	// Kivy has NO native MenuBar - use DropDown + Button combinations
	// DropDown supports: on_select, on_dismiss
	menubar: ["press", "select", "dismiss"],

	// ===== CHART (CUSTOM) =====
	// Kivy has NO native Chart widget - use Canvas instructions or kivy-garden-graph
	// kivy-garden graph supports on_touch_down/up/move for interaction
	chart: ["touch_down", "touch_up", "touch_move"],

	// ===== LED (CUSTOM) =====
	// Kivy has NO native LED widget - use Canvas with Ellipse + Color instructions
	led: [],

	// ===== MESSAGEBOX =====
	// kivy.uix.popup.Popup supports: on_open, on_dismiss
	// Use Popup with custom content layout for message boxes
	messagebox: ["open", "dismiss"],

	// ===== POPUP =====
	// kivy.uix.popup.Popup supports: on_open, on_dismiss
	popup: ["open", "dismiss"],

	// ===== ACCORDION =====
	// kivy.uix.accordion.Accordion / AccordionItem
	// AccordionItem supports: on_touch_down for expand/collapse
	accordion: ["touch_down", "collapse"],

	// ===== VIDEO =====
	// kivy.uix.video.Video supports: on_state, on_eos (end of stream), on_loaded
	video: ["state", "eos", "loaded"],

	// ===== CAMERA =====
	// kivy.uix.camera.Camera supports: on_tex (texture update), on_play
	camera: ["tex", "play"],

	// ===== SCREENMANAGER =====
	// kivy.uix.screenmanager.ScreenManager supports: on_current (screen name change)
	// Transitions: FadeTransition, SlideTransition, etc.
	screenmanager: ["current"],

	// ===== CAROUSEL =====
	// kivy.uix.carousel.Carousel supports: on_index (slide index change)
	carousel: ["index"],

	// ===== SCATTER =====
	// kivy.uix.scatter.Scatter supports: on_transform_with_touch, touch events
	// Provides multi-touch scale, rotate, translate
	scatter: ["touch_down", "touch_up", "touch_move", "transform_with_touch"],

	// ===== STENCILVIEW =====
	// kivy.uix.stencilview.StencilView - clips child rendering, inherits Widget events
	stencilview: ["touch_down", "touch_up", "touch_move"],
};

/**
 * Get the list of supported events for a given Kivy widget type.
 * Falls back to basic touch events if widget type is not found,
 * since all Kivy widgets inherit on_touch_down/up from Widget.
 */
export function getWidgetEventsForType(widgetType: string): string[] {
	return KIVY_WIDGET_EVENTS[widgetType] || ["touch_down", "touch_up"];
}

/**
 * Get Kivy-specific event binding for a generic event name
 */
export function getKivyEventBinding(eventName: string): KivyEventBinding | null {
	// Direct lookup first (for already-extracted generic names like "on_press")
	if (kivyEventMap[eventName]) return kivyEventMap[eventName];
	// Fallback: strip widget name prefix (e.g., "on_button1_click" -> "on_click")
	const genericEvent = eventName.replace(/_[a-z0-9]+_/i, "_");
	return kivyEventMap[genericEvent] || null;
}

/**
 * Extract generic event name from widget-specific event name
 * Handles widget names with underscores correctly
 */
function extractGenericEventName(eventName: string, widgetName: string): string {
	// If we have the widget name, use it for precise extraction
	// e.g., "on_button_1_press" with widgetName="button_1" -> "on_press"
	if (widgetName && eventName.startsWith(`on_${widgetName}_`)) {
		return eventName.replace(`on_${widgetName}`, "on");
	}

	// Fallback to regex-based extraction
	return eventName.replace(/_[a-z0-9]+_/i, "_");
}

/**
 * Look up event binding in the Kivy event map with normalization fallback.
 */
function findKivyBinding(genericName: string): KivyEventBinding | null {
	if (kivyEventMap[genericName]) return kivyEventMap[genericName];

	// Kivy uses "on_press" style - try common aliases
	const aliases: Record<string, string> = {
		on_click: "on_press",
		on_clicked: "on_press",
		on_changed: "on_change",
		on_selected: "on_select",
		on_toggled: "on_toggle",
	};
	const aliased = aliases[genericName];
	if (aliased && kivyEventMap[aliased]) return kivyEventMap[aliased];

	return null;
}

/**
 * Generate Kivy event handler code snippet
 */
export function generateKivyEventHandler(
	eventName: string,
	widgetName: string,
	widgetType: string
): string {
	// Extract generic event name using widgetName for accurate matching
	const genericEventName = extractGenericEventName(eventName, widgetName);
	const binding = findKivyBinding(genericEventName);

	if (!binding) {
		return `def ${eventName}(self, instance):\n    """Handle ${eventName}"""\n    print("${eventName} triggered")`;
	}

	// Use example if available - replace the placeholder handler name with actual event name
	if (binding.example) {
		// The example includes "def handler(...)" - replace "handler" with actual event name
		const codeWithCorrectName = binding.example.replace(
			/def\s+handler\s*\(/,
			`def ${eventName}(`
		);
		return codeWithCorrectName;
	}

	return `def ${eventName}${binding.signature}:\n    """Handle ${widgetName} ${eventName}"""\n    print("${eventName} triggered")`;
}
