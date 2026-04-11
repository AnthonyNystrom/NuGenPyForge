// Multi-form example projects, one per framework.
// Each example has:
//   - MainWindow: a label + button that opens a SettingsDialog
//   - SettingsDialog: name and email fields, Save and Cancel buttons
//
// These examples double as verification that multi-form code generation
// works for all 6 frameworks.

import { Framework, ProjectTemplate, Widget, FormDefinition, FormWithWidgets } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";
import { migrateWidgetLayouts } from "@/lib/migration/layoutMigration";

// ─── Framework-specific event handler code ──────────────────────────────────
// Each framework uses its own idiomatic pattern to open a secondary form.

const openSettingsHandlers: Record<Framework, string> = {
	tkinter:
`# Open the settings dialog as a Toplevel window
dialog = SettingsDialog(self.root)
self.root.wait_window(dialog.root)`,

	customtkinter:
`# Open the settings dialog as a CTkToplevel
dialog = SettingsDialog(self)
dialog.grab_set()
self.wait_window(dialog)`,

	pyqt:
`# Open the settings dialog modally
dialog = SettingsDialog(self)
if dialog.exec_():
    print("Settings saved")`,

	kivy:
`# Open the settings popup
SettingsDialog().open()`,

	wxpython:
`# Open the settings dialog modally
dlg = SettingsDialog(self)
if dlg.ShowModal() == wx.ID_OK:
    print("Settings saved")
dlg.Destroy()`,

	toga:
`# Open the settings as a secondary toga.Window owned by this app
self._settings_dialog = SettingsDialog(self)`,
};

const saveSettingsHandlers: Record<Framework, string> = {
	tkinter:
`name = self.name_entry.get()
email = self.email_entry.get()
print(f"Saved: name={name}, email={email}")
self.root.destroy()`,

	customtkinter:
`name = self.name_entry.get()
email = self.email_entry.get()
print(f"Saved: name={name}, email={email}")
self.destroy()`,

	pyqt:
`name = self.name_entry.text()
email = self.email_entry.text()
print(f"Saved: name={name}, email={email}")
self.accept()`,

	kivy:
`name = self.name_entry.text
email = self.email_entry.text
print(f"Saved: name={name}, email={email}")
self.dismiss()`,

	wxpython:
`name = self.name_entry.GetValue()
email = self.email_entry.GetValue()
print(f"Saved: name={name}, email={email}")
self.EndModal(wx.ID_OK)`,

	toga:
`name = self.name_entry.value
email = self.email_entry.value
print(f"Saved: name={name}, email={email}")
self.window.close()`,
};

const cancelSettingsHandlers: Record<Framework, string> = {
	tkinter: `self.root.destroy()`,
	customtkinter: `self.destroy()`,
	pyqt: `self.reject()`,
	kivy: `self.dismiss()`,
	wxpython: `self.EndModal(wx.ID_CANCEL)`,
	toga: `self.window.close()`,
};

// ─── Main form widgets ──────────────────────────────────────────────────────

function buildMainFormWidgets(framework: Framework): Widget[] {
	return migrateWidgetLayouts([
		{
			id: uuidv4(),
			type: "label",
			name: "title_label",
			position: { x: 30, y: 30 },
			size: { width: 240, height: 30 },
			props: {
				text: "Multi-Form Example",
				fontSize: 18,
				fontWeight: "bold",
				fgColor: "#1f2937",
				bgColor: "transparent",
			},
			zIndex: 1,
		},
		{
			id: uuidv4(),
			type: "label",
			name: "info_label",
			position: { x: 30, y: 70 },
			size: { width: 240, height: 60 },
			props: {
				text: "Click the button below to open the settings dialog (a secondary form).",
				fgColor: "#374151",
				bgColor: "transparent",
			},
			zIndex: 2,
		},
		{
			id: uuidv4(),
			type: "button",
			name: "open_settings_button",
			position: { x: 30, y: 150 },
			size: { width: 240, height: 40 },
			props: {
				text: "Open Settings",
				bgColor: "#3b82f6",
				fgColor: "#ffffff",
			},
			events: {
				on_open_settings_button_click: openSettingsHandlers[framework],
			},
			zIndex: 3,
		},
	] as any);
}

// ─── Settings dialog widgets ────────────────────────────────────────────────

function buildSettingsFormWidgets(framework: Framework): Widget[] {
	return migrateWidgetLayouts([
		{
			id: uuidv4(),
			type: "label",
			name: "settings_title",
			position: { x: 20, y: 20 },
			size: { width: 310, height: 28 },
			props: {
				text: "Settings",
				fontSize: 16,
				fontWeight: "bold",
				fgColor: "#1f2937",
				bgColor: "transparent",
			},
			zIndex: 1,
		},
		{
			id: uuidv4(),
			type: "label",
			name: "name_label",
			position: { x: 20, y: 60 },
			size: { width: 80, height: 24 },
			props: { text: "Name:", fgColor: "#374151", bgColor: "transparent" },
			zIndex: 2,
		},
		{
			id: uuidv4(),
			type: "entry",
			name: "name_entry",
			position: { x: 110, y: 60 },
			size: { width: 220, height: 28 },
			props: {
				placeholder: "Your name",
				bgColor: "#ffffff",
				borderWidth: 1,
				borderColor: "#d1d5db",
			},
			zIndex: 3,
		},
		{
			id: uuidv4(),
			type: "label",
			name: "email_label",
			position: { x: 20, y: 100 },
			size: { width: 80, height: 24 },
			props: { text: "Email:", fgColor: "#374151", bgColor: "transparent" },
			zIndex: 4,
		},
		{
			id: uuidv4(),
			type: "entry",
			name: "email_entry",
			position: { x: 110, y: 100 },
			size: { width: 220, height: 28 },
			props: {
				placeholder: "you@example.com",
				bgColor: "#ffffff",
				borderWidth: 1,
				borderColor: "#d1d5db",
			},
			zIndex: 5,
		},
		{
			id: uuidv4(),
			type: "button",
			name: "save_button",
			position: { x: 110, y: 160 },
			size: { width: 100, height: 36 },
			props: {
				text: "Save",
				bgColor: "#10b981",
				fgColor: "#ffffff",
			},
			events: {
				on_save_button_click: saveSettingsHandlers[framework],
			},
			zIndex: 6,
		},
		{
			id: uuidv4(),
			type: "button",
			name: "cancel_button",
			position: { x: 230, y: 160 },
			size: { width: 100, height: 36 },
			props: {
				text: "Cancel",
				bgColor: "#6b7280",
				fgColor: "#ffffff",
			},
			events: {
				on_cancel_button_click: cancelSettingsHandlers[framework],
			},
			zIndex: 7,
		},
	] as any);
}

// ─── Build a complete multi-form example ────────────────────────────────────

function buildExample(framework: Framework, label: string): ProjectTemplate {
	const mainForm: FormDefinition = {
		id: uuidv4(),
		name: "MainWindow",
		className: "MainWindow",
		isMain: true,
		canvasSize: { width: 300, height: 220 },
		pyFileName: "main.py",
	};

	const settingsForm: FormDefinition = {
		id: uuidv4(),
		name: "SettingsDialog",
		className: "SettingsDialog",
		isMain: false,
		canvasSize: { width: 350, height: 220 },
		pyFileName: "settings_dialog.py",
	};

	const forms: FormWithWidgets[] = [
		{ form: mainForm, widgets: buildMainFormWidgets(framework) },
		{ form: settingsForm, widgets: buildSettingsFormWidgets(framework) },
	];

	return {
		id: `${framework}-multi-form-settings`,
		name: `${label} — Multi-Form Example`,
		description: `A main window with a button that opens a SettingsDialog. Demonstrates how secondary forms work in ${label}, including cross-form imports and event-driven dialog opening.`,
		framework,
		widgets: [], // unused for multi-form templates
		canvasSize: { width: 300, height: 220 },
		forms,
		difficulty: "intermediate",
		category: "multi-form",
		tags: ["multi-form", "dialogs", "events"],
	};
}

// ─── Exported examples ──────────────────────────────────────────────────────

export const multiFormExamples: ProjectTemplate[] = [
	buildExample("tkinter", "Tkinter"),
	buildExample("customtkinter", "CustomTkinter"),
	buildExample("pyqt", "PyQt5"),
	buildExample("kivy", "Kivy"),
	buildExample("wxpython", "wxPython"),
	buildExample("toga", "Toga"),
];
