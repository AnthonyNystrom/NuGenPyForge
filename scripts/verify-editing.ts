/**
 * Tests the canvas editing logic without a browser: coordinates, nesting,
 * naming, event handlers and undo.
 *
 * Run with: npx tsx scripts/verify-editing.ts
 */
import assert from "node:assert/strict";
import { useWidgetStore } from "../lib/stores/widgetStore";
import { useHistoryStore } from "../lib/stores/historyStore";
import { useProjectStore } from "../lib/stores/projectStore";
import { alignWidgets, convertToFrame, duplicateWithOffset, recordHistory, redoEdit, undoEdit } from "../lib/widgetActions";
import { resizeRect } from "../lib/widgetModel";
import { WIDGET_TEMPLATES, instantiateTemplate } from "../lib/templates/widgetTemplates";
import { GENERATORS } from "../lib/formCodegen";
import type { Framework } from "../lib/types";

const store = () => useWidgetStore.getState();
const all = () => store().widgets;
const get = (id: string) => {
	const widget = all().find((w) => w.id === id);
	assert.ok(widget, `widget ${id} exists`);
	return widget;
};
const at = (id: string) => [get(id).position.x, get(id).position.y];
const index = (id: string) => all().findIndex((w) => w.id === id);

/** What must hold after every operation. */
function checkInvariants(): void {
	const names = all().map((w) => w.name);
	assert.equal(new Set(names).size, names.length, `unique names: ${names}`);
	for (const [i, w] of all().entries()) {
		assert.match(w.name, /^[A-Za-z_]\w*$/);
		if (w.layout.type === "place") {
			const { x, y, width, height } = w.layout;
			assert.deepEqual({ x, y, width, height }, { ...w.position, ...w.size }, `${w.name}: layout in step`);
		}
		if (i > 0) assert.ok(all()[i - 1].zIndex <= w.zIndex, "array order is stacking order");
		if (w.parentId) assert.ok(index(w.parentId) >= 0, `${w.name}: parent exists`);
	}
}

let passed = 0;
const failures: string[] = [];
function test(name: string, run: () => void): void {
	store().clearAll();
	useHistoryStore.getState().clear();
	try {
		run();
		checkInvariants();
		passed++;
	} catch (error) {
		failures.push(`${name}\n    ${(error as Error).message.split("\n").slice(0, 6).join("\n    ")}`);
	}
}

/** frame > inner frame > button, plus a loose label. */
function nested() {
	const frame = store().addWidget("frame", 100, 100);
	const inner = store().addWidget("frame", 110, 110);
	const button = store().addWidget("button", 120, 120);
	const label = store().addWidget("label", 10, 300);
	store().setWidgetParent(inner.id, frame.id);
	store().setWidgetParent(button.id, inner.id);
	return { frame: frame.id, inner: inner.id, button: button.id, label: label.id };
}

test("moving a container moves everything inside it", () => {
	const { frame, inner, button, label } = nested();
	store().moveWidget(frame, 150, 80);
	assert.deepEqual([at(inner), at(button), at(label)], [[160, 90], [170, 100], [10, 300]]);
	store().updateWidget(frame, { position: { x: 100, y: 100 } });
	assert.deepEqual(at(button), [120, 120]);
});

test("dragging several widgets keeps their spacing at the canvas edge", () => {
	const { frame, button, label } = nested();
	store().nudgeWidgets([frame, button, label], -500, 0, { width: 800, height: 600 });
	assert.deepEqual([at(label)[0], at(frame)[0], at(button)[0]], [0, 90, 110]);
});

test("editing the place layout moves and resizes the widget", () => {
	const { button } = nested();
	store().updateWidget(button, { layout: { type: "place", x: 5, y: 6, width: 70, height: 21 } });
	assert.deepEqual([at(button), get(button).size], [[5, 6], { width: 70, height: 21 }]);
});

test("resizing past the minimum does not slide the widget", () => {
	const start = { x: 100, y: 100, width: 80, height: 40 };
	const canvas = { width: 800, height: 600 };
	assert.deepEqual(resizeRect(start, "nw", 500, 500, canvas), { x: 160, y: 120, width: 20, height: 20 });
	assert.deepEqual(resizeRect(start, "w", -500, 0, canvas), { x: 0, y: 100, width: 180, height: 40 });
	assert.deepEqual(resizeRect(start, "se", 5000, 5000, canvas), { x: 100, y: 100, width: 700, height: 500 });
	assert.deepEqual(resizeRect({ ...start, height: 2 }, "e", 10, 9, canvas), { x: 100, y: 100, width: 90, height: 2 });
});

test("resizing a frame's left edge leaves its contents in place", () => {
	const { frame, button } = nested();
	store().setWidgetBounds(frame, { x: 50, y: 100, width: 300, height: 200 });
	assert.deepEqual(at(button), [120, 120]);
});

test("duplicate copies the whole container, offset, with its own data", () => {
	const { frame, inner, button } = nested();
	const before = all();
	const copy = store().duplicateWidget(frame)!;
	assert.equal(all().length, before.length + 3);
	const copiedInner = all().find((w) => w.parentId === copy.id)!;
	const copiedButton = all().find((w) => w.parentId === copiedInner.id)!;
	assert.deepEqual([at(copy.id), at(copiedInner.id), at(copiedButton.id)], [[120, 120], [130, 130], [140, 140]]);
	assert.deepEqual([at(frame), at(inner), at(button)], [[100, 100], [110, 110], [120, 120]]);
	assert.notEqual(copiedButton.props, get(button).props);
	assert.deepEqual(store().selectedIds, [copy.id]);
	duplicateWithOffset(button);
	duplicateWithOffset(button);
});

test("group and ungroup leave coordinates, order and contents alone", () => {
	const { frame, inner, button, label } = nested();
	const positions = [frame, inner, button, label].map(at);
	store().selectMultiple([button, frame, label]);
	store().groupWidgets();
	const [group] = store().selectedIds;
	assert.deepEqual([frame, inner, button, label].map(at), positions);
	assert.equal(get(frame).parentId, group);
	assert.equal(get(label).parentId, group);
	assert.equal(get(button).parentId, inner);
	assert.ok(index(group) < index(frame) && index(frame) < index(inner) && index(inner) < index(button));
	checkInvariants();
	store().ungroupWidgets();
	assert.deepEqual([frame, inner, button, label].map(at), positions);
	assert.equal(get(frame).parentId, undefined);
	assert.deepEqual(store().selectedIds.toSorted(), [frame, label].toSorted());
	assert.equal(all().length, 4);
});

test("convert to frame wraps the widget where it is", () => {
	const { inner, button } = nested();
	convertToFrame(button);
	const wrapper = get(get(button).parentId!);
	assert.deepEqual([at(button), at(wrapper.id), wrapper.parentId], [[120, 120], [110, 110], inner]);
	undoEdit();
	assert.equal(all().length, 4);
	assert.equal(get(button).parentId, inner);
});

test("align and distribute carry contents along and ignore nested selections", () => {
	const { frame, inner, button, label } = nested();
	alignWidgets([frame, button, label], "left");
	assert.deepEqual([at(frame), at(inner), at(button)], [[10, 100], [20, 110], [30, 120]]);
	alignWidgets([button, inner], "left"); // the button lives in `inner`: nothing to align
	assert.deepEqual(at(button), [30, 120]);
	const a = store().addWidget("button", 300, 0);
	const b = store().addWidget("button", 333, 50);
	const c = store().addWidget("button", 700, 100);
	store().selectMultiple([a.id, b.id, c.id]);
	store().distributeHorizontal();
	assert.deepEqual([a, b, c].map((w) => at(w.id)[0]), [300, 500, 700]);
	store().selectMultiple([c.id, a.id]);
	store().updateWidget(c.id, { size: { width: 77, height: 33 } });
	store().matchSize();
	assert.deepEqual(get(a.id).size, { width: 77, height: 33 });
});

test("stacking: containers never cover their contents", () => {
	const { frame, inner, button, label } = nested();
	store().bringToFront(frame);
	assert.ok(index(label) < index(frame) && index(frame) < index(inner) && index(inner) < index(button));
	store().sendToBack(button);
	assert.ok(index(inner) < index(button));
	const below = store().addWidget("button", 0, 0);
	const late = store().addWidget("frame", 0, 0);
	store().setWidgetParent(below.id, late.id);
	assert.ok(index(late.id) < index(below.id));
});

test("deleting a container hands its contents to the next one up", () => {
	const { frame, inner, button } = nested();
	store().deleteWidget(inner);
	assert.equal(get(button).parentId, frame);
});

test("templates can be inserted twice, at the drop point", () => {
	for (const template of WIDGET_TEMPLATES) {
		store().clearAll();
		const first = store().insertWidgets(instantiateTemplate(template, 40, 60));
		const second = store().insertWidgets(instantiateTemplate(template, 40, 60));
		assert.equal(all().length, template.widgets.length * 2);
		assert.equal(Math.min(...first.map((w) => w.position.x)), 40);
		assert.equal(Math.min(...second.map((w) => w.position.y)), 60);
		assert.notEqual(first[0].props, second[0].props);
		checkInvariants();
	}
});

test("undo and redo: one step per edit, streams of edits are merged", () => {
	const { button } = nested();
	const start = all();
	recordHistory();
	store().moveWidget(button, 200, 200);
	for (const text of ["O", "OK"]) {
		recordHistory(`${button}:text`);
		store().updateWidgetProps(button, { text });
	}
	recordHistory(); // recorded, but nothing changed afterwards
	const end = all();
	assert.equal(useHistoryStore.getState().past.length, 3);
	undoEdit();
	assert.deepEqual([at(button), get(button).props.text], [[200, 200], start.find((w) => w.id === button)!.props.text]);
	undoEdit();
	assert.deepEqual(all(), start);
	assert.equal(useHistoryStore.getState().undo(all()), null);
	redoEdit();
	redoEdit();
	assert.deepEqual(all(), end);
});

test("history is dropped when another form is opened", () => {
	useHistoryStore.getState().setScope("p:main");
	recordHistory();
	assert.equal(useHistoryStore.getState().setScope("p:main"), false);
	assert.equal(useHistoryStore.getState().past.length, 1);
	assert.equal(useHistoryStore.getState().setScope("p:dialog"), true);
	assert.equal(useHistoryStore.getState().past.length, 0);
});

test("old projects: frame-relative children become absolute", () => {
	const { frame, button, label } = nested();
	store().setWidgets(all().map((w) => (w.id === label ? { ...w, parentId: frame, position: { x: -90, y: 200 } } : w)));
	assert.deepEqual([at(label), at(button)], [[10, 300], [120, 120]]);
});

// Event that each framework binds outside the constructor, by handler suffix.
const EVENTS: Record<Framework, string> = {
	tkinter: "double_click",
	customtkinter: "double_click",
	pyqt: "pressed",
	wxpython: "click",
	toga: "press",
	kivy: "press",
};

for (const framework of Object.keys(GENERATORS) as Framework[]) {
	test(`${framework}: rename and duplicate keep handlers connected`, () => {
		useProjectStore.setState((s) => ({ currentProject: { ...s.currentProject, framework } }));
		const suffix = EVENTS[framework];
		const entry = store().addWidget("entry", 10, 10);
		const button = store().addWidget("button", 10, 60);
		const other = store().addWidget("button", 10, 110);
		store().renameWidget(button.id, "ok");
		store().renameWidget(other.id, "ok_2");
		const handler = `def on_ok_${suffix}(self, *args):\n    self.ok_2, self.ok, self.${entry.name}`;
		store().updateWidget(button.id, { events: { [`on_ok_${suffix}`]: handler } });
		store().updateWidget(other.id, { events: { [`on_ok_2_${suffix}`]: `def on_ok_2_${suffix}(self, *args):\n    pass` } });
		const generate = () =>
			GENERATORS[framework](all(), { className: "App", windowTitle: "T", windowSize: { width: 400, height: 300 }, includeComments: false });
		const references = (code: string, name: string) => code.split(`on_${name}_${suffix}`).length - 1;
		const bound = references(generate(), "ok");
		assert.ok(bound >= 2, `handler is defined and bound to begin with (${bound})`);

		assert.equal(store().renameWidget(button.id, "save as"), "save_as");
		assert.equal(store().renameWidget(entry.id, "ok_2"), "ok_3");
		assert.match(get(button.id).events![`on_save_as_${suffix}`], /def on_save_as_\w+\(.*\n {4}self\.ok_2, self\.save_as, self\.ok_3/);
		assert.deepEqual(Object.keys(get(other.id).events!), [`on_ok_2_${suffix}`]);
		assert.equal(references(generate(), "save_as"), bound);
		assert.equal(references(generate(), "ok"), 0);

		const copy = store().duplicateWidget(button.id)!;
		assert.equal(copy.name, "save_as_2");
		assert.match(copy.events![`on_save_as_2_${suffix}`], /self\.ok_2, self\.save_as_2, self\.ok_3/);
		assert.equal(references(generate(), "save_as_2"), bound);
		assert.equal(references(generate(), "save_as"), bound);
	});
}

console.log(`Editing checks: ${passed}/${passed + failures.length} passed`);
for (const failure of failures) console.error(`  ✗ ${failure}`);
process.exit(failures.length > 0 ? 1 : 0);
