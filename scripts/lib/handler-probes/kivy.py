"""Constructs generated Kivy forms with a hidden window and dispatches their events.

Usage: python kivy.py <cases.json>
The input and output formats are described in wxpython.py.
"""
import sys

# This file is called kivy.py: keep its folder from shadowing the real package.
sys.path.pop(0)

import contextlib
import io
import json
import os
import tempfile

os.environ.update(
    KCFG_GRAPHICS_WINDOW_STATE="hidden",
    KIVY_CLIPBOARD="dummy",
    KIVY_HOME=tempfile.mkdtemp(prefix="ngpf-kivy-"),
    KIVY_LOG_MODE="PYTHON",
    KIVY_NO_ARGS="1",
    KIVY_NO_CONSOLELOG="1",
    KIVY_NO_FILELOG="1",
)

from kivy.app import App
from kivy.clock import Clock
from kivy.core.window import Window
from kivy.tests.common import UnitTestTouch
from kivy.uix.actionbar import ActionButton
from kivy.uix.button import Button

EXTRA_ARGUMENTS = {"node_expand": (None,), "node_collapse": (None,), "ref_press": ("ref",), "submit": ([], None)}


def lay_out(form, size=(640, 480)):
    root = form.root if isinstance(form, App) else form.content
    root.size = size
    root.do_layout()
    return root


def put_in_window(form):
    """Touches and drop-down lists need widgets that belong to a window (which stays hidden)."""
    root = lay_out(form)
    Window.add_widget(root)
    Clock.tick()  # widgets finish their setup in the next frame


def fire(form, name, event):
    """Do what Kivy does when the event happens."""
    widget = getattr(form, name, None)
    kind = type(widget).__name__
    if widget is None:  # timer
        getattr(form, f"{name}_start")()
        getattr(form, f"{name}_event").get_callback()(0.1)
        getattr(form, f"{name}_stop")()
    elif event in ("select", "answer") or kind == "ActionBar":  # buttons inside the widget
        parent = widget.content if event == "answer" else widget
        buttons = [w for w in parent.walk() if isinstance(w, (Button, ActionButton)) and not w.disabled]
        buttons[0].dispatch("on_release" if event == "release" else "on_press")
    elif event.startswith(("touch_", "scroll_")):
        put_in_window(form)
        touch = UnitTestTouch(*widget.center)
        touch.pos = touch.x, touch.y = widget.center
        touch.scale_for_screen(Window.width, Window.height)
        touch.grab_current = None
        widget.dispatch(f"on_{event}", touch)
    elif widget.is_event_type(f"on_{event}"):
        if event in ("release", "double_tap"):
            put_in_window(form)
        widget.dispatch(f"on_{event}", *EXTRA_ARGUMENTS.get(event, ()))
    else:
        widget = getattr(form, f"{name}_picker", widget)
        widget.property(event).dispatch(widget)


def main():
    with open(sys.argv[1]) as file:
        cases = json.load(file)
    for case in cases:
        result = {"id": case["id"], "ok": True}
        hits = []
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                namespace = {"__name__": "form", "HITS": hits}
                exec(compile(case["code"], case["id"], "exec"), namespace)
                form = namespace[case["className"]]()
                if case["isMain"]:
                    form.root = form.build()
                lay_out(form)
                if case.get("fire"):
                    hits.clear()
                    fire(form, case["fire"]["widget"], case["fire"]["event"])
                    result["fired"] = bool(hits)
            if case.get("expect") and not hasattr(form, case["expect"]):
                result.update(ok=False, error=f"no method {case['expect']}")
        except Exception as error:
            result.update(ok=False, error=f"{type(error).__name__}: {error}")
        for child in Window.children[:]:
            Window.remove_widget(child)
        print(json.dumps(result), flush=True)
    sys.stdout.flush()
    os._exit(0)  # there is no running app to stop


if __name__ == "__main__":
    main()
