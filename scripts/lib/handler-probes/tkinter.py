"""Probe for generated Tkinter code; see scripts/verify-handlers.ts for the contract."""
import os
import sys

# This file is called tkinter.py: keep it from hiding the real module.
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path = [p for p in sys.path if os.path.abspath(p or ".") != HERE]
import tkinter as tk  # noqa: E402

sys.path.append(HERE)
from tk_common import SEQUENCES, run_bindings, run_cases, run_command, wait_for  # noqa: E402

current = {}


def build(cls, is_main):
    root = current["root"] = tk.Tk()
    root.withdraw()
    if not is_main:
        original = tk.Toplevel.__init__

        def hidden(self, *args, **kwargs):
            original(self, *args, **kwargs)
            self.withdraw()

        tk.Toplevel.__init__ = hidden
        try:
            return cls(root), root
        finally:
            tk.Toplevel.__init__ = original
    return cls(root), root


def fire(window, root, name, event, hits):
    widget = getattr(window, name)
    kind = widget.winfo_class()
    if event == "tick":
        wait_for(root, hits)
    elif event == "item_click":
        getattr(window, f"{name}_file").invoke(0)
    elif event == "menu_opened":
        run_command(getattr(window, f"{name}_file"), "postcommand")
    elif event == "button_click":
        widget.winfo_children()[0].invoke()
    elif event == "file_select":
        getattr(window, f"{name}_btn").invoke()
    elif event == "table_sort":
        root.tk.call(widget.heading(0, "command"))
    elif event in ("increment", "decrement"):
        run_command(widget, "command", "up" if event == "increment" else "down")
    elif event.endswith("_clicked") or event in ("closed", "color_change"):
        widget.invoke()
    elif event == "value_change":
        run_command(widget, "command", "5")
    elif event == "text_modified":
        widget.insert("end", "x")
        run_bindings(widget, "<<Modified>>")
    elif event == "select" and kind == "Menubutton":
        widget["menu"].invoke(1)
    elif event in ("click", "toggle", "select") and kind in ("Button", "Checkbutton", "Radiobutton"):
        widget.invoke()
        if not hits:
            run_bindings(widget, "<Button-1>")
    elif event == "select":
        virtual = {"TCombobox": "<<ComboboxSelected>>", "Listbox": "<<ListboxSelect>>"}
        run_bindings(widget, virtual.get(kind, "<<TreeviewSelect>>"))
    elif event == "toggle":
        run_bindings(widget, "<Button-1>")
    else:
        run_bindings(widget, SEQUENCES[event])


run_cases(build, fire, lambda: current.pop("root").destroy())
