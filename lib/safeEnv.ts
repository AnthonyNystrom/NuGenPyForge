/**
 * Provides a sanitized subset of environment variables for child processes.
 * Prevents leaking secrets (ELECTRON_SECRET, API keys, etc.) to spawned Python/shell processes.
 */

const ALLOWED_ENV_KEYS = [
	"PATH",
	"HOME",
	"USER",
	"USERNAME",
	"LANG",
	"LC_ALL",
	"LC_CTYPE",
	"PYTHONPATH",
	"VIRTUAL_ENV",
	"CONDA_DEFAULT_ENV",
	"CONDA_PREFIX",
	"SHELL",
	"TERM",
	"TMPDIR",
	"TMP",
	"TEMP",
	// Windows-specific
	"SystemRoot",
	"APPDATA",
	"LOCALAPPDATA",
	"PROGRAMFILES",
	"PROGRAMDATA",
	"COMSPEC",
];

export function getSafeEnv(extra?: Record<string, string>): NodeJS.ProcessEnv {
	const safe: NodeJS.ProcessEnv = {
		NODE_ENV: process.env.NODE_ENV,
	};
	for (const key of ALLOWED_ENV_KEYS) {
		if (process.env[key]) {
			safe[key] = process.env[key];
		}
	}
	if (extra) {
		Object.assign(safe, extra);
	}
	return safe;
}
