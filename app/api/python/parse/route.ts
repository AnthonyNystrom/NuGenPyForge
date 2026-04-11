import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import { writeFile, unlink, mkdir, rm } from "fs/promises";
import { join } from "path";
import { tmpdir } from "os";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ParseRequest {
	code: string;
	framework: "tkinter" | "pyqt" | "customtkinter" | "toga" | "wxpython" | "kivy";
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
        'scrollbar': 'scrollframe', 'treeview': 'treeview', 'menu': 'menubar',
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
        'qwidget': 'frame', 'qdoublespinbox': 'spinbox',
    },
    'customtkinter': {
        'ctkbutton': 'button', 'ctklabel': 'label', 'ctkentry': 'entry',
        'ctktextbox': 'textarea', 'ctkframe': 'frame',
        'ctkcheckbox': 'checkbox', 'ctkradiobutton': 'radio',
        'ctkcombobox': 'combobox', 'ctkslider': 'slider',
        'ctkprogressbar': 'progressbar', 'ctktabview': 'notebook',
        'ctkswitch': 'switch', 'ctkoptionmenu': 'combobox',
        'ctkscrollableframe': 'scrollframe',
        # Also accept without ctk prefix (direct import)
        'button': 'button', 'label': 'label', 'entry': 'entry',
    },
    'wxpython': {
        'button': 'button', 'statictext': 'label', 'textctrl': 'entry',
        'panel': 'frame', 'staticbox': 'labelframe',
        'checkbox': 'checkbox', 'checklistbox': 'listbox',
        'radiobutton': 'radio', 'radiobuttton': 'radio',
        'listbox': 'listbox', 'choice': 'combobox', 'combobox': 'combobox',
        'slider': 'slider', 'gauge': 'progressbar',
        'notebook': 'notebook', 'spinctrl': 'spinbox',
        'treectrl': 'treeview', 'menubar': 'menubar',
        'staticline': 'separator', 'staticbitmap': 'image',
        'togglebutton': 'toggle',
    },
    'toga': {
        'button': 'button', 'label': 'label', 'textinput': 'entry',
        'multilinetextinput': 'textarea', 'box': 'frame',
        'switch': 'switch', 'selection': 'combobox',
        'slider': 'slider', 'progressbar': 'progressbar',
        'table': 'table', 'tree': 'treeview',
        'webview': 'webview', 'imageview': 'image',
        'numberinput': 'spinbox', 'divider': 'separator',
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
        'recycleview': 'listbox', 'widget': 'canvas',
    },
}

def parse_gui_code(code, framework):
    """Parse Python GUI code and extract widget definitions"""
    try:
        tree = ast.parse(code)
        widget_map = WIDGET_MAPS.get(framework, WIDGET_MAPS['tkinter'])
        widgets = []
        widget_names = set()

        # First pass: find all widget assignments
        for node in ast.walk(tree):
            if isinstance(node, ast.Assign):
                if len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
                    widget_name = node.targets[0].id

                    if isinstance(node.value, ast.Call):
                        # Get the class name from the call
                        class_name = None
                        if isinstance(node.value.func, ast.Attribute):
                            class_name = node.value.func.attr.lower()
                        elif isinstance(node.value.func, ast.Name):
                            class_name = node.value.func.id.lower()

                        if not class_name:
                            continue

                        widget_type = widget_map.get(class_name)
                        if not widget_type:
                            continue

                        # Extract properties from keyword arguments
                        properties = {}
                        for keyword in node.value.keywords:
                            key = keyword.arg
                            if key is None:
                                continue
                            if isinstance(keyword.value, ast.Constant):
                                properties[key] = keyword.value.value
                            elif isinstance(keyword.value, ast.Name):
                                properties[key] = keyword.value.id

                        widgets.append({
                            'type': widget_type,
                            'name': widget_name,
                            'properties': properties,
                        })
                        widget_names.add(widget_name)

        # Second pass: find layout/geometry calls for extracted widgets
        for node in ast.walk(tree):
            if isinstance(node, ast.Expr) and isinstance(node.value, ast.Call):
                if isinstance(node.value.func, ast.Attribute):
                    obj = node.value.func.value
                    method = node.value.func.attr
                    obj_name = None

                    if isinstance(obj, ast.Name):
                        obj_name = obj.id
                    elif isinstance(obj, ast.Attribute):
                        obj_name = obj.attr

                    if obj_name not in widget_names:
                        continue

                    # Find the widget in our list
                    for w in widgets:
                        if w['name'] != obj_name:
                            continue

                        if method == 'place':
                            pos = {}
                            sz = {}
                            for kw in node.value.keywords:
                                if isinstance(kw.value, ast.Constant):
                                    if kw.arg == 'x': pos['x'] = kw.value.value
                                    elif kw.arg == 'y': pos['y'] = kw.value.value
                                    elif kw.arg == 'width': sz['width'] = kw.value.value
                                    elif kw.arg == 'height': sz['height'] = kw.value.value
                            if pos:
                                w['position'] = {'x': pos.get('x', 0), 'y': pos.get('y', 0)}
                            if sz:
                                w['size'] = {'width': sz.get('width', 100), 'height': sz.get('height', 30)}

                        elif method == 'setGeometry':
                            args = node.value.args
                            if len(args) >= 4:
                                vals = []
                                for a in args[:4]:
                                    if isinstance(a, ast.Constant):
                                        vals.append(a.value)
                                    else:
                                        vals.append(0)
                                w['position'] = {'x': vals[0], 'y': vals[1]}
                                w['size'] = {'width': vals[2], 'height': vals[3]}

                        elif method == 'SetPosition' or method == 'SetSize':
                            args = node.value.args
                            if len(args) >= 1 and isinstance(args[0], ast.Call):
                                # wx.Point(...) or wx.Size(...)
                                inner_args = args[0].args
                                if len(inner_args) >= 2:
                                    v0 = inner_args[0].value if isinstance(inner_args[0], ast.Constant) else 0
                                    v1 = inner_args[1].value if isinstance(inner_args[1], ast.Constant) else 0
                                    if method == 'SetPosition':
                                        w['position'] = {'x': v0, 'y': v1}
                                    else:
                                        w['size'] = {'width': v0, 'height': v1}

        return {'success': True, 'widgets': widgets}

    except SyntaxError as e:
        return {'success': False, 'error': f'Syntax error on line {e.lineno}: {e.msg}', 'details': str(e)}
    except Exception as e:
        return {'success': False, 'error': str(e), 'details': type(e).__name__}

if __name__ == '__main__':
    framework = sys.argv[1] if len(sys.argv) > 1 else 'tkinter'
    code = sys.stdin.read()
    result = parse_gui_code(code, framework)
    print(json.dumps(result))
`;

export async function POST(req: NextRequest) {
	try {
		const body: ParseRequest = await req.json();
		const { code, framework } = body;

		if (!code || !framework) {
			return NextResponse.json(
				{
					success: false,
					error: "Missing required fields: code, framework",
				},
				{ status: 400 },
			);
		}

		// Create temp directory for script
		const tempDir = join(tmpdir(), `pydesigner-parse-${Date.now()}`);
		await mkdir(tempDir, { recursive: true });

		const scriptPath = join(tempDir, "parser.py");

		try {
			// Write parser script
			await writeFile(scriptPath, PARSER_SCRIPT);

			// Execute Python parser with user code as stdin
			const pythonCmd = process.platform === "win32" ? "python" : "python3";

			return new Promise<NextResponse>((resolve) => {
				const python = spawn(pythonCmd, [scriptPath, framework], {
					cwd: tempDir,
					timeout: 10000, // 10 second timeout
				});

				let stdout = "";
				let stderr = "";

				python.stdout.on("data", (data) => {
					stdout += data.toString();
				});

				python.stderr.on("data", (data) => {
					stderr += data.toString();
				});

				python.on("close", async (code) => {
					// Cleanup temp file and directory
					try {
						await unlink(scriptPath);
						await rm(tempDir, { recursive: true, force: true });
					} catch {
						// Ignore cleanup errors
					}

					if (code === 0 && stdout) {
						try {
							const result: ParseResponse = JSON.parse(stdout);
							resolve(NextResponse.json(result));
						} catch (parseError) {
							resolve(
								NextResponse.json(
									{
										success: false,
										error: "Failed to parse Python output",
										details: stdout,
									},
									{ status: 500 },
								),
							);
						}
					} else {
						resolve(
							NextResponse.json(
								{
									success: false,
									error: "Python execution failed",
									details: stderr || stdout || "python3 not found on PATH",
								},
								{ status: 500 },
							),
						);
					}
				});

				python.on("error", async (error) => {
					// Cleanup temp file and directory
					try {
						await unlink(scriptPath);
						await rm(tempDir, { recursive: true, force: true });
					} catch {
						// Ignore cleanup errors
					}

					resolve(
						NextResponse.json(
							{
								success: false,
								error: "Failed to execute Python parser. Ensure python3 is on your PATH.",
								details: error.message,
							},
							{ status: 500 },
						),
					);
				});

				// Write user code to stdin
				python.stdin.write(code);
				python.stdin.end();
			});
		} catch (error) {
			// Cleanup temp file and directory on error
			try {
				await unlink(scriptPath);
				await rm(tempDir, { recursive: true, force: true });
			} catch {
				// Ignore cleanup errors
			}
			throw error;
		}
	} catch (error) {
		console.error("Parse error:", error);
		return NextResponse.json(
			{
				success: false,
				error: "Internal server error",
				...(process.env.NODE_ENV === "development" && {
					details: error instanceof Error ? error.message : String(error),
				}),
			},
			{ status: 500 },
		);
	}
}
