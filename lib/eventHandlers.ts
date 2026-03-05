/**
 * Pre-built event handler templates for common UI patterns
 * Makes it easier to wire up widgets with minimal code
 */

import { Widget } from "@/lib/types/widget";

export interface EventHandler {
	id: string;
	name: string;
	description: string;
	category: "form" | "data" | "navigation" | "validation" | "utility";
	applicableWidgets: string[]; // Widget types this handler works with
	pythonCode: string; // Template Python code (Tkinter default)
	frameworkCode?: {
		tkinter?: string;
		customtkinter?: string;
		pyqt?: string;
		toga?: string;
		wxpython?: string;
		kivy?: string;
	};
	variables?: string[]; // Required variables to be defined
	imports?: string[]; // Required imports
}

export const EVENT_HANDLERS: EventHandler[] = [
	// Form Validation
	{
		id: "validate-email",
		name: "Validate Email",
		description: "Validates email format in an entry field",
		category: "validation",
		applicableWidgets: ["entry"],
		imports: ["import re"],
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
        await self.main_window.info_dialog("Valid", "Email is valid!")
    else:
        await self.main_window.error_dialog("Invalid", "Please enter a valid email address")`,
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
    value = self.{widget}.get()
    if not value or not value.strip():
        messagebox.showwarning("Required", "This field is required")
        return False
    return True`,
			customtkinter: `def on_{widget}_validate(self):
    """Check if field is not empty"""
    from tkinter import messagebox
    value = self.{widget}.get()
    if not value or not value.strip():
        messagebox.showwarning("Required", "This field is required")
        return False
    return True`,
			pyqt: `def on_{widget}_validate(self):
    """Check if field is not empty"""
    from PyQt5.QtWidgets import QMessageBox
    value = self.{widget}.text()
    if not value or not value.strip():
        QMessageBox.warning(self, "Required", "This field is required")
        return False
    return True`,
			toga: `async def on_{widget}_validate(self, widget):
    """Check if field is not empty"""
    value = self.{widget}.value
    if not value or not value.strip():
        await self.main_window.info_dialog("Required", "This field is required")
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
			tkinter: `def on_{widget}_validate(self, min_val=None, max_val=None):
    """Validate numeric input"""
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
			customtkinter: `def on_{widget}_validate(self, min_val=None, max_val=None):
    """Validate numeric input"""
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
			pyqt: `def on_{widget}_validate(self, min_val=None, max_val=None):
    """Validate numeric input"""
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
            await self.main_window.error_dialog("Invalid", f"Value must be at least {min_val}")
            return False
        if max_val is not None and value > max_val:
            await self.main_window.error_dialog("Invalid", f"Value must be at most {max_val}")
            return False
        return True
    except ValueError:
        await self.main_window.error_dialog("Invalid", "Please enter a valid number")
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
            await self.main_window.info_dialog("Required", f"{field} is required")
            return

    # Process submission
    try:
        # TODO: Add your submission logic here
        print("Form data:", data)
        await self.main_window.info_dialog("Success", "Form submitted successfully!")
    except Exception as e:
        await self.main_window.error_dialog("Error", f"Submission failed: {str(e)}")`,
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
    # Clear existing items
    self.{widget}.setRowCount(0)

    # Insert new data
    for row_index, row in enumerate(data):
        self.{widget}.insertRow(row_index)
        for col_index, value in enumerate(row):
            from PyQt5.QtWidgets import QTableWidgetItem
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
    sample_data = [
        ('Item 1', 'Value 1', 'Status 1'),
        ('Item 2', 'Value 2', 'Status 2'),
        ('Item 3', 'Value 3', 'Status 3'),
    ]
    self.load_{widget}_data(sample_data)`,
			wxpython: `def load_{widget}_data(self, data):
    """Load data into grid"""
    import wx
    # Clear existing items
    if self.{widget}.GetNumberRows() > 0:
        self.{widget}.DeleteRows(0, self.{widget}.GetNumberRows())

    # Insert new data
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
    """Load data into RecycleView"""
    # Clear existing items
    self.{widget}.data = []

    # Insert new data
    for row in data:
        self.{widget}.data.append({'text': ' | '.join(str(v) for v in row)})

def on_{widget}_load(self, instance, *args):
    """Load sample data"""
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
		imports: [],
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
			customtkinter: `def on_{widget}_search(self, event=None):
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
			pyqt: `def on_{widget}_search(self, text):
    """Filter data based on search term"""
    search_term = self.{widget}.text().lower()

    # Get the table widget (update with your table name)
    table = self.data_table  # Change to your table name

    # Filter rows
    for row in range(table.rowCount()):
        match = False
        for col in range(table.columnCount()):
            item = table.item(row, col)
            if item and search_term in item.text().lower():
                match = True
                break
        table.setRowHidden(row, not match)`,
			toga: `def on_{widget}_change(self, widget):
    """Filter data based on search term"""
    search_term = self.{widget}.value.lower()

    # Get the table widget (update with your table name)
    table = self.data_table  # Change to your table name

    # Filter and display matching items
    filtered_data = [
        row for row in self._original_data
        if any(search_term in str(cell).lower() for cell in row)
    ]
    table.data = filtered_data`,
			wxpython: `def on_{widget}_search(self, event):
    """Filter data based on search term"""
    import wx
    search_term = self.{widget}.GetValue().lower()

    # Get the grid widget (update with your grid name)
    grid = self.data_table  # Change to your grid name

    # Filter rows
    for row in range(grid.GetNumberRows()):
        match = False
        for col in range(grid.GetNumberCols()):
            cell_value = grid.GetCellValue(row, col).lower()
            if search_term in cell_value:
                match = True
                break
        # Note: wxGrid doesn't have built-in row hiding, you'll need custom implementation`,
			kivy: `def on_{widget}_search(self, instance, value):
    """Filter data based on search term"""
    search_term = self.{widget}.text.lower()

    # Get the RecycleView widget (update with your widget name)
    rv = self.data_table  # Change to your RecycleView name

    # Filter and display matching items
    filtered_data = [
        row for row in self._original_data
        if any(search_term in str(cell).lower() for cell in row)
    ]
    rv.data = [{'text': ' | '.join(str(v) for v in row)} for row in filtered_data]`,
		},
	},

	{
		id: "export-csv",
		name: "Export to CSV",
		description: "Exports table data to CSV file",
		category: "data",
		applicableWidgets: ["button"],
		imports: ["import csv"],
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
			customtkinter: `def on_{widget}_click(self):
    """Export data to CSV"""
    from tkinter import filedialog, messagebox
    import csv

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
			pyqt: `def on_{widget}_click(self):
    """Export data to CSV"""
    from PyQt5.QtWidgets import QFileDialog, QMessageBox
    import csv

    # Get table widget (update with your table name)
    table = self.data_table  # Change to your table name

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
        file_path = await self.main_window.save_file_dialog(
            title="Export to CSV",
            suggested_filename="export.csv",
            file_types=["csv"]
        )

        if file_path:
            try:
                with open(file_path, 'w', newline='') as f:
                    writer = csv.writer(f)

                    # Write headers
                    headers = [accessor for accessor in table.data.accessors]
                    writer.writerow(headers)

                    # Write data
                    for row in table.data:
                        values = [getattr(row, accessor) for accessor in table.data.accessors]
                        writer.writerow(values)

                await self.main_window.info_dialog("Success", f"Data exported to {file_path}")
            except Exception as e:
                await self.main_window.error_dialog("Error", f"Export failed: {str(e)}")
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

    # Get data widget (update with your widget name)
    rv = self.data_table  # Change to your RecycleView name

    # Use a default filename (Kivy doesn't have built-in file save dialog)
    filename = "export.csv"

    try:
        with open(filename, 'w', newline='') as f:
            writer = csv.writer(f)

            # Write data
            for item in rv.data:
                writer.writerow(item.get('text', '').split(' | '))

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
		imports: [],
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
        file_path = await self.main_window.open_file_dialog(
            title="Select a file",
            file_types=["txt", "py"]
        )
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
        file_path = await self.main_window.save_file_dialog(
            title="Save File",
            suggested_filename="document.txt",
            file_types=["txt"]
        )

        if file_path:
            try:
                # Get content from text widget (update with your widget name)
                content = self.text_widget.value  # Change to your text widget

                with open(file_path, 'w') as f:
                    f.write(content)

                await self.main_window.info_dialog("Success", f"File saved to {file_path}")
            except Exception as e:
                await self.main_window.error_dialog("Error", f"Save failed: {str(e)}")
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
		imports: ["import webbrowser"],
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
        self.main_window.error_dialog("Error", f"Failed to open URL: {str(e)}")`,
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
    notebook = self.notebook_widget  # Change to your notebook name
    tab_index = 0  # Update with desired tab index
    notebook.select(tab_index)`,
			customtkinter: `def on_{widget}_click(self):
    """Switch to specific tab"""
    notebook = self.notebook_widget  # Change to your notebook name
    tab_index = 0  # Update with desired tab index
    notebook.set(notebook._tab_list[tab_index])`,
			pyqt: `def on_{widget}_click(self):
    """Switch to specific tab"""
    notebook = self.notebook_widget  # Change to your notebook name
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
    result = await self.main_window.question_dialog(
        "Confirm",
        "Are you sure you want to proceed?"
    )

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
			customtkinter: `def on_{widget}_click(self):
    """Simulate progress"""
    import time
    from tkinter import messagebox

    # Get progressbar widget (update with your progressbar name)
    progress = self.progress_bar  # Change to your progressbar name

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

    # Get progressbar widget (update with your progressbar name)
    progress = self.progress_bar  # Change to your progressbar name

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

    await self.main_window.info_dialog("Complete", "Operation completed!")`,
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
    # Get text from widget (update with your widget name)
    text = self.text_widget.get("1.0", "end-1c")  # For Text widget
    # OR
    # text = self.entry_widget.get()  # For Entry widget

    self.root.clipboard_clear()
    self.root.clipboard_append(text)
    self.root.update()

    messagebox.showinfo("Copied", "Text copied to clipboard!")`,
			customtkinter: `def on_{widget}_click(self):
    """Copy text to clipboard"""
    from tkinter import messagebox
    # Get text from widget (update with your widget name)
    text = self.text_widget.get("1.0", "end-1c")  # For Text widget
    # OR
    # text = self.entry_widget.get()  # For Entry widget

    self.clipboard_clear()
    self.clipboard_append(text)
    self.update()

    messagebox.showinfo("Copied", "Text copied to clipboard!")`,
			pyqt: `def on_{widget}_click(self):
    """Copy text to clipboard"""
    from PyQt5.QtWidgets import QApplication, QMessageBox
    # Get text from widget (update with your widget name)
    text = self.text_widget.toPlainText()  # For QTextEdit
    # OR
    # text = self.entry_widget.text()  # For QLineEdit

    clipboard = QApplication.clipboard()
    clipboard.setText(text)

    QMessageBox.information(self, "Copied", "Text copied to clipboard!")`,
			toga: `async def on_{widget}_press(self, widget):
    """Copy text to clipboard"""
    import toga
    # Get text from widget (update with your widget name)
    text = self.text_widget.value  # For MultilineTextInput
    # OR
    # text = self.entry_widget.value  # For TextInput

    self.app.clipboard.set_data(toga.App.CLIPBOARD_TEXT, text)

    await self.main_window.info_dialog("Copied", "Text copied to clipboard!")`,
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
	},

	{
		id: "label-update",
		name: "Update Label Text",
		description: "Dynamically updates the text displayed in a label",
		category: "utility",
		applicableWidgets: ["label"],
		pythonCode: `def update_{widget}_text(self, new_text):
    """Update label text dynamically"""
    self.{widget}.config(text=new_text)
    print(f"{widget} label updated to: {new_text}")`,
		frameworkCode: {
			tkinter: `def update_{widget}_text(self, new_text):
    """Update label text dynamically"""
    self.{widget}.config(text=new_text)
    print(f"{widget} label updated to: {new_text}")`,
			customtkinter: `def update_{widget}_text(self, new_text):
    """Update label text dynamically"""
    self.{widget}.configure(text=new_text)
    print(f"{widget} label updated to: {new_text}")`,
			pyqt: `def update_{widget}_text(self, new_text):
    """Update label text dynamically"""
    self.{widget}.setText(new_text)
    print(f"{widget} label updated to: {new_text}")`,
			toga: `def update_{widget}_text(self, new_text):
    """Update label text dynamically"""
    self.{widget}.text = new_text
    print(f"{widget} label updated to: {new_text}")`,
			wxpython: `def update_{widget}_text(self, new_text):
    """Update label text dynamically"""
    self.{widget}.SetLabel(new_text)
    print(f"{widget} label updated to: {new_text}")`,
			kivy: `def update_{widget}_text(self, new_text):
    """Update label text dynamically"""
    self.{widget}.text = new_text
    print(f"{widget} label updated to: {new_text}")`,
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
    print(f"{widget} changed: {value}")

# In __init__, bind with:
# self.{widget}_var = tk.StringVar()
# self.{widget}.config(textvariable=self.{widget}_var)
# self.{widget}_var.trace('w', self.on_{widget}_change)`,
		frameworkCode: {
			tkinter: `def on_{widget}_change(self, *args):
    """Handle entry text change"""
    value = self.{widget}.get()
    print(f"{widget} changed: {value}")

# In __init__, bind with:
# self.{widget}_var = tk.StringVar()
# self.{widget}.config(textvariable=self.{widget}_var)
# self.{widget}_var.trace('w', self.on_{widget}_change)`,
			customtkinter: `def on_{widget}_change(self, *args):
    """Handle entry text change"""
    value = self.{widget}.get()
    print(f"{widget} changed: {value}")

# In __init__, bind with:
# self.{widget}_var = tk.StringVar()
# self.{widget}.configure(textvariable=self.{widget}_var)
# self.{widget}_var.trace('w', self.on_{widget}_change)`,
			pyqt: `def on_{widget}_change(self, text):
    """Handle entry text change"""
    print(f"{widget} changed: {text}")

# In __init__, bind with:
# self.{widget}.textChanged.connect(self.on_{widget}_change)`,
			toga: `def on_{widget}_change(self, widget):
    """Handle entry text change"""
    value = self.{widget}.value
    print(f"{widget} changed: {value}")

# In __init__, bind with:
# self.{widget}.on_change = self.on_{widget}_change`,
			wxpython: `def on_{widget}_change(self, event):
    """Handle entry text change"""
    value = self.{widget}.GetValue()
    print(f"{widget} changed: {value}")

# In __init__, bind with:
# self.{widget}.Bind(wx.EVT_TEXT, self.on_{widget}_change)`,
			kivy: `def on_{widget}_change(self, instance, value):
    """Handle entry text change"""
    print(f"{widget} changed: {value}")

# In __init__, bind with:
# self.{widget}.bind(text=self.on_{widget}_change)`,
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
        print(f"{widget} value confirmed: {value}")

# In __init__, install event filter for focus events`,
			toga: `def on_{widget}_focus_lost(self, widget):
    """Validate entry when it loses focus"""
    value = self.{widget}.value
    if not value.strip():
        self.{widget}.style.background_color = "#FFFFE0"
        print("{widget}: field is empty")
    else:
        self.{widget}.style.background_color = None
        print(f"{widget} value confirmed: {value}")

# In __init__, bind with:
# self.{widget}.on_lose_focus = self.on_{widget}_focus_lost`,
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
    self.{widget}.Refresh()

# In __init__, bind with:
# self.{widget}.Bind(wx.EVT_KILL_FOCUS, self.on_{widget}_focus_lost)`,
			kivy: `def on_{widget}_focus_lost(self, instance, value):
    """Validate entry when it loses focus"""
    if not value:  # value is False when focus is lost
        text = self.{widget}.text
        if not text.strip():
            self.{widget}.background_color = (1, 1, 0.88, 1)  # lightyellow
            print("{widget}: field is empty")
        else:
            self.{widget}.background_color = (1, 1, 1, 1)  # white
            print(f"{widget} value confirmed: {text}")

# In __init__, bind with:
# self.{widget}.bind(focus=self.on_{widget}_focus_lost)`,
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
    print(f"{widget} content changed ({char_count} chars)")

# In __init__, bind with:
# self.{widget}.bind("<<Modified>>", self.on_{widget}_change)`,
		frameworkCode: {
			tkinter: `def on_{widget}_change(self, event=None):
    """Handle text area content change"""
    content = self.{widget}.get("1.0", "end-1c")
    char_count = len(content)
    print(f"{widget} content changed ({char_count} chars)")

# In __init__, bind with:
# self.{widget}.bind("<<Modified>>", self.on_{widget}_change)`,
			customtkinter: `def on_{widget}_change(self, event=None):
    """Handle text area content change"""
    content = self.{widget}.get("1.0", "end-1c")
    char_count = len(content)
    print(f"{widget} content changed ({char_count} chars)")

# In __init__, bind with:
# self.{widget}.bind("<<Modified>>", self.on_{widget}_change)`,
			pyqt: `def on_{widget}_change(self):
    """Handle text area content change"""
    content = self.{widget}.toPlainText()
    char_count = len(content)
    print(f"{widget} content changed ({char_count} chars)")

# In __init__, bind with:
# self.{widget}.textChanged.connect(self.on_{widget}_change)`,
			toga: `def on_{widget}_change(self, widget):
    """Handle text area content change"""
    content = self.{widget}.value
    char_count = len(content)
    print(f"{widget} content changed ({char_count} chars)")

# In __init__, bind with:
# self.{widget}.on_change = self.on_{widget}_change`,
			wxpython: `def on_{widget}_change(self, event):
    """Handle text area content change"""
    import wx
    content = self.{widget}.GetValue()
    char_count = len(content)
    print(f"{widget} content changed ({char_count} chars)")

# In __init__, bind with:
# self.{widget}.Bind(wx.EVT_TEXT, self.on_{widget}_change)`,
			kivy: `def on_{widget}_change(self, instance, value):
    """Handle text area content change"""
    content = self.{widget}.text
    char_count = len(content)
    print(f"{widget} content changed ({char_count} chars)")

# In __init__, bind with:
# self.{widget}.bind(text=self.on_{widget}_change)`,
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
        print(f"{widget} key pressed: {event.keysym}")

# In __init__, bind with:
# self.{widget}.bind("<KeyPress>", self.on_{widget}_key_press)`,
		frameworkCode: {
			tkinter: `def on_{widget}_key_press(self, event=None):
    """Handle key press in text area"""
    if event:
        print(f"{widget} key pressed: {event.keysym}")

# In __init__, bind with:
# self.{widget}.bind("<KeyPress>", self.on_{widget}_key_press)`,
			customtkinter: `def on_{widget}_key_press(self, event=None):
    """Handle key press in text area"""
    if event:
        print(f"{widget} key pressed: {event.keysym}")

# In __init__, bind with:
# self.{widget}.bind("<KeyPress>", self.on_{widget}_key_press)`,
			pyqt: `def on_{widget}_key_press(self, event):
    """Handle key press in text area"""
    from PyQt5.QtCore import Qt
    key = event.key()
    key_text = event.text()
    print(f"{widget} key pressed: {key_text} (code: {key})")

# In __init__, override keyPressEvent:
# self.{widget}.keyPressEvent = self.on_{widget}_key_press`,
			toga: `def on_{widget}_key_press(self, widget, key):
    """Handle key press in text area"""
    print(f"{widget} key pressed: {key}")

# Note: Toga has limited key event support
# Consider using on_change instead for text widgets`,
			wxpython: `def on_{widget}_key_press(self, event):
    """Handle key press in text area"""
    import wx
    key_code = event.GetKeyCode()
    print(f"{widget} key pressed: {chr(key_code) if 32 <= key_code < 127 else key_code}")
    event.Skip()  # Allow default processing

# In __init__, bind with:
# self.{widget}.Bind(wx.EVT_KEY_DOWN, self.on_{widget}_key_press)`,
			kivy: `def on_{widget}_key_press(self, window, key, scancode, codepoint, modifier):
    """Handle key press in text area"""
    from kivy.core.window import Window
    print(f"{widget} key pressed: {codepoint or key}")

# In __init__, bind with:
# from kivy.core.window import Window
# Window.bind(on_key_down=self.on_{widget}_key_press)`,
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
    print(f"{widget} is now {state}")

# In __init__, create BooleanVar and attach:
# self.{widget}_var = tk.BooleanVar()
# self.{widget}.config(variable=self.{widget}_var, command=self.on_{widget}_toggle)`,
		frameworkCode: {
			tkinter: `def on_{widget}_toggle(self):
    """Handle checkbox toggle"""
    is_checked = self.{widget}_var.get()
    state = "checked" if is_checked else "unchecked"
    print(f"{widget} is now {state}")

# In __init__, create BooleanVar and attach:
# self.{widget}_var = tk.BooleanVar()
# self.{widget}.config(variable=self.{widget}_var, command=self.on_{widget}_toggle)`,
			customtkinter: `def on_{widget}_toggle(self):
    """Handle checkbox toggle"""
    is_checked = self.{widget}.get()
    state = "checked" if is_checked else "unchecked"
    print(f"{widget} is now {state}")

# In __init__, attach command:
# self.{widget}.configure(command=self.on_{widget}_toggle)`,
			pyqt: `def on_{widget}_toggle(self, state):
    """Handle checkbox toggle"""
    from PyQt5.QtCore import Qt
    is_checked = (state == Qt.Checked)
    state_str = "checked" if is_checked else "unchecked"
    print(f"{widget} is now {state_str}")

# In __init__, connect signal:
# self.{widget}.stateChanged.connect(self.on_{widget}_toggle)`,
			toga: `def on_{widget}_toggle(self, widget):
    """Handle checkbox toggle"""
    is_checked = self.{widget}.value
    state = "checked" if is_checked else "unchecked"
    print(f"{widget} is now {state}")

# In __init__, bind with:
# self.{widget}.on_change = self.on_{widget}_toggle`,
			wxpython: `def on_{widget}_toggle(self, event):
    """Handle checkbox toggle"""
    import wx
    is_checked = self.{widget}.GetValue()
    state = "checked" if is_checked else "unchecked"
    print(f"{widget} is now {state}")

# In __init__, bind with:
# self.{widget}.Bind(wx.EVT_CHECKBOX, self.on_{widget}_toggle)`,
			kivy: `def on_{widget}_toggle(self, instance, value):
    """Handle checkbox toggle"""
    is_checked = self.{widget}.active
    state = "checked" if is_checked else "unchecked"
    print(f"{widget} is now {state}")

# In __init__, bind with:
# self.{widget}.bind(active=self.on_{widget}_toggle)`,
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
    print(f"Target widget {'enabled' if is_checked else 'disabled'}")

# In __init__:
# self.{widget}_var = tk.BooleanVar()
# self.{widget}.config(variable=self.{widget}_var, command=self.on_{widget}_toggle)`,
		frameworkCode: {
			tkinter: `def on_{widget}_toggle(self):
    """Enable/disable another widget based on checkbox"""
    is_checked = self.{widget}_var.get()
    # Update with your target widget name
    target_state = "normal" if is_checked else "disabled"
    self.target_widget.config(state=target_state)
    print(f"Target widget {'enabled' if is_checked else 'disabled'}")

# In __init__:
# self.{widget}_var = tk.BooleanVar()
# self.{widget}.config(variable=self.{widget}_var, command=self.on_{widget}_toggle)`,
			customtkinter: `def on_{widget}_toggle(self):
    """Enable/disable another widget based on checkbox"""
    is_checked = self.{widget}.get()
    # Update with your target widget name
    target_state = "normal" if is_checked else "disabled"
    self.target_widget.configure(state=target_state)
    print(f"Target widget {'enabled' if is_checked else 'disabled'}")

# In __init__:
# self.{widget}.configure(command=self.on_{widget}_toggle)`,
			pyqt: `def on_{widget}_toggle(self, state):
    """Enable/disable another widget based on checkbox"""
    from PyQt5.QtCore import Qt
    is_checked = (state == Qt.Checked)
    # Update with your target widget name
    self.target_widget.setEnabled(is_checked)
    print(f"Target widget {'enabled' if is_checked else 'disabled'}")

# In __init__:
# self.{widget}.stateChanged.connect(self.on_{widget}_toggle)`,
			toga: `def on_{widget}_toggle(self, widget):
    """Enable/disable another widget based on checkbox"""
    is_checked = self.{widget}.value
    # Update with your target widget name
    self.target_widget.enabled = is_checked
    print(f"Target widget {'enabled' if is_checked else 'disabled'}")

# In __init__:
# self.{widget}.on_change = self.on_{widget}_toggle`,
			wxpython: `def on_{widget}_toggle(self, event):
    """Enable/disable another widget based on checkbox"""
    import wx
    is_checked = self.{widget}.GetValue()
    # Update with your target widget name
    self.target_widget.Enable(is_checked)
    print(f"Target widget {'enabled' if is_checked else 'disabled'}")

# In __init__:
# self.{widget}.Bind(wx.EVT_CHECKBOX, self.on_{widget}_toggle)`,
			kivy: `def on_{widget}_toggle(self, instance, value):
    """Enable/disable another widget based on checkbox"""
    is_checked = self.{widget}.active
    # Update with your target widget name
    self.target_widget.disabled = not is_checked
    print(f"Target widget {'enabled' if is_checked else 'disabled'}")

# In __init__:
# self.{widget}.bind(active=self.on_{widget}_toggle)`,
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
    # Example: self.some_label.config(text=f"Selected: {selected_value}")

# In __init__, create shared IntVar/StringVar:
# self.radio_var = tk.StringVar(value="option1")
# self.{widget}.config(variable=self.radio_var, value="option1",
#                       command=self.on_{widget}_select)`,
		frameworkCode: {
			tkinter: `def on_{widget}_select(self):
    """Handle radio button selection"""
    selected_value = self.radio_var.get()
    print(f"Radio selection changed to: {selected_value}")
    # Update UI or logic based on selection
    # Example: self.some_label.config(text=f"Selected: {selected_value}")

# In __init__, create shared IntVar/StringVar:
# self.radio_var = tk.StringVar(value="option1")
# self.{widget}.config(variable=self.radio_var, value="option1",
#                       command=self.on_{widget}_select)`,
			customtkinter: `def on_{widget}_select(self):
    """Handle radio button selection"""
    selected_value = self.radio_var.get()
    print(f"Radio selection changed to: {selected_value}")
    # Update UI or logic based on selection
    # Example: self.some_label.configure(text=f"Selected: {selected_value}")

# In __init__, create shared IntVar/StringVar:
# self.radio_var = tk.StringVar(value="option1")
# self.{widget}.configure(variable=self.radio_var, value="option1",
#                          command=self.on_{widget}_select)`,
			pyqt: `def on_{widget}_select(self, checked):
    """Handle radio button selection"""
    if checked:
        selected_value = self.{widget}.text()
        print(f"Radio selection changed to: {selected_value}")
        # Update UI or logic based on selection
        # Example: self.some_label.setText(f"Selected: {selected_value}")

# In __init__, connect signal:
# self.{widget}.toggled.connect(self.on_{widget}_select)`,
			toga: `def on_{widget}_select(self, widget):
    """Handle radio button selection"""
    selected_value = self.{widget}.value
    print(f"Radio selection changed to: {selected_value}")
    # Update UI or logic based on selection
    # Example: self.some_label.text = f"Selected: {selected_value}"

# In __init__, bind with:
# self.{widget}.on_change = self.on_{widget}_select`,
			wxpython: `def on_{widget}_select(self, event):
    """Handle radio button selection"""
    import wx
    selected_value = self.{widget}.GetLabel()
    print(f"Radio selection changed to: {selected_value}")
    # Update UI or logic based on selection
    # Example: self.some_label.SetLabel(f"Selected: {selected_value}")

# In __init__, bind with:
# self.{widget}.Bind(wx.EVT_RADIOBUTTON, self.on_{widget}_select)`,
			kivy: `def on_{widget}_select(self, instance, value):
    """Handle radio button selection"""
    if value:  # Only respond when selected (active=True)
        selected_value = instance.text if hasattr(instance, 'text') else str(value)
        print(f"Radio selection changed to: {selected_value}")
        # Update UI or logic based on selection
        # Example: self.some_label.text = f"Selected: {selected_value}"

# In __init__, bind with:
# self.{widget}.bind(active=self.on_{widget}_select)`,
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
    # Example: self.result_label.config(text=f"You chose: {selected}")

# In __init__, bind with:
# self.{widget}.bind("<<ComboboxSelected>>", self.on_{widget}_select)`,
		frameworkCode: {
			tkinter: `def on_{widget}_select(self, event=None):
    """Handle combobox selection change"""
    selected = self.{widget}.get()
    print(f"{widget} selection: {selected}")
    # React to the new selection
    # Example: self.result_label.config(text=f"You chose: {selected}")

# In __init__, bind with:
# self.{widget}.bind("<<ComboboxSelected>>", self.on_{widget}_select)`,
			customtkinter: `def on_{widget}_select(self, choice):
    """Handle combobox selection change"""
    print(f"{widget} selection: {choice}")
    # React to the new selection
    # Example: self.result_label.configure(text=f"You chose: {choice}")

# In __init__, bind with:
# self.{widget}.configure(command=self.on_{widget}_select)`,
			pyqt: `def on_{widget}_select(self, index):
    """Handle combobox selection change"""
    selected = self.{widget}.currentText()
    print(f"{widget} selection: {selected}")
    # React to the new selection
    # Example: self.result_label.setText(f"You chose: {selected}")

# In __init__, connect signal:
# self.{widget}.currentIndexChanged.connect(self.on_{widget}_select)`,
			toga: `def on_{widget}_select(self, widget):
    """Handle combobox selection change"""
    selected = self.{widget}.value
    print(f"{widget} selection: {selected}")
    # React to the new selection
    # Example: self.result_label.text = f"You chose: {selected}"

# In __init__, bind with:
# self.{widget}.on_select = self.on_{widget}_select`,
			wxpython: `def on_{widget}_select(self, event):
    """Handle combobox selection change"""
    import wx
    selected = self.{widget}.GetValue()
    print(f"{widget} selection: {selected}")
    # React to the new selection
    # Example: self.result_label.SetLabel(f"You chose: {selected}")

# In __init__, bind with:
# self.{widget}.Bind(wx.EVT_COMBOBOX, self.on_{widget}_select)`,
			kivy: `def on_{widget}_select(self, instance, value):
    """Handle combobox selection change"""
    selected = self.{widget}.text
    print(f"{widget} selection: {selected}")
    # React to the new selection
    # Example: self.result_label.text = f"You chose: {selected}"

# In __init__, bind with:
# self.{widget}.bind(text=self.on_{widget}_select)`,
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
    print(f"{widget} value changed: {value}")

# In __init__, trace with:
# self.{widget}_var = tk.StringVar()
# self.{widget}.config(textvariable=self.{widget}_var)
# self.{widget}_var.trace('w', self.on_{widget}_change)`,
		frameworkCode: {
			tkinter: `def on_{widget}_change(self, *args):
    """Handle combobox text change"""
    value = self.{widget}.get()
    print(f"{widget} value changed: {value}")

# In __init__, trace with:
# self.{widget}_var = tk.StringVar()
# self.{widget}.config(textvariable=self.{widget}_var)
# self.{widget}_var.trace('w', self.on_{widget}_change)`,
			customtkinter: `def on_{widget}_change(self, *args):
    """Handle combobox text change"""
    value = self.{widget}.get()
    print(f"{widget} value changed: {value}")

# In __init__, trace with:
# self.{widget}_var = tk.StringVar()
# self.{widget}.configure(variable=self.{widget}_var)
# self.{widget}_var.trace('w', self.on_{widget}_change)`,
			pyqt: `def on_{widget}_change(self, text):
    """Handle combobox text change"""
    print(f"{widget} value changed: {text}")

# In __init__, connect signal:
# self.{widget}.currentTextChanged.connect(self.on_{widget}_change)`,
			toga: `def on_{widget}_change(self, widget):
    """Handle combobox text change"""
    value = self.{widget}.value
    print(f"{widget} value changed: {value}")

# In __init__, bind with:
# self.{widget}.on_change = self.on_{widget}_change`,
			wxpython: `def on_{widget}_change(self, event):
    """Handle combobox text change"""
    import wx
    value = self.{widget}.GetValue()
    print(f"{widget} value changed: {value}")

# In __init__, bind with:
# self.{widget}.Bind(wx.EVT_TEXT, self.on_{widget}_change)`,
			kivy: `def on_{widget}_change(self, instance, value):
    """Handle combobox text change"""
    print(f"{widget} value changed: {value}")

# In __init__, bind with:
# self.{widget}.bind(text=self.on_{widget}_change)`,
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
        print(f"{widget} selected: {selected_item}")

# In __init__, bind with:
# self.{widget}.bind("<<ListboxSelect>>", self.on_{widget}_select)`,
		frameworkCode: {
			tkinter: `def on_{widget}_select(self, event=None):
    """Handle listbox selection"""
    selection = self.{widget}.curselection()
    if selection:
        selected_item = self.{widget}.get(selection[0])
        print(f"{widget} selected: {selected_item}")

# In __init__, bind with:
# self.{widget}.bind("<<ListboxSelect>>", self.on_{widget}_select)`,
			customtkinter: `def on_{widget}_select(self, event=None):
    """Handle listbox selection"""
    selection = self.{widget}.curselection()
    if selection:
        selected_item = self.{widget}.get(selection[0])
        print(f"{widget} selected: {selected_item}")

# In __init__, bind with:
# self.{widget}.bind("<<ListboxSelect>>", self.on_{widget}_select)`,
			pyqt: `def on_{widget}_select(self, item):
    """Handle listbox selection"""
    if item:
        selected_item = item.text()
        print(f"{widget} selected: {selected_item}")

# In __init__, connect signal:
# self.{widget}.currentItemChanged.connect(self.on_{widget}_select)`,
			toga: `def on_{widget}_select(self, widget):
    """Handle listbox selection"""
    selected_item = self.{widget}.value
    if selected_item:
        print(f"{widget} selected: {selected_item}")

# In __init__, bind with:
# self.{widget}.on_select = self.on_{widget}_select`,
			wxpython: `def on_{widget}_select(self, event):
    """Handle listbox selection"""
    import wx
    selection = self.{widget}.GetSelection()
    if selection != wx.NOT_FOUND:
        selected_item = self.{widget}.GetString(selection)
        print(f"{widget} selected: {selected_item}")

# In __init__, bind with:
# self.{widget}.Bind(wx.EVT_LISTBOX, self.on_{widget}_select)`,
			kivy: `def on_{widget}_select(self, instance, value):
    """Handle listbox selection"""
    # Kivy ListView/RecycleView selection handling
    if value:
        selected_item = value
        print(f"{widget} selected: {selected_item}")

# For RecycleView, handle selection via SelectableBehavior
# or bind to a custom selection callback`,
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
        # TODO: Open detail view or perform action

# In __init__, bind with:
# self.{widget}.bind("<Double-Button-1>", self.on_{widget}_double_click)`,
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
        print(f"{widget} selected: {text} | values: {values}")

# In __init__, bind with:
# self.{widget}.bind("<<TreeviewSelect>>", self.on_{widget}_select)`,
		frameworkCode: {
			tkinter: `def on_{widget}_select(self, event=None):
    """Handle treeview row selection"""
    selection = self.{widget}.selection()
    if selection:
        item = selection[0]
        values = self.{widget}.item(item, 'values')
        text = self.{widget}.item(item, 'text')
        print(f"{widget} selected: {text} | values: {values}")

# In __init__, bind with:
# self.{widget}.bind("<<TreeviewSelect>>", self.on_{widget}_select)`,
			customtkinter: `def on_{widget}_select(self, event=None):
    """Handle treeview row selection"""
    selection = self.{widget}.selection()
    if selection:
        item = selection[0]
        values = self.{widget}.item(item, 'values')
        text = self.{widget}.item(item, 'text')
        print(f"{widget} selected: {text} | values: {values}")

# In __init__, bind with:
# self.{widget}.bind("<<TreeviewSelect>>", self.on_{widget}_select)`,
			pyqt: `def on_{widget}_select(self, item, column):
    """Handle treeview row selection"""
    from PyQt5.QtWidgets import QTreeWidget
    if item:
        text = item.text(0)
        values = [item.text(i) for i in range(item.columnCount())]
        print(f"{widget} selected: {text} | values: {values}")

# In __init__, connect signal:
# self.{widget}.itemClicked.connect(self.on_{widget}_select)`,
			toga: `def on_{widget}_select(self, widget, row):
    """Handle treeview row selection"""
    if row:
        print(f"{widget} selected row: {row}")

# In __init__, bind with:
# self.{widget}.on_select = self.on_{widget}_select`,
			wxpython: `def on_{widget}_select(self, event):
    """Handle treeview row selection"""
    import wx
    item = event.GetItem()
    if item.IsOk():
        text = self.{widget}.GetItemText(item)
        print(f"{widget} selected: {text}")

# In __init__, bind with:
# self.{widget}.Bind(wx.EVT_TREE_SEL_CHANGED, self.on_{widget}_select)`,
			kivy: `def on_{widget}_select(self, instance, value):
    """Handle treeview row selection"""
    # Kivy TreeView selection handling
    if value and value.is_selected:
        text = value.text if hasattr(value, 'text') else str(value)
        print(f"{widget} selected: {text}")

# In __init__, bind with:
# from kivy.uix.treeview import TreeView
# self.{widget}.bind(selected_node=self.on_{widget}_select)`,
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
    # Lazy-load children if needed

# In __init__, bind with:
# self.{widget}.bind("<<TreeviewOpen>>", self.on_{widget}_expand)`,
		frameworkCode: {
			tkinter: `def on_{widget}_expand(self, event=None):
    """Handle treeview node expansion"""
    item = self.{widget}.focus()
    children = self.{widget}.get_children(item)
    print(f"{widget} node expanded: {item} ({len(children)} children)")
    # Lazy-load children if needed

# In __init__, bind with:
# self.{widget}.bind("<<TreeviewOpen>>", self.on_{widget}_expand)`,
			customtkinter: `def on_{widget}_expand(self, event=None):
    """Handle treeview node expansion"""
    item = self.{widget}.focus()
    children = self.{widget}.get_children(item)
    print(f"{widget} node expanded: {item} ({len(children)} children)")
    # Lazy-load children if needed

# In __init__, bind with:
# self.{widget}.bind("<<TreeviewOpen>>", self.on_{widget}_expand)`,
			pyqt: `def on_{widget}_expand(self, item):
    """Handle treeview node expansion"""
    if item:
        child_count = item.childCount()
        print(f"{widget} node expanded: {item.text(0)} ({child_count} children)")
        # Lazy-load children if needed

# In __init__, connect signal:
# self.{widget}.itemExpanded.connect(self.on_{widget}_expand)`,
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
        # Lazy-load children if needed

# In __init__, bind with:
# self.{widget}.Bind(wx.EVT_TREE_ITEM_EXPANDED, self.on_{widget}_expand)`,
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
    print(f"{widget} value: {formatted}")

# In __init__, attach with:
# self.{widget}.config(command=self.on_{widget}_change)`,
		frameworkCode: {
			tkinter: `def on_{widget}_change(self, value):
    """Handle slider value change"""
    numeric_value = float(value)
    formatted = f"{numeric_value:.1f}"
    # Update a label to show the current value
    # self.value_label.config(text=formatted)
    print(f"{widget} value: {formatted}")

# In __init__, attach with:
# self.{widget}.config(command=self.on_{widget}_change)`,
			customtkinter: `def on_{widget}_change(self, value):
    """Handle slider value change"""
    formatted = f"{value:.1f}"
    # Update a label to show the current value
    # self.value_label.configure(text=formatted)
    print(f"{widget} value: {formatted}")

# In __init__, attach with:
# self.{widget}.configure(command=self.on_{widget}_change)`,
			pyqt: `def on_{widget}_change(self, value):
    """Handle slider value change"""
    formatted = f"{value:.1f}"
    # Update a label to show the current value
    # self.value_label.setText(formatted)
    print(f"{widget} value: {formatted}")

# In __init__, connect signal:
# self.{widget}.valueChanged.connect(self.on_{widget}_change)`,
			toga: `def on_{widget}_change(self, widget):
    """Handle slider value change"""
    value = self.{widget}.value
    formatted = f"{value:.1f}"
    # Update a label to show the current value
    # self.value_label.text = formatted
    print(f"{widget} value: {formatted}")

# In __init__, bind with:
# self.{widget}.on_change = self.on_{widget}_change`,
			wxpython: `def on_{widget}_change(self, event):
    """Handle slider value change"""
    import wx
    value = self.{widget}.GetValue()
    formatted = f"{value:.1f}"
    # Update a label to show the current value
    # self.value_label.SetLabel(formatted)
    print(f"{widget} value: {formatted}")

# In __init__, bind with:
# self.{widget}.Bind(wx.EVT_SLIDER, self.on_{widget}_change)`,
			kivy: `def on_{widget}_change(self, instance, value):
    """Handle slider value change"""
    formatted = f"{value:.1f}"
    # Update a label to show the current value
    # self.value_label.text = formatted
    print(f"{widget} value: {formatted}")

# In __init__, bind with:
# self.{widget}.bind(value=self.on_{widget}_change)`,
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
    self.{widget}_label.config(text=formatted)  # Rename to your label widget

# In __init__:
# self.{widget}.config(command=self.on_{widget}_change)`,
		frameworkCode: {
			tkinter: `def on_{widget}_change(self, value):
    """Update label with current slider value"""
    formatted = f"{float(value):.0f}"
    self.{widget}_label.config(text=formatted)  # Rename to your label widget

# In __init__:
# self.{widget}.config(command=self.on_{widget}_change)`,
			customtkinter: `def on_{widget}_change(self, value):
    """Update label with current slider value"""
    formatted = f"{value:.0f}"
    self.{widget}_label.configure(text=formatted)  # Rename to your label widget

# In __init__:
# self.{widget}.configure(command=self.on_{widget}_change)`,
			pyqt: `def on_{widget}_change(self, value):
    """Update label with current slider value"""
    formatted = f"{value:.0f}"
    self.{widget}_label.setText(formatted)  # Rename to your label widget

# In __init__:
# self.{widget}.valueChanged.connect(self.on_{widget}_change)`,
			toga: `def on_{widget}_change(self, widget):
    """Update label with current slider value"""
    value = self.{widget}.value
    formatted = f"{value:.0f}"
    self.{widget}_label.text = formatted  # Rename to your label widget

# In __init__:
# self.{widget}.on_change = self.on_{widget}_change`,
			wxpython: `def on_{widget}_change(self, event):
    """Update label with current slider value"""
    import wx
    value = self.{widget}.GetValue()
    formatted = f"{value:.0f}"
    self.{widget}_label.SetLabel(formatted)  # Rename to your label widget

# In __init__:
# self.{widget}.Bind(wx.EVT_SLIDER, self.on_{widget}_change)`,
			kivy: `def on_{widget}_change(self, instance, value):
    """Update label with current slider value"""
    formatted = f"{value:.0f}"
    self.{widget}_label.text = formatted  # Rename to your label widget

# In __init__:
# self.{widget}.bind(value=self.on_{widget}_change)`,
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
        print(f"{widget} invalid value: {value}")

# In __init__, attach with:
# self.{widget}.config(command=self.on_{widget}_change)`,
		frameworkCode: {
			tkinter: `def on_{widget}_change(self):
    """Handle spinbox value change"""
    value = self.{widget}.get()
    try:
        numeric_value = float(value)
        print(f"{widget} changed to: {numeric_value}")
    except ValueError:
        print(f"{widget} invalid value: {value}")

# In __init__, attach with:
# self.{widget}.config(command=self.on_{widget}_change)`,
			customtkinter: `def on_{widget}_change(self):
    """Handle spinbox value change"""
    value = self.{widget}.get()
    try:
        numeric_value = float(value)
        print(f"{widget} changed to: {numeric_value}")
    except ValueError:
        print(f"{widget} invalid value: {value}")

# In __init__, attach with:
# self.{widget}.configure(command=self.on_{widget}_change)`,
			pyqt: `def on_{widget}_change(self, value):
    """Handle spinbox value change"""
    print(f"{widget} changed to: {value}")

# In __init__, connect signal:
# self.{widget}.valueChanged.connect(self.on_{widget}_change)`,
			toga: `def on_{widget}_change(self, widget):
    """Handle spinbox value change"""
    value = self.{widget}.value
    print(f"{widget} changed to: {value}")

# In __init__, bind with:
# self.{widget}.on_change = self.on_{widget}_change`,
			wxpython: `def on_{widget}_change(self, event):
    """Handle spinbox value change"""
    import wx
    value = self.{widget}.GetValue()
    print(f"{widget} changed to: {value}")

# In __init__, bind with:
# self.{widget}.Bind(wx.EVT_SPINCTRL, self.on_{widget}_change)`,
			kivy: `def on_{widget}_change(self, instance, value):
    """Handle spinbox value change"""
    print(f"{widget} changed to: {value}")

# In __init__, bind with:
# self.{widget}.bind(text=self.on_{widget}_change)  # Kivy TextInput-based spinbox`,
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
    current = self.{widget}.value
    if current < 100:
        self.{widget}.value = current + 5
        print(f"{widget} progress: {self.{widget}.value}%")
    else:
        self.{widget}.value = 0
        print("{widget} progress reset")`,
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
    await self.main_window.info_dialog("Done", "Operation completed successfully!")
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
    print(f"{widget} switched to tab {tab_index}: '{tab_text}'")

# In __init__, bind with:
# self.{widget}.bind("<<NotebookTabChanged>>", self.on_{widget}_tab_change)`,
		frameworkCode: {
			tkinter: `def on_{widget}_tab_change(self, event=None):
    """Handle notebook tab change"""
    selected_tab = self.{widget}.select()
    tab_text = self.{widget}.tab(selected_tab, "text")
    tab_index = self.{widget}.index(selected_tab)
    print(f"{widget} switched to tab {tab_index}: '{tab_text}'")

# In __init__, bind with:
# self.{widget}.bind("<<NotebookTabChanged>>", self.on_{widget}_tab_change)`,
			customtkinter: `def on_{widget}_tab_change(self):
    """Handle notebook tab change"""
    tab_text = self.{widget}.get()
    print(f"{widget} switched to tab: '{tab_text}'")

# In __init__, bind with:
# self.{widget}.configure(command=self.on_{widget}_tab_change)`,
			pyqt: `def on_{widget}_tab_change(self, index):
    """Handle notebook tab change"""
    tab_text = self.{widget}.tabText(index)
    print(f"{widget} switched to tab {index}: '{tab_text}'")

# In __init__, connect signal:
# self.{widget}.currentChanged.connect(self.on_{widget}_tab_change)`,
			toga: `def on_{widget}_select(self, widget, option):
    """Handle notebook tab change"""
    print(f"{widget} switched to tab: {option}")

# In __init__, bind with:
# self.{widget}.on_select = self.on_{widget}_select`,
			wxpython: `def on_{widget}_tab_change(self, event):
    """Handle notebook tab change"""
    import wx
    tab_index = event.GetSelection()
    tab_text = self.{widget}.GetPageText(tab_index)
    print(f"{widget} switched to tab {tab_index}: '{tab_text}'")

# In __init__, bind with:
# self.{widget}.Bind(wx.EVT_NOTEBOOK_PAGE_CHANGED, self.on_{widget}_tab_change)`,
			kivy: `def on_{widget}_tab_change(self, instance, value):
    """Handle notebook tab change"""
    from kivy.uix.tabbedpanel import TabbedPanel
    tab_text = value.text if value else ""
    print(f"{widget} switched to tab: '{tab_text}'")

# In __init__, bind with:
# self.{widget}.bind(current_tab=self.on_{widget}_tab_change)`,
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
    self.{widget}.create_oval(x-3, y-3, x+3, y+3, fill="blue")

# In __init__, bind with:
# self.{widget}.bind("<Button-1>", self.on_{widget}_click)`,
		frameworkCode: {
			tkinter: `def on_{widget}_click(self, event):
    """Handle canvas click"""
    x, y = event.x, event.y
    print(f"{widget} clicked at ({x}, {y})")
    # Draw a small dot at click position
    self.{widget}.create_oval(x-3, y-3, x+3, y+3, fill="blue")

# In __init__, bind with:
# self.{widget}.bind("<Button-1>", self.on_{widget}_click)`,
			customtkinter: `def on_{widget}_click(self, event):
    """Handle canvas click"""
    x, y = event.x, event.y
    print(f"{widget} clicked at ({x}, {y})")
    # Draw a small dot at click position
    self.{widget}.create_oval(x-3, y-3, x+3, y+3, fill="blue")

# In __init__, bind with:
# self.{widget}.bind("<Button-1>", self.on_{widget}_click)`,
			pyqt: `def on_{widget}_click(self, event):
    """Handle canvas click"""
    from PyQt5.QtWidgets import QGraphicsEllipseItem
    from PyQt5.QtGui import QBrush, QColor
    x, y = event.pos().x(), event.pos().y()
    print(f"{widget} clicked at ({x}, {y})")
    # Draw a small dot at click position
    ellipse = QGraphicsEllipseItem(x-3, y-3, 6, 6)
    ellipse.setBrush(QBrush(QColor("blue")))
    self.{widget}.scene().addItem(ellipse)

# In __init__, enable mouse tracking:
# self.{widget}.setMouseTracking(True)
# self.{widget}.mousePressEvent = self.on_{widget}_click`,
			toga: `def on_{widget}_press(self, widget, x, y):
    """Handle canvas click"""
    print(f"{widget} clicked at ({x}, {y})")
    # Toga Canvas doesn't support interactive drawing in the same way
    # You would need to redraw the entire canvas

# In __init__, bind with:
# self.{widget}.on_press = self.on_{widget}_press`,
			wxpython: `def on_{widget}_click(self, event):
    """Handle canvas click"""
    import wx
    x, y = event.GetX(), event.GetY()
    print(f"{widget} clicked at ({x}, {y})")
    # Draw a small dot at click position
    dc = wx.ClientDC(self.{widget})
    dc.SetBrush(wx.Brush(wx.BLUE))
    dc.DrawCircle(x, y, 3)

# In __init__, bind with:
# self.{widget}.Bind(wx.EVT_LEFT_DOWN, self.on_{widget}_click)`,
			kivy: `def on_{widget}_click(self, instance, touch):
    """Handle canvas click"""
    if self.{widget}.collide_point(*touch.pos):
        x, y = touch.pos
        print(f"{widget} clicked at ({x}, {y})")
        # Draw a small dot at click position
        from kivy.graphics import Color, Ellipse
        with self.{widget}.canvas:
            Color(0, 0, 1, 1)  # Blue
            Ellipse(pos=(x-3, y-3), size=(6, 6))

# In __init__, bind with:
# self.{widget}.bind(on_touch_down=self.on_{widget}_click)`,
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
    self.{widget}.create_text(width//2, height//2, text="Canvas", font=("Arial", 14))

# In __init__, bind with:
# self.{widget}.bind("<Configure>", self.on_{widget}_draw)`,
		frameworkCode: {
			tkinter: `def on_{widget}_draw(self, event=None):
    """Redraw canvas content"""
    self.{widget}.delete("all")
    width = self.{widget}.winfo_width()
    height = self.{widget}.winfo_height()
    # Draw background
    self.{widget}.create_rectangle(0, 0, width, height, fill="white")
    # Add your drawing code here
    self.{widget}.create_text(width//2, height//2, text="Canvas", font=("Arial", 14))

# In __init__, bind with:
# self.{widget}.bind("<Configure>", self.on_{widget}_draw)`,
			customtkinter: `def on_{widget}_draw(self, event=None):
    """Redraw canvas content"""
    self.{widget}.delete("all")
    width = self.{widget}.winfo_width()
    height = self.{widget}.winfo_height()
    # Draw background
    self.{widget}.create_rectangle(0, 0, width, height, fill="white")
    # Add your drawing code here
    self.{widget}.create_text(width//2, height//2, text="Canvas", font=("Arial", 14))

# In __init__, bind with:
# self.{widget}.bind("<Configure>", self.on_{widget}_draw)`,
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
    scene.addItem(text)

# In __init__, override resizeEvent or connect to a custom signal`,
			toga: `def on_{widget}_draw(self, widget, context):
    """Redraw canvas content"""
    # Toga canvas uses drawing primitives
    # Clear and redraw
    context.clear()
    # Add your drawing code here using context methods

# In __init__:
# self.{widget}.on_draw = self.on_{widget}_draw`,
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
    dc.DrawText("Canvas", width//2, height//2)

# In __init__, bind with:
# self.{widget}.Bind(wx.EVT_PAINT, self.on_{widget}_draw)`,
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
        Rectangle(texture=label.texture, pos=(self.{widget}.x + width//2, self.{widget}.y + height//2), size=label.texture.size)

# In __init__, bind with:
# self.{widget}.bind(size=self.on_{widget}_draw, pos=self.on_{widget}_draw)`,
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
    # TODO: Add action for image click (e.g., open full-size view)

# In __init__, bind with:
# self.{widget}.bind("<Button-1>", self.on_{widget}_click)`,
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
        print(f"Date error: {e}")

# In __init__, bind with:
# self.{widget}.bind("<<DateEntrySelected>>", self.on_{widget}_date_change)`,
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
		imports: ["import webbrowser"],
		pythonCode: `def on_{widget}_click(self, event=None):
    """Open hyperlink in browser"""
    url = "https://example.com"  # Update with your URL
    try:
        webbrowser.open(url)
        print(f"Opened URL: {url}")
    except Exception as e:
        print(f"Failed to open URL: {e}")

# In __init__, bind with:
# self.{widget}.bind("<Button-1>", self.on_{widget}_click)`,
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
        filepath = await self.main_window.open_file_dialog(
            title="Select File",
            file_types=["txt", "py"]
        )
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
	},

	// ─── Webview ──────────────────────────────────────────────────────────────
	{
		id: "webview-navigate",
		name: "Webview Navigate",
		description: "Navigates the webview to a URL",
		category: "navigation",
		applicableWidgets: ["webview"],
		pythonCode: `def on_{widget}_navigate(self, url=None):
    """Navigate webview to URL"""
    target_url = url or "https://example.com"
    try:
        # Adjust API to match your webview library
        self.{widget}.load_url(target_url)
        print(f"{widget} navigating to: {target_url}")
    except Exception as e:
        print(f"{widget} navigation failed: {e}")`,
	},

	{
		id: "webview-load",
		name: "Webview Load Complete",
		description: "Handles the webview page load completion",
		category: "utility",
		applicableWidgets: ["webview"],
		pythonCode: `def on_{widget}_load(self):
    """Handle webview page load complete"""
    print("{widget} page loaded")
    # Access page title or run JS if your webview supports it
    # title = self.{widget}.get_title()
    # print(f"Page title: {title}")`,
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
        print(f"{widget} row selected: {row_data}")

# In __init__, bind with:
# self.{widget}.bind("<<TreeviewSelect>>", self.on_{widget}_select)`,
		frameworkCode: {
			tkinter: `def on_{widget}_select(self, event=None):
    """Handle table row selection"""
    selection = self.{widget}.selection()
    if selection:
        item = selection[0]
        row_data = self.{widget}.item(item, 'values')
        print(f"{widget} row selected: {row_data}")

# In __init__, bind with:
# self.{widget}.bind("<<TreeviewSelect>>", self.on_{widget}_select)`,
			customtkinter: `def on_{widget}_select(self, event=None):
    """Handle table row selection"""
    selection = self.{widget}.selection()
    if selection:
        item = selection[0]
        row_data = self.{widget}.item(item, 'values')
        print(f"{widget} row selected: {row_data}")

# In __init__, bind with:
# self.{widget}.bind("<<TreeviewSelect>>", self.on_{widget}_select)`,
			pyqt: `def on_{widget}_select(self, item):
    """Handle table row selection"""
    if item:
        row = item.row()
        row_data = [self.{widget}.item(row, col).text() if self.{widget}.item(row, col) else ''
                    for col in range(self.{widget}.columnCount())]
        print(f"{widget} row selected: {row_data}")

# In __init__, connect signal:
# self.{widget}.itemClicked.connect(self.on_{widget}_select)`,
			toga: `def on_{widget}_select(self, widget, row):
    """Handle table row selection"""
    if row:
        print(f"{widget} row selected: {row}")

# In __init__, bind with:
# self.{widget}.on_select = self.on_{widget}_select`,
			wxpython: `def on_{widget}_select(self, event):
    """Handle table row selection"""
    import wx
    row = event.GetRow()
    if row >= 0:
        row_data = [self.{widget}.GetCellValue(row, col)
                    for col in range(self.{widget}.GetNumberCols())]
        print(f"{widget} row selected: {row_data}")

# In __init__, bind with:
# self.{widget}.Bind(wx.grid.EVT_GRID_SELECT_CELL, self.on_{widget}_select)`,
			kivy: `def on_{widget}_select(self, instance, value):
    """Handle table row selection"""
    # Kivy RecycleView selection handling
    if value:
        print(f"{widget} row selected: {value}")

# For RecycleView, implement SelectableBehavior on items
# or use a custom on_press callback for each row widget`,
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
    self.{widget}.heading(col, command=lambda: self.on_{widget}_sort(col, not reverse))

# In __init__, bind column headers:
# for col in self.{widget}['columns']:
#     self.{widget}.heading(col, command=lambda c=col: self.on_{widget}_sort(c))`,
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
    # TODO: Identify which data point was clicked and show tooltip

# In __init__, bind with:
# self.{widget}.bind("<Button-1>", self.on_{widget}_click)`,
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
			tkinter: `def on_{widget}_toggle(self):
    """Toggle LED state"""
    self.{widget}_state = not getattr(self, '{widget}_state', False)
    on_color = "green"
    off_color = "gray"
    color = on_color if self.{widget}_state else off_color
    # Update the LED indicator (canvas oval or label)
    self.{widget}.config(bg=color)
    print(f"{widget} LED is now {'ON' if self.{widget}_state else 'OFF'}")`,
			customtkinter: `def on_{widget}_toggle(self):
    """Toggle LED state"""
    self.{widget}_state = not getattr(self, '{widget}_state', False)
    on_color = "green"
    off_color = "gray"
    color = on_color if self.{widget}_state else off_color
    # Update the LED indicator (canvas oval or label)
    self.{widget}.configure(fg_color=color)
    print(f"{widget} LED is now {'ON' if self.{widget}_state else 'OFF'}")`,
			pyqt: `def on_{widget}_toggle(self):
    """Toggle LED state"""
    self.{widget}_state = not getattr(self, '{widget}_state', False)
    on_color = "green"
    off_color = "gray"
    color = on_color if self.{widget}_state else off_color
    # Update the LED indicator (set background color)
    self.{widget}.setStyleSheet(f"background-color: {color}")
    print(f"{widget} LED is now {'ON' if self.{widget}_state else 'OFF'}")`,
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
    # self.date_label.config(text=str(selected_date))

# In __init__, bind with:
# self.{widget}.bind("<<CalendarSelected>>", self.on_{widget}_date_select)`,
		frameworkCode: {
			tkinter: `def on_{widget}_date_select(self, event=None):
    """Handle calendar date selection"""
    selected_date = self.{widget}.get_date()
    print(f"{widget} date selected: {selected_date}")
    # Update display label
    # self.date_label.config(text=str(selected_date))

# In __init__, bind with:
# self.{widget}.bind("<<CalendarSelected>>", self.on_{widget}_date_select)`,
			customtkinter: `def on_{widget}_date_select(self, event=None):
    """Handle calendar date selection"""
    selected_date = self.{widget}.get_date()
    print(f"{widget} date selected: {selected_date}")
    # Update display label
    # self.date_label.configure(text=str(selected_date))

# In __init__, bind with:
# self.{widget}.bind("<<CalendarSelected>>", self.on_{widget}_date_select)`,
			pyqt: `def on_{widget}_date_select(self, date):
    """Handle calendar date selection"""
    from PyQt5.QtCore import QDate
    selected_date = self.{widget}.selectedDate()
    print(f"{widget} date selected: {selected_date.toString()}")
    # Update display label
    # self.date_label.setText(selected_date.toString())

# In __init__, connect signal:
# self.{widget}.selectionChanged.connect(self.on_{widget}_date_select)`,
			toga: `def on_{widget}_change(self, widget):
    """Handle calendar date selection"""
    selected_date = self.{widget}.value
    print(f"{widget} date selected: {selected_date}")
    # Update display label
    # self.date_label.text = str(selected_date)

# In __init__, bind with:
# self.{widget}.on_change = self.on_{widget}_change`,
			wxpython: `def on_{widget}_date_select(self, event):
    """Handle calendar date selection"""
    import wx.adv
    selected_date = self.{widget}.GetDate()
    print(f"{widget} date selected: {selected_date.Format('%Y-%m-%d')}")
    # Update display label
    # self.date_label.SetLabel(selected_date.Format('%Y-%m-%d'))

# In __init__, bind with:
# self.{widget}.Bind(wx.adv.EVT_CALENDAR_SEL_CHANGED, self.on_{widget}_date_select)`,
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
		pythonCode: `def update_{widget}(self, message, timeout_ms=5000):
    """Update status bar message"""
    self.{widget}.config(text=message)
    print(f"{widget} updated: {message}")
    # Optionally clear after timeout
    if timeout_ms > 0:
        self.root.after(timeout_ms, lambda: self.{widget}.config(text="Ready"))`,
		frameworkCode: {
			tkinter: `def update_{widget}(self, message, timeout_ms=5000):
    """Update status bar message"""
    self.{widget}.config(text=message)
    print(f"{widget} updated: {message}")
    # Optionally clear after timeout
    if timeout_ms > 0:
        self.root.after(timeout_ms, lambda: self.{widget}.config(text="Ready"))`,
			customtkinter: `def update_{widget}(self, message, timeout_ms=5000):
    """Update status bar message"""
    self.{widget}.configure(text=message)
    print(f"{widget} updated: {message}")
    # Optionally clear after timeout
    if timeout_ms > 0:
        self.after(timeout_ms, lambda: self.{widget}.configure(text="Ready"))`,
			pyqt: `def update_{widget}(self, message, timeout_ms=5000):
    """Update status bar message"""
    from PyQt5.QtCore import QTimer
    self.{widget}.setText(message)
    print(f"{widget} updated: {message}")
    # Optionally clear after timeout
    if timeout_ms > 0:
        QTimer.singleShot(timeout_ms, lambda: self.{widget}.setText("Ready"))`,
			toga: `async def update_{widget}(self, message, timeout_ms=5000):
    """Update status bar message"""
    import asyncio
    self.{widget}.text = message
    print(f"{widget} updated: {message}")
    # Optionally clear after timeout
    if timeout_ms > 0:
        await asyncio.sleep(timeout_ms / 1000)
        self.{widget}.text = "Ready"`,
			wxpython: `def update_{widget}(self, message, timeout_ms=5000):
    """Update status bar message"""
    import wx
    self.{widget}.SetLabel(message)
    print(f"{widget} updated: {message}")
    # Optionally clear after timeout
    if timeout_ms > 0:
        wx.CallLater(timeout_ms, lambda: self.{widget}.SetLabel("Ready"))`,
			kivy: `def update_{widget}(self, message, timeout_ms=5000):
    """Update status bar message"""
    from kivy.clock import Clock
    self.{widget}.text = message
    print(f"{widget} updated: {message}")
    # Optionally clear after timeout
    if timeout_ms > 0:
        Clock.schedule_once(lambda dt: setattr(self.{widget}, 'text', 'Ready'), timeout_ms / 1000)`,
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
    # TODO: Implement menu action

# In __init__, add menu command:
# menu.add_command(label="My Item", command=self.on_{widget}_item_click)`,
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
    # TODO: Implement toolbar action

# In __init__, create toolbar button:
# btn = tk.Button(self.{widget}, text="Action", command=self.on_{widget}_button_click)
# btn.pack(side=tk.LEFT, padx=2, pady=2)`,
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
    # TODO: React to state change

# In __init__:
# self.{widget}_var = tk.BooleanVar()
# self.{widget}.config(variable=self.{widget}_var, command=self.on_{widget}_toggle)`,
		frameworkCode: {
			tkinter: `def on_{widget}_toggle(self):
    """Handle toggle switch state change"""
    state = self.{widget}_var.get()
    print(f"{widget} switched {'ON' if state else 'OFF'}")
    # TODO: React to state change

# In __init__:
# self.{widget}_var = tk.BooleanVar()
# self.{widget}.config(variable=self.{widget}_var, command=self.on_{widget}_toggle)`,
			customtkinter: `def on_{widget}_toggle(self):
    """Handle toggle switch state change"""
    state = self.{widget}.get()
    print(f"{widget} switched {'ON' if state else 'OFF'}")
    # TODO: React to state change

# In __init__:
# self.{widget}.configure(command=self.on_{widget}_toggle)`,
			pyqt: `def on_{widget}_toggle(self, checked):
    """Handle toggle switch state change"""
    print(f"{widget} switched {'ON' if checked else 'OFF'}")
    # TODO: React to state change

# In __init__:
# self.{widget}.toggled.connect(self.on_{widget}_toggle)`,
			toga: `def on_{widget}_change(self, widget):
    """Handle toggle switch state change"""
    state = self.{widget}.value
    print(f"{widget} switched {'ON' if state else 'OFF'}")
    # TODO: React to state change

# In __init__:
# self.{widget}.on_change = self.on_{widget}_change`,
			wxpython: `def on_{widget}_toggle(self, event):
    """Handle toggle switch state change"""
    import wx
    state = self.{widget}.GetValue()
    print(f"{widget} switched {'ON' if state else 'OFF'}")
    # TODO: React to state change

# In __init__:
# self.{widget}.Bind(wx.EVT_TOGGLEBUTTON, self.on_{widget}_toggle)`,
			kivy: `def on_{widget}_toggle(self, instance, value):
    """Handle toggle switch state change"""
    state = self.{widget}.active
    print(f"{widget} switched {'ON' if state else 'OFF'}")
    # TODO: React to state change

# In __init__:
# self.{widget}.bind(active=self.on_{widget}_toggle)`,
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
    print(f"{widget} scrolled: {args}")

# In __init__, link scrollbar:
# self.{widget}.config(command=self.target_widget.yview)
# self.target_widget.config(yscrollcommand=self.{widget}.set)`,
		frameworkCode: {
			tkinter: `def on_{widget}_scroll(self, *args):
    """Handle scrollbar movement"""
    # Link scrollbar to a target widget
    self.target_widget.yview(*args)  # Replace with your scrollable widget
    print(f"{widget} scrolled: {args}")

# In __init__, link scrollbar:
# self.{widget}.config(command=self.target_widget.yview)
# self.target_widget.config(yscrollcommand=self.{widget}.set)`,
			customtkinter: `def on_{widget}_scroll(self, *args):
    """Handle scrollbar movement"""
    # Link scrollbar to a target widget
    self.target_widget.yview(*args)  # Replace with your scrollable widget
    print(f"{widget} scrolled: {args}")

# In __init__, link scrollbar:
# self.{widget}.configure(command=self.target_widget.yview)
# self.target_widget.configure(yscrollcommand=self.{widget}.set)`,
			pyqt: `def on_{widget}_scroll(self, value):
    """Handle scrollbar movement"""
    # PyQt scrollbars are usually auto-linked
    print(f"{widget} scrolled to: {value}")

# In __init__, link scrollbar:
# self.{widget}.valueChanged.connect(self.on_{widget}_scroll)`,
			toga: `def on_{widget}_scroll(self, widget):
    """Handle scrollbar movement"""
    # Toga containers handle scrolling automatically
    print(f"{widget} scrolled")

# Note: Toga ScrollContainer manages scrolling internally`,
			wxpython: `def on_{widget}_scroll(self, event):
    """Handle scrollbar movement"""
    import wx
    value = self.{widget}.GetThumbPosition()
    print(f"{widget} scrolled to: {value}")

# In __init__, link scrollbar:
# self.{widget}.Bind(wx.EVT_SCROLL, self.on_{widget}_scroll)`,
			kivy: `def on_{widget}_scroll(self, instance, value):
    """Handle scrollbar movement"""
    print(f"{widget} scrolled to: {value}")

# Kivy ScrollView handles scrolling automatically
# In __init__, bind with:
# self.{widget}.bind(scroll_y=self.on_{widget}_scroll)`,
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
        pass

# In __init__, bind with:
# self.{widget}.bind("<B1-Motion>", self.on_{widget}_sash_move)`,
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
        # Re-layout children if necessary

# In __init__, bind with:
# self.{widget}.bind("<Configure>", self.on_{widget}_configure)`,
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
        await self.main_window.info_dialog(title, message)
    elif kind == "warning":
        await self.main_window.info_dialog(title, message)
    elif kind == "error":
        await self.main_window.error_dialog(title, message)
    elif kind == "question":
        result = await self.main_window.question_dialog(title, message)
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

/**
 * Get event handlers by category
 */
export function getHandlersByCategory(
	category: EventHandler["category"],
): EventHandler[] {
	return EVENT_HANDLERS.filter((handler) => handler.category === category);
}

/**
 * Generate event handler code for a widget
 */
export function generateEventHandlerCode(
	handler: EventHandler,
	widgetName: string,
	framework: string = 'tkinter',
): string {
	// Use framework-specific code if available (highest priority)
	if ((handler as any).frameworkCode && (handler as any).frameworkCode[framework]) {
		let code = (handler as any).frameworkCode[framework] as string;
		code = code.replace(/{widget}/g, widgetName);
		// Replace generic "on_widget_click" patterns with actual widget name
		code = code.replace(/on_\{widget\}_/g, `on_${widgetName}_`);
		return code;
	}
	// For PyQt, generate handler-specific code instead of converting TKinter
	if (framework === 'pyqt' && handler.id === 'browse-file') {
		const pyqtCode = `def on_${widgetName}_click(self):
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
        print(f"Selected file: {filename}")`;

		return pyqtCode;
	}

	if (framework === 'pyqt' && handler.id === 'save-file') {
		return `def on_${widgetName}_click(self):
    """Save content to file"""
    from PyQt5.QtWidgets import QFileDialog

    filename, _ = QFileDialog.getSaveFileName(
        self,
        "Save File",
        "",
        "Text files (*.txt);;All files (*.*)"
    )

    if filename:
        try:
            with open(filename, 'w') as f:
                # Get content from your widget (update widget name)
                # content = self.text_edit.toPlainText()
                # f.write(content)
                f.write("Your content here")
            print(f"File saved: {filename}")
        except Exception as e:
            print(f"Error saving file: {e}")`;
	}

	// For TKinter and CustomTkinter, use the template
	let code = handler.pythonCode.replace(/{widget}/g, widgetName);

	// For other PyQt handlers, apply generic conversions
	if (framework === 'pyqt') {
		// Replace TKinter-style .get() with PyQt equivalents
		code = code.replace(/\.get\(\)/g, '.text()');  // For QLineEdit
		code = code.replace(/\.get\((\d+), (\d+)\)/g, '.toPlainText()');  // For QTextEdit

		// Replace messagebox imports and calls
		code = code.replace(/from tkinter import messagebox/g, 'from PyQt5.QtWidgets import QMessageBox');
		code = code.replace(/import tkinter\.messagebox as messagebox/g, 'from PyQt5.QtWidgets import QMessageBox');

		// Replace messagebox method calls
		code = code.replace(/messagebox\.showinfo\((.*?),\s*(.*?)\)/g, 'QMessageBox.information(self, $1, $2)');
		code = code.replace(/messagebox\.showerror\((.*?),\s*(.*?)\)/g, 'QMessageBox.critical(self, $1, $2)');
		code = code.replace(/messagebox\.showwarning\((.*?),\s*(.*?)\)/g, 'QMessageBox.warning(self, $1, $2)');
		code = code.replace(/messagebox\.askyesno\((.*?),\s*(.*?)\)/g, 'QMessageBox.question(self, $1, $2) == QMessageBox.Yes');

		// Replace .insert() with PyQt equivalents
		code = code.replace(/\.insert\("end",\s*(.*?)\)/g, '.append($1)');
		code = code.replace(/\.insert\(0,\s*(.*?)\)/g, '.setText($1)');

		// Replace .delete() with clear()
		code = code.replace(/\.delete\(0, "end"\)/g, '.clear()');
		code = code.replace(/\.delete\("1.0", "end"\)/g, '.clear()');

	}

	// For wxPython, apply conversions from Tkinter-style code
	if (framework === 'wxpython') {
		// Fix function signature: (self) → (self, event)
		code = code.replace(/^((?:async\s+)?def\s+\w+)\(self\)\s*:/, '$1(self, event):');

		// Replace .get() with wxPython equivalents
		code = code.replace(/\.get\(\)/g, '.GetValue()');
		code = code.replace(/\.get\((\d+), (\d+)\)/g, '.GetValue()');

		// Replace .config( and .configure( with wxPython style
		code = code.replace(/\.config\(text=/g, '.SetLabel(');
		code = code.replace(/\.configure\(text=/g, '.SetLabel(');

		// Replace messagebox imports
		code = code.replace(/from tkinter import messagebox\n?/g, '');
		code = code.replace(/import tkinter\.messagebox as messagebox\n?/g, '');

		// Replace messagebox calls with wx.MessageBox
		code = code.replace(/messagebox\.showinfo\((.*?),\s*(.*?)\)/g, 'wx.MessageBox($2, $1, wx.OK | wx.ICON_INFORMATION)');
		code = code.replace(/messagebox\.showerror\((.*?),\s*(.*?)\)/g, 'wx.MessageBox($2, $1, wx.OK | wx.ICON_ERROR)');
		code = code.replace(/messagebox\.showwarning\((.*?),\s*(.*?)\)/g, 'wx.MessageBox($2, $1, wx.OK | wx.ICON_WARNING)');
		code = code.replace(/messagebox\.askyesno\((.*?),\s*(.*?)\)/g, 'wx.MessageBox($2, $1, wx.YES_NO | wx.ICON_QUESTION) == wx.YES');

		// Replace .insert() with wxPython equivalents
		code = code.replace(/\.insert\("end",\s*(.*?)\)/g, '.AppendText($1)');
		code = code.replace(/\.insert\(0,\s*(.*?)\)/g, '.SetValue($1)');

		// Replace .delete() with wxPython equivalents
		code = code.replace(/\.delete\(0, "end"\)/g, '.SetValue("")');
		code = code.replace(/\.delete\("1.0", "end"\)/g, '.SetValue("")');

		// Replace .select(index) with wxPython notebook equivalent
		code = code.replace(/notebook\.select\((\w+)\)/g, 'notebook.SetSelection($1)');

		// Replace .curselection() with wxPython listbox
		code = code.replace(/\.curselection\(\)/g, '.GetSelection()');
		code = code.replace(/\.selection\(\)/g, '.GetSelections()');
	}

	// For Toga, apply conversions from Tkinter-style code
	if (framework === 'toga') {
		// Fix function signature: (self) → (self, widget, **kwargs)
		code = code.replace(/^((?:async\s+)?def\s+\w+)\(self\)\s*:/, '$1(self, widget, **kwargs):');

		// Replace .get() with Toga .value
		code = code.replace(/\.get\(\)/g, '.value');
		code = code.replace(/\.get\((\d+), (\d+)\)/g, '.value');

		// Replace .config(text=...) with Toga .text = ...
		code = code.replace(/\.config\(text=(.*?)\)/g, '.text = $1');
		code = code.replace(/\.configure\(text=(.*?)\)/g, '.text = $1');

		// Replace messagebox imports
		code = code.replace(/from tkinter import messagebox\n?/g, '');
		code = code.replace(/import tkinter\.messagebox as messagebox\n?/g, '');

		// Replace messagebox calls with Toga dialogs
		code = code.replace(/messagebox\.showinfo\((.*?),\s*(.*?)\)/g, 'self.main_window.info_dialog($1, $2)');
		code = code.replace(/messagebox\.showerror\((.*?),\s*(.*?)\)/g, 'self.main_window.error_dialog($1, $2)');
		code = code.replace(/messagebox\.showwarning\((.*?),\s*(.*?)\)/g, 'self.main_window.info_dialog($1, $2)');
		code = code.replace(/messagebox\.askyesno\((.*?),\s*(.*?)\)/g, 'self.main_window.question_dialog($1, $2)');

		// Replace .insert() with Toga equivalents
		code = code.replace(/\.insert\("end",\s*(.*?)\)/g, '.value += $1');
		code = code.replace(/\.insert\(0,\s*(.*?)\)/g, '.value = $1');

		// Replace .delete() with Toga clear
		code = code.replace(/\.delete\(0, "end"\)/g, '.clear()');
		code = code.replace(/\.delete\("1.0", "end"\)/g, '.clear()');

		// Replace .select(index) with Toga notebook
		code = code.replace(/notebook\.select\((\w+)\)/g, 'notebook.current_tab = notebook.content[$1]');
	}

	// For Kivy, apply conversions from Tkinter-style code
	if (framework === 'kivy') {
		// Fix function signature: (self) → (self, instance, *args)
		code = code.replace(/^((?:async\s+)?def\s+\w+)\(self\)\s*:/, '$1(self, instance, *args):');

		// Replace .get() with Kivy .text (for TextInput)
		code = code.replace(/\.get\(\)/g, '.text');
		code = code.replace(/\.get\((\d+), (\d+)\)/g, '.text');

		// Replace .config(text=...) with Kivy .text = ...
		code = code.replace(/\.config\(text=(.*?)\)/g, '.text = $1');
		code = code.replace(/\.configure\(text=(.*?)\)/g, '.text = $1');

		// Replace messagebox imports with Kivy Popup
		code = code.replace(/from tkinter import messagebox\n?/g, 'from kivy.uix.popup import Popup\nfrom kivy.uix.label import Label\n');
		code = code.replace(/import tkinter\.messagebox as messagebox\n?/g, 'from kivy.uix.popup import Popup\nfrom kivy.uix.label import Label\n');

		// Replace messagebox calls with Kivy Popup
		code = code.replace(/messagebox\.showinfo\((.*?),\s*(.*?)\)/g, 'Popup(title=$1, content=Label(text=$2), size_hint=(0.6, 0.3)).open()');
		code = code.replace(/messagebox\.showerror\((.*?),\s*(.*?)\)/g, 'Popup(title=$1, content=Label(text=$2), size_hint=(0.6, 0.3)).open()');
		code = code.replace(/messagebox\.showwarning\((.*?),\s*(.*?)\)/g, 'Popup(title=$1, content=Label(text=$2), size_hint=(0.6, 0.3)).open()');
		code = code.replace(/messagebox\.askyesno\((.*?),\s*(.*?)\)/g, 'Popup(title=$1, content=Label(text=$2), size_hint=(0.6, 0.3)).open()');

		// Replace .insert() with Kivy equivalents
		code = code.replace(/\.insert\("end",\s*(.*?)\)/g, '.text += $1');
		code = code.replace(/\.insert\(0,\s*(.*?)\)/g, '.text = $1');

		// Replace .delete() with Kivy clear
		code = code.replace(/\.delete\(0, "end"\)/g, '.text = ""');
		code = code.replace(/\.delete\("1.0", "end"\)/g, '.text = ""');

		// Replace .select(index) with Kivy TabbedPanel
		code = code.replace(/notebook\.select\((\w+)\)/g, 'notebook.switch_to(notebook.tab_list[$1])');
	}

	return code;
}

/**
 * Get all required imports for selected handlers
 */
export function getRequiredImports(handlers: EventHandler[]): string[] {
	const imports = new Set<string>();
	handlers.forEach((handler) => {
		if (handler.imports) {
			handler.imports.forEach((imp) => imports.add(imp));
		}
	});
	return Array.from(imports);
}
