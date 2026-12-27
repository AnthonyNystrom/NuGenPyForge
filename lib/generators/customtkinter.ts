// CustomTkinter code generator
import type { GeneratorOptions, Widget } from "@/lib/types";
import { region } from "@/lib/codeMerge";
import { escapePyString } from "./propertyFormatter";
import { behindOf, readableOn, withReadableText } from "./backdrop";
import { normalizeWidgets } from "./handlers";
import { py, pyList, textColor } from "./props";
import {
	ANCHORS, CURSORS, TREE_VIRTUAL_EVENTS, TkForm, TkWidget, oneOf, quoted, radioValue, variableName,
	type Option, type TkFlavor,
} from "./tkCommon";

const CUSTOMTKINTER: TkFlavor = {
	window: "self",
	configure: "configure",
	background: "fg_color",
	commandEvents: {
		button: ["click"],
		checkbox: ["click", "toggle"],
		toggle: ["click", "toggle"],
		switch: ["click", "toggle"],
		radio: ["click", "select"],
		slider: ["value_change"],
		combobox: ["select"],
		optionmenu: ["select"],
		segmentedbutton: ["value_change", "select"],
		messagebox: ["click"],
	},
	valueCommands: new Set(["slider", "combobox", "optionmenu", "segmentedbutton"]),
	virtualEvents: TREE_VIRTUAL_EVENTS,
};

/** Widgets whose bind() raises NotImplementedError. */
const NO_BIND = new Set(["segmentedbutton", "notebook"]);

const PARENT = "self";

/** Font tuple: ("Arial", 13, "bold"). CustomTkinter needs a family and a size. */
function font(w: TkWidget, underline = false): string | undefined {
	const f = w.p.font();
	if (!f && !underline) return undefined;
	// CustomTkinter passes on the styles one by one: "bold underline" would be a single, unknown one.
	const styles = [...(f?.bold ? ["bold"] : []), ...(underline ? ["underline"] : [])];
	return `(${[py(f?.family ?? "Arial"), f?.size ?? 13, ...styles.map(py)].join(", ")})`;
}

function size(w: TkWidget): Option[] {
	return [
		["width", w.width],
		["height", w.height],
		surroundings(w),
	];
}

/** Color of the corners outside a rounded shape, and behind text. */
function surroundings(w: TkWidget): Option {
	return ["bg_color", quoted(behindOf(w.widget))];
}

/** Background, text colour and font. */
function look(w: TkWidget): Option[] {
	return [
		["fg_color", quoted(w.p.color("bgColor"))],
		["text_color", quoted(textColor(w.p))],
		["font", font(w)],
	];
}

/** Corner and border options; `borderWidth`/`borderColor` are the names some widgets use for them. */
function shape(w: TkWidget): Option[] {
	return [
		["corner_radius", w.p.integer("corner_radius")],
		["border_width", w.p.integer("border_width") ?? w.p.integer("borderWidth")],
		["border_color", quoted(w.p.color("border_color") ?? w.p.color("borderColor"))],
	];
}

/** Colour properties that carry the name of their option. */
function colors(w: TkWidget, ...names: string[]): Option[] {
	return names.map((name) => [name, quoted(w.p.color(name))]);
}

/** A picture as wide as the widget, or an icon next to its text. */
function photo(w: TkWidget, key: string, beside: boolean): string | undefined {
	const source = w.p.text(key);
	if (!source) return undefined;
	const icon = Math.max(8, Math.min(w.width, w.height) - 10);
	const measure = beside ? `${icon}, ${icon}` : `${w.width}, ${w.height}`;
	return w.image(source, (image) => `ctk.CTkImage(${image}, size=(${measure}))`);
}

function entry(w: TkWidget, target: string, width: number, options: Option[] = []) {
	w.form.create(target, "ctk.CTkEntry", PARENT, [
		["width", width],
		["height", w.height],
		surroundings(w),
		["placeholder_text", quoted(w.p.text("placeholder"))],
		["placeholder_text_color", quoted(w.p.color("placeholder_text_color"))],
		...look(w),
		...shape(w),
		...options,
	]);
}

function buildWidget(w: TkWidget) {
	const { form, p, ref, widget, width, height } = w;
	const { x, y } = widget.position;
	const place = (target = ref) => form.place(target, widget, false);

	switch (widget.type) {
		case "button": {
			const picture = photo(w, "image", true);
			const padding = p.integer("padding");
			form.create(ref, "ctk.CTkButton", PARENT, [
				["text", py(p.text("text") ?? "Button")],
				...size(w),
				["image", picture],
				...look(w),
				...shape(w),
				...colors(w, "hover_color", "text_color_disabled"),
				["border_spacing", padding !== undefined && padding !== 8 && padding >= 0 ? padding : undefined],
				["hover", p.bool("hover") === false ? "False" : undefined],
				["state", oneOf(p.text("state"), "disabled")],
				["cursor", oneOf(p.text("cursor"), CURSORS)],
				["command", w.command()],
			]);
			return place();
		}

		case "label":
		case "statusbar": {
			const isStatus = widget.type === "statusbar";
			const picture = photo(w, "image", false);
			form.create(ref, "ctk.CTkLabel", PARENT, [
				["text", py(isStatus ? w.statusText() : (p.text("text") ?? "Label"))],
				...size(w),
				["image", picture],
				...look(w),
				["corner_radius", p.integer("corner_radius")],
				["anchor", isStatus ? '"w"' : oneOf(p.text("anchor"), ANCHORS)],
				["justify", oneOf(p.text("justify"), "left center right")],
				["cursor", oneOf(p.text("cursor"), CURSORS)],
			]);
			return place();
		}

		case "image": {
			const picture = photo(w, "imageSrc", false);
			form.create(ref, "ctk.CTkLabel", PARENT, [
				["text", picture ? '""' : '"[Image]"'],
				["image", picture],
				...size(w),
				["fg_color", quoted(p.color("bgColor"))],
			]);
			return place();
		}

		case "entry":
		case "passwordinput":
			entry(w, ref, width, [
				["show", widget.type === "passwordinput" ? '"*"' : quoted(p.text("show"))],
				["state", oneOf(p.text("state"), "disabled")],
				["cursor", oneOf(p.text("cursor"), CURSORS)],
			]);
			return place();

		case "spinbox":
		case "doublespinbox": {
			form.line("# CustomTkinter has no spinbox, so this is an entry for a number");
			const from = p.number("from") ?? 0;
			entry(w, ref, width);
			place();
			form.line(`# Allowed values: ${from} to ${p.number("to") ?? 100}`);
			form.line(`${ref}.insert(0, ${py(p.text("value") ?? String(from))})`);
			return;
		}

		case "frame":
			form.create(ref, "ctk.CTkFrame", PARENT, [
				...size(w),
				["fg_color", quoted(p.color("bgColor"))],
				...shape(w),
			]);
			return place();

		case "labelframe":
			form.create(ref, "ctk.CTkFrame", PARENT, [
				...size(w),
				["fg_color", quoted(p.color("bgColor"))],
				...shape(w),
			]);
			place();
			// Drawn inside the frame, so it needs no geometry manager of its own.
			form.create(`${ref}_label`, "ctk.CTkLabel", ref, [
				["text", py(p.text("labelText") ?? "Group")],
				["font", font(w)],
				["height", 20],
			]);
			form.placeAt(`${ref}_label`, 12, 4);
			return;

		case "checkbox":
		case "toggle":
		case "switch":
		case "radio": {
			const isRadio = widget.type === "radio";
			const isSwitch = widget.type === "switch" || widget.type === "toggle";
			form.create(ref, isRadio ? "ctk.CTkRadioButton" : isSwitch ? "ctk.CTkSwitch" : "ctk.CTkCheckBox", PARENT, [
				["text", py(p.text("text") ?? (isRadio ? "Radio Option" : isSwitch ? "" : "Checkbox"))],
				...size(w),
				["variable", `self.${variableName(widget)}`],
				["value", isRadio ? py(radioValue(widget)) : undefined],
				...look(w),
				["corner_radius", p.integer("corner_radius")],
				...(isRadio
					? ([
							["border_width_checked", p.integer("border_width_checked")],
							["border_width_unchecked", p.integer("border_width_unchecked")],
						] as Option[])
					: ([["border_width", isSwitch ? undefined : p.integer("border_width")]] as Option[])),
				...(isSwitch
					? ([
							["switch_width", p.integer("switch_width")],
							["switch_height", p.integer("switch_height")],
							...colors(w, "button_color", "button_hover_color", "progress_color"),
						] as Option[])
					: colors(w, "hover_color", "border_color", ...(isRadio ? [] : ["checkmark_color"]))),
				["command", w.command()],
			]);
			return place();
		}

		case "combobox": {
			const values = p.list("values", ["Option 1", "Option 2", "Option 3"]);
			form.create(ref, "ctk.CTkComboBox", PARENT, [
				["values", pyList(values)],
				...size(w),
				...look(w),
				...shape(w),
				...colors(w, "button_color", "dropdown_fg_color", "dropdown_text_color", "dropdown_hover_color"),
				["command", w.command()],
			]);
			place();
			if (values.length > 0) form.line(`${ref}.set(${py(values[0])})  # Set initial value`);
			// Last, because set() has no effect on a disabled combobox.
			const state = oneOf(p.text("state"), "readonly disabled");
			if (state) form.line(`${ref}.configure(state=${state})`);
			return;
		}

		case "optionmenu":
			form.create(ref, "ctk.CTkOptionMenu", PARENT, [
				["values", pyList(p.list("values", ["Option 1", "Option 2", "Option 3"]))],
				...size(w),
				...look(w),
				["corner_radius", p.integer("corner_radius")],
				["command", w.command()],
			]);
			form.line(`${ref}.set(${py(p.text("selected") ?? p.list("values", ["Option 1"])[0] ?? "")})`);
			return place();

		case "segmentedbutton":
			form.create(ref, "ctk.CTkSegmentedButton", PARENT, [
				["values", pyList(p.list("values", ["Segment 1", "Segment 2", "Segment 3"]))],
				...size(w),
				...look(w),
				["selected_color", quoted(p.color("selectedColor"))],
				["command", w.command()],
			]);
			form.line(`${ref}.set(${py(p.text("selected") ?? p.list("values", ["Segment 1"])[0] ?? "")})`);
			return place();

		case "textarea":
			form.create(ref, "ctk.CTkTextbox", PARENT, [
				...size(w),
				["wrap", oneOf(p.text("wrap"), "none char word")],
				...look(w),
				...shape(w),
				["state", oneOf(p.text("state"), "disabled")],
			]);
			return place();

		case "progressbar":
		case "activityindicator": {
			const isActivity = widget.type === "activityindicator";
			const mode = p.choice("mode", ["determinate", "indeterminate"]) ?? (isActivity ? "indeterminate" : "determinate");
			const maximum = p.number("maximum") || 100;
			form.create(ref, "ctk.CTkProgressBar", PARENT, [
				...size(w),
				["mode", py(mode)],
				["fg_color", quoted(p.color("bgColor"))],
				["progress_color", quoted(p.color("progress_color") ?? p.color("progressColor"))],
				...shape(w),
			]);
			place();
			if (mode === "determinate") form.line(`${ref}.set(0)  # From 0.0 to 1.0: set(value / ${maximum})`);
			else if (p.bool("running") !== false) form.line(`${ref}.start()  # Call stop() to end the animation`);
			return;
		}

		case "slider": {
			const from = p.number("from") ?? 0;
			const to = p.number("to") ?? 100;
			form.create(ref, "ctk.CTkSlider", PARENT, [
				...size(w),
				["from_", Math.min(from, to)],
				["to", from === to ? to + 1 : Math.max(from, to)],
				["orientation", p.text("orient") === "vertical" ? '"vertical"' : '"horizontal"'],
				["fg_color", quoted(p.color("bgColor"))],
				["corner_radius", p.integer("corner_radius")],
				...colors(w, "button_color", "button_hover_color", "progress_color"),
				["command", w.command()],
			]);
			return place();
		}

		case "listbox": {
			form.line("# CustomTkinter has no listbox, so the items are buttons in a scrollable frame");
			// The scrollbar and padding come on top of the size given here.
			form.create(ref, "ctk.CTkScrollableFrame", PARENT, [
				["width", Math.max(20, width - 22)],
				["height", Math.max(20, height - 12)],
				surroundings(w),
				["fg_color", quoted(p.color("bgColor"))],
			]);
			place();
			const itemColor = p.color("fgColor") ?? (p.color("bgColor") && readableOn(p.color("bgColor")!));
			const items = p.list("items", ["Item 1", "Item 2", "Item 3"]);
			const selected = w.take(["select"], "item");
			form.line(`for item in ${pyList(items)}:`);
			form.line(`    ctk.CTkButton(`);
			form.line(`        ${ref}, text=item, anchor="w", fg_color="transparent",`);
			// A button's own text color is meant for a colored button.
			form.line(`        text_color=${quoted(itemColor) ?? '("black", "white")'},`);
			if (font(w)) form.line(`        font=${font(w)},`);
			if (selected.length > 0) {
				form.line(`        command=lambda item=item: (${selected.map((h) => `self.${h}(item)`).join(", ")}),`);
			}
			form.line(`    ).pack(fill="x")`);
			return;
		}

		case "canvas":
			form.create(ref, "tk.Canvas", PARENT, [
				["bg", quoted(p.color("canvasBgColor"))],
				["highlightthickness", p.integer("borderWidth")],
				["highlightbackground", quoted(p.color("borderColor"))],
			]);
			return form.place(ref, widget, true);

		case "menubar":
			return w.menubar([
				["bg", quoted(p.color("bgColor"))],
				["fg", quoted(p.color("fgColor"))],
				["font", font(w)],
			]);

		case "table":
		case "treeview":
			return w.tree(PARENT, font(w));

		case "notebook": {
			const changed = w.take(["tab_change"], "tab");
			form.create(ref, "ctk.CTkTabview", PARENT, [
				...size(w),
				["fg_color", quoted(p.color("bgColor"))],
				...shape(w),
				...colors(w, "segmented_button_fg_color", "segmented_button_selected_color"),
				[
					"command",
					changed.length > 0 ? `lambda: (${changed.map((h) => `self.${h}(${ref}.get())`).join(", ")})` : undefined,
				],
			]);
			place();
			for (const tab of new Set(p.list("tabs", ["Tab 1", "Tab 2", "Tab 3"]))) form.line(`${ref}.add(${py(tab)})`);
			return;
		}

		case "scrollframe":
			form.create(ref, "ctk.CTkScrollableFrame", PARENT, [
				// The scrollbar and padding come on top of the size given here.
				["width", Math.max(20, width - 22)],
				["height", Math.max(20, height - 12)],
				["fg_color", quoted(p.color("bgColor"))],
				...shape(w),
				...colors(w, "scrollbar_button_color", "scrollbar_button_hover_color"),
			]);
			return place();

		case "panedwindow": {
			form.line("# CustomTkinter has no paned window, so this is a frame with two fixed panes");
			const vertical = (p.text("orientation") ?? p.text("orient")) === "vertical";
			const gap = Math.max(0, p.integer("sashWidth") ?? 4);
			form.create(ref, "ctk.CTkFrame", PARENT, [...size(w), ["fg_color", quoted(p.color("bgColor"))]]);
			place();
			const paneWidth = vertical ? width - 8 : Math.floor((width - 8 - gap) / 2);
			const paneHeight = vertical ? Math.floor((height - 8 - gap) / 2) : height - 8;
			form.line(`${ref}_pane1 = ctk.CTkFrame(${ref}, width=${paneWidth}, height=${paneHeight})`);
			form.placeAt(`${ref}_pane1`, 4, 4);
			form.line(`${ref}_pane2 = ctk.CTkFrame(${ref}, width=${paneWidth}, height=${paneHeight})`);
			form.placeAt(`${ref}_pane2`, vertical ? 4 : 4 + paneWidth + gap, vertical ? 4 + paneHeight + gap : 4);
			return;
		}

		case "toolbar": {
			form.create(ref, "ctk.CTkFrame", PARENT, [...size(w), ["fg_color", quoted(p.color("bgColor"))]]);
			place();
			let offset = 4;
			for (const item of w.toolbarItems()) {
				if (!item) {
					form.line(`ttk.Separator(${ref}, orient="vertical").place(x=${offset}, y=4, height=${height - 8})`);
					offset += 8;
					continue;
				}
				const itemWidth = Math.max(50, item.label.length * 8 + 12);
				form.create("", `ctk.CTkButton`, ref, [
					["text", py(item.label)],
					["width", itemWidth],
					["height", height - 8],
					["fg_color", '"transparent"'],
					["text_color", quoted(p.color("fgColor") ?? (p.color("bgColor") && readableOn(p.color("bgColor")!))) ?? '("black", "white")'],
					["font", font(w)],
					["command", item.command],
				]);
				form.lines[form.lines.length - 1] += `.place(x=${offset}, y=4)`;
				offset += itemWidth + 4;
			}
			return;
		}

		case "messagebox":
		case "colorpicker": {
			const isMessage = widget.type === "messagebox";
			const command = isMessage ? w.messageBox() : w.colorCommand();
			form.create(ref, "ctk.CTkButton", PARENT, [
				["text", py(p.text("text") ?? (isMessage ? "Show Message" : "Choose Color"))],
				...size(w),
				...look(w),
				...shape(w),
				["command", command],
			]);
			return place();
		}

		case "filepicker":
		case "datepicker": {
			const isFile = widget.type === "filepicker";
			const button = isFile ? 72 : 32;
			entry(w, `${ref}_entry`, width - button - 4);
			form.placeAt(`${ref}_entry`, x, y);
			form.line(`${ref} = ${ref}_entry`);
			form.create(`${ref}_btn`, "ctk.CTkButton", PARENT, [
				["text", isFile ? '"Browse"' : '"\\u25BC"'],
				["width", button],
				["height", height],
				["command", isFile ? w.browseCommand() : w.todayCommand()],
			]);
			form.placeAt(`${ref}_btn`, x + width - button, y);
			return;
		}

		case "timepicker":
			entry(w, ref, width, [["justify", '"center"']]);
			place();
			form.line(`${ref}.insert(0, ${w.currentTime()})`);
			return;

		case "hyperlink":
			form.create(ref, "ctk.CTkLabel", PARENT, [
				["text", py(p.text("text") ?? "Click here")],
				...size(w),
				["fg_color", quoted(p.color("bgColor"))],
				["text_color", py(p.color("fgColor") ?? "#3b82f6")],
				["font", font(w, true)],
				["cursor", '"hand2"'],
			]);
			place();
			return w.openOnClick();

		case "timer":
			form.create(ref, "ctk.CTkLabel", PARENT, [
				["text", py(p.text("text") ?? "00:00:00")],
				...size(w),
				...look(w),
			]);
			place();
			return w.startTimer();

		case "led":
			return w.led(PARENT);

		case "separator": {
			const vertical = p.text("orientation") === "vertical";
			form.create(ref, "ctk.CTkFrame", PARENT, [
				["width", vertical ? 2 : width],
				["height", vertical ? height : 2],
				["fg_color", quoted(p.color("bgColor"))],
			]);
			return place();
		}

		case "scrollbar":
			form.create(ref, "ctk.CTkScrollbar", PARENT, [
				...size(w),
				["orientation", p.text("orientation") === "horizontal" ? '"horizontal"' : '"vertical"'],
				["fg_color", quoted(p.color("bgColor"))],
			]);
			form.line(`# Connect it: ${ref}.configure(command=self.other.yview) and self.other.configure(yscrollcommand=${ref}.set)`);
			return place();

		// Not in the CustomTkinter palette, but a design can bring them along from another framework.
		case "chart":
		case "webview":
		case "calendar": {
			const library = { chart: "matplotlib", webview: "tkinterweb", calendar: "tkcalendar" }[widget.type];
			const title = p.text("chartTitle") ?? p.text("url") ?? widget.type;
			form.line(`# CustomTkinter has no ${widget.type}; this is a placeholder for one from: pip install ${library}`);
			form.create(ref, "ctk.CTkLabel", PARENT, [["text", py(title)], ...size(w), ["fg_color", quoted(p.color("bgColor"))]]);
			return place();
		}

		default:
			form.line(`# WARNING: Widget type '${widget.type}' is not supported by CustomTkinter`);
	}
}

export function generateCustomTkinterCode(
	widgets: Widget[],
	options: GeneratorOptions,
): string {
	const readable = withReadableText(normalizeWidgets(widgets, "customtkinter", options), "#000000");
	widgets = readable.widgets;
	const lines: string[] = [];
	const form = new TkForm(CUSTOMTKINTER, widgets);
	for (const widget of widgets) {
		form.line("");
		form.line(`# ${widget.name}`);
		const w = new TkWidget(form, widget);
		buildWidget(w);
		if (!NO_BIND.has(widget.type)) w.bindRemaining();
	}
	const methods = form.methodLines();
	if (options.icon) {
		form.imports.add("import base64");
		form.imports.add("from io import BytesIO");
		form.imports.add("from PIL import Image, ImageTk");
	}
	if (widgets.some((w) => Object.values(w.events ?? {}).some((code) => code?.includes("webbrowser")))) {
		form.imports.add("import webbrowser");
	}

	// Imports
	lines.push('"""');
	lines.push("CustomTkinter is a modern UI library for Python.");
	lines.push("Install it with: pip install customtkinter");
	lines.push("Documentation: https://customtkinter.tomschimansky.com/");
	if (form.imports.has("from PIL import Image, ImageTk")) {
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
	lines.push(...form.imports);
	lines.push("from tkinter import ttk");
	lines.push("from tkinter import messagebox");
	lines.push("");
	// Add cross-form imports
	if (options.siblingForms && options.siblingForms.length > 0) {
		lines.push(
			...region("forms", [
				"# Other forms in this project",
				...options.siblingForms.map(
					(form) => `from ${form.pyFileName.replace(/\.py$/, "")} import ${form.className}`,
				),
			]),
		);
		lines.push("");
	}

	lines.push("# Set appearance mode and default color theme");
	lines.push(
		'ctk.set_appearance_mode("System")  # Modes: "System", "Dark", "Light"',
	);
	lines.push(
		'ctk.set_default_color_theme("blue")  # Themes: "blue", "green", "dark-blue"',
	);
	lines.push("");
	lines.push("");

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
	lines.push("        # @NgPyForge:setup-begin");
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
	lines.push("        # @NgPyForge:setup-end");

	lines.push("        ");
	lines.push("        # Create widgets");
	lines.push("        self._create_widgets()");
	lines.push("    ");
	lines.push("    def _create_widgets(self):");
	lines.push('        """Create and place all widgets"""');
	lines.push("        # @NgPyForge:widget-begin");

	const setup = new TkForm(CUSTOMTKINTER, widgets);
	if (readable.ground) setup.line(`self.configure(fg_color="${readable.ground}")`);
	setup.createVariables("ctk");
	lines.push(...setup.lines, ...form.lines);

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

	lines.push(...methods);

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
