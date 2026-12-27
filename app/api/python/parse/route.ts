import { NextRequest, NextResponse } from "next/server";
import { execFile } from "child_process";
import { checkRateLimit } from "@/lib/rateLimit";
import { getSafeEnv } from "@/lib/safeEnv";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ParseRequest {
	code: string;
	framework: "tkinter" | "pyqt" | "customtkinter" | "toga" | "wxpython" | "kivy";
	pythonPath?: string;
}

interface ParsedWidget {
	type: string;
	name: string;
	properties: Record<string, unknown>;
	position?: { x: number; y: number };
	size?: { width: number; height: number };
	parent?: string;
}

interface ParseResponse {
	success: boolean;
	widgets?: ParsedWidget[];
	/** Classes of widgets in the code that the designer has no equivalent for. */
	unknown?: string[];
	error?: string;
	details?: string;
}

// Framework-aware Python AST parser script
const PARSER_SCRIPT = `
import ast
import json
import sys

# Widget class name (lowercased) -> internal widget type, per framework
WIDGET_MAPS = {
    'tkinter': {
        'button': 'button', 'label': 'label', 'entry': 'entry',
        'text': 'textarea', 'frame': 'frame', 'labelframe': 'labelframe',
        'checkbutton': 'checkbox', 'radiobutton': 'radio',
        'listbox': 'listbox', 'combobox': 'combobox', 'scale': 'slider',
        'progressbar': 'progressbar', 'separator': 'separator',
        'notebook': 'notebook', 'spinbox': 'spinbox', 'canvas': 'canvas',
        'scrollbar': 'scrollbar', 'treeview': 'treeview', 'menu': 'menubar',
        'panedwindow': 'panedwindow', 'message': 'label', 'optionmenu': 'optionmenu',
        'scrolledtext': 'textarea', 'dateentry': 'datepicker', 'calendar': 'calendar',
    },
    'pyqt': {
        'qpushbutton': 'button', 'qlabel': 'label', 'qlineedit': 'entry',
        'qtextedit': 'textarea', 'qplaintextedit': 'textarea',
        'qframe': 'frame', 'qgroupbox': 'labelframe',
        'qcheckbox': 'checkbox', 'qradiobutton': 'radio',
        'qlistwidget': 'listbox', 'qcombobox': 'combobox',
        'qslider': 'slider', 'qprogressbar': 'progressbar',
        'qtabwidget': 'notebook', 'qspinbox': 'spinbox',
        'qtreewidget': 'treeview', 'qmenubar': 'menubar',
        'qwidget': 'frame', 'qdoublespinbox': 'doublespinbox',
        'qtablewidget': 'table', 'qtableview': 'table', 'qtreeview': 'treeview',
        'qlistview': 'listbox', 'qtextbrowser': 'textarea', 'qcommandlinkbutton': 'button',
        'qtoolbutton': 'button', 'qscrollarea': 'scrollframe', 'qsplitter': 'panedwindow',
        'qstackedwidget': 'stackedwidget', 'qdockwidget': 'dockwidget',
        'qdateedit': 'datepicker', 'qdatetimeedit': 'datepicker', 'qtimeedit': 'timepicker',
        'qcalendarwidget': 'calendar', 'qdial': 'dial', 'qlcdnumber': 'lcdnumber',
        'qgraphicsview': 'canvas', 'qtoolbar': 'toolbar', 'qstatusbar': 'statusbar',
        'qwebengineview': 'webview',
    },
    'customtkinter': {
        'ctkbutton': 'button', 'ctklabel': 'label', 'ctkentry': 'entry',
        'ctktextbox': 'textarea', 'ctkframe': 'frame',
        'ctkcheckbox': 'checkbox', 'ctkradiobutton': 'radio',
        'ctkcombobox': 'combobox', 'ctkslider': 'slider',
        'ctkprogressbar': 'progressbar', 'ctktabview': 'notebook',
        'ctkswitch': 'switch', 'ctkoptionmenu': 'combobox',
        'ctkscrollableframe': 'scrollframe', 'ctkcanvas': 'canvas',
        'ctksegmentedbutton': 'segmentedbutton', 'ctkscrollbar': 'scrollbar',
        # Widgets CustomTkinter apps borrow from tkinter
        'canvas': 'canvas', 'treeview': 'treeview', 'menu': 'menubar',
        # Also accept without ctk prefix (direct import)
        'button': 'button', 'label': 'label', 'entry': 'entry',
    },
    'wxpython': {
        'button': 'button', 'statictext': 'label', 'textctrl': 'entry',
        'panel': 'frame', 'staticbox': 'labelframe',
        'checkbox': 'checkbox', 'checklistbox': 'checklistbox',
        'radiobutton': 'radio', 'radiobuttton': 'radio',
        'listbox': 'listbox', 'choice': 'combobox', 'combobox': 'combobox',
        'slider': 'slider', 'gauge': 'progressbar',
        'notebook': 'notebook', 'spinctrl': 'spinbox',
        'treectrl': 'treeview', 'menubar': 'menubar',
        'staticline': 'separator', 'staticbitmap': 'image',
        'togglebutton': 'toggle', 'radiobox': 'radiobox', 'searchctrl': 'searchctrl',
        'spinctrldouble': 'doublespinbox', 'grid': 'table', 'richtextctrl': 'textarea',
        'scrolledwindow': 'scrollframe', 'splitterwindow': 'panedwindow',
        'hyperlinkctrl': 'hyperlink', 'datepickerctrl': 'datepicker',
        'timepickerctrl': 'timepicker', 'calendarctrl': 'calendar',
        'colourpickerctrl': 'colorpicker', 'filepickerctrl': 'filepicker',
        'dirpickerctrl': 'filepicker', 'fontpickerctrl': 'fontpicker',
        'activityindicator': 'activityindicator', 'collapsiblepane': 'collapsiblepane',
    },
    'toga': {
        'button': 'button', 'label': 'label', 'textinput': 'entry',
        'multilinetextinput': 'textarea', 'box': 'frame',
        'switch': 'switch', 'selection': 'combobox',
        'slider': 'slider', 'progressbar': 'progressbar',
        'table': 'table', 'tree': 'treeview',
        'webview': 'webview', 'imageview': 'image',
        'numberinput': 'spinbox', 'divider': 'separator',
        'passwordinput': 'passwordinput', 'dateinput': 'datepicker',
        'timeinput': 'timepicker', 'canvas': 'canvas', 'detailedlist': 'detailedlist',
        'scrollcontainer': 'scrollframe', 'optioncontainer': 'notebook',
        'splitcontainer': 'panedwindow', 'activityindicator': 'activityindicator',
    },
    'kivy': {
        'button': 'button', 'label': 'label', 'textinput': 'entry',
        'checkbox': 'checkbox', 'switch': 'switch',
        'togglebutton': 'toggle', 'slider': 'slider',
        'spinner': 'combobox', 'progressbar': 'progressbar',
        'image': 'image', 'tabbedpanel': 'notebook',
        'treeview': 'treeview', 'boxlayout': 'frame',
        'floatlayout': 'frame', 'gridlayout': 'frame',
        'scrollview': 'scrollframe', 'colorpicker': 'colorpicker',
        'filechooserlistview': 'filepicker', 'popup': 'messagebox',
        'actionbar': 'toolbar', 'splitter': 'panedwindow',
        'recycleview': 'recycleview', 'widget': 'canvas', 'video': 'video',
        'videoplayer': 'video', 'asyncimage': 'image', 'filechoosericonview': 'filepicker',
        'anchorlayout': 'frame', 'relativelayout': 'frame', 'stacklayout': 'frame',
    },
}

# Methods that put a widget into a window
PLACING = {'place', 'pack', 'grid', 'setGeometry'}
ADDING = {'add_widget', 'addWidget', 'Add', 'add'}

# Generated tkinter code gives entries their placeholder with this function
HINT_HELPER = 'add_placeholder'

UNKNOWN = object()

def target_name(node):
    """'button' for both \`button\` and \`self.button\`"""
    if isinstance(node, ast.Name):
        return node.id
    if isinstance(node, ast.Attribute):
        return node.attr
    return None

def literal(node):
    """The value of a constant, tuple, list or negative number, else UNKNOWN"""
    try:
        value = ast.literal_eval(node)
        json.dumps(value, allow_nan=False)
        return value
    except Exception:
        return UNKNOWN

def pair(node):
    """(a, b) from a tuple, or from a call such as wx.Point(a, b)"""
    if isinstance(node, ast.Call):
        values = [literal(a) for a in node.args]
    else:
        values = literal(node)
    if isinstance(values, (tuple, list)) and len(values) >= 2 and all(
        isinstance(v, (int, float)) for v in values[:2]
    ):
        return values[0], values[1]
    return None

def set_position(widget, x, y):
    widget['position'] = {'x': x, 'y': y}

def set_size(widget, width, height):
    # Toolkits use -1 and None for "default size"
    if width and height and width > 0 and height > 0:
        widget['size'] = {'width': width, 'height': height}

def set_geometry(widget, values):
    if len(values) >= 4 and all(isinstance(v, (int, float)) for v in values[:4]):
        set_position(widget, values[0], values[1])
        set_size(widget, values[2], values[3])

def read_hints(options, widget, window):
    """Kivy sizes and positions given as fractions of the window"""
    if 'size' not in widget and 'size_hint' in options:
        hints = literal(options['size_hint'])
        if isinstance(hints, (tuple, list)) and len(hints) == 2 and all(isinstance(h, (int, float)) for h in hints):
            set_size(widget, round(hints[0] * window[0]), round(hints[1] * window[1]))
    hints = literal(options['pos_hint']) if 'pos_hint' in options else None
    if isinstance(hints, dict) and 'position' not in widget:
        size = widget.get('size', {'width': 0, 'height': 0})
        place = {}
        for axis, length, low, centre, high, total in (
            ('x', size['width'], 'x', 'center_x', 'right', window[0]),
            ('y', size['height'], 'y', 'center_y', 'top', window[1]),
        ):
            for key, offset in ((low, 0), (centre, length / 2), (high, length)):
                if isinstance(hints.get(key), (int, float)):
                    place[axis] = round(hints[key] * total - offset)
        if place:
            set_position(widget, place.get('x', 0), place.get('y', 0))

def read_constructor(call, framework, widget):
    properties = widget['properties']
    options = {k.arg: k.value for k in call.keywords if k.arg}

    # toga: style=Pack(width=…, height=…)
    style = options.get('style')
    if isinstance(style, ast.Call):
        for k in style.keywords:
            if k.arg:
                options.setdefault(k.arg, k.value)

    for key, node in options.items():
        value = literal(node)
        if value is not UNKNOWN:
            properties[key] = value
        elif target_name(node):
            properties[key] = target_name(node)

    if framework in ('wxpython', 'kivy'):
        position, size = (pair(options[k]) if k in options else None for k in ('pos', 'size'))
        if framework == 'wxpython' and len(call.args) > 3:  # Button(parent, id, label, pos, size)
            position = position or pair(call.args[3])
            size = size or (pair(call.args[4]) if len(call.args) > 4 else None)
        if position:
            set_position(widget, *position)
        if size:
            set_size(widget, *size)
    else:
        set_size_from = [properties.get('width'), properties.get('height')]
        # In tkinter these are characters and lines, not pixels
        if framework != 'tkinter' and all(isinstance(v, (int, float)) for v in set_size_from):
            set_size(widget, *set_size_from)

    # QPushButton("OK", self), toga.Label("Name"), wx.Button(panel, -1, "OK")
    if not properties.get('text') and not properties.get('label'):
        for node in call.args:
            value = literal(node)
            if isinstance(value, str):
                properties['text'] = value
                break

    # One class covers both kinds of text field in wxPython and Kivy
    if widget['type'] == 'entry':
        style = ast.dump(options['style']) if 'style' in options else ''
        if 'TE_MULTILINE' in style or (framework == 'kivy' and properties.get('multiline') is not False):
            widget['type'] = 'textarea'

    for node in call.args[:2]:
        name = target_name(node)
        if name and name != widget['name']:
            widget['parent'] = name
            break

def read_method(call, method, widget):
    values = [literal(a) for a in call.args]
    options = {k.arg: literal(k.value) for k in call.keywords if k.arg}
    text = values[0] if values and isinstance(values[0], str) else None

    if method == 'place':
        number = lambda key: options[key] if isinstance(options.get(key), (int, float)) else None
        if number('x') is not None or number('y') is not None:
            set_position(widget, number('x') or 0, number('y') or 0)
        if number('width') and number('height'):
            set_size(widget, number('width'), number('height'))
    elif method in ('setGeometry', 'setRect'):
        if len(call.args) == 1 and isinstance(call.args[0], ast.Call):  # QRect(…)
            values = [literal(a) for a in call.args[0].args]
        set_geometry(widget, values)
    elif method in ('move', 'SetPosition', 'resize', 'setFixedSize', 'setMinimumSize', 'SetSize'):
        if method == 'SetSize' and len(values) >= 4:
            set_geometry(widget, values)
            return
        numbers = pair(call.args[0]) if len(call.args) == 1 else pair(ast.Tuple(call.args, ast.Load()))
        if numbers:
            (set_position if method in ('move', 'SetPosition') else set_size)(widget, *numbers)
    elif method in ('setText', 'SetLabel', 'setTitle', 'SetValue') and text is not None:
        widget['properties']['text'] = text
    elif method in ('setPlaceholderText', 'SetHint') and text is not None:
        widget['properties']['placeholder'] = text
    elif method in ('config', 'configure'):
        for key, value in options.items():
            if value is not UNKNOWN:
                widget['properties'][key] = value

def parse_gui_code(code, framework):
    """Parse Python GUI code and extract widget definitions"""
    try:
        tree = ast.parse(code)
        for node in ast.walk(tree):  # draws its hint with a label, which is not part of the design
            if isinstance(node, ast.FunctionDef) and node.name == HINT_HELPER:
                node.body = []
        widget_map = WIDGET_MAPS.get(framework, WIDGET_MAPS['tkinter'])
        widgets = {}
        window = [800, 600] if framework == 'kivy' else None  # Kivy's own default
        unknown = {}  # calls that may be widgets the designer doesn't have
        shown = set()
        constructors = {}
        content = set()  # panels that fill a window; the canvas itself plays that part

        # First pass: widget assignments (x = Button(…), self.x: Button = Button(…))
        for node in ast.walk(tree):
            if isinstance(node, ast.Assign):
                target, value = node.targets[0], node.value
            elif isinstance(node, ast.AnnAssign):
                target, value = node.target, node.value
            else:
                if framework == 'kivy' and isinstance(node, ast.Return):
                    content.add(target_name(node.value))
                continue
            name = target_name(target)
            if name == 'content' and framework == 'toga':
                content.add(target_name(value))
            if framework == 'kivy' and name == 'size' and target_name(getattr(target, 'value', None)) == 'Window':
                window = list(pair(value) or window)
            # Names that start like this are helpers of generated code
            if not name or name in widgets or not isinstance(value, ast.Call) or name.startswith('_ngpf'):
                continue
            kind = target_name(value.func) or ''
            widget_type = widget_map.get(kind.lower())
            if not widget_type and kind[:1].isupper():
                unknown[name] = kind
            if widget_type:
                widgets[name] = {'type': widget_type, 'name': name, 'properties': {}}
                read_constructor(value, framework, widgets[name])
                constructors[name] = {k.arg: k.value for k in value.keywords if k.arg}

        # Second pass: calls that place or change those widgets
        for node in ast.walk(tree):
            if isinstance(node, ast.Call) and target_name(node.func) == HINT_HELPER and len(node.args) == 3:
                widget = widgets.get(target_name(node.args[0]))
                if widget:
                    widget['properties']['placeholder'] = literal(node.args[2])
            elif isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
                if node.func.attr in PLACING:
                    shown.add(target_name(node.func.value))
                elif node.func.attr in ADDING and node.args:
                    shown.add(target_name(node.args[0]))
                if node.func.attr == 'setCentralWidget' and node.args:
                    content.add(target_name(node.args[0]))
                # Config.set('graphics', 'height', '600')
                if framework == 'kivy' and node.func.attr == 'set' and len(node.args) > 2:
                    section, key, value = [literal(a) for a in node.args[:3]]
                    if section == 'graphics' and key in ('width', 'height') and str(value).isdigit():
                        window[key == 'height'] = int(value)
                widget = widgets.get(target_name(node.func.value))
                if widget:
                    read_method(node, node.func.attr, widget)

        if framework == 'wxpython':
            content.update(
                name for name, w in widgets.items()
                if w['type'] == 'frame' and 'position' not in w and w.get('parent') not in widgets
            )
        for name in content:
            if name in widgets and widgets[name]['type'] == 'frame':
                del widgets[name]

        for name, widget in widgets.items():
            if framework == 'kivy' and name in constructors:
                read_hints(constructors[name], widget, window)
            if widget.get('parent') not in widgets:
                widget.pop('parent', None)
            # Kivy measures from the bottom of the window
            if framework == 'kivy' and 'position' in widget:
                height = widget.get('size', {}).get('height', 0)
                widget['position']['y'] = window[1] - widget['position']['y'] - height

        return {
            'success': True,
            'widgets': list(widgets.values()),
            'unknown': sorted({kind for name, kind in unknown.items() if name in shown and not kind.endswith('Layout') and kind != 'Command'}),
        }

    except SyntaxError as e:
        return {'success': False, 'error': f'Syntax error on line {e.lineno}: {e.msg}', 'details': str(e)}
    except Exception as e:
        return {'success': False, 'error': str(e), 'details': type(e).__name__}

if __name__ == '__main__':
    framework = sys.argv[1] if len(sys.argv) > 1 else 'tkinter'
    code = sys.stdin.buffer.read().decode('utf-8')
    result = parse_gui_code(code, framework)
    print(json.dumps(result))
`;

const PARSE_TIMEOUT_MS = 10_000;

/** Finds the widgets in a piece of Python GUI code, without running it. */
export async function POST(req: NextRequest) {
	if (!checkRateLimit("python-parse", 60, 60_000)) {
		return failure("Rate limit exceeded. Try again shortly.", 429);
	}

	let body: Partial<ParseRequest>;
	try {
		body = await req.json();
	} catch {
		return failure("Invalid JSON body", 400);
	}
	const { code, framework, pythonPath } = body;
	if (!code || typeof code !== "string" || !framework || typeof framework !== "string") {
		return failure("Missing required fields: code, framework", 400);
	}

	const python = pythonPath || (process.platform === "win32" ? "python" : "python3");
	return new Promise<NextResponse>((resolve) => {
		// -I ignores the user's Python settings and never imports from their code
		const child = execFile(
			python,
			["-I", "-c", PARSER_SCRIPT, framework],
			{ env: getSafeEnv(), timeout: PARSE_TIMEOUT_MS, maxBuffer: 16 * 1024 * 1024, windowsHide: true },
			(error, stdout, stderr) => {
				if (error) {
					const missing = (error as NodeJS.ErrnoException).code === "ENOENT";
					resolve(
						failure(
							missing
								? "Python was not found. Select a Python environment in the toolbar."
								: "Python could not parse the code",
							500,
							stderr || error.message,
						),
					);
					return;
				}
				try {
					resolve(NextResponse.json(JSON.parse(stdout) as ParseResponse));
				} catch {
					resolve(failure("Python could not parse the code", 500, stdout.slice(0, 500)));
				}
			},
		);
		child.stdin?.on("error", () => { /* reported through the callback */ });
		child.stdin?.end(code);
	});
}

function failure(error: string, status: number, details?: string) {
	return NextResponse.json({ success: false, error, details } satisfies ParseResponse, { status });
}
