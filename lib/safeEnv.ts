import { getFullShellPath } from "./shellPath";

/**
 * Provides a sanitized subset of environment variables for child processes.
 *
 * User code only ever sees the variables listed here, so ELECTRON_SECRET, LLM
 * API keys and anything else in the server's environment stay private.
 */
const ALLOWED_ENV_KEYS = [
	"PATH",
	"HOME",
	"USER",
	"LOGNAME",
	"USERNAME",
	"LANG",
	"LC_ALL",
	"LC_CTYPE",
	"TZ",
	"SHELL",
	"TERM",
	"TMPDIR",
	"TMP",
	"TEMP",
	// Python
	"PYTHONPATH",
	"VIRTUAL_ENV",
	"CONDA_DEFAULT_ENV",
	"CONDA_PREFIX",
	"CONDA_EXE",
	"PYENV_ROOT",
	// Linux desktop: without these no GUI window can open
	"DISPLAY",
	"XAUTHORITY",
	"WAYLAND_DISPLAY",
	"XDG_RUNTIME_DIR",
	"XDG_SESSION_TYPE",
	"XDG_CURRENT_DESKTOP",
	"XDG_DATA_DIRS",
	"XDG_CONFIG_HOME",
	"XDG_CACHE_HOME",
	"DBUS_SESSION_BUS_ADDRESS",
	"QT_QPA_PLATFORM",
	"QTWEBENGINE_DISABLE_SANDBOX",
	"GDK_BACKEND",
	"LIBGL_ALWAYS_SOFTWARE",
	// Network access for pip behind a proxy
	"HTTP_PROXY",
	"HTTPS_PROXY",
	"NO_PROXY",
	"http_proxy",
	"https_proxy",
	"no_proxy",
	"SSL_CERT_FILE",
	"REQUESTS_CA_BUNDLE",
	// Windows
	"SystemRoot",
	"SystemDrive",
	"windir",
	"USERPROFILE",
	"USERDOMAIN",
	"HOMEDRIVE",
	"HOMEPATH",
	"PATHEXT",
	"APPDATA",
	"LOCALAPPDATA",
	"PROGRAMFILES",
	"PROGRAMFILES(X86)",
	"PROGRAMDATA",
	"COMSPEC",
	"NUMBER_OF_PROCESSORS",
	"PROCESSOR_ARCHITECTURE",
];

export function getSafeEnv(extra?: Record<string, string>): NodeJS.ProcessEnv {
	const safe: Record<string, string> = {};
	for (const key of ALLOWED_ENV_KEYS) {
		const value = process.env[key];
		if (value) safe[key] = value;
	}
	// The packaged desktop app starts with a minimal PATH.
	if (process.env.ELECTRON_SECRET) safe.PATH = getFullShellPath();
	return { ...safe, ...extra } as NodeJS.ProcessEnv;
}
