/**
 * electron-builder's afterPack step: starts the server that was packed into the
 * app and requests a page and an API route, so that no installer is made around
 * a server that doesn't work.
 *
 * It runs from a copy outside the project. Inside it, Node would find missing
 * modules in the project's own node_modules.
 */
const { spawn } = require("node:child_process");
const { cpSync, mkdtempSync, rmSync } = require("node:fs");
const { createServer } = require("node:net");
const { tmpdir } = require("node:os");
const { join } = require("node:path");

function freePort() {
	return new Promise((resolve) => {
		const probe = createServer().listen(0, "127.0.0.1", () => {
			const { port } = probe.address();
			probe.close(() => resolve(port));
		});
	});
}

async function verifyServer(source) {
	const port = await freePort();
	const dir = mkdtempSync(join(tmpdir(), "ngpf-packed-"));
	cpSync(source, dir, { recursive: true, verbatimSymlinks: true });

	const server = spawn(process.execPath, ["server.js"], {
		cwd: dir,
		env: { ...process.env, NODE_ENV: "production", HOSTNAME: "127.0.0.1", PORT: String(port) },
	});
	let output = "";
	server.stdout.on("data", (data) => (output += data));
	server.stderr.on("data", (data) => (output += data));
	const closed = new Promise((resolve) => server.once("close", resolve));

	try {
		for (const path of ["/", "/api/python/environments"]) {
			let response;
			for (let i = 0; !response && server.exitCode === null && i < 200; i++) {
				response = await fetch(`http://127.0.0.1:${port}${path}`).catch(
					() => new Promise((resolve) => setTimeout(resolve, 100)),
				);
			}
			if (response?.status !== 200) {
				throw new Error(`The packed server answered ${response?.status ?? "nothing"} for ${path}\n${output}`);
			}
			await response.arrayBuffer();
		}
	} finally {
		server.kill();
		await closed; // Windows can't delete files that are in use
		rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
	}
}

exports.default = async ({ packager, appOutDir }) => {
	await verifyServer(join(packager.getResourcesDir(appOutDir), "standalone"));
	console.log("  • the packed server works");
};
