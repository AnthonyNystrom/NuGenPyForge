/**
 * Pre-built event handler templates for common UI patterns
 * Makes it easier to wire up widgets with minimal code
 */

import type { Framework } from "@/lib/types";

export interface EventHandler {
	id: string;
	name: string;
	description: string;
	category: "form" | "data" | "navigation" | "validation" | "utility";
	applicableWidgets: string[]; // Widget types this handler works with
	pythonCode: string; // Tkinter code, also used by frameworks without an entry below
	frameworkCode?: Partial<Record<Framework, string>>;
}

export const EVENT_HANDLERS: EventHandler[] = [
	// Form Validation
	{
		id: "validate-email",
		name: "Validate Email",
		description: "Validates email format in an entry field",
		category: "validation",
		applicableWidgets: ["entry"],
		pythonCode: `def validate_email(self, email):
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def on_{widget}_validate(self):
    """Validate email entry"""
    email = self.{widget}.get()
    if self.validate_email(email):
        messagebox.showinfo("Valid", "Email is valid!")
    else:
        messagebox.showerror("Invalid", "Please enter a valid email address")`,
		frameworkCode: {
			tkinter: `def validate_email(self, email):
    """Validate email format"""
    import re
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def on_{widget}_validate(self):
    """Validate email entry"""
    from tkinter import messagebox
    email = self.{widget}.get()
    if self.validate_email(email):
        messagebox.showinfo("Valid", "Email is valid!")
    else:
        messagebox.showerror("Invalid", "Please enter a valid email address")`,
			customtkinter: `def validate_email(self, email):
    """Validate email format"""
    import re
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def on_{widget}_validate(self):
    """Validate email entry"""
    from tkinter import messagebox
    email = self.{widget}.get()
    if self.validate_email(email):
        messagebox.showinfo("Valid", "Email is valid!")
    else:
        messagebox.showerror("Invalid", "Please enter a valid email address")`,
			pyqt: `def validate_email(self, email):
    """Validate email format"""
    import re
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def on_{widget}_validate(self):
    """Validate email entry"""
    from PyQt5.QtWidgets import QMessageBox
    email = self.{widget}.text()
    if self.validate_email(email):
        QMessageBox.information(self, "Valid", "Email is valid!")
    else:
        QMessageBox.critical(self, "Invalid", "Please enter a valid email address")`,
			toga: `def validate_email(self, email):
    """Validate email format"""
    import re
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

async def on_{widget}_validate(self, widget):
    """Validate email entry"""
    email = self.{widget}.value
    if self.validate_email(email):
        await self.main_window.dialog(toga.InfoDialog("Valid", "Email is valid!"))
    else:
        await self.main_window.dialog(toga.ErrorDialog("Invalid", "Please enter a valid email address"))`,
			wxpython: `def validate_email(self, email):
    """Validate email format"""
    import re
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def on_{widget}_validate(self, event):
    """Validate email entry"""
    import wx
    email = self.{widget}.GetValue()
    if self.validate_email(email):
        wx.MessageBox("Email is valid!", "Valid", wx.OK | wx.ICON_INFORMATION)
    else:
        wx.MessageBox("Please enter a valid email address", "Invalid", wx.OK | wx.ICON_ERROR)`,
			kivy: `def validate_email(self, email):
    """Validate email format"""
    import re
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def on_{widget}_validate(self, instance, *args):
    """Validate email entry"""
    from kivy.uix.popup import Popup
    from kivy.uix.label import Label
    email = self.{widget}.text
    if self.validate_email(email):
        popup = Popup(title="Valid", content=Label(text="Email is valid!"), size_hint=(0.6, 0.3))
        popup.open()
    else:
        popup = Popup(title="Invalid", content=Label(text="Please enter a valid email address"), size_hint=(0.6, 0.3))
        popup.open()`,
		},
	},

	{
		id: "validate-required",
		name: "Require Field",
		description: "Ensures a field is not empty",
		category: "validation",
		applicableWidgets: ["entry", "textarea", "text"],
		pythonCode: `def on_{widget}_validate(self):
    """Check if field is not empty"""
    value = self.{widget}.get()
    if not value or not value.strip():
        messagebox.showwarning("Required", "This field is required")
        return False
    return True`,
		frameworkCode: {
			tkinter: `def on_{widget}_validate(self):
    """Check if field is not empty"""
    from tkinter import messagebox
    value = self.{widget}.get("1.0", "end") if isinstance(self.{widget}, tk.Text) else self.{widget}.get()
    if not value or not value.strip():
        messagebox.showwarning("Required", "This field is required")
        return False
    return True`,
			customtkinter: `def on_{widget}_validate(self):
    """Check if field is not empty"""
    from tkinter import messagebox
    value = self.{widget}.get("1.0", "end") if isinstance(self.{widget}, ctk.CTkTextbox) else self.{widget}.get()
    if not value or not value.strip():
        messagebox.showwarning("Required", "This field is required")
        return False
    return True`,
			pyqt: `def on_{widget}_validate(self):
    """Check if field is not empty"""
    from PyQt5.QtWidgets import QMessageBox
    value = self.{widget}.toPlainText() if isinstance(self.{widget}, QTextEdit) else self.{widget}.text()
    if not value or not value.strip():
        QMessageBox.warning(self, "Required", "This field is required")
        return False
    return True`,
			toga: `async def on_{widget}_validate(self, widget):
    """Check if field is not empty"""
    value = self.{widget}.value
    if not value or not value.strip():
        await self.main_window.dialog(toga.InfoDialog("Required", "This field is required"))
        return False
    return True`,
			wxpython: `def on_{widget}_validate(self, event):
    """Check if field is not empty"""
    import wx
    value = self.{widget}.GetValue()
    if not value or not value.strip():
        wx.MessageBox("This field is required", "Required", wx.OK | wx.ICON_WARNING)
        return False
    return True`,
			kivy: `def on_{widget}_validate(self, instance, *args):
    """Check if field is not empty"""
    from kivy.uix.popup import Popup
    from kivy.uix.label import Label
    value = self.{widget}.text
    if not value or not value.strip():
        popup = Popup(title="Required", content=Label(text="This field is required"), size_hint=(0.6, 0.3))
        popup.open()
        return False
    return True`,
		},
	},

	{
		id: "validate-number",
		name: "Validate Number",
		description: "Validates numeric input with optional range",
		category: "validation",
		applicableWidgets: ["entry", "spinbox"],
		pythonCode: `def on_{widget}_validate(self, min_val=None, max_val=None):
    """Validate numeric input"""
    try:
        value = float(self.{widget}.get())
        if min_val is not None and value < min_val:
            messagebox.showerror("Invalid", f"Value must be at least {min_val}")
            return False
        if max_val is not None and value > max_val:
            messagebox.showerror("Invalid", f"Value must be at most {max_val}")
            return False
        return True
    except ValueError:
        messagebox.showerror("Invalid", "Please enter a valid number")
        return False`,
		frameworkCode: {
			tkinter: `def on_{widget}_validate(self):
    """Validate numeric input"""
    min_val, max_val = 0, 100  # The allowed range, None for no limit
    from tkinter import messagebox
    try:
        value = float(self.{widget}.get())
        if min_val is not None and value < min_val:
            messagebox.showerror("Invalid", f"Value must be at least {min_val}")
            return False
        if max_val is not None and value > max_val:
            messagebox.showerror("Invalid", f"Value must be at most {max_val}")
            return False
        return True
    except ValueError:
        messagebox.showerror("Invalid", "Please enter a valid number")
        return False`,
			customtkinter: `def on_{widget}_validate(self):
    """Validate numeric input"""
    min_val, max_val = 0, 100  # The allowed range, None for no limit
    from tkinter import messagebox
    try:
        value = float(self.{widget}.get())
        if min_val is not None and value < min_val:
            messagebox.showerror("Invalid", f"Value must be at least {min_val}")
            return False
        if max_val is not None and value > max_val:
            messagebox.showerror("Invalid", f"Value must be at most {max_val}")
            return False
        return True
    except ValueError:
        messagebox.showerror("Invalid", "Please enter a valid number")
        return False`,
			pyqt: `def on_{widget}_validate(self):
    """Validate numeric input"""
    min_val, max_val = 0, 100  # The allowed range, None for no limit
    from PyQt5.QtWidgets import QMessageBox
    try:
        value = float(self.{widget}.text())
        if min_val is not None and value < min_val:
            QMessageBox.critical(self, "Invalid", f"Value must be at least {min_val}")
            return False
        if max_val is not None and value > max_val:
            QMessageBox.critical(self, "Invalid", f"Value must be at most {max_val}")
            return False
        return True
    except ValueError:
        QMessageBox.critical(self, "Invalid", "Please enter a valid number")
        return False`,
			toga: `async def on_{widget}_validate(self, widget, min_val=None, max_val=None):
    """Validate numeric input"""
    try:
        value = float(self.{widget}.value)
        if min_val is not None and value < min_val:
            await self.main_window.dialog(toga.ErrorDialog("Invalid", f"Value must be at least {min_val}"))
            return False
        if max_val is not None and value > max_val:
            await self.main_window.dialog(toga.ErrorDialog("Invalid", f"Value must be at most {max_val}"))
            return False
        return True
    except ValueError:
        await self.main_window.dialog(toga.ErrorDialog("Invalid", "Please enter a valid number"))
        return False`,
			wxpython: `def on_{widget}_validate(self, event, min_val=None, max_val=None):
    """Validate numeric input"""
    import wx
    try:
        value = float(self.{widget}.GetValue())
        if min_val is not None and value < min_val:
            wx.MessageBox(f"Value must be at least {min_val}", "Invalid", wx.OK | wx.ICON_ERROR)
            return False
        if max_val is not None and value > max_val:
            wx.MessageBox(f"Value must be at most {max_val}", "Invalid", wx.OK | wx.ICON_ERROR)
            return False
        return True
    except ValueError:
        wx.MessageBox("Please enter a valid number", "Invalid", wx.OK | wx.ICON_ERROR)
        return False`,
			kivy: `def on_{widget}_validate(self, instance, *args, min_val=None, max_val=None):
    """Validate numeric input"""
    from kivy.uix.popup import Popup
    from kivy.uix.label import Label
    try:
        value = float(self.{widget}.text)
        if min_val is not None and value < min_val:
            popup = Popup(title="Invalid", content=Label(text=f"Value must be at least {min_val}"), size_hint=(0.6, 0.3))
            popup.open()
            return False
        if max_val is not None and value > max_val:
            popup = Popup(title="Invalid", content=Label(text=f"Value must be at most {max_val}"), size_hint=(0.6, 0.3))
            popup.open()
            return False
        return True
    except ValueError:
        popup = Popup(title="Invalid", content=Label(text="Please enter a valid number"), size_hint=(0.6, 0.3))
        popup.open()
        return False`,
		},
	},

	// Form Submission
	{
		id: "submit-form",
		name: "Submit Form",
		description: "Collects form data and validates before submission",
		category: "form",
		applicableWidgets: ["button"],
		pythonCode: `def on_{widget}_click(self):
    """Submit form data"""
    # Collect form data
    data = {
        # Add your form fields here
        # 'field_name': self.field_widget.get(),
    }

    # Validate required fields
    for field, value in data.items():
        if not value or not str(value).strip():
            messagebox.showwarning("Required", f"{field} is required")
            return

    # Process submission
    try:
        # TODO: Add your submission logic here
        print("Form data:", data)
        messagebox.showinfo("Success", "Form submitted successfully!")
    except Exception as e:
        messagebox.showerror("Error", f"Submission failed: {str(e)}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_click(self):
    """Submit form data"""
    from tkinter import messagebox
    # Collect form data
    data = {
        # Add your form fields here
        # 'field_name': self.field_widget.get(),
    }

    # Validate required fields
    for field, value in data.items():
        if not value or not str(value).strip():
            messagebox.showwarning("Required", f"{field} is required")
            return

    # Process submission
    try:
        # TODO: Add your submission logic here
        print("Form data:", data)
        messagebox.showinfo("Success", "Form submitted successfully!")
    except Exception as e:
        messagebox.showerror("Error", f"Submission failed: {str(e)}")`,
			customtkinter: `def on_{widget}_click(self):
    """Submit form data"""
    from tkinter import messagebox
    # Collect form data
    data = {
        # Add your form fields here
        # 'field_name': self.field_widget.get(),
    }

    # Validate required fields
    for field, value in data.items():
        if not value or not str(value).strip():
            messagebox.showwarning("Required", f"{field} is required")
            return

    # Process submission
    try:
        # TODO: Add your submission logic here
        print("Form data:", data)
        messagebox.showinfo("Success", "Form submitted successfully!")
    except Exception as e:
        messagebox.showerror("Error", f"Submission failed: {str(e)}")`,
			pyqt: `def on_{widget}_click(self):
    """Submit form data"""
    from PyQt5.QtWidgets import QMessageBox
    # Collect form data
    data = {
        # Add your form fields here
        # 'field_name': self.field_widget.text(),
    }

    # Validate required fields
    for field, value in data.items():
        if not value or not str(value).strip():
            QMessageBox.warning(self, "Required", f"{field} is required")
            return

    # Process submission
    try:
        # TODO: Add your submission logic here
        print("Form data:", data)
        QMessageBox.information(self, "Success", "Form submitted successfully!")
    except Exception as e:
        QMessageBox.critical(self, "Error", f"Submission failed: {str(e)}")`,
			toga: `async def on_{widget}_press(self, widget):
    """Submit form data"""
    # Collect form data
    data = {
        # Add your form fields here
        # 'field_name': self.field_widget.value,
    }

    # Validate required fields
    for field, value in data.items():
        if not value or not str(value).strip():
            await self.main_window.dialog(toga.InfoDialog("Required", f"{field} is required"))
            return

    # Process submission
    try:
        # TODO: Add your submission logic here
        print("Form data:", data)
        await self.main_window.dialog(toga.InfoDialog("Success", "Form submitted successfully!"))
    except Exception as e:
        await self.main_window.dialog(toga.ErrorDialog("Error", f"Submission failed: {str(e)}"))`,
			wxpython: `def on_{widget}_click(self, event):
    """Submit form data"""
    import wx
    # Collect form data
    data = {
        # Add your form fields here
        # 'field_name': self.field_widget.GetValue(),
    }

    # Validate required fields
    for field, value in data.items():
        if not value or not str(value).strip():
            wx.MessageBox(f"{field} is required", "Required", wx.OK | wx.ICON_WARNING)
            return

    # Process submission
    try:
        # TODO: Add your submission logic here
        print("Form data:", data)
        wx.MessageBox("Form submitted successfully!", "Success", wx.OK | wx.ICON_INFORMATION)
    except Exception as e:
        wx.MessageBox(f"Submission failed: {str(e)}", "Error", wx.OK | wx.ICON_ERROR)`,
			kivy: `def on_{widget}_click(self, instance, *args):
    """Submit form data"""
    from kivy.uix.popup import Popup
    from kivy.uix.label import Label
    # Collect form data
    data = {
        # Add your form fields here
        # 'field_name': self.field_widget.text,
    }

    # Validate required fields
    for field, value in data.items():
        if not value or not str(value).strip():
            popup = Popup(title="Required", content=Label(text=f"{field} is required"), size_hint=(0.6, 0.3))
            popup.open()
            return

    # Process submission
    try:
        # TODO: Add your submission logic here
        print("Form data:", data)
        popup = Popup(title="Success", content=Label(text="Form submitted successfully!"), size_hint=(0.6, 0.3))
        popup.open()
    except Exception as e:
        popup = Popup(title="Error", content=Label(text=f"Submission failed: {str(e)}"), size_hint=(0.6, 0.3))
        popup.open()`,
		},
	},

	{
		id: "clear-form",
		name: "Clear Form",
		description: "Clears all form fields",
		category: "form",
		applicableWidgets: ["button"],
		pythonCode: `def on_{widget}_click(self):
    """Clear all form fields"""
    # Clear entry widgets
    for widget in [self.{widget}]:  # Add your entry widgets here
        if hasattr(widget, 'delete'):
            widget.delete(0, tk.END)

    # Reset checkboxes
    for var in []:  # Add your BooleanVar variables here
        var.set(False)

    # Reset comboboxes
    for combo in []:  # Add your combobox widgets here
        combo.set('')`,
		frameworkCode: {
			tkinter: `def on_{widget}_click(self):
    """Clear all form fields"""
    import tkinter as tk
    # Clear entry widgets
    for widget in []:  # Add your entry widgets here
        if hasattr(widget, 'delete'):
            widget.delete(0, tk.END)

    # Reset checkboxes
    for var in []:  # Add your BooleanVar variables here
        var.set(False)

    # Reset comboboxes
    for combo in []:  # Add your combobox widgets here
        combo.set('')`,
			customtkinter: `def on_{widget}_click(self):
    """Clear all form fields"""
    # Clear entry widgets
    for widget in []:  # Add your entry widgets here
        if hasattr(widget, 'delete'):
            widget.delete(0, 'end')

    # Reset checkboxes
    for checkbox in []:  # Add your checkbox widgets here
        checkbox.deselect()

    # Reset comboboxes
    for combo in []:  # Add your combobox widgets here
        combo.set('')`,
			pyqt: `def on_{widget}_click(self):
    """Clear all form fields"""
    # Clear entry widgets
    for widget in []:  # Add your QLineEdit widgets here
        widget.clear()

    # Reset checkboxes
    for checkbox in []:  # Add your QCheckBox widgets here
        checkbox.setChecked(False)

    # Reset comboboxes
    for combo in []:  # Add your QComboBox widgets here
        combo.setCurrentIndex(-1)`,
			toga: `def on_{widget}_press(self, widget):
    """Clear all form fields"""
    # Clear entry widgets
    for widget in []:  # Add your TextInput widgets here
        widget.value = ''

    # Reset checkboxes
    for checkbox in []:  # Add your Switch widgets here
        checkbox.value = False

    # Reset comboboxes
    for combo in []:  # Add your Selection widgets here
        combo.value = None`,
			wxpython: `def on_{widget}_click(self, event):
    """Clear all form fields"""
    # Clear entry widgets
    for widget in []:  # Add your TextCtrl widgets here
        widget.Clear()

    # Reset checkboxes
    for checkbox in []:  # Add your CheckBox widgets here
        checkbox.SetValue(False)

    # Reset comboboxes
    for combo in []:  # Add your ComboBox widgets here
        combo.SetValue('')`,
			kivy: `def on_{widget}_click(self, instance, *args):
    """Clear all form fields"""
    # Clear TextInput widgets
    for widget in []:  # Add your TextInput widgets here
        widget.text = ''

    # Reset CheckBox widgets
    for checkbox in []:  # Add your CheckBox widgets here
        checkbox.active = False

    # Reset Spinner widgets
    for spinner in []:  # Add your Spinner widgets here
        spinner.text = ''`,
		},
	},

	// Data Operations
	{
		id: "load-data",
		name: "Load Data to Table",
		description: "Loads data into a treeview table",
		category: "data",
		applicableWidgets: ["treeview", "table"],
		pythonCode: `def load_{widget}_data(self, data):
    """Load data into treeview"""
    # Clear existing items
    for item in self.{widget}.get_children():
        self.{widget}.delete(item)

    # Insert new data
    for row in data:
        self.{widget}.insert('', 'end', values=row)

def on_{widget}_load(self):
    """Load sample data"""
    sample_data = [
        ('Item 1', 'Value 1', 'Status 1'),
        ('Item 2', 'Value 2', 'Status 2'),
        ('Item 3', 'Value 3', 'Status 3'),
    ]
    self.load_{widget}_data(sample_data)`,
		frameworkCode: {
			tkinter: `def load_{widget}_data(self, data):
    """Load data into treeview"""
    # Clear existing items
    for item in self.{widget}.get_children():
        self.{widget}.delete(item)

    # Insert new data
    for row in data:
        self.{widget}.insert('', 'end', values=row)

def on_{widget}_load(self):
    """Load sample data"""
    sample_data = [
        ('Item 1', 'Value 1', 'Status 1'),
        ('Item 2', 'Value 2', 'Status 2'),
        ('Item 3', 'Value 3', 'Status 3'),
    ]
    self.load_{widget}_data(sample_data)`,
			customtkinter: `def load_{widget}_data(self, data):
    """Load data into treeview"""
    # Clear existing items
    for item in self.{widget}.get_children():
        self.{widget}.delete(item)

    # Insert new data
    for row in data:
        self.{widget}.insert('', 'end', values=row)

def on_{widget}_load(self):
    """Load sample data"""
    sample_data = [
        ('Item 1', 'Value 1', 'Status 1'),
        ('Item 2', 'Value 2', 'Status 2'),
        ('Item 3', 'Value 3', 'Status 3'),
    ]
    self.load_{widget}_data(sample_data)`,
			pyqt: `def load_{widget}_data(self, data):
    """Load data into table"""
    if isinstance(self.{widget}, QTreeWidget):
        self.{widget}.clear()
        for row in data:
            QTreeWidgetItem(self.{widget}, [str(value) for value in row])
        return

    self.{widget}.setRowCount(len(data))
    for row_index, row in enumerate(data):
        for col_index, value in enumerate(row):
            self.{widget}.setItem(row_index, col_index, QTableWidgetItem(str(value)))

def on_{widget}_load(self):
    """Load sample data"""
    sample_data = [
        ('Item 1', 'Value 1', 'Status 1'),
        ('Item 2', 'Value 2', 'Status 2'),
        ('Item 3', 'Value 3', 'Status 3'),
    ]
    self.load_{widget}_data(sample_data)`,
			toga: `def load_{widget}_data(self, data):
    """Load data into table"""
    # Clear and reload data source
    self.{widget}.data = data

def on_{widget}_load(self, widget):
    """Load sample data"""
    if getattr(self, "{widget}_is_loading", False):
        return  # new rows change the selection, which can call this again
    sample_data = [
        ('Item 1', 'Value 1', 'Status 1'),
        ('Item 2', 'Value 2', 'Status 2'),
        ('Item 3', 'Value 3', 'Status 3'),
    ]
    self.{widget}_is_loading = True
    self.load_{widget}_data(sample_data)
    self.{widget}_is_loading = False`,
			wxpython: `def load_{widget}_data(self, data):
    """Replace the rows of the table or tree"""
    if isinstance(self.{widget}, wx.TreeCtrl):
        root = self.{widget}.GetRootItem()
        self.{widget}.DeleteChildren(root)
        for row in data:
            self.{widget}.AppendItem(root, " | ".join(str(value) for value in row))
        return
    if self.{widget}.GetNumberRows() > 0:
        self.{widget}.DeleteRows(0, self.{widget}.GetNumberRows())
    for row_index, row in enumerate(data):
        self.{widget}.AppendRows(1)
        for col_index, value in enumerate(row):
            self.{widget}.SetCellValue(row_index, col_index, str(value))

def on_{widget}_load(self, event):
    """Load sample data"""
    sample_data = [
        ('Item 1', 'Value 1', 'Status 1'),
        ('Item 2', 'Value 2', 'Status 2'),
        ('Item 3', 'Value 3', 'Status 3'),
    ]
    self.load_{widget}_data(sample_data)`,
			kivy: `def load_{widget}_data(self, data):
    """Replace the rows of the table or tree"""
    from kivy.uix.label import Label
    from kivy.uix.treeview import TreeView, TreeViewLabel
    if isinstance(self.{widget}, TreeView):
        for node in list(self.{widget}.iterate_all_nodes()):
            if node is not self.{widget}.root:
                self.{widget}.remove_node(node)
        for row in data:
            self.{widget}.add_node(TreeViewLabel(text=" | ".join(str(value) for value in row)))
        return

    headings = self.{widget}.children[::-1][:self.{widget}.cols]  # Kivy lists the newest first
    self.{widget}.clear_widgets()
    for heading in headings:
        self.{widget}.add_widget(heading)
    for row in data:
        for value in row[:self.{widget}.cols]:
            self.{widget}.add_widget(Label(text=str(value), color=headings[0].color))

def on_{widget}_load(self, instance, touch=None):
    """Load sample data"""
    if hasattr(touch, "pos") and not instance.collide_point(*touch.pos):
        return  # Kivy reports taps anywhere in the window
    sample_data = [
        ('Item 1', 'Value 1', 'Status 1'),
        ('Item 2', 'Value 2', 'Status 2'),
        ('Item 3', 'Value 3', 'Status 3'),
    ]
    self.load_{widget}_data(sample_data)`,
		},
	},

	{
		id: "search-filter",
		name: "Search/Filter Data",
		description: "Filters table data based on search input",
		category: "data",
		applicableWidgets: ["entry"],
		pythonCode: `def on_{widget}_search(self, event=None):
    """Filter data based on search term"""
    search_term = self.{widget}.get().lower()

    # Get the treeview widget (update with your treeview name)
    treeview = self.data_table  # Change to your treeview name

    # Clear current view
    for item in treeview.get_children():
        treeview.delete(item)

    # Filter and display matching items
    for row in self._original_data:  # Store original data in self._original_data
        if any(search_term in str(cell).lower() for cell in row):
            treeview.insert('', 'end', values=row)`,
		frameworkCode: {
			tkinter: `def on_{widget}_search(self, event=None):
    """Show only the table rows that contain the search term"""
    table = getattr(self, "data_table", None)  # Change "data_table" to your table's name
    if table is None:
        print('There is no table named "data_table"')
        return

    # Remember all rows the first time, so that they come back
    if not hasattr(self, "all_rows"):
        self.all_rows = [table.item(item)["values"] for item in table.get_children()]

    search_term = self.{widget}.get().lower()
    table.delete(*table.get_children())
    for row in self.all_rows:
        if any(search_term in str(cell).lower() for cell in row):
            table.insert("", "end", values=row)`,
			customtkinter: `def on_{widget}_search(self, event=None):
    """Show only the table rows that contain the search term"""
    table = getattr(self, "data_table", None)  # Change "data_table" to your table's name
    if table is None:
        print('There is no table named "data_table"')
        return

    # Remember all rows the first time, so that they come back
    if not hasattr(self, "all_rows"):
        self.all_rows = [table.item(item)["values"] for item in table.get_children()]

    search_term = self.{widget}.get().lower()
    table.delete(*table.get_children())
    for row in self.all_rows:
        if any(search_term in str(cell).lower() for cell in row):
            table.insert("", "end", values=row)`,
			pyqt: `def on_{widget}_search(self, text=None):
    """Show only the table rows that contain the search term"""
    table = getattr(self, "data_table", None)  # Change "data_table" to your table's name
    if table is None:
        print('There is no table named "data_table"')
        return

    search_term = self.{widget}.text().lower()
    for row in range(table.rowCount()):
        cells = [table.item(row, col) for col in range(table.columnCount())]
        match = any(cell and search_term in cell.text().lower() for cell in cells)
        table.setRowHidden(row, bool(search_term) and not match)`,
			toga: `def on_{widget}_search(self, widget):
    """Show only the table rows that contain the search term"""
    table = getattr(self, "data_table", None)  # Change "data_table" to your table's name
    if table is None:
        print('There is no table named "data_table"')
        return

    # Remember all rows the first time, so that they come back
    if not hasattr(self, "all_rows"):
        # Toga 0.6 has columns instead of accessors
        names = getattr(table, "accessors", None) or [column.accessor for column in table.columns]
        self.all_rows = [[getattr(row, name) for name in names] for row in table.data]

    search_term = self.{widget}.value.lower()
    table.data = [row for row in self.all_rows if any(search_term in str(cell).lower() for cell in row)]`,
			wxpython: `def on_{widget}_search(self, event):
    """Show only the table rows that contain the search term"""
    grid = getattr(self, "data_table", None)  # Change "data_table" to your table's name
    if grid is None:
        print('There is no table named "data_table"')
        return

    search_term = self.{widget}.GetValue().lower()
    for row in range(grid.GetNumberRows()):
        cells = [grid.GetCellValue(row, col).lower() for col in range(grid.GetNumberCols())]
        if any(search_term in cell for cell in cells):
            grid.ShowRow(row)
        else:
            grid.HideRow(row)`,
			kivy: `def on_{widget}_search(self, instance, *args):
    """Show only the table rows that contain the search term"""
    table = getattr(self, "data_table", None)  # Change "data_table" to your table's name
    if table is None:
        print('There is no table named "data_table"')
        return

    # Remember all cells the first time, so that they come back
    if not hasattr(self, "all_cells"):
        self.all_cells = table.children[::-1]  # Kivy lists the newest first

    search_term = self.{widget}.text.lower()
    table.clear_widgets()
    for start in range(0, len(self.all_cells), table.cols):
        row = self.all_cells[start:start + table.cols]
        is_heading = start == 0
        if is_heading or any(search_term in cell.text.lower() for cell in row):
            for cell in row:
                table.add_widget(cell)`,
		},
	},

	{
		id: "export-csv",
		name: "Export to CSV",
		description: "Exports table data to CSV file",
		category: "data",
		applicableWidgets: ["button"],
		pythonCode: `def on_{widget}_click(self):
    """Export data to CSV"""
    from tkinter import filedialog

    # Get treeview widget (update with your treeview name)
    treeview = self.data_table  # Change to your treeview name

    # Ask for file location
    filename = filedialog.asksaveasfilename(
        defaultextension=".csv",
        filetypes=[("CSV files", "*.csv"), ("All files", "*.*")]
    )

    if filename:
        try:
            with open(filename, 'w', newline='') as f:
                writer = csv.writer(f)

                # Write headers
                headers = [treeview.heading(col)['text'] for col in treeview['columns']]
                writer.writerow(headers)

                # Write data
                for item in treeview.get_children():
                    values = treeview.item(item)['values']
                    writer.writerow(values)

            messagebox.showinfo("Success", f"Data exported to {filename}")
        except Exception as e:
            messagebox.showerror("Error", f"Export failed: {str(e)}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_click(self):
    """Export data to CSV"""
    from tkinter import filedialog, messagebox
    import csv

    treeview = getattr(self, "data_table", None)  # Change "data_table" to your table's name
    if treeview is None:
        print('There is no table named "data_table"')
        return

    # Ask for file location
    filename = filedialog.asksaveasfilename(
        defaultextension=".csv",
        filetypes=[("CSV files", "*.csv"), ("All files", "*.*")]
    )

    if filename:
        try:
            with open(filename, 'w', newline='') as f:
                writer = csv.writer(f)

                # Write headers
                headers = [treeview.heading(col)['text'] for col in treeview['columns']]
                writer.writerow(headers)

                # Write data
                for item in treeview.get_children():
                    values = treeview.item(item)['values']
                    writer.writerow(values)

            messagebox.showinfo("Success", f"Data exported to {filename}")
        except Exception as e:
            messagebox.showerror("Error", f"Export failed: {str(e)}")`,
			customtkinter: `def on_{widget}_click(self):
    """Export data to CSV"""
    from tkinter import filedialog, messagebox
    import csv

    treeview = getattr(self, "data_table", None)  # Change "data_table" to your table's name
    if treeview is None:
        print('There is no table named "data_table"')
        return

    # Ask for file location
    filename = filedialog.asksaveasfilename(
        defaultextension=".csv",
        filetypes=[("CSV files", "*.csv"), ("All files", "*.*")]
    )

    if filename:
        try:
            with open(filename, 'w', newline='') as f:
                writer = csv.writer(f)

                # Write headers
                headers = [treeview.heading(col)['text'] for col in treeview['columns']]
                writer.writerow(headers)

                # Write data
                for item in treeview.get_children():
                    values = treeview.item(item)['values']
                    writer.writerow(values)

            messagebox.showinfo("Success", f"Data exported to {filename}")
        except Exception as e:
            messagebox.showerror("Error", f"Export failed: {str(e)}")`,
			pyqt: `def on_{widget}_click(self):
    """Export data to CSV"""
    from PyQt5.QtWidgets import QFileDialog, QMessageBox
    import csv

    table = getattr(self, "data_table", None)  # Change "data_table" to your table's name
    if table is None:
        print('There is no table named "data_table"')
        return

    # Ask for file location
    filename, _ = QFileDialog.getSaveFileName(
        self,
        "Export to CSV",
        "",
        "CSV files (*.csv);;All files (*.*)"
    )

    if filename:
        try:
            with open(filename, 'w', newline='') as f:
                writer = csv.writer(f)

                # Write headers
                headers = [table.horizontalHeaderItem(i).text() for i in range(table.columnCount())]
                writer.writerow(headers)

                # Write data
                for row in range(table.rowCount()):
                    values = [table.item(row, col).text() if table.item(row, col) else '' for col in range(table.columnCount())]
                    writer.writerow(values)

            QMessageBox.information(self, "Success", f"Data exported to {filename}")
        except Exception as e:
            QMessageBox.critical(self, "Error", f"Export failed: {str(e)}")`,
			toga: `async def on_{widget}_press(self, widget):
    """Export data to CSV"""
    import csv

    # Get table widget (update with your table name)
    table = self.data_table  # Change to your table name

    try:
        file_path = await self.main_window.dialog(toga.SaveFileDialog(
            title="Export to CSV",
            suggested_filename="export.csv",
            file_types=["csv"]
        ))

        if file_path:
            try:
                with open(file_path, 'w', newline='') as f:
                    writer = csv.writer(f)

                    # Write headers
                    writer.writerow(table.headings)

                    # Write data (Toga 0.6 has columns instead of accessors)
                    names = getattr(table, "accessors", None) or [column.accessor for column in table.columns]
                    for row in table.data:
                        values = [getattr(row, name) for name in names]
                        writer.writerow(values)

                await self.main_window.dialog(toga.InfoDialog("Success", f"Data exported to {file_path}"))
            except Exception as e:
                await self.main_window.dialog(toga.ErrorDialog("Error", f"Export failed: {str(e)}"))
    except ValueError:
        pass  # User cancelled`,
			wxpython: `def on_{widget}_click(self, event):
    """Export data to CSV"""
    import wx
    import csv

    # Get table widget (update with your table name)
    table = self.data_table  # Change to your table name

    wildcard = "CSV files (*.csv)|*.csv|All files (*.*)|*.*"
    dlg = wx.FileDialog(
        None,
        "Export to CSV",
        wildcard=wildcard,
        style=wx.FD_SAVE | wx.FD_OVERWRITE_PROMPT
    )

    if dlg.ShowModal() == wx.ID_OK:
        filename = dlg.GetPath()
        try:
            with open(filename, 'w', newline='') as f:
                writer = csv.writer(f)

                # Write headers
                headers = [table.GetColLabelValue(i) for i in range(table.GetNumberCols())]
                writer.writerow(headers)

                # Write data
                for row in range(table.GetNumberRows()):
                    values = [table.GetCellValue(row, col) for col in range(table.GetNumberCols())]
                    writer.writerow(values)

            wx.MessageBox(f"Data exported to {filename}", "Success", wx.OK | wx.ICON_INFORMATION)
        except Exception as e:
            wx.MessageBox(f"Export failed: {str(e)}", "Error", wx.OK | wx.ICON_ERROR)
    dlg.Destroy()`,
			kivy: `def on_{widget}_click(self, instance, *args):
    """Export data to CSV"""
    import csv
    from kivy.uix.popup import Popup
    from kivy.uix.label import Label

    # Get table widget (update with your table name)
    table = self.data_table  # Change to your table name

    # Use a default filename (Kivy doesn't have built-in file save dialog)
    filename = "export.csv"

    try:
        with open(filename, 'w', newline='') as f:
            writer = csv.writer(f)

            # Write the headings and the rows; Kivy lists the newest cells first
            cells = [cell.text for cell in table.children[::-1]]
            for start in range(0, len(cells), table.cols):
                writer.writerow(cells[start:start + table.cols])

        popup = Popup(title="Success", content=Label(text=f"Data exported to {filename}"), size_hint=(0.6, 0.3))
        popup.open()
    except Exception as e:
        popup = Popup(title="Error", content=Label(text=f"Export failed: {str(e)}"), size_hint=(0.6, 0.3))
        popup.open()`,
		},
	},

	// File Operations
	{
		id: "browse-file",
		name: "Browse for File",
		description: "Opens file dialog and displays selected path",
		category: "utility",
		applicableWidgets: ["button", "filepicker"],
		pythonCode: `def on_{widget}_click(self):
    """Browse for file"""
    from tkinter import filedialog

    filename = filedialog.askopenfilename(
        title="Select a file",
        filetypes=[
            ("All files", "*.*"),
            ("Text files", "*.txt"),
            ("Python files", "*.py"),
        ]
    )

    if filename:
        # Update entry widget with selected file (update with your entry name)
        # self.file_entry.delete(0, tk.END)
        # self.file_entry.insert(0, filename)
        print(f"Selected file: {filename}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_click(self):
    """Browse for file"""
    from tkinter import filedialog

    filename = filedialog.askopenfilename(
        title="Select a file",
        filetypes=[
            ("All files", "*.*"),
            ("Text files", "*.txt"),
            ("Python files", "*.py"),
        ]
    )

    if filename:
        # Update entry widget with selected file (update with your entry name)
        # self.file_entry.delete(0, tk.END)
        # self.file_entry.insert(0, filename)
        print(f"Selected file: {filename}")`,
			customtkinter: `def on_{widget}_click(self):
    """Browse for file"""
    from tkinter import filedialog

    filename = filedialog.askopenfilename(
        title="Select a file",
        filetypes=[
            ("All files", "*.*"),
            ("Text files", "*.txt"),
            ("Python files", "*.py"),
        ]
    )

    if filename:
        # Update entry widget with selected file (update with your entry name)
        # self.file_entry.delete(0, tk.END)
        # self.file_entry.insert(0, filename)
        print(f"Selected file: {filename}")`,
			pyqt: `def on_{widget}_click(self):
    """Browse for file"""
    from PyQt5.QtWidgets import QFileDialog

    filename, _ = QFileDialog.getOpenFileName(
        self,
        "Select a file",
        "",
        "All files (*.*);;Text files (*.txt);;Python files (*.py)"
    )

    if filename:
        # Update entry widget with selected file (update with your entry name)
        # self.file_entry.clear()
        # self.file_entry.setText(filename)
        print(f"Selected file: {filename}")`,
			toga: `async def on_{widget}_press(self, widget):
    """Browse for file"""
    try:
        file_path = await self.main_window.dialog(toga.OpenFileDialog(
            title="Select a file",
            file_types=["txt", "py"]
        ))
        if file_path:
            # Update entry widget with selected file (update with your entry name)
            # self.file_entry.value = str(file_path)
            print(f"Selected file: {file_path}")
    except ValueError:
        pass  # User cancelled`,
			wxpython: `def on_{widget}_click(self, event):
    """Browse for file"""
    import wx

    wildcard = "All files (*.*)|*.*|Text files (*.txt)|*.txt|Python files (*.py)|*.py"
    dlg = wx.FileDialog(
        None,
        "Select a file",
        wildcard=wildcard,
        style=wx.FD_OPEN
    )

    if dlg.ShowModal() == wx.ID_OK:
        filename = dlg.GetPath()
        # Update entry widget with selected file (update with your entry name)
        # self.file_entry.SetValue(filename)
        print(f"Selected file: {filename}")
    dlg.Destroy()`,
			kivy: `def on_{widget}_click(self, instance, *args):
    """Browse for file"""
    from kivy.uix.filechooser import FileChooserListView
    from kivy.uix.popup import Popup
    from kivy.uix.boxlayout import BoxLayout
    from kivy.uix.button import Button

    def on_file_select(chooser_instance):
        selection = file_chooser.selection
        if selection:
            filename = selection[0]
            # Update entry widget with selected file (update with your entry name)
            # self.file_entry.text = filename
            print(f"Selected file: {filename}")
        popup.dismiss()

    layout = BoxLayout(orientation='vertical')
    file_chooser = FileChooserListView()
    select_btn = Button(text='Select', size_hint_y=0.1)
    select_btn.bind(on_press=on_file_select)
    layout.add_widget(file_chooser)
    layout.add_widget(select_btn)
    popup = Popup(title="Select a file", content=layout, size_hint=(0.9, 0.9))
    popup.open()`,
		},
	},

	{
		id: "save-file",
		name: "Save File",
		description: "Saves content to a file",
		category: "utility",
		applicableWidgets: ["button"],
		pythonCode: `def on_{widget}_click(self):
    """Save content to file"""
    from tkinter import filedialog

    filename = filedialog.asksaveasfilename(
        defaultextension=".txt",
        filetypes=[
            ("Text files", "*.txt"),
            ("All files", "*.*"),
        ]
    )

    if filename:
        try:
            # Get content from text widget (update with your widget name)
            content = self.text_widget.get("1.0", "end-1c")  # Change to your text widget

            with open(filename, 'w') as f:
                f.write(content)

            messagebox.showinfo("Success", f"File saved to {filename}")
        except Exception as e:
            messagebox.showerror("Error", f"Save failed: {str(e)}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_click(self):
    """Save content to file"""
    from tkinter import filedialog, messagebox

    filename = filedialog.asksaveasfilename(
        defaultextension=".txt",
        filetypes=[
            ("Text files", "*.txt"),
            ("All files", "*.*"),
        ]
    )

    if filename:
        try:
            # Get content from text widget (update with your widget name)
            content = self.text_widget.get("1.0", "end-1c")  # Change to your text widget

            with open(filename, 'w') as f:
                f.write(content)

            messagebox.showinfo("Success", f"File saved to {filename}")
        except Exception as e:
            messagebox.showerror("Error", f"Save failed: {str(e)}")`,
			customtkinter: `def on_{widget}_click(self):
    """Save content to file"""
    from tkinter import filedialog, messagebox

    filename = filedialog.asksaveasfilename(
        defaultextension=".txt",
        filetypes=[
            ("Text files", "*.txt"),
            ("All files", "*.*"),
        ]
    )

    if filename:
        try:
            # Get content from text widget (update with your widget name)
            content = self.text_widget.get("1.0", "end-1c")  # Change to your text widget

            with open(filename, 'w') as f:
                f.write(content)

            messagebox.showinfo("Success", f"File saved to {filename}")
        except Exception as e:
            messagebox.showerror("Error", f"Save failed: {str(e)}")`,
			pyqt: `def on_{widget}_click(self):
    """Save content to file"""
    from PyQt5.QtWidgets import QFileDialog, QMessageBox

    filename, _ = QFileDialog.getSaveFileName(
        self,
        "Save File",
        "",
        "Text files (*.txt);;All files (*.*)"
    )

    if filename:
        try:
            # Get content from text widget (update with your widget name)
            content = self.text_widget.toPlainText()  # Change to your text widget

            with open(filename, 'w') as f:
                f.write(content)

            QMessageBox.information(self, "Success", f"File saved to {filename}")
        except Exception as e:
            QMessageBox.critical(self, "Error", f"Save failed: {str(e)}")`,
			toga: `async def on_{widget}_press(self, widget):
    """Save content to file"""
    try:
        file_path = await self.main_window.dialog(toga.SaveFileDialog(
            title="Save File",
            suggested_filename="document.txt",
            file_types=["txt"]
        ))

        if file_path:
            try:
                # Get content from text widget (update with your widget name)
                content = self.text_widget.value  # Change to your text widget

                with open(file_path, 'w') as f:
                    f.write(content)

                await self.main_window.dialog(toga.InfoDialog("Success", f"File saved to {file_path}"))
            except Exception as e:
                await self.main_window.dialog(toga.ErrorDialog("Error", f"Save failed: {str(e)}"))
    except ValueError:
        pass  # User cancelled`,
			wxpython: `def on_{widget}_click(self, event):
    """Save content to file"""
    import wx

    wildcard = "Text files (*.txt)|*.txt|All files (*.*)|*.*"
    dlg = wx.FileDialog(
        None,
        "Save File",
        wildcard=wildcard,
        style=wx.FD_SAVE | wx.FD_OVERWRITE_PROMPT
    )

    if dlg.ShowModal() == wx.ID_OK:
        filename = dlg.GetPath()
        try:
            # Get content from text widget (update with your widget name)
            content = self.text_widget.GetValue()  # Change to your text widget

            with open(filename, 'w') as f:
                f.write(content)

            wx.MessageBox(f"File saved to {filename}", "Success", wx.OK | wx.ICON_INFORMATION)
        except Exception as e:
            wx.MessageBox(f"Save failed: {str(e)}", "Error", wx.OK | wx.ICON_ERROR)
    dlg.Destroy()`,
			kivy: `def on_{widget}_click(self, instance, *args):
    """Save content to file"""
    from kivy.uix.popup import Popup
    from kivy.uix.label import Label

    # Use a default filename (or implement a file save dialog)
    filename = "document.txt"

    try:
        # Get content from text widget (update with your widget name)
        content = self.text_widget.text  # Change to your TextInput widget

        with open(filename, 'w') as f:
            f.write(content)

        popup = Popup(title="Success", content=Label(text=f"File saved to {filename}"), size_hint=(0.6, 0.3))
        popup.open()
    except Exception as e:
        popup = Popup(title="Error", content=Label(text=f"Save failed: {str(e)}"), size_hint=(0.6, 0.3))
        popup.open()`,
		},
	},

	// Navigation
	{
		id: "open-url",
		name: "Open URL",
		description: "Opens a URL in the default browser",
		category: "navigation",
		applicableWidgets: ["button", "hyperlink"],
		pythonCode: `def on_{widget}_click(self):
    """Open URL in browser"""
    url = "https://example.com"  # Update with your URL
    try:
        webbrowser.open(url)
    except Exception as e:
        messagebox.showerror("Error", f"Failed to open URL: {str(e)}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_click(self):
    """Open URL in browser"""
    from tkinter import messagebox
    url = "https://example.com"  # Update with your URL
    try:
        webbrowser.open(url)
    except Exception as e:
        messagebox.showerror("Error", f"Failed to open URL: {str(e)}")`,
			customtkinter: `def on_{widget}_click(self):
    """Open URL in browser"""
    from tkinter import messagebox
    url = "https://example.com"  # Update with your URL
    try:
        webbrowser.open(url)
    except Exception as e:
        messagebox.showerror("Error", f"Failed to open URL: {str(e)}")`,
			pyqt: `def on_{widget}_click(self):
    """Open URL in browser"""
    from PyQt5.QtWidgets import QMessageBox
    url = "https://example.com"  # Update with your URL
    try:
        webbrowser.open(url)
    except Exception as e:
        QMessageBox.critical(self, "Error", f"Failed to open URL: {str(e)}")`,
			wxpython: `def on_{widget}_click(self, event):
    """Open URL in browser"""
    url = "https://example.com"  # Update with your URL
    try:
        webbrowser.open(url)
    except Exception as e:
        wx.MessageBox(f"Failed to open URL: {str(e)}", "Error", wx.OK | wx.ICON_ERROR)`,
			toga: `async def on_{widget}_press(self, widget):
    """Open URL in browser"""
    url = "https://example.com"  # Update with your URL
    try:
        webbrowser.open(url)
    except Exception as e:
        self.main_window.dialog(toga.ErrorDialog("Error", f"Failed to open URL: {str(e)}"))`,
			kivy: `def on_{widget}_click(self, instance, *args):
    """Open URL in browser"""
    import webbrowser
    from kivy.uix.popup import Popup
    from kivy.uix.label import Label
    url = "https://example.com"  # Update with your URL
    try:
        webbrowser.open(url)
    except Exception as e:
        popup = Popup(title="Error", content=Label(text=f"Failed to open URL: {str(e)}"), size_hint=(0.6, 0.3))
        popup.open()`,
		},
	},

	{
		id: "switch-tab",
		name: "Switch Tab",
		description: "Switches to a specific notebook tab",
		category: "navigation",
		applicableWidgets: ["button", "notebook"],
		pythonCode: `def on_{widget}_click(self):
    """Switch to specific tab"""
    # Get notebook widget (update with your notebook name)
    notebook = self.notebook_widget  # Change to your notebook name

    # Switch to tab index (0-based)
    tab_index = 0  # Update with desired tab index
    notebook.select(tab_index)`,
		frameworkCode: {
			tkinter: `def on_{widget}_click(self):
    """Switch to specific tab"""
    notebook = getattr(self, "notebook_widget", None)  # Change "notebook_widget" to your notebook's name
    if notebook is None:
        print('There is no notebook named "notebook_widget"')
        return
    tab_index = 0  # Update with desired tab index
    notebook.select(tab_index)`,
			customtkinter: `def on_{widget}_click(self):
    """Switch to specific tab"""
    notebook = getattr(self, "notebook_widget", None)  # Change "notebook_widget" to your notebook's name
    if notebook is None:
        print('There is no notebook named "notebook_widget"')
        return
    notebook.set("Tab 1")  # Update with the title of the tab`,
			pyqt: `def on_{widget}_click(self):
    """Switch to specific tab"""
    notebook = getattr(self, "notebook_widget", None)  # Change "notebook_widget" to your notebook's name
    if notebook is None:
        print('There is no notebook named "notebook_widget"')
        return
    tab_index = 0  # Update with desired tab index
    notebook.setCurrentIndex(tab_index)`,
			wxpython: `def on_{widget}_click(self, event):
    """Switch to specific tab"""
    notebook = self.notebook_widget  # Change to your notebook name
    tab_index = 0  # Update with desired tab index
    notebook.SetSelection(tab_index)`,
			toga: `def on_{widget}_press(self, widget):
    """Switch to specific tab"""
    notebook = self.notebook_widget  # Change to your notebook name
    tab_index = 0  # Update with desired tab index
    notebook.current_tab = notebook.content[tab_index]`,
			kivy: `def on_{widget}_click(self, instance, *args):
    """Switch to specific tab"""
    from kivy.uix.tabbedpanel import TabbedPanel
    notebook = self.notebook_widget  # Change to your TabbedPanel name
    tab_index = 0  # Update with desired tab index
    tabs = notebook.tab_list
    if tab_index < len(tabs):
        notebook.switch_to(tabs[tab_index])`,
		},
	},

	// Real-time Updates
	{
		id: "update-on-change",
		name: "Update on Change",
		description: "Updates display when widget value changes",
		category: "utility",
		applicableWidgets: ["entry", "slider", "spinbox", "combobox"],
		pythonCode: `def on_{widget}_change(self, *args):
    """Update display when value changes"""
    value = self.{widget}.get()

    # Update dependent widgets
    # Example: self.result_label.config(text=f"Value: {value}")
    print(f"Value changed to: {value}")

# Bind to widget (add this in __init__ after creating widget):
# self.{widget}_var = tk.StringVar()
# self.{widget}.config(textvariable=self.{widget}_var)
# self.{widget}_var.trace('w', self.on_{widget}_change)`,
		frameworkCode: {
			tkinter: `def on_{widget}_change(self, *args):
    """Update display when value changes"""
    value = self.{widget}.get()

    # Update dependent widgets
    # Example: self.result_label.config(text=f"Value: {value}")
    print(f"Value changed to: {value}")

# Bind to widget (add this in __init__ after creating widget):
# self.{widget}_var = tk.StringVar()
# self.{widget}.config(textvariable=self.{widget}_var)
# self.{widget}_var.trace('w', self.on_{widget}_change)`,
			customtkinter: `def on_{widget}_change(self, *args):
    """Update display when value changes"""
    value = self.{widget}.get()

    # Update dependent widgets
    # Example: self.result_label.configure(text=f"Value: {value}")
    print(f"Value changed to: {value}")

# Bind to widget (add this in __init__ after creating widget):
# self.{widget}_var = tk.StringVar()
# self.{widget}.configure(textvariable=self.{widget}_var)
# self.{widget}_var.trace('w', self.on_{widget}_change)`,
			pyqt: `def on_{widget}_change(self, value):
    """Update display when value changes"""
    # Update dependent widgets
    # Example: self.result_label.setText(f"Value: {value}")
    print(f"Value changed to: {value}")

# Bind to widget (add this in __init__ after creating widget):
# self.{widget}.textChanged.connect(self.on_{widget}_change)  # For QLineEdit
# self.{widget}.valueChanged.connect(self.on_{widget}_change)  # For QSlider/QSpinBox`,
			toga: `def on_{widget}_change(self, widget):
    """Update display when value changes"""
    value = self.{widget}.value

    # Update dependent widgets
    # Example: self.result_label.text = f"Value: {value}"
    print(f"Value changed to: {value}")

# Bind to widget (add this in __init__ after creating widget):
# self.{widget}.on_change = self.on_{widget}_change`,
			wxpython: `def on_{widget}_change(self, event):
    """Update display when value changes"""
    import wx
    value = self.{widget}.GetValue()

    # Update dependent widgets
    # Example: self.result_label.SetLabel(f"Value: {value}")
    print(f"Value changed to: {value}")

# Bind to widget (add this in __init__ after creating widget):
# self.{widget}.Bind(wx.EVT_TEXT, self.on_{widget}_change)  # For TextCtrl
# self.{widget}.Bind(wx.EVT_SLIDER, self.on_{widget}_change)  # For Slider`,
			kivy: `def on_{widget}_change(self, instance, value):
    """Update display when value changes"""
    # Update dependent widgets
    # Example: self.result_label.text = f"Value: {value}"
    print(f"Value changed to: {value}")

# Bind to widget (add this in __init__ after creating widget):
# self.{widget}.bind(text=self.on_{widget}_change)  # For TextInput
# self.{widget}.bind(value=self.on_{widget}_change)  # For Slider`,
		},
	},

	// Confirmation Dialogs
	{
		id: "confirm-action",
		name: "Confirm Action",
		description: "Shows confirmation dialog before proceeding",
		category: "utility",
		applicableWidgets: ["button"],
		pythonCode: `def on_{widget}_click(self):
    """Confirm before proceeding with action"""
    result = messagebox.askyesno(
        "Confirm",
        "Are you sure you want to proceed?"
    )

    if result:
        # TODO: Perform the action
        print("Action confirmed")
    else:
        print("Action cancelled")`,
		frameworkCode: {
			tkinter: `def on_{widget}_click(self):
    """Confirm before proceeding with action"""
    from tkinter import messagebox
    result = messagebox.askyesno(
        "Confirm",
        "Are you sure you want to proceed?"
    )

    if result:
        # TODO: Perform the action
        print("Action confirmed")
    else:
        print("Action cancelled")`,
			customtkinter: `def on_{widget}_click(self):
    """Confirm before proceeding with action"""
    from tkinter import messagebox
    result = messagebox.askyesno(
        "Confirm",
        "Are you sure you want to proceed?"
    )

    if result:
        # TODO: Perform the action
        print("Action confirmed")
    else:
        print("Action cancelled")`,
			pyqt: `def on_{widget}_click(self):
    """Confirm before proceeding with action"""
    from PyQt5.QtWidgets import QMessageBox
    result = QMessageBox.question(
        self,
        "Confirm",
        "Are you sure you want to proceed?",
        QMessageBox.Yes | QMessageBox.No
    )

    if result == QMessageBox.Yes:
        # TODO: Perform the action
        print("Action confirmed")
    else:
        print("Action cancelled")`,
			toga: `async def on_{widget}_press(self, widget):
    """Confirm before proceeding with action"""
    result = await self.main_window.dialog(toga.QuestionDialog(
        "Confirm",
        "Are you sure you want to proceed?"
    ))

    if result:
        # TODO: Perform the action
        print("Action confirmed")
    else:
        print("Action cancelled")`,
			wxpython: `def on_{widget}_click(self, event):
    """Confirm before proceeding with action"""
    import wx
    result = wx.MessageBox(
        "Are you sure you want to proceed?",
        "Confirm",
        wx.YES_NO | wx.ICON_QUESTION
    )

    if result == wx.YES:
        # TODO: Perform the action
        print("Action confirmed")
    else:
        print("Action cancelled")`,
			kivy: `def on_{widget}_click(self, instance, *args):
    """Confirm before proceeding with action"""
    from kivy.uix.popup import Popup
    from kivy.uix.boxlayout import BoxLayout
    from kivy.uix.label import Label
    from kivy.uix.button import Button

    def on_yes(btn):
        popup.dismiss()
        # TODO: Perform the action
        print("Action confirmed")

    def on_no(btn):
        popup.dismiss()
        print("Action cancelled")

    layout = BoxLayout(orientation='vertical', spacing=10, padding=10)
    layout.add_widget(Label(text="Are you sure you want to proceed?"))
    btn_layout = BoxLayout(size_hint_y=0.4, spacing=10)
    yes_btn = Button(text="Yes")
    yes_btn.bind(on_press=on_yes)
    no_btn = Button(text="No")
    no_btn.bind(on_press=on_no)
    btn_layout.add_widget(yes_btn)
    btn_layout.add_widget(no_btn)
    layout.add_widget(btn_layout)
    popup = Popup(title="Confirm", content=layout, size_hint=(0.6, 0.4))
    popup.open()`,
		},
	},

	// Progress Tracking
	{
		id: "update-progress",
		name: "Update Progress Bar",
		description: "Updates progress bar value",
		category: "utility",
		applicableWidgets: ["button", "progressbar"],
		pythonCode: `def on_{widget}_click(self):
    """Simulate progress"""
    import time

    # Get progressbar widget (update with your progressbar name)
    progress = self.progress_bar  # Change to your progressbar name

    progress['value'] = 0
    self.root.update()

    # Simulate work
    for i in range(101):
        time.sleep(0.02)  # Simulate work
        progress['value'] = i
        self.root.update()

    messagebox.showinfo("Complete", "Operation completed!")`,
		frameworkCode: {
			tkinter: `def on_{widget}_click(self):
    """Simulate progress"""
    import time
    from tkinter import messagebox

    progress = getattr(self, "progress_bar", None)  # Change "progress_bar" to your progress bar's name
    if progress is None:
        print('There is no progress bar named "progress_bar"')
        return

    progress['value'] = 0
    self.root.update()

    # Simulate work
    for i in range(101):
        time.sleep(0.02)  # Simulate work
        progress['value'] = i
        self.root.update()

    messagebox.showinfo("Complete", "Operation completed!")`,
			customtkinter: `def on_{widget}_click(self):
    """Simulate progress"""
    import time
    from tkinter import messagebox

    progress = getattr(self, "progress_bar", None)  # Change "progress_bar" to your progress bar's name
    if progress is None:
        print('There is no progress bar named "progress_bar"')
        return

    progress.set(0)
    self.update()

    # Simulate work
    for i in range(101):
        time.sleep(0.02)  # Simulate work
        progress.set(i / 100)
        self.update()

    messagebox.showinfo("Complete", "Operation completed!")`,
			pyqt: `def on_{widget}_click(self):
    """Simulate progress"""
    import time
    from PyQt5.QtWidgets import QMessageBox, QApplication

    progress = getattr(self, "progress_bar", None)  # Change "progress_bar" to your progress bar's name
    if progress is None:
        print('There is no progress bar named "progress_bar"')
        return

    progress.setValue(0)
    QApplication.processEvents()

    # Simulate work
    for i in range(101):
        time.sleep(0.02)  # Simulate work
        progress.setValue(i)
        QApplication.processEvents()

    QMessageBox.information(self, "Complete", "Operation completed!")`,
			toga: `async def on_{widget}_press(self, widget):
    """Simulate progress"""
    import asyncio

    # Get progressbar widget (update with your progressbar name)
    progress = self.progress_bar  # Change to your progressbar name

    progress.value = 0

    # Simulate work
    for i in range(101):
        await asyncio.sleep(0.02)  # Simulate work
        progress.value = i

    await self.main_window.dialog(toga.InfoDialog("Complete", "Operation completed!"))`,
			wxpython: `def on_{widget}_click(self, event):
    """Simulate progress"""
    import time
    import wx

    # Get progressbar widget (update with your progressbar name)
    progress = self.progress_bar  # Change to your progressbar name

    progress.SetValue(0)
    wx.SafeYield()

    # Simulate work
    for i in range(101):
        time.sleep(0.02)  # Simulate work
        progress.SetValue(i)
        wx.SafeYield()

    wx.MessageBox("Operation completed!", "Complete", wx.OK | wx.ICON_INFORMATION)`,
			kivy: `def on_{widget}_click(self, instance, *args):
    """Simulate progress"""
    from kivy.clock import Clock
    from kivy.uix.popup import Popup
    from kivy.uix.label import Label

    # Get progressbar widget (update with your progressbar name)
    progress = self.progress_bar  # Change to your ProgressBar name
    progress.value = 0
    self._progress_step = 0

    def step_progress(dt):
        self._progress_step += 1
        progress.value = self._progress_step
        if self._progress_step >= 100:
            Clock.unschedule(step_progress)
            popup = Popup(title="Complete", content=Label(text="Operation completed!"), size_hint=(0.6, 0.3))
            popup.open()

    Clock.schedule_interval(step_progress, 0.02)`,
		},
	},

	// Copy to Clipboard
	{
		id: "copy-clipboard",
		name: "Copy to Clipboard",
		description: "Copies text to system clipboard",
		category: "utility",
		applicableWidgets: ["button"],
		pythonCode: `def on_{widget}_click(self):
    """Copy text to clipboard"""
    # Get text from widget (update with your widget name)
    text = self.text_widget.get("1.0", "end-1c")  # For Text widget
    # OR
    # text = self.entry_widget.get()  # For Entry widget

    self.root.clipboard_clear()
    self.root.clipboard_append(text)
    self.root.update()

    messagebox.showinfo("Copied", "Text copied to clipboard!")`,
		frameworkCode: {
			tkinter: `def on_{widget}_click(self):
    """Copy text to clipboard"""
    from tkinter import messagebox
    source = getattr(self, "text_widget", None)  # Change "text_widget" to your text area's name
    if source is None:
        print('There is no text area named "text_widget"')
        return
    text = source.get("1.0", "end-1c")  # For an entry: source.get()

    self.root.clipboard_clear()
    self.root.clipboard_append(text)
    self.root.update()

    messagebox.showinfo("Copied", "Text copied to clipboard!")`,
			customtkinter: `def on_{widget}_click(self):
    """Copy text to clipboard"""
    from tkinter import messagebox
    source = getattr(self, "text_widget", None)  # Change "text_widget" to your text area's name
    if source is None:
        print('There is no text area named "text_widget"')
        return
    text = source.get("1.0", "end-1c")  # For an entry: source.get()

    self.clipboard_clear()
    self.clipboard_append(text)
    self.update()

    messagebox.showinfo("Copied", "Text copied to clipboard!")`,
			pyqt: `def on_{widget}_click(self):
    """Copy text to clipboard"""
    from PyQt5.QtWidgets import QApplication, QMessageBox
    source = getattr(self, "text_widget", None)  # Change "text_widget" to your text area's name
    if source is None:
        print('There is no text area named "text_widget"')
        return
    text = source.toPlainText()  # For an entry: source.text()

    clipboard = QApplication.clipboard()
    clipboard.setText(text)

    QMessageBox.information(self, "Copied", "Text copied to clipboard!")`,
			toga: `async def on_{widget}_press(self, widget):
    """Copy text to clipboard"""
    source = getattr(self, "text_widget", None)  # Change "text_widget" to your text input's name
    if source is None:
        print('There is no text input named "text_widget"')
        return
    try:
        import pyperclip  # Toga itself can't use the clipboard
    except ImportError:
        await self.main_window.dialog(toga.ErrorDialog("Not copied", "Install the package pyperclip first."))
        return
    pyperclip.copy(source.value)
    await self.main_window.dialog(toga.InfoDialog("Copied", "Text copied to clipboard!"))`,
			wxpython: `def on_{widget}_click(self, event):
    """Copy text to clipboard"""
    import wx
    # Get text from widget (update with your widget name)
    text = self.text_widget.GetValue()  # For TextCtrl

    if wx.TheClipboard.Open():
        wx.TheClipboard.SetData(wx.TextDataObject(text))
        wx.TheClipboard.Close()
        wx.MessageBox("Text copied to clipboard!", "Copied", wx.OK | wx.ICON_INFORMATION)
    else:
        wx.MessageBox("Failed to open clipboard", "Error", wx.OK | wx.ICON_ERROR)`,
			kivy: `def on_{widget}_click(self, instance, *args):
    """Copy text to clipboard"""
    from kivy.core.clipboard import Clipboard
    from kivy.uix.popup import Popup
    from kivy.uix.label import Label
    # Get text from widget (update with your widget name)
    text = self.text_widget.text  # For TextInput

    Clipboard.copy(text)

    popup = Popup(title="Copied", content=Label(text="Text copied to clipboard!"), size_hint=(0.6, 0.3))
    popup.open()`,
		},
	},

	// ─── Label ────────────────────────────────────────────────────────────────
	{
		id: "label-click",
		name: "Label Click",
		description: "Handles click on a label widget",
		category: "utility",
		applicableWidgets: ["label"],
		pythonCode: `def on_{widget}_click(self, event=None):
    """Handle label click"""
    print("{widget} label clicked")`,
		frameworkCode: {
			kivy: `def on_{widget}_click(self, instance, touch=None):
    """Handle label click"""
    if hasattr(touch, "pos") and not instance.collide_point(*touch.pos):
        return  # Kivy reports taps anywhere in the window
    print("{widget} label clicked")`,
		},
	},

	{
		id: "label-update",
		name: "Update Label Text",
		description: "Dynamically updates the text displayed in a label",
		category: "utility",
		applicableWidgets: ["label"],
		pythonCode: `def on_{widget}_update(self, event=None):
    """Show another text in the label"""
    self.{widget}.config(text="New text")`,
		frameworkCode: {
			tkinter: `def on_{widget}_update(self, event=None):
    """Show another text in the label"""
    self.{widget}.config(text="New text")`,
			customtkinter: `def on_{widget}_update(self, event=None):
    """Show another text in the label"""
    self.{widget}.configure(text="New text")`,
			pyqt: `def on_{widget}_update(self, event=None):
    """Show another text in the label"""
    self.{widget}.setText("New text")`,
			toga: `def on_{widget}_update(self, event=None):
    """Show another text in the label"""
    self.{widget}.text = "New text"`,
			wxpython: `def on_{widget}_update(self, event=None):
    """Show another text in the label"""
    self.{widget}.SetLabel("New text")`,
			kivy: `def on_{widget}_update(self, instance, touch=None):
    """Show another text in the label"""
    if hasattr(touch, "pos") and not instance.collide_point(*touch.pos):
        return  # Kivy reports taps anywhere in the window
    self.{widget}.text = "New text"`,
		},
	},

	// ─── Entry ────────────────────────────────────────────────────────────────
	{
		id: "entry-change",
		name: "Entry Change",
		description: "Responds when the text in an entry field changes",
		category: "utility",
		applicableWidgets: ["entry"],
		pythonCode: `def on_{widget}_change(self, *args):
    """Handle entry text change"""
    value = self.{widget}.get()
    print(f"{widget} changed: {value}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_change(self, *args):
    """Handle entry text change"""
    value = self.{widget}.get()
    print(f"{widget} changed: {value}")`,
			customtkinter: `def on_{widget}_change(self, *args):
    """Handle entry text change"""
    value = self.{widget}.get()
    print(f"{widget} changed: {value}")`,
			pyqt: `def on_{widget}_change(self, text):
    """Handle entry text change"""
    print(f"{widget} changed: {text}")`,
			toga: `def on_{widget}_change(self, widget):
    """Handle entry text change"""
    value = self.{widget}.value
    print(f"{widget} changed: {value}")`,
			wxpython: `def on_{widget}_change(self, event):
    """Handle entry text change"""
    value = self.{widget}.GetValue()
    print(f"{widget} changed: {value}")`,
			kivy: `def on_{widget}_change(self, instance, value):
    """Handle entry text change"""
    print(f"{widget} changed: {value}")`,
		},
	},

	{
		id: "entry-focus-lost",
		name: "Entry Focus Lost",
		description: "Handles when an entry field loses focus (useful for validation)",
		category: "validation",
		applicableWidgets: ["entry"],
		pythonCode: `def on_{widget}_focus_out(self, event=None):
    """Validate entry when it loses focus"""
    value = self.{widget}.get()
    if not value.strip():
        self.{widget}.config(bg="lightyellow")
        print("{widget}: field is empty")
    else:
        self.{widget}.config(bg="white")
        print(f"{widget} value confirmed: {value}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_focus_out(self, event=None):
    """Validate entry when it loses focus"""
    value = self.{widget}.get()
    if not value.strip():
        self.{widget}.config(bg="lightyellow")
        print("{widget}: field is empty")
    else:
        self.{widget}.config(bg="white")
        print(f"{widget} value confirmed: {value}")`,
			customtkinter: `def on_{widget}_focus_out(self, event=None):
    """Validate entry when it loses focus"""
    value = self.{widget}.get()
    if not value.strip():
        self.{widget}.configure(fg_color="lightyellow")
        print("{widget}: field is empty")
    else:
        self.{widget}.configure(fg_color=("white", "gray17"))
        print(f"{widget} value confirmed: {value}")`,
			pyqt: `def on_{widget}_focus_out(self, event):
    """Validate entry when it loses focus"""
    value = self.{widget}.text()
    if not value.strip():
        self.{widget}.setStyleSheet("background-color: lightyellow")
        print("{widget}: field is empty")
    else:
        self.{widget}.setStyleSheet("background-color: white")
        print(f"{widget} value confirmed: {value}")`,
			toga: `def on_{widget}_focus_lost(self, widget):
    """Validate entry when it loses focus"""
    value = self.{widget}.value
    if not value.strip():
        self.{widget}.style.background_color = "#FFFFE0"
        print("{widget}: field is empty")
    else:
        self.{widget}.style.background_color = None
        print(f"{widget} value confirmed: {value}")`,
			wxpython: `def on_{widget}_focus_lost(self, event):
    """Validate entry when it loses focus"""
    import wx
    value = self.{widget}.GetValue()
    if not value.strip():
        self.{widget}.SetBackgroundColour(wx.Colour(255, 255, 224))
        print("{widget}: field is empty")
    else:
        self.{widget}.SetBackgroundColour(wx.WHITE)
        print(f"{widget} value confirmed: {value}")
    self.{widget}.Refresh()`,
			kivy: `def on_{widget}_focus_lost(self, instance, value):
    """Validate entry when it loses focus"""
    if not value:  # value is False when focus is lost
        text = self.{widget}.text
        if not text.strip():
            self.{widget}.background_color = (1, 1, 0.88, 1)  # lightyellow
            print("{widget}: field is empty")
        else:
            self.{widget}.background_color = (1, 1, 1, 1)  # white
            print(f"{widget} value confirmed: {text}")`,
		},
	},

	// ─── Text / Textarea ─────────────────────────────────────────────────────
	{
		id: "text-change",
		name: "Text Area Change",
		description: "Responds when content in a text area changes",
		category: "utility",
		applicableWidgets: ["text", "textarea"],
		pythonCode: `def on_{widget}_change(self, event=None):
    """Handle text area content change"""
    content = self.{widget}.get("1.0", "end-1c")
    char_count = len(content)
    print(f"{widget} content changed ({char_count} chars)")`,
		frameworkCode: {
			tkinter: `def on_{widget}_change(self, event=None):
    """Handle text area content change"""
    content = self.{widget}.get("1.0", "end-1c")
    char_count = len(content)
    print(f"{widget} content changed ({char_count} chars)")`,
			customtkinter: `def on_{widget}_change(self, event=None):
    """Handle text area content change"""
    content = self.{widget}.get("1.0", "end-1c")
    char_count = len(content)
    print(f"{widget} content changed ({char_count} chars)")`,
			pyqt: `def on_{widget}_change(self):
    """Handle text area content change"""
    content = self.{widget}.toPlainText()
    char_count = len(content)
    print(f"{widget} content changed ({char_count} chars)")`,
			toga: `def on_{widget}_change(self, widget):
    """Handle text area content change"""
    content = self.{widget}.value
    char_count = len(content)
    print(f"{widget} content changed ({char_count} chars)")`,
			wxpython: `def on_{widget}_change(self, event):
    """Handle text area content change"""
    import wx
    content = self.{widget}.GetValue()
    char_count = len(content)
    print(f"{widget} content changed ({char_count} chars)")`,
			kivy: `def on_{widget}_change(self, instance, value):
    """Handle text area content change"""
    content = self.{widget}.text
    char_count = len(content)
    print(f"{widget} content changed ({char_count} chars)")`,
		},
	},

	{
		id: "text-key-press",
		name: "Text Key Press",
		description: "Responds to individual key presses inside a text widget",
		category: "utility",
		applicableWidgets: ["text", "textarea"],
		pythonCode: `def on_{widget}_key_press(self, event=None):
    """Handle key press in text area"""
    if event:
        print(f"{widget} key pressed: {event.keysym}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_key_press(self, event=None):
    """Handle key press in text area"""
    if event:
        print(f"{widget} key pressed: {event.keysym}")`,
			customtkinter: `def on_{widget}_key_press(self, event=None):
    """Handle key press in text area"""
    if event:
        print(f"{widget} key pressed: {event.keysym}")`,
			pyqt: `def on_{widget}_key_press(self, event):
    """Handle key press in text area"""
    from PyQt5.QtCore import Qt
    key = event.key()
    key_text = event.text()
    print(f"{widget} key pressed: {key_text} (code: {key})")`,
			toga: `def on_{widget}_key_press(self, widget, key):
    """Handle key press in text area"""
    print(f"{widget} key pressed: {key}")

# Note: Toga has limited key event support
# Consider using on_change instead for text widgets`,
			wxpython: `def on_{widget}_key_press(self, event):
    """Handle key press in text area (use it with key_down, key_up or char)"""
    key_code = event.GetKeyCode()
    print(f"{widget} key pressed: {chr(key_code) if 32 <= key_code < 127 else key_code}")
    event.Skip()  # Let the text area type the character`,
			kivy: `def on_{widget}_key_press(self, window, key, scancode, codepoint, modifier):
    """Handle key press in text area"""
    from kivy.core.window import Window
    print(f"{widget} key pressed: {codepoint or key}")`,
		},
	},

	// ─── Checkbox ─────────────────────────────────────────────────────────────
	{
		id: "checkbox-toggle",
		name: "Checkbox Toggle",
		description: "Responds when a checkbox is checked or unchecked",
		category: "utility",
		applicableWidgets: ["checkbox"],
		pythonCode: `def on_{widget}_toggle(self):
    """Handle checkbox toggle"""
    is_checked = self.{widget}_var.get()
    state = "checked" if is_checked else "unchecked"
    print(f"{widget} is now {state}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_toggle(self):
    """Handle checkbox toggle"""
    is_checked = self.{widget}_var.get()
    state = "checked" if is_checked else "unchecked"
    print(f"{widget} is now {state}")`,
			customtkinter: `def on_{widget}_toggle(self):
    """Handle checkbox toggle"""
    is_checked = self.{widget}.get()
    state = "checked" if is_checked else "unchecked"
    print(f"{widget} is now {state}")`,
			pyqt: `def on_{widget}_toggle(self, state):
    """Handle checkbox toggle"""
    from PyQt5.QtCore import Qt
    is_checked = (state == Qt.Checked)
    state_str = "checked" if is_checked else "unchecked"
    print(f"{widget} is now {state_str}")`,
			toga: `def on_{widget}_toggle(self, widget):
    """Handle checkbox toggle"""
    is_checked = self.{widget}.value
    state = "checked" if is_checked else "unchecked"
    print(f"{widget} is now {state}")`,
			wxpython: `def on_{widget}_toggle(self, event):
    """Handle checkbox toggle"""
    import wx
    is_checked = self.{widget}.GetValue()
    state = "checked" if is_checked else "unchecked"
    print(f"{widget} is now {state}")`,
			kivy: `def on_{widget}_toggle(self, instance, value):
    """Handle checkbox toggle"""
    is_checked = self.{widget}.active
    state = "checked" if is_checked else "unchecked"
    print(f"{widget} is now {state}")`,
		},
	},

	{
		id: "checkbox-conditional",
		name: "Checkbox Conditional Action",
		description: "Enables or disables another widget based on checkbox state",
		category: "utility",
		applicableWidgets: ["checkbox"],
		pythonCode: `def on_{widget}_toggle(self):
    """Enable/disable another widget based on checkbox"""
    is_checked = self.{widget}_var.get()
    # Update with your target widget name
    target_state = "normal" if is_checked else "disabled"
    self.target_widget.config(state=target_state)
    print(f"Target widget {'enabled' if is_checked else 'disabled'}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_toggle(self):
    """Enable/disable another widget based on checkbox"""
    target = getattr(self, "target_widget", None)  # Change "target_widget" to your widget's name
    if target is None:
        print('There is no widget named "target_widget"')
        return
    is_checked = self.{widget}_var.get()
    target.config(state="normal" if is_checked else "disabled")`,
			customtkinter: `def on_{widget}_toggle(self):
    """Enable/disable another widget based on checkbox"""
    target = getattr(self, "target_widget", None)  # Change "target_widget" to your widget's name
    if target is None:
        print('There is no widget named "target_widget"')
        return
    is_checked = self.{widget}.get()
    target.configure(state="normal" if is_checked else "disabled")`,
			pyqt: `def on_{widget}_toggle(self):
    """Enable/disable another widget based on checkbox"""
    target = getattr(self, "target_widget", None)  # Change "target_widget" to your widget's name
    if target is None:
        print('There is no widget named "target_widget"')
        return
    target.setEnabled(self.{widget}.isChecked())`,
			toga: `def on_{widget}_toggle(self, widget):
    """Enable/disable another widget based on checkbox"""
    is_checked = self.{widget}.value
    # Update with your target widget name
    self.target_widget.enabled = is_checked
    print(f"Target widget {'enabled' if is_checked else 'disabled'}")`,
			wxpython: `def on_{widget}_toggle(self, event):
    """Enable/disable another widget based on checkbox"""
    import wx
    is_checked = self.{widget}.GetValue()
    # Update with your target widget name
    self.target_widget.Enable(is_checked)
    print(f"Target widget {'enabled' if is_checked else 'disabled'}")`,
			kivy: `def on_{widget}_toggle(self, instance, value):
    """Enable/disable another widget based on checkbox"""
    is_checked = self.{widget}.active
    # Update with your target widget name
    self.target_widget.disabled = not is_checked
    print(f"Target widget {'enabled' if is_checked else 'disabled'}")`,
		},
	},

	// ─── Radio ────────────────────────────────────────────────────────────────
	{
		id: "radio-select",
		name: "Radio Button Select",
		description: "Responds when a radio button option is selected",
		category: "utility",
		applicableWidgets: ["radio"],
		pythonCode: `def on_{widget}_select(self):
    """Handle radio button selection"""
    selected_value = self.radio_var.get()
    print(f"Radio selection changed to: {selected_value}")
    # Update UI or logic based on selection
    # Example: self.some_label.config(text=f"Selected: {selected_value}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_select(self):
    """Handle radio button selection"""
    # The buttons of a group share one variable
    selected_value = self.root.getvar(self.{widget}["variable"])
    print(f"Radio selection changed to: {selected_value}")`,
			customtkinter: `def on_{widget}_select(self):
    """Handle radio button selection"""
    # The buttons of a group share one variable
    selected_value = self.{widget}.cget("variable").get()
    print(f"Radio selection changed to: {selected_value}")`,
			pyqt: `def on_{widget}_select(self, checked):
    """Handle radio button selection"""
    if checked:
        selected_value = self.{widget}.text()
        print(f"Radio selection changed to: {selected_value}")
        # Update UI or logic based on selection
        # Example: self.some_label.setText(f"Selected: {selected_value}")`,
			toga: `def on_{widget}_select(self, widget):
    """Handle radio button selection"""
    selected_value = self.{widget}.value
    print(f"Radio selection changed to: {selected_value}")
    # Update UI or logic based on selection
    # Example: self.some_label.text = f"Selected: {selected_value}"`,
			wxpython: `def on_{widget}_select(self, event):
    """Handle radio button selection"""
    import wx
    selected_value = self.{widget}.GetLabel()
    print(f"Radio selection changed to: {selected_value}")
    # Update UI or logic based on selection
    # Example: self.some_label.SetLabel(f"Selected: {selected_value}")`,
			kivy: `def on_{widget}_select(self, instance, value):
    """Handle radio button selection"""
    if value:  # Only respond when selected (active=True)
        selected_value = instance.text if hasattr(instance, 'text') else str(value)
        print(f"Radio selection changed to: {selected_value}")
        # Update UI or logic based on selection
        # Example: self.some_label.text = f"Selected: {selected_value}"`,
		},
	},

	// ─── Combobox ─────────────────────────────────────────────────────────────
	{
		id: "combobox-select",
		name: "Combobox Selection Changed",
		description: "Responds when a new item is selected in a combobox",
		category: "utility",
		applicableWidgets: ["combobox"],
		pythonCode: `def on_{widget}_select(self, event=None):
    """Handle combobox selection change"""
    selected = self.{widget}.get()
    print(f"{widget} selection: {selected}")
    # React to the new selection
    # Example: self.result_label.config(text=f"You chose: {selected}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_select(self, event=None):
    """Handle combobox selection change"""
    selected = self.{widget}.get()
    print(f"{widget} selection: {selected}")
    # React to the new selection
    # Example: self.result_label.config(text=f"You chose: {selected}")`,
			customtkinter: `def on_{widget}_select(self, choice):
    """Handle combobox selection change"""
    print(f"{widget} selection: {choice}")
    # React to the new selection
    # Example: self.result_label.configure(text=f"You chose: {choice}")`,
			pyqt: `def on_{widget}_select(self, index):
    """Handle combobox selection change"""
    selected = self.{widget}.currentText()
    print(f"{widget} selection: {selected}")
    # React to the new selection
    # Example: self.result_label.setText(f"You chose: {selected}")`,
			toga: `def on_{widget}_select(self, widget):
    """Handle combobox selection change"""
    selected = self.{widget}.value
    print(f"{widget} selection: {selected}")
    # React to the new selection
    # Example: self.result_label.text = f"You chose: {selected}"`,
			wxpython: `def on_{widget}_select(self, event):
    """Handle combobox selection change"""
    import wx
    selected = self.{widget}.GetValue()
    print(f"{widget} selection: {selected}")
    # React to the new selection
    # Example: self.result_label.SetLabel(f"You chose: {selected}")`,
			kivy: `def on_{widget}_select(self, instance, value):
    """Handle combobox selection change"""
    selected = self.{widget}.text
    print(f"{widget} selection: {selected}")
    # React to the new selection
    # Example: self.result_label.text = f"You chose: {selected}"`,
		},
	},

	{
		id: "combobox-change",
		name: "Combobox Value Changed",
		description: "Responds when the text in a combobox entry is modified",
		category: "utility",
		applicableWidgets: ["combobox"],
		pythonCode: `def on_{widget}_change(self, *args):
    """Handle combobox text change"""
    value = self.{widget}.get()
    print(f"{widget} value changed: {value}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_change(self, *args):
    """Handle combobox text change"""
    value = self.{widget}.get()
    print(f"{widget} value changed: {value}")`,
			customtkinter: `def on_{widget}_change(self, *args):
    """Handle combobox text change"""
    value = self.{widget}.get()
    print(f"{widget} value changed: {value}")`,
			pyqt: `def on_{widget}_change(self, text):
    """Handle combobox text change"""
    print(f"{widget} value changed: {text}")`,
			toga: `def on_{widget}_change(self, widget):
    """Handle combobox text change"""
    value = self.{widget}.value
    print(f"{widget} value changed: {value}")`,
			wxpython: `def on_{widget}_change(self, event):
    """Handle combobox text change"""
    import wx
    value = self.{widget}.GetValue()
    print(f"{widget} value changed: {value}")`,
			kivy: `def on_{widget}_change(self, instance, value):
    """Handle combobox text change"""
    print(f"{widget} value changed: {value}")`,
		},
	},

	// ─── Listbox ──────────────────────────────────────────────────────────────
	{
		id: "listbox-select",
		name: "Listbox Selection Changed",
		description: "Responds when a list item is selected",
		category: "utility",
		applicableWidgets: ["listbox"],
		pythonCode: `def on_{widget}_select(self, event=None):
    """Handle listbox selection"""
    selection = self.{widget}.curselection()
    if selection:
        selected_item = self.{widget}.get(selection[0])
        print(f"{widget} selected: {selected_item}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_select(self, event=None):
    """Handle listbox selection"""
    selection = self.{widget}.curselection()
    if selection:
        selected_item = self.{widget}.get(selection[0])
        print(f"{widget} selected: {selected_item}")`,
			customtkinter: `def on_{widget}_select(self, event=None):
    """Handle listbox selection"""
    selection = self.{widget}.curselection()
    if selection:
        selected_item = self.{widget}.get(selection[0])
        print(f"{widget} selected: {selected_item}")`,
			pyqt: `def on_{widget}_select(self, item):
    """Handle listbox selection"""
    if item:
        selected_item = item.text()
        print(f"{widget} selected: {selected_item}")`,
			toga: `def on_{widget}_select(self, widget):
    """Handle listbox selection"""
    row = self.{widget}.selection
    if row:
        print(f"{widget} selected: {row.item}")`,
			wxpython: `def on_{widget}_select(self, event):
    """Handle listbox selection"""
    import wx
    selection = self.{widget}.GetSelection()
    if selection != wx.NOT_FOUND:
        selected_item = self.{widget}.GetString(selection)
        print(f"{widget} selected: {selected_item}")`,
			kivy: `def on_{widget}_select(self, instance, value):
    """Handle listbox selection"""
    if value:
        selected_item = value
        print(f"{widget} selected: {selected_item}")`,
		},
	},

	{
		id: "listbox-double-click",
		name: "Listbox Double Click",
		description: "Responds when a list item is double-clicked (e.g., open detail view)",
		category: "utility",
		applicableWidgets: ["listbox"],
		pythonCode: `def on_{widget}_double_click(self, event=None):
    """Handle listbox double-click"""
    selection = self.{widget}.curselection()
    if selection:
        selected_item = self.{widget}.get(selection[0])
        print(f"{widget} double-clicked: {selected_item}")
        # TODO: Open detail view or perform action`,
		frameworkCode: {
			pyqt: `def on_{widget}_double_click(self, item=None):
    """Handle listbox double-click"""
    item = self.{widget}.currentItem()
    if item:
        print(f"{widget} double-clicked: {item.text()}")`,
			toga: `def on_{widget}_double_click(self, widget, row=None):
    """Handle listbox double-click (use it with activate)"""
    row = row or self.{widget}.selection
    if row:
        print(f"{widget} double-clicked: {row.item}")`,
			wxpython: `def on_{widget}_double_click(self, event):
    """Handle listbox double-click (use it with listbox_dclick)"""
    selection = self.{widget}.GetSelection()
    if selection != wx.NOT_FOUND:
        print(f"{widget} double-clicked: {self.{widget}.GetString(selection)}")`,
			kivy: `def on_{widget}_double_click(self, instance, touch=None):
    """Handle a double tap on the list (use it with touch_down)"""
    if hasattr(touch, "is_double_tap"):
        if not touch.is_double_tap or not instance.collide_point(*touch.pos):
            return
    print(f"{widget} double-tapped: {self.{widget}.text}")`,
		},
	},

	// ─── Treeview ─────────────────────────────────────────────────────────────
	{
		id: "treeview-select",
		name: "Treeview Selection Changed",
		description: "Responds when a treeview row is selected",
		category: "utility",
		applicableWidgets: ["treeview"],
		pythonCode: `def on_{widget}_select(self, event=None):
    """Handle treeview row selection"""
    selection = self.{widget}.selection()
    if selection:
        item = selection[0]
        values = self.{widget}.item(item, 'values')
        text = self.{widget}.item(item, 'text')
        print(f"{widget} selected: {text} | values: {values}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_select(self, event=None):
    """Handle treeview row selection"""
    selection = self.{widget}.selection()
    if selection:
        item = selection[0]
        values = self.{widget}.item(item, 'values')
        text = self.{widget}.item(item, 'text')
        print(f"{widget} selected: {text} | values: {values}")`,
			customtkinter: `def on_{widget}_select(self, event=None):
    """Handle treeview row selection"""
    selection = self.{widget}.selection()
    if selection:
        item = selection[0]
        values = self.{widget}.item(item, 'values')
        text = self.{widget}.item(item, 'text')
        print(f"{widget} selected: {text} | values: {values}")`,
			pyqt: `def on_{widget}_select(self, item, column):
    """Handle treeview row selection"""
    from PyQt5.QtWidgets import QTreeWidget
    if item:
        text = item.text(0)
        values = [item.text(i) for i in range(item.columnCount())]
        print(f"{widget} selected: {text} | values: {values}")`,
			toga: `def on_{widget}_select(self, widget, row):
    """Handle treeview row selection"""
    if row:
        print(f"{widget} selected row: {row}")`,
			wxpython: `def on_{widget}_select(self, event):
    """Handle treeview row selection"""
    import wx
    item = event.GetItem()
    if item.IsOk():
        text = self.{widget}.GetItemText(item)
        print(f"{widget} selected: {text}")`,
			kivy: `def on_{widget}_select(self, instance, value):
    """Handle treeview row selection"""
    # Kivy TreeView selection handling
    if value and value.is_selected:
        text = value.text if hasattr(value, 'text') else str(value)
        print(f"{widget} selected: {text}")`,
		},
	},

	{
		id: "treeview-expand",
		name: "Treeview Node Expanded",
		description: "Responds when a tree node is expanded",
		category: "utility",
		applicableWidgets: ["treeview"],
		pythonCode: `def on_{widget}_expand(self, event=None):
    """Handle treeview node expansion"""
    item = self.{widget}.focus()
    children = self.{widget}.get_children(item)
    print(f"{widget} node expanded: {item} ({len(children)} children)")
    # Lazy-load children if needed`,
		frameworkCode: {
			tkinter: `def on_{widget}_expand(self, event=None):
    """Handle treeview node expansion"""
    item = self.{widget}.focus()
    children = self.{widget}.get_children(item)
    print(f"{widget} node expanded: {item} ({len(children)} children)")
    # Lazy-load children if needed`,
			customtkinter: `def on_{widget}_expand(self, event=None):
    """Handle treeview node expansion"""
    item = self.{widget}.focus()
    children = self.{widget}.get_children(item)
    print(f"{widget} node expanded: {item} ({len(children)} children)")
    # Lazy-load children if needed`,
			pyqt: `def on_{widget}_expand(self, item):
    """Handle treeview node expansion"""
    if item:
        child_count = item.childCount()
        print(f"{widget} node expanded: {item.text(0)} ({child_count} children)")
        # Lazy-load children if needed`,
			toga: `def on_{widget}_expand(self, widget, node):
    """Handle treeview node expansion"""
    if node:
        print(f"{widget} node expanded")
        # Lazy-load children if needed

# Note: Toga's Tree widget has limited event support`,
			wxpython: `def on_{widget}_expand(self, event):
    """Handle treeview node expansion"""
    import wx
    item = event.GetItem()
    if item.IsOk():
        child_count = self.{widget}.GetChildrenCount(item)
        text = self.{widget}.GetItemText(item)
        print(f"{widget} node expanded: {text} ({child_count} children)")
        # Lazy-load children if needed`,
			kivy: `def on_{widget}_expand(self, instance, node):
    """Handle treeview node expansion"""
    from kivy.uix.treeview import TreeViewNode
    if node:
        text = node.text if hasattr(node, 'text') else str(node)
        child_count = len(node.nodes) if hasattr(node, 'nodes') else 0
        print(f"{widget} node expanded: {text} ({child_count} children)")
        # Lazy-load children if needed

# Note: Kivy TreeView toggles nodes via touch events
# You can override TreeViewNode.on_touch_down for custom expand behavior`,
		},
	},

	// ─── Slider ───────────────────────────────────────────────────────────────
	{
		id: "slider-change",
		name: "Slider Value Changed",
		description: "Updates a label to display the current slider value",
		category: "utility",
		applicableWidgets: ["slider"],
		pythonCode: `def on_{widget}_change(self, value):
    """Handle slider value change"""
    numeric_value = float(value)
    formatted = f"{numeric_value:.1f}"
    # Update a label to show the current value
    # self.value_label.config(text=formatted)
    print(f"{widget} value: {formatted}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_change(self, value):
    """Handle slider value change"""
    numeric_value = float(value)
    formatted = f"{numeric_value:.1f}"
    # Update a label to show the current value
    # self.value_label.config(text=formatted)
    print(f"{widget} value: {formatted}")`,
			customtkinter: `def on_{widget}_change(self, value):
    """Handle slider value change"""
    formatted = f"{value:.1f}"
    # Update a label to show the current value
    # self.value_label.configure(text=formatted)
    print(f"{widget} value: {formatted}")`,
			pyqt: `def on_{widget}_change(self, value):
    """Handle slider value change"""
    formatted = f"{value:.1f}"
    # Update a label to show the current value
    # self.value_label.setText(formatted)
    print(f"{widget} value: {formatted}")`,
			toga: `def on_{widget}_change(self, widget):
    """Handle slider value change"""
    value = self.{widget}.value
    formatted = f"{value:.1f}"
    # Update a label to show the current value
    # self.value_label.text = formatted
    print(f"{widget} value: {formatted}")`,
			wxpython: `def on_{widget}_change(self, event):
    """Handle slider value change"""
    import wx
    value = self.{widget}.GetValue()
    formatted = f"{value:.1f}"
    # Update a label to show the current value
    # self.value_label.SetLabel(formatted)
    print(f"{widget} value: {formatted}")`,
			kivy: `def on_{widget}_change(self, instance, value):
    """Handle slider value change"""
    formatted = f"{value:.1f}"
    # Update a label to show the current value
    # self.value_label.text = formatted
    print(f"{widget} value: {formatted}")`,
		},
	},

	{
		id: "slider-update-label",
		name: "Slider Updates Label",
		description: "Slider movement live-updates a paired label widget",
		category: "utility",
		applicableWidgets: ["slider"],
		pythonCode: `def on_{widget}_change(self, value):
    """Update label with current slider value"""
    formatted = f"{float(value):.0f}"
    self.{widget}_label.config(text=formatted)  # Rename to your label widget`,
		frameworkCode: {
			tkinter: `def on_{widget}_change(self, value=0):
    """Update label with current slider value"""
    label = getattr(self, "value_label", None)  # Change "value_label" to your label's name
    if label is None:
        print('There is no label named "value_label"')
        return
    label.config(text=f"{float(value):.0f}")`,
			customtkinter: `def on_{widget}_change(self, value=0):
    """Update label with current slider value"""
    label = getattr(self, "value_label", None)  # Change "value_label" to your label's name
    if label is None:
        print('There is no label named "value_label"')
        return
    label.configure(text=f"{value:.0f}")`,
			pyqt: `def on_{widget}_change(self, value=0):
    """Update label with current slider value"""
    label = getattr(self, "value_label", None)  # Change "value_label" to your label's name
    if label is None:
        print('There is no label named "value_label"')
        return
    label.setText(str(value))`,
			toga: `def on_{widget}_change(self, widget):
    """Update label with current slider value"""
    label = getattr(self, "value_label", None)  # Change "value_label" to your label's name
    if label is None:
        print('There is no label named "value_label"')
        return
    label.text = f"{self.{widget}.value:.0f}"`,
			wxpython: `def on_{widget}_change(self, event):
    """Update label with current slider value"""
    label = getattr(self, "value_label", None)  # Change "value_label" to your label's name
    if label is None:
        print('There is no label named "value_label"')
        return
    label.SetLabel(str(self.{widget}.GetValue()))`,
			kivy: `def on_{widget}_change(self, instance, *args):
    """Update label with current slider value"""
    label = getattr(self, "value_label", None)  # Change "value_label" to your label's name
    if label is None:
        print('There is no label named "value_label"')
        return
    label.text = f"{self.{widget}.value:.0f}"`,
		},
	},

	// ─── Spinbox ──────────────────────────────────────────────────────────────
	{
		id: "spinbox-change",
		name: "Spinbox Value Changed",
		description: "Responds when the spinbox value is incremented or decremented",
		category: "utility",
		applicableWidgets: ["spinbox"],
		pythonCode: `def on_{widget}_change(self):
    """Handle spinbox value change"""
    value = self.{widget}.get()
    try:
        numeric_value = float(value)
        print(f"{widget} changed to: {numeric_value}")
    except ValueError:
        print(f"{widget} invalid value: {value}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_change(self):
    """Handle spinbox value change"""
    value = self.{widget}.get()
    try:
        numeric_value = float(value)
        print(f"{widget} changed to: {numeric_value}")
    except ValueError:
        print(f"{widget} invalid value: {value}")`,
			customtkinter: `def on_{widget}_change(self):
    """Handle spinbox value change"""
    value = self.{widget}.get()
    try:
        numeric_value = float(value)
        print(f"{widget} changed to: {numeric_value}")
    except ValueError:
        print(f"{widget} invalid value: {value}")`,
			pyqt: `def on_{widget}_change(self, value):
    """Handle spinbox value change"""
    print(f"{widget} changed to: {value}")`,
			toga: `def on_{widget}_change(self, widget):
    """Handle spinbox value change"""
    value = self.{widget}.value
    print(f"{widget} changed to: {value}")`,
			wxpython: `def on_{widget}_change(self, event):
    """Handle spinbox value change"""
    import wx
    value = self.{widget}.GetValue()
    print(f"{widget} changed to: {value}")`,
			kivy: `def on_{widget}_change(self, instance, value):
    """Handle spinbox value change"""
    print(f"{widget} changed to: {value}")`,
		},
	},

	// ─── Progressbar ─────────────────────────────────────────────────────────
	{
		id: "progressbar-step",
		name: "Progressbar Step",
		description: "Advances the progressbar by one step",
		category: "utility",
		applicableWidgets: ["progressbar"],
		pythonCode: `def on_{widget}_step(self):
    """Advance progress bar by one step"""
    current = self.{widget}['value']
    if current < 100:
        self.{widget}.step(5)
        print(f"{widget} progress: {self.{widget}['value']}%")
    else:
        self.{widget}['value'] = 0
        print("{widget} progress reset")`,
		frameworkCode: {
			tkinter: `def on_{widget}_step(self):
    """Advance progress bar by one step"""
    current = self.{widget}['value']
    if current < 100:
        self.{widget}.step(5)
        print(f"{widget} progress: {self.{widget}['value']}%")
    else:
        self.{widget}['value'] = 0
        print("{widget} progress reset")`,
			customtkinter: `def on_{widget}_step(self):
    """Advance progress bar by one step"""
    current = self.{widget}.get()
    if current < 1.0:
        self.{widget}.set(current + 0.05)
        print(f"{widget} progress: {self.{widget}.get() * 100:.0f}%")
    else:
        self.{widget}.set(0)
        print("{widget} progress reset")`,
			pyqt: `def on_{widget}_step(self):
    """Advance progress bar by one step"""
    current = self.{widget}.value()
    if current < 100:
        self.{widget}.setValue(current + 5)
        print(f"{widget} progress: {self.{widget}.value()}%")
    else:
        self.{widget}.setValue(0)
        print("{widget} progress reset")`,
			toga: `def on_{widget}_step(self, widget):
    """Advance progress bar by one step"""
    current = self.{widget}.value
    if current < 100:
        self.{widget}.value = current + 5
        print(f"{widget} progress: {self.{widget}.value}%")
    else:
        self.{widget}.value = 0
        print("{widget} progress reset")`,
			wxpython: `def on_{widget}_step(self, event):
    """Advance progress bar by one step"""
    current = self.{widget}.GetValue()
    if current < 100:
        self.{widget}.SetValue(current + 5)
        print(f"{widget} progress: {self.{widget}.GetValue()}%")
    else:
        self.{widget}.SetValue(0)
        print("{widget} progress reset")`,
			kivy: `def on_{widget}_step(self, instance=None, *args):
    """Advance progress bar by one step"""
    if getattr(self, "{widget}_stepping", False):
        return  # the step below changes the value, which calls this again
    self.{widget}_stepping = True
    self.{widget}.value = self.{widget}.value + 5 if self.{widget}.value < self.{widget}.max else 0
    self.{widget}_stepping = False
    print(f"{widget} progress: {self.{widget}.value}")`,
		},
	},

	{
		id: "progressbar-complete",
		name: "Progressbar Complete",
		description: "Handles progressbar reaching 100%",
		category: "utility",
		applicableWidgets: ["progressbar"],
		pythonCode: `def on_{widget}_complete(self):
    """Handle progress completion"""
    self.{widget}['value'] = 100
    self.root.update_idletasks()
    messagebox.showinfo("Done", "Operation completed successfully!")
    # Optionally reset after delay
    self.root.after(2000, lambda: self.{widget}.config(value=0))`,
		frameworkCode: {
			tkinter: `def on_{widget}_complete(self):
    """Handle progress completion"""
    from tkinter import messagebox
    self.{widget}['value'] = 100
    self.root.update_idletasks()
    messagebox.showinfo("Done", "Operation completed successfully!")
    # Optionally reset after delay
    self.root.after(2000, lambda: self.{widget}.config(value=0))`,
			customtkinter: `def on_{widget}_complete(self):
    """Handle progress completion"""
    from tkinter import messagebox
    self.{widget}.set(1.0)
    self.update_idletasks()
    messagebox.showinfo("Done", "Operation completed successfully!")
    # Optionally reset after delay
    self.after(2000, lambda: self.{widget}.set(0))`,
			pyqt: `def on_{widget}_complete(self):
    """Handle progress completion"""
    from PyQt5.QtWidgets import QMessageBox, QApplication
    self.{widget}.setValue(100)
    QApplication.processEvents()
    QMessageBox.information(self, "Done", "Operation completed successfully!")
    # Optionally reset after delay
    from PyQt5.QtCore import QTimer
    QTimer.singleShot(2000, lambda: self.{widget}.setValue(0))`,
			toga: `async def on_{widget}_complete(self, widget):
    """Handle progress completion"""
    import asyncio
    self.{widget}.value = 100
    await self.main_window.dialog(toga.InfoDialog("Done", "Operation completed successfully!"))
    # Optionally reset after delay
    await asyncio.sleep(2)
    self.{widget}.value = 0`,
			wxpython: `def on_{widget}_complete(self, event):
    """Handle progress completion"""
    import wx
    self.{widget}.SetValue(100)
    wx.SafeYield()
    wx.MessageBox("Operation completed successfully!", "Done", wx.OK | wx.ICON_INFORMATION)
    # Optionally reset after delay
    wx.CallLater(2000, lambda: self.{widget}.SetValue(0))`,
			kivy: `def on_{widget}_complete(self, instance=None, *args):
    """Handle progress completion"""
    from kivy.clock import Clock
    from kivy.uix.popup import Popup
    from kivy.uix.label import Label
    self.{widget}.value = 100
    popup = Popup(title="Done", content=Label(text="Operation completed successfully!"), size_hint=(0.6, 0.3))
    popup.open()
    # Optionally reset after delay
    Clock.schedule_once(lambda dt: setattr(self.{widget}, 'value', 0), 2)`,
		},
	},

	// ─── Notebook ─────────────────────────────────────────────────────────────
	{
		id: "notebook-tab-change",
		name: "Notebook Tab Changed",
		description: "Responds when the active notebook tab changes",
		category: "navigation",
		applicableWidgets: ["notebook"],
		pythonCode: `def on_{widget}_tab_change(self, event=None):
    """Handle notebook tab change"""
    selected_tab = self.{widget}.select()
    tab_text = self.{widget}.tab(selected_tab, "text")
    tab_index = self.{widget}.index(selected_tab)
    print(f"{widget} switched to tab {tab_index}: '{tab_text}'")`,
		frameworkCode: {
			tkinter: `def on_{widget}_tab_change(self, event=None):
    """Handle notebook tab change"""
    selected_tab = self.{widget}.select()
    tab_text = self.{widget}.tab(selected_tab, "text")
    tab_index = self.{widget}.index(selected_tab)
    print(f"{widget} switched to tab {tab_index}: '{tab_text}'")`,
			customtkinter: `def on_{widget}_tab_change(self):
    """Handle notebook tab change"""
    tab_text = self.{widget}.get()
    print(f"{widget} switched to tab: '{tab_text}'")`,
			pyqt: `def on_{widget}_tab_change(self, index):
    """Handle notebook tab change"""
    tab_text = self.{widget}.tabText(index)
    print(f"{widget} switched to tab {index}: '{tab_text}'")`,
			toga: `def on_{widget}_select(self, widget, option):
    """Handle notebook tab change"""
    print(f"{widget} switched to tab: {option}")`,
			wxpython: `def on_{widget}_tab_change(self, event):
    """Handle notebook tab change"""
    import wx
    tab_index = event.GetSelection()
    tab_text = self.{widget}.GetPageText(tab_index)
    print(f"{widget} switched to tab {tab_index}: '{tab_text}'")`,
			kivy: `def on_{widget}_tab_change(self, instance, value):
    """Handle notebook tab change"""
    from kivy.uix.tabbedpanel import TabbedPanel
    tab_text = value.text if value else ""
    print(f"{widget} switched to tab: '{tab_text}'")`,
		},
	},

	// ─── Canvas ───────────────────────────────────────────────────────────────
	{
		id: "canvas-click",
		name: "Canvas Click",
		description: "Handles mouse clicks on a canvas widget",
		category: "utility",
		applicableWidgets: ["canvas"],
		pythonCode: `def on_{widget}_click(self, event):
    """Handle canvas click"""
    x, y = event.x, event.y
    print(f"{widget} clicked at ({x}, {y})")
    # Draw a small dot at click position
    self.{widget}.create_oval(x-3, y-3, x+3, y+3, fill="blue")`,
		frameworkCode: {
			tkinter: `def on_{widget}_click(self, event):
    """Handle canvas click"""
    x, y = event.x, event.y
    print(f"{widget} clicked at ({x}, {y})")
    # Draw a small dot at click position
    self.{widget}.create_oval(x-3, y-3, x+3, y+3, fill="blue")`,
			customtkinter: `def on_{widget}_click(self, event):
    """Handle canvas click"""
    x, y = event.x, event.y
    print(f"{widget} clicked at ({x}, {y})")
    # Draw a small dot at click position
    self.{widget}.create_oval(x-3, y-3, x+3, y+3, fill="blue")`,
			pyqt: `def on_{widget}_click(self, event):
    """Handle canvas click"""
    from PyQt5.QtWidgets import QGraphicsEllipseItem
    from PyQt5.QtGui import QBrush, QColor
    x, y = event.pos().x(), event.pos().y()
    print(f"{widget} clicked at ({x}, {y})")
    # Draw a small dot at click position
    ellipse = QGraphicsEllipseItem(x-3, y-3, 6, 6)
    ellipse.setBrush(QBrush(QColor("blue")))
    self.{widget}.scene().addItem(ellipse)`,
			toga: `def on_{widget}_press(self, widget, x, y):
    """Handle canvas click"""
    print(f"{widget} clicked at ({x}, {y})")
    # Toga Canvas doesn't support interactive drawing in the same way
    # You would need to redraw the entire canvas`,
			wxpython: `def on_{widget}_click(self, event):
    """Handle canvas click"""
    import wx
    x, y = event.GetX(), event.GetY()
    print(f"{widget} clicked at ({x}, {y})")
    # Draw a small dot at click position
    dc = wx.ClientDC(self.{widget})
    dc.SetBrush(wx.Brush(wx.BLUE))
    dc.DrawCircle(x, y, 3)`,
			kivy: `def on_{widget}_click(self, instance, touch):
    """Handle canvas click"""
    if self.{widget}.collide_point(*touch.pos):
        x, y = touch.pos
        print(f"{widget} clicked at ({x}, {y})")
        # Draw a small dot at click position
        from kivy.graphics import Color, Ellipse
        with self.{widget}.canvas:
            Color(0, 0, 1, 1)  # Blue
            Ellipse(pos=(x-3, y-3), size=(6, 6))`,
		},
	},

	{
		id: "canvas-draw",
		name: "Canvas Draw",
		description: "Provides a draw handler that redraws on canvas configure",
		category: "utility",
		applicableWidgets: ["canvas"],
		pythonCode: `def on_{widget}_draw(self, event=None):
    """Redraw canvas content"""
    self.{widget}.delete("all")
    width = self.{widget}.winfo_width()
    height = self.{widget}.winfo_height()
    # Draw background
    self.{widget}.create_rectangle(0, 0, width, height, fill="white")
    # Add your drawing code here
    self.{widget}.create_text(width//2, height//2, text="Canvas", font=("Arial", 14))`,
		frameworkCode: {
			tkinter: `def on_{widget}_draw(self, event=None):
    """Redraw canvas content"""
    self.{widget}.delete("all")
    width = self.{widget}.winfo_width()
    height = self.{widget}.winfo_height()
    # Draw background
    self.{widget}.create_rectangle(0, 0, width, height, fill="white")
    # Add your drawing code here
    self.{widget}.create_text(width//2, height//2, text="Canvas", font=("Arial", 14))`,
			customtkinter: `def on_{widget}_draw(self, event=None):
    """Redraw canvas content"""
    self.{widget}.delete("all")
    width = self.{widget}.winfo_width()
    height = self.{widget}.winfo_height()
    # Draw background
    self.{widget}.create_rectangle(0, 0, width, height, fill="white")
    # Add your drawing code here
    self.{widget}.create_text(width//2, height//2, text="Canvas", font=("Arial", 14))`,
			pyqt: `def on_{widget}_draw(self, event=None):
    """Redraw canvas content"""
    from PyQt5.QtWidgets import QGraphicsRectItem, QGraphicsTextItem
    from PyQt5.QtGui import QBrush, QColor
    from PyQt5.QtCore import Qt

    scene = self.{widget}.scene()
    scene.clear()

    width = self.{widget}.width()
    height = self.{widget}.height()

    # Draw background
    rect = QGraphicsRectItem(0, 0, width, height)
    rect.setBrush(QBrush(QColor("white")))
    scene.addItem(rect)

    # Add your drawing code here
    text = QGraphicsTextItem("Canvas")
    text.setPos(width//2, height//2)
    scene.addItem(text)`,
			toga: `def on_{widget}_draw(self, widget, *args, **kwargs):
    """Redraw canvas content (use it with resize)"""
    canvas = self.{widget}
    if hasattr(canvas, "root_state"):  # Toga 0.6 and later
        drawing = canvas
        canvas.root_state.drawing_actions.clear()
    else:
        drawing = canvas.context
        drawing.clear()
    # Add your drawing code here
    drawing.begin_path()
    drawing.rect(20, 20, 100, 60)
    drawing.fill(color="#1e90ff")
    canvas.redraw()`,
			wxpython: `def on_{widget}_draw(self, event):
    """Redraw canvas content"""
    import wx
    dc = wx.PaintDC(self.{widget})
    dc.Clear()

    width, height = self.{widget}.GetSize()

    # Draw background
    dc.SetBrush(wx.WHITE_BRUSH)
    dc.DrawRectangle(0, 0, width, height)

    # Add your drawing code here
    dc.DrawText("Canvas", width//2, height//2)`,
			kivy: `def on_{widget}_draw(self, instance=None, *args):
    """Redraw canvas content"""
    from kivy.graphics import Color, Rectangle, Line
    from kivy.core.text import Label as CoreLabel

    self.{widget}.canvas.clear()

    width = self.{widget}.width
    height = self.{widget}.height

    with self.{widget}.canvas:
        # Draw background
        Color(1, 1, 1, 1)  # White
        Rectangle(pos=self.{widget}.pos, size=(width, height))

        # Add your drawing code here
        Color(0, 0, 0, 1)  # Black text
        label = CoreLabel(text="Canvas", font_size=14)
        label.refresh()
        Rectangle(texture=label.texture, pos=(self.{widget}.x + width//2, self.{widget}.y + height//2), size=label.texture.size)`,
		},
	},

	// ─── Image ────────────────────────────────────────────────────────────────
	{
		id: "image-click",
		name: "Image Click",
		description: "Handles click on a label displaying an image",
		category: "utility",
		applicableWidgets: ["image"],
		pythonCode: `def on_{widget}_click(self, event=None):
    """Handle image click"""
    print("{widget} image clicked")
    # TODO: Add action for image click (e.g., open full-size view)`,
		frameworkCode: {
			kivy: `def on_{widget}_click(self, instance, touch=None):
    """Handle image click"""
    if hasattr(touch, "pos") and not instance.collide_point(*touch.pos):
        return  # Kivy reports taps anywhere in the window
    print("{widget} image clicked")`,
		},
	},

	// ─── Datepicker ───────────────────────────────────────────────────────────
	{
		id: "datepicker-change",
		name: "Date Changed",
		description: "Responds when the selected date changes",
		category: "utility",
		applicableWidgets: ["datepicker", "calendar"],
		pythonCode: `def on_{widget}_date_change(self, event=None):
    """Handle date selection change"""
    try:
        selected_date = self.{widget}.get_date()
        print(f"{widget} date selected: {selected_date}")
        # Format: selected_date is a datetime.date object
        formatted = selected_date.strftime("%Y-%m-%d")
        print(f"Formatted: {formatted}")
    except Exception as e:
        print(f"Date error: {e}")`,
		frameworkCode: {
			pyqt: `def on_{widget}_date_change(self):
    """Handle date selection change"""
    if isinstance(self.{widget}, QCalendarWidget):
        date = self.{widget}.selectedDate()
    else:
        date = self.{widget}.date()
    print(f"{widget} date selected: {date.toString('yyyy-MM-dd')}")`,
			customtkinter: `def on_{widget}_date_change(self, event=None):
    """Handle date change"""
    from datetime import datetime
    text = self.{widget}.get()
    try:
        date = datetime.strptime(text, "%Y-%m-%d").date()  # Same format as the widget's
    except ValueError:
        return  # Not a complete date yet
    print(f"{widget} date selected: {date}")`,
			tkinter: `def on_{widget}_date_change(self, event=None):
    """Handle date change"""
    from datetime import datetime
    text = self.{widget}.get()
    try:
        date = datetime.strptime(text, "%Y-%m-%d").date()  # Same format as the widget's
    except ValueError:
        return  # Not a complete date yet
    print(f"{widget} date selected: {date}")`,
			toga: `def on_{widget}_date_change(self, widget):
    """Handle date selection change"""
    print(f"{widget} date selected: {self.{widget}.value:%Y-%m-%d}")`,
			wxpython: `def on_{widget}_date_change(self, event):
    """Handle date selection change"""
    is_calendar = isinstance(self.{widget}, wx.adv.CalendarCtrl)
    selected_date = self.{widget}.GetDate() if is_calendar else self.{widget}.GetValue()
    print(f"{widget} date selected: {selected_date.FormatISODate()}")`,
			kivy: `def on_{widget}_date_change(self, instance, *args):
    """Handle date selection change: the typed date, or the day pressed in a calendar"""
    print(f"{widget} date selected: {instance.text}")`,
		},
	},

	// ─── Timepicker ───────────────────────────────────────────────────────────
	{
		id: "timepicker-change",
		name: "Time Changed",
		description: "Responds when the selected time changes",
		category: "utility",
		applicableWidgets: ["timepicker"],
		pythonCode: `def on_{widget}_time_change(self):
    """Handle time selection change"""
    # Adjust based on your time picker implementation
    hour = self.{widget}_hour.get()
    minute = self.{widget}_minute.get()
    print(f"{widget} time changed to: {hour:02d}:{minute:02d}")`,
		frameworkCode: {
			pyqt: `def on_{widget}_time_change(self, time=None):
    """Handle time change"""
    print(f"{widget} time changed to: {self.{widget}.time().toString('HH:mm:ss')}")`,
			customtkinter: `def on_{widget}_time_change(self, event=None):
    """Handle time change"""
    print(f"{widget} time changed to: {self.{widget}.get()}")`,
			tkinter: `def on_{widget}_time_change(self, event=None):
    """Handle time change"""
    print(f"{widget} time changed to: {self.{widget}.get()}")`,
			toga: `def on_{widget}_time_change(self, widget):
    """Handle time change"""
    print(f"{widget} time changed to: {self.{widget}.value}")`,
			wxpython: `def on_{widget}_time_change(self, event):
    """Handle time change"""
    hour, minute, second = self.{widget}.GetTime()
    print(f"{widget} time changed to: {hour:02d}:{minute:02d}")`,
			kivy: `def on_{widget}_time_change(self, instance, *args):
    """Handle time change"""
    print(f"{widget} time changed to: {self.{widget}.text}")`,
		},
	},

	// ─── Colorpicker ─────────────────────────────────────────────────────────
	{
		id: "colorpicker-change",
		name: "Color Changed",
		description: "Responds when the selected color changes",
		category: "utility",
		applicableWidgets: ["colorpicker"],
		pythonCode: `def on_{widget}_color_change(self):
    """Handle color picker selection"""
    from tkinter import colorchooser
    color = colorchooser.askcolor(title="Choose a color")
    if color[1]:  # color is ((r, g, b), hex_string)
        hex_color = color[1]
        print(f"{widget} color selected: {hex_color}")
        # Apply color somewhere
        # self.target_widget.config(bg=hex_color)`,
		frameworkCode: {
			tkinter: `def on_{widget}_color_change(self):
    """Handle color picker selection"""
    from tkinter import colorchooser
    color = colorchooser.askcolor(title="Choose a color")
    if color[1]:  # color is ((r, g, b), hex_string)
        hex_color = color[1]
        print(f"{widget} color selected: {hex_color}")
        # Apply color somewhere
        # self.target_widget.config(bg=hex_color)`,
			customtkinter: `def on_{widget}_color_change(self):
    """Handle color picker selection"""
    from tkinter import colorchooser
    color = colorchooser.askcolor(title="Choose a color")
    if color[1]:  # color is ((r, g, b), hex_string)
        hex_color = color[1]
        print(f"{widget} color selected: {hex_color}")
        # Apply color somewhere
        # self.target_widget.configure(fg_color=hex_color)`,
			pyqt: `def on_{widget}_color_change(self):
    """Handle color picker selection"""
    from PyQt5.QtWidgets import QColorDialog
    from PyQt5.QtGui import QColor
    color = QColorDialog.getColor()
    if color.isValid():
        hex_color = color.name()
        print(f"{widget} color selected: {hex_color}")
        # Apply color somewhere
        # self.target_widget.setStyleSheet(f"background-color: {hex_color}")`,
			toga: `async def on_{widget}_color_change(self, widget):
    """Handle color picker selection"""
    # Toga doesn't have built-in color picker
    # You'll need to implement a custom color selection dialog
    print(f"{widget} color picker not supported in Toga")
    # Custom implementation would go here`,
			wxpython: `def on_{widget}_color_change(self, event):
    """Handle color picker selection"""
    import wx
    dlg = wx.ColourDialog(None)
    if dlg.ShowModal() == wx.ID_OK:
        color_data = dlg.GetColourData()
        color = color_data.GetColour()
        hex_color = f"#{color.Red():02x}{color.Green():02x}{color.Blue():02x}"
        print(f"{widget} color selected: {hex_color}")
        # Apply color somewhere
        # self.target_widget.SetBackgroundColour(color)
        # self.target_widget.Refresh()
    dlg.Destroy()`,
			kivy: `def on_{widget}_color_change(self, instance, *args):
    """Handle color picker selection"""
    from kivy.uix.colorpicker import ColorPicker
    from kivy.uix.popup import Popup
    from kivy.uix.boxlayout import BoxLayout
    from kivy.uix.button import Button

    def on_select(btn):
        color = picker.color  # RGBA tuple (0-1 range)
        hex_color = '#{:02x}{:02x}{:02x}'.format(int(color[0]*255), int(color[1]*255), int(color[2]*255))
        print(f"{widget} color selected: {hex_color}")
        # Apply color somewhere
        # self.target_widget.background_color = color
        popup.dismiss()

    layout = BoxLayout(orientation='vertical')
    picker = ColorPicker()
    select_btn = Button(text='Select', size_hint_y=0.1)
    select_btn.bind(on_press=on_select)
    layout.add_widget(picker)
    layout.add_widget(select_btn)
    popup = Popup(title="Choose a color", content=layout, size_hint=(0.9, 0.9))
    popup.open()`,
		},
	},

	// ─── Hyperlink ────────────────────────────────────────────────────────────
	{
		id: "hyperlink-click",
		name: "Hyperlink Click",
		description: "Opens the hyperlink URL in the default browser",
		category: "navigation",
		applicableWidgets: ["hyperlink"],
		pythonCode: `def on_{widget}_click(self, event=None):
    """Open hyperlink in browser"""
    url = "https://example.com"  # Update with your URL
    try:
        webbrowser.open(url)
        print(f"Opened URL: {url}")
    except Exception as e:
        print(f"Failed to open URL: {e}")`,
	},

	// ─── Filepicker ───────────────────────────────────────────────────────────
	{
		id: "filepicker-select",
		name: "File Selected",
		description: "Opens a file dialog and handles the selected file path",
		category: "utility",
		applicableWidgets: ["filepicker"],
		pythonCode: `def on_{widget}_select(self):
    """Open file dialog and handle selection"""
    from tkinter import filedialog
    filepath = filedialog.askopenfilename(
        title="Select File",
        filetypes=[
            ("All files", "*.*"),
            ("Text files", "*.txt"),
            ("Python files", "*.py"),
        ]
    )
    if filepath:
        print(f"{widget} file selected: {filepath}")
        # Display path in entry widget if available
        # self.path_entry.delete(0, tk.END)
        # self.path_entry.insert(0, filepath)`,
		frameworkCode: {
			tkinter: `def on_{widget}_select(self):
    """Open file dialog and handle selection"""
    from tkinter import filedialog
    filepath = filedialog.askopenfilename(
        title="Select File",
        filetypes=[
            ("All files", "*.*"),
            ("Text files", "*.txt"),
            ("Python files", "*.py"),
        ]
    )
    if filepath:
        print(f"{widget} file selected: {filepath}")
        # Display path in entry widget if available
        # self.path_entry.delete(0, tk.END)
        # self.path_entry.insert(0, filepath)`,
			customtkinter: `def on_{widget}_select(self):
    """Open file dialog and handle selection"""
    from tkinter import filedialog
    filepath = filedialog.askopenfilename(
        title="Select File",
        filetypes=[
            ("All files", "*.*"),
            ("Text files", "*.txt"),
            ("Python files", "*.py"),
        ]
    )
    if filepath:
        print(f"{widget} file selected: {filepath}")
        # Display path in entry widget if available
        # self.path_entry.delete(0, tk.END)
        # self.path_entry.insert(0, filepath)`,
			pyqt: `def on_{widget}_select(self):
    """Open file dialog and handle selection"""
    from PyQt5.QtWidgets import QFileDialog
    filepath, _ = QFileDialog.getOpenFileName(
        self,
        "Select File",
        "",
        "All files (*.*);;Text files (*.txt);;Python files (*.py)"
    )
    if filepath:
        print(f"{widget} file selected: {filepath}")
        # Display path in entry widget if available
        # self.path_entry.clear()
        # self.path_entry.setText(filepath)`,
			toga: `async def on_{widget}_press(self, widget):
    """Open file dialog and handle selection"""
    try:
        filepath = await self.main_window.dialog(toga.OpenFileDialog(
            title="Select File",
            file_types=["txt", "py"]
        ))
        if filepath:
            print(f"{widget} file selected: {filepath}")
            # Display path in entry widget if available
            # self.path_entry.value = str(filepath)
    except ValueError:
        pass  # User cancelled`,
			wxpython: `def on_{widget}_select(self, event):
    """Open file dialog and handle selection"""
    import wx
    wildcard = "All files (*.*)|*.*|Text files (*.txt)|*.txt|Python files (*.py)|*.py"
    dlg = wx.FileDialog(
        None,
        "Select File",
        wildcard=wildcard,
        style=wx.FD_OPEN
    )
    if dlg.ShowModal() == wx.ID_OK:
        filepath = dlg.GetPath()
        print(f"{widget} file selected: {filepath}")
        # Display path in entry widget if available
        # self.path_entry.SetValue(filepath)
    dlg.Destroy()`,
			kivy: `def on_{widget}_select(self, instance, *args):
    """Open file dialog and handle selection"""
    from kivy.uix.filechooser import FileChooserListView
    from kivy.uix.popup import Popup
    from kivy.uix.boxlayout import BoxLayout
    from kivy.uix.button import Button

    def on_file_select(btn):
        selection = file_chooser.selection
        if selection:
            filepath = selection[0]
            print(f"{widget} file selected: {filepath}")
            # Display path in entry widget if available
            # self.path_entry.text = filepath
        popup.dismiss()

    layout = BoxLayout(orientation='vertical')
    file_chooser = FileChooserListView()
    select_btn = Button(text='Select', size_hint_y=0.1)
    select_btn.bind(on_press=on_file_select)
    layout.add_widget(file_chooser)
    layout.add_widget(select_btn)
    popup = Popup(title="Select File", content=layout, size_hint=(0.9, 0.9))
    popup.open()`,
		},
	},

	// ─── Timer ────────────────────────────────────────────────────────────────
	{
		id: "timer-tick",
		name: "Timer Tick",
		description: "Recurring timer handler that fires at regular intervals",
		category: "utility",
		applicableWidgets: ["timer"],
		pythonCode: `def on_{widget}_tick(self):
    """Handle timer tick"""
    print("{widget} tick")
    # TODO: Add your recurring logic here
    # Schedule next tick (1000ms = 1 second)
    self._timer_id = self.root.after(1000, self.on_{widget}_tick)

def start_{widget}(self):
    """Start the timer"""
    self._timer_id = self.root.after(1000, self.on_{widget}_tick)

def stop_{widget}(self):
    """Stop the timer"""
    if hasattr(self, "_timer_id"):
        self.root.after_cancel(self._timer_id)`,
		frameworkCode: {
			pyqt: `def on_{widget}_tick(self):
    """Called at every interval while the timer runs"""
    count = int(self.{widget}.text()) + 1 if self.{widget}.text().isdigit() else 1
    self.{widget}.setText(str(count))`,
			customtkinter: `def on_{widget}_tick(self):
    """Called at every interval while the timer runs"""
    count = int(self.{widget}.cget("text")) + 1 if self.{widget}.cget("text").isdigit() else 1
    self.{widget}.configure(text=str(count))`,
			tkinter: `def on_{widget}_tick(self):
    """Called at every interval while the timer runs"""
    count = int(self.{widget}.cget("text")) + 1 if self.{widget}.cget("text").isdigit() else 1
    self.{widget}.config(text=count)`,
			toga: `def on_{widget}_tick(self, widget):
    """Called at every interval while the timer runs"""
    self.{widget}_ticks = getattr(self, "{widget}_ticks", 0) + 1
    print(f"{widget} tick {self.{widget}_ticks}")`,
			wxpython: `def on_{widget}_tick(self, event):
    """Called at every interval while the timer runs"""
    self.{widget}_ticks = getattr(self, "{widget}_ticks", 0) + 1
    print(f"{widget} tick {self.{widget}_ticks}")`,
			kivy: `def on_{widget}_tick(self, dt):
    """Called at every interval while the timer runs"""
    self.{widget}_ticks = getattr(self, "{widget}_ticks", 0) + 1
    print(f"{widget} tick {self.{widget}_ticks}")`,
		},
	},

	// ─── Webview ──────────────────────────────────────────────────────────────
	{
		id: "webview-navigate",
		name: "Webview Navigate",
		description: "Reports the address the webview shows",
		category: "navigation",
		applicableWidgets: ["webview"],
		pythonCode: `def on_{widget}_navigate(self, *args):
    """Handle navigation"""
    print("{widget} navigated")`,
		frameworkCode: {
			pyqt: `def on_{widget}_navigate(self, *args):
    """Report the address of the page"""
    print(f"{widget} address: {self.{widget}.url().toString()}")`,
			toga: `def on_{widget}_navigate(self, widget):
    """Report the address of the page"""
    print(f"{widget} address: {self.{widget}.url}")`,
			wxpython: `def on_{widget}_navigate(self, event):
    """Report the address of the page"""
    print(f"{widget} address: {self.{widget}.GetCurrentURL()}")`,
		},
	},

	{
		id: "webview-load",
		name: "Webview Load Complete",
		description: "Handles the webview page load completion",
		category: "utility",
		applicableWidgets: ["webview"],
		pythonCode: `def on_{widget}_load(self, *args):
    """Handle webview page load complete"""
    print("{widget} page loaded")`,
		frameworkCode: {
			pyqt: `def on_{widget}_load(self, *args):
    """Handle webview page load complete (use it with loadFinished)"""
    print(f"{widget} page loaded: {self.{widget}.title()}")`,
			toga: `def on_{widget}_load(self, widget):
    """Handle webview page load complete"""
    print(f"{widget} page loaded: {self.{widget}.url}")`,
			wxpython: `def on_{widget}_load(self, event):
    """Handle webview page load complete (use it with webview_loaded)"""
    print(f"{widget} page loaded: {self.{widget}.GetCurrentTitle()}")`,
		},
	},

	// ─── Table ────────────────────────────────────────────────────────────────
	{
		id: "table-select",
		name: "Table Row Selected",
		description: "Responds when a table row is selected",
		category: "data",
		applicableWidgets: ["table"],
		pythonCode: `def on_{widget}_select(self, event=None):
    """Handle table row selection"""
    selection = self.{widget}.selection()
    if selection:
        item = selection[0]
        row_data = self.{widget}.item(item, 'values')
        print(f"{widget} row selected: {row_data}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_select(self, event=None):
    """Handle table row selection"""
    selection = self.{widget}.selection()
    if selection:
        item = selection[0]
        row_data = self.{widget}.item(item, 'values')
        print(f"{widget} row selected: {row_data}")`,
			customtkinter: `def on_{widget}_select(self, event=None):
    """Handle table row selection"""
    selection = self.{widget}.selection()
    if selection:
        item = selection[0]
        row_data = self.{widget}.item(item, 'values')
        print(f"{widget} row selected: {row_data}")`,
			pyqt: `def on_{widget}_select(self, item):
    """Handle table row selection"""
    if item:
        row = item.row()
        row_data = [self.{widget}.item(row, col).text() if self.{widget}.item(row, col) else ''
                    for col in range(self.{widget}.columnCount())]
        print(f"{widget} row selected: {row_data}")`,
			toga: `def on_{widget}_select(self, widget, row):
    """Handle table row selection"""
    if row:
        print(f"{widget} row selected: {row}")`,
			wxpython: `def on_{widget}_select(self, event):
    """Handle table row selection"""
    import wx
    row = event.GetRow()
    if row >= 0:
        row_data = [self.{widget}.GetCellValue(row, col)
                    for col in range(self.{widget}.GetNumberCols())]
        print(f"{widget} row selected: {row_data}")`,
			kivy: `def on_{widget}_select(self, instance, touch):
    """Report the row that was tapped"""
    cells = self.{widget}.children[::-1]  # Kivy lists the newest first
    count = self.{widget}.cols
    for start in range(count, len(cells), count):  # the first row holds the headings
        row = cells[start:start + count]
        if any(cell.collide_point(*touch.pos) for cell in row):
            print(f"{widget} row selected: {[cell.text for cell in row]}")`,
		},
	},

	{
		id: "table-sort",
		name: "Table Sort by Column",
		description: "Sorts table data when a column header is clicked",
		category: "data",
		applicableWidgets: ["table"],
		pythonCode: `def on_{widget}_sort(self, col, reverse=False):
    """Sort table by column"""
    data = [(self.{widget}.set(row, col), row)
            for row in self.{widget}.get_children('')]
    data.sort(reverse=reverse)
    for index, (_, row) in enumerate(data):
        self.{widget}.move(row, '', index)
    # Toggle sort direction on next click
    self.{widget}.heading(col, command=lambda: self.on_{widget}_sort(col, not reverse))`,
		frameworkCode: {
			pyqt: `def on_{widget}_sort(self, column=0):
    """Sort by the clicked column, the other way round when it is clicked again"""
    self.{widget}_descending = not getattr(self, "{widget}_descending", True)
    order = Qt.DescendingOrder if self.{widget}_descending else Qt.AscendingOrder
    self.{widget}.sortItems(column, order)`,
			customtkinter: `def on_{widget}_sort(self, column=None):
    """Sort by the clicked column, the other way round when it is clicked again"""
    self.{widget}_descending = not getattr(self, "{widget}_descending", True)
    rows = [(self.{widget}.set(row, column), row) for row in self.{widget}.get_children()]
    rows.sort(reverse=self.{widget}_descending)
    for index, (_, row) in enumerate(rows):
        self.{widget}.move(row, "", index)`,
			tkinter: `def on_{widget}_sort(self, column=None):
    """Sort by the clicked column, the other way round when it is clicked again"""
    self.{widget}_descending = not getattr(self, "{widget}_descending", True)
    rows = [(self.{widget}.set(row, column), row) for row in self.{widget}.get_children()]
    rows.sort(reverse=self.{widget}_descending)
    for index, (_, row) in enumerate(rows):
        self.{widget}.move(row, "", index)`,
			toga: `def on_{widget}_sort(self, widget, row=None):
    """Sort by the first column, the other way round the next time.

    Toga doesn't report clicks on headings, so use it with activate (a double-click on a row).
    """
    self.{widget}_descending = not getattr(self, "{widget}_descending", True)
    # Toga 0.6 has columns instead of accessors
    names = getattr(self.{widget}, "accessors", None) or [column.accessor for column in self.{widget}.columns]
    rows = [[getattr(item, name) for name in names] for item in self.{widget}.data]
    self.{widget}.data = sorted(rows, key=lambda cells: str(cells[0]), reverse=self.{widget}_descending)`,
			wxpython: `def on_{widget}_sort(self, event):
    """Sort by the clicked column, the other way round when it is clicked again
    (use it with grid_label_left_click)"""
    grid = self.{widget}
    column = event.GetCol() if hasattr(event, "GetCol") else 0
    if column < 0:
        return  # a row's heading
    self.{widget}_descending = not getattr(self, "{widget}_descending", True)
    columns = range(grid.GetNumberCols())
    rows = [[grid.GetCellValue(row, col) for col in columns] for row in range(grid.GetNumberRows())]
    filled = sorted((row for row in rows if any(row)), key=lambda row: row[column], reverse=self.{widget}_descending)
    rows = filled + [row for row in rows if not any(row)]  # empty rows stay at the end
    for row_index, row in enumerate(rows):
        for col, value in enumerate(row):
            grid.SetCellValue(row_index, col, value)`,
			kivy: `def on_{widget}_sort(self, instance, touch):
    """Sort by the tapped heading, the other way round when it is tapped again"""
    cells = self.{widget}.children[::-1]  # Kivy lists the newest first
    count = self.{widget}.cols
    headings, cells = cells[:count], cells[count:]
    column = next((i for i, cell in enumerate(headings) if cell.collide_point(*touch.pos)), None)
    if column is None:
        return
    self.{widget}_descending = not getattr(self, "{widget}_descending", True)
    rows = [[cell.text for cell in cells[i:i + count]] for i in range(0, len(cells), count)]
    rows.sort(key=lambda row: row[column], reverse=self.{widget}_descending)
    for cell, text in zip(cells, sum(rows, [])):
        cell.text = text`,
		},
	},

	// ─── Chart ────────────────────────────────────────────────────────────────
	{
		id: "chart-click",
		name: "Chart Click",
		description: "Handles click events on a chart/canvas widget",
		category: "utility",
		applicableWidgets: ["chart"],
		pythonCode: `def on_{widget}_click(self, event=None):
    """Handle chart click"""
    if event:
        print(f"{widget} clicked at ({event.x}, {event.y})")
    # TODO: Identify which data point was clicked and show tooltip`,
	},

	// ─── LED ──────────────────────────────────────────────────────────────────
	{
		id: "led-toggle",
		name: "LED Toggle",
		description: "Toggles the LED indicator on or off",
		category: "utility",
		applicableWidgets: ["led"],
		pythonCode: `def on_{widget}_toggle(self):
    """Toggle LED state"""
    self.{widget}_state = not getattr(self, '{widget}_state', False)
    on_color = "green"
    off_color = "gray"
    color = on_color if self.{widget}_state else off_color
    # Update the LED indicator (canvas oval or label)
    self.{widget}.config(bg=color)
    print(f"{widget} LED is now {'ON' if self.{widget}_state else 'OFF'}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_toggle(self, event=None):
    """Toggle LED state"""
    self.{widget}_on = not self.{widget}_on
    self.{widget}.itemconfig(self.{widget}_oval, fill=self.{widget}_color if self.{widget}_on else "#6b7280")
    print(f"{widget} LED is now {'ON' if self.{widget}_on else 'OFF'}")`,
			customtkinter: `def on_{widget}_toggle(self, event=None):
    """Toggle LED state"""
    self.{widget}_on = not self.{widget}_on
    self.{widget}.itemconfig(self.{widget}_oval, fill=self.{widget}_color if self.{widget}_on else "#6b7280")
    print(f"{widget} LED is now {'ON' if self.{widget}_on else 'OFF'}")`,
			pyqt: `def on_{widget}_toggle(self, checked=False):
    """Called after a click has switched the LED"""
    print(f"{widget} LED is now {'ON' if self.{widget}.isChecked() else 'OFF'}")`,
			toga: `def on_{widget}_toggle(self, widget):
    """Toggle LED state"""
    self.{widget}_state = not getattr(self, '{widget}_state', False)
    on_color = "#00FF00"
    off_color = "#808080"
    color = on_color if self.{widget}_state else off_color
    # Update the LED indicator
    self.{widget}.style.background_color = color
    print(f"{widget} LED is now {'ON' if self.{widget}_state else 'OFF'}")`,
			wxpython: `def on_{widget}_toggle(self, event):
    """Toggle LED state"""
    import wx
    self.{widget}_state = not getattr(self, '{widget}_state', False)
    on_color = wx.GREEN
    off_color = wx.LIGHT_GREY
    color = on_color if self.{widget}_state else off_color
    # Update the LED indicator
    self.{widget}.SetBackgroundColour(color)
    self.{widget}.Refresh()
    print(f"{widget} LED is now {'ON' if self.{widget}_state else 'OFF'}")`,
			kivy: `def on_{widget}_toggle(self, instance=None, *args):
    """Toggle LED state"""
    self.{widget}_state = not getattr(self, '{widget}_state', False)
    on_color = (0, 1, 0, 1)  # Green
    off_color = (0.5, 0.5, 0.5, 1)  # Gray
    color = on_color if self.{widget}_state else off_color
    # Update the LED indicator
    self.{widget}.background_color = color
    print(f"{widget} LED is now {'ON' if self.{widget}_state else 'OFF'}")`,
		},
	},

	// ─── Calendar ─────────────────────────────────────────────────────────────
	{
		id: "calendar-date-select",
		name: "Calendar Date Selected",
		description: "Responds when a date is picked from a calendar widget",
		category: "utility",
		applicableWidgets: ["calendar"],
		pythonCode: `def on_{widget}_date_select(self, event=None):
    """Handle calendar date selection"""
    selected_date = self.{widget}.get_date()
    print(f"{widget} date selected: {selected_date}")
    # Update display label
    # self.date_label.config(text=str(selected_date))`,
		frameworkCode: {
			tkinter: `def on_{widget}_date_select(self, event=None):
    """Handle calendar date selection"""
    selected_date = self.{widget}.get_date()
    print(f"{widget} date selected: {selected_date}")
    # Update display label
    # self.date_label.config(text=str(selected_date))`,
			customtkinter: `def on_{widget}_date_select(self, event=None):
    """Handle calendar date selection"""
    selected_date = self.{widget}.get_date()
    print(f"{widget} date selected: {selected_date}")
    # Update display label
    # self.date_label.configure(text=str(selected_date))`,
			pyqt: `def on_{widget}_date_select(self, date):
    """Handle calendar date selection"""
    from PyQt5.QtCore import QDate
    selected_date = self.{widget}.selectedDate()
    print(f"{widget} date selected: {selected_date.toString()}")
    # Update display label
    # self.date_label.setText(selected_date.toString())`,
			toga: `def on_{widget}_change(self, widget):
    """Handle calendar date selection"""
    selected_date = self.{widget}.value
    print(f"{widget} date selected: {selected_date}")
    # Update display label
    # self.date_label.text = str(selected_date)`,
			wxpython: `def on_{widget}_date_select(self, event):
    """Handle calendar date selection"""
    import wx.adv
    selected_date = self.{widget}.GetDate()
    print(f"{widget} date selected: {selected_date.Format('%Y-%m-%d')}")
    # Update display label
    # self.date_label.SetLabel(selected_date.Format('%Y-%m-%d'))`,
			kivy: `def on_{widget}_date_select(self, instance, value):
    """Handle calendar date selection"""
    # Kivy doesn't have a built-in calendar widget
    # Use a third-party library like KivyMD's MDDatePicker
    print(f"{widget} date selected: {value}")
    # Update display label
    # self.date_label.text = str(value)

# For KivyMD:
# from kivymd.uix.pickers import MDDatePicker
# date_picker = MDDatePicker()
# date_picker.bind(on_save=self.on_{widget}_date_select)
# date_picker.open()`,
		},
	},

	// ─── Statusbar ────────────────────────────────────────────────────────────
	{
		id: "statusbar-update",
		name: "Update Status Bar",
		description: "Updates the message displayed in the status bar",
		category: "utility",
		applicableWidgets: ["statusbar"],
		pythonCode: `def on_{widget}_update(self, event=None):
    """Show a message in the status bar for five seconds"""
    self.{widget}.config(text="Saved")
    self.root.after(5000, lambda: self.{widget}.config(text="Ready"))`,
		frameworkCode: {
			tkinter: `def on_{widget}_update(self, event=None):
    """Show a message in the status bar for five seconds"""
    self.{widget}.config(text="Saved")
    self.root.after(5000, lambda: self.{widget}.config(text="Ready"))`,
			customtkinter: `def on_{widget}_update(self, event=None):
    """Show a message in the status bar for five seconds"""
    self.{widget}.configure(text="Saved")
    self.after(5000, lambda: self.{widget}.configure(text="Ready"))`,
			pyqt: `def update_{widget}(self, message, timeout_ms=5000):
    """Update status bar message; 0 keeps it until the next one"""
    self.{widget}.showMessage(message, timeout_ms)`,
			toga: `async def on_{widget}_update(self, widget=None):
    """Show a message in the status bar for five seconds"""
    import asyncio
    self.{widget}.text = "Saved"
    await asyncio.sleep(5)
    self.{widget}.text = "Ready"`,
			wxpython: `def on_{widget}_update(self, event=None):
    """Show a message in the status bar for five seconds"""
    self.{widget}.SetStatusText("Saved")
    # The window may be closed by then
    wx.CallLater(5000, lambda: self.{widget} and self.{widget}.SetStatusText("Ready"))`,
			kivy: `def on_{widget}_update(self, instance, touch=None):
    """Show a message in the status bar for five seconds"""
    from kivy.clock import Clock
    if hasattr(touch, "pos") and not instance.collide_point(*touch.pos):
        return  # Kivy reports taps anywhere in the window
    self.{widget}.text = "Saved"
    Clock.schedule_once(lambda dt: setattr(self.{widget}, "text", "Ready"), 5)`,
		},
	},

	// ─── Menubar ──────────────────────────────────────────────────────────────
	{
		id: "menubar-item-click",
		name: "Menu Item Click",
		description: "Handles a menu item being activated",
		category: "utility",
		applicableWidgets: ["menubar"],
		pythonCode: `def on_{widget}_item_click(self):
    """Handle menu item selection"""
    print("{widget} menu item activated")
    # TODO: Implement menu action`,
	},

	// ─── Toolbar ──────────────────────────────────────────────────────────────
	{
		id: "toolbar-button-click",
		name: "Toolbar Button Click",
		description: "Handles a toolbar button being pressed",
		category: "utility",
		applicableWidgets: ["toolbar"],
		pythonCode: `def on_{widget}_button_click(self):
    """Handle toolbar button click"""
    print("{widget} toolbar button clicked")
    # TODO: Implement toolbar action`,
	},

	// ─── Toggle / Switch ─────────────────────────────────────────────────────
	{
		id: "toggle-switch",
		name: "Toggle Switch",
		description: "Handles the toggle/switch widget state change",
		category: "utility",
		applicableWidgets: ["toggle", "switch"],
		pythonCode: `def on_{widget}_toggle(self):
    """Handle toggle switch state change"""
    # For CTkSwitch: state = self.{widget}.get()  (1 = on, 0 = off)
    # For tk Checkbutton: state = self.{widget}_var.get()
    state = self.{widget}_var.get()
    print(f"{widget} switched {'ON' if state else 'OFF'}")
    # TODO: React to state change`,
		frameworkCode: {
			tkinter: `def on_{widget}_toggle(self):
    """Handle toggle switch state change"""
    state = self.{widget}_var.get()
    print(f"{widget} switched {'ON' if state else 'OFF'}")
    # TODO: React to state change`,
			customtkinter: `def on_{widget}_toggle(self):
    """Handle toggle switch state change"""
    state = self.{widget}.get()
    print(f"{widget} switched {'ON' if state else 'OFF'}")
    # TODO: React to state change`,
			pyqt: `def on_{widget}_toggle(self, checked):
    """Handle toggle switch state change"""
    print(f"{widget} switched {'ON' if checked else 'OFF'}")
    # TODO: React to state change`,
			toga: `def on_{widget}_change(self, widget):
    """Handle toggle switch state change"""
    state = self.{widget}.value
    print(f"{widget} switched {'ON' if state else 'OFF'}")
    # TODO: React to state change`,
			wxpython: `def on_{widget}_toggle(self, event):
    """Handle toggle switch state change"""
    import wx
    state = self.{widget}.GetValue()
    print(f"{widget} switched {'ON' if state else 'OFF'}")
    # TODO: React to state change`,
			kivy: `def on_{widget}_toggle(self, instance, *args):
    """Handle toggle switch state change"""
    is_on = self.{widget}.active if hasattr(self.{widget}, "active") else self.{widget}.state == "down"
    print(f"{widget} switched {'ON' if is_on else 'OFF'}")`,
		},
	},

	// ─── Scrollbar ────────────────────────────────────────────────────────────
	{
		id: "scrollbar-scroll",
		name: "Scrollbar Scroll",
		description: "Links a scrollbar to a scrollable widget",
		category: "utility",
		applicableWidgets: ["scrollbar", "scrollframe"],
		pythonCode: `def on_{widget}_scroll(self, *args):
    """Handle scrollbar movement"""
    # Link scrollbar to a target widget
    self.target_widget.yview(*args)  # Replace with your scrollable widget
    print(f"{widget} scrolled: {args}")`,
		frameworkCode: {
			tkinter: `def on_{widget}_scroll(self, *args):
    """Scroll another widget with the scrollbar"""
    target = getattr(self, "target_widget", None)  # Change "target_widget" to your scrollable widget's name
    if target is None:
        print('There is no scrollable widget named "target_widget"')
        return
    if hasattr(self.{widget}, "set"):  # A scrollbar follows the target, too
        target.config(yscrollcommand=self.{widget}.set)
    if args and args[0] in ("moveto", "scroll"):
        target.yview(*args)`,
			customtkinter: `def on_{widget}_scroll(self, *args):
    """Scroll another widget with the scrollbar"""
    target = getattr(self, "target_widget", None)  # Change "target_widget" to your scrollable widget's name
    if target is None:
        print('There is no scrollable widget named "target_widget"')
        return
    if hasattr(self.{widget}, "set"):  # A scrollbar follows the target, too
        target.configure(yscrollcommand=self.{widget}.set)
    if args and args[0] in ("moveto", "scroll"):
        target.yview(*args)`,
			pyqt: `def on_{widget}_scroll(self, value):
    """Handle scrollbar movement"""
    # PyQt scrollbars are usually auto-linked
    print(f"{widget} scrolled to: {value}")`,
			toga: `def on_{widget}_scroll(self, widget):
    """Handle scrollbar movement"""
    # Toga containers handle scrolling automatically
    print(f"{widget} scrolled")

# Note: Toga ScrollContainer manages scrolling internally`,
			wxpython: `def on_{widget}_scroll(self, event):
    """Handle scrolling"""
    print(f"{widget} scrolled to: {event.GetPosition()}")
    event.Skip()  # Let the widget scroll`,
			kivy: `def on_{widget}_scroll(self, instance, *args):
    """Handle scrolling (0 is the bottom, 1 the top)"""
    print(f"{widget} scrolled to: {self.{widget}.scroll_y:.2f}")`,
		},
	},

	// ─── Panedwindow ─────────────────────────────────────────────────────────
	{
		id: "panedwindow-sash-move",
		name: "Paned Window Sash Move",
		description: "Responds when the divider sash is moved",
		category: "utility",
		applicableWidgets: ["panedwindow"],
		pythonCode: `def on_{widget}_sash_move(self, event=None):
    """Handle paned window sash movement"""
    # Get sash position after movement settles
    self.root.after(10, self._on_{widget}_sash_settled)

def _on_{widget}_sash_settled(self):
    """Called after sash movement completes"""
    try:
        pos = self.{widget}.sash_coord(0)
        print(f"{widget} sash moved to: {pos}")
    except Exception:
        pass`,
		frameworkCode: {
			pyqt: `def on_{widget}_sash_move(self, pos=0, index=1):
    """Handle splitter movement"""
    print(f"{widget} pane sizes: {self.{widget}.sizes()}")`,
			customtkinter: `def on_{widget}_sash_move(self, event=None):
    """Handle a mouse movement over the panes, which are fixed in CustomTkinter"""
    print(f"{widget} pane widths: {self.{widget}_pane1.winfo_width()}, {self.{widget}_pane2.winfo_width()}")`,
			tkinter: `def on_{widget}_sash_move(self, event=None):
    """Handle paned window sash movement"""
    print(f"{widget} sash moved to: {self.{widget}.sash_coord(0)}")`,
			wxpython: `def on_{widget}_sash_move(self, event):
    """Handle paned window sash movement"""
    print(f"{widget} sash moved to: {self.{widget}.GetSashPosition()}")`,
			kivy: `def on_{widget}_sash_move(self, instance, *args):
    """Report the size of the first pane"""
    print(f"{widget} first pane: {self.{widget}_splitter.size}")`,
		},
	},

	// ─── Frame / LabelFrame ───────────────────────────────────────────────────
	{
		id: "frame-configure",
		name: "Frame Configure",
		description: "Responds when a frame is resized or reconfigured",
		category: "utility",
		applicableWidgets: ["frame", "labelframe"],
		pythonCode: `def on_{widget}_configure(self, event=None):
    """Handle frame resize/configure"""
    if event:
        print(f"{widget} configured: {event.width}x{event.height}")
        # Re-layout children if necessary`,
		frameworkCode: {
			pyqt: `def on_{widget}_configure(self, event=None):
    """Handle frame resize"""
    print(f"{widget} size: {self.{widget}.width()}x{self.{widget}.height()}")`,
			wxpython: `def on_{widget}_configure(self, event):
    """Handle frame resize (use it with size)"""
    width, height = self.{widget}.GetSize()
    print(f"{widget} resized: {width}x{height}")
    event.Skip()  # Let the frame lay out its children`,
			kivy: `def on_{widget}_configure(self, instance, *args):
    """Handle frame resize (use it with size)"""
    width, height = self.{widget}.size
    print(f"{widget} resized: {width:.0f}x{height:.0f}")`,
		},
	},

	// ─── Activity Indicator ───────────────────────────────────────────────────
	{
		id: "activityindicator-start",
		name: "Activity Indicator Start",
		description: "Starts the activity/loading indicator animation",
		category: "utility",
		applicableWidgets: ["activityindicator"],
		pythonCode: `def on_{widget}_start(self):
    """Start activity indicator"""
    self.{widget}_running = True
    print("{widget} activity started")
    self._animate_{widget}()

def _animate_{widget}(self):
    """Animate the activity indicator"""
    if self.{widget}_running:
        # Step the progressbar in indeterminate mode
        self.{widget}.step(10)
        self._anim_id = self.root.after(100, self._animate_{widget})`,
		frameworkCode: {
			tkinter: `def on_{widget}_start(self):
    """Start activity indicator"""
    self.{widget}_running = True
    print("{widget} activity started")
    self._animate_{widget}()

def _animate_{widget}(self):
    """Animate the activity indicator"""
    if self.{widget}_running:
        # Step the progressbar in indeterminate mode
        self.{widget}.step(10)
        self._anim_id = self.root.after(100, self._animate_{widget})`,
			customtkinter: `def on_{widget}_start(self):
    """Start activity indicator"""
    self.{widget}.start()
    print("{widget} activity started")`,
			pyqt: `def on_{widget}_start(self):
    """Start activity indicator"""
    self.{widget}.setRange(0, 0)  # Indeterminate mode
    print("{widget} activity started")`,
			toga: `def on_{widget}_start(self, widget):
    """Start activity indicator"""
    self.{widget}.start()
    print("{widget} activity started")`,
			wxpython: `def on_{widget}_start(self, event):
    """Start activity indicator"""
    import wx
    self.{widget}.Pulse()
    print("{widget} activity started")`,
			kivy: `def on_{widget}_start(self, instance=None, *args):
    """Start activity indicator"""
    from kivy.clock import Clock
    self.{widget}_running = True
    self._anim_value = 0

    def animate(dt):
        if self.{widget}_running:
            self._anim_value = (self._anim_value + 5) % 100
            self.{widget}.value = self._anim_value

    self._anim_event = Clock.schedule_interval(animate, 0.1)
    print("{widget} activity started")`,
		},
	},

	{
		id: "activityindicator-stop",
		name: "Activity Indicator Stop",
		description: "Stops the activity/loading indicator animation",
		category: "utility",
		applicableWidgets: ["activityindicator"],
		pythonCode: `def on_{widget}_stop(self):
    """Stop activity indicator"""
    self.{widget}_running = False
    if hasattr(self, '_anim_id'):
        self.root.after_cancel(self._anim_id)
    self.{widget}['value'] = 0
    print("{widget} activity stopped")`,
		frameworkCode: {
			tkinter: `def on_{widget}_stop(self):
    """Stop activity indicator"""
    self.{widget}_running = False
    if hasattr(self, '_anim_id'):
        self.root.after_cancel(self._anim_id)
    self.{widget}['value'] = 0
    print("{widget} activity stopped")`,
			customtkinter: `def on_{widget}_stop(self):
    """Stop activity indicator"""
    self.{widget}.stop()
    print("{widget} activity stopped")`,
			pyqt: `def on_{widget}_stop(self):
    """Stop activity indicator"""
    self.{widget}.setRange(0, 100)  # Determinate mode
    self.{widget}.setValue(0)
    print("{widget} activity stopped")`,
			toga: `def on_{widget}_stop(self, widget):
    """Stop activity indicator"""
    self.{widget}.stop()
    print("{widget} activity stopped")`,
			wxpython: `def on_{widget}_stop(self, event):
    """Stop activity indicator"""
    import wx
    self.{widget}.SetValue(0)
    print("{widget} activity stopped")`,
			kivy: `def on_{widget}_stop(self, instance=None, *args):
    """Stop activity indicator"""
    self.{widget}_running = False
    if hasattr(self, '_anim_event'):
        self._anim_event.cancel()
    self.{widget}.value = 0
    print("{widget} activity stopped")`,
		},
	},

	// ─── Messagebox ───────────────────────────────────────────────────────────
	{
		id: "messagebox-show",
		name: "Show Message Box",
		description: "Displays a message dialog to the user",
		category: "utility",
		applicableWidgets: ["messagebox"],
		pythonCode: `def on_{widget}_show(self, title="Info", message="Hello!", kind="info"):
    """Show message dialog"""
    from tkinter import messagebox as mb
    if kind == "info":
        mb.showinfo(title, message)
    elif kind == "warning":
        mb.showwarning(title, message)
    elif kind == "error":
        mb.showerror(title, message)
    elif kind == "question":
        result = mb.askyesno(title, message)
        return result`,
		frameworkCode: {
			tkinter: `def on_{widget}_show(self, title="Info", message="Hello!", kind="info"):
    """Show message dialog"""
    from tkinter import messagebox as mb
    if kind == "info":
        mb.showinfo(title, message)
    elif kind == "warning":
        mb.showwarning(title, message)
    elif kind == "error":
        mb.showerror(title, message)
    elif kind == "question":
        result = mb.askyesno(title, message)
        return result`,
			customtkinter: `def on_{widget}_show(self, title="Info", message="Hello!", kind="info"):
    """Show message dialog"""
    from tkinter import messagebox as mb
    if kind == "info":
        mb.showinfo(title, message)
    elif kind == "warning":
        mb.showwarning(title, message)
    elif kind == "error":
        mb.showerror(title, message)
    elif kind == "question":
        result = mb.askyesno(title, message)
        return result`,
			pyqt: `def on_{widget}_show(self, title="Info", message="Hello!", kind="info"):
    """Show message dialog"""
    from PyQt5.QtWidgets import QMessageBox
    if kind == "info":
        QMessageBox.information(self, title, message)
    elif kind == "warning":
        QMessageBox.warning(self, title, message)
    elif kind == "error":
        QMessageBox.critical(self, title, message)
    elif kind == "question":
        result = QMessageBox.question(self, title, message, QMessageBox.Yes | QMessageBox.No)
        return result == QMessageBox.Yes`,
			toga: `async def on_{widget}_show(self, widget, title="Info", message="Hello!", kind="info"):
    """Show message dialog"""
    if kind == "info":
        await self.main_window.dialog(toga.InfoDialog(title, message))
    elif kind == "warning":
        await self.main_window.dialog(toga.InfoDialog(title, message))
    elif kind == "error":
        await self.main_window.dialog(toga.ErrorDialog(title, message))
    elif kind == "question":
        result = await self.main_window.dialog(toga.QuestionDialog(title, message))
        return result`,
			wxpython: `def on_{widget}_show(self, event, title="Info", message="Hello!", kind="info"):
    """Show message dialog"""
    import wx
    if kind == "info":
        wx.MessageBox(message, title, wx.OK | wx.ICON_INFORMATION)
    elif kind == "warning":
        wx.MessageBox(message, title, wx.OK | wx.ICON_WARNING)
    elif kind == "error":
        wx.MessageBox(message, title, wx.OK | wx.ICON_ERROR)
    elif kind == "question":
        result = wx.MessageBox(message, title, wx.YES_NO | wx.ICON_QUESTION)
        return result == wx.YES`,
			kivy: `def on_{widget}_show(self, instance=None, title="Info", message="Hello!", kind="info"):
    """Show message dialog"""
    from kivy.uix.popup import Popup
    from kivy.uix.boxlayout import BoxLayout
    from kivy.uix.label import Label
    from kivy.uix.button import Button

    if kind == "question":
        def on_yes(btn):
            popup.dismiss()
            self._question_result = True

        def on_no(btn):
            popup.dismiss()
            self._question_result = False

        layout = BoxLayout(orientation='vertical', spacing=10, padding=10)
        layout.add_widget(Label(text=message))
        btn_layout = BoxLayout(size_hint_y=0.4, spacing=10)
        yes_btn = Button(text="Yes")
        yes_btn.bind(on_press=on_yes)
        no_btn = Button(text="No")
        no_btn.bind(on_press=on_no)
        btn_layout.add_widget(yes_btn)
        btn_layout.add_widget(no_btn)
        layout.add_widget(btn_layout)
        popup = Popup(title=title, content=layout, size_hint=(0.6, 0.4))
    else:
        popup = Popup(title=title, content=Label(text=message), size_hint=(0.6, 0.3))

    popup.open()`,
		},
	},

	// ─── Separator ────────────────────────────────────────────────────────────
	{
		id: "separator-generic",
		name: "Separator Action",
		description: "Generic placeholder action for separator widget (visual only)",
		category: "utility",
		applicableWidgets: ["separator"],
		pythonCode: `# Separators are visual-only widgets and do not produce events.
# If you need a clickable divider, consider using a Frame with a border instead.
def on_{widget}_action(self, event=None):
    """Separator has no events - this is a placeholder"""
    pass`,
	},
];

/**
 * Get event handlers applicable to a specific widget type
 */
export function getHandlersForWidget(widgetType: string): EventHandler[] {
	return EVENT_HANDLERS.filter((handler) =>
		handler.applicableWidgets.includes(widgetType),
	);
}

/** The handler's code for a widget; `pythonCode` works wherever a framework has no code of its own. */
export function generateEventHandlerCode(
	handler: EventHandler,
	widgetName: string,
	framework: Framework = "tkinter",
): string {
	return (handler.frameworkCode?.[framework] ?? handler.pythonCode).replaceAll("{widget}", widgetName);
}
