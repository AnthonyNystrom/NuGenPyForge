"""Building and poking Tk windows that are never shown (used by tkinter.py and customtkinter.py)."""
import json
import re
import sys
import time

SEQUENCES = {
    "click": "<Button-1>", "double_click": "<Double-Button-1>", "triple_click": "<Triple-Button-1>",
    "right_click": "<Button-3>", "middle_click": "<Button-2>", "button_press": "<ButtonPress>",
    "button_release": "<ButtonRelease>", "mouse_down": "<Button-1>", "mouse_up": "<ButtonRelease-1>",
    "mouse_enter": "<Enter>", "mouse_leave": "<Leave>", "mouse_move": "<Motion>", "drag": "<B1-Motion>",
    "sash_move": "<B1-Motion>", "mouse_wheel": "<MouseWheel>", "scroll": "<MouseWheel>",
    "key_press": "<Key>", "key_release": "<KeyRelease>", "change": "<KeyRelease>",
    "date_change": "<KeyRelease>", "time_change": "<KeyRelease>", "return_key": "<Return>",
    "tab_key": "<Tab>", "escape_key": "<Escape>", "backspace_key": "<BackSpace>", "delete_key": "<Delete>",
    "control_a": "<Control-a>", "control_c": "<Control-c>", "control_v": "<Control-v>",
    "control_x": "<Control-x>", "control_z": "<Control-z>", "focus_in": "<FocusIn>", "focus_out": "<FocusOut>",
    "configure": "<Configure>", "resize": "<Configure>", "map": "<Map>", "unmap": "<Unmap>",
    "destroy": "<Destroy>", "visibility": "<Visibility>", "expose": "<Expose>",
    "expand": "<<TreeviewOpen>>", "collapse": "<<TreeviewClose>>", "tab_change": "<<NotebookTabChanged>>",
}
DECLINED = {"no_clicked": False, "cancel_clicked": False}


def fake_dialogs(event):
    """Answer dialogs at once, the way the event under test needs it."""
    from tkinter import colorchooser, filedialog, messagebox, simpledialog

    answer = DECLINED.get(event, True)
    for name in ("showinfo", "showwarning", "showerror"):
        setattr(messagebox, name, lambda *a, **k: "ok")
    for name in ("askyesno", "askokcancel", "askretrycancel", "askyesnocancel"):
        setattr(messagebox, name, lambda *a, **k: answer)
    for name in ("askopenfilename", "asksaveasfilename", "askdirectory"):
        setattr(filedialog, name, lambda *a, **k: "/tmp/file.txt")
    colorchooser.askcolor = lambda *a, **k: ((1, 2, 3), "#010203")
    simpledialog.askstring = lambda *a, **k: "text"


def family(widget):
    yield widget
    children = widget.winfo_children()
    canvas = getattr(widget, "_canvas", None)  # CTkFrame leaves it out of winfo_children()
    for child in [*children, *([canvas] if canvas is not None and canvas not in children else [])]:
        yield from family(child)


def run_bindings(widget, sequence):
    """Call the callbacks bound to `sequence`, as Tk would (a hidden window gets no real events)."""
    for target in family(widget):
        try:
            script = target.bind(sequence)
        except (NotImplementedError, TypeError):
            continue
        for function in re.findall(r"\[?(\d+\S+) %#", script or ""):
            target.tk.call(function, *event_fields(target))


def event_fields(widget):
    values = {"%W": str(widget), "%T": "4", "%K": "a", "%A": "a", "%d": "NotifyNormal", "%D": "120", "%E": "0"}
    return [values.get(field, "1") for field in widget._subst_format]


def run_command(widget, option="command", *arguments):
    command = str(widget.tk.call(str(widget), "cget", f"-{option}"))
    if command:
        name, *fields = command.split()
        widget.tk.call(name, *(arguments if arguments else fields))


def wait_for(root, hits, seconds=0.5):
    end = time.time() + seconds
    while not hits and time.time() < end:
        root.update()
        time.sleep(0.002)


def run_cases(build, fire, cleanup):
    for case in json.load(open(sys.argv[1], encoding="utf-8")):
        hits = []
        result = {"id": case["id"], "ok": True, "fired": None}
        event = (case["fire"] or {}).get("event")
        fake_dialogs(event)
        try:
            module = {"__name__": "generated", "HITS": hits}
            exec(compile(case["code"], "generated.py", "exec"), module)
            window, root = build(module[case["className"]], case["isMain"])
            errors = []

            def report(kind, value, trace):
                while trace.tb_next:
                    trace = trace.tb_next
                    if trace.tb_frame.f_code.co_filename == "generated.py":  # not CustomTkinter's own callbacks
                        errors.append(value)
                        return

            root.report_callback_exception = report
            root.update_idletasks()
            if case["expect"] and not callable(getattr(window, case["expect"], None)):
                raise AttributeError(f"no method {case['expect']}")
            if case["fire"]:
                hits.clear()
                fire(window, root, case["fire"]["widget"], event, hits)
                if errors:
                    raise errors[0]
                result["fired"] = bool(hits)
        except BaseException as error:  # noqa: BLE001 - a failing case must not end the run
            result.update(ok=False, error=f"{type(error).__name__}: {error}"[:300].replace("w1", "w"))
        try:
            cleanup()
        except Exception:
            pass
        print(json.dumps(result), flush=True)
