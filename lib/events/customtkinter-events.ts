/**
 * CustomTkinter Framework Event Mappings
 * Maps generic event names to CustomTkinter-specific binding syntax
 * CustomTkinter is largely compatible with Tkinter bindings, but CTk-specific
 * widgets use command= parameter rather than bind() for primary actions.
 */

export interface CTkEventBinding {
	binding: string; // Binding string or "command" for CTk command parameter
	signature: string; // Python method signature
	example?: string; // Example implementation
	bindingType?: "command" | "bind" | "trace"; // How to attach
	ctkNote?: string; // Note about CTk-specific behavior
}

export const ctkEventMap: Record<string, CTkEventBinding> = {
	// --- Button / click events ---
	on_click: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		ctkNote: "CTkButton: set command= at creation",
		example: 'def handler(self):\n    print("CTkButton clicked")',
	},
	on_double_click: {
		binding: "<Double-Button-1>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Double clicked")',
	},
	on_right_click: {
		binding: "<Button-3>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Right clicked")',
	},

	// --- Text change events ---
	on_change: {
		binding: "<KeyRelease>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    text = event.widget.get()\n    print(f"Text changed: {text}")',
	},
	on_key_press: {
		binding: "<KeyPress>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    key = event.keysym\n    print(f"Key pressed: {key}")',
	},
	on_key_release: {
		binding: "<KeyRelease>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    key = event.keysym\n    print(f"Key released: {key}")',
	},
	on_return: {
		binding: "<Return>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Return/Enter pressed")',
	},
	on_return_key: {
		binding: "<Return>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Return key pressed")',
	},

	// --- Control key combinations ---
	on_control_a: {
		binding: "<Control-a>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    # Select all\n    event.widget.select_range(0, tk.END)\n    return "break"  # Prevent default behavior',
	},
	on_control_c: {
		binding: "<Control-c>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    # Copy\n    event.widget.event_generate("<<Copy>>")\n    return "break"',
	},
	on_control_v: {
		binding: "<Control-v>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    # Paste\n    event.widget.event_generate("<<Paste>>")\n    return "break"',
	},
	on_control_x: {
		binding: "<Control-x>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    # Cut\n    event.widget.event_generate("<<Cut>>")\n    return "break"',
	},
	on_control_z: {
		binding: "<Control-z>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    # Undo\n    print("Undo requested")\n    return "break"',
	},

	// --- Special keyboard keys ---
	on_tab_key: {
		binding: "<Tab>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Tab key pressed")',
	},
	on_escape_key: {
		binding: "<Escape>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Escape key pressed")',
	},
	on_backspace_key: {
		binding: "<BackSpace>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Backspace key pressed")',
	},
	on_delete_key: {
		binding: "<Delete>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Delete key pressed")',
	},

	// --- Focus events ---
	on_focus: {
		binding: "<FocusIn>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Widget gained focus")',
	},
	on_blur: {
		binding: "<FocusOut>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Widget lost focus")',
	},
	on_focus_in: {
		binding: "<FocusIn>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Gained focus")',
	},
	on_focus_out: {
		binding: "<FocusOut>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Lost focus")',
	},

	// --- Mouse events ---
	on_triple_click: {
		binding: "<Triple-Button-1>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    # Triple-click often used to select all\n    print("Triple-clicked")',
	},
	on_middle_click: {
		binding: "<Button-2>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"Middle click at ({event.x}, {event.y})")',
	},
	on_button_press: {
		binding: "<ButtonPress>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"Mouse button {event.num} pressed")',
	},
	on_button_release: {
		binding: "<ButtonRelease>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"Mouse button {event.num} released")',
	},
	on_mouse_enter: {
		binding: "<Enter>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Mouse entered widget")',
	},
	on_mouse_leave: {
		binding: "<Leave>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Mouse left widget")',
	},
	on_mouse_move: {
		binding: "<Motion>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"Mouse at ({event.x}, {event.y})")',
	},
	on_mouse_down: {
		binding: "<ButtonPress-1>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"Mouse pressed at ({event.x}, {event.y})")',
	},
	on_mouse_up: {
		binding: "<ButtonRelease-1>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"Mouse released at ({event.x}, {event.y})")',
	},

	// --- CTkSwitch / toggle events ---
	on_toggle: {
		binding: "command",
		bindingType: "command",
		ctkNote: "CTkSwitch: set command= at creation",
		signature: "(self)",
		example: 'def handler(self):\n    # CTkSwitch.get() returns 1 (on) or 0 (off)\n    state = self.my_switch.get()\n    print(f"Switch state: {\'on\' if state else \'off\'}")',
	},

	// --- CTkComboBox selection events ---
	on_select: {
		binding: "command",
		bindingType: "command",
		ctkNote: "CTkComboBox: set command= at creation, receives value as argument",
		signature: "(self, value)",
		example: 'def handler(self, value):\n    print(f"Selected: {value}")',
	},
	on_combobox_select: {
		binding: "command",
		bindingType: "command",
		ctkNote: "CTkComboBox command receives selected value",
		signature: "(self, value)",
		example: 'def handler(self, value):\n    print(f"ComboBox selected: {value}")',
	},
	on_combobox_selected: {
		binding: "<<ComboboxSelected>>",
		bindingType: "bind",
		ctkNote: "For Tkinter Combobox within CustomTkinter app",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    selected = event.widget.get()\n    print(f"Selected: {selected}")',
	},
	on_combobox_dropdown_open: {
		binding: "<<ComboboxPopdown>>",
		bindingType: "bind",
		ctkNote: "CustomTkinter combobox dropdown opened - virtual event",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Combobox dropdown opened")',
	},
	on_combobox_dropdown_close: {
		binding: "<<ComboboxPopup>>",
		bindingType: "bind",
		ctkNote: "CustomTkinter combobox dropdown closed - virtual event",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Combobox dropdown closed")',
	},
	on_listbox_select: {
		binding: "<<ListboxSelect>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    lb = event.widget\n    selection = lb.get(lb.curselection()[0])\n    print(f"Selected: {selection}")',
	},

	// --- CTkSlider events ---
	on_slide: {
		binding: "command",
		bindingType: "command",
		ctkNote: "CTkSlider: set command= at creation, receives float value",
		signature: "(self, value)",
		example: 'def handler(self, value):\n    print(f"Slider value: {value:.2f}")',
	},
	on_slider_value_changed: {
		binding: "command",
		bindingType: "command",
		signature: "(self, value)",
		ctkNote: "CTkSlider: command receives float value parameter",
		example: 'def handler(self, value):\n    print(f"Slider value changed: {value:.2f}")',
	},

	// --- CTkSpinbox events ---
	on_increment: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    value = self.spinbox.get()\n    print(f"Value: {value}")',
	},
	on_decrement: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    value = self.spinbox.get()\n    print(f"Spinbox decremented: {value}")',
	},

	// --- CTkSegmentedButton / tab events ---
	on_tab_change: {
		binding: "command",
		bindingType: "command",
		ctkNote: "CTkTabview: set command= at creation",
		signature: "(self)",
		example: 'def handler(self):\n    tab = self.tabview.get()\n    print(f"Tab changed to: {tab}")',
	},
	on_segmented_button_value_changed: {
		binding: "command",
		bindingType: "command",
		ctkNote: "CTkSegmentedButton: set command= at creation, receives selected value",
		signature: "(self, value)",
		example: 'def handler(self, value):\n    print(f"Segmented button value changed: {value}")',
	},

	// --- Treeview events (CTk uses standard Tkinter treeview) ---
	on_tree_select: {
		binding: "<<TreeviewSelect>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    item = event.widget.selection()[0]\n    print(f"Selected: {event.widget.item(item, \'text\')}")',
	},
	on_treeview_select: {
		binding: "<<TreeviewSelect>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    selection = event.widget.selection()\n    if selection:\n        item = selection[0]\n        print(f"Selected: {event.widget.item(item, \'text\')}")',
	},
	on_expand: {
		binding: "<<TreeviewOpen>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    item = event.widget.selection()[0]\n    print(f"Expanded: {item}")',
	},
	on_treeview_open: {
		binding: "<<TreeviewOpen>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    selection = event.widget.selection()\n    if selection:\n        item = selection[0]\n        print(f"Opened: {item}")',
	},
	on_collapse: {
		binding: "<<TreeviewClose>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    item = event.widget.selection()[0]\n    print(f"Collapsed: {item}")',
	},
	on_treeview_close: {
		binding: "<<TreeviewClose>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    selection = event.widget.selection()\n    if selection:\n        item = selection[0]\n        print(f"Closed: {item}")',
	},

	// --- Canvas events ---
	on_draw: {
		binding: "<Configure>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    # Redraw canvas\n    self.canvas.delete("all")\n    # Add your drawing code',
	},
	on_paint: {
		binding: "<Expose>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    pass  # Repaint canvas if needed',
	},

	// --- Resize events ---
	on_resize: {
		binding: "<Configure>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"Resized to {event.width}x{event.height}")',
	},

	// --- Scroll events ---
	on_scroll: {
		binding: "<MouseWheel>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"Scroll delta: {event.delta}")',
	},

	// --- Date/Time events ---
	on_date_select: {
		binding: "<<DateEntrySelected>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    date = event.widget.get_date()\n    print(f"Date selected: {date}")',
	},
	on_date_changed: {
		binding: "<<DateEntrySelected>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    date = event.widget.get_date()\n    print(f"Date changed: {date}")',
	},
	on_time_changed: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Time changed")',
	},
	on_time_selected: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Time selected")',
	},

	// --- Color picker events ---
	on_color_changed: {
		binding: "command",
		bindingType: "command",
		ctkNote: "CTkColorPicker uses command= callback",
		signature: "(self, color)",
		example: 'def handler(self, color):\n    print(f"Color changed: {color}")',
	},
	on_color_selected: {
		binding: "command",
		bindingType: "command",
		signature: "(self, color)",
		example: 'def handler(self, color):\n    print(f"Color selected: {color}")',
	},

	// --- File picker events ---
	on_file_selected: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    from tkinter import filedialog\n    path = filedialog.askopenfilename()\n    if path:\n        print(f"File selected: {path}")',
	},
	on_file_select: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    from tkinter import filedialog\n    path = filedialog.askopenfilename()\n    if path:\n        print(f"File: {path}")',
	},

	// --- Hyperlink events ---
	on_link_click: {
		binding: "<Button-1>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    import webbrowser\n    webbrowser.open("https://example.com")',
	},

	// --- Timer events ---
	on_tick: {
		binding: "N/A - use after()",
		bindingType: "command",
		signature: "(self)",
		example: 'def timer_tick(self):\n    print("Timer tick")\n    self.after(1000, self.timer_tick)\n\n# Start with: self.after(1000, self.timer_tick)',
	},
	on_timer_start: {
		binding: "N/A - call after()",
		bindingType: "command",
		signature: "(self)",
		example: 'def start_timer(self):\n    self.after(1000, self.timer_tick)',
	},
	on_timer_stop: {
		binding: "N/A - use after_cancel()",
		bindingType: "command",
		signature: "(self)",
		example: 'def stop_timer(self):\n    if hasattr(self, "_timer_id"):\n        self.after_cancel(self._timer_id)',
	},

	// --- LED / status events ---
	on_state_change: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    self.led_state = not getattr(self, "led_state", False)\n    color = "#00ff00" if self.led_state else "#ff0000"\n    print(f"LED state: {\'on\' if self.led_state else \'off\'}")',
	},

	// --- Chart events ---
	on_data_change: {
		binding: "<Configure>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    self.redraw_chart()',
	},
	on_hover: {
		binding: "<Motion>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"Hovering at ({event.x}, {event.y})")',
	},

	// --- Menu events ---
	on_menu_opened: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Menu opened")',
	},
	on_item_selected: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Menu item selected")',
	},

	// --- Messagebox events ---
	on_ok_clicked: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    from tkinter import messagebox\n    result = messagebox.showinfo("Info", "Message")\n    print(f"OK clicked")',
	},
	on_cancel_clicked: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Cancelled")',
	},
	on_closed: {
		binding: "<Destroy>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Widget/window destroyed")',
	},

	// --- Toolbar events ---
	on_button_clicked: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Toolbar button clicked")',
	},

	// --- Statusbar events ---
	on_status_click: {
		binding: "<Button-1>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Status bar clicked")',
	},

	// --- Panedwindow events ---
	on_sash_moved: {
		binding: "<B1-Motion>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Sash moved")',
	},

	// --- Webview events ---
	on_page_loaded: {
		binding: "N/A - use callback",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Page loaded")',
	},
	on_navigation_started: {
		binding: "N/A - use callback",
		bindingType: "command",
		signature: "(self, url)",
		example: 'def handler(self, url):\n    print(f"Navigating to: {url}")',
	},

	// --- Activity indicator events ---
	on_start: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Activity started")',
	},
	on_stop: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Activity stopped")',
	},

	// --- CTkLabel events ---
	on_label_click: {
		binding: "<Button-1>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("CTkLabel clicked")',
	},

	// --- CTkImage / image label events ---
	on_image_click: {
		binding: "<Button-1>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Image label clicked")',
	},

	// --- CTkTextbox change events ---
	on_text_change: {
		binding: "<KeyRelease>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    content = event.widget.get("1.0", "end-1c")\n    print(f"Textbox changed ({len(content)} chars)")',
	},
	on_text_modified: {
		binding: "<<Modified>>",
		bindingType: "bind",
		ctkNote: "For standard Tkinter Text widget within CustomTkinter app",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    if event.widget.edit_modified():\n        content = event.widget.get("1.0", "end-1c")\n        print(f"Text modified ({len(content)} chars)")\n        event.widget.edit_modified(False)  # Reset modified flag',
	},

	// --- CTkCheckBox events ---
	on_checkbox_toggle: {
		binding: "command",
		bindingType: "command",
		ctkNote: "CTkCheckBox: set command= at creation",
		signature: "(self)",
		example: 'def handler(self):\n    # CTkCheckBox.get() returns 1 (checked) or 0 (unchecked)\n    is_checked = self.checkbox.get()\n    print(f"CTkCheckBox: {\'checked\' if is_checked else \'unchecked\'}")',
	},

	// --- CTkRadioButton events ---
	on_radio_select: {
		binding: "command",
		bindingType: "command",
		ctkNote: "CTkRadioButton: set command= at creation",
		signature: "(self)",
		example: 'def handler(self):\n    value = self.radio_var.get()\n    print(f"CTkRadioButton selected: {value}")',
	},

	// --- CTkComboBox change (typed text) ---
	on_combobox_change: {
		binding: "<KeyRelease>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    value = event.widget.get()\n    print(f"CTkComboBox text changed: {value}")',
	},

	// --- CTkSlider value change ---
	on_value_change: {
		binding: "command",
		bindingType: "command",
		ctkNote: "CTkSlider: set command= at creation, receives float",
		signature: "(self, value)",
		example: 'def handler(self, value):\n    print(f"Slider value: {float(value):.1f}")',
	},

	// --- CTkSpinbox change ---
	on_spinbox_change: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    value = self.spinbox.get()\n    print(f"Spinbox changed: {value}")',
	},

	// --- CTkProgressBar complete ---
	on_progress_complete: {
		binding: "N/A - check value in update loop",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Progress complete")\n    self.progress_bar.stop()',
	},

	// --- CTkTabview tab change ---
	on_notebook_tab_change: {
		binding: "command",
		bindingType: "command",
		ctkNote: "CTkTabview: set command= at creation",
		signature: "(self)",
		example: 'def handler(self):\n    tab = self.tabview.get()\n    print(f"Tab changed to: {tab}")',
	},

	// --- Canvas drag ---
	on_canvas_drag: {
		binding: "<B1-Motion>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"Dragging at ({event.x}, {event.y})")',
	},

	// --- DatePicker events ---
	on_date_change: {
		binding: "<<DateEntrySelected>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    date = event.widget.get_date()\n    print(f"Date changed: {date}")',
	},

	// --- TimePicker events ---
	on_time_change: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Time changed")',
	},

	// --- ColorPicker events ---
	on_color_change: {
		binding: "command",
		bindingType: "command",
		ctkNote: "CTkColorPicker uses command= callback",
		signature: "(self, color)",
		example: 'def handler(self, color):\n    print(f"Color changed: {color}")',
	},

	// --- Hyperlink click ---
	on_hyperlink_click: {
		binding: "<Button-1>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    import webbrowser\n    webbrowser.open("https://example.com")',
	},

	// --- File picker widget ---
	on_filepicker_select: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    from tkinter import filedialog\n    path = filedialog.askopenfilename()\n    if path:\n        print(f"File selected: {path}")',
	},

	// --- Timer tick ---
	on_timer_tick: {
		binding: "N/A - use after()",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Timer tick")\n    self._timer_id = self.after(1000, self.handler)',
	},

	// --- Webview events ---
	on_navigate: {
		binding: "N/A - use callback",
		bindingType: "command",
		signature: "(self, url)",
		example: 'def handler(self, url):\n    print(f"Navigating to: {url}")',
	},
	on_load: {
		binding: "N/A - use callback",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Page loaded")',
	},

	// --- Table events ---
	on_table_select: {
		binding: "<<TreeviewSelect>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    tv = event.widget\n    selection = tv.selection()\n    if selection:\n        values = tv.item(selection[0], "values")\n        print(f"Row selected: {values}")',
	},
	on_table_sort: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Sort column clicked")',
	},

	// --- Chart click ---
	on_chart_click: {
		binding: "<Button-1>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"Chart clicked at ({event.x}, {event.y})")',
	},

	// --- LED toggle ---
	on_led_toggle: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    self.led_on = not getattr(self, "led_on", False)\n    color = "#00ff00" if self.led_on else "#808080"\n    print(f"LED: {\'ON\' if self.led_on else \'OFF\'}")',
	},

	// --- Calendar date select ---
	on_calendar_select: {
		binding: "<<CalendarSelected>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    date = event.widget.get_date()\n    print(f"Calendar date: {date}")',
	},

	// --- Statusbar update ---
	on_statusbar_update: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    self.status_label.configure(text="Updated")\n    print("Status bar updated")',
	},

	// --- Menubar item click ---
	on_menu_item_click: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Menu item clicked")',
	},

	// --- Toolbar button click ---
	on_toolbar_click: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Toolbar button clicked")',
	},

	// --- CTkSwitch toggle ---
	on_switch_toggle: {
		binding: "command",
		bindingType: "command",
		ctkNote: "CTkSwitch: set command= at creation",
		signature: "(self)",
		example: 'def handler(self):\n    # CTkSwitch.get() returns 1 (on) or 0 (off)\n    state = self.switch.get()\n    print(f"Switch: {\'ON\' if state else \'OFF\'}")',
	},
	on_switch_toggled: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		ctkNote: "CTkSwitch: command callback when toggled",
		example: 'def handler(self):\n    state = self.switch.get()\n    print(f"Switch toggled: {\'ON\' if state else \'OFF\'}")',
	},

	// --- Scrollbar scroll ---
	on_scrollbar_scroll: {
		binding: "command",
		bindingType: "command",
		signature: "(self, *args)",
		example: 'def handler(self, *args):\n    self.target_widget.yview(*args)\n    print(f"Scrolled: {args}")',
	},

	// --- CTkScrollableFrame scroll ---
	on_scrollframe_scroll: {
		binding: "<MouseWheel>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"ScrollableFrame scrolled: delta={event.delta}")',
	},

	// --- PanedWindow sash ---
	on_panedwindow_sash: {
		binding: "<B1-Motion>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"Sash dragged: x={event.x}, y={event.y}")',
	},

	// --- Frame/LabelFrame configure ---
	on_frame_configure: {
		binding: "<Configure>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"CTkFrame resized: {event.width}x{event.height}")',
	},

	// --- Activity indicator ---
	on_activity_start: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    # Use CTkProgressBar in indeterminate mode\n    self.progress_bar.configure(mode="indeterminate")\n    self.progress_bar.start()\n    print("Activity started")',
	},
	on_activity_stop: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    self.progress_bar.stop()\n    self.progress_bar.configure(mode="determinate")\n    print("Activity stopped")',
	},

	// --- Messagebox result ---
	on_messagebox_result: {
		binding: "N/A - inspect return value",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    from tkinter import messagebox\n    result = messagebox.askyesno("Confirm", "Proceed?")\n    print(f"User chose: {result}")',
	},

	// --- Entry focus events ---
	on_entry_focus_in: {
		binding: "<FocusIn>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("CTkEntry gained focus")',
	},
	on_entry_focus_out: {
		binding: "<FocusOut>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    value = event.widget.get()\n    print(f"CTkEntry lost focus, value: {value}")',
	},
	on_entry_return: {
		binding: "<Return>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    value = event.widget.get()\n    print(f"CTkEntry submitted: {value}")',
	},

	// --- Widget lifecycle events ---
	on_configure: {
		binding: "<Configure>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"Widget resized/moved: {event.width}x{event.height}")',
	},
	on_map: {
		binding: "<Map>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Widget mapped (became visible)")',
	},
	on_unmap: {
		binding: "<Unmap>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Widget unmapped (hidden)")',
	},
	on_destroy: {
		binding: "<Destroy>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Widget being destroyed - cleanup here")',
	},
	on_visibility: {
		binding: "<Visibility>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    # state: VisibilityUnobscured, PartiallyObscured, FullyObscured\n    print(f"Visibility changed: {event.state}")',
	},
	on_expose: {
		binding: "<Expose>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Widget exposed (needs redraw)")',
	},
	on_activate: {
		binding: "<Activate>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Widget/window activated (gained focus)")',
	},
	on_deactivate: {
		binding: "<Deactivate>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Widget/window deactivated (lost focus)")',
	},
	on_mouse_wheel: {
		binding: "<MouseWheel>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"Mouse wheel: delta={event.delta}")',
	},
};

/**
 * CUSTOMTKINTER_WIDGET_EVENTS - Comprehensive event mappings for all CustomTkinter widgets
 *
 * Each widget inherits ALL base tkinter events plus widget-specific events.
 * Base events include: mouse, keyboard, focus, and lifecycle events.
 */
const CTK_WIDGET_EVENTS: Record<string, string[]> = {
  // CTkButton - All button interaction events
  button: [
    // Primary action
    'click', 'double_click', 'triple_click',
    // Mouse events
    'right_click', 'middle_click', 'button_press', 'button_release',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'drag', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    'backspace_key', 'delete_key', 'control_a', 'control_c', 'control_v',
    // Focus events
    'focus_in', 'focus_out', 'focus', 'blur',
    // Lifecycle events
    'configure', 'map', 'unmap', 'visibility', 'expose', 'destroy',
    'activate', 'deactivate'
  ],

  // CTkLabel - Label and display events
  label: [
    // Mouse events
    'click', 'double_click', 'right_click', 'middle_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events (if focusable)
    'key_press', 'key_release',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'map', 'unmap', 'visibility', 'expose', 'destroy'
  ],

  // CTkEntry - Text input events
  entry: [
    // Text change events
    'change', 'key_press', 'key_release',
    // Special keys
    'return', 'return_key', 'tab_key', 'escape_key', 'backspace_key', 'delete_key',
    'control_a', 'control_c', 'control_v',
    // Mouse events
    'click', 'double_click', 'triple_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Focus events
    'focus', 'blur', 'focus_in', 'focus_out',
    'entry_focus_in', 'entry_focus_out', 'entry_return',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // CTkTextbox - Multi-line text events
  text: [
    // Text change events
    'change', 'text_change', 'key_press', 'key_release',
    // Special keys
    'return', 'return_key', 'tab_key', 'escape_key', 'backspace_key', 'delete_key',
    'control_a', 'control_c', 'control_v',
    // Mouse events
    'click', 'double_click', 'triple_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'drag', 'mouse_wheel',
    // Focus events
    'focus', 'blur', 'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // CTkTextbox alias
  textarea: [
    'change', 'text_change', 'key_press', 'key_release',
    'return', 'return_key', 'tab_key', 'escape_key', 'backspace_key', 'delete_key',
    'control_a', 'control_c', 'control_v',
    'click', 'double_click', 'triple_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'drag', 'mouse_wheel',
    'focus', 'blur', 'focus_in', 'focus_out',
    'configure', 'map', 'unmap', 'destroy'
  ],

  // CTkCheckBox - Checkbox events
  checkbox: [
    // Primary action
    'toggle', 'checkbox_toggle',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    // Focus events
    'focus_in', 'focus_out', 'focus', 'blur',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy', 'activate', 'deactivate'
  ],

  // CTkRadioButton - Radio button events
  radio: [
    // Primary action
    'select', 'radio_select',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    // Focus events
    'focus_in', 'focus_out', 'focus', 'blur',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy', 'activate', 'deactivate'
  ],

  // CTkComboBox - Combobox/dropdown events
  combobox: [
    // Primary actions
    'select', 'combobox_select', 'combobox_dropdown_open', 'combobox_dropdown_close',
    // Text change
    'change', 'combobox_change', 'key_press', 'key_release',
    // Special keys
    'return_key', 'tab_key', 'escape_key', 'backspace_key', 'delete_key',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Focus events
    'focus_in', 'focus_out', 'focus', 'blur',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // CTk Listbox (if custom widget exists)
  listbox: [
    // Primary action
    'select', 'listbox_select',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // Treeview (standard tkinter.ttk)
  treeview: [
    // Primary actions
    'select', 'tree_select', 'expand', 'collapse',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // CTkSlider - Slider/range events
  slider: [
    // Primary actions
    'change', 'value_change', 'slide', 'slider_value_changed',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'drag', 'button_press', 'button_release',
    'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    // Focus events
    'focus_in', 'focus_out', 'focus', 'blur',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // CTk Spinbox (custom widget)
  spinbox: [
    // Primary actions
    'change', 'spinbox_change', 'increment',
    // Text input
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    'backspace_key', 'delete_key',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Focus events
    'focus_in', 'focus_out', 'focus', 'blur',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // CTkTabview - Tabbed interface events
  notebook: [
    // Primary action
    'tab_change', 'notebook_tab_change',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'tab_key',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // Canvas (tkinter canvas)
  canvas: [
    // Drawing events
    'click', 'double_click', 'triple_click', 'right_click', 'middle_click',
    'mouse_move', 'drag', 'canvas_drag', 'button_press', 'button_release',
    // Mouse events
    'mouse_enter', 'mouse_leave', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    'backspace_key', 'delete_key',
    // Painting/drawing
    'draw', 'paint',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'resize', 'map', 'unmap', 'visibility', 'expose', 'destroy'
  ],

  // CTkProgressBar - Progress indicator events
  progressbar: [
    // Primary action
    'complete', 'progress_complete',
    // Mouse events
    'click', 'right_click', 'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // DatePicker (custom widget)
  datepicker: [
    // Primary action
    'date_select', 'date_change', 'date_changed',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // TimePicker (custom widget)
  timepicker: [
    // Primary action
    'change', 'time_change', 'time_changed', 'time_selected',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // ColorPicker (custom widget)
  colorpicker: [
    // Primary action
    'color_change', 'color_changed', 'color_selected',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // Hyperlink (custom widget - typically CTkLabel with binding)
  hyperlink: [
    // Primary action
    'click', 'link_click', 'hyperlink_click',
    // Mouse events
    'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // FilePicker (custom widget - typically CTkButton with dialog)
  filepicker: [
    // Primary action
    'file_select', 'file_selected', 'filepicker_select',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // Timer (custom logic using after())
  timer: [
    // Primary actions
    'tick', 'timer_tick', 'start', 'timer_start', 'stop', 'timer_stop',
    // Lifecycle events
    'configure', 'destroy'
  ],

  // Webview (custom widget - external library)
  webview: [
    // Primary actions
    'load', 'page_loaded', 'navigate', 'navigation_started',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // Image (CTkLabel with image)
  image: [
    // Primary action
    'click', 'image_click', 'double_click', 'right_click',
    // Mouse events
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'map', 'unmap', 'visibility', 'expose', 'destroy'
  ],

  // Statusbar (custom widget - typically CTkLabel/Frame)
  statusbar: [
    // Primary action
    'status_click', 'click', 'statusbar_update',
    // Mouse events
    'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // Toolbar (custom widget - typically CTkFrame with buttons)
  toolbar: [
    // Primary action
    'button_click', 'toolbar_click', 'button_clicked',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // Menubar (tkinter Menu)
  menubar: [
    // Primary action
    'item_click', 'menu_item_click', 'item_selected', 'menu_opened',
    // Mouse events
    'click', 'right_click', 'mouse_enter', 'mouse_leave',
    // Lifecycle events
    'configure', 'destroy'
  ],

  // ActivityIndicator (CTkProgressBar in indeterminate mode)
  activityindicator: [
    // Primary actions
    'start', 'activity_start', 'stop', 'activity_stop',
    // Mouse events
    'click', 'right_click', 'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // Calendar (custom widget)
  calendar: [
    // Primary action
    'date_select', 'calendar_select', 'date_change',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // Chart (custom widget - typically Canvas-based)
  chart: [
    // Primary actions
    'click', 'chart_click', 'hover', 'data_change',
    // Mouse events
    'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Lifecycle events
    'configure', 'resize', 'map', 'unmap', 'destroy'
  ],

  // LED (custom widget - typically CTkLabel/Canvas)
  led: [
    // Primary actions
    'toggle', 'led_toggle', 'state_change',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // CTkSeparator - Separator/divider
  separator: [
    // Mouse events
    'mouse_enter', 'mouse_leave', 'mouse_move',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // CTkFrame - Container frame
  frame: [
    // Primary actions
    'configure', 'frame_configure', 'resize',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events (if contains focus)
    'key_press', 'key_release',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'map', 'unmap', 'visibility', 'expose', 'destroy'
  ],

  // CTk LabelFrame
  labelframe: [
    // Primary actions
    'configure', 'frame_configure', 'resize',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'map', 'unmap', 'visibility', 'expose', 'destroy'
  ],

  // CTkScrollableFrame
  scrollframe: [
    // Primary actions
    'scroll', 'scrollframe_scroll', 'mouse_wheel',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    // Keyboard events
    'key_press', 'key_release',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'resize', 'map', 'unmap', 'destroy'
  ],

  // PanedWindow (tkinter)
  panedwindow: [
    // Primary action
    'sash_move', 'sash_moved', 'panedwindow_sash',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'drag', 'mouse_wheel',
    // Lifecycle events
    'configure', 'resize', 'map', 'unmap', 'destroy'
  ],

  // CTkScrollbar
  scrollbar: [
    // Primary action
    'scroll', 'scrollbar_scroll',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'drag', 'button_press', 'button_release',
    'mouse_wheel',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // Table (typically Treeview)
  table: [
    // Primary actions
    'select', 'table_select', 'table_sort',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // Toggle (alias for switch)
  toggle: [
    // Primary action
    'toggle', 'switch_toggle',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    // Focus events
    'focus_in', 'focus_out', 'focus', 'blur',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy', 'activate', 'deactivate'
  ],

  // CTkSwitch - Toggle switch
  switch: [
    // Primary action
    'toggle', 'switch_toggle', 'switch_toggled',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    // Focus events
    'focus_in', 'focus_out', 'focus', 'blur',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy', 'activate', 'deactivate'
  ],

  // CTkSegmentedButton
  segmentedbutton: [
    // Primary action
    'select', 'value_change', 'segmented_button_value_changed',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // CTkOptionMenu (dropdown alternative to combobox)
  optionmenu: [
    // Primary action
    'select', 'change',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'map', 'unmap', 'destroy'
  ],

  // CTkToplevel - Top-level window
  toplevel: [
    // Window events
    'closed', 'destroy',
    // Mouse events
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_wheel',
    // Keyboard events
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    // Focus events
    'focus_in', 'focus_out',
    // Lifecycle events
    'configure', 'resize', 'map', 'unmap', 'visibility', 'expose'
  ],

  // CTkMessagebox - Dialog box (requires CTkMessagebox library)
  messagebox: [
    // Button click events
    'ok_clicked', 'cancel_clicked', 'yes_clicked', 'no_clicked',
    'retry_clicked', 'abort_clicked', 'ignore_clicked',
    // Dialog events
    'closed', 'button_clicked'
  ],
};

export function getWidgetEventsForType(widgetType: string): string[] {
  return CTK_WIDGET_EVENTS[widgetType] || ['click'];
}

/**
 * Get CustomTkinter-specific event binding for a generic event name
 */
export function getCTkEventBinding(eventName: string): CTkEventBinding | null {
	// Direct lookup first (for already-extracted generic names like "on_mouse_enter")
	if (ctkEventMap[eventName]) return ctkEventMap[eventName];
	// Fallback: strip widget name prefix (e.g., "on_button1_click" -> "on_click")
	const genericEvent = eventName.replace(/_[a-z0-9]+_/i, "_");
	return ctkEventMap[genericEvent] || null;
}

/**
 * Extract generic event name from widget-specific event name
 * Handles widget names with underscores correctly
 */
function extractGenericEventName(eventName: string, widgetName: string): string {
	// If we have the widget name, use it for precise extraction
	// e.g., "on_button_1_triple_click" with widgetName="button_1" -> "on_triple_click"
	if (widgetName && eventName.startsWith(`on_${widgetName}_`)) {
		return eventName.replace(`on_${widgetName}`, 'on');
	}

	// Fallback to regex-based extraction
	return eventName.replace(/_[a-z0-9]+_/i, "_");
}

/**
 * Look up event binding in the CTk event map with normalization fallback.
 */
function findCTkBinding(genericName: string): CTkEventBinding | null {
	if (ctkEventMap[genericName]) return ctkEventMap[genericName];

	// Try removing "ed" suffix (e.g., on_clicked → on_click)
	if (genericName.endsWith('ed')) {
		const withoutEd = genericName.slice(0, -2);
		if (ctkEventMap[withoutEd]) return ctkEventMap[withoutEd];
		const withoutD = genericName.slice(0, -1);
		if (ctkEventMap[withoutD]) return ctkEventMap[withoutD];
	}

	return null;
}

/**
 * Generate CustomTkinter event handler code snippet
 */
export function generateCTkEventHandler(
	eventName: string,
	widgetName: string,
	widgetType: string
): string {
	// Extract generic event name using widgetName for accurate matching
	const genericEventName = extractGenericEventName(eventName, widgetName);
	const binding = findCTkBinding(genericEventName);

	if (!binding) {
		return `def ${eventName}(self, event=None):\n    """Handle ${eventName}"""\n    print("${eventName} triggered")`;
	}

	// Use example if available - replace the placeholder handler name with actual event name
	if (binding.example) {
		// The example includes "def handler(...)" - replace "handler" with actual event name
		const codeWithCorrectName = binding.example.replace(/def\s+handler\s*\(/, `def ${eventName}(`);
		return codeWithCorrectName;
	}

	return `def ${eventName}${binding.signature}:\n    """Handle ${widgetName} ${eventName}"""\n    print("${eventName} triggered")`;
}

/**
 * Generate CustomTkinter event binding code (for use in __init__)
 */
export function generateCTkEventBinding(
	widgetVarName: string,
	eventName: string,
	handlerName: string
): string {
	const binding = getCTkEventBinding(eventName);
	if (!binding) {
		return `self.${widgetVarName}.bind("<Button-1>", self.${handlerName})`;
	}

	if (binding.bindingType === "command") {
		if (binding.binding === "command") {
			return `# ${widgetVarName} command set at creation: command=self.${handlerName}`;
		}
		return `# ${widgetVarName}: ${binding.binding}`;
	}

	return `self.${widgetVarName}.bind("${binding.binding}", self.${handlerName})`;
}
