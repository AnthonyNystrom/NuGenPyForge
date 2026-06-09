// PyQt5/PySide6 code generator
import { Widget, GeneratorOptions } from "@/lib/types";
import { normalizeWidgetNames } from "@/lib/pythonNames";
import { generateGenericParameters, escapePyString } from "./propertyFormatter";
import type { SpecialCasesMap } from "./propertyFormatter";

/** Coerce a (possibly string/foreign) value to a finite number, else the default.
 *  Prevents `setValue(Hello)` / `setMinimum("x")` style crashes when a numeric
 *  Qt setter receives a non-numeric value (e.g. after a framework switch). */
const num = (v: unknown, d: number): number => {
	const n = Number(v);
	return Number.isFinite(n) ? n : d;
};

/** Check if a color value is valid (not transparent or empty) */
function isValidColor(color: unknown): color is string {
	return typeof color === 'string' && color !== '' && color !== 'transparent';
}

/**
 * Property name mappings for PyQt
 * Maps generic property names to PyQt-specific setter methods
 */
const PYQT_PROPERTY_MAP: Record<string, string> = {
	bgColor: "setStyleSheet", // background-color
	fgColor: "setStyleSheet", // color
	backgroundColor: "setStyleSheet",
	foregroundColor: "setStyleSheet",
	textColor: "setStyleSheet",
	borderColor: "setStyleSheet",
	borderWidth: "setStyleSheet",
	font: "setFont",
	fontSize: "setFont",
	enabled: "setEnabled",
	visible: "setVisible",
};

/**
 * Generate PyQt widget properties using generic system
 * Note: PyQt uses setter methods rather than constructor parameters
 *
 * @param widget - The widget to generate properties for
 * @param indent - The indentation string
 * @param specialCases - Properties to exclude (already handled specially)
 * @returns Array of property setter lines formatted for PyQt
 */
// Qt alignment constant mappings
const QT_ALIGNMENT_MAP: Record<string, string> = {
	AlignLeft: "Qt.AlignLeft | Qt.AlignVCenter",
	AlignCenter: "Qt.AlignCenter",
	AlignRight: "Qt.AlignRight | Qt.AlignVCenter",
	AlignTop: "Qt.AlignTop",
	AlignBottom: "Qt.AlignBottom",
	AlignVCenter: "Qt.AlignVCenter",
	left: "Qt.AlignLeft | Qt.AlignVCenter",
	center: "Qt.AlignCenter",
	right: "Qt.AlignRight | Qt.AlignVCenter",
};

function generatePyQtProperties(
	widget: Widget,
	widgetName: string,
	indent: string,
	specialCases: string[]
): string[] {
	const lines: string[] = [];
	const styleLines: string[] = [];
	const genericParams = generateGenericParameters(widget, 'pyqt', {
		[widget.type]: specialCases
	});

	genericParams.forEach(param => {
		// Safe split on first '=' only (values may not contain '=' but this is defensive)
		const eqIdx = param.indexOf('=');
		if (eqIdx === -1) return;
		const key = param.substring(0, eqIdx);
		const rawVal = param.substring(eqIdx + 1);
		// Strip surrounding quotes and trailing commas for use in setters
		const val = rawVal.replace(/^"|"$/g, '').replace(/,$/, '');
		const pyBool = (v: string) => (v === 'true' || v === 'True') ? 'True' : 'False';

		// ── Style properties → setStyleSheet ────────────────────────────
		if (key === 'bgColor' || key === 'backgroundColor') {
			styleLines.push(`background-color: ${val}`);
		} else if (key === 'fgColor' || key === 'foregroundColor' || key === 'textColor') {
			styleLines.push(`color: ${val}`);
		} else if (key === 'borderColor') {
			styleLines.push(`border-color: ${val}`);
		} else if (key === 'borderWidth') {
			styleLines.push(`border-width: ${val}px`);

		// ── Universal setters ────────────────────────────────────────────
		} else if (key === 'toolTip') {
			if (val) lines.push(`${indent}self.${widgetName}.setToolTip("${escapePyString(val)}")`);
		} else if (key === 'minimumWidth') {
			if (Number(val) > 0) lines.push(`${indent}self.${widgetName}.setMinimumWidth(${val})`);
		} else if (key === 'minimumHeight') {
			if (Number(val) > 0) lines.push(`${indent}self.${widgetName}.setMinimumHeight(${val})`);
		} else if (key === 'enabled') {
			lines.push(`${indent}self.${widgetName}.setEnabled(${pyBool(val)})`);
		} else if (key === 'visible') {
			lines.push(`${indent}self.${widgetName}.setVisible(${pyBool(val)})`);

		// ── Alignment (QLabel, QLineEdit) ────────────────────────────────
		} else if (key === 'alignment') {
			const qtAlign = QT_ALIGNMENT_MAP[val] || 'Qt.AlignLeft | Qt.AlignVCenter';
			lines.push(`${indent}self.${widgetName}.setAlignment(${qtAlign})`);

		// ── Button (QPushButton) ─────────────────────────────────────────
		} else if (key === 'checkable') {
			lines.push(`${indent}self.${widgetName}.setCheckable(${pyBool(val)})`);
		} else if (key === 'flat') {
			lines.push(`${indent}self.${widgetName}.setFlat(${pyBool(val)})`);
		} else if (key === 'shortcut') {
			if (val) lines.push(`${indent}self.${widgetName}.setShortcut("${escapePyString(val)}")`);
		} else if (key === 'autoDefault') {
			lines.push(`${indent}self.${widgetName}.setAutoDefault(${pyBool(val)})`);

		// ── Label (QLabel) ───────────────────────────────────────────────
		} else if (key === 'wordWrap') {
			lines.push(`${indent}self.${widgetName}.setWordWrap(${pyBool(val)})`);
		} else if (key === 'indent') {
			lines.push(`${indent}self.${widgetName}.setIndent(${val})`);
		} else if (key === 'margin') {
			lines.push(`${indent}self.${widgetName}.setMargin(${val})`);

		// ── Entry (QLineEdit) ────────────────────────────────────────────
		} else if (key === 'readOnly') {
			lines.push(`${indent}self.${widgetName}.setReadOnly(${pyBool(val)})`);
		} else if (key === 'maxLength') {
			if (Number(val) > 0) lines.push(`${indent}self.${widgetName}.setMaxLength(${val})`);
		} else if (key === 'echoMode') {
			const echoMap: Record<string, string> = {
				Normal: 'QLineEdit.Normal', Password: 'QLineEdit.Password', NoEcho: 'QLineEdit.NoEcho',
			};
			lines.push(`${indent}self.${widgetName}.setEchoMode(${echoMap[val] ?? 'QLineEdit.Normal'})`);

		// ── TextArea (QTextEdit) ─────────────────────────────────────────
		} else if (key === 'lineWrapMode') {
			const wrapMap: Record<string, string> = {
				WidgetWidth: 'QTextEdit.WidgetWidth',
				FixedPixelWidth: 'QTextEdit.FixedPixelWidth',
				NoWrap: 'QTextEdit.NoWrap',
			};
			lines.push(`${indent}self.${widgetName}.setLineWrapMode(${wrapMap[val] ?? 'QTextEdit.WidgetWidth'})`);
		} else if (key === 'acceptRichText') {
			lines.push(`${indent}self.${widgetName}.setAcceptRichText(${pyBool(val)})`);

		// ── CheckBox (QCheckBox) ─────────────────────────────────────────
		} else if (key === 'tristate') {
			lines.push(`${indent}self.${widgetName}.setTristate(${pyBool(val)})`);

		// ── ComboBox (QComboBox) ─────────────────────────────────────────
		} else if (key === 'editable') {
			lines.push(`${indent}self.${widgetName}.setEditable(${pyBool(val)})`);
		} else if (key === 'maxCount') {
			lines.push(`${indent}self.${widgetName}.setMaxCount(${val})`);
		} else if (key === 'duplicatesEnabled') {
			lines.push(`${indent}self.${widgetName}.setDuplicatesEnabled(${pyBool(val)})`);

		// ── Slider (QSlider) ─────────────────────────────────────────────
		} else if (key === 'tickPosition') {
			const tickMap: Record<string, string> = {
				NoTicks: 'QSlider.NoTicks', TicksAbove: 'QSlider.TicksAbove',
				TicksBelow: 'QSlider.TicksBelow', TicksBothSides: 'QSlider.TicksBothSides',
			};
			lines.push(`${indent}self.${widgetName}.setTickPosition(${tickMap[val] ?? 'QSlider.NoTicks'})`);
		} else if (key === 'tickInterval') {
			lines.push(`${indent}self.${widgetName}.setTickInterval(${val})`);
		} else if (key === 'singleStep') {
			lines.push(`${indent}self.${widgetName}.setSingleStep(${num(val, 1)})`);

		// ── SpinBox (QSpinBox) ───────────────────────────────────────────
		} else if (key === 'suffix') {
			if (val) lines.push(`${indent}self.${widgetName}.setSuffix("${escapePyString(val)}")`);
		} else if (key === 'prefix') {
			if (val) lines.push(`${indent}self.${widgetName}.setPrefix("${escapePyString(val)}")`);
		} else if (key === 'wrapping') {
			lines.push(`${indent}self.${widgetName}.setWrapping(${pyBool(val)})`);

		// ── ListWidget (QListWidget) ─────────────────────────────────────
		} else if (key === 'sortingEnabled') {
			lines.push(`${indent}self.${widgetName}.setSortingEnabled(${pyBool(val)})`);
		} else if (key === 'selectionMode') {
			const modeMap: Record<string, string> = {
				Single: 'QAbstractItemView.SingleSelection',
				Multi: 'QAbstractItemView.MultiSelection',
				Extended: 'QAbstractItemView.ExtendedSelection',
				Contiguous: 'QAbstractItemView.ContiguousSelection',
			};
			lines.push(`${indent}self.${widgetName}.setSelectionMode(${modeMap[val] ?? 'QAbstractItemView.SingleSelection'})`);
		} else if (key === 'alternatingRowColors') {
			lines.push(`${indent}self.${widgetName}.setAlternatingRowColors(${pyBool(val)})`);

		// ── QFrame properties ────────────────────────────────────────────
		} else if (key === 'frameShape') {
			const shapeMap: Record<string, string> = {
				NoFrame: 'QFrame.NoFrame', Box: 'QFrame.Box', Panel: 'QFrame.Panel',
				WinPanel: 'QFrame.WinPanel', StyledPanel: 'QFrame.StyledPanel',
			};
			lines.push(`${indent}self.${widgetName}.setFrameShape(${shapeMap[val] ?? 'QFrame.Box'})`);
		} else if (key === 'frameShadow') {
			const shadowMap: Record<string, string> = {
				Plain: 'QFrame.Plain', Raised: 'QFrame.Raised', Sunken: 'QFrame.Sunken',
			};
			lines.push(`${indent}self.${widgetName}.setFrameShadow(${shadowMap[val] ?? 'QFrame.Plain'})`);
		} else if (key === 'lineWidth') {
			if (Number(val) >= 0) lines.push(`${indent}self.${widgetName}.setLineWidth(${val})`);

		// ── Date/Time display format ──────────────────────────────────────
		} else if (key === 'dateFormat' || key === 'timeFormat') {
			if (val) lines.push(`${indent}self.${widgetName}.setDisplayFormat("${escapePyString(val)}")`);

		// ── QLineEdit ─────────────────────────────────────────────────────
		} else if (key === 'clearButtonEnabled') {
			lines.push(`${indent}self.${widgetName}.setClearButtonEnabled(${pyBool(val)})`);
		} else if (key === 'inputMask') {
			if (val) lines.push(`${indent}self.${widgetName}.setInputMask("${escapePyString(val)}")`);
		} else if (key === 'cursorPosition') {
			if (Number(val) >= 0) lines.push(`${indent}self.${widgetName}.setCursorPosition(${val})`);

		// ── QPushButton (icon / iconSize) ────────────────────────────────
		} else if (key === 'icon') {
			if (val) lines.push(`${indent}self.${widgetName}.setIcon(QIcon("${escapePyString(val)}"))`);
		} else if (key === 'iconSize') {
			if (Number(val) > 0) lines.push(`${indent}self.${widgetName}.setIconSize(QSize(${val}, ${val}))`);

		// ── QLabel (pixmap / scaledContents / openExternalLinks) ─────────
		} else if (key === 'pixmap') {
			if (val) lines.push(`${indent}self.${widgetName}.setPixmap(QPixmap("${escapePyString(val)}"))`);
		} else if (key === 'scaledContents') {
			lines.push(`${indent}self.${widgetName}.setScaledContents(${pyBool(val)})`);
		} else if (key === 'openExternalLinks') {
			lines.push(`${indent}self.${widgetName}.setOpenExternalLinks(${pyBool(val)})`);

		// ── Cursor (universal) ───────────────────────────────────────────
		} else if (key === 'cursor') {
			if (val) {
				const cursorMap: Record<string, string> = {
					Default: 'ArrowCursor', Arrow: 'ArrowCursor',
					'Pointing Hand': 'PointingHandCursor', PointingHand: 'PointingHandCursor',
					Wait: 'WaitCursor', IBeam: 'IBeamCursor', Cross: 'CrossCursor',
					Hand: 'PointingHandCursor', hand: 'PointingHandCursor',
				};
				const qtCursor = cursorMap[val] || 'ArrowCursor';
				lines.push(`${indent}self.${widgetName}.setCursor(QCursor(Qt.${qtCursor}))`);
			}

		// ── QSlider / QScrollBar ──────────────────────────────────────────
		} else if (key === 'pageStep') {
			lines.push(`${indent}self.${widgetName}.setPageStep(${val})`);
		} else if (key === 'tracking') {
			lines.push(`${indent}self.${widgetName}.setTracking(${pyBool(val)})`);
		}
		// Unknown properties are intentionally omitted — they'll appear in the Properties panel
		// but have no Qt setter equivalent and generate no code.
	});

	// Emit combined stylesheet after all other setters
	if (styleLines.length > 0) {
		lines.push(`${indent}self.${widgetName}.setStyleSheet("${styleLines.join('; ')}")`);
	}

	return lines;
}

/**
 * Generate layout code for a widget based on its layout type
 * Note: PyQt uses absolute positioning (setGeometry) for place mode,
 * and QGridLayout/QBoxLayout for grid/pack modes
 */
function generateWidgetLayout(widget: Widget, widgetName: string): string {
	const { layout } = widget;

	if (layout.type === "place") {
		// Absolute positioning with setGeometry
		return `        self.${widgetName}.setGeometry(${Math.round(layout.x)}, ${Math.round(layout.y)}, ${Math.round(layout.width || widget.size.width)}, ${Math.round(layout.height || widget.size.height)})`;
	}

	if (layout.type === "grid") {
		// Grid layout - Note: In PyQt, grid layouts are typically managed at container level
		// For now, we'll use absolute positioning with a comment
		return `        # TODO: Add to QGridLayout - row=${layout.row}, column=${layout.column}\n        self.${widgetName}.setGeometry(${Math.round(widget.position.x)}, ${Math.round(widget.position.y)}, ${Math.round(widget.size.width)}, ${Math.round(widget.size.height)})`;
	}

	if (layout.type === "pack") {
		// Pack-like layout - use QBoxLayout
		return `        # TODO: Add to QVBoxLayout/QHBoxLayout - side=${layout.side}\n        self.${widgetName}.setGeometry(${Math.round(widget.position.x)}, ${Math.round(widget.position.y)}, ${Math.round(widget.size.width)}, ${Math.round(widget.size.height)})`;
	}

	return "";
}

/**
 * Determine the Qt signal name for a given event suffix.
 * Returns the signal name and whether it's connectable via .connect().
 *
 * Event suffixes from PYQT_WIDGET_EVENTS fall into two categories:
 * - Qt signal names: clicked, toggled, pressed, textChanged, etc. → connectable
 * - Generic event names: mouse_enter, key_press, click, focus, etc. → need event override
 */
function getQtSignalForSuffix(suffix: string): { signal: string; connectable: boolean } | null {
	const EVENT_OVERRIDES = new Set([
		'click', 'double_click', 'right_click',
		'mouse_enter', 'mouse_leave', 'mouse_move', 'mouse_down', 'mouse_up',
		'key_press', 'key_release',
		'focus', 'blur',
		'scroll', 'resize',
		'drag_start', 'drag_end', 'drop',
	]);

	if (EVENT_OVERRIDES.has(suffix)) {
		return null;
	}

	// Everything else is a Qt signal name — use directly
	return { signal: suffix, connectable: true };
}

export function generatePyQtCode(
	widgets: Widget[],
	options: GeneratorOptions,
): string {
	widgets = normalizeWidgetNames(widgets);
	const lines: string[] = [];

	// Imports
	lines.push('"""');
	lines.push("This code uses PyQt5. To use PySide6 instead, replace:");
	lines.push(
		"  from PyQt5.QtWidgets import ... -> from PySide6.QtWidgets import ...",
	);
	lines.push(
		"  from PyQt5.QtCore import ... -> from PySide6.QtCore import ...",
	);
	lines.push("  from PyQt5.QtGui import ... -> from PySide6.QtGui import ...");
	lines.push("  app.exec_() -> app.exec()");
	lines.push("");
	lines.push("Required libraries:");
	lines.push("pip install PyQt5");
	lines.push('"""');
	lines.push("# ruff: noqa: F401, E402");
	lines.push("");
	lines.push("import sys");
	lines.push("from PyQt5.QtWidgets import (");
	lines.push("    QApplication, QMainWindow, QDialog, QWidget, QPushButton, QLabel,");
	lines.push("    QLineEdit, QFrame, QCheckBox, QRadioButton, QComboBox,");
	lines.push("    QTextEdit, QButtonGroup, QListWidget, QGraphicsView, QGraphicsScene,");
	lines.push("    QMenuBar, QMenu, QAction, QTreeWidget, QTreeWidgetItem,");
	lines.push("    QTabWidget, QGroupBox, QMessageBox, QFileDialog, QScrollArea,");
	lines.push("    QSplitter, QStatusBar, QToolBar, QDateEdit, QTimeEdit, QColorDialog,");
	lines.push("    QSpinBox, QSlider, QProgressBar, QCalendarWidget, QHBoxLayout, QVBoxLayout,");
	lines.push("    QAbstractItemView, QDoubleSpinBox, QDial, QLCDNumber, QStackedWidget,");
	lines.push("    QPlainTextEdit, QInputDialog, QDockWidget, QSystemTrayIcon, QFontDialog,");
	lines.push("    QListWidgetItem");
	lines.push(")");
	lines.push("from PyQt5.QtCore import Qt, QByteArray, QTimer, QDate, QTime, QSize");
	lines.push("from PyQt5.QtGui import QFont, QIcon, QPixmap, QImage, QCursor");
	// Conditional imports based on widgets used
	if (widgets.some(w => w.type === "webview")) {
		lines.push("try:");
		lines.push("    from PyQt5.QtWebEngineWidgets import QWebEngineView");
		lines.push("    from PyQt5.QtCore import QUrl");
		lines.push("    WEBENGINE_AVAILABLE = True");
		lines.push("except ImportError:");
		lines.push("    WEBENGINE_AVAILABLE = False");
	}
	if (widgets.some(w => w.type === "table")) {
		lines.push("from PyQt5.QtWidgets import QTableWidget, QTableWidgetItem");
	}
	if (widgets.some(w => w.type === "hyperlink") ||
		widgets.some(w => w.events && Object.values(w.events).some(code => code && code.includes("webbrowser")))) {
		lines.push("import webbrowser");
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
	if (options.isMainForm === false) {
		lines.push(`class ${options.className}(QDialog):`);
		lines.push("    def __init__(self, parent=None):");
		lines.push("        super().__init__(parent)");
	} else {
		lines.push(`class ${options.className}(QMainWindow):`);
		lines.push("    def __init__(self):");
		lines.push("        super().__init__()");
	}
	lines.push(`        self.setWindowTitle("${escapePyString(options.windowTitle)}")`);
	lines.push(
		`        self.setGeometry(100, 100, ${Math.round(options.windowSize.width)}, ${Math.round(options.windowSize.height)})`,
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
		lines.push(
			`            icon_data = QByteArray.fromBase64(b"${base64Data}")`,
		);
		lines.push("            image = QImage.fromData(icon_data)");
		lines.push("            pixmap = QPixmap.fromImage(image)");
		lines.push("            self.setWindowIcon(QIcon(pixmap))");
		lines.push("        except Exception as e:");
		lines.push('            print(f"Failed to set icon: {e}")');
		lines.push("        ");
	}
	lines.push("        ");
	lines.push("        # Central widget");
	if (options.isMainForm === false) {
		lines.push("        self.central_widget = self");
	} else {
		lines.push("        self.central_widget = QWidget()");
		lines.push("        self.setCentralWidget(self.central_widget)");
	}
	lines.push("        ");
	lines.push("        # Create widgets");
	lines.push("        self._create_widgets()");
	lines.push("    ");
	lines.push("    def _create_widgets(self):");
	lines.push('        """Create and place all widgets"""');
	lines.push("        # @NgPyForge:widget-begin");

	// Generate widget creation code
	const dialogOnlySkip = ["menubar", "statusbar", "toolbar", "dockwidget"];
	widgets.forEach((widget) => {
		// Skip widgets that require QMainWindow methods when on a QDialog
		if (options.isMainForm === false && dialogOnlySkip.includes(widget.type)) {
			lines.push("        ");
			lines.push(`        # ${widget.type} is not supported on QDialog forms (requires QMainWindow)`);
			return;
		}
		lines.push("        ");
		lines.push(`        # ${widget.name}`);
		lines.push(...generatePyQtWidget(widget));
		// Connect signals for widget.events
		if (widget.events) {
			Object.keys(widget.events).forEach((handlerName: string) => {
				// Extract event suffix: "on_button_1_toggled" → "toggled"
				const suffix = handlerName.replace(`on_${widget.name}_`, '');
				// If suffix didn't change, the handler name doesn't follow on_{widgetname}_{event} convention — skip auto-connection
				if (suffix === handlerName) return;
				const signalInfo = getQtSignalForSuffix(suffix);
				if (signalInfo && signalInfo.connectable) {
					lines.push(`        self.${widget.name}.${signalInfo.signal}.connect(self.${handlerName})`);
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
			// wire the default handler name so .connect() has a target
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
		if (!hasEvents && widget.type === "fontpicker") {
			commands.add(`${widget.name}_handler`);
		}
		if (!hasEvents && widget.type === "inputdialog") {
			commands.add(`${widget.name}_handler`);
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

	// Build widget lookup map for generating functional handlers
	const widgetByName = new Map<string, Widget>();
	widgets.forEach((w) => widgetByName.set(w.name, w));

	const generateStub = (cmd: string) => {
		lines.push(`    def ${cmd}(self):`);
		lines.push('        """');
		lines.push(`        Handle ${cmd} event`);
		lines.push("        TODO: Implement your logic here");
		lines.push('        """');
		lines.push("        pass");
		lines.push("    ");
	};

	// Generate event handlers: use custom code if available, otherwise generate functional or stub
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
			const browseMatch = command.match(/^on_(.+)_browse$/);
			const pickMatch = command.match(/^on_(.+)_pick$/);
			const clickMatch = command.match(/^on_(.+)_click$/);

			if (browseMatch) {
				const wName = browseMatch[1];
				const w = widgetByName.get(wName);
				if (w?.type === 'filepicker') {
					const fpType = (w.props.filetype as string) || 'file';
					lines.push(`    def ${command}(self):`);
					if (fpType === 'folder') {
						lines.push(`        path = QFileDialog.getExistingDirectory(self, "Select Folder", "")`);
						lines.push(`        if path:`);
						lines.push(`            self.${wName}_entry.setText(path)`);
					} else if (fpType === 'save') {
						lines.push(`        path, _ = QFileDialog.getSaveFileName(self, "Save File", "", "All Files (*)")`);
						lines.push(`        if path:`);
						lines.push(`            self.${wName}_entry.setText(path)`);
					} else {
						lines.push(`        path, _ = QFileDialog.getOpenFileName(self, "Open File", "", "All Files (*)")`);
						lines.push(`        if path:`);
						lines.push(`            self.${wName}_entry.setText(path)`);
					}
					lines.push("    ");
				} else {
					generateStub(command);
				}
			} else if (pickMatch) {
				const wName = pickMatch[1];
				const w = widgetByName.get(wName);
				if (w?.type === 'colorpicker') {
					lines.push(`    def ${command}(self):`);
					lines.push(`        color = QColorDialog.getColor(self)`);
					lines.push(`        if color.isValid():`);
					lines.push(`            self.${wName}.setStyleSheet(f"background-color: {color.name()};")`);
					lines.push("    ");
				} else {
					generateStub(command);
				}
			} else if (clickMatch) {
				const wName = clickMatch[1];
				const w = widgetByName.get(wName);
				if (w?.type === 'messagebox') {
					const msgType = (w.props.messageType as string) || 'info';
					const msgTitle = (w.props.messageTitle as string) || 'Information';
					const msgText = (w.props.messageText as string) || 'This is a message.';
					const qtMethod = msgType === 'warning' ? 'warning' : msgType === 'error' ? 'critical' : msgType === 'question' ? 'question' : 'information';
					lines.push(`    def ${command}(self):`);
					if (msgType === 'question') {
						lines.push(`        reply = QMessageBox.question(self, "${escapePyString(msgTitle)}", "${escapePyString(msgText)}", QMessageBox.Yes | QMessageBox.No)`);
						lines.push(`        if reply == QMessageBox.Yes:`);
						lines.push(`            pass  # Handle Yes response`);
					} else {
						lines.push(`        QMessageBox.${qtMethod}(self, "${escapePyString(msgTitle)}", "${escapePyString(msgText)}")`);
					}
					lines.push("    ");
				} else {
					generateStub(command);
				}
			} else {
				generateStub(command);
			}
		}
	});


	// Main block
	lines.push("");
	lines.push('if __name__ == "__main__":');
	if (widgets.some(w => w.type === "webview")) {
		lines.push("    QApplication.setAttribute(Qt.AA_ShareOpenGLContexts)  # Required for QWebEngineView");
	}
	lines.push("    app = QApplication(sys.argv)");
	lines.push(`    window = ${options.className}()`);
	lines.push("    window.show()");
	lines.push("    sys.exit(app.exec_())");
	lines.push("");

	return lines.join("\n");
}

function generatePyQtWidget(widget: Widget): string[] {
	const lines: string[] = [];
	const props = widget.props;
	const name = widget.name;

	switch (widget.type) {
		case "button":
			lines.push(
				`        self.${name} = QPushButton("${escapePyString(props.text || "Button")}", self.central_widget)`,
			);
			lines.push(generateWidgetLayout(widget, name));
			if (props.font) {
				lines.push(
					`        self.${name}.setFont(QFont("${escapePyString(String(props.font))}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ", QFont.Bold" : ""}))`,
				);
			}
			if (props.bgColor || props.fgColor) {
				const bgStyle = props.bgColor
					? `background-color: ${props.bgColor};`
					: "";
				const fgStyle = props.fgColor ? `color: ${props.fgColor};` : "";
				lines.push(
					`        self.${name}.setStyleSheet("${bgStyle} ${fgStyle}")`,
				);
			}
			const hasBtnCommand = props.command && String(props.command).trim();
			const hasBtnEvents = widget.events && Object.keys(widget.events).length > 0;
			// Only add command connection if user has defined events or an explicit command
			if (hasBtnCommand || hasBtnEvents) {
				const btnCommand = (props.command as string) || `on_${name}_click`;
				// Skip if a specific 'clicked' event handler already connects
				const hasClickedEvent = widget.events && Object.keys(widget.events).some(
					(e: string) => e.replace(`on_${name}_`, '') === 'clicked'
				);
				if (!hasClickedEvent) {
					lines.push(`        self.${name}.clicked.connect(self.${btnCommand})`);
				}
			}
			// AUTO-GENERATED properties (excluding special cases handled above)
			const buttonGenericProps = generatePyQtProperties(widget, name, "        ", ['text', 'font', 'fontSize', 'bgColor', 'fgColor', 'command']);
			lines.push(...buttonGenericProps);
			break;

		case "label":
			lines.push(
				`        self.${name} = QLabel("${escapePyString(props.text || "Label")}", self.central_widget)`,
			);
			lines.push(generateWidgetLayout(widget, name));
			if (props.font) {
				lines.push(
					`        self.${name}.setFont(QFont("${escapePyString(String(props.font))}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ", QFont.Bold" : ""}))`,
				);
			}
			let labelAlign = "Qt.AlignCenter";
			if (props.anchor === "w") labelAlign = "Qt.AlignLeft | Qt.AlignVCenter";
			if (props.anchor === "e") labelAlign = "Qt.AlignRight | Qt.AlignVCenter";
			lines.push(`        self.${name}.setAlignment(${labelAlign})`);
			if (props.bgColor && props.bgColor !== "transparent") {
				lines.push(
					`        self.${name}.setStyleSheet("background-color: ${props.bgColor}; color: ${props.fgColor || "#000000"};")`,
				);
			}
// AUTO-GENERATED properties
			const labelGenericProps = generatePyQtProperties(widget, name, "        ", ['text', 'font', 'fontSize', 'bgColor', 'fgColor', 'anchor']);
			lines.push(...labelGenericProps);
						break;

		case "entry":
			lines.push(`        self.${name} = QLineEdit(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			if (props.placeholder) {
				lines.push(
					`        self.${name}.setPlaceholderText("${escapePyString(String(props.placeholder))}")`,
				);
			}
			if (props.show) {
				lines.push(`        self.${name}.setEchoMode(QLineEdit.Password)`);
			}
			if (props.font) {
				lines.push(
					`        self.${name}.setFont(QFont("${escapePyString(String(props.font))}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ", QFont.Bold" : ""}))`,
				);
			}
// AUTO-GENERATED properties
			const entryGenericProps = generatePyQtProperties(widget, name, "        ", ['font', 'fontSize', 'placeholder', 'show']);
			lines.push(...entryGenericProps);
						break;

		case "frame":
			lines.push(`        self.${name} = QFrame(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			if (!props.frameShape) {
				// Default to Box shape so the frame is visible
				lines.push(`        self.${name}.setFrameShape(QFrame.Box)`);
			}
			if (props.bgColor) {
				lines.push(
					`        self.${name}.setStyleSheet("background-color: ${props.bgColor};")`,
				);
			}
// AUTO-GENERATED properties (handles frameShape, frameShadow, lineWidth)
			const frameGenericProps = generatePyQtProperties(widget, name, "        ", ['bgColor']);
			lines.push(...frameGenericProps);
						break;

		case "checkbox": {
			lines.push(
				`        self.${name} = QCheckBox("${escapePyString(props.text || "Checkbox")}", self.central_widget)`,
			);
			lines.push(generateWidgetLayout(widget, name));
			const hasCbCommand = props.command && String(props.command).trim();
			const hasCbEvents = widget.events && Object.keys(widget.events).length > 0;
			if (hasCbCommand || hasCbEvents) {
				const cbCommand = (props.command as string) || `on_${name}_click`;
				const hasStateChangedEvent = widget.events && Object.keys(widget.events).some(
					(e: string) => e.replace(`on_${name}_`, '') === 'stateChanged'
				);
				if (!hasStateChangedEvent) {
					lines.push(
						`        self.${name}.stateChanged.connect(self.${cbCommand})`,
					);
				}
			}
// AUTO-GENERATED properties
			const checkboxGenericProps = generatePyQtProperties(widget, name, "        ", ['text', 'command']);
			lines.push(...checkboxGenericProps);
						break;
		}

		case "radio": {
			lines.push(
				`        self.${name} = QRadioButton("${escapePyString(props.text || "Radio Option")}", self.central_widget)`,
			);
			lines.push(generateWidgetLayout(widget, name));
			const hasRbCommand = props.command && String(props.command).trim();
			const hasRbEvents = widget.events && Object.keys(widget.events).length > 0;
			if (hasRbCommand || hasRbEvents) {
				const rbCommand = (props.command as string) || `on_${name}_click`;
				const hasToggledEvent = widget.events && Object.keys(widget.events).some(
					(e: string) => e.replace(`on_${name}_`, '') === 'toggled'
				);
				if (!hasToggledEvent) {
					lines.push(`        self.${name}.toggled.connect(self.${rbCommand})`);
				}
			}
// AUTO-GENERATED properties
			const radioGenericProps = generatePyQtProperties(widget, name, "        ", ['text', 'command']);
			lines.push(...radioGenericProps);
						break;
		}

		case "combobox":
			const values = Array.isArray(props.values)
				? props.values
				: (typeof props.values === "string"
						? props.values
						: "Option 1,Option 2,Option 3"
					).split(",");
			lines.push(`        self.${name} = QComboBox(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.addItems(${JSON.stringify(values)})`);
// AUTO-GENERATED properties
			const comboboxGenericProps = generatePyQtProperties(widget, name, "        ", ['values']);
			lines.push(...comboboxGenericProps);
						break;

		case "textarea":
			lines.push(`        self.${name} = QTextEdit(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			if (props.font) {
				lines.push(
					`        self.${name}.setFont(QFont("${escapePyString(String(props.font))}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ", QFont.Bold" : ""}))`,
				);
			}
// AUTO-GENERATED properties
			const textareaGenericProps = generatePyQtProperties(widget, name, "        ", ['font', 'fontSize']);
			lines.push(...textareaGenericProps);
						break;

		case "progressbar":
			lines.push(`        self.${name} = QProgressBar(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setMaximum(${num(props.maximum, 100)})`);
			lines.push(`        # Set value: self.${name}.setValue(50)`);
// AUTO-GENERATED properties
			const progressbarGenericProps = generatePyQtProperties(widget, name, "        ", ['maximum']);
			lines.push(...progressbarGenericProps);
						break;

		case "slider":
			const pyqtSliderOrient = props.orient === "vertical" ? "Qt.Vertical" : "Qt.Horizontal";
			lines.push(`        self.${name} = QSlider(${pyqtSliderOrient}, self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setMinimum(${num(props.from, 0)})`);
			lines.push(`        self.${name}.setMaximum(${num(props.to, 100)})`);
// AUTO-GENERATED properties
			const sliderGenericProps = generatePyQtProperties(widget, name, "        ", ['orient', 'from', 'to']);
			lines.push(...sliderGenericProps);
						break;

		case "spinbox":
			lines.push(`        self.${name} = QSpinBox(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setMinimum(${num(props.from, 0)})`);
			lines.push(`        self.${name}.setMaximum(${num(props.to, 99)})`);
// AUTO-GENERATED properties (handles singleStep, suffix, prefix, wrapping)
			const spinboxGenericProps = generatePyQtProperties(widget, name, "        ", ['from', 'to']);
			lines.push(...spinboxGenericProps);
						break;

		case "listbox":
			const pyqtListItems = Array.isArray(props.items)
				? props.items
				: typeof props.items === "string"
					? (props.items as string).split(",")
					: ["Item 1", "Item 2", "Item 3"];
			lines.push(`        self.${name} = QListWidget(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			if (props.font) {
				lines.push(
					`        self.${name}.setFont(QFont("${escapePyString(String(props.font))}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ", QFont.Bold" : ""}))`,
				);
			}
			// Add items
			pyqtListItems.forEach((item: string) => {
				lines.push(`        self.${name}.addItem("${escapePyString(item.trim())}")`);
			});
// AUTO-GENERATED properties
			const listboxGenericProps = generatePyQtProperties(widget, name, "        ", ['items', 'font', 'fontSize']);
			lines.push(...listboxGenericProps);
						break;

		case "canvas":
			lines.push(`        self.${name} = QGraphicsView(self.central_widget)`);
			lines.push(`        self.${name}_scene = QGraphicsScene()`);
			lines.push(`        self.${name}.setScene(self.${name}_scene)`);
			lines.push(generateWidgetLayout(widget, name));
			if (props.canvasBgColor) {
				lines.push(
					`        self.${name}.setStyleSheet("background-color: ${props.canvasBgColor};")`,
				);
			}
// AUTO-GENERATED properties
			const canvasGenericProps = generatePyQtProperties(widget, name, "        ", ['canvasBgColor']);
			lines.push(...canvasGenericProps);
						break;

		case "image":
			const pyqtImageSrc = (props.imageSrc as string) || "";
			const pyqtIsBase64 = pyqtImageSrc.startsWith("data:");

			lines.push(`        # Load image for ${name}`);
			lines.push(`        self.${name} = QLabel(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));

			if (pyqtIsBase64) {
				const pyqtBase64Data = pyqtImageSrc.split(",")[1] || "";
				lines.push(`        import base64`);
				lines.push(
					`        self.${name}_data = base64.b64decode("${pyqtBase64Data}")`,
				);
				lines.push(`        self.${name}_pixmap = QPixmap()`);
				lines.push(
					`        self.${name}_pixmap.loadFromData(QByteArray(self.${name}_data))`,
				);
				lines.push(`        self.${name}.setPixmap(self.${name}_pixmap.scaled(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}, Qt.KeepAspectRatio, Qt.SmoothTransformation))`);
			} else if (pyqtImageSrc) {
				lines.push(`        self.${name}_pixmap = QPixmap("${pyqtImageSrc}")`);
				lines.push(`        if not self.${name}_pixmap.isNull():`);
				lines.push(`            self.${name}.setPixmap(self.${name}_pixmap.scaled(${Math.round(widget.size.width)}, ${Math.round(widget.size.height)}, Qt.KeepAspectRatio, Qt.SmoothTransformation))`);
			} else {
				lines.push(`        self.${name}.setText("[Image]")  # No image source specified`);
			}
			lines.push(`        self.${name}.setScaledContents(True)`);
// AUTO-GENERATED properties
			const imageGenericProps = generatePyQtProperties(widget, name, "        ", ['imageSrc']);
			lines.push(...imageGenericProps);
						break;

		case "menubar": {
			const menus = ((props.menus as string) || "File,Edit,View,Help").split(",").map((s) => s.trim());
			lines.push(`        self.${name} = self.menuBar()`);
			menus.forEach((menu) => {
				const menuVar = menu.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "menu";
				lines.push(`        self.${name}_${menuVar} = QMenu("${escapePyString(menu)}", self)`);
				lines.push(`        self.${name}.addMenu(self.${name}_${menuVar})`);
				const menuHandler = `on_${name}_${menuVar}_item`;
				lines.push(`        self.${name}_${menuVar}_action1 = QAction("Item 1", self)`);
				lines.push(`        self.${name}_${menuVar}_action1.triggered.connect(self.${menuHandler})`);
				lines.push(`        self.${name}_${menuVar}.addAction(self.${name}_${menuVar}_action1)`);
				lines.push(`        self.${name}_${menuVar}_action2 = QAction("Item 2", self)`);
				lines.push(`        self.${name}_${menuVar}_action2.triggered.connect(self.${menuHandler})`);
				lines.push(`        self.${name}_${menuVar}.addAction(self.${name}_${menuVar}_action2)`);
			});
// AUTO-GENERATED properties
			const menubarGenericProps = generatePyQtProperties(widget, name, "        ", ['menus']);
			lines.push(...menubarGenericProps);
						break;
		}

		case "treeview": {
			const cols = ((props.columns as string) || "Name,Value,Type").split(",").map((s) => s.trim());
			lines.push(`        self.${name} = QTreeWidget(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setColumnCount(${cols.length})`);
			lines.push(`        self.${name}.setHeaderLabels(${JSON.stringify(cols)})`);
			if (props.heading === false) {
				lines.push(`        self.${name}.setHeaderHidden(True)`);
			}
// AUTO-GENERATED properties
			const treeviewGenericProps = generatePyQtProperties(widget, name, "        ", ['columns', 'heading']);
			lines.push(...treeviewGenericProps);
						break;
		}

		case "notebook": {
			const tabs = ((props.tabs as string) || "Tab 1,Tab 2,Tab 3").split(",").map((s) => s.trim());
			lines.push(`        self.${name} = QTabWidget(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			tabs.forEach((tab, i) => {
				lines.push(`        self.${name}_tab_${i} = QWidget()`);
				lines.push(`        self.${name}.addTab(self.${name}_tab_${i}, "${escapePyString(tab)}")`);
			});
// AUTO-GENERATED properties
			const notebookGenericProps = generatePyQtProperties(widget, name, "        ", ['tabs']);
			lines.push(...notebookGenericProps);
						break;
		}

		case "labelframe":
			lines.push(
				`        self.${name} = QGroupBox("${escapePyString(props.labelText || "Group")}", self.central_widget)`,
			);
			lines.push(generateWidgetLayout(widget, name));
			if (props.font) {
				lines.push(
					`        self.${name}.setFont(QFont("${escapePyString(String(props.font))}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ", QFont.Bold" : ""}))`,
				);
			}
// AUTO-GENERATED properties
			const labelframeGenericProps = generatePyQtProperties(widget, name, "        ", ['labelText', 'font', 'fontSize']);
			lines.push(...labelframeGenericProps);
						break;

		case "messagebox": {
			const msgType = (props.messageType as string) || "info";
			const msgTitle = (props.messageTitle as string) || "Information";
			const msgText = (props.messageText as string) || "This is a message.";
			const msgCmd = (props.command as string) || `on_${name}_click`;
			lines.push(
				`        self.${name} = QPushButton("${escapePyString(props.text || "Show Message")}", self.central_widget)`,
			);
			lines.push(generateWidgetLayout(widget, name));
			if (props.bgColor || props.fgColor) {
				const bgStyle = props.bgColor ? `background-color: ${props.bgColor};` : "";
				const fgStyle = props.fgColor ? `color: ${props.fgColor};` : "";
				lines.push(`        self.${name}.setStyleSheet("${bgStyle} ${fgStyle}")`);
			}
			lines.push(`        self.${name}.clicked.connect(self.${msgCmd})`);
// AUTO-GENERATED properties
			const messageboxGenericProps = generatePyQtProperties(widget, name, "        ", ['text', 'bgColor', 'fgColor', 'command', 'messageType', 'messageTitle', 'messageText']);
			lines.push(...messageboxGenericProps);
						break;
		}

		case "filepicker": {
			lines.push(`        self.${name}_entry = QLineEdit(self.central_widget)`);
			const fpEntryWidth = Math.round(widget.size.width - 74);
			lines.push(
				`        self.${name}_entry.setGeometry(${Math.round(widget.position.x)}, ${Math.round(widget.position.y)}, ${fpEntryWidth}, ${Math.round(widget.size.height)})`,
			);
			if (props.placeholder) {
				lines.push(`        self.${name}_entry.setPlaceholderText("${escapePyString(String(props.placeholder))}")`);
			}
			lines.push(
				`        self.${name}_btn = QPushButton("Browse", self.central_widget)`,
			);
			lines.push(
				`        self.${name}_btn.setGeometry(${Math.round(widget.position.x + fpEntryWidth + 4)}, ${Math.round(widget.position.y)}, 70, ${Math.round(widget.size.height)})`,
			);
			lines.push(`        self.${name}_btn.clicked.connect(self.on_${name}_browse)`);
			lines.push(`        self.${name} = self.${name}_entry  # alias for generic property access`);
// AUTO-GENERATED properties
			const filepickerGenericProps = generatePyQtProperties(widget, name, "        ", ['placeholder', 'filetype']);
			lines.push(...filepickerGenericProps);
						break;
		}

		case "scrollframe":
			lines.push(`        self.${name} = QScrollArea(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setWidgetResizable(True)`);
			lines.push(`        self.${name}_content = QWidget()`);
			lines.push(`        self.${name}.setWidget(self.${name}_content)`);
// AUTO-GENERATED properties
			const scrollframeGenericProps = generatePyQtProperties(widget, name, "        ", []);
			lines.push(...scrollframeGenericProps);
						break;

		case "panedwindow": {
			const orient = (props.orientation as string) === "vertical" ? "Qt.Vertical" : "Qt.Horizontal";
			lines.push(`        self.${name} = QSplitter(${orient}, self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}_pane1 = QWidget()`);
			lines.push(`        self.${name}_pane2 = QWidget()`);
			lines.push(`        self.${name}.addWidget(self.${name}_pane1)`);
			lines.push(`        self.${name}.addWidget(self.${name}_pane2)`);
// AUTO-GENERATED properties
			const panedwindowGenericProps = generatePyQtProperties(widget, name, "        ", ['orientation']);
			lines.push(...panedwindowGenericProps);
						break;
		}

		case "statusbar":
			lines.push(`        self.${name} = self.statusBar()`);
			lines.push(`        self.${name}.showMessage("${escapePyString(((props.sections as string) || "Ready").split(",").filter((s) => s.trim() !== "|").map((s) => s.trim()).join("  |  "))}")`);
// AUTO-GENERATED properties
			const statusbarGenericProps = generatePyQtProperties(widget, name, "        ", ['sections']);
			lines.push(...statusbarGenericProps);
						break;

		case "toolbar": {
			const items = ((props.toolbarItems as string) || "New,Open,Save").split(",").map((s) => s.trim());
			lines.push(`        self.${name} = QToolBar("Main Toolbar", self)`);
			lines.push(`        self.addToolBar(self.${name})`);
			items.forEach((item) => {
				if (item === "|") {
					lines.push(`        self.${name}.addSeparator()`);
				} else {
					const tbHandlerName = `on_${name}_${item.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;
				const tbAction = `${name}_action_${item.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;
				lines.push(`        self.${tbAction} = QAction("${escapePyString(item)}", self)`);
				lines.push(`        self.${tbAction}.triggered.connect(self.${tbHandlerName})`);
				lines.push(`        self.${name}.addAction(self.${tbAction})`);
				}
			});
// AUTO-GENERATED properties
			const toolbarGenericProps = generatePyQtProperties(widget, name, "        ", ['toolbarItems', 'tools']);
			lines.push(...toolbarGenericProps);
						break;
		}

		case "datepicker":
			lines.push(`        self.${name} = QDateEdit(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setCalendarPopup(True)`);
			lines.push(`        self.${name}.setDate(QDate.currentDate())`);
			if (props.font) {
				lines.push(
					`        self.${name}.setFont(QFont("${escapePyString(String(props.font))}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ", QFont.Bold" : ""}))`,
				);
			}
// AUTO-GENERATED properties
			const datepickerGenericProps = generatePyQtProperties(widget, name, "        ", ['font', 'fontSize']);
			lines.push(...datepickerGenericProps);
						break;

		case "timepicker":
			lines.push(`        self.${name} = QTimeEdit(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setTime(QTime.currentTime())`);
			if (props.font) {
				lines.push(
					`        self.${name}.setFont(QFont("${escapePyString(String(props.font))}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ", QFont.Bold" : ""}))`,
				);
			}
// AUTO-GENERATED properties
			const timepickerGenericProps = generatePyQtProperties(widget, name, "        ", ['font', 'fontSize']);
			lines.push(...timepickerGenericProps);
						break;

		case "colorpicker": {
			lines.push(
				`        self.${name} = QPushButton("${escapePyString(props.text || "Choose Color")}", self.central_widget)`,
			);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.clicked.connect(self.on_${name}_pick)`);
// AUTO-GENERATED properties
			const colorpickerGenericProps = generatePyQtProperties(widget, name, "        ", ['text', 'command']);
			lines.push(...colorpickerGenericProps);
						break;
		}

		case "hyperlink":
			lines.push(
				`        self.${name} = QLabel(self.central_widget)`,
			);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setText('<a href="${escapePyString(props.url || "https://example.com")}">${escapePyString(props.text || "Click here")}</a>')`);
			lines.push(`        self.${name}.setOpenExternalLinks(True)`);
			lines.push(`        self.${name}.setStyleSheet("color: ${props.fgColor || "#3b82f6"};")`);
// AUTO-GENERATED properties
			const hyperlinkGenericProps = generatePyQtProperties(widget, name, "        ", ['url', 'text', 'fgColor']);
			lines.push(...hyperlinkGenericProps);
						break;

		case "timer":
			lines.push(`        self.${name} = QLabel("${escapePyString(props.text || "00:00:00")}", self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setAlignment(Qt.AlignCenter)`);
			if (props.font) {
				lines.push(
					`        self.${name}.setFont(QFont("${escapePyString(String(props.font))}", ${props.fontSize || 16}${props.fontWeight === "bold" ? ", QFont.Bold" : ""}))`,
				);
			}
			lines.push(`        self.${name}_timer = QTimer(self)`);
			lines.push(`        self.${name}_timer.setInterval(${props.interval || 1000})`);
			lines.push(`        self.${name}_timer.timeout.connect(self.on_${name}_tick)`);
			lines.push(`        # Call self.${name}_timer.start() to begin`);
// AUTO-GENERATED properties
			const timerGenericProps = generatePyQtProperties(widget, name, "        ", ['text', 'font', 'fontSize', 'interval', 'command']);
			lines.push(...timerGenericProps);
						break;

		case "led":
			lines.push(`        self.${name} = QLabel(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setStyleSheet(`);
			lines.push(`            "background-color: ${props.ledColor || "#22c55e"};"`);
			lines.push(`            " border-radius: ${Math.min(widget.size.width, widget.size.height) / 2}px;"`);
			lines.push(`            " border: 1px solid #d1d5db;"`);
			lines.push(`        )`);
// AUTO-GENERATED properties
			const ledGenericProps = generatePyQtProperties(widget, name, "        ", ['ledColor']);
			lines.push(...ledGenericProps);
						break;

		case "chart":
			lines.push(`        # Chart placeholder - use matplotlib for actual charts`);
			lines.push(`        # pip install matplotlib`);
			lines.push(`        # from matplotlib.backends.backend_qt5agg import FigureCanvasQTAgg`);
			lines.push(`        # from matplotlib.figure import Figure`);
			lines.push(`        self.${name} = QLabel("${escapePyString(props.chartTitle || "Chart")} (${escapePyString(props.chartType || "bar")})", self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setAlignment(Qt.AlignCenter)`);
			lines.push(`        self.${name}.setStyleSheet("background-color: ${props.bgColor || "#ffffff"}; border: 1px solid #d1d5db; color: #9ca3af;")`);
// AUTO-GENERATED properties
			const chartGenericProps = generatePyQtProperties(widget, name, "        ", ['bgColor', 'chartTitle', 'chartType']);
			lines.push(...chartGenericProps);
						break;

		case "separator":
			const orientation = props.orientation || "horizontal";
			lines.push(`        self.${name} = QFrame(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			if (orientation === "horizontal") {
				lines.push(`        self.${name}.setFrameShape(QFrame.HLine)`);
			} else {
				lines.push(`        self.${name}.setFrameShape(QFrame.VLine)`);
			}
			lines.push(`        self.${name}.setFrameShadow(QFrame.Sunken)`);
// AUTO-GENERATED properties
			const separatorGenericProps = generatePyQtProperties(widget, name, "        ", ['orientation']);
			lines.push(...separatorGenericProps);
						break;

		case "webview":
			lines.push(`        # WebView - requires: pip install PyQtWebEngine`);
			lines.push(`        if WEBENGINE_AVAILABLE:`);
			lines.push(`            try:`);
			lines.push(`                self.${name} = QWebEngineView(self.central_widget)`);
			lines.push(`                self.${name}.setGeometry(${Math.round(widget.position.x)}, ${Math.round(widget.position.y)}, ${Math.round(widget.size.width)}, ${Math.round(widget.size.height)})`);
			lines.push(`                self.${name}.load(QUrl("${escapePyString(props.url || "https://www.example.com")}"))`);
			lines.push(`            except Exception as e:`);
			lines.push(`                self.${name} = QLabel(f"WebView error: {e}", self.central_widget)`);
			lines.push(`                self.${name}.setGeometry(${Math.round(widget.position.x)}, ${Math.round(widget.position.y)}, ${Math.round(widget.size.width)}, ${Math.round(widget.size.height)})`);
			lines.push(`        else:`);
			lines.push(`            self.${name} = QLabel("WebView unavailable (install PyQtWebEngine)", self.central_widget)`);
			lines.push(`            self.${name}.setGeometry(${Math.round(widget.position.x)}, ${Math.round(widget.position.y)}, ${Math.round(widget.size.width)}, ${Math.round(widget.size.height)})`);
						break;

		case "calendar":
			lines.push(`        self.${name} = QCalendarWidget(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			if (props.bgColor) {
				lines.push(`        self.${name}.setStyleSheet("background-color: ${props.bgColor};")`);
			}
// AUTO-GENERATED properties
			const calendarGenericProps = generatePyQtProperties(widget, name, "        ", ['bgColor']);
			lines.push(...calendarGenericProps);
						break;

		case "activityindicator":
			lines.push(`        # Activity Indicator (indeterminate progress bar)`);
			lines.push(`        self.${name} = QProgressBar(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setRange(0, 0)  # Indeterminate (animated) mode`);
			lines.push(`        self.${name}.setTextVisible(False)`);
			if (widget.props.visible === false) {
				lines.push(`        self.${name}.hide()`);
			}
			break;

		case "table":
			{
				const tableCols = ((props.columns as string) || "Name,Value").split(",").map((s: string) => s.trim()).filter(Boolean);
				lines.push(`        # Table widget`);
				lines.push(`        self.${name} = QTableWidget(self.central_widget)`);
				lines.push(generateWidgetLayout(widget, name));
				lines.push(`        self.${name}.setColumnCount(${tableCols.length})`);
				lines.push(`        self.${name}.setRowCount(10)`);
				lines.push(`        self.${name}.setHorizontalHeaderLabels(${JSON.stringify(tableCols)})`);
				lines.push(`        self.${name}.horizontalHeader().setStretchLastSection(True)`);
			}
			break;

		case "toggle": {
			lines.push(
				`        self.${name} = QPushButton("${escapePyString(props.text || "")}", self.central_widget)`,
			);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setCheckable(True)`);
			if (props.font) {
				lines.push(
					`        self.${name}.setFont(QFont("${escapePyString(String(props.font))}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ", QFont.Bold" : ""}))`,
				);
			}
			if (props.bgColor || props.fgColor) {
				const bgStyle = props.bgColor && props.bgColor !== "transparent" ? `background-color: ${props.bgColor};` : "";
				const fgStyle = props.fgColor ? `color: ${props.fgColor};` : "";
				if (bgStyle || fgStyle) {
					lines.push(`        self.${name}.setStyleSheet("${bgStyle} ${fgStyle}")`);
				}
			}
			const hasTglCommand = props.command && String(props.command).trim();
			const hasTglEvents = widget.events && Object.keys(widget.events).length > 0;
			if (hasTglCommand || hasTglEvents) {
				const tglCommand = (props.command as string) || `on_${name}_click`;
				const hasToggledEvt = widget.events && Object.keys(widget.events).some(
					(e: string) => e.replace(`on_${name}_`, '') === 'toggled'
				);
				if (!hasToggledEvt) {
					lines.push(`        self.${name}.toggled.connect(self.${tglCommand})`);
				}
			}
			// AUTO-GENERATED properties
			const toggleGenericProps = generatePyQtProperties(widget, name, "        ", ['text', 'font', 'fontSize', 'fontWeight', 'bgColor', 'fgColor', 'command']);
			lines.push(...toggleGenericProps);
			break;
		}

		case "switch": {
			lines.push(
				`        self.${name} = QCheckBox("${escapePyString(props.text || "")}", self.central_widget)`,
			);
			lines.push(generateWidgetLayout(widget, name));
			if (props.font) {
				lines.push(
					`        self.${name}.setFont(QFont("${escapePyString(String(props.font))}", ${props.fontSize || 12}${props.fontWeight === "bold" ? ", QFont.Bold" : ""}))`,
				);
			}
			const hasSwCommand = props.command && String(props.command).trim();
			const hasSwEvents = widget.events && Object.keys(widget.events).length > 0;
			if (hasSwCommand || hasSwEvents) {
				const swCommand = (props.command as string) || `on_${name}_click`;
				const hasSwStateChanged = widget.events && Object.keys(widget.events).some(
					(e: string) => e.replace(`on_${name}_`, '') === 'stateChanged'
				);
				if (!hasSwStateChanged) {
					lines.push(`        self.${name}.stateChanged.connect(self.${swCommand})`);
				}
			}
			// AUTO-GENERATED properties
			const switchGenericProps = generatePyQtProperties(widget, name, "        ", ['text', 'font', 'fontSize', 'fontWeight', 'command']);
			lines.push(...switchGenericProps);
			break;
		}

		case "doublespinbox": {
			const dsbFrom = num(props.from, 0);
			const dsbTo = num(props.to, 99.99);
			const dsbVal = num(props.value, 0);
			const dsbDec = num(props.decimals, 2);
			const dsbStep = num(props.singleStep, 0.1);
			lines.push(`        self.${name} = QDoubleSpinBox(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setMinimum(${dsbFrom})`);
			lines.push(`        self.${name}.setMaximum(${dsbTo})`);
			lines.push(`        self.${name}.setDecimals(${dsbDec})`);
			lines.push(`        self.${name}.setSingleStep(${dsbStep})`);
			lines.push(`        self.${name}.setValue(${dsbVal})`);
			break;
		}

		case "passwordinput": {
			const passPlaceholder = String(props.placeholder || "Enter password...");
			lines.push(`        self.${name} = QLineEdit(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setEchoMode(QLineEdit.Password)`);
			lines.push(`        self.${name}.setPlaceholderText("${escapePyString(passPlaceholder)}")`);
			break;
		}

		case "dial": {
			const dialFrom = num(props.from, 0);
			const dialTo = num(props.to, 100);
			const dialVal = num(props.value, 0);
			const dialNotches = props.notchesVisible !== false;
			const dialWrapping = props.wrapping === true;
			lines.push(`        self.${name} = QDial(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setMinimum(${dialFrom})`);
			lines.push(`        self.${name}.setMaximum(${dialTo})`);
			lines.push(`        self.${name}.setValue(${dialVal})`);
			lines.push(`        self.${name}.setNotchesVisible(${dialNotches ? "True" : "False"})`);
			lines.push(`        self.${name}.setWrapping(${dialWrapping ? "True" : "False"})`);
			break;
		}

		case "lcdnumber": {
			const lcdVal = num(props.value, 0);
			const lcdDigits = props.digits ?? 5;
			const lcdStyleMap: Record<string, string> = { Flat: "QLCDNumber.Flat", Outline: "QLCDNumber.Outline", Filled: "QLCDNumber.Filled" };
			const lcdStyle = lcdStyleMap[String(props.segmentStyle || "Flat")] || "QLCDNumber.Flat";
			lines.push(`        self.${name} = QLCDNumber(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setDigitCount(${lcdDigits})`);
			lines.push(`        self.${name}.setSegmentStyle(${lcdStyle})`);
			lines.push(`        self.${name}.display(${lcdVal})`);
			break;
		}

		case "stackedwidget": {
			const swIdx = props.currentIndex ?? 0;
			lines.push(`        self.${name} = QStackedWidget(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        ${name}_page1 = QWidget()`);
			lines.push(`        ${name}_page2 = QWidget()`);
			lines.push(`        self.${name}.addWidget(${name}_page1)`);
			lines.push(`        self.${name}.addWidget(${name}_page2)`);
			lines.push(`        self.${name}.setCurrentIndex(${swIdx})`);
			break;
		}

		case "checklistbox": {
			const clbItems = String(props.items || "Item 1,Item 2,Item 3").split(",").map((s: string) => s.trim());
			lines.push(`        self.${name} = QListWidget(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			for (const item of clbItems) {
				lines.push(`        ${name}_item_${clbItems.indexOf(item)} = QListWidgetItem("${escapePyString(item)}")`);
				lines.push(`        ${name}_item_${clbItems.indexOf(item)}.setCheckState(Qt.Unchecked)`);
				lines.push(`        self.${name}.addItem(${name}_item_${clbItems.indexOf(item)})`);
			}
			break;
		}

		case "collapsiblepane": {
			const cpTitle = String(props.text || "Collapsible Group");
			const cpCollapsed = props.collapsed === true;
			lines.push(`        self.${name} = QGroupBox("${escapePyString(cpTitle)}", self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setCheckable(True)`);
			lines.push(`        self.${name}.setChecked(${cpCollapsed ? "False" : "True"})`);
			break;
		}

		case "fontpicker": {
			const fpLabel = String(props.text || "Select Font...");
			lines.push(`        self.${name} = QPushButton("${escapePyString(fpLabel)}", self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.clicked.connect(self.${name}_handler)`);
			lines.push(`        # Handler: font, ok = QFontDialog.getFont(self)`);
			lines.push(`        # if ok: self.${name}.setFont(font)`);
			break;
		}

		case "searchctrl": {
			const scPlaceholder = String(props.text || "Search...");
			lines.push(`        self.${name} = QLineEdit(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.setPlaceholderText("${escapePyString(scPlaceholder)}")`);
			lines.push(`        self.${name}.setClearButtonEnabled(True)`);
			break;
		}

		case "plaintextedit": {
			const pteText = String(props.text || "");
			const pteReadOnly = props.readOnly === true;
			lines.push(`        self.${name} = QPlainTextEdit(self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			if (pteText) lines.push(`        self.${name}.setPlainText("${escapePyString(pteText)}")`);
			lines.push(`        self.${name}.setReadOnly(${pteReadOnly ? "True" : "False"})`);
			break;
		}

		case "inputdialog": {
			const idLabel = String(props.text || "Ask Input...");
			const idTitle = String(props.title || "Input");
			const idPrompt = String(props.prompt || "Enter a value:");
			const idDefault = String(props.defaultValue || "");
			lines.push(`        self.${name} = QPushButton("${escapePyString(idLabel)}", self.central_widget)`);
			lines.push(generateWidgetLayout(widget, name));
			lines.push(`        self.${name}.clicked.connect(self.${name}_handler)`);
			lines.push(`        # Handler: text, ok = QInputDialog.getText(self, "${escapePyString(idTitle)}", "${escapePyString(idPrompt)}", QLineEdit.Normal, "${escapePyString(idDefault)}")`);
			lines.push(`        # if ok: print(f"User entered: {text}")`);
			break;
		}

		case "dockwidget": {
			const dwTitle = String(props.text || "Dock");
			const dwAreaMap: Record<string, string> = { Left: "Qt.LeftDockWidgetArea", Right: "Qt.RightDockWidgetArea", Top: "Qt.TopDockWidgetArea", Bottom: "Qt.BottomDockWidgetArea" };
			const dwArea = dwAreaMap[String(props.area || "Left")] || "Qt.LeftDockWidgetArea";
			const dwFloating = props.floating === true;
			lines.push(`        self.${name} = QDockWidget("${escapePyString(dwTitle)}", self)`);
			lines.push(`        self.${name}.setFloating(${dwFloating ? "True" : "False"})`);
			lines.push(`        self.addDockWidget(${dwArea}, self.${name})`);
			break;
		}

		case "systemtrayicon": {
			const stiTooltip = String(props.tooltip || "Application");
			const stiVisible = props.visible !== false;
			lines.push(`        self.${name} = QSystemTrayIcon(self)`);
			lines.push(`        self.${name}.setToolTip("${escapePyString(stiTooltip)}")`);
			lines.push(`        self.${name}.setVisible(${stiVisible ? "True" : "False"})`);
			break;
		}

		default:
			lines.push(`        # WARNING: Widget type '${widget.type}' is not supported by PyQt5`);
	}

	return lines;
}
