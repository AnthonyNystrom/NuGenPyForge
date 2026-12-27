// Toga (BeeWare) code generator
import type { GeneratorOptions, Widget } from "@/lib/types";
import { region } from "@/lib/codeMerge";
import { resolveTogaEvent, getWidgetEventsForType, TOGA_EVENT_NAMES } from "@/lib/events/toga-events";
import { getWidgetDefinitions } from "@/lib/types/definitions";
import { getWidgetCapability, isWidgetSupported } from "@/lib/widgetCapabilities";
import { withReadableText } from "./backdrop";
import { barsOf } from "./bars";
import { commandName, handlerMethod, normalizeWidgets } from "./handlers";
import { type Handler, handlerSection, indent } from "./sections";
import { togaLayout, type Margin, type TogaLayout } from "./togaLayout";
import {
	backgroundOf,
	dataUrlPayload,
	docText,
	foregroundOf,
	hexColor,
	isTrue,
	list,
	menuEntries,
	menuItems,
	num,
	str,
	strList,
	widgetEvents,
} from "./values";

/** Widgets that are commands of the app instead of controls in the window. */
const COMMAND_WIDGETS = ["toolbar", "menubar"];

const FONTS: Record<string, string> = {
	Monospace: "monospace",
	"Sans Serif": "sans-serif",
	Serif: "serif",
	Cursive: "cursive",
	Fantasy: "fantasy",
};
/** Size the designer shows for the platform's own font. */
const DEFAULT_FONT_SIZE = 13;

/** Menus the platform already has; a new group of the same name would be a second menu. */
const STANDARD_GROUPS: Record<string, string> = {
	file: "toga.Group.FILE",
	edit: "toga.Group.EDIT",
	view: "toga.Group.VIEW",
	window: "toga.Group.WINDOW",
	help: "toga.Group.HELP",
};

// ── Style ────────────────────────────────────────────────────────────────────

/** Margin arguments: the designed position plus what the padding properties add. */
function margins({ props, type }: Widget, offset: Margin): string {
	const usual = num(getWidgetDefinitions("toga")[type]?.defaultProps.packPadding, 5);
	const all = num([props.packPadding, props.padding], usual);
	const extra = [props.paddingTop, props.paddingRight, props.paddingBottom, props.paddingLeft].map(
		(side) => num(side, all) - usual,
	);
	const sides = extra.map((value, i) => Math.max(0, Math.round(value + (i === 0 ? offset.top : i === 3 ? offset.left : 0))));
	const names = ["margin_top", "margin_right", "margin_bottom", "margin_left"];
	return sides.flatMap((side, i) => (side > 0 ? [`${names[i]}=${side}`] : [])).join(", ");
}

/** Arguments of the widget's Pack style. `isFilled`: widgets of the design are placed inside it. */
function packStyle(widget: Widget, offset: Margin, isFilled: boolean): string {
	const { props, size, type } = widget;
	const styles: string[] = [];

	if (type === "frame" && isFilled) styles.push("direction=COLUMN");
	else if (type === "frame") {
		styles.push(direction(widget));
		const align = String(props.packAlignment ?? "start");
		if (/^(start|center|end)$/.test(align)) styles.push(`align_items="${align}"`);
	}

	const margin = margins(widget, offset);
	if (margin) styles.push(margin);

	const width = Math.round(num([size?.width, props.width], 0));
	const height = Math.round(num([size?.height, props.height], 0));
	if (width > 0) styles.push(`width=${width}`);
	if (height > 0) styles.push(`height=${height}`);
	const flex = num([props.packFlex, props.flex], 0);
	if (flex > 0) styles.push(`flex=${flex}`);

	if (type === "label") {
		const align = String(props.textAlignment ?? props.textAlign ?? "left").toLowerCase().replace("justified", "justify");
		if (/^(center|right|justify)$/.test(align)) styles.push(`text_align="${align}"`);
	}
	const background = backgroundOf(widget);
	const foreground = foregroundOf(widget);
	if (background) styles.push(`background_color="${background}"`);
	if (foreground) styles.push(`color="${foreground}"`);

	const family = FONTS[String(props.font ?? props.fontFamily)];
	const fontSize = Math.round(num(props.fontSize, DEFAULT_FONT_SIZE));
	if (family) styles.push(`font_family="${family}"`);
	if (fontSize > 0 && fontSize !== DEFAULT_FONT_SIZE) styles.push(`font_size=${fontSize}`);
	if (props.fontWeight === "bold") styles.push('font_weight="bold"');
	if (props.fontStyle === "italic") styles.push('font_style="italic"');
	if (String(props.visible) === "false") styles.push('visibility="hidden"');
	return styles.join(", ");
}

function direction({ props }: Widget): string {
	return `direction=${/^(row|horizontal)$/i.test(String(props.packDirection ?? props.orientation)) ? "ROW" : "COLUMN"}`;
}

// ── Widgets ──────────────────────────────────────────────────────────────────

/** A call on one line, or with one argument per line when it is long. */
function call(prefix: string, args: (string | false | null | undefined)[]): string[] {
	const used = args.filter(Boolean) as string[];
	const line = `${prefix}(${used.join(", ")})`;
	return line.length <= 90 ? [line] : [`${prefix}(`, ...used.map((arg) => `    ${arg},`), ")"];
}

/** `min=…, max=…, value=…` with the value inside the range. */
function range(min: number, max: number, value: number): string[] {
	const top = Math.max(min, max);
	return [`min=${min}`, `max=${top}`, `value=${Math.min(top, Math.max(min, value))}`];
}

function dateArg(name: string, value: unknown): string | null {
	const match = String(value ?? "").match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
	if (!match) return null;
	const [year, month, day] = match.slice(1).map(Number);
	const date = new Date(Date.UTC(year, month - 1, day));
	const exists = date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
	return exists ? `${name}=datetime.date(${year}, ${month}, ${day})` : null;
}

/** "Email, MinLength(3)" → the validators of toga.validators; anything else is left out. */
function validatorsArg(value: unknown): string | null {
	const calls = list(value).flatMap((entry) => {
		const match = entry.match(/^(Email|Integer|Number|Contains(?:Uppercase|Lowercase|Digit|Special))(?:\(\))?$/);
		if (match) return [`validators.${match[1]}()`];
		return /^(MinLength|MaxLength)\(\d+\)$/.test(entry) ? [`validators.${entry}`] : [];
	});
	return calls.length > 0 ? `validators=[${calls.join(", ")}]` : null;
}

/** Widgets that are a button which opens or starts them. */
const BEHIND_BUTTON = ["messagebox", "filepicker", "timer"];
const attributeOf = ({ name, type }: Widget) => `self.${name}${BEHIND_BUTTON.includes(type) ? "_button" : ""}`;

/** Lines that create the widget. `callbacks` are its `on_…=` arguments. */
function createWidget(widget: Widget, callbacks: string[], layout: TogaLayout): string[] {
	const { name, props, type } = widget;
	const self = `self.${name}`;
	const isFilled = layout.filled.has(widget.id);
	const style = `style=Pack(${packStyle(widget, layout.margins.get(widget.id) ?? { top: 0, left: 0 }, isFilled)})`;
	const make = (className: string, ...args: (string | false | null | undefined)[]) =>
		call(`${self} = toga.${className}`, [...args, ...callbacks, style]);
	const placeholder = props.placeholder ? `placeholder=${str(props.placeholder)}` : null;
	const readonly = isTrue(props.readonly) && "readonly=True";
	const disabled = String(props.enabled) === "false" ? [`${self}.enabled = False`] : [];

	switch (type) {
		case "button":
			return [...make("Button", str(props.text)), ...disabled];
		case "label":
			return [...make("Label", str(props.text))];
		case "statusbar":
			return ["# Toga has no status bar, so this is a label", ...make("Label", str(list(props.sections, "Ready").join("   |   ")))];
		case "checkbox":
		case "switch":
		case "toggle":
			return [
				...make("Switch", str(props.text), (isTrue(props.value) || isTrue(props.checked)) && "value=True"),
				...disabled,
			];

		case "entry":
		case "passwordinput": {
			const isPassword = type === "passwordinput" || Boolean(props.show);
			const value = props.value ?? props.text;
			return [
				...make(
					isPassword ? "PasswordInput" : "TextInput",
					value ? `value=${str(value)}` : null,
					placeholder,
					readonly,
					validatorsArg(props.validators),
				),
				...disabled,
			];
		}
		case "textarea": {
			const value = props.value ?? props.text;
			return [
				...make("MultilineTextInput", value ? `value=${str(value)}` : null, placeholder, readonly),
				...disabled,
			];
		}

		case "slider": {
			const ticks = Math.round(num(props.tick_count, 0));
			return [
				...make(
					"Slider",
					...range(num([props.min, props.from], 0), num([props.max, props.to], 100), num(props.value, 0)),
					ticks >= 2 && `tick_count=${ticks}`,
				),
				...disabled,
			];
		}
		case "spinbox":
		case "doublespinbox": {
			const step = num([props.step, props.singleStep, props.increment], type === "spinbox" ? 1 : 0.1);
			return [
				...make(
					"NumberInput",
					step > 0 && `step=${step}`,
					...range(num([props.min, props.from], 0), num([props.max, props.to], 100), num(props.value, 0)),
					readonly,
				),
				...disabled,
			];
		}
		case "progressbar": {
			const max = num([props.max, props.maximum], 100);
			const value = Math.max(0, Math.min(max, num(props.value, 0)));
			return [...make("ProgressBar", max > 0 && `max=${max}`, `value=${value}`, isTrue(props.running) && "running=True")];
		}

		case "combobox":
			return [
				...make("Selection", `items=${strList(list(props.values ?? props.items, "Option 1,Option 2,Option 3"))}`),
				...disabled,
			];
		case "listbox":
		case "table":
		case "treeview": {
			const fallback = type === "listbox" ? "Item" : "Name,Value";
			const headings = list(props.headings ?? props.columns, fallback);
			const rows = type === "listbox" ? list(props.items ?? props.values) : [];
			return [
				...make(
					"Table",
					strList(type === "listbox" ? headings.slice(0, 1) : headings),
					`data=[${rows.map((row) => `(${str(row)},)`).join(", ")}]`,
					isTrue(props.multiple_select) && "multiple_select=True",
				),
			];
		}
		case "detailedlist": {
			const count = Math.max(0, Math.min(200, Math.round(num(props.itemCount, 3))));
			const rows = Array.from({ length: count }, (_, i) => `    {"title": "Item ${i + 1}", "subtitle": "Subtitle ${i + 1}", "icon": None},`);
			return [`${name}_data = [`, ...rows, "]", ...make("DetailedList", `data=${name}_data`)];
		}

		case "datepicker":
			return [...make("DateInput", dateArg("min", props.minDate), dateArg("max", props.maxDate)), ...disabled];
		case "timepicker":
			return [
				"try:",
				...make("TimeInput").map((line) => `    ${line}`),
				"except NotImplementedError:  # Toga has no time picker on Linux",
				...make("TextInput", 'placeholder="HH:MM"').map((line) => `    ${line}`),
				...disabled,
			];
		case "colorpicker":
			return [
				"# Toga has no color picker, so the color is typed as a hex code",
				...make("TextInput", `value="${hexColor(props.initialColor) ?? "#000000"}"`, 'placeholder="#rrggbb"'),
				...disabled,
			];
		case "hyperlink":
			return ["# Toga has no link widget, so a button opens the page", ...make("Button", str(props.text || "Click here"))];

		case "messagebox":
		case "filepicker": {
			const text = props.buttonText || props.text || (type === "messagebox" ? "Show Message" : "Browse...");
			return [
				...call(`${self}_button = toga.Button`, [str(text), `on_press=${self}_handler`, style]),
			];
		}
		case "timer": {
			const runs = isTrue(props.enabled);
			return [
				...call(`${self}_button = toga.Button`, ['"Start Timer"', `on_press=${self}_start`, style]),
				`${self}_interval = ${Math.max(1, num(props.interval, 1000)) / 1000}  # seconds`,
				`${self}_running = False`,
				...(runs ? [`${self}_start(${self}_button)`] : []),
			];
		}

		case "image": {
			const source = String(props.imageSrc || props.image || props.src || "");
			const data = dataUrlPayload(source);
			return [
				...make("ImageView"),
				...(source
					? [
							"try:",
							`    ${self}.image = toga.Image(${data ? `base64.b64decode("${data}")` : str(source)})`,
							"except Exception as e:",
							'    print(f"Could not load image: {e}")',
						]
					: []),
			];
		}
		case "canvas":
			return [...make("Canvas")];
		case "led": {
			const width = num(widget.size?.width, 30);
			const height = num(widget.size?.height, 30);
			const color = isTrue(props.state) ? (hexColor(props.onColor) ?? "#00ff00") : (hexColor(props.offColor) ?? "#808080");
			return [
				...make("Canvas"),
				`led = ${self} if hasattr(${self}, "arc") else ${self}.context  # Toga 0.6 draws on the canvas itself`,
				"led.begin_path()",
				`led.arc(x=${width / 2}, y=${height / 2}, radius=${Math.max(1, Math.min(width, height) / 2 - 2)})`,
				`led.fill(color="${color}")`,
			];
		}

		case "frame":
			return [...make("Box")];
		case "scrollframe":
			return [
				...call(`${self}_content = toga.Box`, [`style=Pack(${isFilled ? "direction=COLUMN" : direction(widget)})`]),
				...make(
					"ScrollContainer",
					`horizontal=${String(props.horizontal) === "false" ? "False" : "True"}`,
					`vertical=${String(props.vertical) === "false" ? "False" : "True"}`,
					`content=${self}_content`,
				),
			];
		case "notebook": {
			const tabs = list(props.tabs, "Tab 1,Tab 2,Tab 3");
			return [
				...tabs.map((_, i) => `${self}_tab${i + 1} = toga.Box(style=Pack(direction=COLUMN))`),
				...make("OptionContainer", `content=[${tabs.map((tab, i) => `(${str(tab)}, ${self}_tab${i + 1})`).join(", ")}]`),
			];
		}
		case "panedwindow":
			return [
				`${self}_pane1 = toga.Box(style=Pack(direction=COLUMN))`,
				`${self}_pane2 = toga.Box(style=Pack(direction=COLUMN))`,
				...make("SplitContainer", `direction=toga.SplitContainer.${axis(widget)}`, `content=[${self}_pane1, ${self}_pane2]`),
			];
		case "separator":
			return [...make("Divider", `direction=toga.Divider.${axis(widget)}`)];

		case "webview": {
			const url = String(props.url ?? "");
			return [...make("WebView", `url=${str(/^https?:\/\/\S/i.test(url) ? url : "https://www.example.com")}`)];
		}
		case "activityindicator":
			return [...make("ActivityIndicator", String(props.running) !== "false" && "running=True")];

		case "toolbar":
			return toolbarLines(widget);
		case "menubar":
			return menubarLines(widget);
		default:
			return [...make("Box")];
	}
}

function axis({ props }: Widget): string {
	return /^v/i.test(String(props.direction ?? props.orientation ?? props.orient)) ? "VERTICAL" : "HORIZONTAL";
}

// ── Menus and toolbars ───────────────────────────────────────────────────────

/** Toolbar buttons; `section` counts the separators in front of a button. */
function toolbarButtons({ props }: Widget) {
	const entries = list(props.items ?? props.toolbarItems, "New,Open,Save");
	const buttons = menuItems(entries.filter((entry) => entry !== "|"));
	let section = 0;
	const sections = entries.flatMap((entry) => (entry === "|" ? (section++, []) : [section]));
	return buttons.map((button, i) => ({ ...button, section: sections[i] }));
}

function menusOf({ props }: Widget) {
	const menus = menuItems(list(props.menus, "File,Edit,Help"));
	const entries = menuItems(menus.flatMap(({ label }) => menuEntries(label)));
	let next = 0;
	return menus.map((menu) => ({ ...menu, entries: menuEntries(menu.label).map(() => entries[next++]) }));
}

/** The user's handler for all items, or a method per item. */
function itemHandler(widget: Widget, key: string): string {
	const own = attachedEvents(widget).find(({ target }) => target === "item_press");
	return `self.${own ? own.handler : `on_${widget.name}_${key}`}`;
}

function toolbarLines(widget: Widget): string[] {
	const names = toolbarButtons(widget).map(({ key }) => `self.${widget.name}_cmd_${key}`);
	return [
		...toolbarButtons(widget).flatMap(({ label, key, section }, i) =>
			call(`${names[i]} = toga.Command`, [
				itemHandler(widget, key),
				`text=${str(label)}`,
				section > 0 && `section=${section}`,
				`order=${i}`,
			]),
		),
		...call("self.main_window.toolbar.add", names),
	];
}

function menubarLines(widget: Widget): string[] {
	const names: string[] = [];
	const lines = menusOf(widget).flatMap(({ label, key, entries }, m) => {
		const group = `self.${widget.name}_group_${key}`;
		return [
			`${group} = ${STANDARD_GROUPS[label.toLowerCase()] ?? `toga.Group(${str(label)}, order=${m})`}`,
			...entries.flatMap((entry, i) => {
				const command = `self.${widget.name}_cmd_${entry.key}`;
				names.push(command);
				return call(`${command} = toga.Command`, [
					itemHandler(widget, entry.key),
					`text=${str(entry.label)}`,
					`group=${group}`,
					`order=${i}`,
				]);
			}),
		];
	});
	return [...lines, ...call("self.commands.add", names)];
}

// ── Events ───────────────────────────────────────────────────────────────────

/** The user's handlers with the Toga event each one is for (null: no such event). */
function attachedEvents(widget: Widget) {
	return widgetEvents(widget, TOGA_EVENT_NAMES).map(({ handler, code, event }) => ({
		handler,
		code,
		event,
		target: event === null ? (getWidgetEventsForType(widget.type)[0] ?? null) : resolveTogaEvent(widget.type, event),
	}));
}

function paramsFor(widget: Widget, event: string | null): string {
	if (widget.type === "messagebox") return "self, result";
	if (widget.type === "filepicker") return "self, path";
	if (widget.type === "canvas") return event === "resize" ? "self, widget, width, height, **kwargs" : "self, widget, x, y, **kwargs";
	return "self, widget, **kwargs";
}

function method(name: string, body: string[], params = "self, widget, **kwargs", isAsync = false): Handler {
	return { name, lines: [`    ${isAsync ? "async " : ""}def ${name}(${params}):`, ...body.map((line) => `        ${line}`)] };
}

/** Types whose main callback can be set with the `command` property. */
const COMMAND_TYPES = [
	"button", "checkbox", "switch", "toggle", "slider", "spinbox", "combobox", "listbox", "treeview",
	"datepicker", "timepicker", "colorpicker", "hyperlink",
];

function reportBody(widget: Widget): string {
	if (widget.type === "button") return `print("${widget.name} clicked")`;
	return `print(f"${widget.name}: {widget.${/^(listbox|treeview)$/.test(widget.type) ? "selection" : "value"}}")`;
}

interface Wiring {
	callbacks: string[];
	comments: string[];
	defaults: Handler[];
	custom: Handler[];
}

function wireEvents(widget: Widget, isMain: boolean): Wiring {
	const { name, props, type } = widget;
	const wiring: Wiring = { callbacks: [], comments: [], defaults: [], custom: [] };
	const calledByCode = [...COMMAND_WIDGETS, "timer", "messagebox", "filepicker"].includes(type);
	const attached = new Map<string, Handler>();

	for (const { handler, code, event, target } of attachedEvents(widget)) {
		const takesFewer = type === "canvas" && /^\s*(async\s+)?def\s/m.test(code);
		const params = takesFewer ? "self, widget, *args, **kwargs" : paramsFor(widget, target);
		const lines = handlerMethod(handler, code, { params, allowAsync: true });
		wiring.custom.push({ name: handler, lines });
		if (!target) {
			wiring.comments.push(`# ${handler} is not connected: this widget has no "${event}" event`);
		} else if (attached.has(target)) {
			wiring.comments.push(`# ${handler} is not connected: ${attached.get(target)!.name} already handles "${target}"`);
		} else {
			attached.set(target, { name: handler, lines });
			const callback = type === "webview" ? "on_webview_load" : `on_${target}`;
			if (!calledByCode) wiring.callbacks.push(`${callback}=self.${handler}`);
		}
	}

	const main = getWidgetEventsForType(type)[0];
	const own = attached.get(main);
	const command = COMMAND_TYPES.includes(type) ? commandName(props.command) : "";
	if (command && !own) {
		wiring.callbacks.unshift(`on_${main}=self.${command}`);
		wiring.defaults.push(method(command, [reportBody(widget)]));
		return wiring;
	}

	/** Statement that calls the user's handler. */
	const callOwn = (argument: string) => {
		const isAsync = own!.lines.some((line) => line.startsWith(`    async def ${own!.name}(`));
		return `${isAsync ? "await " : ""}self.${own!.name}(${argument})`;
	};
	const window = isMain ? "self.main_window" : "self.window";

	switch (type) {
		case "canvas":
			if (attached.size === 0) {
				wiring.callbacks.push(`on_press=self.${name}_press`);
				wiring.defaults.push(method(`${name}_press`, ['print(f"Canvas pressed at ({x}, {y})")'], paramsFor(widget, "press")));
			}
			break;
		case "colorpicker":
			if (own) break;
			wiring.callbacks.push(`on_change=self.${name}_handler`);
			wiring.defaults.push(
				method(`${name}_handler`, ['if widget.value.startswith("#") and len(widget.value) == 7:', `    print(f"${name}: {widget.value}")`]),
			);
			break;
		case "hyperlink":
			if (own) break;
			wiring.callbacks.push(`on_press=self.${name}_handler`);
			wiring.defaults.push(method(`${name}_handler`, [`webbrowser.open(${str(props.url || "https://example.com")})`]));
			break;
		case "messagebox": {
			const kind = String(props.dialogType || props.messageType || "info");
			const dialog = { error: "Error", question: "Question", confirm: "Confirm" }[kind] ?? "Info";
			const message = `toga.${dialog}Dialog(${str(props.title || "Message")}, ${str(props.message || "Your message here")})`;
			wiring.defaults.push(
				method(
					`${name}_handler`,
					own ? [`result = await ${window}.dialog(${message})`, callOwn("result")] : [`await ${window}.dialog(${message})`],
					undefined,
					true,
				),
			);
			break;
		}
		case "filepicker":
			wiring.defaults.push(
				method(
					`${name}_handler`,
					[
						`path = await ${window}.dialog(${fileDialog(widget)})`,
						"if path:",
						`    ${own ? callOwn("path") : 'print(f"Selected: {path}")'}`,
					],
					undefined,
					true,
				),
			);
			break;
		case "timer":
			wiring.defaults.push(
				method(
					`${name}_start`,
					[
						`"""Start or stop ${name}"""`,
						`self.${name}_running = not self.${name}_running`,
						`self.${name}_button.text = "Stop Timer" if self.${name}_running else "Start Timer"`,
						`if self.${name}_running:`,
						`    self.${name}_task = ${isMain ? "self" : "self.parent_app"}.loop.create_task(self.${name}_run())`,
						"else:",
						`    self.${name}_task.cancel()`,
					],
				),
				method(
					`${name}_run`,
					[
						"while True:",
						`    await asyncio.sleep(self.${name}_interval)`,
						`    ${own ? callOwn(`self.${name}_button`) : `self.${name}_handler(self.${name}_button)`}`,
					],
					"self",
					true,
				),
				...(own ? [] : [method(`${name}_handler`, [`"""Called every ${name} interval"""`, 'print("Timer tick")'])]),
			);
			break;
		case "toolbar":
			if (own) break;
			for (const { label, key } of toolbarButtons(widget)) {
				wiring.defaults.push(method(`on_${name}_${key}`, [`"""${docText(label)} in ${name}"""`, `print(${str(`${name}: ${label}`)})`]));
			}
			break;
		case "menubar":
			if (own) break;
			for (const menu of menusOf(widget)) {
				for (const { label, key } of menu.entries) {
					wiring.defaults.push(
						method(`on_${name}_${key}`, [`"""${docText(label)} in the ${docText(menu.label)} menu"""`, `print(${str(`${menu.label}: ${label}`)})`]),
					);
				}
			}
			break;
	}
	return wiring;
}

function fileDialog({ props }: Widget): string {
	const kind = String(props.pickerType || props.filetype || "open");
	const types = list(props.fileTypes).map((type) => type.replace(/^\*?\./, "")).filter((type) => /^\w+$/.test(type));
	const fileTypes = types.length > 0 ? `, file_types=${strList(types)}` : "";
	const multiple = isTrue(props.multiselect) ? ", multiple_select=True" : "";
	if (/folder|directory/.test(kind)) return `toga.SelectFolderDialog(${str(props.title || "Select Folder")}${multiple})`;
	if (kind === "save") {
		return `toga.SaveFileDialog(${str(props.title || "Save File")}, suggested_filename="untitled${types[0] ? `.${types[0]}` : ""}"${fileTypes})`;
	}
	return `toga.OpenFileDialog(${str(props.title || "Select File")}${fileTypes}${multiple})`;
}

// ── The form ─────────────────────────────────────────────────────────────────

function importLines(widgets: Widget[], body: string[]): string[] {
	const uses = (type: string) => widgets.some((w) => w.type === type);
	const code = widgets.flatMap((w) => Object.values(w.events ?? {})).join("\n");
	const has = (text: string) => body.some((line) => line.includes(text));
	const standard = [
		...(uses("timer") || /\basyncio\b/.test(code) ? ["import asyncio"] : []),
		...(has("base64.b64decode(") ? ["import base64"] : []),
		...(has("datetime.date(") ? ["import datetime"] : []),
		...(uses("hyperlink") || /\bwebbrowser\b/.test(code) ? ["import webbrowser"] : []),
	];
	return [
		...standard,
		...(standard.length > 0 ? [""] : []),
		"import toga",
		...(has("validators=[") ? ["from toga import validators"] : []),
		"from toga.platform import current_platform",
		"from toga.style import Pack",
		"from toga.style.pack import COLUMN, ROW",
	];
}

export function generateTogaCode(allWidgets: Widget[], options: GeneratorOptions): string {
	const isMain = options.isMainForm !== false;
	const { widgets, ground } = withReadableText(normalizeWidgets(allWidgets, "toga", options), "#000000");
	const size = `(${options.windowSize.width}, ${options.windowSize.height})`;
	const body: string[] = ground ? [`main_box.style.background_color = "${ground}"`, ""] : [];
	const defaults: Handler[] = [];
	const custom: Handler[] = [];
	const visible = widgets.filter((w) => isWidgetSupported("toga", w.type) && !COMMAND_WIDGETS.includes(w.type));
	const layout = togaLayout(visible, attributeOf, barsOf(isMain ? widgets : [], false).top);

	for (const widget of widgets) {
		const wiring = wireEvents(widget, isMain);
		custom.push(...wiring.custom);
		if (!isWidgetSupported("toga", widget.type)) {
			body.push(`# Warning: ${widget.type} is not supported in Toga`);
			const alternative = getWidgetCapability("toga", widget.type)?.alternativeWidget;
			if (alternative) body.push(`# Alternative: ${alternative}`);
			body.push("");
			continue;
		}
		if (!isMain && COMMAND_WIDGETS.includes(widget.type)) {
			body.push(`# ${widget.type} is not supported on secondary forms (requires toga.App)`, "");
			continue;
		}
		defaults.push(...wiring.defaults);
		body.push(...wiring.comments, ...createWidget(widget, wiring.callbacks, layout), "");
	}
	if (layout.lines.length > 0) body.push("# Arrange the widgets in rows and columns", ...layout.lines, "");
	if (widgets.length === 0) {
		body.push('label = toga.Label("Hello, Toga!", style=Pack(margin=10))', "main_box.add(label)", "");
	}

	const container = ["        # Create main container", "        main_box = toga.Box(style=Pack(direction=COLUMN))", "        "];
	const form = isMain
		? [
				`class ${options.className}(toga.App):`,
				"    def startup(self):",
				'        """Create and show the main window."""',
				"        ",
				...container,
				...region(
					"widget",
					indent([
						`self.main_window = toga.MainWindow(title=self.formal_name, size=${size})`,
						"",
						"# Create widgets",
						...body,
						"# Make room for the title and menu bar, which are part of the window's size",
						'bars = {"windows": 60, "macOS": 30, "linux": 30}.get(current_platform, 0)',
						`self.main_window.size = (${options.windowSize.width}, ${options.windowSize.height} + bars)`,
						"# Show the window",
						"self.main_window.content = main_box",
						"self.main_window.show()",
					]),
					"        ",
				),
			]
		: [
				"# Secondary form — call from your main form like:",
				`#     dialog = ${options.className}(self)   # 'self' is your main toga.App`,
				"",
				`class ${options.className}:`,
				"    def __init__(self, parent_app):",
				'        """Build a secondary toga.Window owned by parent_app."""',
				"        self.parent_app = parent_app",
				`        self.window = toga.Window(title=${str(options.windowTitle)})`,
				"        self.main_window = self.window  # the same name as in the main form",
				...region("setup", [`        self.window.size = ${size}`], "        "),
				"        ",
				...container,
				...region(
					"widget",
					indent([
						"# Create widgets",
						...body,
						"# Make room for the title bar, which is part of the window's size",
						'bars = {"windows": 40, "macOS": 30}.get(current_platform, 0)',
						`self.window.size = (${options.windowSize.width}, ${options.windowSize.height} + bars)`,
						"# Show the window",
						"self.window.content = main_box",
						"parent_app.windows.add(self.window)",
						"self.window.show()",
					]),
					"        ",
				),
			];

	return [
		'"""',
		docText(options.windowTitle),
		"",
		"Toga (BeeWare) Application",
		"Install: pip install toga",
		'"""',
		"# ruff: noqa: F401, E402",
		"",
		...importLines(widgets, body),
		"",
		"",
		...(options.siblingForms?.length
			? [
					...region("forms", [
						"# Other forms in this project",
						...options.siblingForms.map((f) => `from ${f.pyFileName.replace(/\.py$/, "")} import ${f.className}`),
					]),
					"",
				]
			: []),
		...form,
		"    # @NgPyForge:user-section",
		...handlerSection(defaults, custom),
		"",
		"",
		...(isMain
			? ["def main():", `    return ${options.className}(${str(options.windowTitle)}, "${options.className.toLowerCase()}")`]
			: [
					// A tiny app that opens the form, to try it on its own.
					"class _PreviewApp(toga.App):",
					"    def startup(self):",
					"        # Create a hidden main window so the app stays alive",
					"        self.main_window = toga.MainWindow(title=self.formal_name)",
					"        self.main_window.content = toga.Box()",
					"        self.main_window.show()",
					"        # Open the secondary form",
					`        self._dialog = ${options.className}(self)`,
					"",
					"",
					"def main():",
					`    return _PreviewApp(${str(options.windowTitle)}, "${options.className.toLowerCase()}.preview")`,
				]),
		"",
		"",
		'if __name__ == "__main__":',
		"    main().main_loop()",
		"",
	].join("\n");
}
