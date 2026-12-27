import { mkdirSync, writeFileSync } from "fs";
import { dirname, resolve, sep } from "path";
import type { ProjectFile } from "./buildHelpers";

/** Thrown when a path from the client would land outside the project folder. */
export class InvalidPathError extends Error {
	constructor(path: string) {
		super(`Invalid file path: ${path}`);
	}
}

/** Resolves a project-relative path, refusing anything that leaves `root`. */
export function resolveInside(root: string, path: unknown): string {
	const base = resolve(root);
	const target = typeof path === "string" ? resolve(base, path) : "";
	// The separator matters: "/tmp/app-evil" starts with "/tmp/app" too.
	if (!target.startsWith(base + sep)) throw new InvalidPathError(String(path));
	return target;
}

export function fileContents(file: ProjectFile): Buffer {
	const content = file.content ?? "";
	const marker = ";base64,";
	const at = file.isBinary ? content.indexOf(marker) : -1;
	return at >= 0
		? Buffer.from(content.slice(at + marker.length), "base64")
		: Buffer.from(content, "utf-8");
}

/** Writes project files (text, or images and fonts as data URLs) under `root`. */
export function writeProjectFiles(root: string, files: ProjectFile[]): void {
	for (const file of files) {
		const target = resolveInside(root, file.path);
		mkdirSync(dirname(target), { recursive: true });
		writeFileSync(target, fileContents(file));
	}
}
