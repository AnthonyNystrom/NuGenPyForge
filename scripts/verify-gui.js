/**
 * Runs the tests that open real windows inside Docker, on a virtual screen, so
 * nothing appears on the desktop.
 *
 *   npm run verify:gui                       every example, every event, then 60 random projects
 *   npm run verify:gui -- runtime [options]  only verify-runtime.ts
 *   npm run verify:gui -- handlers [options] only verify-handlers.ts
 *   npm run verify:gui -- fuzz [options]     only verify-fuzz.ts
 */
const { spawnSync } = require("node:child_process");
const { mkdirSync } = require("node:fs");
const { join } = require("node:path");

const IMAGE = "nugenpyforge-gui-tests";
const root = join(__dirname, "..");
const failures = join(__dirname, ".fuzz-failures");

function docker(...args) {
	const { status, error } = spawnSync("docker", args, { stdio: "inherit" });
	if (error) {
		console.error(`Docker is needed for these tests: ${error.message}`);
		process.exit(1);
	}
	return status ?? 1;
}

const [suite, ...options] = process.argv.slice(2);
const runs = suite ? [[suite, ...options]] : [["runtime"], ["handlers"], ["fuzz", "--count", "60"]];
if (runs.some(([name]) => !["runtime", "handlers", "fuzz"].includes(name))) {
	console.error("Usage: npm run verify:gui -- [runtime|handlers|fuzz] [options]");
	process.exit(1);
}

const built = docker("build", "--quiet", "--tag", IMAGE, "--file", join(__dirname, "gui-tests.Dockerfile"), join(__dirname, "lib"));
if (built !== 0) process.exit(built);

mkdirSync(failures, { recursive: true });
let failed = 0;
for (const [name, ...rest] of runs) {
	const mounts = ["--volume", `${root}:/app:ro`, "--volume", `${failures}:/app/scripts/.fuzz-failures`];
	failed ||= docker("run", "--rm", "--init", "--shm-size=512m", ...mounts, IMAGE, "tsx", `scripts/verify-${name}.ts`, ...rest);
}
process.exit(failed);
