"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
	X,
	HelpCircle,
	Keyboard,
	MousePointer,
	Code,
	Palette,
	Save,
	ChevronRight,
	ExternalLink,
	FileJson,
	Layout,
	Puzzle,
	Layers,
} from "lucide-react";

interface DocsModalProps {
	isOpen: boolean;
	onClose: () => void;
}

export function DocsModal({ isOpen, onClose }: DocsModalProps) {
	const [activeTab, setActiveTab] = useState("getting-started");

	if (!isOpen) return null;

	const tabs = [
		{ id: "getting-started", label: "Getting Started", icon: HelpCircle },
		{ id: "widgets", label: "Widgets", icon: Palette },
		{ id: "shortcuts", label: "Shortcuts", icon: Keyboard },
		{ id: "frameworks", label: "Frameworks", icon: Code },
		{ id: "backend", label: "Backend Integration", icon: MousePointer },
		{ id: "template-format", label: "Template Format", icon: Layout },
		{ id: "widget-format", label: "Widget Format", icon: Puzzle },
	];

	return (
		<div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
			<div className="bg-background border border-border rounded-xl shadow-2xl w-[90vw] max-w-4xl h-[80vh] flex flex-col overflow-hidden">
				{/* Header */}
				<div className="flex items-center justify-between px-6 py-4 border-b border-border">
					<h2 className="text-xl font-bold text-foreground">
						NuGenPyForge Documentation
					</h2>
					<button
						onClick={onClose}
						className="p-2 rounded-lg hover:bg-surface-hover transition-colors">
						<X className="w-5 h-5 text-foreground-muted" />
					</button>
				</div>

				<div className="flex flex-1 overflow-hidden">
					{/* Sidebar */}
					<nav className="w-52 border-r border-border bg-surface p-4 overflow-y-auto">
						{tabs.map((tab) => (
							<button
								key={tab.id}
								onClick={() => setActiveTab(tab.id)}
								className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg mb-1 transition-colors text-left ${
									activeTab === tab.id
										? "bg-python-blue text-white"
										: "hover:bg-surface-hover text-foreground-muted"
								}`}>
								<tab.icon className="w-4 h-4 flex-shrink-0" />
								<span className="text-sm font-medium">{tab.label}</span>
							</button>
						))}
					</nav>

					{/* Content */}
					<div className="flex-1 overflow-auto p-6">
						{activeTab === "getting-started" && (
							<div className="prose prose-sm max-w-none">
								<h3 className="text-lg font-bold text-foreground mb-4">
									Welcome to NuGenPyForge
								</h3>
								<p className="text-foreground-muted mb-4">
									NuGenPyForge is a visual GUI builder for Python applications.
									Design your interface visually and export clean,
									production-ready code.
								</p>

								<h4 className="font-semibold text-foreground mt-6 mb-3 flex items-center gap-2">
									<MousePointer className="w-4 h-4 text-python-blue" />
									Basic Workflow
								</h4>
								<ol className="text-foreground-muted space-y-2 list-decimal list-inside">
									<li>Drag widgets from the palette on the left</li>
									<li>Drop them onto the canvas to create your layout</li>
									<li>
										Select widgets to edit their properties in the right panel
									</li>
									<li>
										Choose your target framework (Tkinter, PyQt, CustomTkinter)
									</li>
									<li>Export the generated Python code</li>
								</ol>

								<h4 className="font-semibold text-foreground mt-6 mb-3 flex items-center gap-2">
									<Save className="w-4 h-4 text-python-yellow" />
									Saving Projects
								</h4>
								<p className="text-foreground-muted">
									Projects auto-save to your browser&apos;s local storage. Use{" "}
									<kbd className="px-1.5 py-0.5 bg-surface-hover rounded text-xs">
										Export
									</kbd>{" "}
									to download a JSON backup, and{" "}
									<kbd className="px-1.5 py-0.5 bg-surface-hover rounded text-xs">
										Open
									</kbd>{" "}
									to restore from a file.
								</p>

								<h4 className="font-semibold text-foreground mt-6 mb-3 flex items-center gap-2">
									<Layers className="w-4 h-4 text-python-blue" />
									Grouping & Parenting
								</h4>
								<p className="text-foreground-muted mb-2">
									<strong>Parenting:</strong> Use <strong>Frame</strong> widgets
									to group other widgets together. This creates a parent-child
									relationship where moving the Frame moves all its children.
								</p>
								<ul className="text-foreground-muted space-y-2 list-disc list-inside ml-2">
									<li>
										Drag any widget <strong>into</strong> a Frame in the Widget
										Tree to parent it.
									</li>
									<li>
										Drag a widget <strong>out</strong> to the root level to
										un-parent it.
									</li>
									<li>
										Select multiple widgets and drag them together to move them
										all at once.
									</li>
									<li>
										Widgets inside a Frame are positioned relative to the
										Frame's top-left corner.
									</li>
								</ul>
							</div>
						)}

						{activeTab === "widgets" && (
							<div>
								<h3 className="text-lg font-bold text-foreground mb-4">
									Available Widgets
								</h3>
								<div className="grid grid-cols-2 gap-4">
									{[
										{
											name: "Button",
											desc: "Clickable button with customizable text and colors",
										},
										{
											name: "Label",
											desc: "Static text display with alignment options",
										},
										{ name: "Entry", desc: "Single-line text input field" },
										{ name: "Frame", desc: "Container for grouping widgets" },
										{ name: "Checkbox", desc: "Boolean toggle with label" },
										{
											name: "Radio",
											desc: "Radio button for mutually exclusive options",
										},
										{
											name: "Dropdown",
											desc: "Combobox with predefined options",
										},
										{ name: "Text Area", desc: "Multi-line text editor" },
										{ name: "Slider", desc: "Range slider for numeric values" },
										{
											name: "Spinbox",
											desc: "Numeric input with increment/decrement",
										},
										{
											name: "List Box",
											desc: "Scrollable list with selection",
										},
										{ name: "Progress Bar", desc: "Progress indicator" },
										{ name: "Separator", desc: "Visual divider line" },
										{
											name: "Canvas",
											desc: "Drawing area for custom graphics",
										},
									].map((widget) => (
										<div
											key={widget.name}
											className="p-3 bg-surface rounded-lg border border-border">
											<h4 className="font-semibold text-foreground flex items-center gap-2">
												<ChevronRight className="w-4 h-4 text-python-blue" />
												{widget.name}
											</h4>
											<p className="text-xs text-foreground-muted mt-1">
												{widget.desc}
											</p>
										</div>
									))}
								</div>
							</div>
						)}

						{activeTab === "shortcuts" && (
							<div>
								<h3 className="text-lg font-bold text-foreground mb-4">
									Keyboard Shortcuts
								</h3>
								<div className="space-y-2">
									{[
										{
											key: "Delete / Backspace",
											action: "Delete selected widget(s)",
										},
										{ key: "Ctrl + Z", action: "Undo last action" },
										{ key: "Ctrl + Y", action: "Redo last action" },
										{ key: "Ctrl + D", action: "Duplicate selected widget" },
										{ key: "Ctrl + G", action: "Group selected widgets" },
										{ key: "Ctrl + A", action: "Select all widgets" },
										{ key: "↑ ↓ ← →", action: "Move widget by 1px" },
										{ key: "Shift + ↑ ↓ ← →", action: "Move widget by 10px" },
										{ key: "Ctrl + Click", action: "Multi-select widgets" },
									].map((shortcut) => (
										<div
											key={shortcut.key}
											className="flex items-center justify-between p-3 bg-surface rounded-lg border border-border">
											<kbd className="px-2 py-1 bg-surface-hover rounded text-sm font-mono text-foreground">
												{shortcut.key}
											</kbd>
											<span className="text-sm text-foreground-muted">
												{shortcut.action}
											</span>
										</div>
									))}
								</div>
							</div>
						)}

						{activeTab === "frameworks" && (
							<div>
								<h3 className="text-lg font-bold text-foreground mb-4">
									Supported Frameworks
								</h3>
								<div className="space-y-4">
									{[
										{
											name: "Tkinter",
											desc: "Standard Python GUI library. Ships with Python, no installation needed.",
											link: "https://docs.python.org/3/library/tkinter.html",
										},
										{
											name: "PyQt5 / PySide6",
											desc: "Professional Qt bindings for Python. Rich widgets, great for complex apps.",
											link: "https://www.riverbankcomputing.com/software/pyqt/",
										},
										{
											name: "CustomTkinter",
											desc: "Modern, customizable Tkinter extension with beautiful themes.",
											link: "https://github.com/TomSchimansky/CustomTkinter",
										},
									].map((fw) => (
										<div
											key={fw.name}
											className="p-4 bg-surface rounded-lg border border-border">
											<h4 className="font-semibold text-foreground flex items-center gap-2">
												{fw.name}
												<a
													href={fw.link}
													target="_blank"
													rel="noopener noreferrer"
													className="text-python-blue hover:underline">
													<ExternalLink className="w-4 h-4" />
												</a>
											</h4>
											<p className="text-sm text-foreground-muted mt-1">
												{fw.desc}
											</p>
										</div>
									))}
								</div>
							</div>
						)}

						{activeTab === "backend" && (
							<div>
								<h3 className="text-lg font-bold text-foreground mb-4">
									Backend Integration
								</h3>
								<p className="text-foreground-muted mb-6">
									Learn how to connect your NuGenPyForge-generated GUI with Python
									backend logic, databases, APIs, and more.
								</p>
								<Link
									href="/examples"
									target="_blank"
									className="inline-flex items-center gap-2 px-6 py-3 bg-python-blue text-white rounded-lg font-medium hover:bg-python-blue/90 transition-colors">
									<Code className="w-5 h-5" />
									View Integration Examples
									<ExternalLink className="w-4 h-4" />
								</Link>

								<h4 className="font-semibold text-foreground mt-8 mb-3">
									Quick Tips
								</h4>
								<ul className="space-y-2 text-foreground-muted">
									<li className="flex items-start gap-2">
										<ChevronRight className="w-4 h-4 text-python-blue mt-0.5 flex-shrink-0" />
										<span>
											Use the{" "}
											<code className="text-python-yellow">command</code>{" "}
											property on buttons to connect click handlers
										</span>
									</li>
									<li className="flex items-start gap-2">
										<ChevronRight className="w-4 h-4 text-python-blue mt-0.5 flex-shrink-0" />
										<span>
											Bind keyboard events to Entry widgets for form validation
										</span>
									</li>
									<li className="flex items-start gap-2">
										<ChevronRight className="w-4 h-4 text-python-blue mt-0.5 flex-shrink-0" />
										<span>
											Use threading for long-running operations to keep the UI
											responsive
										</span>
									</li>
								</ul>
							</div>
						)}

						{activeTab === "template-format" && (
							<div>
								<h3 className="text-lg font-bold text-foreground mb-4">
									Template Format
								</h3>
								<p className="text-foreground-muted mb-4">
									Templates are JSON files that define a complete UI layout with
									multiple widgets.
								</p>

								<h4 className="font-semibold text-foreground mb-3">
									Structure
								</h4>
								<pre className="bg-surface border border-border rounded-lg p-4 text-xs overflow-x-auto mb-6">
									{`{
  "id": "my-template",
  "name": "My Template",
  "description": "Description of what this template does",
  "framework": "tkinter",
  "canvasSize": { "width": 400, "height": 300 },
  "widgets": [
    {
      "id": "unique-widget-id",
      "type": "button",
      "name": "submit_btn",
      "position": { "x": 50, "y": 50 },
      "size": { "width": 120, "height": 36 },
      "props": {
        "text": "Submit",
        "bgColor": "#3b82f6",
        "fgColor": "#ffffff",
        "command": "on_submit"
      },
      "zIndex": 1
    }
  ]
}`}
								</pre>

								<h4 className="font-semibold text-foreground mb-3">
									Required Fields
								</h4>
								<ul className="space-y-1 text-foreground-muted text-sm">
									<li>
										<code className="text-python-yellow">id</code> — Unique
										identifier for the template
									</li>
									<li>
										<code className="text-python-yellow">name</code> — Display
										name
									</li>
									<li>
										<code className="text-python-yellow">description</code> —
										Brief description
									</li>
									<li>
										<code className="text-python-yellow">framework</code> —
										Primary framework (tkinter, pyqt, customtkinter)
									</li>
									<li>
										<code className="text-python-yellow">canvasSize</code> —
										Default window dimensions
									</li>
									<li>
										<code className="text-python-yellow">widgets</code> — Array
										of widget objects
									</li>
								</ul>
							</div>
						)}

						{activeTab === "widget-format" && (
							<div>
								<h3 className="text-lg font-bold text-foreground mb-4">
									Custom Widget Format
								</h3>
								<p className="text-foreground-muted mb-4">
									Create custom widget types by defining their properties and
									default values.
								</p>

								<h4 className="font-semibold text-foreground mb-3">
									Structure
								</h4>
								<pre className="bg-surface border border-border rounded-lg p-4 text-xs overflow-x-auto mb-6">
									{`{
  "type": "custom_widget_name",
  "label": "My Custom Widget",
  "icon": "Puzzle",
  "defaultSize": { "width": 200, "height": 100 },
  "defaultProps": {
    "text": "Default text",
    "bgColor": "#ffffff"
  },
  "properties": [
    {
      "key": "text",
      "label": "Text",
      "type": "text",
      "defaultValue": "Default text"
    },
    {
      "key": "bgColor",
      "label": "Background",
      "type": "color",
      "defaultValue": "#ffffff"
    },
    {
      "key": "size",
      "label": "Size",
      "type": "select",
      "options": [
        { "label": "Small", "value": "sm" },
        { "label": "Medium", "value": "md" },
        { "label": "Large", "value": "lg" }
      ],
      "defaultValue": "md"
    }
  ]
}`}
								</pre>

								<h4 className="font-semibold text-foreground mb-3">
									Property Types
								</h4>
								<ul className="space-y-1 text-foreground-muted text-sm">
									<li>
										<code className="text-python-yellow">text</code> — String
										input
									</li>
									<li>
										<code className="text-python-yellow">number</code> — Numeric
										input (with min/max)
									</li>
									<li>
										<code className="text-python-yellow">color</code> — Color
										picker
									</li>
									<li>
										<code className="text-python-yellow">select</code> —
										Dropdown (requires options array)
									</li>
									<li>
										<code className="text-python-yellow">boolean</code> — Toggle
										switch
									</li>
								</ul>

								<h4 className="font-semibold text-foreground mt-6 mb-3">
									Available Icons
								</h4>
								<p className="text-foreground-muted text-sm">
									Use any icon name from{" "}
									<a
										href="https://lucide.dev/icons"
										target="_blank"
										rel="noopener noreferrer"
										className="text-python-blue hover:underline">
										Lucide Icons
									</a>
								</p>
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
