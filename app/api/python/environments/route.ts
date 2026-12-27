import { NextRequest, NextResponse } from "next/server";
import { execSync, execFileSync } from "child_process";
import { existsSync, readdirSync } from "fs";
import path from "path";
import os from "os";
import { getSafeEnv } from "@/lib/safeEnv";
import { getFullShellPath } from "@/lib/shellPath";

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
			env: getSafeEnv(),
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

/** Lookups run with the user's own PATH, but without the server's secrets. */
function shellExecOpts(timeout = 10_000) {
	return {
		encoding: "utf-8" as const,
		timeout,
		env: getSafeEnv({ PATH: getFullShellPath() }),
	};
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

	// The virtual environment this server was started in
	const activeVenv = process.env.VIRTUAL_ENV;
	if (activeVenv) {
		const pythonBin = path.join(activeVenv, isWindows() ? "Scripts\\python.exe" : "bin/python");
		const version = existsSync(pythonBin) && getPythonVersion(pythonBin);
		if (version) {
			seenPaths.add(pythonBin);
			environments.push({ name: `${path.basename(activeVenv)} (venv)`, path: pythonBin, source: "venv", version });
		}
	}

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
