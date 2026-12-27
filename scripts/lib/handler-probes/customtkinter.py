"""Probe for generated CustomTkinter code; see scripts/verify-handlers.ts for the contract."""
import os
import sys

# These files are called tkinter.py and customtkinter.py: keep them from hiding the real modules.
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path = [p for p in sys.path if os.path.abspath(p or ".") != HERE]
import tkinter  # noqa: E402

import customtkinter as ctk  # noqa: E402
from customtkinter.windows.widgets.core_widget_classes import DropdownMenu  # noqa: E402

sys.path.append(HERE)
from tk_common import SEQUENCES, run_bindings, run_cases, run_command, wait_for  # noqa: E402


def hide(cls):
    original = cls.__init__

    def hidden(self, *args, **kwargs):
        original(self, *args, **kwargs)
        self.withdraw()

    cls.__init__ = hidden
    cls.deiconify = lambda self: None


DropdownMenu.open = lambda self, x, y: None  # would pop up on the screen
hide(ctk.CTk)
hide(ctk.CTkToplevel)


def build(cls, is_main):
    if is_main:
        window = cls()
        return window, window
    root = ctk.CTk()
    return cls(root), root


def fire(window, root, name, event, hits):
    widget = getattr(window, name)
    kind = type(widget).__name__
    if event == "tick":
        wait_for(root, hits)
    elif event == "item_click":
        getattr(window, f"{name}_file").invoke(0)
    elif event == "menu_opened":
        run_command(getattr(window, f"{name}_file"), "postcommand")
    elif event == "button_click":
        next(child for child in widget.winfo_children() if isinstance(child, ctk.CTkButton)).invoke()
    elif event == "file_select":
        getattr(window, f"{name}_btn").invoke()
    elif event == "table_sort":
        root.tk.call(widget.heading(0, "command"))
    elif event.endswith("_clicked") or event in ("closed", "color_change"):
        widget.invoke()
    elif event == "value_change" and kind == "CTkSegmentedButton":
        widget.set("Segment 2", from_button_callback=True)
    elif event == "value_change":
        widget.cget("command")(5) if hasattr(widget, "cget") else None
    elif event == "tab_change":
        widget._segmented_button.set("Tab 2", from_button_callback=True)
    elif event == "select" and kind in ("CTkComboBox", "CTkOptionMenu"):
        widget._dropdown_callback("Option 2")
    elif event == "select" and kind == "Treeview":
        run_bindings(widget, "<<TreeviewSelect>>")
    elif event in ("click", "toggle", "select") and kind in ("CTkCheckBox", "CTkSwitch"):
        widget.toggle()
    elif event in ("click", "select") and kind in ("CTkButton", "CTkRadioButton"):
        widget.invoke()
        if not hits:
            run_bindings(widget, "<Button-1>")
    elif event == "toggle":
        run_bindings(widget, "<Button-1>")
    else:
        run_bindings(widget, SEQUENCES[event])


def cleanup():
    root = tkinter._default_root
    if root:
        try:
            root.destroy()
        finally:
            tkinter._default_root = None


run_cases(build, fire, cleanup)
