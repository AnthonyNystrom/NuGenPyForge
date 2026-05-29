import { NextRequest, NextResponse } from "next/server";
import { execSync, execFileSync } from "child_process";
import { existsSync, readdirSync } from "fs";
import path from "path";
import os from "os";

interface PythonEnvironment {
	name: string;
	path: string;
	source: "conda" | "venv" | "system" | "manual";
	version?: string;
}

function getPythonVersion(pythonPath: string): string {
	try {
		return execFileSync(pythonPath, ["--version"], {
			encoding: "utf-8",
			timeout: 5000,
		}).trim();
	} catch {
		return "";
	}
}

function isWindows(): boolean {
	return process.platform === "win32";
}

function getPythonBinPath(envPath: string): string {
	if (isWindows()) {
		return `${envPath}\\python.exe`;
	}
	return `${envPath}/bin/python`;
}

/**
 * Build an exec options object with the user's full login shell PATH.
 *
 * Packaged Electron apps (and their child Next.js servers) don't inherit the
 * user's interactive shell environment — conda, pyenv, Homebrew, etc. are not
 * on the PATH.  Running the command through a login shell (`-l`) or interactive
 * shell (`-i`) sources ~/.zshrc / ~/.bashrc and restores the full PATH.
 */
function shellExecOpts(timeout = 10_000): { encoding: BufferEncoding; timeout: number; shell: string | undefined; env: NodeJS.ProcessEnv } {
	const fullPath = getFullShellPath();
	return {
		encoding: "utf-8" as BufferEncoding,
		timeout,
		shell: undefined,
		env: { ...process.env, PATH: fullPath },
	};
}

/** Cache the resolved PATH so we only shell out once per process. */
let _cachedPath: string | null = null;

function getFullShellPath(): string {
	if (_cachedPath) return _cachedPath;

	const currentPath = process.env.PATH || "";

	if (isWindows()) {
		_cachedPath = currentPath;
		return _cachedPath;
	}

	// Ask the user's default login shell for its PATH.
	// Prefer bash over zsh as fallback — bash is available on virtually all Unix
	// systems, while zsh may not be installed on Linux.
	const userShell = process.env.SHELL || "/bin/bash";
	try {
		const shellPath = execSync(
			`${userShell} -ilc 'echo "__PATH__=$PATH"'`,
			{ encoding: "utf-8", timeout: 5000 },
		);
		const match = shellPath.match(/__PATH__=(.+)/);
		if (match) {
			_cachedPath = match[1].trim();
			return _cachedPath;
		}
	} catch {
		// Fall through to manual augmentation
	}

	// Fallback: manually append common tool locations that GUI apps miss.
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
	];

	// macOS-specific paths
	if (process.platform === "darwin") {
		extras.push("/opt/homebrew/bin");
	}

	// Linux-specific paths
	if (process.platform === "linux") {
		extras.push("/snap/bin");
		extras.push("/usr/bin");
	}

	_cachedPath = [...extras, ...currentPath.split(":")].join(":");
	return _cachedPath;
}

/**
 * Scan common conda installation directories directly on disk.
 * This works even when `conda` isn't on the PATH.
 */
function findCondaEnvsDirect(): string[] {
	const home = os.homedir();
	const condaRoots = [
		path.join(home, "miniconda3"),
		path.join(home, "anaconda3"),
		path.join(home, "miniforge3"),
		path.join(home, "mambaforge"),
		"/opt/miniconda3",
		"/opt/anaconda3",
		"/opt/conda",
		"/usr/local/miniconda3",
		"/usr/share/miniconda3",
		...(process.platform === "darwin" ? ["/opt/homebrew/Caskroom/miniconda"] : []),
	];

	const envPaths: string[] = [];

	for (const root of condaRoots) {
		// The root itself is the base environment
		const basePython = getPythonBinPath(root);
		if (existsSync(basePython)) {
			envPaths.push(root);
		}

		// Named environments live in <root>/envs/<name>/
		const envsDir = path.join(root, "envs");
		if (existsSync(envsDir)) {
			try {
				for (const entry of readdirSync(envsDir, { withFileTypes: true })) {
					if (!entry.isDirectory()) continue;
					const envPython = getPythonBinPath(path.join(envsDir, entry.name));
					if (existsSync(envPython)) {
						envPaths.push(path.join(envsDir, entry.name));
					}
				}
			} catch {
				// permission error — skip
			}
		}
	}

	return envPaths;
}

export async function GET(request: NextRequest) {
	const validatePath = request.nextUrl.searchParams.get("validate");

	// Handle validation of a custom path
	if (validatePath) {
		if (!existsSync(validatePath)) {
			return NextResponse.json({
				valid: false,
				error: "File does not exist",
			});
		}
		const version = getPythonVersion(validatePath);
		if (version) {
			return NextResponse.json({ valid: true, version });
		}
		return NextResponse.json({
			valid: false,
			error: "Not a valid Python executable",
		});
	}

	const environments: PythonEnvironment[] = [];
	const seenPaths = new Set<string>();
	const opts = shellExecOpts(15_000);

	// Helper to add a conda environment entry
	const addCondaEnv = (envPath: string) => {
		const pythonBin = getPythonBinPath(envPath);
		if (!existsSync(pythonBin) || seenPaths.has(pythonBin)) return;

		const pathParts = envPath.split(isWindows() ? "\\" : "/");
		const envName = pathParts[pathParts.length - 1] || "base";
		const isBase =
			envPath.endsWith("/miniconda3") ||
			envPath.endsWith("/anaconda3") ||
			envPath.endsWith("/miniforge3") ||
			envPath.endsWith("/mambaforge") ||
			envPath.endsWith("\\miniconda3") ||
			envPath.endsWith("\\anaconda3");

		const version = getPythonVersion(pythonBin);
		seenPaths.add(pythonBin);

		environments.push({
			name: isBase ? "base (conda)" : `${envName} (conda)`,
			path: pythonBin,
			source: "conda",
			version,
		});
	};

	// 1. Detect conda environments via `conda env list`
	try {
		const condaOutput = execSync("conda env list --json", {
			...opts,
			timeout: 15000,
		});
		const condaData = JSON.parse(condaOutput);
		if (Array.isArray(condaData.envs)) {
			for (const envPath of condaData.envs) {
				addCondaEnv(envPath);
			}
		}
	} catch {
		// conda CLI not available — fall back to scanning disk
	}

	// 2. If conda CLI failed or found nothing, scan common install directories
	if (!environments.some((e) => e.source === "conda")) {
		for (const envPath of findCondaEnvsDirect()) {
			addCondaEnv(envPath);
		}
	}

	// 3. Detect pyenv environments
	if (!isWindows()) {
		const pyenvRoot = process.env.PYENV_ROOT || path.join(os.homedir(), ".pyenv");
		const pyenvVersionsDir = path.join(pyenvRoot, "versions");
		if (existsSync(pyenvVersionsDir)) {
			try {
				for (const entry of readdirSync(pyenvVersionsDir, { withFileTypes: true })) {
					if (!entry.isDirectory()) continue;
					const pythonBin = path.join(pyenvVersionsDir, entry.name, "bin", "python");
					if (!existsSync(pythonBin) || seenPaths.has(pythonBin)) continue;

					const version = getPythonVersion(pythonBin);
					if (!version) continue;

					seenPaths.add(pythonBin);
					environments.push({
						name: `${entry.name} (pyenv)`,
						path: pythonBin,
						source: "system",
						version,
					});
				}
			} catch {
				// permission error
			}
		}
	}

	// 4. Detect system Python (using full shell PATH)
	const pythonCommands = isWindows()
		? ["python", "python3"]
		: ["python3", "python"];
	const whichCmd = isWindows() ? "where" : "which";

	for (const cmd of pythonCommands) {
		try {
			const pythonPath = execSync(`${whichCmd} ${cmd}`, {
				...opts,
				timeout: 5000,
			}).trim();

			// On Windows, 'where' can return multiple lines
			const firstPath = pythonPath.split("\n")[0].trim();
			if (seenPaths.has(firstPath)) continue;

			const version = getPythonVersion(firstPath);
			if (!version) continue;

			seenPaths.add(firstPath);
			environments.push({
				name: `System ${cmd}`,
				path: firstPath,
				source: "system",
				version,
			});
		} catch {
			// command not found
		}
	}

	// 5. Check well-known Homebrew Python paths (macOS)
	if (process.platform === "darwin") {
		const brewPaths = [
			"/opt/homebrew/bin/python3",
			"/usr/local/bin/python3",
		];
		for (const bp of brewPaths) {
			if (!existsSync(bp) || seenPaths.has(bp)) continue;
			const version = getPythonVersion(bp);
			if (!version) continue;
			seenPaths.add(bp);
			environments.push({
				name: "Homebrew python3",
				path: bp,
				source: "system",
				version,
			});
		}
	}

	return NextResponse.json({ environments });
}
