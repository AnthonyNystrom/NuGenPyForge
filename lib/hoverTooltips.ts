import { hoverTooltip } from "@codemirror/view";
import { EditorView } from "@codemirror/view";

/**
 * Documentation for tkinter widgets
 */
const TKINTER_DOCS: Record<string, string> = {
	Tk: "Main application window. The root window for a Tkinter application.",
	Label: "Widget that displays text or images. Non-interactive display element.",
	Button: "Clickable button widget that can execute a command when pressed.",
	Entry: "Single-line text input field for user input.",
	Text: "Multi-line text widget for displaying and editing text.",
	Frame: "Container widget for organizing other widgets in a layout.",
	Canvas: "Widget for drawing shapes, images, and other graphics.",
	Listbox: "Widget that displays a list of items for selection.",
	Menu: "Drop-down or pop-up menu widget.",
	Scrollbar: "Scrollbar widget for scrolling content in other widgets.",
	Scale: "Slider widget for selecting numeric values.",
	Checkbutton: "Checkbox widget for binary choices.",
	Radiobutton: "Radio button widget for selecting one option from a group.",
	Spinbox: "Entry widget with up/down buttons for numeric values.",
	Toplevel: "Secondary window widget, separate from the main window.",
	PanedWindow: "Container with adjustable panes.",
	Message: "Multi-line text display widget (read-only).",
	OptionMenu: "Drop-down menu for selecting from predefined options.",
};

/**
 * Documentation for CustomTkinter widgets
 */
const CUSTOMTKINTER_DOCS: Record<string, string> = {
	CTk: "Main window with modern appearance. Supports dark/light themes.",
	CTkButton: "Modern button with hover effects, rounded corners, and customizable colors.",
	CTkLabel: "Label with modern styling and theme support.",
	CTkEntry: "Modern text input with placeholder support and rounded corners.",
	CTkTextbox: "Multi-line text widget with modern appearance.",
	CTkFrame: "Container frame with modern border and background options.",
	CTkScrollableFrame: "Frame with built-in scrolling capability.",
	CTkCheckBox: "Modern checkbox with smooth animations.",
	CTkRadioButton: "Modern radio button with theme integration.",
	CTkSwitch: "Toggle switch widget (iOS-style).",
	CTkSlider: "Modern slider with customizable appearance.",
	CTkProgressBar: "Progress bar with smooth animations.",
	CTkComboBox: "Drop-down combo box with modern styling.",
	CTkOptionMenu: "Drop-down menu with modern appearance.",
	CTkSegmentedButton: "Segmented button group for multiple options.",
	CTkTabview: "Modern tabbed interface widget.",
	CTkScrollbar: "Modern scrollbar with theme support.",
	CTkImage: "Image handler for light/dark mode images.",
	CTkFont: "Font configuration for CustomTkinter widgets.",
	set_appearance_mode: 'Set app theme: "light", "dark", or "system"',
	set_default_color_theme: 'Set color theme: "blue", "green", "dark-blue"',
};

/**
 * Documentation for PyQt5 widgets
 */
const PYQT5_DOCS: Record<string, string> = {
	QApplication: "Main application object. Required for all PyQt5 applications.",
	QMainWindow: "Main application window with menu bar, toolbars, and status bar.",
	QWidget: "Base class for all UI objects. Can be used as a container.",
	QPushButton: "Command button that triggers an action when clicked.",
	QLabel: "Text or image display widget.",
	QLineEdit: "Single-line text input field.",
	QTextEdit: "Multi-line rich text editor widget.",
	QCheckBox: "Checkbox widget for binary choices.",
	QRadioButton: "Radio button for mutually exclusive options.",
	QComboBox: "Drop-down list widget for selecting items.",
	QSpinBox: "Spin box for selecting integer values.",
	QSlider: "Slider widget for selecting values from a range.",
	QProgressBar: "Progress indicator widget.",
	QDialog: "Base class for dialog windows.",
	QMessageBox: "Modal dialog for displaying messages to users.",
	QFileDialog: "Dialog for selecting files and directories.",
	QColorDialog: "Dialog for selecting colors.",
	QVBoxLayout: "Vertical layout manager for arranging widgets.",
	QHBoxLayout: "Horizontal layout manager for arranging widgets.",
	QGridLayout: "Grid layout manager for arranging widgets in rows and columns.",
	QFormLayout: "Two-column layout for form-style layouts.",
};

/**
 * Documentation for common Python methods and functions
 */
const PYTHON_METHOD_DOCS: Record<string, string> = {
	pack: "Geometry manager that packs widgets into parent container.",
	grid: "Geometry manager that arranges widgets in a table-like structure.",
	place: "Geometry manager that places widgets at absolute positions.",
	config: "Configure widget properties after creation.",
	configure: "Alternative name for config(). Configure widget properties.",
	bind: "Bind an event handler to a widget event.",
	mainloop: "Start the Tkinter event loop. Keeps window open and responsive.",
	geometry: "Set or get window size and position (e.g., '800x600+100+100').",
	title: "Set the window title text.",
	resizable: "Control whether window can be resized (width, height).",
	iconbitmap: "Set the window icon from an .ico file.",
	withdraw: "Hide the window without destroying it.",
	deiconify: "Show a previously hidden window.",
	destroy: "Close and destroy the window or widget.",
	update: "Process all pending events and update the display.",
	after: "Schedule a function to be called after a delay (milliseconds).",
	quit: "Exit the mainloop and close the application.",
};

/**
 * Combine all documentation sources
 */
const ALL_DOCS = {
	...TKINTER_DOCS,
	...CUSTOMTKINTER_DOCS,
	...PYQT5_DOCS,
	...PYTHON_METHOD_DOCS,
};

/**
 * Create hover tooltip extension for Python code
 */
export function createHoverTooltips() {
	return hoverTooltip((view, pos, side) => {
		const { state } = view;
		const word = state.wordAt(pos);

		if (!word) return null;

		const wordText = state.doc.sliceString(word.from, word.to);
		const doc = ALL_DOCS[wordText];

		if (!doc) return null;

		return {
			pos: word.from,
			end: word.to,
			above: true,
			create() {
				const dom = document.createElement("div");
				dom.className = "cm-tooltip-hover";
				dom.textContent = doc;
				return { dom };
			},
		};
	});
}

/**
 * Theme for hover tooltips
 */
export const hoverTooltipTheme = EditorView.baseTheme({
	".cm-tooltip-hover": {
		backgroundColor: "var(--surface)",
		border: "1px solid var(--border)",
		borderRadius: "6px",
		padding: "6px 10px",
		fontSize: "12px",
		maxWidth: "400px",
		color: "var(--foreground)",
		boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
		lineHeight: "1.5",
	},
});
