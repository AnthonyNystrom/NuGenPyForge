"""Constructs generated Toga forms without showing them and calls their callbacks.

Usage: python toga.py <cases.json>
The input and output formats are described in wxpython.py.
"""
import sys

# This file is called toga.py: keep its folder from shadowing the real package.
sys.path.pop(0)

import asyncio
import contextlib
import io
import json
import os
import pathlib
import re
import tempfile
import types
import warnings

import toga

CALLBACKS = {"load": "on_webview_load"}
ARGUMENTS = {
    "Canvas": {"resize": {"width": 10, "height": 10}, None: (1, 1)},
    "DetailedList": {"primary_action": {"row": None}, "secondary_action": {"row": None}},
}


def hide_windows():
    toga.Window.show = toga.MainWindow.show = lambda self: None

    path = pathlib.Path(tempfile.mkdtemp(prefix="ngpf-toga-"), "file.txt")
    path.write_text("a,b\n1,2\n")

    def answer(name):
        async def dialog(self, *args, **kwargs):
            # window.dialog(toga.OpenFileDialog(…)) or window.open_file_dialog(…)
            kind = type(args[0]).__name__ if name == "dialog" else name
            return path if re.search("File|_file|Folder|_folder", kind) else True

        return dialog

    for name in dir(toga.Window):
        if name == "dialog" or name.endswith("_dialog"):
            setattr(toga.Window, name, answer(name))


def run(coroutine):
    """Run it to its end on a plain loop; the app's own loop would show native windows."""
    loop = asyncio.SelectorEventLoop()
    try:
        return loop.run_until_complete(coroutine)
    finally:
        loop.close()


class Host:
    """There can be only one toga.App, so it takes the class of the form under test."""

    def __init__(self):
        self.app = toga.App("Probe", "org.example.probe")
        self.app.main_window = toga.MainWindow()
        self.own = dict(vars(self.app))

    def build(self, form_class, is_main):
        self.app.__class__ = toga.App
        vars(self.app).clear()
        vars(self.app).update(self.own)
        self.app.commands.clear()
        if not is_main:
            return form_class(self.app)
        self.app.__class__ = form_class
        self.app.startup()
        return self.app


async def call_for(coroutine, seconds):
    with contextlib.suppress(asyncio.TimeoutError):
        await asyncio.wait_for(coroutine, seconds)


def fire(form, name, event):
    """Do what Toga does when the event happens."""
    if hasattr(form, f"{name}_run"):  # timer
        setattr(form, f"{name}_interval", 0.001)
        run(call_for(getattr(form, f"{name}_run")(), 0.05))
    elif hasattr(form, f"{name}_button"):  # message box, file dialog
        run(getattr(form, f"{name}_handler")(getattr(form, f"{name}_button")))
    elif not hasattr(form, name):  # menus and toolbars
        command = next(value for key, value in vars(form).items() if key.startswith(f"{name}_cmd_"))
        command.action()
    else:
        widget = getattr(form, name)
        arguments = ARGUMENTS.get(type(widget).__name__, {})
        arguments = arguments.get(event, arguments.get(None, ()))
        callback = getattr(widget, CALLBACKS.get(event, f"on_{event}"))
        callback(**arguments) if isinstance(arguments, dict) else callback(*arguments)


def main():
    warnings.simplefilter("error", DeprecationWarning)
    hide_windows()
    # Toga schedules async handlers with this function; run them at once instead.
    toga.handlers.asyncio = types.SimpleNamespace(**{**vars(asyncio), "ensure_future": run})
    host = Host()
    with open(sys.argv[1]) as file:
        cases = json.load(file)
    for case in cases:
        result = {"id": case["id"], "ok": True}
        hits = []
        try:
            errors = io.StringIO()
            with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(errors):
                namespace = {"__name__": "form", "HITS": hits}
                exec(compile(case["code"], case["id"], "exec"), namespace)
                form = host.build(namespace[case["className"]], case["isMain"])
                if case.get("fire"):
                    hits.clear()
                    fire(form, case["fire"]["widget"], case["fire"]["event"])
                    result["fired"] = bool(hits)
                    if "Traceback" in errors.getvalue():
                        result.update(ok=False, error=errors.getvalue().strip().splitlines()[-1])
            if case.get("expect") and not hasattr(form, case["expect"]):
                result.update(ok=False, error=f"no method {case['expect']}")
        except Exception as error:
            result.update(ok=False, error=f"{type(error).__name__}: {error}")
        print(json.dumps(result), flush=True)
    sys.stdout.flush()
    os._exit(0)  # leave the native app without its shutdown sequence


if __name__ == "__main__":
    main()
