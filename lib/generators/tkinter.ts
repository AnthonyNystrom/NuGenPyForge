// Tkinter code generator
import type { GeneratorOptions, Widget } from "@/lib/types";
import { region } from "@/lib/codeMerge";
import { escapePyString } from "./propertyFormatter";
import { behindOf, withReadableText } from "./backdrop";
import { commandName, normalizeWidgets } from "./handlers";
import { Props, py, pyList, textColor } from "./props";
import {
	ANCHORS, CURSORS, RELIEFS, TREE_VIRTUAL_EVENTS, TkForm, TkWidget, callAll, oneOf, quoted, radioValue, variableName,
	type Option, type TkFlavor,
} from "./tkCommon";

const TKINTER: TkFlavor = {
	window: "self.root",
	configure: "config",
	background: "bg",
	commandEvents: {
		button: ["click"],
		checkbox: ["click", "toggle"],
		toggle: ["click", "toggle"],
		switch: ["click", "toggle"],
		radio: ["click", "select"],
		slider: ["value_change"],
		optionmenu: ["select"],
		messagebox: ["click"],
		inputdialog: ["click"],
	},
	valueCommands: new Set(["slider", "optionmenu"]),
	virtualEvents: {
		...TREE_VIRTUAL_EVENTS,
		combobox: { select: "<<ComboboxSelected>>" },
		listbox: { select: "<<ListboxSelect>>" },
		notebook: { tab_change: "<<NotebookTabChanged>>" },
	},
};

const PARENT = "self.root";

/** Font tuple: ("Arial", 12, "bold"). */
function font(w: TkWidget, underline = false): string | undefined {
	const f = w.p.font();
	if (!f && !underline) return undefined;
	const styles = [...(f?.bold ? ["bold"] : []), ...(underline ? ["underline"] : [])].join(" ");
	const size = f?.size ?? (styles ? 12 : undefined);
	return `(${[py(f?.family ?? "TkDefaultFont"), size, styles && py(styles)].filter(Boolean).join(", ")}${size || styles ? "" : ","})`;
}

function colors(w: TkWidget): Option[] {
	return [
		["bg", quoted(w.p.color("bgColor"))],
		["fg", quoted(textColor(w.p))],
	];
}

/** A line border in the chosen colour; without a colour, Tk's own border at the chosen width. */
function border(w: TkWidget): Option[] {
	const color = w.p.color("borderColor");
	const width = w.p.integer("borderWidth");
	if (!color) return [["bd", width]];
	return [
		["relief", '"flat"'],
		["highlightthickness", width ?? 1],
		["highlightbackground", py(color)],
	];
}

function selectionColors(w: TkWidget): Option[] {
	return [
		["selectbackground", quoted(w.p.color("selectbackground"))],
		["selectforeground", quoted(w.p.color("selectforeground"))],
	];
}

const JUSTIFY = "left center right";

/** Options shared by buttons and labels. */
function labelOptions(w: TkWidget, photo: string | undefined): Option[] {
	const { p } = w;
	return [
		["image", photo],
		["compound", photo && oneOf(p.text("compound"), "none center top bottom left right")],
		["font", font(w)],
		["justify", oneOf(p.text("justify"), JUSTIFY)],
		["wraplength", p.integer("wraplength") || undefined],
		["underline", p.integer("underline")],
		["relief", oneOf(p.text("relief"), RELIEFS)],
		["state", oneOf(p.text("state"), "normal disabled active")],
		["cursor", oneOf(p.text("cursor"), CURSORS)],
	];
}

function photo(w: TkWidget, key: string): string | undefined {
	const source = w.p.text(key);
	if (!source) return undefined;
	// Next to a text the picture is an icon; on its own it fills the widget.
	const beside = /^(top|bottom|left|right)$/.test(w.p.text("compound") ?? "");
	const icon = Math.max(8, Math.min(w.width, w.height) - 10);
	const size = beside ? `${icon}, ${icon}` : `${w.width}, ${w.height}`;
	return w.image(source, (image) => `ImageTk.PhotoImage(${image}.resize((${size})))`);
}

/** Entry with the options all text fields share, and its grey hint text. */
function entry(w: TkWidget, target: string, place: () => void, options: Option[] = []) {
	const { form, p } = w;
	const hint = p.text("placeholder");
	if (hint) form.line(`self.${w.name}_var = tk.StringVar()`);
	form.create(target, "tk.Entry", PARENT, [
		["textvariable", hint && `self.${w.name}_var`],
		["font", font(w)],
		["justify", oneOf(p.text("justify"), JUSTIFY)],
		...colors(w),
		...border(w),
		...options,
	]);
	place();
	if (!hint) return;
	form.helpers.set("add_placeholder", [
		"def add_placeholder(entry, variable, text):",
		'    """Show grey hint text while the entry is empty"""',
		'    hint = tk.Label(entry, text=text, fg="#9ca3af", bg=entry["bg"], font=entry["font"], cursor="xterm")',
		'    hint.bind("<Button-1>", lambda event: entry.focus_set())',
		"",
		"    def update(*args):",
		"        if variable.get():",
		"            hint.place_forget()",
		"        else:",
		'            hint.place(x=2, rely=0.5, anchor="w")',
		"",
		'    variable.trace_add("write", update)',
		"    update()",
	]);
	form.line(`add_placeholder(${target}, self.${w.name}_var, ${py(hint)})`);
}

/** tk.Scale and tk.Spinbox need to > from. */
function range(w: TkWidget, defaultTo: number): Option[] {
	const from = w.p.number("from") ?? 0;
	const to = w.p.number("to") ?? defaultTo;
	const low = Math.min(from, to);
	const high = Math.max(from, to);
	return [
		["from_", low],
		["to", high > low ? high : low + 1],
	];
}

/** Spinbox callback that tells the up arrow from the down arrow. */
function spinCommand(w: TkWidget): string | undefined {
	const up = callAll(w.take(["increment"]));
	const down = callAll(w.take(["decrement"]));
	if (!up && !down) return undefined;
	const run = (callback?: string) => (callback ? (callback.startsWith("lambda") ? `(${callback})()` : `${callback}()`) : "None");
	return `(self.root.register(lambda direction: ${run(up)} if direction == "up" else ${run(down)}), "%d")`;
}

function numbers(text: string | undefined, count: number): string | undefined {
	const values = (text ?? "").split(/[\s,]+/).filter(Boolean).map(Number);
	return values.length === count && values.every(Number.isFinite) ? `(${values.join(", ")})` : undefined;
}

function buildWidget(w: TkWidget) {
	const { form, p, ref, widget, width, height } = w;
	const { x, y } = widget.position;
	const place = (target = ref) => form.place(target, widget, true);

	switch (widget.type) {
		case "button": {
			const picture = photo(w, "image");
			const padding = p.integer("padding");
			form.create(ref, "tk.Button", PARENT, [
				["text", py(p.text("text") ?? "Button")],
				...colors(w),
				["activebackground", quoted(p.color("activebackground"))],
				["activeforeground", quoted(p.color("activeforeground"))],
				["disabledforeground", quoted(p.color("disabledforeground"))],
				["highlightbackground", quoted(behindOf(widget))],
				...labelOptions(w, picture),
				["padx", padding !== 8 ? padding : undefined],
				["pady", padding !== 8 ? padding : undefined],
				["takefocus", p.bool("takefocus") === undefined ? undefined : p.bool("takefocus") ? 1 : 0],
				["command", w.command()],
			]);
			return place();
		}

		case "label":
		case "statusbar": {
			const picture = photo(w, "image");
			const isStatus = widget.type === "statusbar";
			form.create(ref, "tk.Label", PARENT, [
				["text", py(isStatus ? w.statusText() : (p.text("text") ?? "Label"))],
				...colors(w),
				["anchor", isStatus ? '"w"' : oneOf(p.text("anchor"), ANCHORS)],
				...labelOptions(w, picture),
				["bd", isStatus ? 1 : undefined],
			]);
			return place();
		}

		case "image": {
			const picture = photo(w, "imageSrc");
			form.create(ref, "tk.Label", PARENT, [
				["image", picture],
				["text", picture ? undefined : '"[Image]"'],
				["bg", quoted(p.color("bgColor"))],
			]);
			return place();
		}

		case "entry":
		case "passwordinput": {
			const isPassword = widget.type === "passwordinput";
			const validator = commandName(p.text("validatecommand")?.match(/(?:self\.)?[A-Za-z_]\w*/)?.[0]) || undefined;
			if (validator) {
				form.methods.set(validator, {
					params: "self, value=None",
					defaultBody: ["# Return False to refuse what was typed; value is the new text", "return True"],
				});
			}
			return entry(w, ref, place, [
				["show", isPassword ? '"*"' : quoted(p.text("show"))],
				["state", oneOf(p.text("state"), "normal disabled readonly")],
				...selectionColors(w),
				["insertbackground", quoted(p.color("insertbackground"))],
				["disabledforeground", quoted(p.color("disabledforeground"))],
				["disabledbackground", quoted(p.color("disabledbackground"))],
				["validate", oneOf(p.text("validate"), "none focusin focusout focus key all")],
				["validatecommand", validator && `(self.root.register(self.${validator}), "%P")`],
				["exportselection", p.bool("exportselection") === undefined ? undefined : p.bool("exportselection") ? 1 : 0],
				["takefocus", p.bool("takefocus") === undefined ? undefined : p.bool("takefocus") ? 1 : 0],
				["cursor", oneOf(p.text("cursor"), CURSORS)],
			]);
		}

		case "frame":
		case "labelframe": {
			const isGroup = widget.type === "labelframe";
			const relief = p.text("relief") ?? "flat";
			form.create(ref, isGroup ? "tk.LabelFrame" : "tk.Frame", PARENT, [
				["text", isGroup ? py(p.text("labelText") ?? "Group") : undefined],
				["font", isGroup ? font(w) : undefined],
				["bg", quoted(p.color("bgColor"))],
				["fg", isGroup ? quoted(p.color("fgColor")) : undefined],
				// Tk derives the colours of its 3-D borders from bg; only a flat border has its own.
				...(relief === "flat"
					? border(w)
					: ([["relief", oneOf(relief, RELIEFS)], ["bd", p.integer("borderWidth")]] as Option[])),
			]);
			return place();
		}

		case "checkbox":
		case "toggle":
		case "switch":
		case "radio": {
			const isRadio = widget.type === "radio";
			form.create(ref, isRadio ? "tk.Radiobutton" : "tk.Checkbutton", PARENT, [
				["text", py(p.text("text") ?? (isRadio ? "Radio Option" : widget.type === "checkbox" ? "Checkbox" : ""))],
				["variable", `self.${variableName(widget)}`],
				["value", isRadio ? py(radioValue(widget)) : undefined],
				["font", font(w)],
				...colors(w),
				["selectcolor", quoted(p.color("selectcolor"))],
				["highlightthickness", behindOf(widget) ? 0 : undefined],
				["indicatoron", p.bool("indicatoron") === false ? 0 : undefined],
				["justify", oneOf(p.text("justify"), JUSTIFY)],
				["anchor", p.bool("indicatoron") === false ? undefined : '"w"'],
				["command", w.command()],
			]);
			return place();
		}

		case "combobox": {
			const values = p.list("values", ["Option 1", "Option 2", "Option 3"]);
			const style = w.style("TCombobox", [
				["fieldbackground", quoted(p.color("bgColor"))],
				["foreground", quoted(p.color("fgColor"))],
			]);
			form.create(ref, "ttk.Combobox", PARENT, [
				["values", pyList(values)],
				["state", oneOf(p.text("state") ?? "readonly", "normal readonly disabled")],
				["justify", oneOf(p.text("justify"), JUSTIFY)],
				["font", font(w)],
				["style", style],
			]);
			place();
			if (values.length > 0) form.line(`${ref}.current(0)  # Select first item`);
			return;
		}

		case "optionmenu": {
			const listed = p.list("values", ["Option 1", "Option 2", "Option 3"]);
			const values = listed.length > 0 ? listed : [""]; // tk.OptionMenu needs at least one
			form.line(`${ref}_var = tk.StringVar(value=${py(p.text("selected") ?? values[0])})`);
			const command = w.command();
			form.line(
				`${ref} = tk.OptionMenu(self.root, ${ref}_var, ${values.map(py).join(", ")}${command ? `, command=${command}` : ""})`,
			);
			const look = [...colors(w), ["font", font(w)] as Option].filter(([, value]) => value !== undefined);
			if (look.length > 0) form.create("", `${ref}.config`, null, look);
			return place();
		}

		case "textarea":
			form.create(ref, "tk.Text", PARENT, [
				["font", font(w)],
				["wrap", oneOf(p.text("wrap"), "none char word")],
				["undo", p.bool("undo") ? "True" : undefined],
				["maxundo", p.integer("maxundo") || undefined],
				...colors(w),
				...selectionColors(w),
				...border(w),
			]);
			return place();

		case "slider": {
			const interval = p.number("tickinterval");
			form.create(ref, "tk.Scale", PARENT, [
				...range(w, 100),
				["orient", oneOf(p.text("orient") ?? "horizontal", "horizontal vertical")],
				["resolution", p.number("resolution")],
				["tickinterval", interval || undefined],
				// The number above the slider would leave no room for the slider itself.
				["showvalue", p.bool("showvalue") === false || (p.text("orient") !== "vertical" && height < 40) ? 0 : undefined],
				["digits", p.integer("digits") || undefined],
				["bg", quoted(p.color("bgColor"))],
				["command", w.command()],
			]);
			return place();
		}

		case "spinbox":
		case "doublespinbox": {
			const isFloat = widget.type === "doublespinbox";
			const decimals = Math.min(10, Math.max(0, p.integer("decimals") ?? 2));
			if (isFloat) {
				form.line(`${ref}_var = tk.StringVar(value="${(p.number("value") ?? 0).toFixed(decimals)}")`);
			}
			form.create(ref, "tk.Spinbox", PARENT, [
				...range(w, isFloat ? 99.99 : 100),
				["increment", (isFloat ? p.number("singleStep") || 0.1 : p.number("increment") || 1)],
				["format", isFloat ? `"%.${decimals}f"` : undefined],
				["textvariable", isFloat ? `${ref}_var` : undefined],
				["font", font(w)],
				...colors(w),
				...border(w),
				["command", spinCommand(w)],
			]);
			return place();
		}

		case "listbox": {
			form.create(ref, "tk.Listbox", PARENT, [
				["selectmode", oneOf(p.text("selectMode") ?? "browse", "single browse multiple extended") ?? '"browse"'],
				["activestyle", oneOf(p.text("activestyle"), "dotbox none underline")],
				["font", font(w)],
				...colors(w),
				...selectionColors(w),
				...border(w),
			]);
			place();
			const items = p.list("items", ["Item 1", "Item 2", "Item 3"]);
			if (items.length > 0) form.line(`${ref}.insert("end", ${items.map(py).join(", ")})`);
			return;
		}

		case "progressbar":
		case "activityindicator": {
			const isActivity = widget.type === "activityindicator";
			const mode = p.choice("mode", ["determinate", "indeterminate"]) ?? (isActivity ? "indeterminate" : "determinate");
			const style = w.style("Horizontal.TProgressbar", [
				["troughcolor", quoted(isActivity ? (p.color("troughColor") ?? p.color("bgColor")) : p.color("bgColor"))],
				["background", quoted(p.color(isActivity ? "barColor" : "fgColor"))],
				["bordercolor", isActivity && p.color("troughColor") ? quoted(p.color("bgColor")) : undefined],
			]);
			form.create(ref, "ttk.Progressbar", PARENT, [
				["mode", py(mode)],
				["maximum", isActivity ? undefined : p.number("maximum") || 100],
				["style", style],
			]);
			place();
			if (mode === "determinate") form.line(`# Set value: ${ref}["value"] = 50`);
			else if (p.bool("running") !== false) form.line(`${ref}.start(${isActivity ? 50 : ""})  # Call stop() to end the animation`);
			return;
		}

		case "separator": {
			const orientation = p.choice("orientation", ["horizontal", "vertical"]) ?? "horizontal";
			const style = w.style("TSeparator", [["background", quoted(p.color("bgColor"))]]);
			form.create(ref, "ttk.Separator", PARENT, [["orient", py(orientation)], ["style", style]]);
			return place();
		}

		case "scrollbar":
			form.create(ref, "ttk.Scrollbar", PARENT, [
				["orient", py(p.choice("orientation", ["horizontal", "vertical"]) ?? "vertical")],
			]);
			form.line(`# Connect it: ${ref}.config(command=self.other.yview) and self.other.config(yscrollcommand=${ref}.set)`);
			return place();

		case "canvas":
			form.create(ref, "tk.Canvas", PARENT, [
				["bg", quoted(p.color("canvasBgColor"))],
				["highlightthickness", p.integer("borderWidth")],
				["highlightbackground", quoted(p.color("borderColor"))],
				["scrollregion", numbers(p.text("scrollregion"), 4)],
				["confine", p.bool("confine") === false ? "False" : undefined],
			]);
			return place();

		case "menubar":
			return w.menubar([...colors(w), ["font", font(w)]]);

		case "table":
		case "treeview":
			return w.tree(PARENT, font(w));

		case "notebook": {
			const style = w.style("TNotebook.Tab", [
				["font", font(w)],
				["foreground", quoted(p.color("fgColor"))],
			]);
			form.create(ref, "ttk.Notebook", PARENT, [["style", style]]);
			const background = p.color("bgColor");
			p.list("tabs", ["Tab 1", "Tab 2", "Tab 3"]).forEach((tab, i) => {
				form.create(`${ref}_tab_${i}`, "tk.Frame", ref, [["bg", quoted(background)]]);
				form.line(`${ref}.add(${ref}_tab_${i}, text=${py(tab)})`);
			});
			return place();
		}

		case "scrollframe": {
			const background = quoted(p.color("bgColor"));
			form.line("# Scrollable frame: put widgets into the frame, the canvas scrolls it");
			form.create(`${ref}_canvas`, "tk.Canvas", PARENT, [["bg", background], ...border(w)]);
			form.line(`${ref}_scrollbar = ttk.Scrollbar(self.root, orient="vertical", command=${ref}_canvas.yview)`);
			form.create(ref, "tk.Frame", `${ref}_canvas`, [["bg", background]]);
			form.line(`${ref}.bind("<Configure>", lambda event: ${ref}_canvas.config(scrollregion=${ref}_canvas.bbox("all")))`);
			form.line(`${ref}_canvas.create_window((0, 0), window=${ref}, anchor="nw")`);
			form.line(`${ref}_canvas.config(yscrollcommand=${ref}_scrollbar.set)`);
			form.placeAt(`${ref}_canvas`, x, y, width - 16, height);
			form.placeAt(`${ref}_scrollbar`, x + width - 16, y, 16, height);
			return;
		}

		case "panedwindow": {
			const vertical = (p.text("orientation") ?? p.text("orient")) === "vertical";
			const background = quoted(p.color("bgColor"));
			form.create(ref, "tk.PanedWindow", PARENT, [
				["orient", vertical ? '"vertical"' : '"horizontal"'],
				["sashwidth", p.integer("sashWidth")],
				["sashrelief", '"raised"'],
				["bg", background],
			]);
			const half = vertical ? `height=${Math.round(height / 2)}` : `width=${Math.round(width / 2)}`;
			for (const pane of [`${ref}_pane1`, `${ref}_pane2`]) {
				form.create(pane, "tk.Frame", ref, [["bg", background]]);
				form.line(`${ref}.add(${pane}, ${half}, stretch="always")`);
			}
			return place();
		}

		case "toolbar": {
			const background = quoted(p.color("bgColor"));
			form.create(ref, "tk.Frame", PARENT, [["bd", 1], ["relief", '"raised"'], ["bg", background]]);
			place();
			for (const item of w.toolbarItems()) {
				if (!item) {
					form.line(`ttk.Separator(${ref}, orient="vertical").pack(side="left", fill="y", padx=2, pady=4)`);
					continue;
				}
				const options: Option[] = [
					["text", py(item.label)],
					["relief", '"flat"'],
					...colors(w),
					["font", font(w)],
					["command", item.command],
				];
				const args = options.filter(([, value]) => value !== undefined).map(([key, value]) => `${key}=${value}`);
				form.line(`tk.Button(${ref}, ${args.join(", ")}).pack(side="left", padx=2, pady=2)`);
			}
			return;
		}

		case "messagebox":
		case "inputdialog":
		case "colorpicker": {
			const fallback = { messagebox: "Show Message", inputdialog: "Ask Input...", colorpicker: "Choose Color" };
			const command =
				widget.type === "messagebox" ? w.messageBox() : widget.type === "colorpicker" ? w.colorCommand() : askCommand(w);
			form.create(ref, "tk.Button", PARENT, [
				["text", py(p.text("text") ?? fallback[widget.type])],
				...colors(w),
				["font", font(w)],
				...border(w).filter(([key]) => key !== "relief"),
				["command", command],
			]);
			return place();
		}

		case "filepicker": {
			const button = 66;
			entry(w, `${ref}_entry`, () => form.placeAt(`${ref}_entry`, x, y, width - button - 4, height));
			form.line(`${ref} = ${ref}_entry`);
			form.line(`${ref}_btn = tk.Button(self.root, text="Browse", command=${w.browseCommand()})`);
			form.placeAt(`${ref}_btn`, x + width - button, y, button, height);
			return;
		}

		case "datepicker": {
			const button = 30;
			entry(w, `${ref}_entry`, () => form.placeAt(`${ref}_entry`, x, y, width - button - 4, height));
			form.line(`${ref} = ${ref}_entry`);
			form.line(`${ref}_btn = tk.Button(self.root, text="\\u25BC", command=${w.todayCommand()})`);
			form.placeAt(`${ref}_btn`, x + width - button, y, button, height);
			return;
		}

		case "timepicker":
			entry(w, ref, place, [["justify", p.text("justify") ? undefined : '"center"']]);
			form.line(`${ref}.insert(0, ${w.currentTime()})`);
			return;

		case "hyperlink":
			form.create(ref, "tk.Label", PARENT, [
				["text", py(p.text("text") ?? "Click here")],
				["fg", py(p.color("fgColor") ?? "#3b82f6")],
				["bg", quoted(p.color("bgColor"))],
				["font", font(w, true)],
				["cursor", '"hand2"'],
			]);
			place();
			return w.openOnClick();

		case "timer":
			form.create(ref, "tk.Label", PARENT, [
				["text", py(p.text("text") ?? "00:00:00")],
				["font", font(w)],
				...colors(w),
			]);
			place();
			return w.startTimer();

		case "led":
			return w.led(PARENT);

		// Not in the Tkinter palette, but a design can bring them along from another framework.
		case "chart":
		case "webview":
		case "calendar": {
			const library = { chart: "matplotlib", webview: "tkinterweb", calendar: "tkcalendar" }[widget.type];
			const title = p.text("chartTitle") ?? p.text("url") ?? widget.type;
			form.line(`# Tkinter has no ${widget.type}; this is a placeholder for one from: pip install ${library}`);
			form.create(ref, "tk.Label", PARENT, [["text", py(title)], ["relief", '"sunken"'], ["bg", quoted(p.color("bgColor"))]]);
			return place();
		}

		default:
			form.line(`# WARNING: Widget type '${widget.type}' is not supported by Tkinter`);
	}
}

/** Command of the button that asks for a line of text. */
function askCommand(w: TkWidget): string {
	const { form, p } = w;
	const own = w.commandHandlers();
	if (own.length > 0) return callAll(own)!;
	form.imports.add("from tkinter import simpledialog");
	const initial = p.text("defaultValue");
	const name = w.defaultHandler(`${w.name}_handler`, [
		`value = simpledialog.askstring(${py(p.text("title") ?? "Input")}, ${py(p.text("prompt") ?? "Enter a value:")}${initial ? `, initialvalue=${py(initial)}` : ""})`,
		"if value is not None:",
		'    print(f"Entered: {value}")',
	]);
	return `self.${name}`;
}

export function generateTkinterCode(
	widgets: Widget[],
	options: GeneratorOptions,
): string {
	// Backstop: guarantee every widget name is a valid, unique Python identifier
	// so `self.<name>` / derived handler names always compile (covers UI renames,
	// imported and legacy projects).
	const readable = withReadableText(normalizeWidgets(widgets, "tkinter", options), "#000000", true);
	widgets = readable.widgets;
	const lines: string[] = [];
	const form = new TkForm(TKINTER, widgets);
	for (const widget of widgets) {
		form.line("");
		form.line(`# ${widget.name}`);
		const w = new TkWidget(form, widget);
		buildWidget(w);
		w.bindRemaining();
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
	lines.push("Tkinter form designed with NuGenPyForge.");
	if (form.imports.has("from PIL import Image, ImageTk")) {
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
	lines.push(...form.imports);
	lines.push("");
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
	lines.push("        self.root.resizable(True, True)");
	lines.push("        # @NgPyForge:setup-begin");
	lines.push(
		`        self.root.geometry("${options.windowSize.width}x${options.windowSize.height}")`,
	);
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
	lines.push("        # @NgPyForge:setup-end");

	lines.push("        ");
	lines.push("        # Create widgets");
	lines.push("        self._create_widgets()");
	lines.push("    ");
	lines.push("    def _create_widgets(self):");
	lines.push('        """Create and place all widgets"""');
	lines.push("        # @NgPyForge:widget-begin");

	const setup = new TkForm(TKINTER, widgets);
	for (const helper of form.helpers.values()) {
		for (const line of helper) setup.line(line);
		setup.line("");
	}
	if (readable.ground) setup.line(`self.root.configure(bg="${readable.ground}")`);
	setup.createVariables("tk");
	lines.push(...setup.lines, ...form.lines);
	const coloredButtons = widgets.filter((w) => /^(button|messagebox|inputdialog|colorpicker)$/.test(w.type) && textColor(new Props(w)));
	if (coloredButtons.length > 0) {
		lines.push(
			"        # macOS draws buttons itself, without the background: text made for it would be hard to read",
			'        if self.root.tk.call("tk", "windowingsystem") == "aqua":',
			`            for button in (${coloredButtons.map((w) => `self.${w.name},`).join(" ")}):`,
			'                button.configure(foreground=button.configure("foreground")[3])',
		);
	}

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
