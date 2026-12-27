import { NextRequest, NextResponse } from "next/server";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "fs";
import { basename, dirname, join } from "path";
import { homedir, tmpdir } from "os";
import { getSafeEnv } from "@/lib/safeEnv";
import { checkRateLimit } from "@/lib/rateLimit";
import { streamProcess } from "@/lib/processStream";

/** Shells whose `trap … EXIT` reports the final directory. */
const POSIX_SHELLS = new Set(["bash", "zsh", "sh", "dash", "ksh"]);

/**
 * Runs one command in the user's shell.
 *
 * Every command gets a fresh shell, so the shell writes the directory it ends
 * in to a file, and the exit event returns it as `cwd` for the next command.
 * That makes `cd` work the way the shell itself defines it, in any combination.
 */
export async function POST(request: NextRequest) {
	let body: { command?: string; workingDirectory?: string };
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
	}

	if (!checkRateLimit("terminal-execute", 60, 60_000)) {
		return NextResponse.json(
			{ error: "Rate limit exceeded. Try again shortly." },
			{ status: 429 },
		);
	}

	const { command, workingDirectory } = body;
	if (!command || typeof command !== "string") {
		return NextResponse.json({ error: "Missing or invalid 'command' field" }, { status: 400 });
	}

	let cwd = workingDirectory || homedir();
	if (!existsSync(cwd)) {
		// Only `cd` may run elsewhere, to leave a folder that has been deleted
		if (!/^\s*(cd|chdir)\b[^;&|\n]*$/.test(command)) {
			return NextResponse.json(
				{ error: `The folder no longer exists: ${cwd}. Use cd to go to another one.` },
				{ status: 400 },
			);
		}
		while (!existsSync(cwd) && dirname(cwd) !== cwd) cwd = dirname(cwd);
	}

	const stateDir = mkdtempSync(join(tmpdir(), "nugenpyforge-shell-"));
	const cwdFile = join(stateDir, "cwd");
	const isWindows = process.platform === "win32";

	let shell: string;
	let args: string[];
	if (isWindows) {
		shell = process.env.COMSPEC || "cmd.exe";
		// Only commands that can change directory need the extra step, which
		// would otherwise hide the command's own exit code.
		const changesDirectory = /\b(cd|chdir|pushd|popd)\b|^\s*[a-z]:\s*$/i.test(command);
		// "cmd /u" writes UTF-16, whatever code page the computer uses.
		args = ["/d", "/s", "/c", `"${command}${changesDirectory ? ` & cmd /d /u /c cd > "${cwdFile}"` : ""}"`];
	} else {
		const userShell = process.env.SHELL || "";
		shell = POSIX_SHELLS.has(basename(userShell)) ? userShell : "/bin/sh";
		args = ["-c", `trap 'pwd > "$NGPF_CWD_FILE"' EXIT\n${command}`];
	}

	return streamProcess({
		command: shell,
		args,
		cwd,
		env: getSafeEnv({ PYTHONUNBUFFERED: "1", NGPF_CWD_FILE: cwdFile }),
		windowsVerbatimArguments: isWindows,
		exitDetails: () => {
			try {
				return { cwd: readFileSync(cwdFile, isWindows ? "utf16le" : "utf-8").trim() || undefined };
			} catch {
				return {}; // e.g. the command was stopped
			}
		},
		cleanup: () => rmSync(stateDir, { recursive: true, force: true }),
	});
}
