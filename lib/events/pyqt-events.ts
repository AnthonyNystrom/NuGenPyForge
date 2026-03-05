/**
 * PyQt5 Framework Event Mappings
 * Maps generic event names to PyQt5 signal→slot connection syntax
 */

export interface PyQtEventBinding {
	signal: string; // PyQt5 signal name (e.g., "clicked", "textChanged")
	signature: string; // Python method signature
	example?: string; // Example implementation
	connectionPattern?: string; // How to connect (e.g., "self.widget.clicked.connect(self.handler)")
}

export const pyqtEventMap: Record<string, PyQtEventBinding> = {
	// --- Button / click events ---
	on_click: {
		signal: "clicked",
		signature: "(self)",
		connectionPattern: "self.{widget}.clicked.connect(self.{handler})",
		example: 'def handler(self):\n    print("Button clicked")',
	},
	on_double_click: {
		signal: "doubleClicked",
		signature: "(self)",
		connectionPattern: "self.{widget}.doubleClicked.connect(self.{handler})",
		example: 'def handler(self):\n    print("Double clicked")',
	},
	on_right_click: {
		signal: "customContextMenuRequested",
		signature: "(self, pos)",
		connectionPattern: "self.{widget}.setContextMenuPolicy(Qt.CustomContextMenu)\nself.{widget}.customContextMenuRequested.connect(self.{handler})",
		example: 'def handler(self, pos):\n    print(f"Right clicked at {pos}")',
	},
	on_pressed: {
		signal: "pressed",
		signature: "(self)",
		connectionPattern: "self.{widget}.pressed.connect(self.{handler})",
		example: 'def handler(self):\n    print("Button pressed")',
	},
	on_released: {
		signal: "released",
		signature: "(self)",
		connectionPattern: "self.{widget}.released.connect(self.{handler})",
		example: 'def handler(self):\n    print("Button released")',
	},

	// --- Text change events ---
	on_change: {
		signal: "textChanged",
		signature: "(self, text)",
		connectionPattern: "self.{widget}.textChanged.connect(self.{handler})",
		example: 'def handler(self, text):\n    print(f"Text changed: {text}")',
	},
	on_key_press: {
		signal: "keyPressEvent",
		signature: "(self, event)",
		connectionPattern: "# Override keyPressEvent in class",
		example: 'def handler(self, event):\n    from PyQt5.QtCore import Qt\n    key = event.key()\n    print(f"Key pressed: {key}")',
	},
	on_key_release: {
		signal: "keyReleaseEvent",
		signature: "(self, event)",
		connectionPattern: "# Override keyReleaseEvent in class",
		example: 'def handler(self, event):\n    key = event.key()\n    print(f"Key released: {key}")',
	},

	// --- Control key combinations ---
	on_control_a: {
		signal: "keyPressEvent",
		signature: "(self, event)",
		connectionPattern: "# Override keyPressEvent and check for Ctrl+A",
		example: 'def handler(self, event):\n    from PyQt5.QtCore import Qt\n    if event.key() == Qt.Key_A and event.modifiers() == Qt.ControlModifier:\n        # Select all\n        print("Ctrl+A pressed")\n        event.accept()',
	},
	on_control_c: {
		signal: "keyPressEvent",
		signature: "(self, event)",
		connectionPattern: "# Override keyPressEvent and check for Ctrl+C",
		example: 'def handler(self, event):\n    from PyQt5.QtCore import Qt\n    if event.key() == Qt.Key_C and event.modifiers() == Qt.ControlModifier:\n        # Copy\n        print("Ctrl+C pressed")\n        event.accept()',
	},
	on_control_v: {
		signal: "keyPressEvent",
		signature: "(self, event)",
		connectionPattern: "# Override keyPressEvent and check for Ctrl+V",
		example: 'def handler(self, event):\n    from PyQt5.QtCore import Qt\n    if event.key() == Qt.Key_V and event.modifiers() == Qt.ControlModifier:\n        # Paste\n        print("Ctrl+V pressed")\n        event.accept()',
	},
	on_control_x: {
		signal: "keyPressEvent",
		signature: "(self, event)",
		connectionPattern: "# Override keyPressEvent and check for Ctrl+X",
		example: 'def handler(self, event):\n    from PyQt5.QtCore import Qt\n    if event.key() == Qt.Key_X and event.modifiers() == Qt.ControlModifier:\n        # Cut\n        print("Ctrl+X pressed")\n        event.accept()',
	},
	on_control_z: {
		signal: "keyPressEvent",
		signature: "(self, event)",
		connectionPattern: "# Override keyPressEvent and check for Ctrl+Z",
		example: 'def handler(self, event):\n    from PyQt5.QtCore import Qt\n    if event.key() == Qt.Key_Z and event.modifiers() == Qt.ControlModifier:\n        # Undo\n        print("Ctrl+Z pressed")\n        event.accept()',
	},

	// --- Special keyboard keys ---
	on_tab_key: {
		signal: "keyPressEvent",
		signature: "(self, event)",
		connectionPattern: "# Override keyPressEvent and check for Tab",
		example: 'def handler(self, event):\n    from PyQt5.QtCore import Qt\n    if event.key() == Qt.Key_Tab:\n        print("Tab key pressed")\n        event.accept()',
	},
	on_escape_key: {
		signal: "keyPressEvent",
		signature: "(self, event)",
		connectionPattern: "# Override keyPressEvent and check for Escape",
		example: 'def handler(self, event):\n    from PyQt5.QtCore import Qt\n    if event.key() == Qt.Key_Escape:\n        print("Escape key pressed")\n        event.accept()',
	},
	on_backspace_key: {
		signal: "keyPressEvent",
		signature: "(self, event)",
		connectionPattern: "# Override keyPressEvent and check for Backspace",
		example: 'def handler(self, event):\n    from PyQt5.QtCore import Qt\n    if event.key() == Qt.Key_Backspace:\n        print("Backspace key pressed")\n        event.accept()',
	},
	on_delete_key: {
		signal: "keyPressEvent",
		signature: "(self, event)",
		connectionPattern: "# Override keyPressEvent and check for Delete",
		example: 'def handler(self, event):\n    from PyQt5.QtCore import Qt\n    if event.key() == Qt.Key_Delete:\n        print("Delete key pressed")\n        event.accept()',
	},
	on_return_key: {
		signal: "keyPressEvent",
		signature: "(self, event)",
		connectionPattern: "# Override keyPressEvent and check for Return/Enter",
		example: 'def handler(self, event):\n    from PyQt5.QtCore import Qt\n    if event.key() in (Qt.Key_Return, Qt.Key_Enter):\n        print("Return/Enter key pressed")\n        event.accept()',
	},
	on_return: {
		signal: "returnPressed",
		signature: "(self)",
		connectionPattern: "self.{widget}.returnPressed.connect(self.{handler})",
		example: 'def handler(self):\n    print("Return/Enter pressed")',
	},
	on_editing_finished: {
		signal: "editingFinished",
		signature: "(self)",
		connectionPattern: "self.{widget}.editingFinished.connect(self.{handler})",
		example: 'def handler(self):\n    text = self.{widget}.text()\n    print(f"Editing finished: {text}")',
	},

	// --- Focus events ---
	on_focus: {
		signal: "focusInEvent",
		signature: "(self, event)",
		connectionPattern: "# Override focusInEvent in class",
		example: 'def handler(self, event):\n    super().focusInEvent(event)\n    print("Widget gained focus")',
	},
	on_blur: {
		signal: "focusOutEvent",
		signature: "(self, event)",
		connectionPattern: "# Override focusOutEvent in class",
		example: 'def handler(self, event):\n    super().focusOutEvent(event)\n    print("Widget lost focus")',
	},
	on_focus_in: {
		signal: "focusInEvent",
		signature: "(self, event)",
		connectionPattern: "# Override focusInEvent in class",
		example: 'def handler(self, event):\n    super().focusInEvent(event)\n    print("Gained focus")',
	},
	on_focus_out: {
		signal: "focusOutEvent",
		signature: "(self, event)",
		connectionPattern: "# Override focusOutEvent in class",
		example: 'def handler(self, event):\n    super().focusOutEvent(event)\n    print("Lost focus")',
	},

	// --- Mouse events ---
	on_mouse_enter: {
		signal: "enterEvent",
		signature: "(self, event)",
		connectionPattern: "# Override enterEvent in class",
		example: 'def handler(self, event):\n    print("Mouse entered widget")',
	},
	on_mouse_leave: {
		signal: "leaveEvent",
		signature: "(self, event)",
		connectionPattern: "# Override leaveEvent in class",
		example: 'def handler(self, event):\n    print("Mouse left widget")',
	},
	on_mouse_move: {
		signal: "mouseMoveEvent",
		signature: "(self, event)",
		connectionPattern: "# Override mouseMoveEvent in class",
		example: 'def handler(self, event):\n    x, y = event.x(), event.y()\n    print(f"Mouse at ({x}, {y})")',
	},
	on_mouse_down: {
		signal: "mousePressEvent",
		signature: "(self, event)",
		connectionPattern: "# Override mousePressEvent in class",
		example: 'def handler(self, event):\n    from PyQt5.QtCore import Qt\n    if event.button() == Qt.LeftButton:\n        print(f"Left click at ({event.x()}, {event.y()})")',
	},
	on_mouse_up: {
		signal: "mouseReleaseEvent",
		signature: "(self, event)",
		connectionPattern: "# Override mouseReleaseEvent in class",
		example: 'def handler(self, event):\n    print(f"Mouse released at ({event.x()}, {event.y()})")',
	},
	on_triple_click: {
		signal: "mouseDoubleClickEvent",
		signature: "(self, event)",
		connectionPattern: "# Track click count in mousePressEvent",
		example: 'def handler(self, event):\n    # PyQt doesn\'t have native triple-click; track timing manually\n    print("Triple-clicked")',
	},
	on_middle_click: {
		signal: "mousePressEvent",
		signature: "(self, event)",
		connectionPattern: "# Override mousePressEvent and check for MiddleButton",
		example: 'def handler(self, event):\n    from PyQt5.QtCore import Qt\n    if event.button() == Qt.MiddleButton:\n        print(f"Middle click at ({event.x()}, {event.y()})")',
	},
	on_button_press: {
		signal: "mousePressEvent",
		signature: "(self, event)",
		connectionPattern: "# Override mousePressEvent in class",
		example: 'def handler(self, event):\n    button = event.button()\n    print(f"Mouse button {button} pressed at ({event.x()}, {event.y()})")',
	},
	on_button_release: {
		signal: "mouseReleaseEvent",
		signature: "(self, event)",
		connectionPattern: "# Override mouseReleaseEvent in class",
		example: 'def handler(self, event):\n    button = event.button()\n    print(f"Mouse button {button} released at ({event.x()}, {event.y()})")',
	},

	// --- Toggle / checkbox events ---
	on_toggle: {
		signal: "stateChanged",
		signature: "(self, state)",
		connectionPattern: "self.{widget}.stateChanged.connect(self.{handler})",
		example: 'def handler(self, state):\n    from PyQt5.QtCore import Qt\n    is_checked = (state == Qt.Checked)\n    print(f"Checked: {is_checked}")',
	},

	// --- Selection events ---
	on_select: {
		signal: "currentIndexChanged",
		signature: "(self, index)",
		connectionPattern: "self.{widget}.currentIndexChanged.connect(self.{handler})",
		example: 'def handler(self, index):\n    text = self.{widget}.currentText()\n    print(f"Selected [{index}]: {text}")',
	},
	on_combobox_select: {
		signal: "currentTextChanged",
		signature: "(self, text)",
		connectionPattern: "self.{widget}.currentTextChanged.connect(self.{handler})",
		example: 'def handler(self, text):\n    print(f"ComboBox selected: {text}")',
	},
	on_combobox_selected: {
		signal: "activated",
		signature: "(self, index)",
		connectionPattern: "self.{widget}.activated.connect(self.{handler})",
		example: 'def handler(self, index):\n    text = self.{widget}.currentText()\n    print(f"ComboBox item selected: {text}")',
	},
	on_listbox_select: {
		signal: "itemSelectionChanged",
		signature: "(self)",
		connectionPattern: "self.{widget}.itemSelectionChanged.connect(self.{handler})",
		example: 'def handler(self):\n    items = self.{widget}.selectedItems()\n    print(f"Selected: {[i.text() for i in items]}")',
	},

	// --- Slider / spinbox events ---
	on_slide: {
		signal: "valueChanged",
		signature: "(self, value)",
		connectionPattern: "self.{widget}.valueChanged.connect(self.{handler})",
		example: 'def handler(self, value):\n    print(f"Slider value: {value}")',
	},
	on_increment: {
		signal: "valueChanged",
		signature: "(self, value)",
		connectionPattern: "self.{widget}.valueChanged.connect(self.{handler})",
		example: 'def handler(self, value):\n    print(f"SpinBox value: {value}")',
	},

	// --- Notebook / tab events ---
	on_tab_change: {
		signal: "currentChanged",
		signature: "(self, index)",
		connectionPattern: "self.{widget}.currentChanged.connect(self.{handler})",
		example: 'def handler(self, index):\n    print(f"Tab changed to index: {index}")',
	},

	// --- Treeview events ---
	on_tree_select: {
		signal: "itemSelectionChanged",
		signature: "(self)",
		connectionPattern: "self.{widget}.itemSelectionChanged.connect(self.{handler})",
		example: 'def handler(self):\n    items = self.{widget}.selectedItems()\n    if items:\n        print(f"Selected: {items[0].text(0)}")',
	},
	on_treeview_select: {
		signal: "itemSelectionChanged",
		signature: "(self)",
		connectionPattern: "self.{widget}.itemSelectionChanged.connect(self.{handler})",
		example: 'def handler(self):\n    items = self.{widget}.selectedItems()\n    if items:\n        item = items[0]\n        print(f"TreeView selected: {item.text(0)}")',
	},
	on_expand: {
		signal: "itemExpanded",
		signature: "(self, item)",
		connectionPattern: "self.{widget}.itemExpanded.connect(self.{handler})",
		example: 'def handler(self, item):\n    print(f"Expanded: {item.text(0)}")',
	},
	on_treeview_open: {
		signal: "itemExpanded",
		signature: "(self, item)",
		connectionPattern: "self.{widget}.itemExpanded.connect(self.{handler})",
		example: 'def handler(self, item):\n    print(f"TreeView item opened: {item.text(0)}")',
	},
	on_collapse: {
		signal: "itemCollapsed",
		signature: "(self, item)",
		connectionPattern: "self.{widget}.itemCollapsed.connect(self.{handler})",
		example: 'def handler(self, item):\n    print(f"Collapsed: {item.text(0)}")',
	},
	on_treeview_close: {
		signal: "itemCollapsed",
		signature: "(self, item)",
		connectionPattern: "self.{widget}.itemCollapsed.connect(self.{handler})",
		example: 'def handler(self, item):\n    print(f"TreeView item closed: {item.text(0)}")',
	},

	// --- Canvas events ---
	on_draw: {
		signal: "paintEvent",
		signature: "(self, event)",
		connectionPattern: "# Override paintEvent in class",
		example: 'def handler(self, event):\n    from PyQt5.QtGui import QPainter\n    painter = QPainter(self)\n    # Draw here\n    painter.end()',
	},
	on_paint: {
		signal: "paintEvent",
		signature: "(self, event)",
		connectionPattern: "# Override paintEvent in class",
		example: 'def handler(self, event):\n    from PyQt5.QtGui import QPainter\n    painter = QPainter(self)\n    # Draw here\n    painter.end()',
	},

	// --- Resize events ---
	on_resize: {
		signal: "resizeEvent",
		signature: "(self, event)",
		connectionPattern: "# Override resizeEvent in class",
		example: 'def handler(self, event):\n    new_size = event.size()\n    print(f"Resized to {new_size.width()}x{new_size.height()}")',
	},

	// --- Lifecycle events ---
	on_configure: {
		signal: "resizeEvent",
		signature: "(self, event)",
		connectionPattern: "# Override resizeEvent or use geometryChanged signal",
		example: 'def handler(self, event):\n    new_size = event.size()\n    print(f"Widget configured: {new_size.width()}x{new_size.height()}")',
	},
	on_map: {
		signal: "showEvent",
		signature: "(self, event)",
		connectionPattern: "# Override showEvent in class",
		example: 'def handler(self, event):\n    super().showEvent(event)\n    print("Widget mapped (shown)")',
	},
	on_unmap: {
		signal: "hideEvent",
		signature: "(self, event)",
		connectionPattern: "# Override hideEvent in class",
		example: 'def handler(self, event):\n    super().hideEvent(event)\n    print("Widget unmapped (hidden)")',
	},
	on_destroy: {
		signal: "destroyed",
		signature: "(self)",
		connectionPattern: "self.{widget}.destroyed.connect(self.{handler})",
		example: 'def handler(self):\n    print("Widget being destroyed - cleanup here")',
	},
	on_visibility: {
		signal: "visibilityChanged",
		signature: "(self, visible)",
		connectionPattern: "# Use windowStateChanged or custom visibility tracking",
		example: 'def handler(self, visible):\n    print(f"Visibility changed: {\'visible\' if visible else \'hidden\'}")',
	},
	on_expose: {
		signal: "paintEvent",
		signature: "(self, event)",
		connectionPattern: "# Override paintEvent in class",
		example: 'def handler(self, event):\n    super().paintEvent(event)\n    print("Widget exposed (repaint requested)")',
	},
	on_activate: {
		signal: "windowActivated",
		signature: "(self)",
		connectionPattern: "# Use QApplication.focusChanged or window activation events",
		example: 'def handler(self):\n    print("Widget/window activated (gained focus)")',
	},
	on_deactivate: {
		signal: "windowDeactivated",
		signature: "(self)",
		connectionPattern: "# Use QApplication.focusChanged or window deactivation events",
		example: 'def handler(self):\n    print("Widget/window deactivated (lost focus)")',
	},

	// --- Scroll events ---
	on_scroll: {
		signal: "wheelEvent",
		signature: "(self, event)",
		connectionPattern: "# Override wheelEvent in class",
		example: 'def handler(self, event):\n    delta = event.angleDelta().y()\n    print(f"Scroll delta: {delta}")',
	},

	// --- Date/Time events ---
	on_date_select: {
		signal: "dateChanged",
		signature: "(self, date)",
		connectionPattern: "self.{widget}.dateChanged.connect(self.{handler})",
		example: 'def handler(self, date):\n    print(f"Date selected: {date.toString()}")',
	},
	on_date_changed: {
		signal: "dateChanged",
		signature: "(self, date)",
		connectionPattern: "self.{widget}.dateChanged.connect(self.{handler})",
		example: 'def handler(self, date):\n    print(f"Date changed: {date.toString()}")',
	},
	on_time_changed: {
		signal: "timeChanged",
		signature: "(self, time)",
		connectionPattern: "self.{widget}.timeChanged.connect(self.{handler})",
		example: 'def handler(self, time):\n    print(f"Time changed: {time.toString()}")',
	},
	on_time_selected: {
		signal: "timeChanged",
		signature: "(self, time)",
		connectionPattern: "self.{widget}.timeChanged.connect(self.{handler})",
		example: 'def handler(self, time):\n    print(f"Time selected: {time.toString()}")',
	},

	// --- Color picker events ---
	on_color_changed: {
		signal: "currentColorChanged",
		signature: "(self, color)",
		connectionPattern: "self.{widget}.currentColorChanged.connect(self.{handler})",
		example: 'def handler(self, color):\n    print(f"Color changed: {color.name()}")',
	},
	on_color_selected: {
		signal: "colorSelected",
		signature: "(self, color)",
		connectionPattern: "self.{widget}.colorSelected.connect(self.{handler})",
		example: 'def handler(self, color):\n    print(f"Color selected: {color.name()}")',
	},

	// --- File picker events ---
	on_file_selected: {
		signal: "fileSelected",
		signature: "(self, path)",
		connectionPattern: "self.{widget}.fileSelected.connect(self.{handler})",
		example: 'def handler(self, path):\n    print(f"File selected: {path}")',
	},
	on_file_select: {
		signal: "fileSelected",
		signature: "(self, path)",
		connectionPattern: "self.{widget}.fileSelected.connect(self.{handler})",
		example: 'def handler(self, path):\n    print(f"File: {path}")',
	},

	// --- Hyperlink events ---
	on_link_click: {
		signal: "linkActivated",
		signature: "(self, link)",
		connectionPattern: "self.{widget}.linkActivated.connect(self.{handler})",
		example: 'def handler(self, link):\n    import webbrowser\n    webbrowser.open(link)',
	},
	on_hover: {
		signal: "linkHovered",
		signature: "(self, link)",
		connectionPattern: "self.{widget}.linkHovered.connect(self.{handler})",
		example: 'def handler(self, link):\n    print(f"Hovering over: {link}")',
	},

	// --- Timer events ---
	on_tick: {
		signal: "timeout",
		signature: "(self)",
		connectionPattern: "self.{widget}.timeout.connect(self.{handler})",
		example: 'def handler(self):\n    print("Timer tick")',
	},
	on_timer_start: {
		signal: "N/A - call start()",
		signature: "(self)",
		connectionPattern: "# Call: self.timer.start(1000)  # milliseconds",
		example: 'def start_timer(self):\n    self.timer.start(1000)  # milliseconds',
	},
	on_timer_stop: {
		signal: "N/A - call stop()",
		signature: "(self)",
		connectionPattern: "# Call: self.timer.stop()",
		example: 'def stop_timer(self):\n    self.timer.stop()',
	},

	// --- LED / status events ---
	on_state_change: {
		signal: "stateChanged",
		signature: "(self, state)",
		connectionPattern: "self.{widget}.stateChanged.connect(self.{handler})",
		example: 'def handler(self, state):\n    print(f"State changed: {state}")',
	},

	// --- Chart events ---
	on_data_change: {
		signal: "N/A - custom signal",
		signature: "(self, data)",
		connectionPattern: "# Connect custom data_changed signal",
		example: 'def handler(self, data):\n    print(f"Chart data updated")',
	},

	// --- Menu events ---
	on_menu_opened: {
		signal: "aboutToShow",
		signature: "(self)",
		connectionPattern: "self.{widget}.aboutToShow.connect(self.{handler})",
		example: 'def handler(self):\n    print("Menu is about to show")',
	},
	on_item_selected: {
		signal: "triggered",
		signature: "(self, action)",
		connectionPattern: "self.{widget}.triggered.connect(self.{handler})",
		example: 'def handler(self, action):\n    print(f"Menu item selected: {action.text()}")',
	},

	// --- Messagebox events ---
	on_ok_clicked: {
		signal: "accepted",
		signature: "(self)",
		connectionPattern: "self.{widget}.accepted.connect(self.{handler})",
		example: 'def handler(self):\n    print("OK clicked")',
	},
	on_cancel_clicked: {
		signal: "rejected",
		signature: "(self)",
		connectionPattern: "self.{widget}.rejected.connect(self.{handler})",
		example: 'def handler(self):\n    print("Cancel clicked")',
	},
	on_closed: {
		signal: "finished",
		signature: "(self, result)",
		connectionPattern: "self.{widget}.finished.connect(self.{handler})",
		example: 'def handler(self, result):\n    print(f"Dialog closed with result: {result}")',
	},

	// --- Toolbar events ---
	on_button_clicked: {
		signal: "triggered",
		signature: "(self, action)",
		connectionPattern: "self.{widget}.triggered.connect(self.{handler})",
		example: 'def handler(self, action):\n    print(f"Toolbar action: {action.text()}")',
	},

	// --- Statusbar events ---
	on_status_click: {
		signal: "mousePressEvent",
		signature: "(self, event)",
		connectionPattern: "# Override mousePressEvent in status bar",
		example: 'def handler(self, event):\n    print("Status bar clicked")',
	},

	// --- Panedwindow events ---
	on_sash_moved: {
		signal: "splitterMoved",
		signature: "(self, pos, index)",
		connectionPattern: "self.{widget}.splitterMoved.connect(self.{handler})",
		example: 'def handler(self, pos, index):\n    print(f"Splitter at index {index} moved to {pos}")',
	},

	// --- Webview events ---
	on_page_loaded: {
		signal: "loadFinished",
		signature: "(self, ok)",
		connectionPattern: "self.{widget}.loadFinished.connect(self.{handler})",
		example: 'def handler(self, ok):\n    print(f"Page loaded (success={ok})")',
	},
	on_navigation_started: {
		signal: "loadStarted",
		signature: "(self)",
		connectionPattern: "self.{widget}.loadStarted.connect(self.{handler})",
		example: 'def handler(self):\n    print("Navigation started")',
	},

	// --- Activity indicator events ---
	on_start: {
		signal: "N/A - call start()",
		signature: "(self)",
		connectionPattern: "# Call: self.{widget}.start() or animate",
		example: 'def start_activity(self):\n    print("Activity started")',
	},
	on_stop: {
		signal: "N/A - call stop()",
		signature: "(self)",
		connectionPattern: "# Call: self.{widget}.stop()",
		example: 'def stop_activity(self):\n    print("Activity stopped")',
	},

	// --- QLabel events ---
	on_label_click: {
		signal: "mousePressEvent",
		signature: "(self, event)",
		connectionPattern: "# Subclass QLabel and override mousePressEvent",
		example: 'def handler(self, event):\n    from PyQt5.QtCore import Qt\n    if event.button() == Qt.LeftButton:\n        print("Label clicked")',
	},

	// --- Image (QLabel with pixmap) events ---
	on_image_click: {
		signal: "mousePressEvent",
		signature: "(self, event)",
		connectionPattern: "# Subclass QLabel and override mousePressEvent",
		example: 'def handler(self, event):\n    print(f"Image clicked at ({event.x()}, {event.y()})")',
	},

	// --- QTextEdit / QPlainTextEdit change ---
	on_text_change: {
		signal: "textChanged",
		signature: "(self)",
		connectionPattern: "self.{widget}.textChanged.connect(self.{handler})",
		example: 'def handler(self):\n    content = self.{widget}.toPlainText()\n    print(f"Text changed ({len(content)} chars)")',
	},
	on_text_modified: {
		signal: "textChanged",
		signature: "(self)",
		connectionPattern: "self.{widget}.textChanged.connect(self.{handler})",
		example: 'def handler(self):\n    content = self.{widget}.toPlainText()\n    print(f"Text modified ({len(content)} chars)")',
	},

	// --- QCheckBox events ---
	on_checkbox_toggle: {
		signal: "stateChanged",
		signature: "(self, state)",
		connectionPattern: "self.{widget}.stateChanged.connect(self.{handler})",
		example: 'def handler(self, state):\n    from PyQt5.QtCore import Qt\n    is_checked = (state == Qt.Checked)\n    print(f"Checkbox: {is_checked}")',
	},

	// --- QRadioButton events ---
	on_radio_select: {
		signal: "toggled",
		signature: "(self, checked)",
		connectionPattern: "self.{widget}.toggled.connect(self.{handler})",
		example: 'def handler(self, checked):\n    if checked:\n        print(f"Radio button selected: {self.{widget}.text()}")',
	},

	// --- QComboBox text change ---
	on_combobox_change: {
		signal: "editTextChanged",
		signature: "(self, text)",
		connectionPattern: "self.{widget}.editTextChanged.connect(self.{handler})",
		example: 'def handler(self, text):\n    print(f"ComboBox text changed: {text}")',
	},

	// --- QSlider / QDial value ---
	on_value_change: {
		signal: "valueChanged",
		signature: "(self, value)",
		connectionPattern: "self.{widget}.valueChanged.connect(self.{handler})",
		example: 'def handler(self, value):\n    print(f"Value changed: {value}")',
	},

	// --- QSpinBox / QDoubleSpinBox ---
	on_spinbox_change: {
		signal: "valueChanged",
		signature: "(self, value)",
		connectionPattern: "self.{widget}.valueChanged.connect(self.{handler})",
		example: 'def handler(self, value):\n    print(f"SpinBox changed: {value}")',
	},

	// --- QProgressBar complete ---
	on_progress_complete: {
		signal: "N/A - check value manually",
		signature: "(self)",
		connectionPattern: "# Check value in valueChanged handler",
		example: 'def handler(self, value):\n    if value >= self.{widget}.maximum():\n        print("Progress complete!")',
	},

	// --- QTabWidget tab change ---
	on_notebook_tab_change: {
		signal: "currentChanged",
		signature: "(self, index)",
		connectionPattern: "self.{widget}.currentChanged.connect(self.{handler})",
		example: 'def handler(self, index):\n    tab_text = self.{widget}.tabText(index)\n    print(f"Tab changed to [{index}]: {tab_text}")',
	},

	// --- QWidget canvas drag ---
	on_canvas_drag: {
		signal: "mouseMoveEvent",
		signature: "(self, event)",
		connectionPattern: "# Override mouseMoveEvent in QWidget subclass",
		example: 'def handler(self, event):\n    from PyQt5.QtCore import Qt\n    if event.buttons() & Qt.LeftButton:\n        print(f"Dragging at ({event.x()}, {event.y()})")',
	},

	// --- QDateEdit / QCalendarWidget ---
	on_date_change: {
		signal: "dateChanged",
		signature: "(self, date)",
		connectionPattern: "self.{widget}.dateChanged.connect(self.{handler})",
		example: 'def handler(self, date):\n    print(f"Date changed: {date.toString(\'yyyy-MM-dd\')}")',
	},

	// --- QTimeEdit ---
	on_time_change: {
		signal: "timeChanged",
		signature: "(self, time)",
		connectionPattern: "self.{widget}.timeChanged.connect(self.{handler})",
		example: 'def handler(self, time):\n    print(f"Time changed: {time.toString(\'HH:mm:ss\')}")',
	},

	// --- QColorDialog ---
	on_color_change: {
		signal: "currentColorChanged",
		signature: "(self, color)",
		connectionPattern: "self.{widget}.currentColorChanged.connect(self.{handler})",
		example: 'def handler(self, color):\n    print(f"Color changed: {color.name()}")',
	},

	// --- QLabel hyperlink ---
	on_hyperlink_click: {
		signal: "linkActivated",
		signature: "(self, link)",
		connectionPattern: "self.{widget}.linkActivated.connect(self.{handler})",
		example: 'def handler(self, link):\n    import webbrowser\n    webbrowser.open(link)',
	},

	// --- QFileDialog widget ---
	on_filepicker_select: {
		signal: "fileSelected",
		signature: "(self, path)",
		connectionPattern: "self.{widget}.fileSelected.connect(self.{handler})",
		example: 'def handler(self, path):\n    print(f"File selected: {path}")',
	},

	// --- QTimer tick ---
	on_timer_tick: {
		signal: "timeout",
		signature: "(self)",
		connectionPattern: "self.{widget}.timeout.connect(self.{handler})",
		example: 'def handler(self):\n    print("Timer tick")',
	},

	// --- QWebEngineView navigate ---
	on_navigate: {
		signal: "loadStarted",
		signature: "(self)",
		connectionPattern: "self.{widget}.loadStarted.connect(self.{handler})",
		example: 'def handler(self):\n    print("Navigation started")',
	},
	on_load: {
		signal: "loadFinished",
		signature: "(self, ok)",
		connectionPattern: "self.{widget}.loadFinished.connect(self.{handler})",
		example: 'def handler(self, ok):\n    print(f"Page loaded (success={ok})")',
	},

	// --- QTableWidget / QTableView ---
	on_table_select: {
		signal: "itemSelectionChanged",
		signature: "(self)",
		connectionPattern: "self.{widget}.itemSelectionChanged.connect(self.{handler})",
		example: 'def handler(self):\n    items = self.{widget}.selectedItems()\n    print(f"Selected cells: {[i.text() for i in items]}")',
	},
	on_table_sort: {
		signal: "sectionClicked",
		signature: "(self, index)",
		connectionPattern: "self.{widget}.horizontalHeader().sectionClicked.connect(self.{handler})",
		example: 'def handler(self, index):\n    print(f"Sort by column: {index}")',
	},

	// --- Chart click (matplotlib canvas) ---
	on_chart_click: {
		signal: "button_press_event",
		signature: "(self, event)",
		connectionPattern: "self.{widget}.canvas.mpl_connect('button_press_event', self.{handler})",
		example: 'def handler(self, event):\n    if event.xdata and event.ydata:\n        print(f"Chart clicked at data coords ({event.xdata:.2f}, {event.ydata:.2f})")',
	},

	// --- LED toggle (custom widget) ---
	on_led_toggle: {
		signal: "toggled",
		signature: "(self, checked)",
		connectionPattern: "self.{widget}.toggled.connect(self.{handler})",
		example: 'def handler(self, checked):\n    print(f"LED: {\'ON\' if checked else \'OFF\'}")',
	},

	// --- QCalendarWidget ---
	on_calendar_select: {
		signal: "selectionChanged",
		signature: "(self)",
		connectionPattern: "self.{widget}.selectionChanged.connect(self.{handler})",
		example: 'def handler(self):\n    date = self.{widget}.selectedDate()\n    print(f"Calendar date: {date.toString(\'yyyy-MM-dd\')}")',
	},

	// --- QStatusBar ---
	on_statusbar_update: {
		signal: "messageChanged",
		signature: "(self, message)",
		connectionPattern: "self.{widget}.messageChanged.connect(self.{handler})",
		example: 'def handler(self, message):\n    print(f"Status bar: {message}")',
	},

	// --- QMenuBar / QMenu ---
	on_menu_item_click: {
		signal: "triggered",
		signature: "(self, action)",
		connectionPattern: "self.{widget}.triggered.connect(self.{handler})",
		example: 'def handler(self, action):\n    print(f"Menu item clicked: {action.text()}")',
	},

	// --- QToolBar ---
	on_toolbar_click: {
		signal: "triggered",
		signature: "(self, action)",
		connectionPattern: "self.{widget}.actionTriggered.connect(self.{handler})",
		example: 'def handler(self, action):\n    print(f"Toolbar action: {action.text()}")',
	},

	// --- Toggle (QCheckBox used as toggle) ---
	on_switch_toggle: {
		signal: "stateChanged",
		signature: "(self, state)",
		connectionPattern: "self.{widget}.stateChanged.connect(self.{handler})",
		example: 'def handler(self, state):\n    from PyQt5.QtCore import Qt\n    is_on = (state == Qt.Checked)\n    print(f"Toggle: {\'ON\' if is_on else \'OFF\'}")',
	},

	// --- QScrollBar ---
	on_scrollbar_scroll: {
		signal: "valueChanged",
		signature: "(self, value)",
		connectionPattern: "self.{widget}.valueChanged.connect(self.{handler})",
		example: 'def handler(self, value):\n    print(f"Scrollbar value: {value}")',
	},

	// --- QScrollArea scroll ---
	on_scrollframe_scroll: {
		signal: "wheelEvent",
		signature: "(self, event)",
		connectionPattern: "# Override wheelEvent in QScrollArea subclass",
		example: 'def handler(self, event):\n    delta = event.angleDelta().y()\n    print(f"Scroll delta: {delta}")',
	},

	// --- QSplitter sash ---
	on_panedwindow_sash: {
		signal: "splitterMoved",
		signature: "(self, pos, index)",
		connectionPattern: "self.{widget}.splitterMoved.connect(self.{handler})",
		example: 'def handler(self, pos, index):\n    print(f"Splitter {index} moved to {pos}")',
	},

	// --- QFrame / QGroupBox configure ---
	on_frame_configure: {
		signal: "resizeEvent",
		signature: "(self, event)",
		connectionPattern: "# Override resizeEvent in QFrame subclass",
		example: 'def handler(self, event):\n    size = event.size()\n    print(f"Frame resized: {size.width()}x{size.height()}")',
	},

	// --- QMovie / activity indicator ---
	on_activity_start: {
		signal: "N/A - call start()",
		signature: "(self)",
		connectionPattern: "# Call: self.movie.start()",
		example: 'def start_activity(self):\n    self.movie.start()\n    print("Activity started")',
	},
	on_activity_stop: {
		signal: "N/A - call stop()",
		signature: "(self)",
		connectionPattern: "# Call: self.movie.stop()",
		example: 'def stop_activity(self):\n    self.movie.stop()\n    print("Activity stopped")',
	},

	// --- QMessageBox result ---
	on_messagebox_result: {
		signal: "finished",
		signature: "(self, result)",
		connectionPattern: "self.{widget}.finished.connect(self.{handler})",
		example: 'def handler(self, result):\n    from PyQt5.QtWidgets import QMessageBox\n    if result == QMessageBox.Ok:\n        print("User clicked OK")',
	},

	// --- Entry focus events (QLineEdit) ---
	on_entry_focus_in: {
		signal: "focusInEvent",
		signature: "(self, event)",
		connectionPattern: "# Override focusInEvent in QLineEdit subclass",
		example: 'def handler(self, event):\n    super().focusInEvent(event)\n    print("QLineEdit gained focus")',
	},
	on_entry_focus_out: {
		signal: "focusOutEvent",
		signature: "(self, event)",
		connectionPattern: "# Override focusOutEvent in QLineEdit subclass",
		example: 'def handler(self, event):\n    super().focusOutEvent(event)\n    text = self.text()\n    print(f"QLineEdit lost focus, value: {text}")',
	},
	on_entry_return: {
		signal: "returnPressed",
		signature: "(self)",
		connectionPattern: "self.{widget}.returnPressed.connect(self.{handler})",
		example: 'def handler(self):\n    text = self.{widget}.text()\n    print(f"QLineEdit submitted: {text}")',
	},

	// --- QComboBox specific signals ---
	on_activated: {
		signal: "activated",
		signature: "(self, index)",
		connectionPattern: "self.{widget}.activated.connect(self.{handler})",
		example: 'def handler(self, index):\n    text = self.{widget}.itemText(index)\n    print(f"ComboBox activated: [{index}] {text}")',
	},
	on_highlighted: {
		signal: "highlighted",
		signature: "(self, index)",
		connectionPattern: "self.{widget}.highlighted.connect(self.{handler})",
		example: 'def handler(self, index):\n    text = self.{widget}.itemText(index)\n    print(f"ComboBox highlighted: [{index}] {text}")',
	},
	on_text_activated: {
		signal: "textActivated",
		signature: "(self, text)",
		connectionPattern: "self.{widget}.textActivated.connect(self.{handler})",
		example: 'def handler(self, text):\n    print(f"ComboBox text activated: {text}")',
	},
	on_text_highlighted: {
		signal: "textHighlighted",
		signature: "(self, text)",
		connectionPattern: "self.{widget}.textHighlighted.connect(self.{handler})",
		example: 'def handler(self, text):\n    print(f"ComboBox text highlighted: {text}")',
	},

	// --- QListWidget / QTreeWidget item signals ---
	on_item_activated: {
		signal: "itemActivated",
		signature: "(self, item, column=0)",
		connectionPattern: "self.{widget}.itemActivated.connect(self.{handler})",
		example: 'def handler(self, item, column=0):\n    # For QTreeWidget, column parameter is provided\n    # For QListWidget, column is ignored\n    print(f"Item activated: {item.text(column)}")',
	},
	on_item_clicked: {
		signal: "itemClicked",
		signature: "(self, item, column=0)",
		connectionPattern: "self.{widget}.itemClicked.connect(self.{handler})",
		example: 'def handler(self, item, column=0):\n    print(f"Item clicked: {item.text(column)}")',
	},
	on_item_double_clicked: {
		signal: "itemDoubleClicked",
		signature: "(self, item, column=0)",
		connectionPattern: "self.{widget}.itemDoubleClicked.connect(self.{handler})",
		example: 'def handler(self, item, column=0):\n    print(f"Item double-clicked: {item.text(column)}")',
	},
	on_item_pressed: {
		signal: "itemPressed",
		signature: "(self, item, column=0)",
		connectionPattern: "self.{widget}.itemPressed.connect(self.{handler})",
		example: 'def handler(self, item, column=0):\n    print(f"Item pressed: {item.text(column)}")',
	},
	on_item_entered: {
		signal: "itemEntered",
		signature: "(self, item, column=0)",
		connectionPattern: "self.{widget}.itemEntered.connect(self.{handler})",
		example: 'def handler(self, item, column=0):\n    print(f"Item entered (mouse hover): {item.text(column)}")',
	},
	on_item_changed: {
		signal: "itemChanged",
		signature: "(self, item, column=0)",
		connectionPattern: "self.{widget}.itemChanged.connect(self.{handler})",
		example: 'def handler(self, item, column=0):\n    print(f"Item changed: {item.text(column)}")',
	},

	// --- Generic QObject signals (available on ALL Qt widgets) ---
	on_destroyed: {
		signal: "destroyed",
		signature: "(self, obj=None)",
		connectionPattern: "self.{widget}.destroyed.connect(self.{handler})",
		example: 'def handler(self, obj=None):\n    print("Widget destroyed - cleanup resources")\n    # Emitted when object is being deleted',
	},
	on_object_name_changed: {
		signal: "objectNameChanged",
		signature: "(self, name)",
		connectionPattern: "self.{widget}.objectNameChanged.connect(self.{handler})",
		example: 'def handler(self, name):\n    print(f"Object name changed to: {name}")\n    # Useful for debugging and dynamic UI updates',
	},

	// --- QLineEdit signals ---
	on_textEdited: {
		signal: "textEdited",
		signature: "(self, text)",
		connectionPattern: "self.{widget}.textEdited.connect(self.{handler})",
		example: 'def handler(self, text):\n    print(f"Text edited by user: {text}")',
	},
	on_cursorPositionChanged: {
		signal: "cursorPositionChanged",
		signature: "(self, old_pos, new_pos)",
		connectionPattern: "self.{widget}.cursorPositionChanged.connect(self.{handler})",
		example: 'def handler(self, old_pos, new_pos):\n    print(f"Cursor moved from {old_pos} to {new_pos}")',
	},
	on_inputRejected: {
		signal: "inputRejected",
		signature: "(self)",
		connectionPattern: "self.{widget}.inputRejected.connect(self.{handler})",
		example: 'def handler(self):\n    print("Input rejected by validator")',
	},

	// --- QTextEdit / QPlainTextEdit signals ---
	on_undoAvailable: {
		signal: "undoAvailable",
		signature: "(self, available)",
		connectionPattern: "self.{widget}.undoAvailable.connect(self.{handler})",
		example: 'def handler(self, available):\n    print(f"Undo available: {available}")',
	},
	on_redoAvailable: {
		signal: "redoAvailable",
		signature: "(self, available)",
		connectionPattern: "self.{widget}.redoAvailable.connect(self.{handler})",
		example: 'def handler(self, available):\n    print(f"Redo available: {available}")',
	},

	// --- QComboBox signals ---
	on_editTextChanged: {
		signal: "editTextChanged",
		signature: "(self, text)",
		connectionPattern: "self.{widget}.editTextChanged.connect(self.{handler})",
		example: 'def handler(self, text):\n    print(f"Editable combo text changed: {text}")',
	},

	// --- QListWidget signals ---
	on_itemSelectionChanged: {
		signal: "itemSelectionChanged",
		signature: "(self)",
		connectionPattern: "self.{widget}.itemSelectionChanged.connect(self.{handler})",
		example: 'def handler(self):\n    items = [item.text() for item in self.{widget}.selectedItems()]\n    print(f"Selection changed: {items}")',
	},
	on_currentItemChanged: {
		signal: "currentItemChanged",
		signature: "(self, current, previous)",
		connectionPattern: "self.{widget}.currentItemChanged.connect(self.{handler})",
		example: 'def handler(self, current, previous):\n    current_text = current.text() if current else "None"\n    print(f"Current item changed to: {current_text}")',
	},
	on_currentRowChanged: {
		signal: "currentRowChanged",
		signature: "(self, row)",
		connectionPattern: "self.{widget}.currentRowChanged.connect(self.{handler})",
		example: 'def handler(self, row):\n    print(f"Current row changed to: {row}")',
	},

	// --- QScrollBar / QAbstractSlider signals ---
	on_rangeChanged: {
		signal: "rangeChanged",
		signature: "(self, min_val, max_val)",
		connectionPattern: "self.{widget}.rangeChanged.connect(self.{handler})",
		example: 'def handler(self, min_val, max_val):\n    print(f"Range changed: {min_val} to {max_val}")',
	},
	on_actionTriggered: {
		signal: "actionTriggered",
		signature: "(self, action)",
		connectionPattern: "self.{widget}.actionTriggered.connect(self.{handler})",
		example: 'def handler(self, action):\n    print(f"Scrollbar action triggered: {action}")',
	},

	// --- QTabWidget signals ---
	on_tabBarClicked: {
		signal: "tabBarClicked",
		signature: "(self, index)",
		connectionPattern: "self.{widget}.tabBarClicked.connect(self.{handler})",
		example: 'def handler(self, index):\n    print(f"Tab bar clicked at index: {index}")',
	},
	on_tabBarDoubleClicked: {
		signal: "tabBarDoubleClicked",
		signature: "(self, index)",
		connectionPattern: "self.{widget}.tabBarDoubleClicked.connect(self.{handler})",
		example: 'def handler(self, index):\n    print(f"Tab bar double-clicked at index: {index}")',
	},
	on_tabCloseRequested: {
		signal: "tabCloseRequested",
		signature: "(self, index)",
		connectionPattern: "self.{widget}.tabCloseRequested.connect(self.{handler})",
		example: 'def handler(self, index):\n    print(f"Tab close requested at index: {index}")\n    self.{widget}.removeTab(index)',
	},

	// --- QColorDialog signals ---
	on_currentColorChanged: {
		signal: "currentColorChanged",
		signature: "(self, color)",
		connectionPattern: "self.{widget}.currentColorChanged.connect(self.{handler})",
		example: 'def handler(self, color):\n    print(f"Current color changed: {color.name()}")',
	},
	on_colorSelected: {
		signal: "colorSelected",
		signature: "(self, color)",
		connectionPattern: "self.{widget}.colorSelected.connect(self.{handler})",
		example: 'def handler(self, color):\n    print(f"Color selected: {color.name()}")',
	},

	// --- QFileDialog signals ---
	on_fileSelected: {
		signal: "fileSelected",
		signature: "(self, file_path)",
		connectionPattern: "self.{widget}.fileSelected.connect(self.{handler})",
		example: 'def handler(self, file_path):\n    print(f"File selected: {file_path}")',
	},
	on_filesSelected: {
		signal: "filesSelected",
		signature: "(self, file_paths)",
		connectionPattern: "self.{widget}.filesSelected.connect(self.{handler})",
		example: 'def handler(self, file_paths):\n    print(f"Files selected: {file_paths}")',
	},
	on_directoryEntered: {
		signal: "directoryEntered",
		signature: "(self, directory)",
		connectionPattern: "self.{widget}.directoryEntered.connect(self.{handler})",
		example: 'def handler(self, directory):\n    print(f"Directory entered: {directory}")',
	},
	on_filterSelected: {
		signal: "filterSelected",
		signature: "(self, filter_str)",
		connectionPattern: "self.{widget}.filterSelected.connect(self.{handler})",
		example: 'def handler(self, filter_str):\n    print(f"Filter selected: {filter_str}")',
	},
	on_urlSelected: {
		signal: "urlSelected",
		signature: "(self, url)",
		connectionPattern: "self.{widget}.urlSelected.connect(self.{handler})",
		example: 'def handler(self, url):\n    print(f"URL selected: {url.toString()}")',
	},

	// --- QDialog signals ---
	on_accepted: {
		signal: "accepted",
		signature: "(self)",
		connectionPattern: "self.{widget}.accepted.connect(self.{handler})",
		example: 'def handler(self):\n    print("Dialog accepted")',
	},
	on_rejected: {
		signal: "rejected",
		signature: "(self)",
		connectionPattern: "self.{widget}.rejected.connect(self.{handler})",
		example: 'def handler(self):\n    print("Dialog rejected")',
	},
	on_finished: {
		signal: "finished",
		signature: "(self, result)",
		connectionPattern: "self.{widget}.finished.connect(self.{handler})",
		example: 'def handler(self, result):\n    print(f"Dialog finished with result: {result}")',
	},

	// --- QTimer signals ---
	on_timeout: {
		signal: "timeout",
		signature: "(self)",
		connectionPattern: "self.{widget}.timeout.connect(self.{handler})",
		example: 'def handler(self):\n    print("Timer timeout")',
	},

	// --- QWebEngineView signals ---
	on_titleChanged: {
		signal: "titleChanged",
		signature: "(self, title)",
		connectionPattern: "self.{widget}.titleChanged.connect(self.{handler})",
		example: 'def handler(self, title):\n    print(f"Page title changed: {title}")',
	},
	on_urlChanged: {
		signal: "urlChanged",
		signature: "(self, url)",
		connectionPattern: "self.{widget}.urlChanged.connect(self.{handler})",
		example: 'def handler(self, url):\n    print(f"URL changed: {url.toString()}")',
	},
	on_iconChanged: {
		signal: "iconChanged",
		signature: "(self, icon)",
		connectionPattern: "self.{widget}.iconChanged.connect(self.{handler})",
		example: 'def handler(self, icon):\n    print("Page icon changed")',
	},
	on_renderProcessTerminated: {
		signal: "renderProcessTerminated",
		signature: "(self, termination_status, exit_code)",
		connectionPattern: "self.{widget}.renderProcessTerminated.connect(self.{handler})",
		example: 'def handler(self, termination_status, exit_code):\n    print(f"Render process terminated: status={termination_status}, code={exit_code}")',
	},

	// --- QStatusBar signals ---
	on_messageChanged: {
		signal: "messageChanged",
		signature: "(self, message)",
		connectionPattern: "self.{widget}.messageChanged.connect(self.{handler})",
		example: 'def handler(self, message):\n    print(f"Status message changed: {message}")',
	},

	// --- QToolBar signals ---
	on_movableChanged: {
		signal: "movableChanged",
		signature: "(self, movable)",
		connectionPattern: "self.{widget}.movableChanged.connect(self.{handler})",
		example: 'def handler(self, movable):\n    print(f"Toolbar movable: {movable}")',
	},
	on_allowedAreasChanged: {
		signal: "allowedAreasChanged",
		signature: "(self, allowed_areas)",
		connectionPattern: "self.{widget}.allowedAreasChanged.connect(self.{handler})",
		example: 'def handler(self, allowed_areas):\n    print(f"Allowed areas changed: {allowed_areas}")',
	},
	on_orientationChanged: {
		signal: "orientationChanged",
		signature: "(self, orientation)",
		connectionPattern: "self.{widget}.orientationChanged.connect(self.{handler})",
		example: 'def handler(self, orientation):\n    print(f"Toolbar orientation changed: {orientation}")',
	},
	on_iconSizeChanged: {
		signal: "iconSizeChanged",
		signature: "(self, icon_size)",
		connectionPattern: "self.{widget}.iconSizeChanged.connect(self.{handler})",
		example: 'def handler(self, icon_size):\n    print(f"Icon size changed: {icon_size.width()}x{icon_size.height()}")',
	},
	on_toolButtonStyleChanged: {
		signal: "toolButtonStyleChanged",
		signature: "(self, style)",
		connectionPattern: "self.{widget}.toolButtonStyleChanged.connect(self.{handler})",
		example: 'def handler(self, style):\n    print(f"Tool button style changed: {style}")',
	},

	// --- QDockWidget signals ---
	on_topLevelChanged: {
		signal: "topLevelChanged",
		signature: "(self, top_level)",
		connectionPattern: "self.{widget}.topLevelChanged.connect(self.{handler})",
		example: 'def handler(self, top_level):\n    print(f"Dock widget floating: {top_level}")',
	},
	on_visibilityChanged: {
		signal: "visibilityChanged",
		signature: "(self, visible)",
		connectionPattern: "self.{widget}.visibilityChanged.connect(self.{handler})",
		example: 'def handler(self, visible):\n    print(f"Dock widget visible: {visible}")',
	},

	// --- QAction / QMenu signals ---
	on_triggered: {
		signal: "triggered",
		signature: "(self, checked=False)",
		connectionPattern: "self.{widget}.triggered.connect(self.{handler})",
		example: 'def handler(self, checked=False):\n    print(f"Action triggered (checked={checked})")',
	},
	on_aboutToShow: {
		signal: "aboutToShow",
		signature: "(self)",
		connectionPattern: "self.{widget}.aboutToShow.connect(self.{handler})",
		example: 'def handler(self):\n    print("Menu about to show")',
	},
	on_aboutToHide: {
		signal: "aboutToHide",
		signature: "(self)",
		connectionPattern: "self.{widget}.aboutToHide.connect(self.{handler})",
		example: 'def handler(self):\n    print("Menu about to hide")',
	},

	// --- QTimeLine / QPropertyAnimation signals ---
	on_frameChanged: {
		signal: "frameChanged",
		signature: "(self, frame)",
		connectionPattern: "self.{widget}.frameChanged.connect(self.{handler})",
		example: 'def handler(self, frame):\n    print(f"Animation frame: {frame}")',
	},
	on_updated: {
		signal: "valueChanged",
		signature: "(self, value=None)",
		connectionPattern: "self.{widget}.valueChanged.connect(self.{handler})",
		example: 'def handler(self, value=None):\n    print(f"Animation updated: {value}")',
	},
	on_currentPageChanged: {
		signal: "currentChanged",
		signature: "(self, index)",
		connectionPattern: "self.{widget}.currentChanged.connect(self.{handler})",
		example: 'def handler(self, index):\n    print(f"Current page changed to: {index}")',
	},

	// --- Matplotlib embedded canvas signals ---
	on_button_press_event: {
		signal: "button_press_event",
		signature: "(self, event)",
		connectionPattern: "self.{widget}.mpl_connect('button_press_event', self.{handler})",
		example: 'def handler(self, event):\n    print(f"Mouse pressed at ({event.xdata}, {event.ydata})")',
	},
	on_button_release_event: {
		signal: "button_release_event",
		signature: "(self, event)",
		connectionPattern: "self.{widget}.mpl_connect('button_release_event', self.{handler})",
		example: 'def handler(self, event):\n    print(f"Mouse released at ({event.xdata}, {event.ydata})")',
	},
	on_motion_notify_event: {
		signal: "motion_notify_event",
		signature: "(self, event)",
		connectionPattern: "self.{widget}.mpl_connect('motion_notify_event', self.{handler})",
		example: 'def handler(self, event):\n    if event.inaxes:\n        print(f"Mouse at ({event.xdata:.2f}, {event.ydata:.2f})")',
	},
	on_draw_event: {
		signal: "draw_event",
		signature: "(self, event)",
		connectionPattern: "self.{widget}.mpl_connect('draw_event', self.{handler})",
		example: 'def handler(self, event):\n    print("Canvas redrawn")',
	},
	on_figure_enter_event: {
		signal: "figure_enter_event",
		signature: "(self, event)",
		connectionPattern: "self.{widget}.mpl_connect('figure_enter_event', self.{handler})",
		example: 'def handler(self, event):\n    print("Mouse entered figure")',
	},
	on_figure_leave_event: {
		signal: "figure_leave_event",
		signature: "(self, event)",
		connectionPattern: "self.{widget}.mpl_connect('figure_leave_event', self.{handler})",
		example: 'def handler(self, event):\n    print("Mouse left figure")',
	},
	on_axes_enter_event: {
		signal: "axes_enter_event",
		signature: "(self, event)",
		connectionPattern: "self.{widget}.mpl_connect('axes_enter_event', self.{handler})",
		example: 'def handler(self, event):\n    print("Mouse entered axes")',
	},
	on_axes_leave_event: {
		signal: "axes_leave_event",
		signature: "(self, event)",
		connectionPattern: "self.{widget}.mpl_connect('axes_leave_event', self.{handler})",
		example: 'def handler(self, event):\n    print("Mouse left axes")',
	},

	// --- QSplitter signals ---
	on_splitterMoved: {
		signal: "splitterMoved",
		signature: "(self, pos, index)",
		connectionPattern: "self.{widget}.splitterMoved.connect(self.{handler})",
		example: 'def handler(self, pos, index):\n    print(f"Splitter moved: position={pos}, index={index}")',
	},

	// --- QTableWidget signals ---
	on_cellActivated: {
		signal: "cellActivated",
		signature: "(self, row, column)",
		connectionPattern: "self.{widget}.cellActivated.connect(self.{handler})",
		example: 'def handler(self, row, column):\n    print(f"Cell activated at row={row}, col={column}")',
	},
	on_cellClicked: {
		signal: "cellClicked",
		signature: "(self, row, column)",
		connectionPattern: "self.{widget}.cellClicked.connect(self.{handler})",
		example: 'def handler(self, row, column):\n    print(f"Cell clicked at row={row}, col={column}")',
	},
	on_cellDoubleClicked: {
		signal: "cellDoubleClicked",
		signature: "(self, row, column)",
		connectionPattern: "self.{widget}.cellDoubleClicked.connect(self.{handler})",
		example: 'def handler(self, row, column):\n    print(f"Cell double-clicked at row={row}, col={column}")',
	},
	on_cellEntered: {
		signal: "cellEntered",
		signature: "(self, row, column)",
		connectionPattern: "self.{widget}.cellEntered.connect(self.{handler})",
		example: 'def handler(self, row, column):\n    print(f"Cell entered at row={row}, col={column}")',
	},
	on_cellPressed: {
		signal: "cellPressed",
		signature: "(self, row, column)",
		connectionPattern: "self.{widget}.cellPressed.connect(self.{handler})",
		example: 'def handler(self, row, column):\n    print(f"Cell pressed at row={row}, col={column}")',
	},
	on_currentCellChanged: {
		signal: "currentCellChanged",
		signature: "(self, current_row, current_column, previous_row, previous_column)",
		connectionPattern: "self.{widget}.currentCellChanged.connect(self.{handler})",
		example: 'def handler(self, current_row, current_column, previous_row, previous_column):\n    print(f"Current cell: ({current_row}, {current_column})")',
	},
	on_sectionClicked: {
		signal: "sectionClicked",
		signature: "(self, logical_index)",
		connectionPattern: "self.{widget}.horizontalHeader().sectionClicked.connect(self.{handler})",
		example: 'def handler(self, logical_index):\n    print(f"Header section clicked: {logical_index}")',
	},
	on_sectionDoubleClicked: {
		signal: "sectionDoubleClicked",
		signature: "(self, logical_index)",
		connectionPattern: "self.{widget}.horizontalHeader().sectionDoubleClicked.connect(self.{handler})",
		example: 'def handler(self, logical_index):\n    print(f"Header section double-clicked: {logical_index}")',
	},

	// --- QButtonGroup signals ---
	on_buttonClicked: {
		signal: "buttonClicked",
		signature: "(self, button)",
		connectionPattern: "self.{widget}.buttonClicked.connect(self.{handler})",
		example: 'def handler(self, button):\n    print(f"Button clicked in group: {button.text()}")',
	},

	// --- QMdiSubWindow signals ---
	on_aboutToClose: {
		signal: "aboutToActivate",
		signature: "(self)",
		connectionPattern: "self.{widget}.aboutToActivate.connect(self.{handler})",
		example: 'def handler(self):\n    print("Subwindow about to close")',
	},
};

const PYQT_WIDGET_EVENTS: Record<string, string[]> = {
  // QPushButton - ALL signals
  button: [
    'clicked',
    'pressed',
    'released',
    'toggled',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged',
    'mouse_enter',
    'mouse_leave',
    'focus',
    'blur',
    'key_press',
    'key_release'
  ],

  // QLabel - ALL signals
  label: [
    'linkActivated',
    'linkHovered',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged',
    'mouse_enter',
    'mouse_leave',
    'click',
    'double_click',
    'mouse_down',
    'mouse_up'
  ],

  // QLineEdit - ALL signals
  entry: [
    'textChanged',
    'textEdited',
    'returnPressed',
    'editingFinished',
    'cursorPositionChanged',
    'selectionChanged',
    'inputRejected',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged',
    'focus',
    'blur',
    'key_press',
    'key_release'
  ],

  // QTextEdit - ALL signals
  text: [
    'textChanged',
    'copyAvailable',
    'cursorPositionChanged',
    'selectionChanged',
    'undoAvailable',
    'redoAvailable',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged',
    'focus',
    'blur',
    'key_press',
    'key_release'
  ],

  // QTextEdit / QPlainTextEdit (textarea)
  textarea: [
    'textChanged',
    'copyAvailable',
    'cursorPositionChanged',
    'selectionChanged',
    'undoAvailable',
    'redoAvailable',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged',
    'focus',
    'blur',
    'key_press',
    'key_release'
  ],

  // QCheckBox - ALL signals
  checkbox: [
    'stateChanged',
    'clicked',
    'toggled',
    'pressed',
    'released',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged',
    'focus',
    'blur'
  ],

  // QRadioButton - ALL signals
  radio: [
    'toggled',
    'clicked',
    'pressed',
    'released',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged',
    'focus',
    'blur'
  ],

  // QComboBox - ALL signals
  combobox: [
    'currentIndexChanged',
    'currentTextChanged',
    'activated',
    'highlighted',
    'textActivated',
    'textHighlighted',
    'editTextChanged',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged',
    'focus',
    'blur'
  ],

  // QListWidget - ALL signals
  listbox: [
    'itemSelectionChanged',
    'itemActivated',
    'itemClicked',
    'itemDoubleClicked',
    'itemPressed',
    'itemEntered',
    'itemChanged',
    'currentItemChanged',
    'currentRowChanged',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QTreeWidget - ALL signals
  treeview: [
    'itemSelectionChanged',
    'itemActivated',
    'itemClicked',
    'itemDoubleClicked',
    'itemPressed',
    'itemEntered',
    'itemExpanded',
    'itemCollapsed',
    'currentItemChanged',
    'itemChanged',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QSlider - ALL signals
  slider: [
    'valueChanged',
    'sliderPressed',
    'sliderMoved',
    'sliderReleased',
    'rangeChanged',
    'actionTriggered',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QSpinBox / QDoubleSpinBox - ALL signals
  spinbox: [
    'valueChanged',
    'editingFinished',
    'textChanged',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged',
    'focus',
    'blur'
  ],

  // QTabWidget - ALL signals
  notebook: [
    'currentChanged',
    'tabBarClicked',
    'tabBarDoubleClicked',
    'tabCloseRequested',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QWidget canvas
  canvas: [
    'click',
    'double_click',
    'mouse_move',
    'mouse_down',
    'mouse_up',
    'mouse_enter',
    'mouse_leave',
    'drag',
    'paint',
    'resize',
    'key_press',
    'key_release',
    'customContextMenuRequested'
  ],

  // QProgressBar - ALL signals
  progressbar: [
    'valueChanged',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QDateEdit - ALL signals
  datepicker: [
    'dateChanged',
    'editingFinished',
    'dateTimeChanged',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged',
    'focus',
    'blur'
  ],

  // QTimeEdit - ALL signals
  timepicker: [
    'timeChanged',
    'editingFinished',
    'dateTimeChanged',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged',
    'focus',
    'blur'
  ],

  // QColorDialog - ALL signals
  colorpicker: [
    'currentColorChanged',
    'colorSelected',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QLabel with hyperlink
  hyperlink: [
    'linkActivated',
    'linkHovered',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged',
    'click'
  ],

  // QFileDialog - ALL signals
  filepicker: [
    'fileSelected',
    'filesSelected',
    'currentChanged',
    'directoryEntered',
    'filterSelected',
    'urlSelected',
    'accepted',
    'rejected',
    'finished'
  ],

  // QTimer - ALL signals
  timer: [
    'timeout',
    'destroyed',
    'objectNameChanged'
  ],

  // QWebEngineView - ALL signals
  webview: [
    'loadStarted',
    'loadProgress',
    'loadFinished',
    'titleChanged',
    'urlChanged',
    'iconChanged',
    'selectionChanged',
    'renderProcessTerminated',
    'customContextMenuRequested'
  ],

  // QLabel with pixmap (image)
  image: [
    'click',
    'double_click',
    'mouse_enter',
    'mouse_leave',
    'mouse_move',
    'mouse_down',
    'mouse_up',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QStatusBar - ALL signals
  statusbar: [
    'messageChanged',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QToolBar - ALL signals
  toolbar: [
    'actionTriggered',
    'movableChanged',
    'allowedAreasChanged',
    'orientationChanged',
    'iconSizeChanged',
    'toolButtonStyleChanged',
    'topLevelChanged',
    'visibilityChanged',
    'customContextMenuRequested'
  ],

  // QMenuBar / QMenu - ALL signals
  menubar: [
    'triggered',
    'hovered',
    'aboutToShow',
    'aboutToHide',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QMovie / activity indicator
  activityindicator: [
    'started',
    'finished',
    'frameChanged',
    'resized',
    'stateChanged',
    'error',
    'updated'
  ],

  // QCalendarWidget - ALL signals
  calendar: [
    'selectionChanged',
    'clicked',
    'activated',
    'currentPageChanged',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // Chart (matplotlib canvas) - ALL signals
  chart: [
    'button_press_event',
    'button_release_event',
    'motion_notify_event',
    'key_press_event',
    'key_release_event',
    'scroll_event',
    'pick_event',
    'resize_event',
    'draw_event',
    'figure_enter_event',
    'figure_leave_event',
    'axes_enter_event',
    'axes_leave_event'
  ],

  // Custom LED widget
  led: [
    'toggled',
    'clicked',
    'stateChanged',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QFrame / separator
  separator: [
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QFrame - ALL signals
  frame: [
    'resize',
    'focus',
    'blur',
    'mouse_enter',
    'mouse_leave',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QGroupBox - ALL signals
  labelframe: [
    'clicked',
    'toggled',
    'resize',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QScrollArea - ALL signals
  scrollframe: [
    'scroll',
    'resize',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QSplitter - ALL signals
  panedwindow: [
    'splitterMoved',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QScrollBar - ALL signals
  scrollbar: [
    'valueChanged',
    'sliderPressed',
    'sliderMoved',
    'sliderReleased',
    'actionTriggered',
    'rangeChanged',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QTableWidget - ALL signals
  table: [
    'itemSelectionChanged',
    'itemActivated',
    'itemClicked',
    'itemDoubleClicked',
    'itemPressed',
    'itemEntered',
    'itemChanged',
    'cellActivated',
    'cellClicked',
    'cellDoubleClicked',
    'cellEntered',
    'cellPressed',
    'currentCellChanged',
    'currentItemChanged',
    'sectionClicked',
    'sectionDoubleClicked',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QCheckBox as toggle
  toggle: [
    'stateChanged',
    'toggled',
    'clicked',
    'pressed',
    'released',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QCheckBox styled as switch
  switch: [
    'stateChanged',
    'toggled',
    'clicked',
    'pressed',
    'released',
    'customContextMenuRequested',
    'destroyed',
    'objectNameChanged'
  ],

  // QMessageBox - Dialog box
  messagebox: [
    'buttonClicked',
    'accepted',
    'rejected',
    'finished',
    'aboutToClose'
  ],
};

export function getWidgetEventsForType(widgetType: string): string[] {
  return PYQT_WIDGET_EVENTS[widgetType] || ['click'];
}

/**
 * Get PyQt5-specific event binding for a generic event name
 */
export function getPyQtEventBinding(eventName: string): PyQtEventBinding | null {
	// Direct lookup first (for already-extracted generic names like "on_mouse_enter")
	if (pyqtEventMap[eventName]) return pyqtEventMap[eventName];
	// Fallback: strip widget name prefix (e.g., "on_button1_click" -> "on_click")
	const genericEvent = eventName.replace(/_[a-z0-9]+_/i, "_");
	return pyqtEventMap[genericEvent] || null;
}

/**
 * Extract generic event name from widget-specific event name
 * Handles widget names with underscores correctly
 */
function extractGenericEventName(eventName: string, widgetName: string): string {
	// If we have the widget name, use it for precise extraction
	// e.g., "on_button_1_destroyed" with widgetName="button_1" -> "on_destroyed"
	if (widgetName && eventName.startsWith(`on_${widgetName}_`)) {
		return eventName.replace(`on_${widgetName}`, 'on');
	}

	// Fallback to regex-based extraction
	return eventName.replace(/_[a-z0-9]+_/i, "_");
}

/**
 * Normalization map for Qt signal names to generic event map keys.
 * Qt uses names like "clicked", "pressed", "toggled" while our map uses "click", "press", "toggle".
 */
const PYQT_NAME_NORMALIZATIONS: Record<string, string> = {
	'on_clicked': 'on_click',
	'on_pressed': 'on_press',
	'on_released': 'on_release',
	'on_toggled': 'on_toggle',
	'on_customContextMenuRequested': 'on_right_click',
	'on_textChanged': 'on_change',
	'on_editingFinished': 'on_editing_finished',
	'on_currentIndexChanged': 'on_select',
	'on_currentTextChanged': 'on_combobox_select',
	'on_valueChanged': 'on_slide',
	'on_sliderPressed': 'on_pressed',
	'on_sliderMoved': 'on_mouse_move',
	'on_sliderReleased': 'on_released',
	'on_itemExpanded': 'on_expand',
	'on_itemCollapsed': 'on_collapse',
	'on_currentChanged': 'on_tab_change',
	'on_stateChanged': 'on_toggle',
	'on_linkActivated': 'on_link_click',
	'on_linkHovered': 'on_hover',
	'on_objectNameChanged': 'on_object_name_changed',
	'on_itemClicked': 'on_item_clicked',
	'on_itemActivated': 'on_item_activated',
	'on_itemDoubleClicked': 'on_item_double_clicked',
	'on_itemPressed': 'on_item_pressed',
	'on_itemEntered': 'on_item_entered',
	'on_itemChanged': 'on_item_changed',
	'on_currentItemChanged': 'on_current_item_changed',
	'on_currentRowChanged': 'on_current_row_changed',
	'on_textActivated': 'on_text_activated',
	'on_textHighlighted': 'on_text_highlighted',
	'on_highlighted': 'on_highlighted',
	'on_activated': 'on_activated',
	'on_dateTimeChanged': 'on_date_change',
	'on_dateChanged': 'on_date_change',
	'on_timeChanged': 'on_time_change',
};

/**
 * Look up event binding in the PyQt event map with normalization fallback.
 * Tries: exact match → normalization map → "ed" suffix removal
 */
function findPyQtBinding(genericName: string): PyQtEventBinding | null {
	// 1. Try exact match
	if (pyqtEventMap[genericName]) return pyqtEventMap[genericName];

	// 2. Try normalization map (Qt signal names → generic names)
	const normalized = PYQT_NAME_NORMALIZATIONS[genericName];
	if (normalized && pyqtEventMap[normalized]) return pyqtEventMap[normalized];

	// 3. Try removing "ed" suffix (e.g., on_clicked → on_click)
	if (genericName.endsWith('ed')) {
		const withoutEd = genericName.slice(0, -2);
		if (pyqtEventMap[withoutEd]) return pyqtEventMap[withoutEd];
		const withoutD = genericName.slice(0, -1);
		if (pyqtEventMap[withoutD]) return pyqtEventMap[withoutD];
	}

	return null;
}

/**
 * Generate PyQt5 event handler code snippet
 */
export function generatePyQtEventHandler(
	eventName: string,
	widgetName: string,
	widgetType: string
): string {
	// Extract generic event name using widgetName for accurate matching
	const genericEventName = extractGenericEventName(eventName, widgetName);

	// Use normalized lookup that handles Qt signal name mismatches
	const binding = findPyQtBinding(genericEventName);

	if (!binding) {
		return `def ${eventName}(self):\n    """Handle ${eventName}"""\n    print("${eventName} triggered")`;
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
 * Generate PyQt5 signal connection code (for use in __init__)
 */
export function generatePyQtEventConnection(
	widgetVarName: string,
	eventName: string,
	handlerName: string
): string {
	const binding = getPyQtEventBinding(eventName);
	if (!binding || binding.signal.startsWith("N/A")) {
		return `# ${widgetVarName}: ${binding ? binding.signal : "no direct signal"} - see handler`;
	}

	if (binding.signal.endsWith("Event")) {
		return `# ${widgetVarName}: Override ${binding.signal}() method in subclass`;
	}

	return `self.${widgetVarName}.${binding.signal}.connect(self.${handlerName})`;
}
