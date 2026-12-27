/**
 * Tests project files and storage without a browser: creating, switching,
 * reopening, forms, export and import.
 *
 * Run with: npx tsx scripts/verify-projects.ts
 */
import { downloads } from "./lib/browserShims";
import assert from "node:assert/strict";
import JSZip from "jszip";
import { projectTemplates } from "../lib/templates";
import { exportProjectAsZip, importProject } from "../lib/projectExport";
import { findProjectNode, writeProjectFile, writeProjectJson } from "../lib/projectFiles";
import { deleteProjectFileSystem } from "../lib/fileSystemPersistence";
import { addFormToProject, deleteProjectNode, gatherProjectFiles, renameProjectNode, switchFramework } from "../lib/projectInitializer";
import { closeProject, createProject, forgetProject, openExample, openProject, saveProject } from "../lib/projectLifecycle";
import { useFileSystemStore } from "../lib/stores/fileSystemStore";
import { useHistoryStore } from "../lib/stores/historyStore";
import { useProjectStore } from "../lib/stores/projectStore";
import { useResourceStore } from "../lib/stores/resourceStore";
import { useWidgetStore } from "../lib/stores/widgetStore";
import type { Framework } from "../lib/types";
import { recordHistory } from "../lib/widgetActions";
import { detachCanvas, flushCurrentForm, switchToForm } from "../lib/widgetSync";

const project = () => useProjectStore.getState().currentProject;
const recents = () => useProjectStore.getState().recentProjects;
const widgetNames = () => useWidgetStore.getState().widgets.map((w) => w.name).sort();
const text = (path: string) => {
	const node = findProjectNode(path);
	assert.ok(node, `${path} exists`);
	return node.content ?? "";
};
const designNames = (path: string) =>
	(JSON.parse(text(path)).widgets as { name: string }[]).map((w) => w.name).sort();
const formId = (name: string) => {
	const form = project().forms?.find((f) => f.name === name);
	assert.ok(form, `form ${name} exists`);
	return form.id;
};
const add = (name: string) => {
	const { id } = useWidgetStore.getState().addWidget("button", 20, 20);
	useWidgetStore.getState().updateWidget(id, { name });
	return id;
};
const create = (name: string, framework: Framework = "tkinter") =>
	createProject({ name, framework, canvasWidth: 640, canvasHeight: 480 });
const userLine = "\n\ndef my_helper():\n    return 42\n";

const exportAndImport = async () => {
	flushCurrentForm();
	await exportProjectAsZip();
	const { name, blob } = downloads.at(-1)!;
	assert.equal(await importProject(new File([await blob.arrayBuffer()], name)), true);
};

let passed = 0;
const failures: string[] = [];
async function test(name: string, run: () => Promise<void>): Promise<void> {
	try {
		await run();
		passed++;
	} catch (error) {
		failures.push(`${name}\n    ${(error as Error).stack?.split("\n").slice(0, 12).join("\n    ")}`);
	}
	await closeProject();
}

async function main() {
	await test("a new project has its files, and an edit reaches design and code", async () => {
		await create("One");
		add("save_button");
		flushCurrentForm();
		assert.deepEqual(designNames(".ngpf/MainWindow.json"), ["save_button"]);
		assert.match(text("main.py"), /save_button/);
		assert.match(text("main.py"), /640x480/);
		assert.ok(findProjectNode("MainWindow.ngpf"));
	});

	await test("switching projects leaks nothing in either direction", async () => {
		await create("A");
		const a = project().id;
		add("only_in_a");
		writeProjectFile("assets/icon.txt", "a");
		recordHistory();
		await create("B", "pyqt"); // without waiting for A's sync timers
		const b = project().id;
		assert.deepEqual(widgetNames(), []);
		assert.equal(findProjectNode("assets"), null);
		assert.equal(useHistoryStore.getState().canUndo(), false);
		add("only_in_b");
		await openProject(a);
		assert.equal(project().framework, "tkinter");
		assert.deepEqual(widgetNames(), ["only_in_a"]);
		assert.equal(text("assets/icon.txt"), "a");
		await openProject(b);
		assert.equal(project().framework, "pyqt");
		assert.deepEqual(widgetNames(), ["only_in_b"]);
		assert.doesNotMatch(text("main.py"), /only_in_a/);
	});

	await test("opening two projects at once ends in one consistent project", async () => {
		await create("First");
		const first = project().id;
		add("in_first");
		await create("Second");
		add("in_second");
		await closeProject();
		await Promise.all([openProject(first), create("Third")]);
		assert.equal(project().id, first);
		assert.deepEqual(widgetNames(), ["in_first"]);
	});

	await test("your own code and files survive edits and reopening", async () => {
		await create("Code");
		const id = project().id;
		add("ok_button");
		flushCurrentForm();
		writeProjectFile("main.py", text("main.py") + userLine);
		writeProjectFile("helpers/util.py", "X = 1\n");
		add("cancel_button");
		await closeProject();
		await openProject(id);
		assert.match(text("main.py"), /def my_helper/);
		assert.match(text("main.py"), /cancel_button/);
		assert.equal(text("helpers/util.py"), "X = 1\n");
	});

	await test("forms: add, edit, switch, rename and delete keep files and imports right", async () => {
		await create("Forms");
		const id = project().id;
		add("main_button");
		assert.equal(addFormToProject("Settings"), null);
		assert.ok(addFormToProject("settings"), "a duplicate name is refused");
		assert.ok(addFormToProject("project"), "a reserved name is refused");
		assert.match(text("main.py"), /from Settings import Settings/);
		assert.match(text("main.py"), /main_button/);

		switchToForm(formId("Settings"));
		assert.deepEqual(widgetNames(), []);
		add("settings_button");
		switchToForm(formId("MainWindow"));
		assert.deepEqual(widgetNames(), ["main_button"]);
		assert.deepEqual(designNames(".ngpf/Settings.json"), ["settings_button"]);

		assert.equal(renameProjectNode(findProjectNode("Settings.ngpf")!, "Preferences.ngpf"), null);
		assert.deepEqual(designNames(".ngpf/Preferences.json"), ["settings_button"]);
		assert.equal(findProjectNode(".ngpf/Settings.json"), null);
		assert.equal(renameProjectNode(findProjectNode("Settings.py")!, "prefs.py"), null);
		assert.match(text("main.py"), /from prefs import Settings/);
		assert.doesNotMatch(text("main.py"), /from Settings import/);

		await closeProject();
		await openProject(id);
		switchToForm(formId("Preferences"));
		assert.deepEqual(widgetNames(), ["settings_button"]);

		deleteProjectNode(findProjectNode("Preferences.ngpf")!);
		assert.equal(findProjectNode("prefs.py"), null);
		assert.doesNotMatch(text("main.py"), /from prefs import/);
		assert.deepEqual(widgetNames(), ["main_button"], "the canvas falls back to the main form");
		add("later_button");
		flushCurrentForm();
		assert.deepEqual(designNames(".ngpf/MainWindow.json"), ["later_button", "main_button"]);
	});

	await test("an empty canvas can't overwrite a form it never loaded", async () => {
		await create("Guard");
		add("precious");
		addFormToProject("Other");
		switchToForm(formId("MainWindow"));
		useProjectStore.getState().setActiveForm(formId("Other")); // active, but not loaded
		useWidgetStore.getState().addWidget("label", 5, 5);
		flushCurrentForm();
		assert.deepEqual(designNames(".ngpf/Other.json"), []);
		assert.ok(designNames(".ngpf/MainWindow.json").includes("precious"));
	});

	await test("running includes edits made a moment ago", async () => {
		await create("Run");
		add("fresh_button");
		const files = gatherProjectFiles();
		assert.match(files.find((f) => f.path === "main.py")!.content, /fresh_button/);
		assert.ok(files.every((f) => !f.path.includes(".ngpf")));
	});

	await test("renaming the project and switching framework survive reopening", async () => {
		await create("Old name");
		const id = project().id;
		add("the_button");
		useProjectStore.getState().updateProjectName("New name");
		switchFramework("wxpython");
		await closeProject();
		await openProject(id);
		assert.equal(project().name, "New name");
		assert.equal(project().framework, "wxpython");
		assert.match(text("main.py"), /import wx/);
		assert.equal(recents()[0].name, "New name");
	});

	await test("switching framework regenerates every form and keeps a copy of edited modules", async () => {
		await create("Switch");
		add("switch_button");
		addFormToProject("Second");
		switchToForm(formId("Second"));
		add("second_button");
		assert.deepEqual(switchFramework("pyqt"), [], "nothing was hand-written yet");
		assert.match(text("main.py"), /PyQt5[\s\S]*switch_button/);
		assert.match(text("Second.py"), /PyQt5[\s\S]*second_button/);
		assert.doesNotMatch(text("main.py"), /tkinter/);
		writeProjectFile("main.py", text("main.py") + userLine);
		assert.deepEqual(switchFramework("wxpython"), ["main_pyqt.py"]);
		assert.match(text("main_pyqt.py"), /PyQt5[\s\S]*my_helper/);
		assert.match(text("main.py"), /import wx[\s\S]*switch_button/);
	});

	await test("designs are recovered from the snapshot if IndexedDB was cleared", async () => {
		await create("Recover", "kivy");
		const id = project().id;
		add("recovered_button");
		await closeProject();
		await deleteProjectFileSystem(id);
		await openProject(id);
		assert.equal(project().framework, "kivy");
		assert.deepEqual(widgetNames(), ["recovered_button"]);
	});

	await test("deleting a project removes its files, backups and list entry", async () => {
		await create("Delete me");
		const id = project().id;
		add("gone");
		await closeProject();
		await forgetProject(id);
		assert.ok(!recents().some((p) => p.id === id));
		assert.ok(!Object.keys(localStorage).some((key) => key.includes(id)));
	});

	const png = "data:image/png;base64,iVBORw0KGgoAAAD/";

	await test("ZIP export and import give back the same project", async () => {
		await create("Round trip", "customtkinter");
		const original = project().id;
		add("zip_button");
		addFormToProject("Details");
		add("detail_button_unloaded");
		flushCurrentForm();
		writeProjectFile("main.py", `${text("main.py")}${userLine}from PIL import Image\nimport os.path, helpers.x\n`);
		writeProjectFile("helpers/x.py", "");
		const root = useProjectStore.getState().projectRootId!;
		const { createFolder, createBinaryFile } = useFileSystemStore.getState();
		createBinaryFile(createFolder(root, "resources"), "logo.png", png);
		await saveProject();
		const before = gatherProjectFiles();
		await exportProjectAsZip();
		const { name, blob } = downloads.at(-1)!;
		assert.equal(name, "Round_trip.zip");

		assert.equal(await importProject(new File([await blob.arrayBuffer()], name)), true);
		assert.notEqual(project().id, original, "imported as a new project");
		assert.equal(project().framework, "customtkinter");
		assert.deepEqual(project().forms?.map((f) => f.name), ["MainWindow", "Details"]);
		const byPath = (files: typeof before) => [...files].sort((x, y) => x.path.localeCompare(y.path));
		assert.equal(text("requirements.txt"), "customtkinter\nPillow\n");
		assert.deepEqual(byPath(gatherProjectFiles()).filter((f) => f.path !== "requirements.txt"), byPath(before));
		await openProject(original);
		assert.deepEqual(byPath(gatherProjectFiles()), byPath(before), "the original is unchanged");
	});

	await test("a plain Python ZIP opens without its code being rewritten", async () => {
		const zip = new JSZip();
		const code = "import wx\n\napp = wx.App()\nprint('mine')\n";
		zip.file("myapp/main.py", code);
		zip.file("myapp/lib/tools.py", "Y = 2\n");
		zip.file("__MACOSX/myapp/._main.py", "junk");
		const bytes = await zip.generateAsync({ type: "arraybuffer" });
		assert.equal(await importProject(new File([bytes], "myapp.zip")), true);
		assert.equal(project().framework, "wxpython");
		assert.equal(text("main.py"), code);
		assert.equal(text("lib/tools.py"), "Y = 2\n");
		add("dropped");
		flushCurrentForm();
		assert.equal(text("main.py"), code);
		assert.deepEqual(designNames(".ngpf/MainWindow.json"), ["dropped"]);
	});

	await test("a file that isn't a project changes nothing", async () => {
		await create("Stay");
		const id = project().id;
		add("stay_button");
		const errors = console.error;
		console.error = () => {};
		try {
			assert.equal(await importProject(new File(["{}"], "x.json")), false);
			assert.equal(await importProject(new File(["not a zip"], "x.zip")), false);
		} finally {
			console.error = errors;
		}
		assert.equal(project().id, id);
		assert.deepEqual(widgetNames(), ["stay_button"]);
	});

	await test("an old single-file export opens", async () => {
		await create("Source");
		add("old_button");
		const old = { ...project(), name: "Legacy", framework: "toga", widgets: useWidgetStore.getState().widgets };
		assert.equal(await importProject(new File([JSON.stringify(old)], "legacy.pydesign.json")), true);
		assert.equal(project().name, "Legacy");
		assert.deepEqual(widgetNames(), ["old_button"]);
		assert.match(text("main.py"), /import toga/);
	});

	// ── Projects saved by earlier versions ──────────────────────────────────

	/** main.py without the regions that earlier versions didn't have. */
	const withoutSetup = () =>
		text("main.py").split("\n").filter((l) => !/@NgPyForge:(setup|config)-(begin|end)/.test(l)).join("\n");

	await test("code in a handler the Event Editor doesn't list stays connected", async () => {
		await create("Old Kivy", "kivy");
		const id = project().id;
		const button = add("seven");
		useWidgetStore.getState().updateWidget(button, { props: { ...useWidgetStore.getState().widgets[0].props, command: "press_seven" } });
		flushCurrentForm();
		const old = withoutSetup()
			.replaceAll("self.press_seven", "self.seven_handler")
			.replace(/ {4}def press_seven\(.*\n.*\n/, "    def seven_handler(self, instance):\n        self.total = 7\n");
		assert.match(old, /self\.seven_handler\)/);
		writeProjectFile("main.py", old);
		detachCanvas(); // closing must not bring the file up to date yet
		await closeProject();
		await openProject(id);
		add("eight");
		flushCurrentForm();
		assert.match(text("main.py"), /self\.seven\.bind\(on_press=self\.seven_handler\)/);
		assert.match(text("main.py"), /def seven_handler\(self, instance.*\):\n {8}self\.total = 7/);
		assert.equal(text("main.py").match(/def seven_handler/g)?.length, 1);
	});

	await test("groups inside groups keep their absolute positions", async () => {
		await create("Groups");
		const id = project().id;
		const widget = (name: string, parentId: string | undefined, relative: number, absolute: number) => ({
			id: name, name, type: "frame", parentId, props: {}, zIndex: 1,
			position: { x: relative, y: relative },
			size: { width: 50, height: 50 },
			layout: { type: "place", x: absolute, y: absolute, width: 50, height: 50 },
		});
		const widgets = [widget("outer", undefined, 40, 40), widget("inner", "outer", 50, 90), widget("leaf", "inner", 10, 100)];
		writeProjectFile(".ngpf/MainWindow.json", JSON.stringify({ widgets }));
		useWidgetStore.setState({ widgets: [] });
		detachCanvas();
		await saveProject();
		await openProject(id);
		assert.deepEqual(useWidgetStore.getState().widgets.map((w) => w.position.x), [40, 90, 100]);
	});

	await test("a form with a slash in its name keeps its design", async () => {
		await create("Slashes");
		const id = project().id;
		addFormToProject("Login");
		switchToForm(formId("Login"));
		add("login_button");
		flushCurrentForm();
		useProjectStore.getState().setForms(project().forms!.map((f) => (f.name === "Login" ? { ...f, name: "Login/Register" } : f)));
		useFileSystemStore.setState(({ nodes }) => ({
			nodes: Object.fromEntries(Object.entries(nodes).map(([key, node]) => [
				key,
				/^Login\.(ngpf|json)$/.test(node.name) ? { ...node, name: node.name.replace("Login", "Login/Register"), path: node.path.replace("Login", "Login/Register") } : node,
			])),
		}));
		writeProjectJson();
		detachCanvas();
		await saveProject();
		for (const key of Object.keys(localStorage)) if (key.includes("widgets")) localStorage.removeItem(key);
		await openProject(id);
		assert.deepEqual(project().forms?.map((f) => f.name), ["MainWindow", "Login-Register"]);
		assert.deepEqual(designNames(".ngpf/Login-Register.json"), ["login_button"]);
	});

	await test("edits that went to a hidden second copy of the tree are found", async () => {
		await create("Twice");
		const id = project().id;
		add("first");
		flushCurrentForm();
		const design = findProjectNode(".ngpf/MainWindow.json")!;
		const later = design.content!.replace('"first"', '"second"');
		useFileSystemStore.setState(({ nodes }) => ({
			nodes: { ...nodes, ghost: { ...design, id: "ghost", parentId: "gone", content: later, updatedAt: "2999-01-01T00:00:00.000Z" } },
		}));
		detachCanvas();
		await saveProject();
		await openProject(id);
		assert.deepEqual(widgetNames(), ["second"]);
	});

	await test("designs without layout data open", async () => {
		await create("Bare");
		add("bare_button");
		const widgets = useWidgetStore.getState().widgets.map((w) => ({ ...w, layout: undefined }));
		const old = { ...project(), name: "Older", widgets };
		assert.equal(await importProject(new File([JSON.stringify(old)], "older.pydesign.json")), true);
		assert.match(text("main.py"), /bare_button/);
	});

	await test("a project that can't be saved isn't thrown away without asking", async () => {
		await create("Full");
		const { id } = project();
		add("unsaved");
		const put = IDBObjectStore.prototype.put;
		const errors = console.error;
		let asked = 0;
		let answer = false;
		Object.assign(globalThis, { confirm: () => (asked++, answer) });
		IDBObjectStore.prototype.put = () => { throw new DOMException("full", "QuotaExceededError"); };
		console.error = () => {};
		try {
			await closeProject();
			assert.equal(asked, 1);
			assert.equal(project().id, id);
			assert.deepEqual(widgetNames(), ["unsaved"], "the project is still open");
			await create("Another");
			assert.equal(project().id, id, "nothing else opens over it");
			answer = true;
			await closeProject();
			assert.deepEqual(widgetNames(), []);
		} finally {
			IDBObjectStore.prototype.put = put;
			console.error = errors;
		}
	});

	await test("build settings travel with the project", async () => {
		await create("Built");
		useProjectStore.getState().updateProjectBuildSettings({ hiddenImports: "numpy", outputDir: "/Users/me/out" });
		await exportAndImport();
		assert.equal(project().buildSettings?.hiddenImports, "numpy");
		assert.doesNotMatch(text(".ngpf/project.json"), /Users/);
	});

	await test("every example opens with all its forms and widgets", async () => {
		for (const template of projectTemplates) {
			await openExample(template);
			const forms = template.forms ?? [];
			assert.equal(project().forms?.length, forms.length || 1, template.name);
			assert.equal(widgetNames().length, (forms.find((f) => f.form.isMain)?.widgets ?? template.widgets).length, template.name);
		}
		assert.deepEqual(useResourceStore.getState().resources, []);
	});

	console.log(`${passed} passed, ${failures.length} failed`);
	for (const failure of failures) console.log(`\n✗ ${failure}`);
	process.exit(failures.length ? 1 : 0);
}

void main();
