// CustomTkinter code generator
import { Widget, GeneratorOptions } from "@/lib/types";
import { generateGenericParameters, escapePyString } from "./propertyFormatter";
import type { SpecialCasesMap } from "./propertyFormatter";
import { ctkEventMap } from "@/lib/events/customtkinter-events";

/** Check if a color value is valid (not transparent or empty) */
function isValidColor(color: unknown): color is string {
	return typeof color === 'string' && color !== '' && color !== 'transparent';
}

/**
 * Property name mappings for CustomTkinter
 * Maps generic property names to CTk-specific names
 */
const CTK_PROPERTY_MAP: Record<string, string> = {
	bgColor: "fg_color",
	fgColor: "text_color",
	backgroundColor: "fg_color",
	foregroundColor: "text_color",
	textColor: "text_color",
	borderColor: "border_color",
	borderWidth: "border_width",
	placeholder: "placeholder_text",
};

/**
 * Generate CustomTkinter widget properties using generic system
 */
function generateCTkProperties(
	widget: Widget,
	indent: string,
	specialCases: string[]
): string[] {
	const lines: string[] = [];
	const genericParams = generateGenericParameters(widget, 'customtkinter', {
		[widget.type]: specialCases
	});

	// Convert to CustomTkinter format and map property names
	genericParams.forEach(param => {
		const eqIdx = param.indexOf('=');
		if (eqIdx === -1) return;
		const key = param.substring(0, eqIdx);
		const value = param.substring(eqIdx + 1);
		const ctkKey = CTK_PROPERTY_MAP[key] || key;
		lines.push(`${indent}${ctkKey}=${value},`);
	});

	return lines;
}

/**
 * Generate layout code for a widget based on its layout type
 *
 * IMPORTANT: CustomTkinter requires width/height to be passed to the widget constructor,
 * NOT to the .place() method. Only x and y are allowed in .place()
 */
function generateWidgetLayout(widget: Widget, widgetName: string): string {
	const { layout } = widget;

	if (layout.type === "place") {
		const options: string[] = [];
		options.push(`x=${Math.round(layout.x)}`);
		options.push(`y=${Math.round(layout.y)}`);
		// CustomTkinter does NOT allow width/height in .place() - they must be in constructor
		// if (layout.width) options.push(`width=${layout.width}`);
		// if (layout.height) options.push(`height=${layout.height}`);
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
 * Look up the correct CTk event binding for a handler name.
 */
function getCTkBindingForHandler(
	handlerName: string,
	widgetName: string
): { binding: string; bindingType: string; signature: string } | null {
	const suffix = handlerName.replace(`on_${widgetName}_`, '');
	const key = `on_${suffix}`;
	const entry = ctkEventMap[key];
	if (!entry) return null;
	if (entry.binding.startsWith("N/A")) return null;
	return { binding: entry.binding, bindingType: entry.bindingType || "bind", signature: entry.signature };
}

export function generateCustomTkinterCode(
	widgets: Widget[],
	options: GeneratorOptions,
): string {
	const lines: string[] = [];
	const usesPIL = options.icon || widgets.some((w) => w.type === "image" || (w.props.image && typeof w.props.image === 'string' && w.props.image !== ''));
	const usesFiledialog = widgets.some((w) => w.type === "filepicker");
	const usesColorchooser = widgets.some((w) => w.type === "colorpicker");
	const usesWebbrowser = widgets.some((w) => w.type === "hyperlink") ||
		widgets.some(w => w.events && Object.values(w.events).some(code => code && code.includes("webbrowser")));

	// Imports
	lines.push('"""');
	lines.push("CustomTkinter is a modern UI library for Python.");
	lines.push("Install it with: pip install customtkinter");
	lines.push("Documentation: https://customtkinter.tomschimansky.com/");
	if (usesPIL) {
		lines.push("");
		lines.push(
			"Check that Pillow is installed (usually comes with customtkinter):",
		);
		lines.push("pip install pillow");
	}
	lines.push('"""');
	lines.push("# ruff: noqa: F401, E402");
	lines.push("");
	lines.push("import customtkinter as ctk");
	lines.push("import tkinter as tk");
	if (usesPIL) {
		lines.push("from PIL import Image");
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
	lines.push("from tkinter import ttk");
	lines.push("from tkinter import messagebox");
	lines.push("");
	lines.push("# Set appearance mode and default color theme");
	lines.push(
		'ctk.set_appearance_mode("System")  # Modes: "System", "Dark", "Light"',
	);
	lines.push(
		'ctk.set_default_color_theme("blue")  # Themes: "blue", "green", "dark-blue"',
	);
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
	if (options.isMainForm === false) {
		lines.push(`class ${options.className}(ctk.CTkToplevel):`);
		lines.push("    def __init__(self, parent=None):");
		lines.push("        super().__init__(parent)");
	} else {
		lines.push(`class ${options.className}(ctk.CTk):`);
		lines.push("    def __init__(self):");
		lines.push("        super().__init__()");
	}
	lines.push(`        self.title("${escapePyString(options.windowTitle)}")`);
	lines.push(
		`        self.geometry("${options.windowSize.width}x${options.windowSize.height}")`,
	);
	lines.push("        ");

	// Add Icon if present
	if (options.icon) {
		const base64Data = options.icon.split(",")[1] || options.icon;
		lines.push("        # Set Window Icon (including taskbar)");
		lines.push("        try:");
		lines.push("            import ctypes");
		lines.push("            import sys");
		lines.push("            import base64");
		lines.push("            from io import BytesIO");
		lines.push("            from PIL import Image, ImageTk");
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
			"            self.iconphoto(True, photo)  # True applies to all windows",
		);
		lines.push(
			"            self._icon_photo = photo  # Keep reference to prevent garbage collection",
		);
		lines.push("        except Exception as e:");
		lines.push('            print(f"Failed to set icon: {e}")');
		lines.push("        ");
	}

	lines.push("        # Initialize variables");

	// Generate variables for checkboxes, toggles, and radios
	const checkboxVars = new Set<string>();
	const toggleVars = new Set<string>();
	const radioVars = new Set<string>();

	widgets.forEach((widget) => {
		if (widget.type === "checkbox") {
			const varName = (widget.props.variable as string) || `${widget.name}_var`;
			if (!checkboxVars.has(varName)) {
				checkboxVars.add(varName);
				lines.push(`        self.${varName} = ctk.BooleanVar()`);
			}
		}
		if (widget.type === "toggle" || widget.type === "switch") {
			const varName = (widget.props.variable as string) || `${widget.name}_var`;
			if (!toggleVars.has(varName)) {
				toggleVars.add(varName);
				lines.push(`        self.${varName} = ctk.BooleanVar()`);
			}
		}
		if (widget.type === "radio") {
			const varName = (widget.props.variable as string) || `${widget.name}_var`;
			if (!radioVars.has(varName)) {
				radioVars.add(varName);
				lines.push(`        self.${varName} = ctk.StringVar()`);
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
		lines.push(...generateCustomTkinterWidget(widget));
		// Emit bind calls for widget.events using event map lookup
		if (widget.events) {
			Object.keys(widget.events).forEach((handlerName: string) => {
				const info = getCTkBindingForHandler(handlerName, widget.name);
				if (!info) return; // Skip unknown or N/A events
				if (info.bindingType === "command") {
					// command= events are set in the widget constructor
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
		} else if (hasEvents && ["button", "checkbox", "radio", "switch"].includes(widget.type)) {
			// Widget has events defined in Event Editor but no explicit command prop —
			// wire the default handler name so command= has a target
			commands.add(`on_${widget.name}_click`);
		} else if (hasEvents && widget.type === "toggle") {
			commands.add(`on_${widget.name}_toggle`);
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
		if (!hasEvents && widget.type === "datepicker") {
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
				// Use event=None so the same handler works for both command= and .bind() callbacks
				lines.push(`    def ${command}(self, event=None):`);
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
			// Generate empty stub — event=None so it works for both command= and .bind() callbacks
			lines.push(`    def ${command}(self, event=None):`);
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
	if (options.isMainForm === false) {
		// CTkToplevel needs a hidden CTk root to exist
		lines.push("    _root = ctk.CTk()");
		lines.push("    _root.withdraw()");
		lines.push(`    app = ${options.className}()`);
		lines.push("    app.protocol('WM_DELETE_WINDOW', lambda: (_root.destroy()))");
		lines.push("    _root.mainloop()");
	} else {
		lines.push(`    app = ${options.className}()`);
		lines.push("    app.mainloop()");
	}
	lines.push("");

	return lines.join("\n");
}

function generateCustomTkinterWidget(widget: Widget): string[] {
	const lines: string[] = [];
	const props = widget.props;
	const name = widget.name;

	switch (widget.type) {
		case "button":
			// CTkImage for image property
			if (props.image && typeof props.image === 'string' && props.image !== '') {
				lines.push(`        self.${name}_img = ctk.CTkImage(light_image=Image.open("${escapePyString(props.image as string)}"), size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}))`);
			}
			lines.push(`        self.${name} = ctk.CTkButton(`);
			lines.push(`            self,`);
			// Special case: text is required parameter
			lines.push(`            text="${escapePyString(props.text as string || "Button")}",`);
			// Size properties (always needed)
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			if (props.font && props.font !== "Default") {
				lines.push(`            font=("${escapePyString(props.font as string)}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ', "bold"' : ''}),`);
			}
			if (isValidColor(props.bgColor) && props.bgColor !== "#3b82f6") {
				lines.push(`            fg_color="${props.bgColor}",`);
			}
			if (isValidColor(props.fgColor) && props.fgColor !== "#ffffff") {
				lines.push(`            text_color="${props.fgColor}",`);
			}
			if (props.image && typeof props.image === 'string' && props.image !== '') {
				lines.push(`            image=self.${name}_img,`);
			}
			// Generic properties (AUTO-GENERATED)
			const buttonGenericProps = generateCTkProperties(widget, "            ", [
				'text', 'width', 'height', 'command', 'font', 'fontSize', 'fontWeight', 'bgColor', 'fgColor', 'image'
			]);
			lines.push(...buttonGenericProps);
			const hasBtnCommand = props.command && String(props.command).trim();
			const hasBtnEvents = widget.events && Object.keys(widget.events).length > 0;
			if (hasBtnCommand || hasBtnEvents) {
				const btnCommand = (props.command as string) || `on_${name}_click`;
				lines.push(`            command=self.${btnCommand}`);
			}
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			break;

		case "label":
			// CTkImage for image property
			if (props.image && typeof props.image === 'string' && props.image !== '') {
				lines.push(`        self.${name}_img = ctk.CTkImage(light_image=Image.open("${escapePyString(props.image as string)}"), size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}))`);
			}
			lines.push(`        self.${name} = ctk.CTkLabel(`);
			lines.push(`            self,`);
			lines.push(`            text="${escapePyString(props.text as string || "Label")}",`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			if (props.font && props.font !== "Default") {
				lines.push(`            font=("${escapePyString(props.font as string)}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ', "bold"' : ''}),`);
			}
			if (isValidColor(props.bgColor)) {
				lines.push(`            fg_color="${props.bgColor}",`);
			}
			if (isValidColor(props.fgColor)) {
				lines.push(`            text_color="${props.fgColor}",`);
			}
			if (props.image && typeof props.image === 'string' && props.image !== '') {
				lines.push(`            image=self.${name}_img,`);
			}
			// AUTO-GENERATED properties
			const labelGenericProps = generateCTkProperties(widget, "            ", ['text', 'width', 'height', 'font', 'fontSize', 'fontWeight', 'bgColor', 'fgColor', 'image']);
			lines.push(...labelGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			break;

		case "entry":
			lines.push(`        self.${name} = ctk.CTkEntry(`);
			lines.push(`            self,`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			if (props.font && props.font !== "Default") {
				lines.push(`            font=("${escapePyString(props.font as string)}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ', "bold"' : ''}),`);
			}
			if (isValidColor(props.bgColor)) {
				lines.push(`            fg_color="${props.bgColor}",`);
			}
			if (isValidColor(props.fgColor)) {
				lines.push(`            text_color="${props.fgColor}",`);
			}
			// AUTO-GENERATED properties
			const entryGenericProps = generateCTkProperties(widget, "            ", ['width', 'height', 'font', 'fontSize', 'fontWeight', 'bgColor', 'fgColor']);
			lines.push(...entryGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			break;

		case "frame":
			lines.push(`        self.${name} = ctk.CTkFrame(`);
			lines.push(`            self,`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			if (isValidColor(props.bgColor)) {
				lines.push(`            fg_color="${props.bgColor}",`);
			}
			// AUTO-GENERATED properties
			const frameGenericProps = generateCTkProperties(widget, "            ", ['width', 'height', 'bgColor', 'fgColor']);
			lines.push(...frameGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			break;

		case "checkbox": {
			const cbVarName = (props.variable as string) || `${name}_var`;
			const hasCbCommand = props.command && String(props.command).trim();
			const hasCbEvents = widget.events && Object.keys(widget.events).length > 0;
			lines.push(`        self.${name} = ctk.CTkCheckBox(`);
			lines.push(`            self,`);
			lines.push(`            text="${escapePyString(props.text as string || "Checkbox")}",`);
			lines.push(`            variable=self.${cbVarName},`);
			if (props.font && props.font !== "Default") {
				lines.push(`            font=("${escapePyString(props.font as string)}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ', "bold"' : ''}),`);
			}
			if (isValidColor(props.bgColor)) {
				lines.push(`            fg_color="${props.bgColor}",`);
			}
			if (isValidColor(props.fgColor)) {
				lines.push(`            text_color="${props.fgColor}",`);
			}
			// AUTO-GENERATED properties
			const checkboxGenericProps = generateCTkProperties(widget, "            ", ['text', 'variable', 'command', 'font', 'fontSize', 'fontWeight', 'bgColor', 'fgColor']);
			lines.push(...checkboxGenericProps);
			if (hasCbCommand || hasCbEvents) {
				const cbCommand = (props.command as string) || `on_${name}_click`;
				lines.push(`            command=self.${cbCommand}`);
			}
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			break;
		}

		case "toggle": {
			const toggleVarName = (props.variable as string) || `${name}_var`;
			const hasToggleCommand = props.command && String(props.command).trim();
			const hasToggleEvents = widget.events && Object.keys(widget.events).length > 0;
			lines.push(`        self.${name} = ctk.CTkSwitch(`);
			lines.push(`            self,`);
			lines.push(`            text="${escapePyString(props.text as string || "")}",`);
			lines.push(`            variable=self.${toggleVarName},`);
			if (props.font && props.font !== "Default") {
				lines.push(`            font=("${escapePyString(props.font as string)}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ', "bold"' : ''}),`);
			}
			if (isValidColor(props.bgColor)) {
				lines.push(`            fg_color="${props.bgColor}",`);
			}
			if (isValidColor(props.fgColor)) {
				lines.push(`            text_color="${props.fgColor}",`);
			}
			// AUTO-GENERATED properties
			const toggleGenericProps = generateCTkProperties(widget, "            ", ['text', 'variable', 'command', 'font', 'fontSize', 'fontWeight', 'bgColor', 'fgColor']);
			lines.push(...toggleGenericProps);
			if (hasToggleCommand || hasToggleEvents) {
				const toggleCommand = (props.command as string) || `on_${name}_toggle`;
				lines.push(`            command=self.${toggleCommand}`);
			}
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			break;
		}

		case "switch": {
			const swVarName = (props.variable as string) || `${name}_var`;
			const hasSwCommand = props.command && String(props.command).trim();
			const hasSwEvents = widget.events && Object.keys(widget.events).length > 0;
			lines.push(`        self.${name} = ctk.CTkSwitch(`);
			lines.push(`            self,`);
			lines.push(`            text="${escapePyString(props.text as string || "")}",`);
			lines.push(`            variable=self.${swVarName},`);
			if (props.font && props.font !== "Default") {
				lines.push(`            font=("${escapePyString(props.font as string)}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ', "bold"' : ''}),`);
			}
			if (isValidColor(props.bgColor)) {
				lines.push(`            fg_color="${props.bgColor}",`);
			}
			if (isValidColor(props.fgColor)) {
				lines.push(`            text_color="${props.fgColor}",`);
			}
			// AUTO-GENERATED properties
			const switchGenericProps = generateCTkProperties(widget, "            ", ['text', 'variable', 'command', 'font', 'fontSize', 'fontWeight', 'bgColor', 'fgColor']);
			lines.push(...switchGenericProps);
			if (hasSwCommand || hasSwEvents) {
				const swCommand = (props.command as string) || `on_${name}_click`;
				lines.push(`            command=self.${swCommand}`);
			}
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			break;
		}

		case "radio": {
			const rbVarName = (props.variable as string) || `${name}_var`;
			const rbValue = (props.value as string) || name;
			const hasRbCommand = props.command && String(props.command).trim();
			const hasRbEvents = widget.events && Object.keys(widget.events).length > 0;
			lines.push(`        self.${name} = ctk.CTkRadioButton(`);
			lines.push(`            self,`);
			lines.push(`            text="${escapePyString(props.text as string || "Radio Option")}",`);
			lines.push(`            variable=self.${rbVarName},`);
			lines.push(`            value="${escapePyString(rbValue)}",`);
			if (props.font && props.font !== "Default") {
				lines.push(`            font=("${escapePyString(props.font as string)}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ', "bold"' : ''}),`);
			}
			if (isValidColor(props.bgColor)) {
				lines.push(`            fg_color="${props.bgColor}",`);
			}
			if (isValidColor(props.fgColor)) {
				lines.push(`            text_color="${props.fgColor}",`);
			}
			// AUTO-GENERATED properties
			const radioGenericProps = generateCTkProperties(widget, "            ", ['text', 'variable', 'value', 'command', 'font', 'fontSize', 'fontWeight', 'bgColor', 'fgColor']);
			lines.push(...radioGenericProps);
			if (hasRbCommand || hasRbEvents) {
				const rbCommand = (props.command as string) || `on_${name}_click`;
				lines.push(`            command=self.${rbCommand}`);
			}
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			break;
		}

		case "combobox":
			const values = Array.isArray(props.values)
				? props.values
				: (typeof props.values === "string"
						? props.values
						: "Option 1,Option 2,Option 3"
					).split(",");
			lines.push(`        self.${name} = ctk.CTkComboBox(`);
			lines.push(`            self,`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			lines.push(`            values=${JSON.stringify(values)},`);
			const cbState = props.state === "disabled" ? "disabled" : "normal";
			lines.push(`            state="${cbState}",`);
			if (props.font && props.font !== "Default") {
				lines.push(`            font=("${escapePyString(props.font as string)}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ', "bold"' : ''}),`);
			}
			if (isValidColor(props.bgColor)) {
				lines.push(`            fg_color="${props.bgColor}",`);
			}
			if (isValidColor(props.fgColor)) {
				lines.push(`            text_color="${props.fgColor}",`);
			}
			// AUTO-GENERATED properties
			const comboboxGenericProps = generateCTkProperties(widget, "            ", ['width', 'height', 'values', 'state', 'font', 'fontSize', 'fontWeight', 'bgColor', 'fgColor']);
			lines.push(...comboboxGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(
				`        self.${name}.set("${escapePyString(values[0])}")  # Set initial value`,
			);
			break;

		case "textarea":
			lines.push(`        self.${name} = ctk.CTkTextbox(`);
			lines.push(`            self,`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			if (props.font && props.font !== "Default") {
				lines.push(`            font=("${escapePyString(props.font as string)}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ', "bold"' : ''}),`);
			}
			if (isValidColor(props.bgColor)) {
				lines.push(`            fg_color="${props.bgColor}",`);
			}
			if (isValidColor(props.fgColor)) {
				lines.push(`            text_color="${props.fgColor}",`);
			}
			// AUTO-GENERATED properties
			const textareaGenericProps = generateCTkProperties(widget, "            ", ['width', 'height', 'font', 'fontSize', 'fontWeight', 'bgColor', 'fgColor']);
			lines.push(...textareaGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			break;

		case "progressbar":
			lines.push(`        self.${name} = ctk.CTkProgressBar(`);
			lines.push(`            self,`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			if (isValidColor(props.bgColor)) {
				lines.push(`            fg_color="${props.bgColor}",`);
			}
			// AUTO-GENERATED properties
			const progressbarGenericProps = generateCTkProperties(widget, "            ", ['width', 'height', 'mode', 'maximum', 'bgColor', 'fgColor']); // maximum not supported in CTkProgressBar
			lines.push(...progressbarGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			if (props.mode === "indeterminate") {
				lines.push(`        self.${name}.configure(mode="indeterminate")`);
				lines.push(`        self.${name}.start()`);
			} else {
				lines.push(`        # Set value: self.${name}.set(0.5)  # 0.0 to 1.0`);
			}
			break;

		case "slider":
			const ctkSliderOrient = props.orient === "vertical" ? "vertical" : "horizontal";
			lines.push(`        self.${name} = ctk.CTkSlider(`);
			lines.push(`            self,`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			lines.push(`            from_=${props.from || 0},`);
			lines.push(`            to=${props.to || 100},`);
			lines.push(`            orientation="${ctkSliderOrient}",`);
			if (isValidColor(props.bgColor)) {
				lines.push(`            fg_color="${props.bgColor}",`);
			}
			// AUTO-GENERATED properties
			const sliderGenericProps = generateCTkProperties(widget, "            ", ['width', 'height', 'from', 'to', 'orient', 'orientation', 'bgColor', 'fgColor']);
			lines.push(...sliderGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			break;

		case "spinbox":
			// CustomTkinter doesn't have a native spinbox, use CTkEntry with buttons
			lines.push(`        # CustomTkinter doesn't have native Spinbox - using Entry`);
			lines.push(`        self.${name} = ctk.CTkEntry(`);
			lines.push(`            self,`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			lines.push(`            placeholder_text="${props.from || 0}",`);
		// AUTO-GENERATED properties (excluding special cases)
		const spinboxGenericProps = generateCTkProperties(widget, "            ", ['width', 'height', 'from', 'to', 'increment']);
		lines.push(...spinboxGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.insert(0, "${escapePyString(String(props.from || 0))}")`);
			break;

		case "listbox":
			// Note: CustomTkinter doesn't have a native Listbox widget
			// Using a scrollable frame with labels as an alternative
			const ctkListItems = Array.isArray(props.items)
				? props.items
				: typeof props.items === "string"
					? (props.items as string).split(",")
					: ["Item 1", "Item 2", "Item 3"];
			lines.push(
				`        # CustomTkinter doesn't have native Listbox - using scrollable frame`,
			);
			lines.push(`        self.${name}_frame = ctk.CTkScrollableFrame(`);
			lines.push(`            self,`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
		// AUTO-GENERATED properties (excluding special cases)
		const listboxGenericProps = generateCTkProperties(widget, "            ", ['width', 'height', 'items', 'selectMode', 'selectmode', 'values', 'columns', 'headings', 'multiple_select', 'fgColor']);
		lines.push(...listboxGenericProps);
			lines.push(`        )`);
			lines.push(
				`        self.${name}_frame.place(x=${Math.round(widget.position.x)}, y=${Math.round(widget.position.y)})`,
			);
			lines.push(`        self.${name} = self.${name}_frame  # alias for event binding`);
			lines.push(`        self.${name}_items = []`);
			ctkListItems.forEach((item: string, index: number) => {
				lines.push(
					`        self.${name}_item_${index} = ctk.CTkLabel(self.${name}_frame, text="${escapePyString(item.trim())}")`,
				);
				lines.push(
					`        self.${name}_item_${index}.pack(fill="x", padx=5, pady=2)`,
				);
				lines.push(
					`        self.${name}_items.append(self.${name}_item_${index})`,
				);
			});
			break;

		case "canvas":
			// CustomTkinter doesn't have a native canvas, use tkinter's Canvas
			lines.push(
				`        # Note: Using tkinter Canvas as CustomTkinter doesn't have a native Canvas`,
			);
			lines.push(`        self.${name} = tk.Canvas(`);
			lines.push(`            self,`);
			if (typeof props.canvasBgColor === 'string' && props.canvasBgColor && props.canvasBgColor !== 'transparent') {
				lines.push(`            bg="${props.canvasBgColor}",`);
			}
			if (props.borderWidth) {
				lines.push(`            highlightthickness=${props.borderWidth},`);
			}
			if (props.borderColor) {
				lines.push(`            highlightbackground="${props.borderColor}",`);
			}
			// AUTO-GENERATED properties (excluding special cases handled above)
			const canvasGenericProps = generateCTkProperties(widget, "            ", ['canvasBgColor', 'borderWidth', 'borderColor', 'bgColor', 'fgColor']);
			lines.push(...canvasGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			break;

		case "image": {
			const ctkImageSrc = (props.imageSrc as string) || "";
			const ctkIsBase64 = ctkImageSrc.startsWith("data:");

			lines.push(`        # Load image for ${name}`);
			if (ctkIsBase64) {
				const ctkBase64Data = ctkImageSrc.split(",")[1] || "";
				lines.push(`        import base64`);
				lines.push(`        from io import BytesIO`);
				lines.push(
					`        self.${name}_data = base64.b64decode("${ctkBase64Data}")`,
				);
				lines.push(
					`        self.${name}_pil = Image.open(BytesIO(self.${name}_data))`,
				);
				lines.push(`        self.${name}_image = ctk.CTkImage(`);
				lines.push(`            light_image=self.${name}_pil,`);
				lines.push(`            dark_image=self.${name}_pil,`);
				lines.push(`            size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)})`);
				lines.push(`        )`);
			} else if (ctkImageSrc) {
				const ctkImagePath = ctkImageSrc;
				lines.push(`        import os`);
				lines.push(`        self.${name}_image = ctk.CTkImage(`);
				lines.push(`            light_image=Image.open("${escapePyString(ctkImagePath)}") if os.path.exists("${escapePyString(ctkImagePath)}") else None,`);
				lines.push(`            dark_image=Image.open("${escapePyString(ctkImagePath)}") if os.path.exists("${escapePyString(ctkImagePath)}") else None,`);
				lines.push(`            size=(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)})`);
				lines.push(`        )`);
			} else {
				lines.push(`        self.${name}_image = None  # No image source provided`);
			}
			lines.push(`        self.${name} = ctk.CTkLabel(`);
			lines.push(`            self,`);
			lines.push(`            image=self.${name}_image,`);
			lines.push(`            text=""`);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			break;
		}

		case "menubar": {
			const menus = ((props.menus as string) || "File,Edit,View,Help").split(",").map((s) => s.trim());
			lines.push(`        # Using tkinter Menu (CustomTkinter doesn't have native menu)`);
			lines.push(`        self.${name} = tk.Menu(self)`);
			lines.push(`        self.config(menu=self.${name})`);
			menus.forEach((menu) => {
				const menuVar = menu.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "menu";
				lines.push(`        self.${name}_${menuVar} = tk.Menu(self.${name}, tearoff=0)`);
				lines.push(`        self.${name}.add_cascade(label="${escapePyString(menu)}", menu=self.${name}_${menuVar})`);
				const menuHandler = `on_${name}_${menuVar}_item`;
				lines.push(`        self.${name}_${menuVar}.add_command(label="Item 1", command=self.${menuHandler})`);
				lines.push(`        self.${name}_${menuVar}.add_command(label="Item 2", command=self.${menuHandler})`);
			});
			break;
		}

		case "treeview": {
			const cols = ((props.columns as string) || "Name,Value,Type").split(",").map((s) => s.trim());
			lines.push(`        # Using ttk.Treeview (no CustomTkinter equivalent)`);
			lines.push(`        self.${name} = ttk.Treeview(`);
			lines.push(`            self,`);
			lines.push(`            columns=(${cols.map((c) => `"${escapePyString(c)}"`).join(", ")}),`);
			lines.push(`            show="${props.heading !== false ? "headings" : "tree"}",`);
		// AUTO-GENERATED properties (excluding special cases)
		const treeviewGenericProps = generateCTkProperties(widget, "            ", ['columns', 'heading', 'bgColor', 'fgColor']);
		lines.push(...treeviewGenericProps);
			lines.push(`        )`);
			cols.forEach((col) => {
				lines.push(`        self.${name}.heading("${escapePyString(col)}", text="${escapePyString(col)}")`);
				lines.push(`        self.${name}.column("${escapePyString(col)}", width=80)`);
			});
			lines.push(generateWidgetLayout(widget, name));
			break;
		}

		case "notebook": {
			const tabs = ((props.tabs as string) || "Tab 1,Tab 2,Tab 3").split(",").map((s) => s.trim());
			lines.push(`        self.${name} = ctk.CTkTabview(`);
			lines.push(`            self,`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
		// AUTO-GENERATED properties (excluding special cases)
		const notebookGenericProps = generateCTkProperties(widget, "            ", ['width', 'height', 'tabs']);
		lines.push(...notebookGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			tabs.forEach((tab) => {
				lines.push(`        self.${name}.add("${escapePyString(tab)}")`);
			});
			break;
		}

		case "labelframe":
			lines.push(`        self.${name} = ctk.CTkFrame(`);
			lines.push(`            self,`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
		// AUTO-GENERATED properties (excluding special cases)
		const labelframeGenericProps = generateCTkProperties(widget, "            ", ['width', 'height', 'labelText', 'fgColor']);
		lines.push(...labelframeGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}_label = ctk.CTkLabel(`);
			lines.push(`            self,`);
			lines.push(`            text="${escapePyString(props.labelText as string || "Group")}",`);
			lines.push(`            fg_color=ctk.ThemeManager.theme["CTkFrame"]["fg_color"]`);
			lines.push(`        )`);
			lines.push(
				`        self.${name}_label.place(x=${Math.round(widget.position.x + 12)}, y=${Math.round(widget.position.y - 10)})`,
			);
			break;

		case "messagebox": {
			const msgType = (props.messageType as string) || "info";
			const msgTitle = (props.messageTitle as string) || "Information";
			const msgText = (props.messageText as string) || "This is a message.";
			const msgCmd = (props.command as string) || `on_${name}_click`;
			lines.push(`        self.${name} = ctk.CTkButton(`);
			lines.push(`            self,`);
			lines.push(`            text="${escapePyString(props.text as string || "Show Message")}",`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			lines.push(`            command=self.${msgCmd},`);
		// AUTO-GENERATED properties (excluding special cases)
		const messageboxGenericProps = generateCTkProperties(widget, "            ", ['text', 'width', 'height', 'command', 'messageType', 'messageTitle', 'messageText']);
		lines.push(...messageboxGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        # Note: ${msgCmd} shows messagebox.show${msgType}("${escapePyString(msgTitle)}", "${escapePyString(msgText)}")`);
			break;
		}

		case "filepicker": {
			lines.push(`        self.${name}_var = ctk.StringVar()`);
			lines.push(`        self.${name}_entry = ctk.CTkEntry(`);
			lines.push(`            self,`);
			lines.push(`            width=${Math.round(widget.size.width - 80)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			lines.push(`            textvariable=self.${name}_var,`);
			if (props.placeholder) {
				lines.push(`            placeholder_text="${escapePyString(props.placeholder as string)}",`);
			}
		// AUTO-GENERATED properties (excluding special cases)
		const filepickerGenericProps = generateCTkProperties(widget, "            ", ['width', 'height', 'placeholder', 'filetype', 'filetypes', 'fileTypes']);
		lines.push(...filepickerGenericProps);
			lines.push(`        )`);
			lines.push(
				`        self.${name}_entry.place(x=${Math.round(widget.position.x)}, y=${Math.round(widget.position.y)})`,
			);
			lines.push(`        self.${name}_btn = ctk.CTkButton(`);
			lines.push(`            self,`);
			lines.push(`            text="Browse",`);
			lines.push(`            width=72,`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			lines.push(`            command=self.on_${name}_browse`);
			lines.push(`        )`);
			lines.push(
				`        self.${name}_btn.place(x=${Math.round(widget.position.x + widget.size.width - 72)}, y=${Math.round(widget.position.y)})`,
			);
			lines.push(`        self.${name} = self.${name}_entry  # alias for event binding`);
			break;
		}

		case "scrollframe":
			lines.push(`        self.${name} = ctk.CTkScrollableFrame(`);
			lines.push(`            self,`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
		// AUTO-GENERATED properties (excluding special cases)
		const scrollframeGenericProps = generateCTkProperties(widget, "            ", ['width', 'height', 'fgColor']);
		lines.push(...scrollframeGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			break;

		case "panedwindow": {
			const orient = (props.orientation as string) || "horizontal";
			lines.push(`        # CustomTkinter doesn't have a native paned window`);
			lines.push(`        # Using two frames side by side`);
			lines.push(`        self.${name}_frame = ctk.CTkFrame(`);
			lines.push(`            self,`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
		// AUTO-GENERATED properties (excluding special cases)
		const panedwindowGenericProps = generateCTkProperties(widget, "            ", ['width', 'height', 'orientation', 'orient', 'sashWidth', 'sashwidth', 'fgColor']);
		lines.push(...panedwindowGenericProps);
			lines.push(`        )`);
			lines.push(
				`        self.${name}_frame.place(x=${Math.round(widget.position.x)}, y=${Math.round(widget.position.y)})`,
			);
			if (orient === "horizontal") {
				const halfW = Math.round(widget.size.width / 2) - 4;
				lines.push(`        self.${name}_pane1 = ctk.CTkFrame(self.${name}_frame, width=${halfW}, height=${Math.round(widget.size.height - 8)})`);
				lines.push(`        self.${name}_pane1.place(x=4, y=4)`);
				lines.push(`        self.${name}_pane2 = ctk.CTkFrame(self.${name}_frame, width=${halfW}, height=${Math.round(widget.size.height - 8)})`);
				lines.push(`        self.${name}_pane2.place(x=${halfW + 8}, y=4)`);
			} else {
				const halfH = Math.floor(widget.size.height / 2) - 4;
				lines.push(`        self.${name}_pane1 = ctk.CTkFrame(self.${name}_frame, width=${widget.size.width - 8}, height=${halfH})`);
				lines.push(`        self.${name}_pane1.place(x=4, y=4)`);
				lines.push(`        self.${name}_pane2 = ctk.CTkFrame(self.${name}_frame, width=${widget.size.width - 8}, height=${halfH})`);
				lines.push(`        self.${name}_pane2.place(x=4, y=${halfH + 8})`);
			}
			lines.push(`        self.${name} = self.${name}_frame  # alias for event binding`);
			break;
		}

		case "statusbar":
			lines.push(`        self.${name} = ctk.CTkLabel(`);
			lines.push(`            self,`);
			lines.push(`            text="${escapePyString(((props.sections as string) || "Ready").split(",").filter((s) => s.trim() !== "|").map((s) => s.trim()).join("  |  "))}",`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			lines.push(`            anchor="w",`);
		// AUTO-GENERATED properties (excluding special cases)
		const statusbarGenericProps = generateCTkProperties(widget, "            ", ['text', 'width', 'height', 'sections']);
		lines.push(...statusbarGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			break;

		case "toolbar": {
			const items = ((props.toolbarItems as string) || "New,Open,Save").split(",").map((s) => s.trim());
			lines.push(`        self.${name} = ctk.CTkFrame(`);
			lines.push(`            self,`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
		// AUTO-GENERATED properties (excluding special cases)
		const toolbarGenericProps = generateCTkProperties(widget, "            ", ['width', 'height', 'toolbarItems', 'tools', 'fgColor']);
		lines.push(...toolbarGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			let xOff = 4;
			items.forEach((item) => {
				if (item === "|") {
					lines.push(`        ttk.Separator(self.${name}, orient="vertical").place(x=${xOff}, y=4, height=${widget.size.height - 8})`);
					xOff += 8;
				} else {
					const tbHandlerName = `on_${name}_${item.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;
				lines.push(`        ctk.CTkButton(self.${name}, text="${escapePyString(item)}", width=50, height=${widget.size.height - 8}, command=self.${tbHandlerName}).place(x=${xOff}, y=4)`);
					xOff += 54;
				}
			});
			break;
		}

		case "datepicker":
			lines.push(`        # Date picker (entry + button)`);
			lines.push(`        self.${name}_var = ctk.StringVar()`);
			lines.push(`        self.${name}_entry = ctk.CTkEntry(`);
			lines.push(`            self,`);
			lines.push(`            width=${Math.round(widget.size.width - 36)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			lines.push(`            textvariable=self.${name}_var,`);
			lines.push(`            placeholder_text="${escapePyString(props.placeholder as string || "Select date...")}",`);
		// AUTO-GENERATED properties (excluding special cases)
		const datepickerGenericProps = generateCTkProperties(widget, "            ", ['width', 'height', 'placeholder', 'dateFormat']);
		lines.push(...datepickerGenericProps);
			lines.push(`        )`);
			lines.push(
				`        self.${name}_entry.place(x=${Math.round(widget.position.x)}, y=${Math.round(widget.position.y)})`,
			);
			{
				const dpCommand = (props.command as string) || `on_${name}_pick`;
				lines.push(`        self.${name}_btn = ctk.CTkButton(`);
				lines.push(`            self,`);
				lines.push(`            text="\\u25BC",`);
				lines.push(`            width=32,`);
				lines.push(`            height=${Math.round(widget.size.height)},`);
				lines.push(`            command=self.${dpCommand}`);
				lines.push(`        )`);
				lines.push(
					`        self.${name}_btn.place(x=${Math.round(widget.position.x + widget.size.width - 32)}, y=${Math.round(widget.position.y)})`,
				);
				lines.push(`        # Consider using: pip install tkcalendar`);
			}
			break;

		case "timepicker":
			lines.push(`        # Time picker (entry with validation)`);
			lines.push(`        self.${name}_var = ctk.StringVar(value="00:00:00")`);
			lines.push(`        self.${name} = ctk.CTkEntry(`);
			lines.push(`            self,`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			lines.push(`            textvariable=self.${name}_var,`);
			lines.push(`            placeholder_text="${escapePyString(props.placeholder as string || "Select time...")}",`);
			lines.push(`            justify="center",`);
		// AUTO-GENERATED properties (excluding special cases)
		const timepickerGenericProps = generateCTkProperties(widget, "            ", ['width', 'height', 'placeholder', 'dateFormat']);
		lines.push(...timepickerGenericProps);
			lines.push(`        )`);
			lines.push(
				`        self.${name}.place(x=${Math.round(widget.position.x)}, y=${Math.round(widget.position.y)})`,
			);
			lines.push(`        # Format: HH:MM:SS for 24-hour or HH:MM AM/PM for 12-hour`);
			break;

		case "colorpicker": {
			const cpCommand = (props.command as string) || `on_${name}_pick`;
			lines.push(`        self.${name}_color = "${props.defaultColor || "#3b82f6"}"`);
			lines.push(`        self.${name} = ctk.CTkButton(`);
			lines.push(`            self,`);
			lines.push(`            text="${escapePyString(props.text as string || "Choose Color")}",`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			lines.push(`            command=self.${cpCommand},`);
		// AUTO-GENERATED properties (excluding special cases)
		const colorpickerGenericProps = generateCTkProperties(widget, "            ", ['text', 'width', 'height', 'command', 'defaultColor']);
		lines.push(...colorpickerGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        # Note: on_${name}_pick uses colorchooser.askcolor()`);
			break;
		}

		case "hyperlink":
			lines.push(`        self.${name} = ctk.CTkLabel(`);
			lines.push(`            self,`);
			lines.push(`            text="${escapePyString(props.text as string || "Click here")}",`);
			lines.push(`            text_color="${props.fgColor || "#3b82f6"}",`);
			lines.push(`            cursor="hand2",`);
		// AUTO-GENERATED properties (excluding special cases)
		const hyperlinkGenericProps = generateCTkProperties(widget, "            ", ['text', 'fgColor', 'url']);
		lines.push(...hyperlinkGenericProps);
			lines.push(`        )`);
			lines.push(`        self.${name}.bind("<Button-1>", lambda e: self.on_${name}_click())`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        # Note: on_${name}_click opens webbrowser.open("${escapePyString(props.url as string || "https://example.com")}")`);
			break;

		case "timer":
			lines.push(`        self.${name}_seconds = 0`);
			lines.push(`        self.${name} = ctk.CTkLabel(`);
			lines.push(`            self,`);
			lines.push(`            text="${escapePyString(props.text as string || "00:00:00")}",`);
			if (props.font) {
				lines.push(`            font=("${escapePyString(props.font as string)}", ${props.fontSize || 16}),`);
			}
			if (isValidColor(props.fgColor)) {
				lines.push(`            text_color="${props.fgColor}",`);
			}
		// AUTO-GENERATED properties (excluding special cases)
		const timerGenericProps = generateCTkProperties(widget, "            ", ['text', 'font', 'fontSize', 'fgColor', 'interval', 'running']);
		lines.push(...timerGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        # Call self.on_${name}_tick() to start`);
			lines.push(`        # Uses self.after(${props.interval || 1000}, self.on_${name}_tick)`);
			break;

		case "led":
			lines.push(`        # Using tkinter Canvas for LED (no CTk equivalent)`);
			lines.push(`        self.${name} = tk.Canvas(`);
			lines.push(`            self,`);
			lines.push(`            width=${Math.round(widget.size.width)},`);
			lines.push(`            height=${Math.round(widget.size.height)},`);
			lines.push(`            highlightthickness=0,`);
		// AUTO-GENERATED properties (excluding special cases)
		const ledGenericProps = generateCTkProperties(widget, "            ", ['width', 'height', 'ledColor', 'on', 'bgColor', 'fgColor']);
		lines.push(...ledGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}_color = "${props.ledColor || "#22c55e"}"`);
			lines.push(`        self.${name}_oval = self.${name}.create_oval(`);
			lines.push(`            2, 2, ${widget.size.width - 2}, ${widget.size.height - 2},`);
			lines.push(`            fill=self.${name}_color,`);
			lines.push(`            outline="#d1d5db"`);
			lines.push(`        )`);
			break;

		case "chart":
			lines.push(`        # Chart placeholder - use matplotlib for actual charts`);
			lines.push(`        # pip install matplotlib`);
			lines.push(`        # from matplotlib.backends.backend_tkagg import FigureCanvasTkAgg`);
			lines.push(`        # from matplotlib.figure import Figure`);
			const chartBg = (typeof props.bgColor === 'string' && props.bgColor && props.bgColor !== 'transparent') ? props.bgColor : "#ffffff";
			lines.push(`        self.${name} = tk.Canvas(`);
			lines.push(`            self,`);
			lines.push(`            bg="${chartBg}",`);
			lines.push(`            highlightthickness=1,`);
			lines.push(`            highlightbackground="#d1d5db",`);
		// AUTO-GENERATED properties (excluding special cases)
		const chartGenericProps = generateCTkProperties(widget, "            ", ['bgColor', 'fgColor', 'chartTitle', 'chartType']);
		lines.push(...chartGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.create_text(${widget.size.width / 2}, ${widget.size.height / 2}, text="${escapePyString(String(props.chartTitle || "Chart"))} (${escapePyString(String(props.chartType || "bar"))})", fill="#9ca3af")`);
			break;

		case "separator":
			const orientation = props.orientation || "horizontal";
			lines.push(`        self.${name} = ttk.Separator(`);
			lines.push(`            self,`);
			lines.push(`            orient="${orientation}",`);
		// AUTO-GENERATED properties (excluding special cases handled above)
		const separatorGenericProps = generateCTkProperties(widget, "            ", ['orientation', 'bgColor', 'fgColor']);
		lines.push(...separatorGenericProps);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			break;

		case "activityindicator":
			lines.push(`        # Activity Indicator (indeterminate progress bar)`);
			lines.push(`        self.${name} = ctk.CTkProgressBar(`);
			lines.push(`            self,`);
			lines.push(`            width=${widget.size?.width || 200},`);
			lines.push(`            mode="indeterminate"`);
			lines.push(`        )`);
			lines.push(generateWidgetLayout(widget, name));
			if (props.running !== false) {
				lines.push(`        self.${name}.start()  # Start indeterminate animation`);
			}
			break;

		case "table":
			{
				const tableCols = ((props.columns as string) || "Name,Value").split(",").map((s: string) => s.trim()).filter(Boolean);
				lines.push(`        # Table (using ttk.Treeview - CustomTkinter has no native table)`);
				lines.push(`        self.${name} = ttk.Treeview(`);
				lines.push(`            self,`);
				lines.push(`            columns=(${tableCols.map((c: string) => `"${escapePyString(c)}"`).join(", ")}),`);
				lines.push(`            show="headings"`);
				lines.push(`        )`);
				tableCols.forEach((col: string) => {
					lines.push(`        self.${name}.heading("${escapePyString(col)}", text="${escapePyString(col)}")`);
					lines.push(`        self.${name}.column("${escapePyString(col)}", width=100)`);
				});
				lines.push(generateWidgetLayout(widget, name));
			}
			break;

		case "webview":
			lines.push(`        # WebView placeholder - use tkinterweb: pip install tkinterweb`);
			lines.push(`        # from tkinterweb import HtmlFrame`);
			lines.push(`        # self.${name} = HtmlFrame(self, horizontal_scrollbar="auto")`);
			lines.push(`        # self.${name}.load_url("${escapePyString(props.url as string || "https://www.example.com")}")`);
			lines.push(`        self.${name} = ctk.CTkFrame(`);
			lines.push(`            self,`);
			lines.push(`            width=${widget.size?.width || 400},`);
			lines.push(`            height=${widget.size?.height || 300}`);
			lines.push(`        )`);
			lines.push(`        ctk.CTkLabel(self.${name}, text="WebView: ${escapePyString(props.url as string || "https://example.com")}").pack(pady=10)`);
			lines.push(generateWidgetLayout(widget, name));
			break;

		case "calendar":
			lines.push(`        # Calendar - use tkcalendar: pip install tkcalendar`);
			lines.push(`        # from tkcalendar import Calendar`);
			lines.push(`        # self.${name} = Calendar(self, selectmode="day")`);
			lines.push(`        self.${name} = ctk.CTkFrame(`);
			lines.push(`            self,`);
			lines.push(`            width=${widget.size?.width || 300},`);
			lines.push(`            height=${widget.size?.height || 200}`);
			lines.push(`        )`);
			lines.push(`        ctk.CTkLabel(self.${name}, text="📅 Calendar (install tkcalendar)").pack(pady=4)`);
			lines.push(`        ctk.CTkLabel(self.${name}, text="pip install tkcalendar", font=ctk.CTkFont(size=10)).pack()`);
			lines.push(generateWidgetLayout(widget, name));
			break;

		case "optionmenu": {
			const omChoices = String(props.values || "Option 1,Option 2,Option 3").split(",").map((s: string) => s.trim());
			const omSelected = String(props.selected || omChoices[0] || "Option 1");
			lines.push(`        self.${name} = ctk.CTkOptionMenu(self, values=[${omChoices.map((c: string) => `"${escapePyString(c)}"`).join(", ")}])`);
			lines.push(`        self.${name}.set("${escapePyString(omSelected)}")`);
			lines.push(generateWidgetLayout(widget, name));
			break;
		}

		case "passwordinput": {
			const passPlaceholder = String(props.placeholder || "Enter password...");
			lines.push(`        self.${name} = ctk.CTkEntry(self, show="*", placeholder_text="${escapePyString(passPlaceholder)}")`);
			lines.push(generateWidgetLayout(widget, name));
			break;
		}

		case "segmentedbutton": {
			const sbValues = String(props.values || "Segment 1,Segment 2,Segment 3").split(",").map((s: string) => s.trim());
			const sbSelected = String(props.selected || sbValues[0] || "Segment 1");
			lines.push(`        self.${name} = ctk.CTkSegmentedButton(self, values=[${sbValues.map((s: string) => `"${escapePyString(s)}"`).join(", ")}])`);
			lines.push(`        self.${name}.set("${escapePyString(sbSelected)}")`);
			lines.push(generateWidgetLayout(widget, name));
			break;
		}

		case "scrollbar": {
			const sbOrient = (props.orientation === "horizontal") ? "horizontal" : "vertical";
			lines.push(`        self.${name} = ctk.CTkScrollbar(self, orientation="${sbOrient}")`);
			lines.push(generateWidgetLayout(widget, name));
			break;
		}

		case "doublespinbox": {
			const dsbFrom = props.from ?? 0;
			const dsbTo = props.to ?? 99.99;
			const dsbVal = String(props.value || "0.0");
			lines.push(`        # CTk has no native double spinbox — using CTkEntry with float hint`);
			lines.push(`        self.${name} = ctk.CTkEntry(self, placeholder_text="${escapePyString(String(dsbFrom))} \u2013 ${escapePyString(String(dsbTo))}")`);
			lines.push(`        self.${name}.insert(0, "${escapePyString(dsbVal)}")`);
			lines.push(generateWidgetLayout(widget, name));
			break;
		}

		default:
			lines.push(`        # WARNING: Widget type '${widget.type}' is not supported by CustomTkinter`);
	}

	return lines;
}
