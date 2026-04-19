/**
 * Helpers used by the Build Wizard modal:
 *   - detectAssetFolders: scan gathered project files for typical asset dirs
 *   - detectHiddenImports: static-parse .py files to suggest PyInstaller
 *     --hidden-import candidates
 *   - bumpVersion: increment a semver-ish string (patch / minor / major)
 *   - formatBytes: human-readable size
 *   - STDLIB_EXCLUDE: modules we never want to list as hidden-import hints
 *
 * Kept deliberately free of React / DOM references so the modal tree-shakes
 * cleanly and unit tests can exercise these pure functions if we add them.
 */

export interface ProjectFile {
	path: string;
	content: string;
	isBinary?: boolean;
}

const ASSET_FOLDER_ROOTS = ["assets", "images", "img", "fonts", "resources", "data"];

const ASSET_EXTENSIONS = new Set([
	// Raster
	"png", "jpg", "jpeg", "gif", "webp", "bmp", "ico", "icns", "tif", "tiff",
	// Vector
	"svg",
	// Fonts
	"ttf", "otf", "woff", "woff2",
	// Data
	"json", "yaml", "yml", "toml", "csv", "txt", "xml", "ini",
	// Audio / video (rare but possible)
	"mp3", "wav", "ogg", "mp4", "webm", "mov",
	// Other
	"pdf", "db", "sqlite", "qss", "ui", "kv",
]);

export interface DetectedAsset {
	src: string; // path relative to the project root (matches what the API receives)
	dest: string; // destination folder inside the built app
}

/**
 * Produce a deduplicated list of `--add-data` pairs for any file under the
 * well-known asset folders. Files outside those folders are only included
 * when they have an extension in ASSET_EXTENSIONS (e.g. a top-level logo.png).
 */
export function detectAssetFolders(files: ProjectFile[]): DetectedAsset[] {
	const out: DetectedAsset[] = [];
	const seen = new Set<string>();
	for (const f of files) {
		const path = f.path.replace(/^\.?\//, "");
		const topLevel = path.split(/[\\/]/)[0].toLowerCase();
		const ext = (path.split(".").pop() || "").toLowerCase();
		const isAssetByFolder = ASSET_FOLDER_ROOTS.includes(topLevel);
		const isAssetByExt = !f.path.endsWith(".py") && ASSET_EXTENSIONS.has(ext);
		if (!isAssetByFolder && !isAssetByExt) continue;
		if (seen.has(path)) continue;
		seen.add(path);
		// Destination mirrors the source folder so relative paths still work at
		// runtime (e.g. `open("assets/logo.png")` keeps working post-bundle).
		const srcDir = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : ".";
		out.push({ src: path, dest: srcDir });
	}
	return out;
}

/**
 * Python standard library + builtin names we never want to suggest as
 * hidden-import candidates. Not exhaustive — PyInstaller handles these fine —
 * but enough to cut the suggestion list down to useful third-party imports.
 */
const STDLIB_EXCLUDE = new Set([
	"os", "sys", "re", "io", "json", "math", "time", "random", "datetime",
	"collections", "itertools", "functools", "pathlib", "subprocess", "shutil",
	"typing", "types", "inspect", "ast", "importlib", "logging", "threading",
	"multiprocessing", "asyncio", "queue", "socket", "http", "urllib", "email",
	"base64", "hashlib", "hmac", "struct", "string", "enum", "dataclasses",
	"argparse", "configparser", "copy", "pickle", "operator", "abc", "weakref",
	"contextlib", "warnings", "traceback", "tempfile", "uuid", "decimal",
	"fractions", "gc", "platform", "signal", "ssl", "sqlite3", "array", "bisect",
	"heapq", "statistics", "csv", "textwrap", "unicodedata", "webbrowser",
	"xml", "zipfile", "tarfile", "gzip", "bz2", "lzma", "zlib",
	// Well-handled by PyInstaller hooks — listing them usually adds noise.
	"tkinter", "wx", "kivy", "PyQt5", "customtkinter", "toga",
	"__future__", "builtins", "__main__",
]);

/**
 * Static-analyse all .py files in the project and return a deduplicated list
 * of top-level third-party modules. Conservatively ignores stdlib and the
 * six supported GUI frameworks (PyInstaller hooks cover those).
 */
export function detectHiddenImports(files: ProjectFile[]): string[] {
	const modules = new Set<string>();
	const reImport = /^\s*import\s+([a-zA-Z_][\w.]*)/gm;
	const reFrom = /^\s*from\s+([a-zA-Z_][\w.]*)\s+import\s+/gm;
	// Treat module names in the project itself as "our" files — don't suggest them.
	const ownModules = new Set(
		files
			.filter((f) => f.path.endsWith(".py"))
			.map((f) => f.path.replace(/\.py$/, "").replace(/[\\/]/g, "."))
			.flatMap((mod) => [mod, mod.split(".")[0]]),
	);
	for (const f of files) {
		if (!f.path.endsWith(".py")) continue;
		const body = typeof f.content === "string" ? f.content : "";
		for (const re of [reImport, reFrom]) {
			re.lastIndex = 0;
			let m: RegExpExecArray | null;
			while ((m = re.exec(body))) {
				const full = m[1];
				const root = full.split(".")[0];
				if (!root || root.startsWith("_")) continue;
				if (STDLIB_EXCLUDE.has(root)) continue;
				if (ownModules.has(root)) continue;
				modules.add(root);
			}
		}
	}
	return [...modules].sort();
}

/** Clamp to 9999 per segment, always emit an x.y.z tuple. */
function parseSemverish(v: string): [number, number, number] {
	const parts = v
		.trim()
		.replace(/^v/i, "")
		.split(/[.\s-]/)
		.map((p) => parseInt(p, 10))
		.map((n) => (Number.isFinite(n) ? Math.min(9999, Math.max(0, n)) : 0));
	while (parts.length < 3) parts.push(0);
	return [parts[0], parts[1], parts[2]];
}

export function bumpVersion(
	current: string | undefined,
	level: "major" | "minor" | "patch",
): string {
	const [maj, min, pat] = parseSemverish(current || "1.0.0");
	if (level === "major") return `${maj + 1}.0.0`;
	if (level === "minor") return `${maj}.${min + 1}.0`;
	return `${maj}.${min}.${pat + 1}`;
}

export function formatBytes(bytes: number | null | undefined): string {
	if (bytes == null || !Number.isFinite(bytes) || bytes < 0) return "";
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
	return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

export interface BuildProfilePreset {
	oneFile: boolean;
	windowed: boolean;
	optimizationLevel: 0 | 1 | 2;
	autoZipOutput: boolean;
	installRequirements: boolean;
	bundleProjectAssets: boolean;
}

export const BUILD_PROFILE_PRESETS: Record<"dev" | "release", BuildProfilePreset> = {
	dev: {
		oneFile: false,
		windowed: false,
		optimizationLevel: 0,
		autoZipOutput: false,
		installRequirements: false,
		bundleProjectAssets: true,
	},
	release: {
		oneFile: true,
		windowed: true,
		optimizationLevel: 2,
		autoZipOutput: true,
		installRequirements: true,
		bundleProjectAssets: true,
	},
};
