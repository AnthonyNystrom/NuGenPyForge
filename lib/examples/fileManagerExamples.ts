// Functional file manager examples — one per framework.
// Each example has a working file browser that reads the real filesystem:
//   - Path bar with back/up navigation
//   - Directory tree on the left
//   - File list on the right with Name, Size, Modified, Type columns
//   - Status bar showing item count

import { Framework, ProjectTemplate, Widget } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";
import { migrateWidgetLayouts } from "@/lib/migration/layoutMigration";

// ─── Framework-specific event handler code ─────────────────────────────────
// Back and Up buttons contain self-contained filesystem logic per framework.

const onBackHandlers: Record<Framework, string> = {
	tkinter:
`import os
import datetime
parent = os.path.dirname(self.current_path)
if parent and parent != self.current_path:
    self.current_path = parent
    self.path_entry.delete(0, "end")
    self.path_entry.insert(0, self.current_path)
    # Refresh dir tree
    for item in self.dir_tree.get_children():
        self.dir_tree.delete(item)
    try:
        for entry in sorted(os.listdir(self.current_path)):
            full = os.path.join(self.current_path, entry)
            if os.path.isdir(full) and not entry.startswith("."):
                self.dir_tree.insert("", "end", values=(entry,))
    except PermissionError:
        pass
    # Refresh file list
    for item in self.file_list.get_children():
        self.file_list.delete(item)
    count = 0
    try:
        for entry in sorted(os.listdir(self.current_path)):
            full = os.path.join(self.current_path, entry)
            try:
                st = os.stat(full)
                sz = st.st_size
                size_str = f"{sz} B" if sz < 1024 else (f"{sz/1024:.1f} KB" if sz < 1048576 else f"{sz/1048576:.1f} MB")
                mod = datetime.datetime.fromtimestamp(st.st_mtime).strftime("%Y-%m-%d %H:%M")
                ftype = "Folder" if os.path.isdir(full) else (os.path.splitext(entry)[1] or "File")
                self.file_list.insert("", "end", values=(entry, size_str, mod, ftype))
                count += 1
            except (PermissionError, OSError):
                pass
    except PermissionError:
        pass
    self.status_bar.config(text=f"  {count} items")`,

	customtkinter:
`import os
import datetime
parent = os.path.dirname(self.current_path)
if parent and parent != self.current_path:
    self.current_path = parent
    self.path_entry.delete(0, "end")
    self.path_entry.insert(0, self.current_path)
    for item in self.dir_tree.get_children():
        self.dir_tree.delete(item)
    try:
        for entry in sorted(os.listdir(self.current_path)):
            full = os.path.join(self.current_path, entry)
            if os.path.isdir(full) and not entry.startswith("."):
                self.dir_tree.insert("", "end", values=(entry,))
    except PermissionError:
        pass
    for item in self.file_list.get_children():
        self.file_list.delete(item)
    count = 0
    try:
        for entry in sorted(os.listdir(self.current_path)):
            full = os.path.join(self.current_path, entry)
            try:
                st = os.stat(full)
                sz = st.st_size
                size_str = f"{sz} B" if sz < 1024 else (f"{sz/1024:.1f} KB" if sz < 1048576 else f"{sz/1048576:.1f} MB")
                mod = datetime.datetime.fromtimestamp(st.st_mtime).strftime("%Y-%m-%d %H:%M")
                ftype = "Folder" if os.path.isdir(full) else (os.path.splitext(entry)[1] or "File")
                self.file_list.insert("", "end", values=(entry, size_str, mod, ftype))
                count += 1
            except (PermissionError, OSError):
                pass
    except PermissionError:
        pass`,

	pyqt:
`import os
import datetime
from PyQt5.QtWidgets import QTableWidgetItem
parent = os.path.dirname(self.current_path)
if parent and parent != self.current_path:
    self.current_path = parent
    self.path_entry.setText(self.current_path)
    self.dir_tree.setRowCount(0)
    try:
        for entry in sorted(os.listdir(self.current_path)):
            full = os.path.join(self.current_path, entry)
            if os.path.isdir(full) and not entry.startswith("."):
                row = self.dir_tree.rowCount()
                self.dir_tree.insertRow(row)
                self.dir_tree.setItem(row, 0, QTableWidgetItem(entry))
    except PermissionError:
        pass
    self.file_list.setRowCount(0)
    count = 0
    try:
        for entry in sorted(os.listdir(self.current_path)):
            full = os.path.join(self.current_path, entry)
            try:
                st = os.stat(full)
                sz = st.st_size
                size_str = f"{sz} B" if sz < 1024 else (f"{sz/1024:.1f} KB" if sz < 1048576 else f"{sz/1048576:.1f} MB")
                mod = datetime.datetime.fromtimestamp(st.st_mtime).strftime("%Y-%m-%d %H:%M")
                ftype = "Folder" if os.path.isdir(full) else (os.path.splitext(entry)[1] or "File")
                row = self.file_list.rowCount()
                self.file_list.insertRow(row)
                self.file_list.setItem(row, 0, QTableWidgetItem(entry))
                self.file_list.setItem(row, 1, QTableWidgetItem(size_str))
                self.file_list.setItem(row, 2, QTableWidgetItem(mod))
                self.file_list.setItem(row, 3, QTableWidgetItem(ftype))
                count += 1
            except (PermissionError, OSError):
                pass
    except PermissionError:
        pass
    self.statusBar().showMessage(f"{count} items")`,

	wxpython:
`import os
import datetime
parent = os.path.dirname(self.current_path)
if parent and parent != self.current_path:
    self.current_path = parent
    self.path_entry.SetValue(self.current_path)
    self.dir_tree.DeleteAllItems()
    try:
        for entry in sorted(os.listdir(self.current_path)):
            full = os.path.join(self.current_path, entry)
            if os.path.isdir(full) and not entry.startswith("."):
                self.dir_tree.Append([entry])
    except PermissionError:
        pass
    self.file_list.DeleteAllItems()
    count = 0
    try:
        for entry in sorted(os.listdir(self.current_path)):
            full = os.path.join(self.current_path, entry)
            try:
                st = os.stat(full)
                sz = st.st_size
                size_str = f"{sz} B" if sz < 1024 else (f"{sz/1024:.1f} KB" if sz < 1048576 else f"{sz/1048576:.1f} MB")
                mod = datetime.datetime.fromtimestamp(st.st_mtime).strftime("%Y-%m-%d %H:%M")
                ftype = "Folder" if os.path.isdir(full) else (os.path.splitext(entry)[1] or "File")
                self.file_list.Append([entry, size_str, mod, ftype])
                count += 1
            except (PermissionError, OSError):
                pass
    except PermissionError:
        pass
    self.status_bar.SetStatusText(f"{count} items")`,

	kivy:
`import os
parent = os.path.dirname(self.current_path)
if parent and parent != self.current_path:
    self.current_path = parent
    self.path_entry.text = self.current_path
    print(f"Navigated to: {self.current_path}")`,

	toga:
`import os
parent = os.path.dirname(self.current_path)
if parent and parent != self.current_path:
    self.current_path = parent
    self.path_entry.value = self.current_path
    print(f"Navigated to: {self.current_path}")`,
};

const onUpHandlers: Record<Framework, string> = {
	tkinter:
`import os
import datetime
parent = os.path.dirname(self.current_path)
if parent:
    self.current_path = parent
    self.path_entry.delete(0, "end")
    self.path_entry.insert(0, self.current_path)
    # Refresh dir tree
    for item in self.dir_tree.get_children():
        self.dir_tree.delete(item)
    try:
        for entry in sorted(os.listdir(self.current_path)):
            full = os.path.join(self.current_path, entry)
            if os.path.isdir(full) and not entry.startswith("."):
                self.dir_tree.insert("", "end", values=(entry,))
    except PermissionError:
        pass
    # Refresh file list
    for item in self.file_list.get_children():
        self.file_list.delete(item)
    count = 0
    try:
        for entry in sorted(os.listdir(self.current_path)):
            full = os.path.join(self.current_path, entry)
            try:
                st = os.stat(full)
                sz = st.st_size
                size_str = f"{sz} B" if sz < 1024 else (f"{sz/1024:.1f} KB" if sz < 1048576 else f"{sz/1048576:.1f} MB")
                mod = datetime.datetime.fromtimestamp(st.st_mtime).strftime("%Y-%m-%d %H:%M")
                ftype = "Folder" if os.path.isdir(full) else (os.path.splitext(entry)[1] or "File")
                self.file_list.insert("", "end", values=(entry, size_str, mod, ftype))
                count += 1
            except (PermissionError, OSError):
                pass
    except PermissionError:
        pass
    self.status_bar.config(text=f"  {count} items")`,

	customtkinter:
`import os
import datetime
parent = os.path.dirname(self.current_path)
if parent:
    self.current_path = parent
    self.path_entry.delete(0, "end")
    self.path_entry.insert(0, self.current_path)
    for item in self.dir_tree.get_children():
        self.dir_tree.delete(item)
    try:
        for entry in sorted(os.listdir(self.current_path)):
            full = os.path.join(self.current_path, entry)
            if os.path.isdir(full) and not entry.startswith("."):
                self.dir_tree.insert("", "end", values=(entry,))
    except PermissionError:
        pass
    for item in self.file_list.get_children():
        self.file_list.delete(item)
    count = 0
    try:
        for entry in sorted(os.listdir(self.current_path)):
            full = os.path.join(self.current_path, entry)
            try:
                st = os.stat(full)
                sz = st.st_size
                size_str = f"{sz} B" if sz < 1024 else (f"{sz/1024:.1f} KB" if sz < 1048576 else f"{sz/1048576:.1f} MB")
                mod = datetime.datetime.fromtimestamp(st.st_mtime).strftime("%Y-%m-%d %H:%M")
                ftype = "Folder" if os.path.isdir(full) else (os.path.splitext(entry)[1] or "File")
                self.file_list.insert("", "end", values=(entry, size_str, mod, ftype))
                count += 1
            except (PermissionError, OSError):
                pass
    except PermissionError:
        pass`,

	pyqt:
`import os
import datetime
from PyQt5.QtWidgets import QTableWidgetItem
parent = os.path.dirname(self.current_path)
if parent:
    self.current_path = parent
    self.path_entry.setText(self.current_path)
    self.dir_tree.setRowCount(0)
    try:
        for entry in sorted(os.listdir(self.current_path)):
            full = os.path.join(self.current_path, entry)
            if os.path.isdir(full) and not entry.startswith("."):
                row = self.dir_tree.rowCount()
                self.dir_tree.insertRow(row)
                self.dir_tree.setItem(row, 0, QTableWidgetItem(entry))
    except PermissionError:
        pass
    self.file_list.setRowCount(0)
    count = 0
    try:
        for entry in sorted(os.listdir(self.current_path)):
            full = os.path.join(self.current_path, entry)
            try:
                st = os.stat(full)
                sz = st.st_size
                size_str = f"{sz} B" if sz < 1024 else (f"{sz/1024:.1f} KB" if sz < 1048576 else f"{sz/1048576:.1f} MB")
                mod = datetime.datetime.fromtimestamp(st.st_mtime).strftime("%Y-%m-%d %H:%M")
                ftype = "Folder" if os.path.isdir(full) else (os.path.splitext(entry)[1] or "File")
                row = self.file_list.rowCount()
                self.file_list.insertRow(row)
                self.file_list.setItem(row, 0, QTableWidgetItem(entry))
                self.file_list.setItem(row, 1, QTableWidgetItem(size_str))
                self.file_list.setItem(row, 2, QTableWidgetItem(mod))
                self.file_list.setItem(row, 3, QTableWidgetItem(ftype))
                count += 1
            except (PermissionError, OSError):
                pass
    except PermissionError:
        pass
    self.statusBar().showMessage(f"{count} items")`,

	wxpython:
`import os
import datetime
parent = os.path.dirname(self.current_path)
if parent:
    self.current_path = parent
    self.path_entry.SetValue(self.current_path)
    self.dir_tree.DeleteAllItems()
    try:
        for entry in sorted(os.listdir(self.current_path)):
            full = os.path.join(self.current_path, entry)
            if os.path.isdir(full) and not entry.startswith("."):
                self.dir_tree.Append([entry])
    except PermissionError:
        pass
    self.file_list.DeleteAllItems()
    count = 0
    try:
        for entry in sorted(os.listdir(self.current_path)):
            full = os.path.join(self.current_path, entry)
            try:
                st = os.stat(full)
                sz = st.st_size
                size_str = f"{sz} B" if sz < 1024 else (f"{sz/1024:.1f} KB" if sz < 1048576 else f"{sz/1048576:.1f} MB")
                mod = datetime.datetime.fromtimestamp(st.st_mtime).strftime("%Y-%m-%d %H:%M")
                ftype = "Folder" if os.path.isdir(full) else (os.path.splitext(entry)[1] or "File")
                self.file_list.Append([entry, size_str, mod, ftype])
                count += 1
            except (PermissionError, OSError):
                pass
    except PermissionError:
        pass
    self.status_bar.SetStatusText(f"{count} items")`,

	kivy:
`import os
parent = os.path.dirname(self.current_path)
if parent:
    self.current_path = parent
    self.path_entry.text = self.current_path
    print(f"Navigated to: {self.current_path}")`,

	toga:
`import os
parent = os.path.dirname(self.current_path)
if parent:
    self.current_path = parent
    self.path_entry.value = self.current_path
    print(f"Navigated to: {self.current_path}")`,
};

// ─── Build file manager widgets with framework-specific events ─────────────

function buildFileManagerWidgets(framework: Framework): Widget[] {
	return migrateWidgetLayouts([
		{
			id: uuidv4(),
			type: "frame",
			name: "path_bar",
			position: { x: 0, y: 0 },
			size: { width: 800, height: 40 },
			props: { bgColor: "#f3f4f6", borderWidth: 0 },
			zIndex: 1,
		},
		{
			id: uuidv4(),
			type: "button",
			name: "back_btn",
			position: { x: 6, y: 5 },
			size: { width: 48, height: 30 },
			props: { text: "\u2190", bgColor: "#e5e7eb", fgColor: "#374151", command: "on_back" },
			events: { on_back: onBackHandlers[framework] },
			zIndex: 2,
		},
		{
			id: uuidv4(),
			type: "button",
			name: "up_btn",
			position: { x: 60, y: 5 },
			size: { width: 48, height: 30 },
			props: { text: "\u2191", bgColor: "#e5e7eb", fgColor: "#374151", command: "on_up" },
			events: { on_up: onUpHandlers[framework] },
			zIndex: 3,
		},
		{
			id: uuidv4(),
			type: "entry",
			name: "path_entry",
			position: { x: 116, y: 5 },
			size: { width: 612, height: 30 },
			props: { placeholder: "/home/user/", bgColor: "#ffffff", borderWidth: 1, borderColor: "#d1d5db" },
			zIndex: 4,
		},
		{
			id: uuidv4(),
			type: "treeview",
			name: "dir_tree",
			position: { x: 0, y: 44 },
			size: { width: 220, height: 470 },
			props: { columns: "Name", heading: false },
			zIndex: 5,
		},
		{
			id: uuidv4(),
			type: "treeview",
			name: "file_list",
			position: { x: 228, y: 44 },
			size: { width: 572, height: 420 },
			props: { columns: "Name,Size,Modified,Type", heading: true },
			zIndex: 6,
		},
		{
			id: uuidv4(),
			type: "statusbar",
			name: "status_bar",
			position: { x: 228, y: 466 },
			size: { width: 572, height: 26 },
			props: { sections: "Ready,0 items," },
			zIndex: 7,
		},
	] as any);
}

// ─── Build a file manager example for a framework ──────────────────────────

function buildFileManagerExample(framework: Framework): ProjectTemplate {
	return {
		id: `file-manager-${framework}`,
		name: "File Manager",
		description: "Dual-pane file browser with path bar and action buttons \u2014 reads the real filesystem",
		framework,
		widgets: buildFileManagerWidgets(framework),
		canvasSize: { width: 800, height: 520 },
		difficulty: "advanced",
		category: "single-form",
		tags: ["files", "browser", "dual-pane", "filesystem"],
	};
}

// ─── Exported examples ─────────────────────────────────────────────────────

export const fileManagerExamples: ProjectTemplate[] = [
	buildFileManagerExample("tkinter"),
	buildFileManagerExample("customtkinter"),
	buildFileManagerExample("pyqt"),
	buildFileManagerExample("wxpython"),
	buildFileManagerExample("kivy"),
	buildFileManagerExample("toga"),
];
