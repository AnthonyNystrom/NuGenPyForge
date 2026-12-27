// Copy Monaco's browser build into public/ so the app serves its own editor.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const { version } = require(path.join(root, "node_modules/monaco-editor/package.json"));
const target = path.join(root, "public/monaco");
const stamp = path.join(target, "version");

if (!fs.existsSync(stamp) || fs.readFileSync(stamp, "utf8") !== version) {
	fs.rmSync(target, { recursive: true, force: true });
	fs.cpSync(path.join(root, "node_modules/monaco-editor/min/vs"), path.join(target, "vs"), { recursive: true });
	fs.writeFileSync(stamp, version);
	console.log(`[copy-monaco] Copied Monaco ${version} to public/monaco`);
}
