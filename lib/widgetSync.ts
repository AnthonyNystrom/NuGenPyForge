/**
 * Keeps the designer and the project's files in step.
 *
 * The widget store holds one form at a time. `loaded` records which one, and
 * every write goes to that form, never to "whichever form is active". So an
 * empty or half-initialised canvas can't overwrite a form it never loaded.
 */
import type { FormDefinition, Widget } from "./types";
import { toast } from "@/components/ui/Toast";
import { isDesignerManaged, mergeGeneratedWithUserCode } from "./codeMerge";
import { generateFormCode } from "./formCodegen";
import {
	findProjectNode,
	formJsonPath,
	getProjectRoot,
	parseJson,
	readDesign,
	writeProjectFile,
	writeProjectJson,
	type SavedForm,
} from "./projectFiles";
import { useHistoryStore } from "./stores/historyStore";
import { useProjectStore } from "./stores/projectStore";
import { useResourceStore } from "./stores/resourceStore";
import { useWidgetStore } from "./stores/widgetStore";

const DEBOUNCE_MS = 300;

let loaded: { projectId: string; formId: string; json: string } | null = null;
const unmanagedNoticeShown = new Set<string>();
let formTimer: ReturnType<typeof setTimeout> | null = null;
let projectTimer: ReturnType<typeof setTimeout> | null = null;

// ── localStorage backup ─────────────────────────────────────────────────────
// IndexedDB writes are asynchronous and can be cut off when the page closes.
// A synchronous copy of the form being edited covers those last moments.

const backupKey = (projectId: string, formName: string) =>
	`nugenpyforge-widgets-${projectId}-${formName}`;

function saveBackup(projectId: string, form: FormDefinition, saved: SavedForm): void {
	const key = backupKey(projectId, form.name);
	try {
		const payload = JSON.stringify({ ...saved, savedAt: new Date().toISOString() });
		// localStorage holds about 5 MB in total, so don't spend it on forms with large images.
		if (payload.length > 1_500_000) localStorage.removeItem(key);
		else localStorage.setItem(key, payload);
	} catch {
		// Unavailable or full. IndexedDB still has the data.
	}
}

function loadBackup(projectId: string, form: FormDefinition): (SavedForm & { savedAt?: string }) | null {
	try {
		const backup = parseJson<SavedForm & { savedAt?: string }>(
			localStorage.getItem(backupKey(projectId, form.name)) ?? undefined,
		);
		return Array.isArray(backup?.widgets) ? backup : null;
	} catch {
		return null;
	}
}

export function deleteBackup(projectId: string, formName: string): void {
	try {
		localStorage.removeItem(backupKey(projectId, formName));
	} catch {
		// localStorage unavailable
	}
}

export function deleteBackups(projectId: string): void {
	try {
		const prefix = backupKey(projectId, "");
		for (const key of Object.keys(localStorage)) {
			if (key.startsWith(prefix)) localStorage.removeItem(key);
		}
	} catch {
		// localStorage unavailable
	}
}

// ── Writing ─────────────────────────────────────────────────────────────────

/** Save a form's design and bring its Python module up to date. */
function writeForm(form: FormDefinition, widgets: Widget[]): string {
	const { currentProject } = useProjectStore.getState();
	const before = readDesign(form);
	const json = JSON.stringify({ widgets, canvasSize: form.canvasSize }, null, 2);
	writeProjectFile(formJsonPath(form), json);

	const code = findProjectNode(form.pyFileName)?.content ?? "";
	if (code.trim() && !isDesignerManaged(code)) {
		if (widgets.length > 0 && !unmanagedNoticeShown.has(form.id)) {
			unmanagedNoticeShown.add(form.id);
			toast.info(
				`${form.pyFileName} has no @NgPyForge markers, so design changes are not written to it.`,
			);
		}
		return json;
	}
	const next = generateFormCode(currentProject, form, widgets);
	// What the generator produced for the previous design tells the merge which
	// handler stubs the user has never touched.
	const previous = generateFormCode(
		currentProject,
		{ ...form, canvasSize: before.canvasSize ?? form.canvasSize },
		before.widgets,
	);
	writeProjectFile(form.pyFileName, mergeGeneratedWithUserCode(code, next, previous));
	return json;
}

/** Write everything still pending now. Call before switching forms, running, saving or exporting. */
export function flushCurrentForm(): void {
	// A project-wide change (name, framework, icon, resources) is waiting: that covers every form.
	if (projectTimer) return syncProject();
	if (formTimer) clearTimeout(formTimer);
	formTimer = null;

	const { currentProject } = useProjectStore.getState();
	if (!loaded || loaded.projectId !== currentProject.id || !getProjectRoot()) return;
	const { formId } = loaded;
	const form = currentProject.forms?.find((f) => f.id === formId);
	if (!form) return;

	const { widgets } = useWidgetStore.getState();
	loaded.json = writeForm(form, widgets);
	saveBackup(currentProject.id, form, { widgets, canvasSize: form.canvasSize });
}

/** Write the loaded form shortly, once a burst of edits has settled. */
export function syncWidgetsToFileSystem(): void {
	if (!loaded) return;
	if (formTimer) clearTimeout(formTimer);
	formTimer = setTimeout(flushCurrentForm, DEBOUNCE_MS);
}

/** Regenerate every form's module and project.json, e.g. after a form was added or the icon changed. */
export function syncProject(): void {
	if (projectTimer) clearTimeout(projectTimer);
	projectTimer = null;
	if (!getProjectRoot()) return;

	flushCurrentForm();
	for (const form of useProjectStore.getState().currentProject.forms ?? []) {
		if (form.id !== loaded?.formId) writeForm(form, readDesign(form).widgets);
	}
	writeProjectJson();
}

// ── Loading ─────────────────────────────────────────────────────────────────

/** Put a form's widgets on the canvas (the active form unless another is named). */
export function loadWidgetsFromFileSystem(formName?: string): void {
	if (formTimer) flushCurrentForm();

	const { currentProject, activeFormId, updateFormCanvasSize } = useProjectStore.getState();
	const form = (currentProject.forms ?? []).find((f) =>
		formName ? f.name === formName : f.id === activeFormId,
	);
	const node = form && findProjectNode(formJsonPath(form));
	if (!form || !node) return;

	const sameForm = loaded?.projectId === currentProject.id && loaded.formId === form.id;
	if (sameForm && loaded?.json === node.content) return;

	let saved = readDesign(form);
	const backup = sameForm ? null : loadBackup(currentProject.id, form);
	const backupIsNewer = backup?.savedAt
		? backup.savedAt > node.updatedAt
		: saved.widgets.length === 0 && Boolean(backup?.widgets.length);
	if (backup && backupIsNewer) saved = backup;

	loaded = { projectId: currentProject.id, formId: form.id, json: node.content ?? "" };
	// Undo must never carry one form's widgets into another.
	useHistoryStore.getState().clear();
	useWidgetStore.getState().setWidgets(saved.widgets);
	if (saved.canvasSize) {
		updateFormCanvasSize(form.id, saved.canvasSize.width, saved.canvasSize.height);
	}
	if (backup && backupIsNewer) flushCurrentForm();
}

/** Show another form on the canvas, saving the current one first. */
export function switchToForm(formId: string): void {
	flushCurrentForm();
	useProjectStore.getState().setActiveForm(formId);
	loadWidgetsFromFileSystem();
}

/** Forget the loaded form without saving. Call when the project is closed or replaced. */
export function detachCanvas(): void {
	if (formTimer) clearTimeout(formTimer);
	if (projectTimer) clearTimeout(projectTimer);
	formTimer = projectTimer = null;
	loaded = null;
}

// ── Change tracking ─────────────────────────────────────────────────────────

useWidgetStore.subscribe((state, previous) => {
	if (state.widgets !== previous.widgets) syncWidgetsToFileSystem();
});

function scheduleProjectSync(): void {
	if (!useProjectStore.getState().isProjectActive) return;
	if (projectTimer) clearTimeout(projectTimer);
	projectTimer = setTimeout(syncProject, DEBOUNCE_MS);
}

useProjectStore.subscribe((state, previous) => {
	const now = state.currentProject;
	const old = previous.currentProject;
	if (now === old || now.id !== old.id) return;
	const generatedFrom = ["name", "framework", "icon", "forms", "metadata", "buildSettings"] as const;
	if (generatedFrom.some((key) => now[key] !== old[key])) scheduleProjectSync();
});

useResourceStore.subscribe((state, previous) => {
	if (state.resources !== previous.resources) scheduleProjectSync();
});
