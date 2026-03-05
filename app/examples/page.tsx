import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
	ArrowLeft,
	Code,
	FileCode,
	Zap,
	MousePointer,
	Layout,
	TextCursorInput,
	CheckSquare,
	ChevronDown,
	SlidersHorizontal,
	Image as ImageIconLucide,
} from "lucide-react";

export const metadata: Metadata = {
	title: "Backend Integration Examples - NuGenPyForge",
	description:
		"Learn how to integrate Python backend logic with NuGenPyForge GUI code",
};

const widgetExamples = [
	{
		id: "button",
		name: "Button",
		icon: MousePointer,
		description: "Handle button clicks and trigger actions",
		tkinter: `# Button with click handler
def on_button_click():
    print("Button clicked!")
    # Add your backend logic here
    result = fetch_data_from_api()
    label.config(text=result)

button = tk.Button(
    root,
    text="Click Me",
    command=on_button_click
)
button.place(x=50, y=50, width=120, height=36)`,
		pyqt: `# Button with click handler
def on_button_click():
    print("Button clicked!")
    # Add your backend logic here
    result = fetch_data_from_api()
    self.label.setText(result)

self.button = QPushButton("Click Me", self)
self.button.setGeometry(50, 50, 120, 36)
self.button.clicked.connect(on_button_click)`,
		customtkinter: `# Button with click handler
def on_button_click():
    print("Button clicked!")
    # Add your backend logic here
    result = fetch_data_from_api()
    label.configure(text=result)

button = ctk.CTkButton(
    root,
    text="Click Me",
    command=on_button_click
)
button.place(x=50, y=50)`,
	},
	{
		id: "entry",
		name: "Text Input",
		icon: TextCursorInput,
		description: "Get and validate user input",
		tkinter: `# Entry with validation
def on_submit():
    value = entry_var.get()
    if validate_input(value):
        save_to_database(value)
        messagebox.showinfo("Success", "Data saved!")
    else:
        messagebox.showerror("Error", "Invalid input")

entry_var = tk.StringVar()
entry = tk.Entry(root, textvariable=entry_var)
entry.place(x=50, y=50, width=200, height=32)

# Bind Enter key
entry.bind('<Return>', lambda e: on_submit())`,
		pyqt: `# Entry with validation
def on_submit():
    value = self.entry.text()
    if validate_input(value):
        save_to_database(value)
        QMessageBox.information(self, "Success", "Data saved!")
    else:
        QMessageBox.critical(self, "Error", "Invalid input")

self.entry = QLineEdit(self)
self.entry.setGeometry(50, 50, 200, 32)
self.entry.returnPressed.connect(on_submit)`,
		customtkinter: `# Entry with validation
def on_submit():
    value = entry.get()
    if validate_input(value):
        save_to_database(value)
        CTkMessagebox(title="Success", message="Data saved!")
    else:
        CTkMessagebox(title="Error", message="Invalid input")

entry = ctk.CTkEntry(root, placeholder_text="Enter value...")
entry.place(x=50, y=50)
entry.bind('<Return>', lambda e: on_submit())`,
	},
	{
		id: "combobox",
		name: "Dropdown",
		icon: ChevronDown,
		description: "Handle selection changes and load dynamic options",
		tkinter: `# Combobox with dynamic options
def load_options():
    # Fetch options from database/API
    options = fetch_categories_from_db()
    combo['values'] = options

def on_selection_change(event):
    selected = combo.get()
    # Load related data
    items = load_items_by_category(selected)
    update_listbox(items)

combo = ttk.Combobox(root, values=[], state="readonly")
combo.place(x=50, y=50, width=180, height=32)
combo.bind('<<ComboboxSelected>>', on_selection_change)

# Load options on startup
load_options()`,
		pyqt: `# ComboBox with dynamic options
def load_options():
    options = fetch_categories_from_db()
    self.combo.clear()
    self.combo.addItems(options)

def on_selection_change(index):
    selected = self.combo.currentText()
    items = load_items_by_category(selected)
    update_listbox(items)

self.combo = QComboBox(self)
self.combo.setGeometry(50, 50, 180, 32)
self.combo.currentIndexChanged.connect(on_selection_change)

load_options()`,
		customtkinter: `# ComboBox with dynamic options
def load_options():
    options = fetch_categories_from_db()
    combo.configure(values=options)

def on_selection_change(choice):
    items = load_items_by_category(choice)
    update_listbox(items)

combo = ctk.CTkComboBox(
    root,
    values=[],
    command=on_selection_change
)
combo.place(x=50, y=50)

load_options()`,
	},
	{
		id: "checkbox",
		name: "Checkbox",
		icon: CheckSquare,
		description: "Toggle settings and preferences",
		tkinter: `# Checkbox for settings
def on_toggle():
    is_enabled = check_var.get()
    save_setting("notifications", is_enabled)
    if is_enabled:
        enable_notifications()
    else:
        disable_notifications()

check_var = tk.BooleanVar(value=True)
checkbox = tk.Checkbutton(
    root,
    text="Enable notifications",
    variable=check_var,
    command=on_toggle
)
checkbox.place(x=50, y=50)`,
		pyqt: `# Checkbox for settings
def on_toggle(state):
    is_enabled = state == Qt.Checked
    save_setting("notifications", is_enabled)
    if is_enabled:
        enable_notifications()
    else:
        disable_notifications()

self.checkbox = QCheckBox("Enable notifications", self)
self.checkbox.setGeometry(50, 50, 200, 24)
self.checkbox.setChecked(True)
self.checkbox.stateChanged.connect(on_toggle)`,
		customtkinter: `# Checkbox for settings
def on_toggle():
    is_enabled = check_var.get()
    save_setting("notifications", is_enabled)
    if is_enabled:
        enable_notifications()
    else:
        disable_notifications()

check_var = ctk.BooleanVar(value=True)
checkbox = ctk.CTkCheckBox(
    root,
    text="Enable notifications",
    variable=check_var,
    command=on_toggle
)
checkbox.place(x=50, y=50)`,
	},
	{
		id: "slider",
		name: "Slider",
		icon: SlidersHorizontal,
		description: "Adjust numeric values with real-time feedback",
		tkinter: `# Slider with real-time updates
def on_slider_change(value):
    volume = int(float(value))
    volume_label.config(text=f"Volume: {volume}%")
    set_audio_volume(volume / 100)

slider = tk.Scale(
    root,
    from_=0,
    to=100,
    orient='horizontal',
    command=on_slider_change
)
slider.place(x=50, y=50, width=200)
slider.set(50)  # Default value`,
		pyqt: `# Slider with real-time updates
def on_slider_change(value):
    self.volume_label.setText(f"Volume: {value}%")
    set_audio_volume(value / 100)

self.slider = QSlider(Qt.Horizontal, self)
self.slider.setGeometry(50, 50, 200, 30)
self.slider.setRange(0, 100)
self.slider.setValue(50)
self.slider.valueChanged.connect(on_slider_change)`,
		customtkinter: `# Slider with real-time updates
def on_slider_change(value):
    volume = int(value)
    volume_label.configure(text=f"Volume: {volume}%")
    set_audio_volume(volume / 100)

slider = ctk.CTkSlider(
    root,
    from_=0,
    to=100,
    command=on_slider_change
)
slider.place(x=50, y=50)
slider.set(50)`,
	},
	{
		id: "image",
		name: "Image Display",
		icon: ImageIconLucide,
		description: "Load and display images in your GUI",
		tkinter: `# Display an image
from PIL import Image, ImageTk

# Load and resize image
original = Image.open("photo.png")
resized = original.resize((200, 200), Image.Resampling.LANCZOS)
photo = ImageTk.PhotoImage(resized)

# Create label to hold image
image_label = tk.Label(root, image=photo)
image_label.image = photo  # Keep reference!
image_label.place(x=50, y=50)`,
		pyqt: `# Display an image
from PyQt5.QtGui import QPixmap
from PyQt5.QtCore import Qt

# Load image
pixmap = QPixmap("photo.png")

# Scale to fit (keeping aspect ratio)
scaled = pixmap.scaled(
    200, 200,
    Qt.KeepAspectRatio,
    Qt.SmoothTransformation
)

# Display in label
self.image_label = QLabel(self)
self.image_label.setPixmap(scaled)
self.image_label.setGeometry(50, 50, 200, 200)`,
		customtkinter: `# Display an image
from PIL import Image

# Load image with CTkImage for high-DPI support
my_image = ctk.CTkImage(
    light_image=Image.open("photo.png"),
    dark_image=Image.open("photo_dark.png"),
    size=(200, 200)
)

# Display in label
image_label = ctk.CTkLabel(root, image=my_image, text="")
image_label.place(x=50, y=50)`,
	},
];

const integrationPatterns = [
	{
		title: "Database Integration",
		description: "Connect your GUI to SQLite, PostgreSQL, or MongoDB",
		code: `import sqlite3

class DatabaseManager:
    def __init__(self, db_path="app.db"):
        self.conn = sqlite3.connect(db_path)
        self.cursor = self.conn.cursor()
    
    def save_user(self, name, email):
        self.cursor.execute(
            "INSERT INTO users (name, email) VALUES (?, ?)",
            (name, email)
        )
        self.conn.commit()
    
    def get_users(self):
        self.cursor.execute("SELECT * FROM users")
        return self.cursor.fetchall()

# Usage in your GUI
db = DatabaseManager()

def on_save_click():
    name = name_entry.get()
    email = email_entry.get()
    db.save_user(name, email)
    refresh_user_list()`,
	},
	{
		title: "API Integration",
		description: "Fetch data from REST APIs and update the UI",
		code: `import requests
import threading

def fetch_data_async(callback):
    """Fetch data without blocking the UI"""
    def worker():
        try:
            response = requests.get("https://api.example.com/data")
            data = response.json()
            # Update UI in main thread
            root.after(0, lambda: callback(data))
        except Exception as e:
            root.after(0, lambda: show_error(str(e)))
    
    thread = threading.Thread(target=worker)
    thread.start()

def on_refresh_click():
    loading_label.config(text="Loading...")
    fetch_data_async(update_table)

def update_table(data):
    loading_label.config(text="")
    for item in data:
        tree.insert("", "end", values=(item["id"], item["name"]))`,
	},
	{
		title: "File Operations",
		description: "Open, save, and process files",
		code: `from tkinter import filedialog
import json

def open_file():
    filepath = filedialog.askopenfilename(
        filetypes=[("JSON files", "*.json"), ("All files", "*.*")]
    )
    if filepath:
        with open(filepath, 'r') as f:
            data = json.load(f)
            populate_form(data)

def save_file():
    filepath = filedialog.asksaveasfilename(
        defaultextension=".json",
        filetypes=[("JSON files", "*.json")]
    )
    if filepath:
        data = collect_form_data()
        with open(filepath, 'w') as f:
            json.dump(data, f, indent=2)
        messagebox.showinfo("Saved", f"File saved to {filepath}")`,
	},
];

export default function ExamplesPage() {
	return (
		<div className="h-screen bg-background overflow-y-auto">
			{/* Header */}
			<header className="border-b border-border bg-surface sticky top-0 z-10">
				<div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
					<div className="flex items-center gap-4">
						<Link
							href="/"
							target="_blank"
							className="flex items-center gap-2 text-foreground-muted hover:text-foreground transition-colors">
							<ArrowLeft className="w-5 h-5" />
							<span>Back to Designer</span>
						</Link>
					</div>
					<div className="flex items-center gap-2">
						<div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center">
							<Image src="/logo.png" alt="NuGenPyForge" width={32} height={32} />
						</div>
						<span className="font-bold text-xl text-foreground">
							Py<span className="text-python-yellow">Designer</span>
						</span>
					</div>
				</div>
			</header>

			{/* Hero */}
			<section className="bg-gradient-to-b from-python-blue/10 to-transparent py-16">
				<div className="max-w-6xl mx-auto px-6 text-center">
					<div className="inline-flex items-center gap-2 bg-python-blue/10 text-python-blue px-4 py-2 rounded-full mb-6">
						<Code className="w-4 h-4" />
						<span className="text-sm font-medium">Developer Guide</span>
					</div>
					<h1 className="text-4xl font-bold text-foreground mb-4">
						Backend Integration Examples
					</h1>
					<p className="text-lg text-foreground-muted max-w-2xl mx-auto">
						Learn how to connect your NuGenPyForge-generated GUI code with Python
						backend logic, databases, APIs, and more.
					</p>
				</div>
			</section>

			{/* Widget Examples */}
			<section className="py-16">
				<div className="max-w-6xl mx-auto px-6">
					<h2 className="text-2xl font-bold text-foreground mb-8 flex items-center gap-3">
						<Layout className="w-6 h-6 text-python-blue" />
						Widget Event Handlers
					</h2>
					<div className="space-y-8">
						{widgetExamples.map((widget) => (
							<div
								key={widget.id}
								className="bg-surface border border-border rounded-xl overflow-hidden">
								<div className="px-6 py-4 border-b border-border flex items-center gap-3">
									<widget.icon className="w-5 h-5 text-python-blue" />
									<h3 className="font-semibold text-foreground">
										{widget.name}
									</h3>
									<span className="text-sm text-foreground-muted">
										— {widget.description}
									</span>
								</div>
								<div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
									{(["tkinter", "pyqt", "customtkinter"] as const).map(
										(framework) => (
											<div key={framework} className="p-4">
												<div className="text-xs font-medium text-python-yellow uppercase mb-2">
													{framework === "pyqt"
														? "PyQt5"
														: framework === "customtkinter"
															? "CustomTkinter"
															: "Tkinter"}
												</div>
												<pre className="text-xs text-foreground-muted overflow-x-auto bg-background-secondary p-3 rounded-lg">
													<code>{widget[framework]}</code>
												</pre>
											</div>
										),
									)}
								</div>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* Integration Patterns */}
			<section className="py-16 bg-surface">
				<div className="max-w-6xl mx-auto px-6">
					<h2 className="text-2xl font-bold text-foreground mb-8 flex items-center gap-3">
						<Zap className="w-6 h-6 text-python-yellow" />
						Common Integration Patterns
					</h2>
					<div className="grid md:grid-cols-1 gap-6">
						{integrationPatterns.map((pattern, i) => (
							<div
								key={i}
								className="bg-background border border-border rounded-xl overflow-hidden">
								<div className="px-6 py-4 border-b border-border">
									<h3 className="font-semibold text-foreground">
										{pattern.title}
									</h3>
									<p className="text-sm text-foreground-muted">
										{pattern.description}
									</p>
								</div>
								<pre className="p-4 text-xs text-foreground-muted overflow-x-auto">
									<code>{pattern.code}</code>
								</pre>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* Footer */}
			<footer className="border-t border-border py-8">
				<div className="max-w-6xl mx-auto px-6 text-center text-foreground-muted text-sm">
					<p>NuGenPyForge — Visual Python GUI Builder</p>
				</div>
			</footer>
		</div>
	);
}
