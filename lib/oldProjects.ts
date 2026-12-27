/**
 * Brings projects saved by earlier versions into the shape this one expects.
 * Runs when a project is opened, before anything is generated from it.
 * Each step leaves projects that are up to date as they are.
 */
import { methodSource } from "./codeMerge";
import { generateFormCode } from "./formCodegen";
import {
	findProjectNode,
	formJsonPath,
	getProjectRoot,
	parseJson,
	readDesign,
	writeProjectFile,
	type SavedForm,
} from "./projectFiles";
import { useFileSystemStore } from "./stores/fileSystemStore";
import { useProjectStore } from "./stores/projectStore";
import type { FormDefinition, Project, Widget } from "./types";

export function upgradeOldProject(): void {
	adoptDetachedFiles();
	replaceSlashesInNames();
	const { currentProject } = useProjectStore.getState();
	for (const form of currentProject.forms ?? []) {
		const code = findProjectNode(form.pyFileName)?.content;
		const saved = parseJson<SavedForm>(findProjectNode(formJsonPath(form))?.content);
		if (!code || !saved) continue;
		const { widgets } = readDesign(form);
		const upgraded = adoptHandlers(currentProject, form, widgets, code);
		if (upgraded === widgets) continue;
		writeProjectFile(formJsonPath(form), JSON.stringify({ ...saved, widgets: upgraded }, null, 2));
	}
}

/**
 * Importing a project's own ZIP again used to leave two trees with the same
 * paths, and later edits could go to the one that is no longer shown.
 */
function adoptDetachedFiles(): void {
	const root = getProjectRoot();
	if (!root) return;
	const { nodes, updateFileContent } = useFileSystemStore.getState();
	const shown = new Set<string>();
	const visit = (id: string) => {
		if (shown.has(id) || !nodes[id]) return;
		shown.add(id);
		nodes[id].children?.forEach(visit);
	};
	visit(root.id);

	const detached = Object.values(nodes).filter((node) => !shown.has(node.id));
	if (detached.length === 0) return;
	const byPath = new Map([...shown].map((id) => [nodes[id].path, nodes[id]]));
	for (const node of detached.sort((a, b) => a.updatedAt.localeCompare(b.updatedAt))) {
		const current = byPath.get(node.path);
		if (node.type !== "file" || node.content === undefined || current?.type !== "file") continue;
		if (node.updatedAt > current.updatedAt) updateFileContent(current.id, node.content);
	}
	// Tabs of the hidden tree would edit files that no longer count.
	const inTree = (id: string) => (shown.has(id) ? id : byPath.get(nodes[id]?.path)?.id);
	useFileSystemStore.setState((state) => ({
		openFileIds: [...new Set(state.openFileIds.flatMap((id) => inTree(id) ?? []))],
		activeFileId: (state.activeFileId && inTree(state.activeFileId)) || null,
	}));
}

/** Names with a slash used to be allowed, but no path leads to such a file. */
function replaceSlashesInNames(): void {
	const { nodes, renameNode } = useFileSystemStore.getState();
	for (const node of Object.values(nodes)) {
		if (!/[\\/]/.test(node.name)) continue;
		const siblings = new Set(
			Object.values(nodes).filter((n) => n.parentId === node.parentId && n.id !== node.id).map((n) => n.name),
		);
		const name = node.name.replace(/[\\/]/g, "-");
		if (!siblings.has(name)) renameNode(node.id, name);
	}
	const { currentProject, setForms } = useProjectStore.getState();
	const forms = currentProject.forms ?? [];
	if (!forms.some((form) => /[\\/]/.test(form.name))) return;
	setForms(forms.map((form) => ({ ...form, name: form.name.replace(/[\\/]/g, "-") })));
}

// ── Handlers ────────────────────────────────────────────────────────────────

/** Statements of the handlers that were generated for users to fill in. */
const PLACEHOLDER = /^\s*(|pass|#.*|"""|"""[^"]*"""|Handle .*|TODO: .*|print\(f?"[^"]*"\))$/;

/**
 * Some handlers used to be connected without being listed in the Event Editor.
 * The ones users wrote code in are added there, which keeps them connected.
 */
export function adoptHandlers(
	project: Project,
	form: FormDefinition,
	widgets: Widget[],
	code: string,
): Widget[] {
	// The setup and config regions were introduced after that.
	if (/@NgPyForge:(setup|config)-begin/.test(code) || !/@NgPyForge:user-section/.test(code)) return widgets;
	const designed = code.slice(0, code.indexOf("@NgPyForge:user-section"));
	const mentions = (text: string, handler: string) => new RegExp(`\\bself\\.${handler}\\b`).test(text);

	let result = widgets;
	for (const widget of widgets) {
		const { name } = widget;
		if (!/^\w+$/.test(name) || widget.type === "messagebox") continue;
		const candidates = {
			[`on_${name}_click`]: `on_${name}_click`,
			[`${name}_handler`]: `${name}_handler`,
			[`${name}_drag`]: `on_${name}_drag`,
		};
		for (const [method, event] of Object.entries(candidates)) {
			if (widget.events?.[event] !== undefined || !mentions(designed, method)) continue;
			const source = methodSource(code, method);
			if (!source || source.slice(1).every((line) => PLACEHOLDER.test(line))) continue;
			if (mentions(generateFormCode(project, form, result), method)) continue;

			const attached = result.map((w) =>
				w.id === widget.id ? { ...w, events: { ...w.events, [event]: source.join("\n") } } : w,
			);
			if (mentions(generateFormCode(project, form, attached), event)) result = attached;
		}
	}
	return result;
}
