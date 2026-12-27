// Kivy code generator
import type { GeneratorOptions, Widget } from "@/lib/types";
import { region } from "@/lib/codeMerge";
import {
	getWidgetEventsForType,
	KIVY_EVENT_NAMES,
	kivyBindName,
	kivyHandlerParams,
	resolveKivyEvent,
} from "@/lib/events/kivy-events";
import { getWidgetCapability, isWidgetSupported } from "@/lib/widgetCapabilities";
import { behindOf, readableOn, withReadableText } from "./backdrop";
import { commandName, handlerMethod, normalizeWidgets } from "./handlers";
import { type Handler, handlerSection, indent } from "./sections";
import {
	backgroundOf,
	dataUrlPayload,
	docText,
	foregroundOf,
	hexColor,
	isTrue,
	list,
	menuItems,
	num,
	str,
	strList,
	widgetEvents,
} from "./values";

/** Where each class the generated code may use comes from. */
const CLASS_MODULES: Record<string, string> = {
	ActionBar: "kivy.uix.actionbar",
	ActionButton: "kivy.uix.actionbar",
	ActionPrevious: "kivy.uix.actionbar",
	ActionSeparator: "kivy.uix.actionbar",
	ActionView: "kivy.uix.actionbar",
	BoxLayout: "kivy.uix.boxlayout",
	Button: "kivy.uix.button",
	CheckBox: "kivy.uix.checkbox",
	Clock: "kivy.clock",
	Color: "kivy.graphics",
	ColorPicker: "kivy.uix.colorpicker",
	Ellipse: "kivy.graphics",
	FileChooserListView: "kivy.uix.filechooser",
	FloatLayout: "kivy.uix.floatlayout",
	GridLayout: "kivy.uix.gridlayout",
	Image: "kivy.uix.image",
	Label: "kivy.uix.label",
	Line: "kivy.graphics",
	Popup: "kivy.uix.popup",
	ProgressBar: "kivy.uix.progressbar",
	RecycleBoxLayout: "kivy.uix.recycleboxlayout",
	RecycleView: "kivy.uix.recycleview",
	Rectangle: "kivy.graphics",
	ScrollView: "kivy.uix.scrollview",
	Slider: "kivy.uix.slider",
	Spinner: "kivy.uix.spinner",
	Splitter: "kivy.uix.splitter",
	Switch: "kivy.uix.switch",
	TabbedPanel: "kivy.uix.tabbedpanel",
	TabbedPanelItem: "kivy.uix.tabbedpanel",
	TextInput: "kivy.uix.textinput",
	ToggleButton: "kivy.uix.togglebutton",
	TreeView: "kivy.uix.treeview",
	TreeViewLabel: "kivy.uix.treeview",
	VideoPlayer: "kivy.uix.videoplayer",
	Widget: "kivy.uix.widget",
	Window: "kivy.core.window",
	dp: "kivy.metrics",
};
const STANDARD_MODULES = ["base64", "calendar", "datetime", "io", "os", "webbrowser"];

/** Fonts that come with Kivy; Roboto is its default. */
const FONT_FILES: Record<string, string> = {
	Monospace: "data/fonts/RobotoMono-Regular.ttf",
	"Sans Serif": "data/fonts/DejaVuSans.ttf",
};

// ── Values ───────────────────────────────────────────────────────────────────

/** "#ff0000" → "(1, 0, 0, 1)" */
function rgba(hex: string): string {
	const channels = [1, 3, 5, 7].map((i) => (hex.length > i ? parseInt(hex.slice(i, i + 2), 16) / 255 : 1));
	return `(${channels.map((channel) => Math.round(channel * 1000) / 1000).join(", ")})`;
}

/** Color for text a widget has no color for: Kivy's own white, unless what is behind it is light. */
function textOn(widget: Widget): string {
	const background = backgroundOf(widget) ?? behindOf(widget);
	return background ? rgba(readableOn(background)) : "(1, 1, 1, 1)";
}

function python(value: boolean): string {
	return value ? "True" : "False";
}

/** Text shown through Kivy's markup. */
function escapeMarkup(text: string): string {
	return text.replace(/&/g, "&amp;").replace(/\[/g, "&bl;").replace(/\]/g, "&br;");
}

/** A constructor call, with one argument per line when it is long. */
function call(prefix: string, args: (string | false | null | undefined)[]): string[] {
	const used = args.filter(Boolean) as string[];
	const line = `${prefix}(${used.join(", ")})`;
	return line.length <= 90 ? [line] : [`${prefix}(`, ...used.map((arg) => `    ${arg},`), ")"];
}

/**
 * Position and size as fractions of the window, so that the design scales with
 * it and looks the same on displays of any density. Kivy measures from the bottom.
 */
function placed(widget: Widget, window: { width: number; height: number }): string[] {
	const fraction = (part: number, whole: number) => Math.round((part / Math.max(1, whole)) * 10000) / 10000;
	const { x, y } = widget.position;
	const { width, height } = widget.size;
	return [
		`size_hint=(${fraction(width, window.width)}, ${fraction(height, window.height)})`,
		`pos_hint={"x": ${fraction(x, window.width)}, "y": ${fraction(window.height - y - height, window.height)}}`,
	];
}

/** Font arguments. TextInput has neither bold nor italic. */
function font({ props }: Widget, isInput = false): (string | false)[] {
	// Kivy stops with an error on a font it can't find, so only its own fonts and font files count.
	const name = String(props.font_name || props.font || "");
	const file =
		FONT_FILES[name] ??
		// Kivy's default font has no arrows and symbols
		(/\.(ttf|otf|ttc)$/i.test(name) ? name : /[\u2190-\u2bff]/.test(String(props.text ?? "")) ? FONT_FILES["Sans Serif"] : undefined);
	const size = num(props.fontSize, 0);
	return [
		Boolean(file) && `font_name=${str(file)}`,
		size > 0 && `font_size="${size}sp"`,
		!isInput && (props.fontWeight === "bold" || isTrue(props.bold)) && "bold=True",
		!isInput && (props.fontStyle === "italic" || isTrue(props.italic)) && "italic=True",
	];
}

/** Colors of the Button family; its texture would tint the color. */
function buttonColors(widget: Widget): (string | null)[] {
	const background = backgroundOf(widget);
	const foreground = foregroundOf(widget);
	return [
		background && `background_color=${rgba(background)}`,
		background && 'background_normal=""',
		(foreground || background) && `color=${foreground ? rgba(foreground) : textOn(widget)}`,
	];
}

function inputColors(widget: Widget): (string | null)[] {
	const background = backgroundOf(widget);
	const foreground = foregroundOf(widget);
	const cursor = hexColor(widget.props.cursor_color);
	return [
		background && `background_color=${rgba(background)}`,
		foreground && `foreground_color=${rgba(foreground)}`,
		cursor && `cursor_color=${rgba(cursor)}`,
	];
}

// ── Widgets ──────────────────────────────────────────────────────────────────

interface Built {
	lines: string[];
	/** What goes into the form's layout; null for things without a place in it. */
	root: string | null;
}

interface BuildContext {
	window: { width: number; height: number };
	/** `on_press=self.handler` arguments for buttons inside the widget. */
	inner: string[];
}

function createWidget(widget: Widget, { window, inner }: BuildContext): Built {
	const { name, props, type } = widget;
	const self = `self.${name}`;
	const place = placed(widget, window);
	const background = backgroundOf(widget);
	const foreground = foregroundOf(widget);
	const disabled = String(props.enabled) === "false" && "disabled=True";
	const hidden = String(props.visible) === "false" && "opacity=0";
	const common = [...place, disabled, hidden];
	const text = String(props.text ?? "");

	/** The usual case: one widget placed in the form. */
	const make = (className: string, args: (string | false | null | undefined)[], ...after: string[]): Built => ({
		lines: [...call(`${self} = ${className}`, [...args, ...common]), ...after],
		root: self,
	});
	const paint = background ? [`self.fill_background(${self}, ${rgba(background)})`] : [];

	switch (type) {
		case "button":
			return make("Button", [`text=${str(text)}`, ...font(widget), ...buttonColors(widget)]);
		case "toggle":
			return make("ToggleButton", [
				`text=${str(text)}`,
				Boolean(props.variable) && `group=${str(props.variable)}`,
				(isTrue(props.value) || isTrue(props.checked)) && 'state="down"',
				...font(widget),
				...buttonColors(widget),
			]);
		case "hyperlink": {
			const color = rgba(foreground ?? "#3391ff");
			return make("Button", [
				`text=${str(`[u]${escapeMarkup(text || "Click here")}[/u]`)}`,
				"markup=True",
				...font(widget),
				`color=${color}`,
				"background_color=(0, 0, 0, 0)",
			]);
		}

		case "label": {
			const align = String(props.textAlignment ?? "center");
			const usesMarkup = isTrue(props.markup) || inner.includes("markup");
			return make(
				"Label",
				[
					`text=${str(text)}`,
					usesMarkup && "markup=True",
					...font(widget),
					foreground && `color=${rgba(foreground)}`,
					`halign="${/^(left|right|justify)$/.test(align) ? align : "center"}"`,
					'valign="middle"',
				],
				// halign needs to know the width to align the text in.
				`${self}.bind(size=${self}.setter("text_size"))`,
				...paint,
			);
		}
		case "statusbar":
			return make(
				"Label",
				[
					`text=${str(list(props.sections, "Ready").join("   |   "))}`,
					...font(widget),
					foreground && `color=${rgba(foreground)}`,
					'halign="left"',
					'valign="middle"',
				],
				`${self}.bind(size=${self}.setter("text_size"))`,
				...paint,
			);

		case "entry":
		case "textarea":
		case "passwordinput":
		case "datepicker":
		case "timepicker": {
			const hints: Record<string, string> = { datepicker: "YYYY-MM-DD", timepicker: "HH:MM" };
			const hint = props.placeholder || props.hint_text || hints[type];
			return make("TextInput", [
				text !== "" && `text=${str(text)}`,
				Boolean(hint) && `hint_text=${str(hint)}`,
				(type === "passwordinput" || Boolean(props.show)) && "password=True",
				type !== "textarea" && `multiline=${python(type === "entry" && isTrue(props.multiline))}`,
				isTrue(props.readonly) && "readonly=True",
				...font(widget, true),
				...inputColors(widget),
			]);
		}
		case "spinbox":
		case "doublespinbox":
			return spinBox(widget, common);

		case "checkbox":
		case "radio":
		case "switch": {
			const isActive = (type !== "radio" && isTrue(props.value)) || isTrue(props.checked);
			const args = [
				`active=${python(isActive)}`,
				type === "radio" && `group=${str(props.variable || "radio_group")}`,
			];
			const className = type === "switch" ? "Switch" : "CheckBox";
			if (!text) return make(className, args);
			// Neither of them shows a text, so a label goes next to it.
			return {
				lines: [
					...call(`${self}_row = BoxLayout`, common),
					...call(`${self} = ${className}`, [...args, "size_hint_x=None", `width="${type === "switch" ? 83 : 32}dp"`]),
					...call(`${self}_label = Label`, [
						`text=${str(text)}`,
						...font(widget),
						foreground && `color=${rgba(foreground)}`,
						'halign="left"',
						'valign="middle"',
					]),
					`${self}_label.bind(size=${self}_label.setter("text_size"))`,
					`${self}_row.add_widget(${self})`,
					`${self}_row.add_widget(${self}_label)`,
				],
				root: `${self}_row`,
			};
		}

		case "slider": {
			const min = num([props.min, props.from], 0);
			const max = Math.max(min, num([props.max, props.to], 100));
			const step = num(props.step, 0);
			return make("Slider", [
				`min=${min}`,
				`max=${max}`,
				`value=${Math.min(max, Math.max(min, num(props.value, min)))}`,
				step > 0 && `step=${step}`,
				isVertical(widget) && 'orientation="vertical"',
			]);
		}
		case "progressbar": {
			const max = Math.max(1, num([props.max, props.maximum], 100));
			return make("ProgressBar", [`max=${max}`, `value=${Math.min(max, Math.max(0, num(props.value, 0)))}`]);
		}
		case "activityindicator":
			return make(
				"ProgressBar",
				["max=100"],
				...(String(props.running) === "false" ? [] : [`Clock.schedule_interval(${self}_animate, 0.05)`]),
			);

		case "combobox":
		case "listbox": {
			const values = type === "combobox" ? props.values : (props.items ?? props.values ?? props.headings);
			return make("Spinner", [
				`text=${str(text || "Select")}`,
				`values=${strList(list(values, "Option 1,Option 2,Option 3"))}`,
				...font(widget),
				...buttonColors(widget),
			]);
		}

		case "image": {
			const source = String(props.imageSrc || props.image || props.src || "");
			const data = dataUrlPayload(source);
			const extension = source.match(/^data:image\/(\w+)/)?.[1].replace("jpeg", "jpg") ?? "png";
			const built = make("Image", [Boolean(source) && !data && `source=${str(source)}`, 'fit_mode="contain"'], ...paint);
			if (data) {
				built.lines.push(
					"try:",
					`    image = io.BytesIO(base64.b64decode("${data}"))`,
					`    ${self}.texture = CoreImage(image, ext="${extension}").texture`,
					"except Exception as e:",
					'    print(f"Could not load image: {e}")',
				);
			}
			return built;
		}
		case "video": {
			const state = /^(play|pause|stop)$/.test(String(props.state)) ? props.state : "stop";
			return make("VideoPlayer", [
				Boolean(props.source) && `source=${str(props.source)}`,
				`state="${state}"`,
				`volume=${Math.min(1, Math.max(0, num(props.volume, 1)))}`,
				"allow_fullscreen=False",
			]);
		}

		case "canvas":
			return make("Widget", [], ...paint);
		case "separator": {
			const color = background ?? "#808080";
			return make("Widget", [], `self.fill_background(${self}, ${rgba(color)})`);
		}
		case "led":
			return make(
				"Widget",
				[],
				`${self}_on = ${python(isTrue(props.state))}`,
				`${self}_on_color = ${rgba(hexColor(props.onColor) ?? "#00ff00")}`,
				`${self}_off_color = ${rgba(hexColor(props.offColor) ?? "#808080")}`,
				`${self}.bind(pos=${self}_draw, size=${self}_draw)`,
			);

		case "frame":
			return make(
				"BoxLayout",
				[
					`orientation="${isVertical(widget, "vertical") ? "vertical" : "horizontal"}"`,
					`padding="${Math.max(0, num(props.padding, 0))}dp"`,
					`spacing="${Math.max(0, num(props.spacing, 0))}dp"`,
				],
				...paint,
			);
		case "labelframe": {
			const content = `${self}_content`;
			return make(
				"BoxLayout",
				['orientation="vertical"'],
				...paint,
				...call(`${self}_header = Label`, [
					`text=${str(props.labelText ?? (text || "Group"))}`,
					'size_hint_y=None',
					'height="30dp"',
					`color=${foreground ? rgba(foreground) : textOn(widget)}`,
				]),
				`${self}.add_widget(${self}_header)`,
				...call(`${content} = BoxLayout`, [
					`orientation="${isVertical(widget, "vertical") ? "vertical" : "horizontal"}"`,
					`padding="${Math.max(0, num(props.padding, 0))}dp"`,
					`spacing="${Math.max(0, num(props.spacing, 0))}dp"`,
				]),
				`${self}.add_widget(${content})`,
			);
		}
		case "scrollframe": {
			const scrollsX = String(props.horizontal) !== "false";
			const scrollsY = String(props.vertical) !== "false";
			const isRow = scrollsX && !scrollsY;
			const [axis, extent] = isRow ? ["x", "width"] : ["y", "height"];
			return make(
				"ScrollView",
				[`do_scroll_x=${python(scrollsX)}`, `do_scroll_y=${python(scrollsY)}`],
				...paint,
				`${self}_content = BoxLayout(orientation="${isRow ? "horizontal" : "vertical"}", size_hint_${axis}=None)`,
				`${self}_content.bind(minimum_${extent}=${self}_content.setter("${extent}"))`,
				`${self}.add_widget(${self}_content)`,
			);
		}
		case "notebook":
			return make(
				"TabbedPanel",
				["do_default_tab=False", background && `background_color=${rgba(background)}`, background && 'background_image=""'],
				...menuItems(list(props.tabs, "Tab 1,Tab 2")).flatMap(({ label, key }) => [
					`${self}_tab_${key} = TabbedPanelItem(text=${str(label)})`,
					...call(`${self}_tab_${key}.content = Label`, [`text=${str(`${label} content`)}`, `color=${textOn(widget)}`]),
					`${self}.add_widget(${self}_tab_${key})`,
				]),
			);
		case "panedwindow": {
			const stacked = isVertical(widget);
			return make(
				"BoxLayout",
				[`orientation="${stacked ? "vertical" : "horizontal"}"`],
				...paint,
				"# The handle between the panes belongs to the Splitter",
				`${self}_splitter = Splitter(sizable_from="${stacked ? "bottom" : "right"}", keep_within_parent=True)`,
				`${self}_pane1 = BoxLayout(orientation="vertical")`,
				`${self}_splitter.add_widget(${self}_pane1)`,
				`${self}.add_widget(${self}_splitter)`,
				`${self}_pane2 = BoxLayout(orientation="vertical")`,
				`${self}.add_widget(${self}_pane2)`,
			);
		}

		case "treeview": {
			const textColor = foreground ? rgba(foreground) : textOn(widget);
			const color = `, color=${textColor}`;
			return make(
				"TreeView",
				[`root_options={"text": ${str(treeRoot(props.root_options))}${`, "color": ${textColor}`}}`],
				...paint,
				`parent = ${self}.add_node(TreeViewLabel(text="Item 1"${color}))`,
				`${self}.add_node(TreeViewLabel(text="Child 1"${color}), parent)`,
				`${self}.add_node(TreeViewLabel(text="Child 2"${color}), parent)`,
				`${self}.add_node(TreeViewLabel(text="Item 2"${color}))`,
			);
		}
		case "table": {
			const columns = list(props.headings ?? props.columns, "Name,Value");
			const color = foreground ? rgba(foreground) : textOn(widget);
			return make(
				"GridLayout",
				[`cols=${columns.length}`, 'row_default_height="30dp"', "row_force_default=True"],
				...paint,
				`for heading in ${strList(columns)}:`,
				`    ${self}.add_widget(Label(text=heading, bold=True, color=${color}))`,
				`for cell in ["---"] * ${columns.length}:`,
				`    ${self}.add_widget(Label(text=cell, color=${color}))`,
			);
		}
		case "calendar":
			return make(
				"GridLayout",
				["cols=7"],
				...paint,
				"for day in calendar.day_abbr:",
				`    ${self}.add_widget(Label(text=day, color=${textOn(widget)}))`,
				"today = datetime.date.today()",
				"for week in calendar.monthcalendar(today.year, today.month):",
				"    for day in week:",
				'        button = Button(text=str(day or ""), disabled=day == 0)',
				...inner.map((binding) => `        button.bind(${binding})`),
				`        ${self}.add_widget(button)`,
			);
		case "recycleview":
			return make(
				"RecycleView",
				[],
				...call("rows = RecycleBoxLayout", [
					'orientation="vertical"',
					'default_size=(None, dp(36))',
					"default_size_hint=(1, None)",
					"size_hint_y=None",
				]),
				'rows.bind(minimum_height=rows.setter("height"))',
				`${self}.add_widget(rows)`,
				`${self}.viewclass = "Label"`,
				`${self}.data = [{"text": f"Item {i + 1}"} for i in range(${Math.max(0, Math.round(num(props.itemCount, 20)))})]`,
			);

		case "toolbar":
		case "menubar":
			return actionBar(widget, common, inner);
		case "messagebox":
			return messageBox(widget, common, inner);
		case "filepicker":
			return filePicker(widget, common);

		case "colorpicker": {
			const color = rgba(hexColor(props.initialColor ?? props.defaultColor) ?? "#ffffff");
			return make(
				"Button",
				[`background_color=${color}`, 'background_normal=""'],
				`${self}_picker = ColorPicker(color=${color})`,
				// The button always shows the chosen color.
				`${self}_picker.bind(color=${self}.setter("background_color"))`,
				`${self}_popup = Popup(title="Choose Color", content=${self}_picker, size_hint=(0.9, 0.9))`,
				`${self}.bind(on_press=${self}_popup.open)`,
			);
		}

		case "timer": {
			const runs = isTrue(props.enabled) || isTrue(props.running);
			return {
				lines: [
					`${self}_interval = ${Math.max(1, num(props.interval, 1000)) / 1000}  # seconds`,
					`${self}_event = None`,
					...(runs ? [`${self}_start()`] : [`# Start it with: ${self}_start()`]),
				],
				root: null,
			};
		}

		default:
			return make("Widget", [], ...paint);
	}
}

function isVertical({ props }: Widget, fallback = "horizontal"): boolean {
	return /^v/i.test(String(props.orientation ?? props.orient ?? props.direction ?? fallback));
}

/** A number field with buttons; Kivy has none of its own. */
function spinBox(widget: Widget, common: (string | false)[]): Built {
	const { name, props, type } = widget;
	const self = `self.${name}`;
	const isInt = type === "spinbox";
	const round = (n: number) => (isInt ? Math.round(n) : Math.round(n * 1e6) / 1e6);
	const min = round(num([props.min, props.from], 0));
	const max = Math.max(min, round(num([props.max, props.to], 100)));
	const value = Math.min(max, Math.max(min, round(num(props.value, 0))));
	const step = Math.abs(round(num([props.step, props.singleStep, props.increment], 0))) || (isInt ? 1 : 0.1);
	const readonly = isTrue(props.readonly);
	const button = (label: string, delta: number) => [
		`button = Button(text="${label}", size_hint_x=None, width="32dp")`,
		`button.bind(on_press=lambda _: ${self}_step(${delta}))`,
		`${self}_row.add_widget(button)`,
	];
	return {
		lines: [
			...call(`${self}_row = BoxLayout`, common),
			`${self}_range = (${min}, ${max})`,
			...call(`${self} = TextInput`, [
				`text="${value}"`,
				Boolean(props.hint_text || props.placeholder) && `hint_text=${str(props.hint_text || props.placeholder)}`,
				"multiline=False",
				`input_filter="${isInt ? "int" : "float"}"`,
				readonly && "readonly=True",
				...font(widget, true),
				...inputColors(widget),
			]),
			...(readonly ? [] : button("-", -step)),
			`${self}_row.add_widget(${self})`,
			...(readonly ? [] : button("+", step)),
		],
		root: `${self}_row`,
	};
}

function barButtons({ type, props }: Widget): string[] {
	return type === "menubar" ? list(props.menus, "File,Edit,Help") : list(props.items ?? props.toolbarItems, "New,Open,Save");
}

function actionBar(widget: Widget, common: (string | false)[], inner: string[]): Built {
	const self = `self.${widget.name}`;
	const background = backgroundOf(widget);
	const foreground = foregroundOf(widget);
	const entries = barButtons(widget);
	const items = menuItems(entries.filter((entry) => entry !== "|"));
	let next = 0;
	return {
		lines: [
			...call(`${self} = ActionBar`, [
				background && `background_color=${rgba(background)}`,
				background && 'background_image=""',
				...common,
			]),
			// Its style sets a height of its own, which also overrides size_hint.
			`${self}.size_hint_y = ${common.join().match(/size_hint=\([^,]+, ([^)]+)\)/)![1]}`,
			`${self}_view = ActionView()`,
			`${self}_view.add_widget(ActionPrevious(title="", app_icon="", with_previous=False))`,
			...entries.flatMap((entry) => {
				if (entry === "|") return [`${self}_view.add_widget(ActionSeparator())`];
				const { label, key } = items[next++];
				const button = `${self}_btn_${key}`;
				const bindings = inner.some((b) => b.startsWith("on_press=")) ? inner : [`on_press=self.on_${widget.name}_${key}`, ...inner];
				return [
					...call(`${button} = ActionButton`, [`text=${str(label)}`, foreground && `color=${rgba(foreground)}`]),
					`${button}.bind(${bindings.join(", ")})`,
					`${self}_view.add_widget(${button})`,
				];
			}),
			`${self}.add_widget(${self}_view)`,
		],
		root: self,
	};
}

const ANSWERS: Record<string, string[]> = { question: ["Yes", "No"], confirm: ["OK", "Cancel"] };

/** A button that opens a popup with a message and buttons to answer it. */
function messageBox(widget: Widget, common: (string | false)[], inner: string[]): Built {
	const { name, props } = widget;
	const self = `self.${name}`;
	const kind = String(props.dialogType || props.messageType || "info");
	return {
		lines: [
			`${self}_content = BoxLayout(orientation="vertical", padding="10dp", spacing="10dp")`,
			`${self}_content.add_widget(Label(text=${str(props.message || props.messageText || "Your message here")}))`,
			`buttons = BoxLayout(size_hint_y=None, height="44dp", spacing="10dp")`,
			`${self}_content.add_widget(buttons)`,
			...call(`${self} = Popup`, [
				`title=${str(props.title || props.messageTitle || "Message")}`,
				`content=${self}_content`,
				"size_hint=(0.6, 0.4)",
				kind === "error" && "separator_color=(0.9, 0.2, 0.2, 1)",
			]),
			`for text in ${strList(ANSWERS[kind] ?? ["OK"])}:`,
			"    button = Button(text=text)",
			`    button.bind(on_press=${self}.dismiss)`,
			...inner.map((binding) => `    button.bind(${binding})`),
			"    buttons.add_widget(button)",
			...call(`${self}_button = Button`, [`text=${str(props.buttonText || props.text || "Show Message")}`, ...common]),
			`${self}_button.bind(on_press=${self}.open)`,
		],
		root: `${self}_button`,
	};
}

function filePicker({ name, props }: Widget, common: (string | false)[]): Built {
	const self = `self.${name}`;
	const kind = String(props.pickerType || "open");
	const picksFolder = /folder|directory/.test(kind);
	const patterns = list(props.fileTypes ?? props.filetypes).map((type) =>
		type.includes("*") ? type : `*.${type.replace(/^\./, "")}`,
	);
	return {
		lines: [
			...call(`${self}_container = BoxLayout`, ['orientation="vertical"', ...common]),
			...call(`${self} = FileChooserListView`, [
				'path=os.path.expanduser("~")',
				isTrue(props.multiselect) && "multiselect=True",
				picksFolder && "dirselect=True",
				picksFolder ? "filters=[lambda folder, name: False]" : patterns.length > 0 && `filters=${strList(patterns)}`,
			]),
			`${self}_container.add_widget(${self})`,
			...(kind === "save"
				? [
						`${self}_name = TextInput(hint_text="File name", multiline=False, size_hint_y=None, height="36dp")`,
						`${self}_container.add_widget(${self}_name)`,
					]
				: []),
			`${self}_button = Button(text=${str(props.buttonText || "Choose")}, size_hint_y=None, height="36dp")`,
			`${self}_button.bind(on_press=${self}_choose)`,
			`${self}_container.add_widget(${self}_button)`,
		],
		root: `${self}_container`,
	};
}

/** The root's text; the property holds JSON such as {"text": "Root"}. */
function treeRoot(value: unknown): string {
	try {
		const options = JSON.parse(String(value || "{}"));
		return String(options?.text ?? "Root");
	} catch {
		return String(value);
	}
}

// ── Events ───────────────────────────────────────────────────────────────────

/** Widgets whose events come from buttons inside them, or from the clock. */
const INNER_EVENTS: Record<string, string[]> = {
	calendar: ["select"],
	toolbar: ["press", "release"],
	menubar: ["press", "release"],
	messagebox: ["answer"],
	timer: ["tick"],
};

interface Wiring {
	bindings: string[];
	inner: string[];
	defaults: Handler[];
	custom: Handler[];
	tick: string | null;
}

function method(name: string, params: string, body: string[]): Handler {
	return { name, lines: [`    def ${name}(${params}):`, ...body.map((line) => (line ? `        ${line}` : ""))] };
}

function wireEvents(widget: Widget): Wiring {
	const { name, props, type } = widget;
	const self = `self.${name}`;
	const source = type === "colorpicker" ? `${self}_picker` : self;
	const main = getWidgetEventsForType(type)[0] ?? null;
	const wiring: Wiring = { bindings: [], inner: [], defaults: [], custom: [], tick: null };
	const events = new Set<string>();

	for (const { handler, code, event: written } of widgetEvents(widget, KIVY_EVENT_NAMES)) {
		const resolved = written === null ? null : resolveKivyEvent(type, written);
		const event = written === null ? main : (resolved?.event ?? null);
		const isTouch = event?.startsWith("touch_");
		wiring.custom.push({
			name: handler,
			lines: handlerMethod(handler, code, {
				// A method written for another event may take fewer arguments.
				params: kivyHandlerParams(event) + (/^\s*def\s/m.test(code) ? ", *args" : ""),
				prologue: [
					// Touches are sent to every widget, not only to the one under the finger.
					...(isTouch ? ["if not instance.collide_point(*touch.pos):", "    return"] : []),
					...(resolved?.guard ?? []),
				],
			}),
		});
		if (!event) {
			wiring.bindings.push(`# ${handler} is not connected: this widget has no "${written}" event`);
			continue;
		}
		events.add(event);
		if (type === "timer") wiring.tick = handler;
		else if (INNER_EVENTS[type]?.includes(event)) {
			wiring.inner.push(`${event === "release" ? "on_release" : "on_press"}=self.${handler}`);
		} else wiring.bindings.push(`${source}.bind(${kivyBindName(event)}=self.${handler})`);
		if (type === "label" && event === "ref_press") wiring.inner.push("markup");
	}

	const command = main && !(type in INNER_EVENTS) ? commandName(props.command) : "";
	if (command && !events.has(main!)) {
		wiring.bindings.push(`${source}.bind(${kivyBindName(main!)}=self.${command})`);
		wiring.defaults.push(
			method(command, kivyHandlerParams(main), [main === "press" ? `print("${name} clicked")` : `print(f"${name}: {value}")`]),
		);
	}
	addBuiltInHandlers(widget, wiring, events);
	return wiring;
}

/** Methods that make a widget work, and handlers for widgets that are useless without one. */
function addBuiltInHandlers(widget: Widget, wiring: Wiring, events: Set<string>): void {
	const { name, props, type } = widget;
	const self = `self.${name}`;
	const { bindings, defaults, inner } = wiring;

	switch (type) {
		case "canvas":
			if (events.size > 0) return;
			bindings.push(`${self}.bind(on_touch_down=${self}_handler)`);
			defaults.push(
				method(`${name}_handler`, "self, instance, touch", [
					"if instance.collide_point(*touch.pos):",
					'    print(f"Canvas touch at: ({touch.x}, {touch.y})")',
				]),
			);
			return;
		case "treeview":
			if (events.size > 0) return;
			bindings.push(`${self}.bind(selected_node=${self}_handler)`);
			defaults.push(method(`${name}_handler`, "self, instance, node", ["if node:", `    print(f"${name} selected: {node.text}")`]));
			return;
		case "colorpicker":
			if (events.size > 0) return;
			bindings.push(`${self}_picker.bind(color=${self}_handler)`);
			defaults.push(method(`${name}_handler`, "self, instance, value", [`print(f"${name} color: {list(value)}")`]));
			return;
		case "hyperlink":
			if (events.has("press")) return;
			bindings.push(`${self}.bind(on_press=${self}_handler)`);
			defaults.push(method(`${name}_handler`, "self, instance", [`webbrowser.open(${str(props.url || "https://example.com")})`]));
			return;
		case "calendar":
			if (events.has("select")) return;
			inner.push(`on_press=${self}_handler`);
			defaults.push(method(`${name}_handler`, "self, instance", [`print(f"${name} selected day: {instance.text}")`]));
			return;
		case "messagebox":
			if (events.has("answer")) return;
			inner.push(`on_press=${self}_answer`);
			defaults.push(method(`${name}_answer`, "self, instance", [`print(f"${name}: {instance.text}")`]));
			return;
		case "toolbar":
		case "menubar":
			if (events.has("press")) return;
			for (const { label, key } of menuItems(barButtons(widget).filter((entry) => entry !== "|"))) {
				defaults.push(
					method(`on_${name}_${key}`, "self, instance", [`"""${docText(label)} in ${name}"""`, `print(${str(`${name}: ${label}`)})`]),
				);
			}
			return;
		case "filepicker": {
			const path = props.pickerType === "save";
			defaults.push(
				method(`${name}_choose`, "self, instance", [
					'"""Called with the button below the files"""',
					...(path
						? [`if ${self}_name.text:`, `    print(f"Selected: {os.path.join(${self}.path, ${self}_name.text)}")`]
						: [`for path in ${self}.selection:`, '    print(f"Selected: {path}")']),
				]),
			);
			return;
		}
		case "spinbox":
		case "doublespinbox":
			if (isTrue(props.readonly)) return;
			defaults.push(
				method(`${name}_step`, "self, delta", [
					`"""Change ${name} by delta, within its range"""`,
					`low, high = ${self}_range`,
					"try:",
					`    value = ${type === "spinbox" ? "int" : "float"}(${self}.text) + delta`,
					"except ValueError:",
					"    value = low",
					`${self}.text = str(${type === "spinbox" ? "min(max(value, low), high)" : "round(min(max(value, low), high), 6)"})`,
				]),
			);
			return;
		case "led":
			defaults.push(
				method(`${name}_draw`, "self, *args", [
					`"""Draw the LED. Set ${self}_on and call this to switch it."""`,
					`diameter = min(${self}.size)`,
					`${self}.canvas.clear()`,
					`with ${self}.canvas:`,
					`    Color(*(${self}_on_color if ${self}_on else ${self}_off_color))`,
					"    Ellipse(",
					`        pos=(${self}.center_x - diameter / 2, ${self}.center_y - diameter / 2),`,
					"        size=(diameter, diameter),",
					"    )",
				]),
			);
			return;
		case "activityindicator":
			if (String(props.running) === "false") return;
			defaults.push(method(`${name}_animate`, "self, dt", [`${self}.value = (${self}.value + 2) % 100`]));
			return;
		case "timer":
			defaults.push(
				...(wiring.tick ? [] : [method(`${name}_tick`, "self, dt", [`"""Called every ${name} interval"""`, 'print("Timer tick")'])]),
				method(`${name}_start`, "self, *args", [
					`${self}_stop()`,
					`${self}_event = Clock.schedule_interval(self.${wiring.tick ?? `${name}_tick`}, ${self}_interval)`,
				]),
				method(`${name}_stop`, "self, *args", [`if ${self}_event:`, `    ${self}_event.cancel()`]),
			);
			return;
	}
}

/** Kivy layouts and labels have no background of their own. */
const FILL_BACKGROUND = method("fill_background", "self, widget, color", [
	'"""Paint a color behind a widget, wherever it is moved or resized to"""',
	"with widget.canvas.before:",
	"    Color(*color)",
	"    area = Rectangle(pos=widget.pos, size=widget.size)",
	'widget.bind(pos=lambda _, pos: setattr(area, "pos", pos))',
	'widget.bind(size=lambda _, size: setattr(area, "size", size))',
]);

// ── The form ─────────────────────────────────────────────────────────────────

function importLines(code: string, options: GeneratorOptions, isMain: boolean): string[] {
	const modules = new Map<string, string[]>();
	for (const [name, module] of Object.entries(CLASS_MODULES)) {
		if (new RegExp(`\\b${name}\\b`).test(code)) modules.set(module, [...(modules.get(module) ?? []), name]);
	}
	const standard = STANDARD_MODULES.filter((name) => new RegExp(`(^|[^.\\w])${name}\\.`, "m").test(code));
	return [
		...standard.map((name) => `import ${name}`),
		...(standard.length > 0 ? [""] : []),
		// The window is created by the imports below and takes its size from the config.
		...(isMain
			? [
					...region("config", [
						"from kivy.config import Config",
						`Config.set("graphics", "width", "${options.windowSize.width}")`,
						`Config.set("graphics", "height", "${options.windowSize.height}")`,
					]),
					"",
				]
			: []),
		"from kivy.app import App",
		...(/\bCoreImage\b/.test(code) ? ["from kivy.core.image import Image as CoreImage"] : []),
		...[...modules].sort(([a], [b]) => a.localeCompare(b)).map(([module, names]) => `from ${module} import ${names.join(", ")}`),
	];
}

export function generateKivyCode(allWidgets: Widget[], options: GeneratorOptions): string {
	const isMain = options.isMainForm !== false;
	const layout = isMain ? "root" : "content";
	const { width, height } = options.windowSize;
	// Later widgets cover earlier ones.
	const readable = withReadableText(normalizeWidgets(allWidgets, "kivy", options), "#ffffff");
	const widgets = readable.widgets
		.map((widget, i) => ({ widget, i }))
		.sort((a, b) => num(a.widget.zIndex, 0) - num(b.widget.zIndex, 0) || a.i - b.i)
		.map(({ widget }) => widget);
	const body: string[] = [];
	const defaults: Handler[] = [];
	const custom: Handler[] = [];

	for (const widget of widgets) {
		const wiring = wireEvents(widget);
		custom.push(...wiring.custom);
		if (!isWidgetSupported("kivy", widget.type)) {
			body.push(`# Warning: ${widget.type} is not supported in Kivy`);
			const alternative = getWidgetCapability("kivy", widget.type)?.alternativeWidget;
			if (alternative) body.push(`# Alternative: ${alternative}`);
			body.push("");
			continue;
		}
		const { lines, root } = createWidget(widget, { window: { width, height }, inner: wiring.inner });
		defaults.push(...wiring.defaults);
		body.push(...lines, ...wiring.bindings, ...(root ? [`${layout}.add_widget(${root})`] : []), "");
	}
	if (widgets.length === 0) {
		body.push('label = Label(text="Hello, Kivy!")', `${layout}.add_widget(label)`, "");
	}
	if (readable.ground) {
		body.unshift(
			isMain
				? `Window.clearcolor = ${rgba(readable.ground)}`
				: `self.fill_background(${layout}, ${rgba(readable.ground)})`,
			"",
		);
	}
	if (body.some((line) => line.startsWith("self.fill_background("))) defaults.unshift(FILL_BACKGROUND);

	const widgetRegion = region("widget", indent(["# Create widgets", ...body]), "        ");
	const form = isMain
		? [
				`class ${options.className}(App):`,
				"",
				"    def build(self):",
				`        self.title = ${str(options.windowTitle)}`,
				"        root = FloatLayout()",
				...widgetRegion,
				"        return root",
				"",
			]
		: [
				`class ${options.className}(Popup):`,
				"",
				"    def __init__(self, **kwargs):",
				`        super().__init__(title=${str(options.windowTitle)}, size_hint=(None, None), **kwargs)`,
				...region("setup", [`        self.size = (dp(${width}), dp(${height}))`], "        "),
				"        content = FloatLayout()",
				...widgetRegion,
				"        self.content = content",
				"",
			];
	const entry = isMain
		? ['if __name__ == "__main__":', `    ${options.className}().run()`]
		: [
				'if __name__ == "__main__":',
				"    class _PreviewApp(App):",
				"        def build(self):",
				`            self.title = ${str(options.windowTitle)}`,
				"            root = FloatLayout()",
				`            popup = ${options.className}()`,
				"            Clock.schedule_once(lambda dt: popup.open(), 0)",
				"            return root",
				"    _PreviewApp().run()",
			];
	const code = [...form, "    # @NgPyForge:user-section", ...handlerSection(defaults, custom), "", "", ...entry, ""];

	return [
		'"""',
		docText(options.windowTitle),
		"",
		"Kivy Application",
		"Install: pip install kivy",
		'"""',
		"# ruff: noqa: F401, E402",
		"",
		...importLines(code.join("\n"), options, isMain),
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
		...code,
	].join("\n");
}
