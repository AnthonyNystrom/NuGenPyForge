import { execFileSync } from "child_process";
import os from "os";

let cached: string | null = null;

/**
 * The PATH the user has in their own terminal.
 *
 * A packaged desktop app doesn't inherit the interactive shell's environment,
 * so conda, pyenv, Homebrew and ruff would all look missing. Asking a login
 * shell restores it. Resolved once per server process.
 */
export function getFullShellPath(): string {
	if (cached) return cached;

	const currentPath = process.env.PATH || "";
	if (process.platform === "win32") return (cached = currentPath);

	try {
		const output = execFileSync(
			process.env.SHELL || "/bin/bash",
			["-ilc", 'echo "__PATH__=$PATH"'],
			{
				encoding: "utf-8",
				timeout: 5000,
				stdio: ["ignore", "pipe", "ignore"],
				env: { ...process.env, ANTHROPIC_API_KEY: undefined, OPENAI_API_KEY: undefined, ELECTRON_SECRET: undefined },
			},
		);
		const match = output.match(/__PATH__=(.+)/);
		if (match) {
			// A login shell starts afresh, so it doesn't know folders that were added
			// for this server only, like an activated virtual environment.
			const shellFolders = match[1].trim().split(":");
			const ownFolders = currentPath.split(":").filter((folder) => folder && !shellFolders.includes(folder));
			return (cached = [...ownFolders, ...shellFolders].join(":"));
		}
	} catch {
		// Fall through to the well-known locations
	}

	const home = os.homedir();
	const extras = [
		`${home}/miniconda3/bin`,
		`${home}/anaconda3/bin`,
		`${home}/miniforge3/bin`,
		`${home}/mambaforge/bin`,
		`${home}/.conda/bin`,
		`${home}/.pyenv/shims`,
		`${home}/.pyenv/bin`,
		`${home}/.local/bin`,
		"/usr/local/bin",
		...(process.platform === "darwin" ? ["/opt/homebrew/bin"] : ["/snap/bin", "/usr/bin"]),
	];
	return (cached = [...extras, ...currentPath.split(":")].join(":"));
}
