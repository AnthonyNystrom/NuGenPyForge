/**
 * Tkinter Framework Event Mappings
 * Maps generic event names to Tkinter-specific binding syntax
 */

export interface TkinterEventBinding {
	binding: string; // Tkinter binding string (e.g., "<Button-1>") or "command"
	signature: string; // Python method signature
	example?: string; // Example implementation
	bindingType?: "command" | "bind" | "trace" | "validatecommand"; // How to attach
}

export const tkinterEventMap: Record<string, TkinterEventBinding> = {
	// --- Button / click events ---
	on_click: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Button clicked")',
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
		example: 'def handler(self, event):\n    print("Return/Enter key pressed")',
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

	// --- Toggle / checkbox events ---
	on_toggle: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    is_checked = self.var.get()\n    print(f"Checked: {is_checked}")',
	},

	// --- Selection events ---
	on_select: {
		binding: "<<ComboboxSelected>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    selected = event.widget.get()\n    print(f"Selected: {selected}")',
	},
	on_combobox_selected: {
		binding: "<<ComboboxSelected>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    selected = event.widget.get()\n    print(f"Selected: {selected}")',
	},
	on_listbox_select: {
		binding: "<<ListboxSelect>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    lb = event.widget\n    selection = lb.get(lb.curselection()[0])\n    print(f"Selected: {selection}")',
	},

	// --- Slider events ---
	on_slide: {
		binding: "command",
		bindingType: "command",
		signature: "(self, value)",
		example: 'def handler(self, value):\n    print(f"Slider value: {value}")',
	},

	// --- Spinbox events ---
	on_increment: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    value = self.spinbox.get()\n    print(f"Spinbox value: {value}")',
	},
	on_decrement: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    value = self.spinbox.get()\n    print(f"Spinbox decremented: {value}")',
	},

	// --- Notebook / tab events ---
	on_tab_change: {
		binding: "<<NotebookTabChanged>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    tab = event.widget.select()\n    print(f"Tab changed to: {tab}")',
	},

	// --- Treeview events ---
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
		example: 'def handler(self, event):\n    # Redraw canvas on resize\n    self.canvas.delete("all")\n    # Add your drawing code here',
	},
	on_paint: {
		binding: "<Expose>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    # Canvas needs repaint\n    pass',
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
		signature: "(self)",
		example: 'def handler(self):\n    color = self.colorchooser.get()\n    print(f"Color: {color}")',
	},
	on_color_selected: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    color = self.colorchooser.get()\n    print(f"Color selected: {color}")',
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
		example: 'def timer_tick(self):\n    print("Timer tick")\n    self.after(1000, self.timer_tick)  # Schedule next tick\n\n# Start timer:\n# self.after(1000, self.timer_tick)',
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
		example: 'def handler(self):\n    # Toggle LED state\n    self.led_state = not getattr(self, "led_state", False)\n    color = "green" if self.led_state else "red"\n    print(f"LED state: {color}")',
	},

	// --- Chart events ---
	on_data_change: {
		binding: "<Configure>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    # Update chart display when data changes\n    self.redraw_chart()',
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
		example: 'def handler(self):\n    from tkinter import messagebox\n    result = messagebox.showinfo("Info", "Message")\n    print(f"Dialog result: {result}")',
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
		example: 'def handler(self, event):\n    print("Window/widget destroyed")',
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

	// --- Label events ---
	on_label_click: {
		binding: "<Button-1>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Label clicked")',
	},

	// --- Image events ---
	on_image_click: {
		binding: "<Button-1>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Image clicked")',
	},

	// --- Text/Textarea events ---
	on_text_change: {
		binding: "<<Modified>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    content = event.widget.get("1.0", "end-1c")\n    print(f"Text changed ({len(content)} chars)")\n    event.widget.edit_modified(False)',
	},
	on_text_modified: {
		binding: "<<Modified>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    if event.widget.edit_modified():\n        content = event.widget.get("1.0", "end-1c")\n        print(f"Text modified ({len(content)} chars)")\n        event.widget.edit_modified(False)  # Reset modified flag',
	},

	// --- Checkbox events ---
	on_checkbox_toggle: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    is_checked = self.checkbox_var.get()\n    print(f"Checkbox: {is_checked}")',
	},

	// --- Radio button events ---
	on_radio_select: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    value = self.radio_var.get()\n    print(f"Radio selected: {value}")',
	},

	// --- Combobox change events ---
	on_combobox_change: {
		binding: "<KeyRelease>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    value = event.widget.get()\n    print(f"Combobox text changed: {value}")',
	},

	// --- Slider (Scale) events ---
	on_value_change: {
		binding: "command",
		bindingType: "command",
		signature: "(self, value)",
		example: 'def handler(self, value):\n    print(f"Value changed: {float(value):.1f}")',
	},

	// --- Spinbox events ---
	on_spinbox_change: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    value = self.spinbox.get()\n    print(f"Spinbox changed: {value}")',
	},

	// --- Progressbar events ---
	on_progress_complete: {
		binding: "N/A - check value in update loop",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Progress complete")\n    self.progress_bar.stop()',
	},

	// --- Notebook tab change ---
	on_notebook_tab_change: {
		binding: "<<NotebookTabChanged>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    nb = event.widget\n    selected = nb.select()\n    tab_text = nb.tab(selected, "text")\n    print(f"Tab changed to: {tab_text}")',
	},

	// --- Canvas drag events ---
	on_canvas_drag: {
		binding: "<B1-Motion>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"Dragging at ({event.x}, {event.y})")',
	},

	// --- Datepicker events ---
	on_date_change: {
		binding: "<<DateEntrySelected>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    date = event.widget.get_date()\n    print(f"Date changed: {date}")',
	},

	// --- Timepicker events ---
	on_time_change: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Time changed")',
	},

	// --- Colorpicker events ---
	on_color_change: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    from tkinter import colorchooser\n    color = colorchooser.askcolor()\n    if color[1]:\n        print(f"Color: {color[1]}")',
	},

	// --- Hyperlink click ---
	on_hyperlink_click: {
		binding: "<Button-1>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    import webbrowser\n    webbrowser.open("https://example.com")',
	},

	// --- File picker widget events ---
	on_filepicker_select: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    from tkinter import filedialog\n    path = filedialog.askopenfilename()\n    if path:\n        print(f"File: {path}")',
	},

	// --- Timer events ---
	on_timer_tick: {
		binding: "N/A - use after()",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Timer tick")\n    self._timer_id = self.root.after(1000, self.handler)',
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

	// --- Chart events ---
	on_chart_click: {
		binding: "<Button-1>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print(f"Chart clicked at ({event.x}, {event.y})")',
	},

	// --- LED events ---
	on_led_toggle: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    self.led_on = not getattr(self, "led_on", False)\n    color = "green" if self.led_on else "gray"\n    print(f"LED: {color}")',
	},

	// --- Calendar events ---
	on_calendar_select: {
		binding: "<<CalendarSelected>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    date = event.widget.get_date()\n    print(f"Calendar date: {date}")',
	},

	// --- Statusbar events ---
	on_statusbar_update: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    self.status_label.config(text="Updated")\n    print("Status bar updated")',
	},

	// --- Menubar events ---
	on_menu_item_click: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Menu item clicked")',
	},

	// --- Toolbar events ---
	on_toolbar_click: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    print("Toolbar button clicked")',
	},

	// --- Toggle/Switch events ---
	on_switch_toggle: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    # CTkSwitch returns 1/0; BooleanVar returns True/False\n    state = self.switch_var.get()\n    print(f"Switch: {\'ON\' if state else \'OFF\'}")',
	},

	// --- Scrollbar events ---
	on_scrollbar_scroll: {
		binding: "command",
		bindingType: "command",
		signature: "(self, *args)",
		example: 'def handler(self, *args):\n    self.target_widget.yview(*args)\n    print(f"Scrolled: {args}")',
	},

	// --- ScrollFrame events ---
	on_scrollframe_scroll: {
		binding: "<MouseWheel>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    self.canvas.yview_scroll(-1 * (event.delta // 120), "units")',
	},

	// --- PanedWindow sash events ---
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
		example: 'def handler(self, event):\n    print(f"Frame resized: {event.width}x{event.height}")',
	},

	// --- Activity indicator ---
	on_activity_start: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    self.progressbar.start(10)\n    print("Activity indicator started")',
	},
	on_activity_stop: {
		binding: "command",
		bindingType: "command",
		signature: "(self)",
		example: 'def handler(self):\n    self.progressbar.stop()\n    print("Activity indicator stopped")',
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
		example: 'def handler(self, event):\n    print("Entry gained focus")',
	},
	on_entry_focus_out: {
		binding: "<FocusOut>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    value = event.widget.get()\n    print(f"Entry lost focus, value: {value}")',
	},
	on_entry_return: {
		binding: "<Return>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    value = event.widget.get()\n    print(f"Entry submitted: {value}")',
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
	on_update: {
		binding: "<<Modified>>",
		bindingType: "bind",
		signature: "(self, event)",
		example: 'def handler(self, event):\n    print("Widget updated")',
	},
};

const TKINTER_WIDGET_EVENTS: Record<string, string[]> = {
  button: [
    'click', 'double_click', 'triple_click', 'right_click', 'middle_click',
    'button_press', 'button_release',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    'key_press', 'key_release', 'return_key', 'tab_key', 'escape_key',
    'focus_in', 'focus_out',
    'configure', 'map', 'unmap', 'destroy', 'visibility'
  ],

  label: [
    'click', 'double_click', 'triple_click', 'right_click', 'middle_click',
    'button_press', 'button_release',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    'key_press', 'key_release',
    'configure', 'map', 'unmap', 'destroy', 'visibility', 'expose'
  ],

  entry: [
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave',
    'change', 'key_press', 'key_release',
    'return_key', 'tab_key', 'escape_key', 'backspace_key', 'delete_key',
    'control_a', 'control_c', 'control_v', 'control_x', 'control_z',
    'focus_in', 'focus_out',
    'configure', 'map', 'unmap', 'destroy'
  ],

  text: [
    'click', 'double_click', 'triple_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    'change', 'text_modified',
    'key_press', 'key_release',
    'return_key', 'tab_key', 'escape_key', 'backspace_key', 'delete_key',
    'control_a', 'control_c', 'control_v', 'control_x', 'control_z',
    'focus_in', 'focus_out',
    'mouse_wheel',
    'configure', 'map', 'unmap', 'destroy', 'visibility'
  ],

  textarea: [
    'click', 'double_click', 'triple_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    'change', 'text_modified',
    'key_press', 'key_release',
    'return_key', 'tab_key', 'escape_key', 'backspace_key', 'delete_key',
    'control_a', 'control_c', 'control_v', 'control_x', 'control_z',
    'focus_in', 'focus_out',
    'mouse_wheel',
    'configure', 'map', 'unmap', 'destroy', 'visibility'
  ],

  checkbox: [
    'click', 'double_click', 'right_click',
    'toggle', 'button_press', 'button_release',
    'mouse_enter', 'mouse_leave',
    'key_press', 'key_release', 'return_key', 'tab_key',
    'focus_in', 'focus_out',
    'configure', 'map', 'unmap', 'destroy'
  ],

  radio: [
    'click', 'double_click', 'right_click',
    'select', 'button_press', 'button_release',
    'mouse_enter', 'mouse_leave',
    'key_press', 'key_release', 'return_key', 'tab_key',
    'focus_in', 'focus_out',
    'configure', 'map', 'unmap', 'destroy'
  ],

  combobox: [
    'select', 'combobox_selected',
    'click', 'double_click', 'right_click',
    'change', 'key_press', 'key_release',
    'return_key', 'tab_key', 'escape_key',
    'mouse_enter', 'mouse_leave',
    'focus_in', 'focus_out',
    'configure', 'map', 'unmap', 'destroy'
  ],

  spinbox: [
    'click', 'double_click', 'right_click',
    'change', 'increment', 'decrement',
    'key_press', 'key_release', 'return_key', 'tab_key',
    'mouse_enter', 'mouse_leave',
    'focus_in', 'focus_out',
    'button_press', 'button_release',
    'configure', 'map', 'unmap', 'destroy'
  ],

  slider: [
    'click', 'double_click', 'right_click',
    'change', 'value_change',
    'button_press', 'button_release',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    'drag', 'mouse_up', 'mouse_down',
    'key_press', 'key_release',
    'focus_in', 'focus_out',
    'configure', 'map', 'unmap', 'destroy'
  ],

  progressbar: [
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave',
    'complete',
    'configure', 'map', 'unmap', 'destroy', 'visibility'
  ],

  listbox: [
    'select', 'listbox_select',
    'click', 'double_click', 'triple_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    'key_press', 'key_release', 'return_key', 'tab_key',
    'focus_in', 'focus_out',
    'mouse_wheel',
    'configure', 'map', 'unmap', 'destroy', 'visibility'
  ],

  treeview: [
    'select', 'treeview_select',
    'expand', 'treeview_open',
    'collapse', 'treeview_close',
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    'key_press', 'key_release', 'return_key',
    'focus_in', 'focus_out',
    'mouse_wheel',
    'configure', 'map', 'unmap', 'destroy', 'visibility'
  ],

  table: [
    'select', 'treeview_select',
    'click', 'double_click', 'triple_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    'key_press', 'key_release', 'return_key',
    'focus_in', 'focus_out',
    'mouse_wheel',
    'table_sort',
    'configure', 'map', 'unmap', 'destroy', 'visibility'
  ],

  canvas: [
    'click', 'double_click', 'triple_click', 'right_click', 'middle_click',
    'button_press', 'button_release',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    'drag', 'canvas_drag',
    'key_press', 'key_release',
    'focus_in', 'focus_out',
    'mouse_wheel',
    'configure', 'map', 'unmap', 'destroy', 'visibility', 'expose'
  ],

  notebook: [
    'tab_change', 'notebook_tab_changed',
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave',
    'key_press', 'key_release',
    'configure', 'map', 'unmap', 'destroy', 'visibility'
  ],

  frame: [
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    'key_press', 'key_release',
    'configure', 'resize', 'map', 'unmap', 'destroy', 'visibility', 'expose'
  ],

  labelframe: [
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    'key_press', 'key_release',
    'configure', 'resize', 'map', 'unmap', 'destroy', 'visibility', 'expose'
  ],

  scrollframe: [
    'scroll', 'mouse_wheel',
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    'key_press', 'key_release',
    'configure', 'resize', 'map', 'unmap', 'destroy', 'visibility'
  ],

  panedwindow: [
    'sash_move', 'drag',
    'click', 'double_click', 'right_click',
    'button_press', 'button_release',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    'key_press', 'key_release',
    'configure', 'map', 'unmap', 'destroy', 'visibility'
  ],

  scrollbar: [
    'scroll',
    'click', 'double_click', 'right_click',
    'button_press', 'button_release',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    'drag',
    'configure', 'map', 'unmap', 'destroy', 'visibility'
  ],

  separator: [
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave',
    'configure', 'map', 'unmap', 'destroy', 'visibility'
  ],

  image: [
    'click', 'double_click', 'triple_click', 'right_click', 'middle_click',
    'button_press', 'button_release',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    'key_press', 'key_release',
    'configure', 'map', 'unmap', 'destroy', 'visibility', 'expose'
  ],

  datepicker: [
    'date_select', 'date_selected', 'date_change', 'date_changed',
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave',
    'key_press', 'key_release', 'return_key', 'tab_key',
    'focus_in', 'focus_out',
    'configure', 'map', 'unmap', 'destroy'
  ],

  timepicker: [
    'time_change', 'time_changed', 'time_selected',
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave',
    'key_press', 'key_release', 'return_key', 'tab_key',
    'focus_in', 'focus_out',
    'configure', 'map', 'unmap', 'destroy'
  ],

  colorpicker: [
    'color_change', 'color_changed', 'color_selected',
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave',
    'key_press', 'key_release', 'return_key',
    'focus_in', 'focus_out',
    'configure', 'map', 'unmap', 'destroy'
  ],

  hyperlink: [
    'click', 'link_click', 'hyperlink_click',
    'double_click', 'right_click',
    'mouse_enter', 'mouse_leave',
    'key_press', 'key_release', 'return_key',
    'focus_in', 'focus_out',
    'configure', 'map', 'unmap', 'destroy'
  ],

  filepicker: [
    'file_select', 'file_selected',
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave',
    'key_press', 'key_release', 'return_key',
    'focus_in', 'focus_out',
    'configure', 'map', 'unmap', 'destroy'
  ],

  timer: [
    'tick', 'timer_tick',
    'start', 'timer_start',
    'stop', 'timer_stop',
    'click', 'double_click',
    'configure', 'map', 'unmap', 'destroy'
  ],

  webview: [
    'load', 'page_loaded',
    'navigate', 'navigation_started',
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    'key_press', 'key_release',
    'focus_in', 'focus_out',
    'configure', 'resize', 'map', 'unmap', 'destroy'
  ],

  statusbar: [
    'update', 'statusbar_update',
    'click', 'status_click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave',
    'configure', 'map', 'unmap', 'destroy', 'visibility'
  ],

  menubar: [
    'item_click', 'menu_item_click',
    'menu_opened',
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave',
    'key_press', 'key_release',
    'configure', 'map', 'unmap', 'destroy'
  ],

  toolbar: [
    'button_click', 'toolbar_click',
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave',
    'key_press', 'key_release',
    'configure', 'map', 'unmap', 'destroy', 'visibility'
  ],

  activityindicator: [
    'start', 'activity_start',
    'stop', 'activity_stop',
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave',
    'configure', 'map', 'unmap', 'destroy', 'visibility'
  ],

  calendar: [
    'calendar_select', 'date_select',
    'click', 'double_click', 'right_click',
    'mouse_enter', 'mouse_leave', 'mouse_move',
    'key_press', 'key_release', 'return_key',
    'focus_in', 'focus_out',
    'mouse_wheel',
    'configure', 'map', 'unmap', 'destroy', 'visibility'
  ],

  chart: [
    'click', 'chart_click', 'double_click',
    'right_click',
    'hover', 'mouse_move',
    'mouse_enter', 'mouse_leave',
    'data_change',
    'key_press', 'key_release',
    'mouse_wheel',
    'configure', 'resize', 'map', 'unmap', 'destroy', 'visibility', 'expose'
  ],

  led: [
    'toggle', 'led_toggle',
    'click', 'double_click', 'right_click',
    'state_change',
    'mouse_enter', 'mouse_leave',
    'key_press', 'key_release',
    'configure', 'map', 'unmap', 'destroy', 'visibility'
  ],

  switch: [
    'toggle', 'switch_toggle',
    'click', 'double_click', 'right_click',
    'button_press', 'button_release',
    'mouse_enter', 'mouse_leave',
    'key_press', 'key_release', 'return_key',
    'focus_in', 'focus_out',
    'configure', 'map', 'unmap', 'destroy'
  ],

  toggle: [
    'toggle',
    'click', 'double_click', 'right_click',
    'button_press', 'button_release',
    'mouse_enter', 'mouse_leave',
    'key_press', 'key_release', 'return_key',
    'focus_in', 'focus_out',
    'configure', 'map', 'unmap', 'destroy'
  ],

  messagebox: [
    'ok_clicked', 'cancel_clicked', 'yes_clicked', 'no_clicked',
    'retry_clicked', 'abort_clicked', 'ignore_clicked',
    'closed'
  ],
};

export function getWidgetEventsForType(widgetType: string): string[] {
  return TKINTER_WIDGET_EVENTS[widgetType] || ['click'];
}

/**
 * Get Tkinter-specific event binding for a generic event name
 */
export function getTkinterEventBinding(eventName: string): TkinterEventBinding | null {
	// Direct lookup first (for already-extracted generic names like "on_mouse_enter")
	if (tkinterEventMap[eventName]) return tkinterEventMap[eventName];
	// Fallback: strip widget name prefix (e.g., "on_button1_click" -> "on_click")
	const genericEvent = eventName.replace(/_[a-z0-9]+_/i, "_");
	return tkinterEventMap[genericEvent] || null;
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
 * Look up event binding in the Tkinter event map with normalization fallback.
 * Tries: exact match → "ed" suffix removal → common aliases
 */
function findTkinterBinding(genericName: string): TkinterEventBinding | null {
	if (tkinterEventMap[genericName]) return tkinterEventMap[genericName];

	// Try removing "ed" suffix (e.g., on_clicked → on_click)
	if (genericName.endsWith('ed')) {
		const withoutEd = genericName.slice(0, -2);
		if (tkinterEventMap[withoutEd]) return tkinterEventMap[withoutEd];
		const withoutD = genericName.slice(0, -1);
		if (tkinterEventMap[withoutD]) return tkinterEventMap[withoutD];
	}

	return null;
}

/**
 * Generate Tkinter event handler code snippet
 */
export function generateTkinterEventHandler(
	eventName: string,
	widgetName: string,
	widgetType: string
): string {
	// Extract generic event name using widgetName for accurate matching
	const genericEventName = extractGenericEventName(eventName, widgetName);

	// Use normalized lookup that handles naming mismatches
	const binding = findTkinterBinding(genericEventName);

	if (!binding) {
		return `def ${eventName}(self, event=None):\n    """Handle ${eventName}"""\n    print("${eventName} triggered")`;
	}

	// Use example if available - replace the placeholder handler name with actual event name
	if (binding.example) {
		const codeWithCorrectName = binding.example.replace(/def\s+handler\s*\(/, `def ${eventName}(`);
		return codeWithCorrectName;
	}

	return `def ${eventName}${binding.signature}:\n    """Handle ${widgetName} ${eventName}"""\n    print("${eventName} triggered")`;
}

/**
 * Generate Tkinter event binding code (for use in __init__)
 */
export function generateTkinterEventBinding(
	widgetVarName: string,
	eventName: string,
	handlerName: string
): string {
	const binding = getTkinterEventBinding(eventName);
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
