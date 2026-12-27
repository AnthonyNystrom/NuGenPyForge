"""Constructs generated wxPython forms without showing them and fires their events.

Usage: python wxpython.py <cases.json>
Reads [{id, code, className, isMain, expect, fire: {widget, event} | null}] and prints
one JSON line {id, ok, error?, fired?} per case: `expect` is a method the form must have,
`fired` whether the event ran the handler (null: can't be simulated). Handlers can
append to the global list HITS.
"""
import contextlib
import io
import json
import os
import re
import sys
import traceback

import wx
import wx.adv
import wx.grid


def hide_windows():
    wx.Frame.Show = wx.Dialog.Show = lambda self, *args: True
    wx.Frame.Raise = wx.Dialog.Raise = lambda self: None
    for dialog in vars(wx).copy().values():
        if isinstance(dialog, type) and issubclass(dialog, wx.Dialog):
            dialog.ShowModal = lambda self: wx.ID_CANCEL
    wx.MessageBox = lambda *args, **kwargs: wx.OK
    wx.GetTextFromUser = wx.GetPasswordFromUser = lambda *args, **kwargs: ""
    # Nothing may reach the native controls: they would open context menus or close the form.
    wx.Event.Skip = lambda self, skip=True: None
    wx.adv.TaskBarIcon.SetIcon = lambda self, *args: True


EVENT_CLASSES = {
    "LEFT|RIGHT|MIDDLE|MOTION|MOUSEWHEEL|ENTER_WINDOW|LEAVE_WINDOW": wx.MouseEvent,
    "KEY|CHAR": wx.KeyEvent,
    "SET_FOCUS|KILL_FOCUS": wx.FocusEvent,
    "SIZE$": lambda kind: wx.SizeEvent(wx.Size(100, 100)),
    "MOVE$": lambda kind: wx.MoveEvent(wx.Point(1, 1)),
    "SCROLLWIN": wx.ScrollWinEvent,
    "SCROLL|SLIDER_": wx.ScrollEvent,
    "SPIN$|SPIN_": wx.SpinEvent,
    "NOTEBOOK": lambda kind: wx.BookCtrlEvent(kind, 0, 0, 0),
    "SPLITTER": wx.SplitterEvent,
    "CLOSE$": wx.CloseEvent,
    "MENU": wx.MenuEvent,
}


def make_event(name, widget):
    module_name, _, constant = name.rpartition(".")
    kind = getattr(sys.modules[module_name], constant).typeId
    if "GRID" in name:
        return wx.grid.GridEvent(widget.GetId(), kind, widget, 0, 0)
    if "TREE" in name:
        return wx.TreeEvent(kind, widget, widget.GetRootItem())
    if "CALENDAR" in name:
        return wx.adv.CalendarEvent(widget, wx.DateTime.Now(), kind)
    for pattern, event_class in EVENT_CLASSES.items():
        if name.startswith("wx.EVT_") and re.match(pattern, name[len("wx.EVT_"):]):
            event = event_class(kind)
            break
    else:
        event = wx.CommandEvent(kind)
    if hasattr(widget, "GetId"):
        event.SetId(widget.GetId())
    event.SetEventObject(widget)
    return event


def send(form, widget_name, constant):
    """Deliver the event where wx itself would: at the control, its inner window or the frame."""
    widget = getattr(form, widget_name)
    if constant == "wx.EVT_PAINT":
        return None  # needs a visible window
    if isinstance(widget, wx.Timer):
        widget.Notify()
        return True
    if isinstance(widget, wx.MenuBar):
        form.ProcessEvent(wx.MenuEvent(getattr(wx, constant[3:]).typeId, widget.GetMenu(0).GetMenuItems()[0].GetId()))
        return True
    if re.match(r"wx\.EVT_(CLOSE|ACTIVATE|ICONIZE|MAXIMIZE|SHOW)$", constant):
        widget = form
    target = widget
    if isinstance(widget, wx.grid.Grid) and re.match(r"wx\.EVT_(LEFT|RIGHT|MIDDLE|MO|ENTER|LEAVE)", constant):
        target = widget.GetGridWindow()
    event = make_event(constant, widget)
    if isinstance(widget, wx.ToolBar) and constant in ("wx.EVT_TOOL", "wx.EVT_MENU"):
        event.SetId(widget.GetToolByPos(0).GetId())
    getattr(target, "GetEventHandler", lambda: target)().ProcessEvent(event)
    return True


def bound_event(code, handler):
    """The wx constant the form binds to the handler."""
    match = re.search(r"\.Bind\((wx[\w.]*\.EVT_\w+), self\.%s\b" % re.escape(handler), code)
    return match and match.group(1)


def fire(form, case, hits):
    """(ran, error): ran is None when the event can't be simulated, error is what the handler raised."""
    widget, event = case["fire"]["widget"], case["fire"]["event"]
    handler = f"on_{widget}_{event}"
    called = set()

    def record(frame, kind, _arg):
        if kind == "call":
            called.add(frame.f_code.co_name)

    errors = []
    sys.excepthook = lambda *error: errors.append("".join(traceback.format_exception(*error)[-3:]))
    if re.fullmatch("(yes|no|ok|cancel)_clicked", event):  # the answers of a message box
        answer = event.rsplit("_", 1)[0].upper()
        wx.MessageBox = lambda *args, **kwargs: getattr(wx, answer)
        constant = "wx.EVT_BUTTON"
    else:
        constant = bound_event(case["code"], handler)
    if not constant:
        return False, f"{handler} is not bound"
    sys.setprofile(record)
    try:
        sent = send(form, widget, constant)
    finally:
        sys.setprofile(None)
        sys.excepthook = sys.__excepthook__
    if sent is None:
        return None, None
    return bool(hits) or handler in called, errors[0] if errors else None


def main():
    hide_windows()
    app = wx.App()
    with open(sys.argv[1]) as file:
        cases = json.load(file)
    for case in cases:
        result = {"id": case["id"], "ok": True}
        form = parent = None
        output = io.StringIO()
        try:
            with contextlib.redirect_stdout(output):
                hits = []
                namespace = {"__name__": "form", "HITS": hits}
                exec(compile(case["code"], case["id"], "exec"), namespace)
                parent = None if case["isMain"] else wx.Frame(None)
                form = namespace[case["className"]](parent)
                if case.get("fire"):
                    result["fired"], error = fire(form, case, hits)
                    if error:  # raised by the handler
                        result.update(ok=False, error=error.strip().splitlines()[-1])
        except Exception as error:
            result.update(ok=False, error=f"{type(error).__name__}: {error}")
        if form and case.get("expect") and not hasattr(form, case["expect"]):
            result.update(ok=False, error=f"no method {case['expect']}")
        print(json.dumps(result), flush=True)
        for window in (form, parent):
            if window:
                window.Destroy()
        app.ProcessPendingEvents()


if __name__ == "__main__":
    main()
    sys.stdout.flush()
    os._exit(0)  # wx can hang while it tears down windows that were never shown
