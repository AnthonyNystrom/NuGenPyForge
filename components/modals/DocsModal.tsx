"use client";

import React, { useState } from "react";
import { useCloseOnEscape } from "@/lib/useCloseOnEscape";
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
	Layers,
} from "lucide-react";

interface DocsModalProps {
	isOpen: boolean;
	onClose: () => void;
}

export function DocsModal({ isOpen, onClose }: DocsModalProps) {
	const [activeTab, setActiveTab] = useState("getting-started");

	useCloseOnEscape(isOpen, onClose);

	if (!isOpen) return null;

	const tabs = [
		{ id: "getting-started", label: "Getting Started", icon: HelpCircle },
		{ id: "widgets", label: "Widgets", icon: Palette },
		{ id: "shortcuts", label: "Shortcuts", icon: Keyboard },
		{ id: "frameworks", label: "Frameworks", icon: Code },
		{ id: "backend", label: "Backend Integration", icon: MousePointer },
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
									Design your interface visually, add your own code and run the
									result right here.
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
										Add event handlers in the same panel, or write code in the form&apos;s
										.py file
									</li>
									<li>Press F5 to run, then export the project as a ZIP file</li>
								</ol>

								<h4 className="font-semibold text-foreground mt-6 mb-3 flex items-center gap-2">
									<Save className="w-4 h-4 text-python-yellow" />
									Saving Projects
								</h4>
								<p className="text-foreground-muted">
									Projects save automatically in this browser, and clearing the
									browser&apos;s site data deletes them. Use{" "}
									<kbd className="px-1.5 py-0.5 bg-surface-hover rounded text-xs">
										Export
									</kbd>{" "}
									to download a ZIP backup, and{" "}
									<kbd className="px-1.5 py-0.5 bg-surface-hover rounded text-xs">
										Open
									</kbd>{" "}
									to restore from one. Code outside the @NgPyForge markers is yours:
									changing the design never overwrites it.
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
										Frame&apos;s top-left corner.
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
								<p className="text-sm text-foreground-muted mb-3">On a Mac, use Cmd for Ctrl.</p>
								<div className="space-y-2">
									{[
										{ key: "F5 / Shift + F5", action: "Run the project / the current file" },
										{ key: "Ctrl + S", action: "Save now" },
										{ key: "Ctrl + O", action: "Open a project file" },
										{ key: "Ctrl + Shift + E", action: "Export as ZIP" },
										{ key: "Ctrl + P", action: "Find a file" },
										{ key: "Ctrl + Shift + P", action: "Command palette" },
										{ key: "Ctrl + Z / Ctrl + Y", action: "Undo / redo" },
										{ key: "Shift + Click", action: "Select several widgets" },
										{ key: "Ctrl + A", action: "Select all widgets" },
										{ key: "Ctrl + D", action: "Duplicate the selection" },
										{ key: "Ctrl + G / Ctrl + Shift + G", action: "Group / ungroup" },
										{ key: "Delete / Backspace", action: "Delete the selection" },
										{ key: "Arrow keys", action: "Move the selection by 1px (Shift: 10px)" },
										{ key: "G / Shift + G", action: "Show the grid / snap to it" },
										{ key: "R", action: "Show the rulers" },
										{ key: "Ctrl + Plus / Minus / 0", action: "Zoom in / out / reset" },
										{ key: "Shift + Alt + F", action: "Format the code (in the editor)" },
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
											name: "PyQt5",
											desc: "Professional Qt bindings for Python. Rich widgets, great for complex apps.",
											link: "https://www.riverbankcomputing.com/software/pyqt/",
										},
										{
											name: "CustomTkinter",
											desc: "Modern, customizable Tkinter extension with beautiful themes.",
											link: "https://github.com/TomSchimansky/CustomTkinter",
										},
										{
											name: "wxPython",
											desc: "Native controls on Windows, macOS and Linux.",
											link: "https://docs.wxpython.org/",
										},
										{
											name: "Kivy",
											desc: "Custom-drawn, touch-friendly interfaces that also run on phones.",
											link: "https://kivy.org/doc/stable/",
										},
										{
											name: "Toga",
											desc: "BeeWare's native toolkit for desktop and mobile.",
											link: "https://toga.readthedocs.io/",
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
					</div>
				</div>
			</div>
		</div>
	);
}
