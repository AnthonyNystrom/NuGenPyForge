"""Probe for generated PyQt5 code; see scripts/verify-handlers.ts for the contract."""
import json
import os
import re
import sys
import time

os.environ["QT_QPA_PLATFORM"] = "offscreen"  # nothing appears on the screen
os.environ.setdefault("QTWEBENGINE_CHROMIUM_FLAGS", "--disable-gpu --no-sandbox")
os.environ["QTWEBENGINE_DISABLE_SANDBOX"] = "1"

from PyQt5 import sip  # noqa: E402
from PyQt5.QtCore import QEvent, QPoint, QPointF, QSize, Qt, QDate, QTime, QDateTime, QUrl  # noqa: E402
from PyQt5.QtGui import (  # noqa: E402
    QColor, QContextMenuEvent, QEnterEvent, QFocusEvent, QFont, QIcon, QKeyEvent, QMouseEvent, QPaintEvent,
    QResizeEvent, QWheelEvent,
)
from PyQt5.QtWidgets import (  # noqa: E402
    QAbstractScrollArea, QApplication, QColorDialog, QDialog, QFileDialog, QFontDialog, QInputDialog,
    QMessageBox, QMenu, QMenuBar,
)

try:  # must be imported before the application exists
    from PyQt5 import QtWebEngineWidgets  # noqa: E402,F401
except ImportError:
    pass

QApplication.setAttribute(Qt.AA_ShareOpenGLContexts)
app = QApplication(["probe"])
app.setQuitOnLastWindowClosed(False)
errors = []
sys.excepthook = lambda kind, value, trace: errors.append(value)  # PyQt aborts without a hook

SAMPLES = {
    "int": 1, "bool": True, "QString": "text", "double": 1.0, "QPoint": QPoint(1, 1), "QSize": QSize(16, 16),
    "QDate": QDate(2024, 1, 2), "QTime": QTime(1, 2), "QDateTime": QDateTime(2024, 1, 2, 3, 4),
    "QUrl": QUrl("https://example.com"), "QColor": QColor("red"), "QFont": QFont(), "QIcon": QIcon(),
    "QStringList": ["a"], "QList<QUrl>": [],
}
dialogs = {"signal": None}


def emit(sender, signal):
    """Emit a signal with arguments that match its signature."""
    bound = getattr(sender, signal)
    types = re.search(r"\((.*)\)$", bound.signal).group(1)
    arguments = []
    for kind in filter(None, types.split(",")):
        if kind in SAMPLES:
            arguments.append(SAMPLES[kind])
        elif kind.endswith("*"):
            arguments.append(None)
        else:  # an enumeration or flag
            arguments.append(enum_value(sender, kind))
    bound.emit(*arguments)


def enum_value(sender, kind):
    owner, _, name = kind.rpartition("::")
    if owner == "Qt":
        return getattr(Qt, name)(1)
    for cls in type(sender).__mro__:
        if hasattr(cls, name):
            return getattr(cls, name)(1)
    module = sys.modules["PyQt5.QtWebEngineWidgets" if owner.startswith("QWeb") else "PyQt5.QtWidgets"]
    return getattr(getattr(module, owner), name)(1)


def run_dialog(dialog):
    signal = dialogs["signal"]
    if signal and hasattr(dialog, signal):
        if signal == "buttonClicked":
            dialog.buttonClicked.emit(dialog.buttons()[0])
        else:
            emit(dialog, signal)
    return QDialog.Accepted


for cls in (QDialog, QMessageBox, QFileDialog, QColorDialog, QFontDialog, QInputDialog):
    cls.exec_ = run_dialog
    cls.exec = run_dialog
for name in ("information", "warning", "critical", "question"):
    setattr(QMessageBox, name, staticmethod(lambda *a, **k: QMessageBox.Yes))
QFileDialog.getOpenFileName = staticmethod(lambda *a, **k: ("/tmp/file.txt", ""))
QFileDialog.getSaveFileName = staticmethod(lambda *a, **k: ("/tmp/file.txt", ""))
QFileDialog.getOpenFileNames = staticmethod(lambda *a, **k: (["/tmp/file.txt"], ""))
QFileDialog.getExistingDirectory = staticmethod(lambda *a, **k: "/tmp")
QColorDialog.getColor = staticmethod(lambda *a, **k: QColor("red"))
QFontDialog.getFont = staticmethod(lambda *a, **k: (QFont(), True))
QInputDialog.getText = staticmethod(lambda *a, **k: ("text", True))


def qt_event(event):
    point, left = QPointF(5, 5), Qt.LeftButton
    mouse = {
        "click": (QEvent.MouseButtonRelease, left, Qt.NoButton), "mouse_up": (QEvent.MouseButtonRelease, left, Qt.NoButton),
        "double_click": (QEvent.MouseButtonDblClick, left, left), "mouse_down": (QEvent.MouseButtonPress, left, left),
        "mouse_move": (QEvent.MouseMove, Qt.NoButton, Qt.NoButton), "drag": (QEvent.MouseMove, Qt.NoButton, left),
    }
    if event in mouse:
        kind, button, buttons = mouse[event]
        return QMouseEvent(kind, point, button, buttons, Qt.NoModifier)
    if event == "mouse_enter":
        return QEnterEvent(point, point, point)
    if event == "mouse_leave":
        return QEvent(QEvent.Leave)
    if event in ("key_press", "key_release"):
        return QKeyEvent(QEvent.KeyPress if event == "key_press" else QEvent.KeyRelease, Qt.Key_A, Qt.NoModifier, "a")
    if event in ("focus", "blur"):
        return QFocusEvent(QEvent.FocusIn if event == "focus" else QEvent.FocusOut)
    if event == "scroll":
        return QWheelEvent(point, point, QPoint(0, 0), QPoint(0, 120), Qt.NoButton, Qt.NoModifier, Qt.NoScrollPhase, False)
    if event == "resize":
        return QResizeEvent(QSize(50, 50), QSize(40, 40))
    return None


VIEWPORT = {"click", "double_click", "mouse_down", "mouse_up", "mouse_move", "drag", "scroll", "paint"}


def fire(window, name, event, hits):
    if event == "timeout":
        timer = getattr(window, f"{name}_timer")
        end = time.time() + 0.5
        while not hits and timer.isActive() and time.time() < end:
            app.processEvents()
        return True
    button = getattr(window, f"{name}_btn", None)
    widget = getattr(window, name)
    if button is not None or not hasattr(widget, event) and is_dialog(event):
        (button or widget).click()
        return True
    if event == "destroyed":
        sip.delete(widget)
    elif event == "objectNameChanged":
        widget.setObjectName("renamed")
    elif event == "customContextMenuRequested":
        app.sendEvent(widget, QContextMenuEvent(QContextMenuEvent.Mouse, QPoint(3, 3), QPoint(3, 3)))
        if not hits and isinstance(widget, QAbstractScrollArea):
            app.sendEvent(widget.viewport(), QContextMenuEvent(QContextMenuEvent.Mouse, QPoint(3, 3), QPoint(3, 3)))
        if type(widget).__name__ == "QWebEngineView":  # asks its page first, which isn't loaded here
            emit(widget, event)
    elif event.startswith("section"):
        header = widget.horizontalHeader() if hasattr(widget, "horizontalHeader") else widget.header()
        emit(header, event)
    elif event.startswith("aboutTo"):
        emit(widget.findChildren(QMenu)[0], event)
    elif event == "triggered" and isinstance(widget, QMenuBar):
        widget.findChildren(QMenu)[0].actions()[0].trigger()
    elif event == "clicked" and hasattr(widget, "click"):
        widget.click()
    elif hasattr(widget, event) and event not in ("resize", "scroll"):
        emit(widget, event)
    elif event == "paint":
        (widget.viewport() if isinstance(widget, QAbstractScrollArea) else widget).grab()
    else:
        target = widget.viewport() if isinstance(widget, QAbstractScrollArea) and event in VIEWPORT else widget
        sent = qt_event(event)
        if sent is None:
            return False
        app.sendEvent(target, sent)
    return True


def is_dialog(event):
    return any(hasattr(cls, event) for cls in (QMessageBox, QFileDialog, QColorDialog, QFontDialog, QInputDialog))


keep = []
for case in json.load(open(sys.argv[1], encoding="utf-8")):
    hits = []
    errors.clear()
    result = {"id": case["id"], "ok": True, "fired": None}
    event = (case["fire"] or {}).get("event")
    dialogs["signal"] = event
    try:
        module = {"__name__": "generated", "HITS": hits}
        exec(compile(case["code"], "generated.py", "exec"), module)
        window = module[case["className"]]()
        keep.append(window)
        app.processEvents()
        if errors:
            raise errors[0]
        if case["expect"] and not callable(getattr(window, case["expect"], None)):
            raise AttributeError(f"no method {case['expect']}")
        if case["fire"]:
            hits.clear()
            simulated = fire(window, case["fire"]["widget"], event, hits)
            if errors:
                raise errors[0]
            result["fired"] = bool(hits) if simulated else None
        for timer in window.findChildren(module["QTimer"]):
            timer.stop()
    except BaseException as error:  # noqa: BLE001 - a failing case must not end the run
        result.update(ok=False, error=f"{type(error).__name__}: {error}"[:300].replace("w1", "w"))
    print(json.dumps(result), flush=True)
sys.stdout.flush()
os._exit(0)  # skip Qt's teardown of all these windows
