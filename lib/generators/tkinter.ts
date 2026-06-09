// Tkinter code generator
import { Widget, GeneratorOptions } from "@/lib/types";
import { normalizeWidgetNames } from "@/lib/pythonNames";
import { generateGenericParameters, escapePyString } from "./propertyFormatter";
import type { SpecialCasesMap } from "./propertyFormatter";
import { tkinterEventMap } from "@/lib/events/tkinter-events";

/** Check if a color value is valid (not transparent or empty) */
function isValidColor(color: unknown): color is string {
	return typeof color === 'string' && color !== '' && color !== 'transparent';
}

/**
 * Property name mappings for Tkinter
 * Maps generic property names to Tkinter-specific names
 */
const TK_PROPERTY_MAP: Record<string, string> = {
	bgColor: "bg",
	fgColor: "fg",
	backgroundColor: "bg",
	foregroundColor: "fg",
	textColor: "fg",
	borderColor: "highlightbackground",
	borderWidth: "bd",
	font: "__SKIP__", // handled below as part of `font` tuple
	fontSize: "__SKIP__", // handled below as part of `font` tuple
	fontWeight: "__SKIP__", // handled below as part of `font` tuple
};

/**
 * Build a Tkinter font tuple from font/fontSize/fontWeight props.
 * Returns null if no font props are set.
 */
function buildTkFont(widget: Widget): string | null {
	const props = widget.props;
	const family = (props.font as string) || (props.fontFamily as string);
	const size = props.fontSize as number | undefined;
	const weight = props.fontWeight as string | undefined;

	if (!family && size == null && !weight) return null;

	const familyStr = family || "TkDefaultFont";
	const sizeStr = size != null ? `, ${size}` : "";
	const weightStr = weight ? `, "${weight}"` : "";
	return `("${escapePyString(familyStr)}"${sizeStr}${weightStr})`;
}

/**
 * Order a (from, to) numeric range so that to > from, which tk.Scale/Spinbox
 * require. Falls back to the given defaults for non-numeric input, and bumps
 * `to` by 1 when the two are equal.
 */
function orderRange(
	fromRaw: unknown,
	toRaw: unknown,
	defFrom: number,
	defTo: number,
): [number, number] {
	const f = Number.isFinite(Number(fromRaw)) ? Number(fromRaw) : defFrom;
	const t = Number.isFinite(Number(toRaw)) ? Number(toRaw) : defTo;
	const lo = Math.min(f, t);
	const hi = Math.max(f, t);
	return [lo, hi > lo ? hi : lo + 1];
}

/**
 * Generate Tkinter widget properties using generic system
 * Tkinter uses constructor keyword arguments
 *
 * @param widget - The widget to generate properties for
 * @param indent - The indentation string
 * @param specialCases - Properties to exclude (already handled specially)
 * @returns Array of property kwarg lines formatted for Tkinter
 */
function generateTkProperties(
	widget: Widget,
	indent: string,
	specialCases: string[]
): string[] {
	const lines: string[] = [];
	const genericParams = generateGenericParameters(widget, 'tkinter', {
		[widget.type]: specialCases
	});

	genericParams.forEach(param => {
		// Split on the FIRST '=' only — values may themselves contain '='
		// (e.g. a label/button text of "x = y").
		const eq = param.indexOf('=');
		const key = param.slice(0, eq);
		const value = param.slice(eq + 1);
		const tkKey = TK_PROPERTY_MAP[key] || key;
		// __SKIP__ marks props that are folded into another (e.g., fontSize → font tuple)
		if (tkKey === "__SKIP__") return;
		// `compound` only accepts a fixed set of tk values; the designer also
		// offers text/image, which tk rejects ("bad compound"). Drop invalid ones.
		if (tkKey === "compound") {
			const v = value.replace(/^["']|["']$/g, "");
			if (!["none", "bottom", "top", "left", "right", "center"].includes(v)) return;
		}
		lines.push(`${indent}${tkKey}=${value},`);
	});

	// Build a single `font=("Family", size, "weight")` tuple from font/fontSize/fontWeight
	// unless `font` is already in the special-cases skip list (handled by widget-specific code).
	if (!specialCases.includes("font")) {
		const fontTuple = buildTkFont(widget);
		if (fontTuple) {
			lines.push(`${indent}font=${fontTuple},`);
		}
	}

	return lines;
}

/**
 * Wrap additional Tkinter properties in a .config() call.
 * Properties returned by generateTkProperties are applied post-construction
 * so they don't interfere with the constructor syntax.
 */
function applyTkConfig(widgetName: string, props: string[], indent: string = "        ", isTtk: boolean = false): string[] {
	let filteredProps = props;
	if (isTtk) {
		// ttk widgets don't support bg, fg, bd, highlightbackground, font, relief, or anchor via .config()
		// These must be set via ttk.Style() instead.
		const ttkUnsupported = ["bg=", "fg=", "bd=", "highlightbackground=", "font=", "relief=", "anchor="];
		filteredProps = props.filter(p => {
			const trimmed = p.trim();
			return !ttkUnsupported.some(u => trimmed.startsWith(u));
		});
	}
	if (filteredProps.length === 0) return [];
	return [
		`${indent}self.${widgetName}.config(`,
		...filteredProps,
		`${indent})`,
	];
}

/**
 * Generate layout code for a widget based on its layout type
 */
function generateWidgetLayout(widget: Widget, widgetName: string): string {
	const { layout } = widget;

	if (layout.type === "place") {
		const options: string[] = [];
		options.push(`x=${Math.round(layout.x)}`);
		options.push(`y=${Math.round(layout.y)}`);
		if (layout.width) options.push(`width=${layout.width}`);
		if (layout.height) options.push(`height=${layout.height}`);
		return `        self.${widgetName}.place(${options.join(", ")})`;
	}

	if (layout.type === "grid") {
		const options: string[] = [];
		options.push(`row=${layout.row}`);
		options.push(`column=${layout.column}`);
		if (layout.rowspan && layout.rowspan > 1)
			options.push(`rowspan=${layout.rowspan}`);
		if (layout.columnspan && layout.columnspan > 1)
			options.push(`columnspan=${layout.columnspan}`);
		if (layout.sticky) options.push(`sticky="${layout.sticky}"`);
		if (layout.padx) options.push(`padx=${layout.padx}`);
		if (layout.pady) options.push(`pady=${layout.pady}`);
		if (layout.ipadx) options.push(`ipadx=${layout.ipadx}`);
		if (layout.ipady) options.push(`ipady=${layout.ipady}`);
		return `        self.${widgetName}.grid(${options.join(", ")})`;
	}

	if (layout.type === "pack") {
		const options: string[] = [];
		if (layout.side) options.push(`side="${layout.side}"`);
		if (layout.fill) options.push(`fill="${layout.fill}"`);
		if (layout.expand !== undefined)
			options.push(`expand=${layout.expand ? "True" : "False"}`);
		if (layout.padx) options.push(`padx=${layout.padx}`);
		if (layout.pady) options.push(`pady=${layout.pady}`);
		if (layout.ipadx) options.push(`ipadx=${layout.ipadx}`);
		if (layout.ipady) options.push(`ipady=${layout.ipady}`);
		if (layout.anchor) options.push(`anchor="${layout.anchor}"`);
		return `        self.${widgetName}.pack(${options.join(", ")})`;
	}

	return "";
}

/**
 * Look up the correct Tkinter event binding for a handler name.
 * Extracts the event suffix, builds the generic key "on_{suffix}",
 * and looks it up in tkinterEventMap.
 * Returns null if the event should be skipped (N/A or not found).
 */
function getTkBindingForHandler(
	handlerName: string,
	widgetName: string
): { binding: string; bindingType: string; signature: string } | null {
	const suffix = handlerName.replace(`on_${widgetName}_`, '');
	const key = `on_${suffix}`;
	const entry = tkinterEventMap[key];
	if (!entry) return null;
	if (entry.binding.startsWith("N/A")) return null;
	return { binding: entry.binding, bindingType: entry.bindingType || "bind", signature: entry.signature };
}

export function generateTkinterCode(
	widgets: Widget[],
	options: GeneratorOptions,
): string {
	// Backstop: guarantee every widget name is a valid, unique Python identifier
	// so `self.<name>` / derived handler names always compile (covers UI renames,
	// imported and legacy projects).
	widgets = normalizeWidgetNames(widgets);
	const lines: string[] = [];
	const usesPIL = options.icon || widgets.some((w) => w.type === "image");
	const usesFiledialog = widgets.some((w) => w.type === "filepicker");
	const usesColorchooser = widgets.some((w) => w.type === "colorpicker");
	const usesWebbrowser = widgets.some((w) => w.type === "hyperlink") ||
		widgets.some(w => w.events && Object.values(w.events).some(code => code && code.includes("webbrowser")));
	const usesSimpledialog = widgets.some((w) => w.type === "inputdialog");

	// Imports
	lines.push('"""');
	if (usesPIL) {
		lines.push("");
		lines.push("Required libraries:");
		lines.push("pip install pillow");
	}
	lines.push('"""');
	lines.push("# ruff: noqa: F401, E402");
	lines.push("");
	lines.push("import tkinter as tk");
	lines.push("from tkinter import ttk");
	lines.push("from tkinter import messagebox");
	lines.push("import base64");
	lines.push("from io import BytesIO");
	if (usesPIL) {
		lines.push("from PIL import Image, ImageTk");
	}
	if (usesFiledialog) {
		lines.push("from tkinter import filedialog");
	}
	if (usesColorchooser) {
		lines.push("from tkinter import colorchooser");
	}
	if (usesWebbrowser) {
		lines.push("import webbrowser");
	}
	if (usesSimpledialog) {
		lines.push("from tkinter import simpledialog");
	}
	lines.push("");
	lines.push("");

	// Add cross-form imports
	if (options.siblingForms && options.siblingForms.length > 0) {
		lines.push("# Other forms in this project");
		for (const form of options.siblingForms) {
			const moduleName = form.pyFileName.replace(/\.py$/, "");
			lines.push(`from ${moduleName} import ${form.className}`);
		}
		lines.push("");
	}

	// Class definition
	lines.push(`class ${options.className}:`);
	if (options.isMainForm === false) {
		lines.push("    def __init__(self, parent):");
		lines.push("        self.root = tk.Toplevel(parent)");
	} else {
		lines.push("    def __init__(self, root):");
		lines.push("        self.root = root");
	}
	lines.push(`        self.root.title("${escapePyString(options.windowTitle)}")`);
	lines.push(
		`        self.root.geometry("${options.windowSize.width}x${options.windowSize.height}")`,
	);
	lines.push("        self.root.resizable(True, True)");
	lines.push("        ");
	lines.push("        # Initialize variables");

	// Add Icon if present
	if (options.icon) {
		const base64Data = options.icon.split(",")[1] || options.icon;
		lines.push("        # Set Window Icon (including taskbar)");
		lines.push("        try:");
		lines.push("            import ctypes");
		lines.push("            import sys");
		lines.push("            if sys.platform == 'win32':");
		lines.push("                # Fix taskbar icon on Windows");
		lines.push(
			`                ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID('nugenpyforge.app')`,
		);
		lines.push(`            icon_data = """${base64Data}"""`);
		lines.push(
			"            icon_image = Image.open(BytesIO(base64.b64decode(icon_data)))",
		);
		lines.push("            photo = ImageTk.PhotoImage(icon_image)");
		lines.push(
			"            self.root.iconphoto(True, photo)  # True applies to all windows",
		);
		lines.push(
			"            self._icon_photo = photo  # Keep reference to prevent garbage collection",
		);
		lines.push("        except Exception as e:");
		lines.push('            print(f"Failed to set icon: {e}")');
		lines.push("        ");
	}

	// Generate variables for checkboxes and radios
	const checkboxVars = new Set<string>();
	const radioVars = new Set<string>();

	widgets.forEach((widget) => {
		if (widget.type === "checkbox") {
			const varName = (widget.props.variable as string) || `${widget.name}_var`;
			if (!checkboxVars.has(varName)) {
				checkboxVars.add(varName);
				lines.push(`        self.${varName} = tk.BooleanVar()`);
			}
		}
		if (widget.type === "radio") {
			const varName = (widget.props.variable as string) || `${widget.name}_var`;
			if (!radioVars.has(varName)) {
				radioVars.add(varName);
				lines.push(`        self.${varName} = tk.StringVar()`);
			}
		}
		if (widget.type === "toggle" || widget.type === "switch") {
			const varName = (widget.props.variable as string) || `${widget.name}_var`;
			if (!checkboxVars.has(varName)) {
				checkboxVars.add(varName);
				lines.push(`        self.${varName} = tk.BooleanVar()`);
			}
		}
	});

	lines.push("        ");
	lines.push("        # Create widgets");
	lines.push("        self._create_widgets()");
	lines.push("    ");
	lines.push("    def _create_widgets(self):");
	lines.push('        """Create and place all widgets"""');
	lines.push("        # @NgPyForge:widget-begin");

	// Generate widget creation code
	widgets.forEach((widget) => {
		lines.push("        ");
		lines.push(`        # ${widget.name}`);
		lines.push(...generateTkinterWidget(widget));
		// Emit .bind() calls for widget.events using event map lookup
		if (widget.events) {
			Object.keys(widget.events).forEach((handlerName: string) => {
				const info = getTkBindingForHandler(handlerName, widget.name);
				if (!info) return; // Skip unknown or N/A events
				if (info.bindingType === "command") {
					// command= events are set in the widget constructor, not via .bind()
					return;
				}
				// Use .bind() with the correct Tk event string
				if (info.signature.includes("event")) {
					lines.push(`        self.${widget.name}.bind("${info.binding}", self.${handlerName})`);
				} else {
					lines.push(`        self.${widget.name}.bind("${info.binding}", lambda e: self.${handlerName}())`);
				}
			});
		}
	});

	if (widgets.length === 0) {
		lines.push("        pass  # Add your widgets here");
	}

	lines.push("        # @NgPyForge:widget-end");
	lines.push("    ");

	// Generate event handler methods
	// MARKER: everything from here on is in the "user zone" — preserved on widget sync
	lines.push("    # @NgPyForge:user-section");
	lines.push("    # ==========================================");
	lines.push("    # Event Handlers - Implement your logic here");
	lines.push("    # ==========================================");
	lines.push("    ");

	// Collect custom event handlers from widget.events
	const customHandlers = new Map<string, string>(); // handler name -> Python code
	widgets.forEach((widget) => {
		if (widget.events) {
			Object.entries(widget.events).forEach(([eventName, code]) => {
				if (code && code.trim()) {
					customHandlers.set(eventName, code);
				}
			});
		}
	});

	// Collect all event handler names that need stubs
	const commands = new Set<string>();
	widgets.forEach((widget) => {
		const hasEvents = widget.events && Object.keys(widget.events).length > 0;
		const command = widget.props.command as string;
		const hasCommand = command && command.trim();
		if (hasCommand) {
			commands.add(command);
		} else if (hasEvents && ["button", "checkbox", "radio", "toggle", "switch"].includes(widget.type)) {
			// Widget has events defined in Event Editor but no explicit command prop —
			// wire the default handler name so command= has a target
			commands.add(`on_${widget.name}_click`);
		}
		// Basic widgets with NO events AND NO command: skip entirely (no auto-wiring)
		// Specialized widgets always get stubs (their whole purpose is the handler)
		if (!hasEvents && widget.type === "messagebox") {
			commands.add(`on_${widget.name}_click`);
		}
		if (!hasEvents && widget.type === "filepicker") {
			commands.add(`on_${widget.name}_browse`);
		}
		if (!hasEvents && widget.type === "colorpicker") {
			commands.add(`on_${widget.name}_pick`);
		}
		if (!hasEvents && widget.type === "hyperlink") {
			commands.add(`on_${widget.name}_click`);
		}
		if (!hasEvents && widget.type === "timer") {
			commands.add(`on_${widget.name}_tick`);
		}
		if (!hasEvents && widget.type === "toolbar") {
			const toolbarItems = ((widget.props.toolbarItems as string) || "New,Open,Save")
				.split(",").map((s: string) => s.trim()).filter((s: string) => s && s !== "|");
			toolbarItems.forEach((item: string) => {
				commands.add(`on_${widget.name}_${item.toLowerCase().replace(/[^a-z0-9]/g, "_")}`);
			});
		}
		if (!hasEvents && widget.type === "menubar") {
			const menus = ((widget.props.menus as string) || "File,Edit,View,Help")
				.split(",").map((s: string) => s.trim());
			menus.forEach((menu: string) => {
				const menuVar = menu.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "menu";
				commands.add(`on_${widget.name}_${menuVar}_item`);
			});
		}
		if (!hasEvents && widget.type === "inputdialog") {
			const idCmd = (widget.props.command as string) || `${widget.name}_handler`;
			commands.add(idCmd);
		}
		// Add all widget.events handlers to commands set
		if (widget.events) {
			Object.keys(widget.events).forEach((handlerName: string) => {
				commands.add(handlerName);
			});
		}
	});

	// Generate event handlers: use custom code if available, otherwise generate stub
	commands.forEach((command) => {
		if (customHandlers.has(command)) {
			const customCode = customHandlers.get(command)!;
			// Detect whether the stored code already includes a `def` line
			// (prebuilt handlers do; user-typed body-only code does not).
			const hasDefLine = /^\s*(async\s+)?def\s+\w+\s*\(/m.test(customCode);

			if (hasDefLine) {
				// Treat as a complete method — just re-indent to class level
				const codeLines = customCode.split('\n');
				codeLines.forEach((line) => {
					if (line.trim()) {
						lines.push('    ' + line);
					} else {
						lines.push('');
					}
				});
			} else {
				// Body only — wrap in a `def` and indent the body 8 spaces (method body level)
				lines.push(`    def ${command}(self):`);
				const codeLines = customCode.split('\n');
				const nonEmpty = codeLines.filter((l) => l.trim()).length > 0;
				if (nonEmpty) {
					codeLines.forEach((line) => {
						if (line.trim()) {
							lines.push('        ' + line);
						} else {
							lines.push('');
						}
					});
				} else {
					lines.push('        pass');
				}
			}
			lines.push("    ");
		} else {
			// Generate empty stub
			lines.push(`    def ${command}(self):`);
			lines.push('        """');
			lines.push(`        Handle ${command} event`);
			lines.push("        TODO: Implement your logic here");
			lines.push('        """');
			lines.push("        pass");
			lines.push("    ");
		}
	});


	// Main block
	lines.push("");
	lines.push('if __name__ == "__main__":');
	lines.push("    root = tk.Tk()");
	if (options.isMainForm === false) {
		// Hide the empty root window — only the Toplevel form should be visible
		lines.push("    root.withdraw()");
		lines.push(`    app = ${options.className}(root)`);
		lines.push("    # Close the root when the form closes");
		lines.push("    app.root.protocol('WM_DELETE_WINDOW', lambda: (app.root.destroy(), root.destroy()))");
	} else {
		lines.push(`    app = ${options.className}(root)`);
	}
	lines.push("    root.mainloop()");
	lines.push("");

	return lines.join("\n");
}

function generateTkinterWidget(widget: Widget): string[] {
	const lines: string[] = [];
	const props = widget.props;
	const name = widget.name;

	switch (widget.type) {
		case "button":
			// PhotoImage for image property (must be kept alive as instance attribute)
			if (props.image) {
				lines.push(`        self.${name}_img = tk.PhotoImage(file="${escapePyString(props.image as string)}")`);
			}
			lines.push(`        self.${name} = tk.Button(`);
			lines.push(`            self.root,`);
			lines.push(`            text="${escapePyString(props.text as string || "Button")}",`);
			if (isValidColor(props.bgColor) && props.bgColor !== "#3b82f6") {
				lines.push(`            bg="${props.bgColor}",`);
			}
			if (isValidColor(props.fgColor) && props.fgColor !== "#ffffff") {
				lines.push(`            fg="${props.fgColor}",`);
			}
			if (props.font) {
				lines.push(
					`            font=("${escapePyString(props.font as string)}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ', "bold"' : ''}),`,
				);
			}
			if (props.image) {
				lines.push(`            image=self.${name}_img,`);
			}
			const hasCommand = props.command && String(props.command).trim();
			const hasEvents = widget.events && Object.keys(widget.events).length > 0;
			if (hasCommand || hasEvents) {
				const btnCommand = (props.command as string) || `on_${name}_click`;
				lines.push(`            command=self.${btnCommand}`);
			}
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
// AUTO-GENERATED properties
			const buttonGenericProps = generateTkProperties(widget, "            ", ['text', 'font', 'fontSize', 'bgColor', 'fgColor', 'command', 'image']);
			lines.push(...applyTkConfig(name, buttonGenericProps));
						break;

		case "label":
			// PhotoImage for image property (must be kept alive as instance attribute)
			if (props.image) {
				lines.push(`        self.${name}_img = tk.PhotoImage(file="${escapePyString(props.image as string)}")`);
			}
			lines.push(`        self.${name} = tk.Label(`);
			lines.push(`            self.root,`);
			lines.push(`            text="${escapePyString(props.text as string || "Label")}",`);
			if (isValidColor(props.bgColor)) {
				lines.push(`            bg="${props.bgColor}",`);
			}
			if (isValidColor(props.fgColor)) {
				lines.push(`            fg="${props.fgColor}",`);
			}
			if (props.font) {
				lines.push(
					`            font=("${escapePyString(props.font as string)}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ', "bold"' : ''}),`,
				);
			}
			if (props.image) {
				lines.push(`            image=self.${name}_img,`);
			}
			// tk anchor only accepts these values; a foreign value (e.g. a Qt
			// alignment carried over from a framework switch) raises "bad anchor".
			if (props.anchor && ["n","ne","e","se","s","sw","w","nw","center"].includes(String(props.anchor))) {
				lines.push(`            anchor="${props.anchor}"`);
			}
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
// AUTO-GENERATED properties
			const labelGenericProps = generateTkProperties(widget, "            ", ['text', 'font', 'fontSize', 'bgColor', 'fgColor', 'anchor', 'image']);
			lines.push(...applyTkConfig(name, labelGenericProps));
						break;

		case "entry":
			lines.push(`        self.${name} = tk.Entry(`);
			lines.push(`            self.root,`);
			if (props.font) {
				lines.push(
					`            font=("${escapePyString(props.font as string)}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ', "bold"' : ''}),`,
				);
			}
			if (props.show) {
				lines.push(`            show="${escapePyString(props.show as string)}",`);
			}
			if (isValidColor(props.bgColor)) {
				lines.push(`            bg="${props.bgColor}",`);
			}
			if (isValidColor(props.fgColor)) {
				lines.push(`            fg="${props.fgColor}",`);
			}
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			if (props.placeholder) {
				lines.push(
					`        self.${name}.insert(0, "${escapePyString(props.placeholder as string)}")  # Placeholder text`,
				);
			}
// AUTO-GENERATED properties
			const entryGenericProps = generateTkProperties(widget, "            ", ['font', 'fontSize', 'placeholder', 'show']);
			lines.push(...applyTkConfig(name, entryGenericProps));
						break;

		case "frame":
			lines.push(`        self.${name} = tk.Frame(`);
			lines.push(`            self.root,`);
			if (isValidColor(props.bgColor)) {
				lines.push(`            bg="${props.bgColor}",`);
			}
			if (props.relief) {
				lines.push(`            relief="${props.relief}",`);
			}
			if (props.borderWidth) {
				lines.push(`            bd=${props.borderWidth}`);
			}
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
// AUTO-GENERATED properties
			const frameGenericProps = generateTkProperties(widget, "            ", ['bgColor', 'fgColor', 'borderColor', 'relief', 'font', 'fontSize', 'fontWeight']);
			lines.push(...applyTkConfig(name, frameGenericProps));
						break;

		case "checkbox": {
			const cbVarName = (props.variable as string) || `${name}_var`;
			const hasCbCommand = props.command && String(props.command).trim();
			const hasCbEvents = widget.events && Object.keys(widget.events).length > 0;
			lines.push(`        self.${name} = tk.Checkbutton(`);
			lines.push(`            self.root,`);
			lines.push(`            text="${escapePyString(props.text as string || "Checkbox")}",`);
			lines.push(`            variable=self.${cbVarName},`);
			if (hasCbCommand || hasCbEvents) {
				const cbCommand = (props.command as string) || `on_${name}_click`;
				lines.push(`            command=self.${cbCommand}`);
			}
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
// AUTO-GENERATED properties
			const checkboxGenericProps = generateTkProperties(widget, "            ", ['text', 'command', 'variable']);
			lines.push(...applyTkConfig(name, checkboxGenericProps));
						break;
		}

		case "radio": {
			const rbVarName = (props.variable as string) || `${name}_var`;
			const rbValue = (props.value as string) || name;
			const hasRbCommand = props.command && String(props.command).trim();
			const hasRbEvents = widget.events && Object.keys(widget.events).length > 0;
			lines.push(`        self.${name} = tk.Radiobutton(`);
			lines.push(`            self.root,`);
			lines.push(`            text="${escapePyString(props.text as string || "Radio Option")}",`);
			lines.push(`            variable=self.${rbVarName},`);
			lines.push(`            value="${escapePyString(rbValue)}",`);
			if (hasRbCommand || hasRbEvents) {
				const rbCommand = (props.command as string) || `on_${name}_click`;
				lines.push(`            command=self.${rbCommand}`);
			}
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
// AUTO-GENERATED properties
			const radioGenericProps = generateTkProperties(widget, "            ", ['text', 'command', 'variable', 'value']);
			lines.push(...applyTkConfig(name, radioGenericProps));
						break;
		}

		case "combobox":
			const values = Array.isArray(props.values)
				? props.values
				: (typeof props.values === "string"
						? props.values
						: "Option 1,Option 2,Option 3"
					).split(",");
			lines.push(`        self.${name} = ttk.Combobox(`);
			lines.push(`            self.root,`);
			lines.push(`            values=${JSON.stringify(values)},`);
			lines.push(`            state="${props.state || "readonly"}"`);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.current(0)  # Select first item`);
// AUTO-GENERATED properties
			const comboboxGenericProps = generateTkProperties(widget, "            ", ['values', 'state']);
			lines.push(...applyTkConfig(name, comboboxGenericProps, "        ", true));
						break;

		case "textarea":
			lines.push(`        self.${name} = tk.Text(`);
			lines.push(`            self.root,`);
			if (props.font) {
				lines.push(
					`            font=("${escapePyString(props.font as string)}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ', "bold"' : ''}),`,
				);
			}
			if (props.wrap) {
				lines.push(`            wrap="${props.wrap}",`);
			}
			if (isValidColor(props.bgColor)) {
				lines.push(`            bg="${props.bgColor}",`);
			}
			if (isValidColor(props.fgColor)) {
				lines.push(`            fg="${props.fgColor}",`);
			}
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
// AUTO-GENERATED properties
			const textareaGenericProps = generateTkProperties(widget, "            ", ['font', 'fontSize', 'wrap']);
			lines.push(...applyTkConfig(name, textareaGenericProps));
						break;

		case "progressbar":
			lines.push(`        self.${name} = ttk.Progressbar(`);
			lines.push(`            self.root,`);
			lines.push(`            maximum=${props.maximum || 100},`);
			lines.push(`            mode="${props.mode || "determinate"}"`);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        # Set value: self.${name}["value"] = 50`);
// AUTO-GENERATED properties
			const progressbarGenericProps = generateTkProperties(widget, "            ", ['maximum', 'mode']);
			lines.push(...applyTkConfig(name, progressbarGenericProps, "        ", true));
						break;

		case "slider": {
			const sliderOrient = props.orient || "horizontal";
			// tk.Scale requires to > from — order them defensively (a user can set from > to).
			const [sFrom, sTo] = orderRange(props.from, props.to, 0, 100);
			lines.push(`        self.${name} = tk.Scale(`);
			lines.push(`            self.root,`);
			lines.push(`            from_=${sFrom},`);
			lines.push(`            to=${sTo},`);
			lines.push(`            orient="${sliderOrient}"`);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
// AUTO-GENERATED properties
			const sliderGenericProps = generateTkProperties(widget, "            ", ['orient', 'from', 'to']);
			lines.push(...applyTkConfig(name, sliderGenericProps));
						break;
		}

		case "spinbox": {
			// tk.Spinbox requires to > from — order them defensively.
			const [spFrom, spTo] = orderRange(props.from, props.to, 0, 100);
			lines.push(`        self.${name} = tk.Spinbox(`);
			lines.push(`            self.root,`);
			lines.push(`            from_=${spFrom},`);
			lines.push(`            to=${spTo},`);
			lines.push(`            increment=${props.increment || 1}`);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
// AUTO-GENERATED properties
			const spinboxGenericProps = generateTkProperties(widget, "            ", ['from', 'to', 'increment']);
			lines.push(...applyTkConfig(name, spinboxGenericProps));
						break;
		}

		case "listbox":
			const listItems = Array.isArray(props.items)
				? props.items
				: typeof props.items === "string"
					? (props.items as string).split(",")
					: ["Item 1", "Item 2", "Item 3"];
			const selectMode = props.selectMode || "browse";
			lines.push(`        self.${name} = tk.Listbox(`);
			lines.push(`            self.root,`);
			lines.push(`            selectmode="${selectMode}",`);
			if (props.font) {
				lines.push(
					`            font=("${escapePyString(props.font as string)}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ', "bold"' : ''}),`,
				);
			}
			if (isValidColor(props.bgColor)) {
				lines.push(`            bg="${props.bgColor}",`);
			}
			if (isValidColor(props.fgColor)) {
				lines.push(`            fg="${props.fgColor}",`);
			}
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			// Insert items
			listItems.forEach((item: string, index: number) => {
				lines.push(`        self.${name}.insert(${index}, "${escapePyString(item.trim())}")`);
			});
// AUTO-GENERATED properties
			const listboxGenericProps = generateTkProperties(widget, "            ", ['items', 'font', 'fontSize', 'selectMode']);
			lines.push(...applyTkConfig(name, listboxGenericProps));
						break;

		case "canvas":
			lines.push(`        self.${name} = tk.Canvas(`);
			lines.push(`            self.root,`);
			if (isValidColor(props.canvasBgColor)) {
				lines.push(`            bg="${props.canvasBgColor}",`);
			}
			if (props.borderWidth) {
				lines.push(`            highlightthickness=${props.borderWidth},`);
			}
			if (props.borderColor) {
				lines.push(`            highlightbackground="${props.borderColor}"`);
			}
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
// AUTO-GENERATED properties
			const canvasGenericProps = generateTkProperties(widget, "            ", ['canvasBgColor', 'fgColor', 'bgColor', 'borderColor', 'borderWidth', 'font', 'fontSize', 'fontWeight']);
			lines.push(...applyTkConfig(name, canvasGenericProps));
						break;

		case "image":
			// Image widget - generates code to load and display an image
			const imageSrc = (props.imageSrc as string) || "";
			const isBase64 = imageSrc.startsWith("data:");

			lines.push(`        # Load image for ${name}`);
			if (isBase64) {
				// Extract base64 data (remove data:image/xxx;base64, prefix)
				const base64Data = imageSrc.split(",")[1] || "";
				lines.push(`        import base64`);
				lines.push(`        from io import BytesIO`);
				lines.push(`        from PIL import Image, ImageTk`);
				lines.push(
					`        self.${name}_data = base64.b64decode("${base64Data}")`,
				);
				lines.push(
					`        self.${name}_img = Image.open(BytesIO(self.${name}_data))`,
				);
				lines.push(
					`        self.${name}_img = self.${name}_img.resize((${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}), Image.Resampling.LANCZOS)`,
				);
				lines.push(
					`        self.${name}_photo = ImageTk.PhotoImage(self.${name}_img)`,
				);
			} else if (imageSrc) {
				lines.push(`        from PIL import Image, ImageTk`);
				lines.push(`        try:`);
				lines.push(
					`            self.${name}_img = Image.open("${escapePyString(imageSrc)}")`,
				);
				lines.push(
					`            self.${name}_img = self.${name}_img.resize((${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}), Image.Resampling.LANCZOS)`,
				);
				lines.push(
					`            self.${name}_photo = ImageTk.PhotoImage(self.${name}_img)`,
				);
				lines.push(`        except Exception:`);
				lines.push(`            self.${name}_photo = None`);
			} else {
				lines.push(`        self.${name}_photo = None  # No image source specified`);
			}
			lines.push(`        self.${name} = tk.Label(`);
			lines.push(`            self.root,`);
			if (imageSrc) {
				lines.push(`            image=self.${name}_photo,`);
			} else {
				lines.push(`            text="[Image]",`);
			}
			if (isValidColor(props.bgColor)) {
				lines.push(`            bg="${props.bgColor}",`);
			}
			lines.push(`        )`);
			lines.push(
				`        self.${name}.image = self.${name}_photo  # Keep reference`,
			);
			lines.push(generateWidgetLayout(widget, name));
// AUTO-GENERATED properties
			const imageGenericProps = generateTkProperties(widget, "            ", ['imageSrc']);
			lines.push(...applyTkConfig(name, imageGenericProps));
						break;

		case "menubar": {
			const menus = ((props.menus as string) || "File,Edit,View,Help").split(",").map((s) => s.trim());
			lines.push(`        self.${name} = tk.Menu(self.root)`);
			lines.push(`        self.root.config(menu=self.${name})`);
			menus.forEach((menu) => {
				const menuVar = menu.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "menu";
				lines.push(`        self.${name}_${menuVar} = tk.Menu(self.${name}, tearoff=0)`);
				lines.push(`        self.${name}.add_cascade(label="${escapePyString(menu)}", menu=self.${name}_${menuVar})`);
				const menuHandler = `on_${name}_${menuVar}_item`;
				lines.push(`        self.${name}_${menuVar}.add_command(label="Item 1", command=self.${menuHandler})`);
				lines.push(`        self.${name}_${menuVar}.add_command(label="Item 2", command=self.${menuHandler})`);
			});
// AUTO-GENERATED properties
			const menubarGenericProps = generateTkProperties(widget, "            ", ['menus', 'borderColor']);
			lines.push(...applyTkConfig(name, menubarGenericProps));
						break;
		}

		case "treeview": {
			const cols = ((props.columns as string) || "Name,Value,Type").split(",").map((s) => s.trim());
			lines.push(`        self.${name} = ttk.Treeview(`);
			lines.push(`            self.root,`);
			lines.push(`            columns=(${cols.map((c) => `"${escapePyString(c)}"`).join(", ")}),`);
			lines.push(`            show="${props.heading !== false ? "headings" : "tree"}"`);
			lines.push(`        )`);
			cols.forEach((col) => {
				lines.push(`        self.${name}.heading("${escapePyString(col)}", text="${escapePyString(col)}")`);
				lines.push(`        self.${name}.column("${escapePyString(col)}", width=80)`);
			});
			lines.push(generateWidgetLayout(widget, name));
// AUTO-GENERATED properties
			const treeviewGenericProps = generateTkProperties(widget, "            ", ['columns', 'heading']);
			lines.push(...applyTkConfig(name, treeviewGenericProps, "        ", true));
						break;
		}

		case "notebook": {
			const tabs = ((props.tabs as string) || "Tab 1,Tab 2,Tab 3").split(",").map((s) => s.trim());
			lines.push(`        self.${name} = ttk.Notebook(self.root)`);
			tabs.forEach((tab, i) => {
				const tabVar = `${name}_tab_${i}`;
				lines.push(`        self.${tabVar} = tk.Frame(self.${name})`);
				lines.push(`        self.${name}.add(self.${tabVar}, text="${escapePyString(tab)}")`);
			});
			lines.push(generateWidgetLayout(widget, name));
// AUTO-GENERATED properties
			const notebookGenericProps = generateTkProperties(widget, "            ", ['tabs']);
			lines.push(...applyTkConfig(name, notebookGenericProps, "        ", true));
						break;
		}

		case "labelframe":
			lines.push(`        self.${name} = ttk.LabelFrame(`);
			lines.push(`            self.root,`);
			lines.push(`            text="${escapePyString(props.labelText as string || "Group")}"`);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
// AUTO-GENERATED properties
			const labelframeGenericProps = generateTkProperties(widget, "            ", ['labelText', 'font', 'fontSize']);
			lines.push(...applyTkConfig(name, labelframeGenericProps, "        ", true));
						break;

		case "messagebox": {
			const msgType = (props.messageType as string) || "info";
			const msgTitle = (props.messageTitle as string) || "Information";
			const msgText = (props.messageText as string) || "This is a message.";
			const msgCmd = (props.command as string) || `on_${name}_click`;
			lines.push(`        self.${name} = tk.Button(`);
			lines.push(`            self.root,`);
			lines.push(`            text="${escapePyString(props.text as string || "Show Message")}",`);
			if (isValidColor(props.bgColor) && props.bgColor !== "#3b82f6") {
				lines.push(`            bg="${props.bgColor}",`);
			}
			if (isValidColor(props.fgColor) && props.fgColor !== "#ffffff") {
				lines.push(`            fg="${props.fgColor}",`);
			}
			lines.push(`            command=self.${msgCmd}`);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			// Override the event handler with messagebox call
			lines.push(`        # Note: ${msgCmd} shows a ${msgType} dialog`);
			lines.push(`        # messagebox.show${msgType}("${escapePyString(msgTitle)}", "${escapePyString(msgText)}")`);
// AUTO-GENERATED properties
			const messageboxGenericProps = generateTkProperties(widget, "            ", ['text', 'bgColor', 'fgColor', 'command', 'messageType', 'messageTitle', 'messageText']);
			lines.push(...applyTkConfig(name, messageboxGenericProps));
						break;
		}

		case "filepicker": {
			const fpType = (props.filetype as string) || "file";
			lines.push(`        self.${name}_var = tk.StringVar()`);
			lines.push(`        self.${name}_entry = tk.Entry(`);
			lines.push(`            self.root,`);
			lines.push(`            textvariable=self.${name}_var`);
			lines.push(`        )`);
			const entryWidth = Math.round(widget.size.width - 70);
			lines.push(
				`        self.${name}_entry.place(x=${Math.round(widget.position.x)}, y=${Math.round(widget.position.y)}, width=${entryWidth}, height=${Math.round(widget.size.height)})`,
			);
			lines.push(`        self.${name}_btn = tk.Button(`);
			lines.push(`            self.root,`);
			lines.push(`            text="Browse",`);
			lines.push(`            command=self.on_${name}_browse`);
			lines.push(`        )`);
			lines.push(
				`        self.${name}_btn.place(x=${Math.round(widget.position.x + entryWidth + 4)}, y=${Math.round(widget.position.y)}, width=66, height=${Math.round(widget.size.height)})`,
			);
			lines.push(`        self.${name} = self.${name}_entry  # alias for generic property access`);
			lines.push(`        # Note: on_${name}_browse uses filedialog.askopenfilename()`);
			if (fpType === "folder") {
				lines.push(`        # Use filedialog.askdirectory() for folder selection`);
			} else if (fpType === "save") {
				lines.push(`        # Use filedialog.asksaveasfilename() for save dialog`);
			}
// AUTO-GENERATED properties
			const filepickerGenericProps = generateTkProperties(widget, "            ", ['placeholder', 'filetype', 'filetypes', 'font', 'fontSize', 'fontWeight']);
			lines.push(...applyTkConfig(name, filepickerGenericProps));
						break;
		}

		case "scrollframe":
			lines.push(`        # Scrollable frame using Canvas + Scrollbar + Frame`);
			lines.push(`        self.${name}_canvas = tk.Canvas(self.root)`);
			lines.push(`        self.${name}_scrollbar = ttk.Scrollbar(self.root, orient="vertical", command=self.${name}_canvas.yview)`);
			lines.push(`        self.${name} = tk.Frame(self.${name}_canvas)`);
			lines.push(`        self.${name}.bind("<Configure>", lambda e: self.${name}_canvas.configure(scrollregion=self.${name}_canvas.bbox("all")))`);
			lines.push(`        self.${name}_canvas.create_window((0, 0), window=self.${name}, anchor="nw")`);
			lines.push(`        self.${name}_canvas.configure(yscrollcommand=self.${name}_scrollbar.set)`);
			lines.push(
				`        self.${name}_canvas.place(x=${Math.round(widget.position.x)}, y=${Math.round(widget.position.y)}, width=${Math.round(widget.size.width - 16)}, height=${Math.round(widget.size.height)})`,
			);
			lines.push(
				`        self.${name}_scrollbar.place(x=${Math.round(widget.position.x + widget.size.width - 16)}, y=${Math.round(widget.position.y)}, width=16, height=${Math.round(widget.size.height)})`,
			);
// AUTO-GENERATED properties
			const scrollframeGenericProps = generateTkProperties(widget, "            ", ['fgColor', 'font', 'fontSize', 'fontWeight']);
			lines.push(...applyTkConfig(name, scrollframeGenericProps));
						break;

		case "panedwindow": {
			const orient = (props.orientation as string) || "horizontal";
			lines.push(`        self.${name} = ttk.PanedWindow(self.root, orient="${orient}")`);
			lines.push(`        self.${name}_pane1 = tk.Frame(self.${name})`);
			lines.push(`        self.${name}_pane2 = tk.Frame(self.${name})`);
			lines.push(`        self.${name}.add(self.${name}_pane1, weight=1)`);
			lines.push(`        self.${name}.add(self.${name}_pane2, weight=1)`);
			lines.push(generateWidgetLayout(widget, name));
// AUTO-GENERATED properties
			const panedwindowGenericProps = generateTkProperties(widget, "            ", ['orientation', 'orient', 'sashWidth']);
			lines.push(...applyTkConfig(name, panedwindowGenericProps, "        ", true));
						break;
		}

		case "statusbar": {
			const sections = ((props.sections as string) || "Ready").split(",").map((s) => s.trim());
			lines.push(`        self.${name} = tk.Label(`);
			lines.push(`            self.root,`);
			lines.push(`            text="${escapePyString(sections.filter((s) => s !== "|").join("  |  "))}",`);
			lines.push(`            anchor="w",`);
			lines.push(`            relief="${props.relief || "sunken"}",`);
			lines.push(`            bd=1`);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
// AUTO-GENERATED properties
			const statusbarGenericProps = generateTkProperties(widget, "            ", ['sections']);
			lines.push(...applyTkConfig(name, statusbarGenericProps));
						break;
		}

		case "toolbar": {
			const items = ((props.toolbarItems as string) || "New,Open,Save").split(",").map((s) => s.trim());
			lines.push(`        self.${name} = tk.Frame(self.root, bd=1, relief="raised")`);
			lines.push(generateWidgetLayout(widget, name));
			items.forEach((item, i) => {
				if (item === "|") {
					lines.push(`        ttk.Separator(self.${name}, orient="vertical").pack(side="left", fill="y", padx=2, pady=4)`);
				} else {
					const tbHandlerName = `on_${name}_${item.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;
					lines.push(`        tk.Button(self.${name}, text="${escapePyString(item)}", relief="flat", command=self.${tbHandlerName}).pack(side="left", padx=2, pady=2)`);
				}
			});
// AUTO-GENERATED properties
			const toolbarGenericProps = generateTkProperties(widget, "            ", ['toolbarItems', 'tools', 'fgColor', 'font', 'fontSize', 'fontWeight']);
			lines.push(...applyTkConfig(name, toolbarGenericProps));
						break;
		}

		case "datepicker":
			lines.push(`        # Date picker (entry + button)`);
			lines.push(`        self.${name}_var = tk.StringVar()`);
			lines.push(`        self.${name}_entry = tk.Entry(`);
			lines.push(`            self.root,`);
			lines.push(`            textvariable=self.${name}_var`);
			lines.push(`        )`);
			lines.push(
				`        self.${name}_entry.place(x=${Math.round(widget.position.x)}, y=${Math.round(widget.position.y)}, width=${Math.round(widget.size.width - 34)}, height=${Math.round(widget.size.height)})`,
			);
			lines.push(`        self.${name}_btn = tk.Button(`);
			lines.push(`            self.root,`);
			lines.push(`            text="\\u25BC",`);
			lines.push(`            width=2`);
			lines.push(`        )`);
			lines.push(
				`        self.${name}_btn.place(x=${Math.round(widget.position.x + widget.size.width - 30)}, y=${Math.round(widget.position.y)}, width=30, height=${Math.round(widget.size.height)})`,
			);
			lines.push(`        self.${name} = self.${name}_entry  # alias for generic property access`);
			lines.push(`        # Consider using: pip install tkcalendar`);
			lines.push(`        # from tkcalendar import DateEntry`);
// AUTO-GENERATED properties
			const datepickerGenericProps = generateTkProperties(widget, "            ", ['font', 'fontSize', 'dateFormat']);
			lines.push(...applyTkConfig(name, datepickerGenericProps));
						break;

		case "timepicker":
			lines.push(`        # Time picker (entry + spinbox)`);
			lines.push(`        self.${name}_var = tk.StringVar(value="00:00:00")`);
			lines.push(`        self.${name}_entry = tk.Entry(`);
			lines.push(`            self.root,`);
			lines.push(`            textvariable=self.${name}_var,`);
			lines.push(`            justify="center"`);
			lines.push(`        )`);
			lines.push(
				`        self.${name}_entry.place(x=${Math.round(widget.position.x)}, y=${Math.round(widget.position.y)}, width=${Math.round(widget.size.width)}, height=${Math.round(widget.size.height)})`,
			);
			lines.push(`        self.${name} = self.${name}_entry  # alias for generic property access`);
			lines.push(`        # Format: HH:MM:SS for 24-hour or HH:MM AM/PM for 12-hour`);
			lines.push(`        # Bind events for validation if needed`);
// AUTO-GENERATED properties
			const timepickerGenericProps = generateTkProperties(widget, "            ", ['font', 'fontSize', 'dateFormat']);
			lines.push(...applyTkConfig(name, timepickerGenericProps));
						break;

		case "colorpicker":
			lines.push(`        self.${name}_color = "${props.defaultColor || "#3b82f6"}"`);
			lines.push(`        self.${name} = tk.Button(`);
			lines.push(`            self.root,`);
			lines.push(`            text="${escapePyString(props.text as string || "Choose Color")}",`);
			lines.push(`            command=self.on_${name}_pick`);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        # Note: on_${name}_pick uses colorchooser.askcolor()`);
// AUTO-GENERATED properties
			const colorpickerGenericProps = generateTkProperties(widget, "            ", ['text', 'command', 'defaultColor', 'font', 'fontSize', 'fontWeight']);
			lines.push(...applyTkConfig(name, colorpickerGenericProps));
						break;

		case "hyperlink":
			lines.push(`        self.${name} = tk.Label(`);
			lines.push(`            self.root,`);
			lines.push(`            text="${escapePyString(props.text as string || "Click here")}",`);
			lines.push(`            fg="${isValidColor(props.fgColor) ? props.fgColor : "#3b82f6"}",`);
			lines.push(`            cursor="hand2"`);
			lines.push(`        )`);
			lines.push(`        self.${name}.bind("<Button-1>", lambda e: self.on_${name}_click())`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        # Note: on_${name}_click opens webbrowser.open("${escapePyString(props.url as string || "https://example.com")}")`);
// AUTO-GENERATED properties
			const hyperlinkGenericProps = generateTkProperties(widget, "            ", ['url', 'text', 'fgColor', 'font', 'fontSize', 'fontWeight']);
			lines.push(...applyTkConfig(name, hyperlinkGenericProps));
						break;

		case "timer":
			lines.push(`        self.${name}_seconds = 0`);
			lines.push(`        self.${name} = tk.Label(`);
			lines.push(`            self.root,`);
			lines.push(`            text="${escapePyString(props.text as string || "00:00:00")}",`);
			if (props.font) {
				lines.push(`            font=("${escapePyString(props.font as string)}", ${props.fontSize || 16}${props.fontWeight === "bold" ? ', "bold"' : ''}),`);
			}
			if (isValidColor(props.fgColor)) {
				lines.push(`            fg="${props.fgColor}",`);
			}
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        # Call self.on_${name}_tick() to start the timer`);
			lines.push(`        # It uses self.root.after(${props.interval || 1000}, self.on_${name}_tick)`);
// AUTO-GENERATED properties
			const timerGenericProps = generateTkProperties(widget, "            ", ['text', 'font', 'fontSize', 'interval', 'command', 'running']);
			lines.push(...applyTkConfig(name, timerGenericProps));
						break;

		case "led":
			lines.push(`        self.${name} = tk.Canvas(`);
			lines.push(`            self.root,`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			lines.push(`            highlightthickness=0`);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}_color = "${props.ledColor || "#22c55e"}"`);
			lines.push(`        self.${name}_oval = self.${name}.create_oval(`);
			lines.push(`            2, 2, ${Math.round(widget.size.width - 2)}, ${Math.round(widget.size.height - 2)},`);
			lines.push(`            fill=self.${name}_color,`);
			lines.push(`            outline="#d1d5db"`);
			lines.push(`        )`);
// AUTO-GENERATED properties
			const ledGenericProps = generateTkProperties(widget, "            ", ['ledColor', 'on', 'font', 'fontSize', 'fontWeight', 'fgColor', 'bgColor', 'borderColor', 'borderWidth']);
			lines.push(...applyTkConfig(name, ledGenericProps));
						break;

		case "chart":
			lines.push(`        # Chart placeholder - use matplotlib for actual charts`);
			lines.push(`        # pip install matplotlib`);
			lines.push(`        # from matplotlib.backends.backend_tkagg import FigureCanvasTkAgg`);
			lines.push(`        # from matplotlib.figure import Figure`);
			lines.push(`        self.${name} = tk.Canvas(`);
			lines.push(`            self.root,`);
			lines.push(`            bg="${isValidColor(props.bgColor) ? props.bgColor : "#ffffff"}",`);
			lines.push(`            highlightthickness=1,`);
			lines.push(`            highlightbackground="#d1d5db"`);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.create_text(${Math.round(widget.size.width / 2)}, ${Math.round(widget.size.height / 2)}, text="${escapePyString(String(props.chartTitle || "Chart"))} (${escapePyString(String(props.chartType || "bar"))})", fill="#9ca3af")`);
// AUTO-GENERATED properties
			const chartGenericProps = generateTkProperties(widget, "            ", ['bgColor', 'fgColor', 'borderColor', 'borderWidth', 'chartTitle', 'chartType', 'font', 'fontSize', 'fontWeight']);
			lines.push(...applyTkConfig(name, chartGenericProps));
						break;

		case "separator":
			const orientation = props.orientation || "horizontal";
			lines.push(`        self.${name} = ttk.Separator(`);
			lines.push(`            self.root,`);
			lines.push(`            orient="${orientation}"`);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
// AUTO-GENERATED properties
			const separatorGenericProps = generateTkProperties(widget, "            ", ['orientation', 'font', 'fontSize', 'fontWeight']);
			lines.push(...applyTkConfig(name, separatorGenericProps, "        ", true));
						break;

		case "activityindicator":
			lines.push(`        # Activity Indicator (indeterminate progress bar)`);
			lines.push(`        self.${name} = ttk.Progressbar(`);
			lines.push(`            self.root,`);
			lines.push(`            mode="indeterminate",`);
			lines.push(`            length=${widget.size?.width || 200}`);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			if (props.running !== false) {
				lines.push(`        self.${name}.start(50)  # Start animation, 50ms interval`);
			}
			{
				const aiGenericProps = generateTkProperties(widget, "            ", ['running', 'font', 'fontSize', 'fontWeight']);
				lines.push(...applyTkConfig(name, aiGenericProps, "        ", true));
			}
			break;

		case "table":
			{
				const tableCols = ((props.columns as string) || "Name,Value").split(",").map((s: string) => s.trim()).filter(Boolean);
				lines.push(`        # Table (Treeview in table mode)`);
				lines.push(`        self.${name} = ttk.Treeview(`);
				lines.push(`            self.root,`);
				lines.push(`            columns=(${tableCols.map((c: string) => `"${escapePyString(c)}"`).join(", ")}),`);
				lines.push(`            show="headings"`);
				lines.push(`        )`);
				tableCols.forEach((col: string) => {
					lines.push(`        self.${name}.heading("${escapePyString(col)}", text="${escapePyString(col)}")`);
					lines.push(`        self.${name}.column("${escapePyString(col)}", width=100)`);
				});
				lines.push(generateWidgetLayout(widget, name));
				const tableGenericProps = generateTkProperties(widget, "            ", ['columns', 'heading', 'font', 'fontSize', 'fontWeight']);
				lines.push(...applyTkConfig(name, tableGenericProps, "        ", true));
			}
			break;

		case "webview":
			lines.push(`        # WebView placeholder - use tkinterweb: pip install tkinterweb`);
			lines.push(`        # from tkinterweb import HtmlFrame`);
			lines.push(`        # self.${name} = HtmlFrame(self.root, horizontal_scrollbar="auto")`);
			lines.push(`        # self.${name}.load_url("${escapePyString(props.url as string || "https://www.example.com")}")`);
			lines.push(`        self.${name} = tk.Frame(`);
			lines.push(`            self.root,`);
			lines.push(`            bg="#f0f0f0",`);
			lines.push(`            relief="sunken",`);
			lines.push(`            bd=1`);
			lines.push(`        )`);
			lines.push(`        tk.Label(self.${name}, text="WebView: ${escapePyString(props.url as string || "https://example.com")}", bg="#f0f0f0").pack(pady=10)`);
			lines.push(generateWidgetLayout(widget, name));
			{
				const wvGenericProps = generateTkProperties(widget, "            ", ['url', 'font', 'fontSize', 'fontWeight', 'fgColor']);
				lines.push(...applyTkConfig(name, wvGenericProps));
			}
			break;

		case "calendar":
			lines.push(`        # Calendar - use tkcalendar: pip install tkcalendar`);
			lines.push(`        # from tkcalendar import Calendar`);
			lines.push(`        # self.${name} = Calendar(self.root, selectmode="day")`);
			lines.push(`        self.${name}_var = tk.StringVar()`);
			lines.push(`        self.${name} = ttk.Frame(self.root, relief="sunken", borderwidth=1)`);
			lines.push(`        tk.Label(self.${name}, text="📅 Calendar (install tkcalendar)").pack(pady=4)`);
			lines.push(`        tk.Label(self.${name}, text="pip install tkcalendar", font=("Arial", 8), fg="#666").pack()`);
			lines.push(generateWidgetLayout(widget, name));
			{
				const calGenericProps = generateTkProperties(widget, "            ", ['dateFormat', 'font', 'fontSize', 'fontWeight']);
				lines.push(...applyTkConfig(name, calGenericProps, "        ", true));
			}
			break;

		case "toggle":
		case "switch": {
			const tglVarName = (props.variable as string) || `${name}_var`;
			const hasTglCommand = props.command && String(props.command).trim();
			const hasTglEvents = widget.events && Object.keys(widget.events).length > 0;
			lines.push(`        self.${name} = tk.Checkbutton(`);
			lines.push(`            self.root,`);
			lines.push(`            text="${escapePyString(props.text as string || "")}",`);
			lines.push(`            variable=self.${tglVarName},`);
			if (props.font && props.font !== "Default") {
				lines.push(
					`            font=("${escapePyString(props.font as string)}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ', "bold"' : ''}),`,
				);
			}
			if (isValidColor(props.bgColor)) {
				lines.push(`            bg="${props.bgColor}",`);
			}
			if (isValidColor(props.fgColor)) {
				lines.push(`            fg="${props.fgColor}",`);
			}
			if (props.selectcolor) {
				lines.push(`            selectcolor="${props.selectcolor}",`);
			}
			if (hasTglCommand || hasTglEvents) {
				const tglCommand = (props.command as string) || `on_${name}_click`;
				lines.push(`            command=self.${tglCommand}`);
			}
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			// AUTO-GENERATED properties
			const toggleGenericProps = generateTkProperties(widget, "            ", ['text', 'font', 'fontSize', 'fontWeight', 'bgColor', 'fgColor', 'command', 'variable', 'selectcolor']);
			lines.push(...applyTkConfig(name, toggleGenericProps));
			break;
		}

		case "optionmenu": {
			const omChoices = String(props.values || "Option 1,Option 2,Option 3").split(",").map((s: string) => s.trim());
			const omSelected = String(props.selected || omChoices[0] || "Option 1");
			lines.push(`        self.${name}_var = tk.StringVar()`);
			lines.push(`        self.${name}_var.set("${escapePyString(omSelected)}")`);
			lines.push(`        self.${name} = tk.OptionMenu(self.root, self.${name}_var, ${omChoices.map((c: string) => `"${escapePyString(c)}"`).join(", ")})`);
			lines.push(generateWidgetLayout(widget, name));
			break;
		}

		case "passwordinput": {
			lines.push(`        self.${name} = ttk.Entry(self.root, show="*")`);
			if (props.placeholder) {
				lines.push(`        # Placeholder: "${escapePyString(props.placeholder as string)}"`);
			}
			lines.push(generateWidgetLayout(widget, name));
			const passGenericProps = generateTkProperties(widget, "        ", ['placeholder', 'font', 'fontSize', 'fontWeight']);
			lines.push(...applyTkConfig(name, passGenericProps, "        ", true));
			break;
		}

		case "scrollbar": {
			const sbOrient = (props.orientation === "horizontal") ? "tk.HORIZONTAL" : "tk.VERTICAL";
			lines.push(`        self.${name} = ttk.Scrollbar(self.root, orient=${sbOrient})`);
			lines.push(generateWidgetLayout(widget, name));
			break;
		}

		case "doublespinbox": {
			const dsbFrom = props.from ?? 0;
			const dsbTo = props.to ?? 99.99;
			const dsbStep = props.singleStep ?? 0.1;
			const dsbDec = props.decimals ?? 2;
			lines.push(`        self.${name} = ttk.Spinbox(self.root, from_=${dsbFrom}, to=${dsbTo}, increment=${dsbStep}, format="%.${dsbDec}f")`);
			lines.push(generateWidgetLayout(widget, name));
			break;
		}

		case "inputdialog": {
			const idLabel = String(props.text || "Ask Input...");
			const idTitle = String(props.title || "Input");
			const idPrompt = String(props.prompt || "Enter a value:");
			const idDefault = String(props.defaultValue || "");
			const idCommand = (props.command as string) || `${name}_handler`;
			lines.push(`        self.${name} = ttk.Button(self.root, text="${escapePyString(idLabel)}", command=self.${idCommand})`);
			lines.push(generateWidgetLayout(widget, name));
			break;
		}

		default:
			lines.push(`        # WARNING: Widget type '${widget.type}' is not supported by Tkinter`);
	}

	return lines;
}
