/**
 * What the Tkinter and CustomTkinter generators share: collecting lines,
 * imports and handler methods, geometry managers, wiring events, and the parts
 * CustomTkinter borrows from Tk (menus, tables, dialogs, timers, LEDs).
 */
import type { Widget } from "@/lib/types";
import { TK_SEQUENCES, canonicalTkEvent } from "@/lib/events/tkinter-events";
import { commandName, handlerMethod, widgetEvents, type HandlerOptions } from "./handlers";
import { Props, fileTypes, menuSlug, py, pyList, strftimeDate, toolSlug, uniqueSlugs } from "./props";

/** Keyword argument; undefined values are left out. */
export type Option = [name: string, value: string | number | undefined];

export interface TkFlavor {
	/** The window inside the generated class. */
	window: "self.root" | "self";
	/** Method that changes options after construction. */
	configure: "config" | "configure";
	/** Background option of the flavor's own button and label. */
	background: "bg" | "fg_color";
	/** Events that run through the widget's `command` option. */
	commandEvents: Record<string, string[]>;
	/** Those of the above whose callback receives the new value. */
	valueCommands: ReadonlySet<string>;
	/** Virtual events, by widget type. */
	virtualEvents: Record<string, Record<string, string>>;
}

const TREE_EVENTS = {
	select: "<<TreeviewSelect>>",
	expand: "<<TreeviewOpen>>",
	collapse: "<<TreeviewClose>>",
};
export const TREE_VIRTUAL_EVENTS = { table: TREE_EVENTS, treeview: TREE_EVENTS };

/** Widgets that have to take the keyboard focus before key events reach them. */
const NEEDS_FOCUS = new Set(["canvas"]);

export class TkForm {
	readonly lines: string[] = [];
	readonly imports = new Set<string>();
	readonly methods = new Map<string, HandlerOptions>();
	/** Handlers every widget of a kind has. */
	readonly ownHandlers = new Set<string>();
	/** Local helper functions the widgets need, by name. */
	readonly helpers = new Map<string, string[]>();
	/** Tk refuses to mix pack and grid in one window; the less used one falls back to place(). */
	private readonly manager: "pack" | "grid";

	constructor(
		readonly flavor: TkFlavor,
		readonly widgets: Widget[],
	) {
		const count = (type: string) => widgets.filter((w) => w.layout.type === type).length;
		this.manager = count("grid") > count("pack") ? "grid" : "pack";
	}

	line(text: string) {
		this.lines.push(text ? `        ${text}` : "");
	}

	/** `target = callee(first, option=…)`, on one line when it's short. */
	create(target: string, callee: string, first: string | null, options: Option[]) {
		const args = [
			...(first ? [first] : []),
			...options.filter(([, value]) => value !== undefined).map(([name, value]) => `${name}=${value}`),
		];
		const call = target ? `${target} = ${callee}` : callee;
		const oneLine = `${call}(${args.join(", ")})`;
		if (args.length <= 3 && oneLine.length <= 100) this.line(oneLine);
		else {
			this.line(`${call}(`);
			for (const arg of args) this.line(`    ${arg},`);
			this.line(")");
		}
	}

	/** Put a widget where the designer shows it. CustomTkinter sizes its widgets in the constructor. */
	place(target: string, widget: Widget, withSize: boolean) {
		const { layout, position, size } = widget;
		if (layout.type === "place" || layout.type !== this.manager) {
			if (layout.type !== "place") {
				this.line("# Placed by position: pack and grid can't be mixed in one window");
			}
			const at = layout.type === "place" ? { ...position, ...size, ...layout } : { ...position, ...size };
			this.placeAt(target, at.x, at.y, withSize ? at.width : undefined, withSize ? at.height : undefined);
			return;
		}
		const padding = (["padx", "pady", "ipadx", "ipady"] as const)
			.filter((key) => layout[key])
			.map((key) => `${key}=${layout[key]}`);
		if (layout.type === "grid") {
			const options = [
				`row=${layout.row ?? 0}`,
				`column=${layout.column ?? 0}`,
				...(layout.rowspan && layout.rowspan > 1 ? [`rowspan=${layout.rowspan}`] : []),
				...(layout.columnspan && layout.columnspan > 1 ? [`columnspan=${layout.columnspan}`] : []),
				...(layout.sticky ? [`sticky="${layout.sticky}"`] : []),
				...padding,
			];
			this.line(`${target}.grid(${options.join(", ")})`);
		} else if (layout.type === "pack") {
			const options = [
				...(layout.side ? [`side="${layout.side}"`] : []),
				...(layout.fill ? [`fill="${layout.fill}"`] : []),
				...(layout.expand !== undefined ? [`expand=${layout.expand ? "True" : "False"}`] : []),
				...padding,
				...(layout.anchor ? [`anchor="${layout.anchor}"`] : []),
			];
			this.line(`${target}.pack(${options.join(", ")})`);
		}
	}

	placeAt(target: string, x: number, y: number, width?: number, height?: number) {
		const options = Object.entries({ x, y, width, height })
			.filter(([, value]) => Number.isFinite(value))
			.map(([key, value]) => `${key}=${Math.round(value as number)}`);
		this.line(`${target}.place(${options.join(", ")})`);
	}

	/** The handler methods, in the order they were first needed; those of events come last. */
	methodLines(): string[] {
		const code = new Map<string, string>();
		for (const widget of this.widgets) {
			for (const [name, text] of Object.entries(widget.events ?? {})) {
				if (text?.trim()) code.set(name, text);
				if (!this.methods.has(name)) this.methods.set(name, { params: "self, event=None" });
			}
		}
		const own = ([name]: [string, HandlerOptions]) => (this.ownHandlers.has(name) ? 0 : 1);
		return [...this.methods].sort((a, b) => own(a) - own(b)).flatMap(([name, options]) => [
			...handlerMethod(name, code.get(name), options),
			"    ",
		]);
	}

	/** Variables shared by checkboxes, switches and radio buttons. */
	createVariables(module: "tk" | "ctk") {
		const variables = new Map<string, string>();
		for (const widget of this.widgets) {
			const p = new Props(widget);
			const name = variableName(widget);
			if (!name || variables.has(name)) continue;
			if (widget.type === "radio") {
				// Starts at the first option, so exactly one button of the group is selected.
				variables.set(name, `${module}.StringVar(value=${py(radioValue(widget))})`);
			} else {
				variables.set(name, `${module}.BooleanVar(${p.bool("checked") ? "value=True" : ""})`);
			}
		}
		for (const [name, value] of variables) this.line(`self.${name} = ${value}`);
	}
}

export function radioValue(widget: Widget): string {
	return new Props(widget).text("value") ?? widget.name;
}

/** The attribute holding a checkbox's or radio button's variable. */
export function variableName(widget: Widget): string | undefined {
	const given = commandName(widget.props.variable);
	if (widget.type === "radio") return given || "radio_group_var";
	if (["checkbox", "toggle", "switch"].includes(widget.type)) return given || `${widget.name}_var`;
	return undefined;
}

export class TkWidget {
	readonly p: Props;
	readonly name: string;
	readonly ref: string;
	readonly type: string;
	readonly width: number;
	readonly height: number;
	/** Events that still need wiring. */
	private pending: [event: string, handler: string][];
	private readonly bound = new Set<string>();

	constructor(
		readonly form: TkForm,
		readonly widget: Widget,
	) {
		this.p = new Props(widget);
		this.name = widget.name;
		this.ref = `self.${widget.name}`;
		this.type = widget.type;
		this.width = Math.round(widget.size.width);
		this.height = Math.round(widget.size.height);
		this.pending = widgetEvents(widget).map(([event, handler]) => [canonicalTkEvent(event), handler]);
	}

	/** Handlers of these events, which the caller now wires. `param` names what they receive. */
	take(events: string[], param = "event"): string[] {
		const taken = this.pending.filter(([event]) => events.includes(event)).map(([, handler]) => handler);
		this.pending = this.pending.filter(([, handler]) => !taken.includes(handler));
		for (const handler of taken) {
			if (!this.form.methods.has(handler)) this.form.methods.set(handler, { params: `self, ${param}=None` });
		}
		return taken;
	}

	/** Handler methods run by the `command` option: the `command` property and the matching events. */
	commandHandlers(param = "event"): string[] {
		const own = commandName(this.p.raw("command"));
		if (own) this.form.methods.set(own, { params: `self, ${param}=None` });
		const events = this.take(this.form.flavor.commandEvents[this.type] ?? [], param);
		return [...new Set([...(own ? [own] : []), ...events])];
	}

	/** Value for the `command` option, or undefined when nothing is attached. */
	command(): string | undefined {
		const passesValue = this.form.flavor.valueCommands.has(this.type);
		return callAll(this.commandHandlers(passesValue ? "value" : "event"), passesValue ? "value" : undefined);
	}

	/** The handler behind a widget that exists to open a dialog; users can replace it. */
	defaultHandler(name: string, body?: string[]): string {
		this.form.ownHandlers.add(name);
		this.form.methods.set(name, { params: "self, event=None", defaultBody: body });
		return name;
	}

	/** Bind everything that has no more specific trigger. */
	bindRemaining() {
		const { form, ref } = this;
		if (NEEDS_FOCUS.has(this.type) && this.pending.some(([event]) => event.startsWith("key_"))) {
			this.bind("<Button-1>", `lambda event: ${ref}.focus_set()`);
		}
		for (const [event, handler] of this.pending) {
			if (["date_change", "time_change"].includes(event)) {
				form.methods.set(handler, { params: "self, value=None" });
				this.bind("<KeyRelease>", `lambda event: self.${handler}(${ref}.get())`);
				continue;
			}
			const sequence = form.flavor.virtualEvents[this.type]?.[event] ?? TK_SEQUENCES[event];
			if (event === "text_modified") {
				// Tk reports the first change only, until the flag is cleared.
				this.bind(
					"<<Modified>>",
					`lambda event: ${ref}.edit_modified() and (self.${handler}(event), ${ref}.edit_modified(False))`,
				);
			} else if (event === "right_click") {
				this.bind("<Button-2>", `self.${handler}`, "  # right button on macOS");
				this.bind("<Button-3>", `self.${handler}`);
			} else if (sequence) this.bind(sequence, `self.${handler}`);
			// Anything else is unknown to Tk: the method is still generated, for the user to call.
		}
		this.pending = [];
	}

	bind(sequence: string, callback: string, comment = "") {
		const add = this.bound.has(sequence) ? ', add="+"' : "";
		this.bound.add(sequence);
		this.form.line(`${this.ref}.bind("${sequence}", ${callback}${add})${comment}`);
	}

	// ── Parts both flavors build the same way ────────────────────────────────

	/** Line that loads a picture into `self.<name>_photo`; `wrap` turns the PIL image into what the toolkit shows. */
	image(source: string, wrap: (image: string) => string): string {
		const { form, name } = this;
		const data = source.match(/^data:[^,]*;base64,([\s\S]*)$/)?.[1];
		form.imports.add("from PIL import Image, ImageTk");
		if (data) {
			form.imports.add("import base64");
			form.imports.add("from io import BytesIO");
		}
		const file = data ? `BytesIO(base64.b64decode("${data.replace(/\s/g, "")}"))` : py(source);
		form.line("try:");
		form.line(`    self.${name}_photo = ${wrap(`Image.open(${file})`)}`);
		form.line("except OSError as error:");
		form.line(`    print(f"Could not load the image of ${name}: {error}")`);
		form.line(`    self.${name}_photo = None`);
		return `self.${name}_photo`;
	}

	/** Set ttk style options for this widget only; returns the style's name. */
	style(base: string, options: Option[]): string | undefined {
		const set = options.filter(([, value]) => value !== undefined);
		if (set.length === 0) return undefined;
		const style = `${this.name}.${base}`;
		this.form.create("", "ttk.Style().configure", `"${style}"`, set);
		return `"${style.replace(/\.Tab$|\.Heading$/, "")}"`;
	}

	/** ttk.Treeview with column headings, used for tables and trees. */
	tree(parent: string, font: string | undefined) {
		const { form, p, ref } = this;
		const columns = p.list("columns", ["Name", "Value"]).filter(Boolean);
		const style = this.style("Treeview", [
			["background", quoted(p.color("bgColor"))],
			["fieldbackground", quoted(p.color("bgColor"))],
			["foreground", quoted(p.color("fgColor"))],
			["font", font],
			["rowheight", p.integer("fontSize") ? Math.max(20, p.integer("fontSize")! * 2) : undefined],
		]);
		if (font) this.style("Treeview.Heading", [["font", font]]);
		const headings = p.bool("heading") !== false;
		form.create(ref, "ttk.Treeview", parent, [
			["columns", `(${columns.map((c) => `${py(c)},`).join(" ").replace(/,$/, columns.length > 1 ? "" : ",")})`],
			["show", headings ? '"headings"' : this.type === "treeview" ? '"tree"' : '""'],
			["style", style],
		]);
		const sort = this.take(["table_sort"], "column");
		const width = Math.max(40, Math.floor(this.width / Math.max(1, columns.length)));
		for (const column of columns) {
			const command = sort.length > 0 ? `, command=lambda: ${calls(sort, py(column))}` : "";
			form.line(`${ref}.heading(${py(column)}, text=${py(column)}${command})`);
			form.line(`${ref}.column(${py(column)}, width=${width})`);
		}
		form.place(ref, this.widget, true);
	}

	menubar(options: Option[]) {
		const { form, p, name, ref } = this;
		const set = options.filter(([, value]) => value !== undefined).map(([key, value]) => `, ${key}=${value}`);
		const clicked = this.take(["item_click"], "item");
		const opened = callAll(this.take(["menu_opened"]));
		form.line(`${ref} = tk.Menu(${form.flavor.window}${set.join("")})`);
		form.line(`${form.flavor.window}.config(menu=${ref})`);
		const titles = p.list("menus", ["File", "Edit", "View", "Help"]).filter(Boolean);
		for (const [title, slug] of uniqueSlugs(titles, menuSlug)) {
			const handler = `on_${name}_${slug}_item`;
			const menu = `${ref}_${slug}`;
			this.defaultHandler(handler);
			form.line(`${menu} = tk.Menu(${ref}, tearoff=0${opened ? `, postcommand=${opened}` : ""}${set.join("")})`);
			form.line(`${ref}.add_cascade(label=${py(title)}, menu=${menu})`);
			for (const item of ["Item 1", "Item 2"]) {
				const command =
					clicked.length > 0 ? `lambda: (self.${handler}(), ${calls(clicked, py(item))})` : `self.${handler}`;
				form.line(`${menu}.add_command(label="${item}", command=${command})`);
			}
		}
		this.pending = this.pending.filter(([event]) => event !== "click");
	}

	/** Toolbar items with the command each button runs; `null` marks a separator. */
	toolbarItems(): ({ label: string; command: string } | null)[] {
		const clicked = this.take(["button_click"], "item");
		const labels = this.p.list("toolbarItems", ["New", "Open", "Save"]).filter(Boolean);
		const slugs = uniqueSlugs(labels, toolSlug);
		return labels.map((label) => {
			if (label === "|") return null;
			const handler = `on_${this.name}_${slugs.get(label)}`;
			this.defaultHandler(handler);
			return {
				label,
				command:
					clicked.length > 0
						? `lambda: (self.${handler}(), ${calls(clicked, py(label))})`
						: `self.${handler}`,
			};
		});
	}

	statusText(): string {
		return this.p.list("sections", ["Ready"]).filter((s) => s && s !== "|").join("  |  ");
	}

	/** Command of the button that shows a message box, with a handler for each answer. */
	messageBox(): string {
		const { p } = this;
		const type = p.choice("messageType", ["info", "warning", "error", "question"]) ?? "info";
		const text = `${py(p.text("messageTitle") ?? "Information")}, ${py(p.text("messageText") ?? "This is a message.")}`;
		const icon = type === "question" ? "" : `, icon="${type}"`;
		const run = (handlers: string[]) => handlers.map((handler) => `self.${handler}()`);
		const [yes, no, ok, cancel, retry, closed] = [
			"yes_clicked", "no_clicked", "ok_clicked", "cancel_clicked", "retry_clicked", "closed",
		].map((event) => run(this.take([event])));
		const accepted = [...yes, ...retry, ...ok];
		const declined = [...no, ...cancel];

		let body: string[];
		const branch = (condition: string, positive: string[], negative: string[]) => [
			...(positive.length > 0 ? [`if ${condition}:`, ...positive.map((l) => `    ${l}`)] : []),
			...(negative.length > 0
				? [positive.length > 0 ? "else:" : `if not ${condition}:`, ...negative.map((l) => `    ${l}`)]
				: []),
		];
		if ((yes.length > 0 || no.length > 0) && cancel.length > 0) {
			body = [
				`answer = messagebox.askyesnocancel(${text}${icon})  # None when cancelled`,
				"if answer:",
				...(accepted.length > 0 ? accepted : ["pass"]).map((l) => `    ${l}`),
				"elif answer is None:",
				...cancel.map((l) => `    ${l}`),
				...(no.length > 0 ? ["else:", ...no.map((l) => `    ${l}`)] : []),
			];
		} else if (yes.length > 0 || no.length > 0) {
			body = branch(`messagebox.askyesno(${text}${icon})`, accepted, declined);
		} else if (retry.length > 0) {
			body = branch(`messagebox.askretrycancel(${text}${icon})`, accepted, declined);
		} else if (cancel.length > 0) {
			body = branch(`messagebox.askokcancel(${text}${icon})`, accepted, declined);
		} else if (type === "question") {
			body = [`answer = messagebox.askyesno(${text})`, 'print("Yes" if answer else "No")', ...ok];
		} else {
			body = [`messagebox.show${type}(${text})`, ...ok];
		}
		const name = commandName(p.raw("command")) || `on_${this.name}_click`;
		this.defaultHandler(name, [...body, ...closed]);
		return callAll([...new Set([name, ...this.commandHandlers()])])!;
	}

	/** Command of a file picker's Browse button. */
	browseCommand(): string {
		this.form.imports.add("from tkinter import filedialog");
		const kind = this.p.choice("filetype", ["file", "folder", "save"]);
		const types = fileTypes(this.p.text("filetypes")).map(([label, patterns]) => `(${py(label)}, ${py(patterns.join(" "))})`);
		const options = types.length > 0 ? `filetypes=[${[...types, '("All files", "*.*")'].join(", ")}]` : "";
		const dialog =
			kind === "folder"
				? "filedialog.askdirectory()"
				: `filedialog.${kind === "save" ? "asksaveasfilename" : "askopenfilename"}(${options})`;
		const name = this.defaultHandler(`on_${this.name}_browse`, [
			`path = ${dialog}`,
			"if path:",
			`    ${this.ref}.delete(0, "end")`,
			`    ${this.ref}.insert(0, path)`,
			...this.take(["file_select"], "path").map((handler) => `    self.${handler}(path)`),
		]);
		return `self.${name}`;
	}

	/** Command of a date picker's button. */
	todayCommand(): string {
		this.form.imports.add("import time");
		const handlers = this.pending.filter(([event]) => event === "date_change").map(([, handler]) => handler);
		const name = commandName(this.p.raw("command")) || `on_${this.name}_pick`;
		this.defaultHandler(name, [
			"# Fills in today's date. For a popup calendar: pip install tkcalendar",
			`today = time.strftime(${py(strftimeDate(this.p.text("dateFormat")))})`,
			`${this.ref}.delete(0, "end")`,
			`${this.ref}.insert(0, today)`,
			...handlers.map((handler) => `self.${handler}(today)`),
		]);
		return `self.${name}`;
	}

	/** Expression for the time a time picker starts with. */
	currentTime(): string {
		this.form.imports.add("import time");
		return `time.strftime(${this.p.text("timeFormat") === "12h" ? '"%I:%M:%S %p"' : '"%H:%M:%S"'})`;
	}

	/** Command of the button that opens the colour chooser. */
	colorCommand(): string {
		const { form, name, ref } = this;
		form.imports.add("from tkinter import colorchooser");
		form.line(`self.${name}_color = "${this.p.color("defaultColor") ?? "#3b82f6"}"`);
		const handler = this.defaultHandler(commandName(this.p.raw("command")) || `on_${name}_pick`, [
			`color = colorchooser.askcolor(color=self.${name}_color)[1]`,
			"if color:",
			`    self.${name}_color = color`,
			`    ${ref}.${form.flavor.configure}(${form.flavor.background}=color)`,
			...this.take(["color_change"], "color").map((h) => `    self.${h}(color)`),
		]);
		return `self.${handler}`;
	}

	/** Open the link when the label is clicked. */
	openOnClick() {
		this.form.imports.add("import webbrowser");
		const name = `on_${this.name}_click`;
		this.defaultHandler(name, [`webbrowser.open(${py(this.p.text("url") ?? "https://example.com")})`]);
		this.bind("<Button-1>", callAll([...new Set([name, ...this.take(["click"])])], "event")!);
	}

	/** Call the tick handler every `interval` while `self.<name>_running` is set. */
	startTimer() {
		const { form, name, ref, p } = this;
		const { window, configure } = form.flavor;
		const interval = Math.max(1, p.integer("interval") ?? 1000);
		const tick = `on_${name}_tick`;
		const ticks = [...new Set([tick, ...this.take(["tick"])])];
		form.imports.add("import time");
		this.defaultHandler(tick, [
			`self.${name}_seconds += 1`,
			`elapsed = time.gmtime(self.${name}_seconds)`,
			`${ref}.${configure}(text=time.strftime("%H:%M:%S", elapsed))`,
		]);
		form.line(`self.${name}_seconds = 0`);
		form.line(`self.${name}_running = ${p.bool("running") ? "True" : "False"}  # set to True or False to start or stop`);
		form.line("");
		form.line(`def ${name}_loop():`);
		form.line(`    if self.${name}_running:`);
		for (const handler of ticks) form.line(`        self.${handler}()`);
		form.line(`    ${window}.after(${interval}, ${name}_loop)`);
		form.line("");
		form.line(`${window}.after(${interval}, ${name}_loop)`);
	}

	/** A round light on a canvas; it switches when clicked if something listens to that. */
	led(parent: string) {
		const { form, name, ref, p, width, height } = this;
		form.create(ref, "tk.Canvas", parent, [["width", width], ["height", height], ["highlightthickness", 0]]);
		form.place(ref, this.widget, true);
		form.line(`self.${name}_color = "${p.color("ledColor") ?? "#22c55e"}"`);
		form.line(`self.${name}_on = ${p.bool("on") === false ? "False" : "True"}`);
		form.create(`self.${name}_oval`, `${ref}.create_oval`, `2, 2, ${width - 2}, ${height - 2}`, [
			["fill", `self.${name}_color if self.${name}_on else "#6b7280"`],
			["outline", '"#d1d5db"'],
		]);
		const toggled = this.take(["toggle"]);
		if (toggled.length === 0) return;
		form.line("");
		form.line(`def toggle_${name}(event):`);
		form.line(`    self.${name}_on = not self.${name}_on`);
		form.line(`    ${ref}.itemconfig(self.${name}_oval, fill=self.${name}_color if self.${name}_on else "#6b7280")`);
		for (const handler of toggled) form.line(`    self.${handler}()`);
		form.line("");
		this.bind("<Button-1>", `toggle_${name}`);
	}
}

/** Colour or other plain value as a Python string, or undefined. */
export function quoted(value: string | undefined): string | undefined {
	return value === undefined ? undefined : py(value);
}

/** `self.a(x), self.b(x)` */
function calls(handlers: string[], argument = ""): string {
	return handlers.map((handler) => `self.${handler}(${argument})`).join(", ");
}

/** A callback that runs all handlers, passing on `argument` if the toolkit supplies one. */
export function callAll(handlers: string[], argument?: string): string | undefined {
	if (handlers.length === 0) return undefined;
	if (handlers.length === 1) return `self.${handlers[0]}`;
	return `lambda${argument ? ` ${argument}` : ""}: (${calls(handlers, argument ?? "")})`;
}

/** Keep `value` when it's one of the options Tk accepts. */
export function oneOf(value: string | undefined, allowed: string): string | undefined {
	return value !== undefined && allowed.split(" ").includes(value) ? py(value) : undefined;
}

export const RELIEFS = "flat raised sunken groove ridge solid";
export const ANCHORS = "center n ne e se s sw w nw";
/** Cursor names Tk has on every platform. */
export const CURSORS =
	"arrow hand1 hand2 watch xterm cross crosshair tcross plus fleet circle dot question_arrow pencil target " +
	"sb_h_double_arrow sb_v_double_arrow";

export { pyList };
