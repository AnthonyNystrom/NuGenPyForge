import { accessSync, cpSync, existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "fs";
import { basename, extname, join } from "path";

/** Lists what builds have put in a folder, so only those are ever replaced. */
const REGISTRY = ".nugenpyforge-builds.json";

/** The file extension matching an image's actual contents, or null if unknown. */
export function imageExtension(data: Buffer): "png" | "jpg" | "ico" | "icns" | null {
	if (data.subarray(0, 4).toString("latin1") === "\x89PNG") return "png";
	if (data.subarray(0, 3).toString("latin1") === "\xff\xd8\xff") return "jpg";
	if (data.subarray(0, 4).toString("latin1") === "\0\0\x01\0") return "ico";
	if (data.subarray(0, 4).toString("latin1") === "icns") return "icns";
	return null;
}

/**
 * Moves a build result into the user's folder and returns its final path.
 *
 * An earlier build of the same name is replaced. Anything else with that name
 * belongs to the user and stays; the new result gets a number instead.
 */
export function publishArtifact(source: string, folder: string): string {
	const registryPath = join(folder, REGISTRY);
	let registry: string[] = [];
	try {
		registry = JSON.parse(readFileSync(registryPath, "utf-8"));
	} catch {
		// First build into this folder
	}

	const extension = extname(source).match(/^\.(app|exe|zip)$/) ? extname(source) : "";
	const stem = basename(source, extension);
	let name = basename(source);
	for (let n = 2; existsSync(join(folder, name)) && !registry.includes(name); n++) {
		name = `${stem}-${n}${extension}`;
	}

	const target = join(folder, name);
	accessSync(source); // don't remove the earlier build without having a new one
	rmSync(target, { recursive: true, force: true });
	try {
		renameSync(source, target);
	} catch (error) {
		// The temp folder can be on another disk
		if ((error as NodeJS.ErrnoException).code !== "EXDEV") throw error;
		cpSync(source, target, { recursive: true, verbatimSymlinks: true });
		rmSync(source, { recursive: true, force: true });
	}

	if (!registry.includes(name)) {
		writeFileSync(registryPath, JSON.stringify([...registry, name], null, 2));
	}
	return target;
}
