import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { tmpdir } from "os";
import { join } from "path";
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmdirSync, rmSync, statSync, writeFileSync } from "fs";
import type { ProjectFile } from "@/lib/buildHelpers";
import { fileContents, InvalidPathError, resolveInside, writeProjectFiles } from "@/lib/serverFiles";

const digest = (data: string | Buffer) => createHash("sha256").update(data).digest("hex");

/** Makes room for a file whose path used to be a folder. Folders with files in them stay. */
function removeEmptyFolder(path: string): void {
	if (!statSync(path, { throwIfNoEntry: false })?.isDirectory()) return;
	for (const entry of readdirSync(path)) removeEmptyFolder(join(path, entry));
	rmdirSync(path);
}

/**
 * Copies the project into its own folder on disk for the terminal to work in.
 *
 * Each project keeps one folder. Only files that changed in the IDE since the
 * last sync are written, so results of terminal commands stay in place, and
 * files deleted in the IDE are removed.
 */
export async function POST(request: NextRequest) {
	let body: { files?: ProjectFile[]; projectId?: string };
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
	}

	const { files, projectId } = body;
	if (!Array.isArray(files) || !projectId || typeof projectId !== "string") {
		return NextResponse.json(
			{ error: "Missing or invalid 'files' or 'projectId' field" },
			{ status: 400 },
		);
	}

	try {
		const workspace = join(tmpdir(), "nugenpyforge", digest(projectId).slice(0, 12));
		const manifestPath = join(workspace, "manifest.json");
		mkdirSync(join(workspace, "project"), { recursive: true });
		// The way `pwd` reports it: on macOS the temp folder is behind a link
		const directory = realpathSync(join(workspace, "project"));

		let previous: Record<string, string> = {};
		try {
			previous = JSON.parse(readFileSync(manifestPath, "utf-8"));
		} catch {
			// First sync
		}

		// Deleted files go first: a new one can have the same name in other letter
		// case, or be a folder now.
		const current = new Set(files.map((file) => file.path));
		for (const path of Object.keys(previous)) {
			if (!current.has(path)) rmSync(resolveInside(directory, path), { force: true });
		}

		const manifest: Record<string, string> = {};
		const changed = files.filter((file) => {
			const target = resolveInside(directory, file.path);
			manifest[file.path] = digest(fileContents(file));
			return manifest[file.path] !== previous[file.path] || !existsSync(target);
		});
		for (const { path } of changed) removeEmptyFolder(resolveInside(directory, path));
		writeProjectFiles(directory, changed);
		writeFileSync(manifestPath, JSON.stringify(manifest));

		return NextResponse.json({ success: true, directory });
	} catch (error) {
		if (error instanceof InvalidPathError) {
			return NextResponse.json({ error: error.message }, { status: 400 });
		}
		console.error("Error creating project directory:", error);
		return NextResponse.json({ error: "Failed to create project directory" }, { status: 500 });
	}
}
