/**
 * Dependency Detection System
 * Detects missing Python packages and suggests installation commands
 */

export interface MissingDependency {
	moduleName: string;
	packageName: string;
	framework?: string;
	pipCommand: string;
	condaCommand: string;
	/** Set when pip can't provide the module: what to do instead. */
	systemHint?: string;
}

/** Import names whose package has a different name on PyPI. */
export const PACKAGE_NAMES: Record<string, string> = {
	PIL: "Pillow",
	cv2: "opencv-python",
	sklearn: "scikit-learn",
	skimage: "scikit-image",
	wx: "wxPython",
	yaml: "PyYAML",
	bs4: "beautifulsoup4",
	dotenv: "python-dotenv",
	dateutil: "python-dateutil",
	serial: "pyserial",
	usb: "pyusb",
	OpenSSL: "pyOpenSSL",
	Crypto: "pycryptodome",
	docx: "python-docx",
	pptx: "python-pptx",
	fitz: "PyMuPDF",
	jwt: "PyJWT",
	MySQLdb: "mysqlclient",
	psycopg2: "psycopg2-binary",
	win32api: "pywin32",
	win32con: "pywin32",
	win32gui: "pywin32",
};

/** Packages conda-forge publishes under another name than PyPI does. */
const CONDA_NAMES: Record<string, string> = {
	"opencv-python": "opencv",
	"psycopg2-binary": "psycopg2",
	PyQt5: "pyqt=5",
	PyQtWebEngine: "pyqtwebengine",
};

const FRAMEWORKS: Record<string, string> = {
	PyQt5: "pyqt",
	customtkinter: "customtkinter",
	wx: "wxpython",
	kivy: "kivy",
	toga: "toga",
	tkinter: "tkinter",
	_tkinter: "tkinter",
};

const TKINTER_HINT =
	"Tkinter comes with Python itself and can't be installed with pip. " +
	"Debian/Ubuntu: sudo apt install python3-tk. macOS with Homebrew: brew install python-tk. " +
	"Windows: run the Python installer again and tick \"tcl/tk and IDLE\". " +
	"Or select another Python environment in the toolbar.";

/**
 * Parse Python error output to detect missing modules.
 *
 * `ImportError: cannot import name X from Y` is deliberately not matched: Y
 * exists there, so it's a wrong name or a circular import, not a missing package.
 */
export function detectMissingDependencies(errorOutput: string): MissingDependency[] {
	const pattern = /(?:ModuleNotFoundError|ImportError):\s*No module named\s+['"]?([\w.]+)['"]?/g;
	const found = new Map<string, MissingDependency>();
	for (const [, fullName] of errorOutput.matchAll(pattern)) {
		const dependency = createDependencyInfo(fullName);
		found.set(dependency.packageName, dependency);
	}
	return [...found.values()];
}

function createDependencyInfo(fullName: string): MissingDependency {
	const moduleName = fullName.split(".")[0];
	const packageName =
		fullName === "PyQt5.QtWebEngineWidgets"
			? "PyQtWebEngine"
			: (PACKAGE_NAMES[moduleName] ?? moduleName);
	const isTkinter = moduleName === "tkinter" || moduleName === "_tkinter";

	return {
		moduleName,
		packageName,
		framework: FRAMEWORKS[moduleName],
		pipCommand: `pip install ${packageName}`,
		condaCommand: `conda install -c conda-forge ${CONDA_NAMES[packageName] ?? packageName.toLowerCase()}`,
		systemHint: isTkinter ? TKINTER_HINT : undefined,
	};
}

/** Check if error output contains missing-module errors. */
export function hasDependencyError(errorOutput: string): boolean {
	return errorOutput.includes("No module named");
}
