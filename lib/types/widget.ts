// Widget type definitions for NuGenPyForge

export type WidgetType =
	| "button"
	| "label"
	| "entry"
	| "frame"
	| "checkbox"
	| "toggle"
	| "radio"
	| "combobox"
	| "textarea"
	| "slider"
	| "spinbox"
	| "listbox"
	| "progressbar"
	| "separator"
	| "canvas"
	| "image"
	| "menubar"
	| "treeview"
	| "notebook"
	| "labelframe"
	| "messagebox"
	| "filepicker"
	| "scrollframe"
	| "panedwindow"
	| "statusbar"
	| "toolbar"
	| "datepicker"
	| "timepicker"
	| "colorpicker"
	| "hyperlink"
	| "timer"
	| "led"
	| "chart"
	| "webview"
	| "calendar"
	| "activityindicator"
	| "switch"
	| "table"
	| "doublespinbox"
	| "passwordinput"
	| "optionmenu"
	| "scrollbar"
	| "segmentedbutton"
	| "radiobox"
	| "checklistbox"
	| "dial"
	| "lcdnumber"
	| "stackedwidget"
	| "collapsiblepane"
	| "fontpicker"
	| "searchctrl"
	| "plaintextedit"
	| "inputdialog"
	| "dockwidget"
	| "systemtrayicon"
	| "detailedlist"
	| "video"
	| "recycleview";

export type Framework = "tkinter" | "pyqt" | "customtkinter" | "toga" | "wxpython" | "kivy";

export interface WidgetPosition {
	x: number;
	y: number;
}

export interface WidgetSize {
	width: number;
	height: number;
}

// Base widget properties - all widgets can have these
export interface BaseWidgetProps {
	text?: string;
	font?: string;
	fontSize?: number;
	fontWeight?: "normal" | "bold";
	bgColor?: string;
	fgColor?: string;
	borderWidth?: number;
	borderColor?: string;
	padding?: number;
	disabled?: boolean;
	visible?: boolean;
}

// Extended properties for specific widgets
export interface WidgetProps extends BaseWidgetProps {
	// Button
	command?: string;

	// Label
	anchor?: "center" | "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

	// Entry
	placeholder?: string;
	show?: string; // For password fields

	// Frame
	relief?: "flat" | "raised" | "sunken" | "groove" | "ridge";

	// Checkbox/Radio
	variable?: string;
	onValue?: string;
	offValue?: string;
	value?: string;

	// Combobox
	values?: string[];
	state?: "normal" | "readonly" | "disabled";

	// TextArea
	wrap?: "none" | "char" | "word";

	// Slider
	from?: number;
	to?: number;
	orient?: "horizontal" | "vertical";

	// Spinbox
	increment?: number;

	// Listbox
	selectMode?: "single" | "browse" | "multiple" | "extended";
	items?: string[];

	// Progressbar
	mode?: "determinate" | "indeterminate";
	maximum?: number;

	// Separator
	orientation?: "horizontal" | "vertical";

	// Canvas
	canvasBgColor?: string;

	// Image
	imageSrc?: string; // Base64 or URL

	// Menubar
	menus?: string; // Comma-separated menu labels

	// Treeview
	columns?: string; // Comma-separated column names
	heading?: boolean;

	// Notebook
	tabs?: string; // Comma-separated tab labels

	// Labelframe
	labelText?: string;

	// Messagebox
	messageType?: "info" | "warning" | "error" | "question";
	messageTitle?: string;
	messageText?: string;

	// Filepicker
	filetype?: "file" | "folder" | "save";
	filetypes?: string;

	// Panedwindow
	sashWidth?: number;

	// Statusbar
	sections?: string; // Comma-separated section texts

	// Toolbar
	toolbarItems?: string; // Comma-separated button labels

	// Datepicker
	dateFormat?: string;

	// Colorpicker
	defaultColor?: string;

	// Hyperlink
	url?: string;

	// Timer
	interval?: number;
	running?: boolean;

	// LED
	ledColor?: string;
	on?: boolean;

	// Chart
	chartType?: "bar" | "line" | "pie";
	chartTitle?: string;

	// Allow additional properties
	[key: string]: unknown;
}

export type LayoutType = "place" | "grid" | "pack";

export interface PlaceLayout {
	type: "place";
	x: number;
	y: number;
	width?: number;
	height?: number;
}

export interface GridLayout {
	type: "grid";
	row: number;
	column: number;
	rowspan?: number;
	columnspan?: number;
	sticky?: "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw" | "nsew";
	padx?: number;
	pady?: number;
	ipadx?: number;
	ipady?: number;
}

export interface PackLayout {
	type: "pack";
	side?: "top" | "bottom" | "left" | "right";
	fill?: "none" | "x" | "y" | "both";
	expand?: boolean;
	padx?: number;
	pady?: number;
	ipadx?: number;
	ipady?: number;
	anchor?: "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw" | "center";
}

export type WidgetLayout = PlaceLayout | GridLayout | PackLayout;

export interface Widget {
	id: string;
	type: WidgetType;
	name: string;
	position: WidgetPosition; // Keep for canvas rendering
	size: WidgetSize; // Keep for canvas rendering
	layout: WidgetLayout; // Layout configuration for code generation
	props: WidgetProps;
	zIndex: number;
	parentId?: string; // For nested widgets inside frames
	events?: Record<string, string>; // Event handlers: event name -> Python code
}

export interface FormDefinition {
	id: string;
	name: string; // Display name, also used for .ngpf and .json filenames
	className: string; // Python class name (PascalCase)
	isMain: boolean; // true = entry point form (gets if __name__ block)
	canvasSize: { width: number; height: number };
	pyFileName: string; // Generated .py file name (snake_case)
}

export interface ProjectMetadata {
	displayName?: string;
	version?: string;
	description?: string;
	author?: string;
	copyright?: string;
	/** macOS bundle identifier (reverse DNS, e.g. "com.example.myapp") */
	bundleId?: string;
}

export type BuildProfile = "dev" | "release" | "custom";

export type OptimizationLevel = 0 | 1 | 2;

export interface ProjectBuildSettings {
	/** Absolute filesystem path the user last picked for build artifacts */
	outputDir?: string;
	oneFile?: boolean;
	windowed?: boolean;
	/** Comma-separated modules PyInstaller should try to include explicitly */
	hiddenImports?: string;
	/** Comma-separated modules PyInstaller should omit (e.g. "tests, docs") */
	excludeModules?: string;
	/** 0 = no optimisation, 1 = -O (strip asserts), 2 = -OO (strip asserts + docstrings) */
	optimizationLevel?: OptimizationLevel;
	/** Auto-bundle files under assets/, images/, fonts/, resources/ via --add-data */
	bundleProjectAssets?: boolean;
	/** Base64 data URL of the splash image (PNG/JPEG). Only applies to --onefile. */
	splashImage?: string;
	/** Run `pip install -r requirements.txt` in the selected env before building. */
	installRequirements?: boolean;
	/** Zip the successful build output for easy distribution. */
	autoZipOutput?: boolean;
	/** Last profile applied — reset to "custom" on any manual toggle change. */
	profile?: BuildProfile;
}

export interface Project {
	id: string;
	name: string;
	canvasSize: { width: number; height: number };
	widgets: Widget[];
	framework: Framework;
	icon?: string; // Base64 encoded icon
	forms?: FormDefinition[]; // Multi-form support
	metadata?: ProjectMetadata;
	buildSettings?: ProjectBuildSettings;
	createdAt: string;
	updatedAt: string;
}

export interface PropertyDefinition {
	key: string;
	label: string;
	type: "text" | "number" | "color" | "select" | "boolean" | "array" | "image";
	options?: { label: string; value: string }[];
	min?: number;
	max?: number;
	defaultValue: unknown;
	/** Display group in the Property Panel. Defaults to "common" if omitted. */
	category?: "common" | "advanced" | "layout";
}

export interface WidgetDefinition {
	type: WidgetType;
	label: string;
	icon: string;
	defaultSize: WidgetSize;
	defaultProps: WidgetProps;
	properties: PropertyDefinition[];
}

export interface GeneratorOptions {
	className: string;
	windowTitle: string;
	windowSize: { width: number; height: number };
	includeComments: boolean;
	icon?: string;
	isMainForm?: boolean; // If false, use Toplevel/QDialog instead of Tk/QMainWindow
	/** Other forms in the project — used to generate cross-form import statements */
	siblingForms?: Array<{ className: string; pyFileName: string }>;
}

// Project templates
export interface ProjectTemplate {
	id: string;
	name: string;
	description: string;
	framework: Framework;
	widgets: Widget[];
	canvasSize: { width: number; height: number };
	/** Multi-form examples — when present, ignore single-form `widgets` */
	forms?: FormWithWidgets[];
	difficulty?: "beginner" | "intermediate" | "advanced";
	category?: "single-form" | "multi-form" | "integration";
	tags?: string[];
}

/** A form definition paired with its widgets — used by multi-form templates/examples */
export interface FormWithWidgets {
	form: FormDefinition;
	widgets: Widget[];
}
