"use client";

import React, { useState } from "react";
import { X, FileCode, Upload, AlertCircle, CheckCircle2 } from "lucide-react";
import { useWidgetStore, useProjectStore } from "@/lib/stores";
import { Widget, Framework } from "@/lib/types/widget";
import { v4 as uuidv4 } from "uuid";
import { toast } from "@/components/ui/Toast";

interface ImportCodeModalProps {
	onClose: () => void;
}

interface ParsedWidget {
	type: string;
	name: string;
	properties: Record<string, unknown>;
	position?: { x: number; y: number };
	size?: { width: number; height: number };
	parent?: string;
}

export function ImportCodeModal({ onClose }: ImportCodeModalProps) {
	const { addWidget } = useWidgetStore();
	const { currentProject } = useProjectStore();

	const [code, setCode] = useState("");
	const [parsing, setParsing] = useState(false);
	const [parseResult, setParseResult] = useState<{
		success: boolean;
		widgets?: ParsedWidget[];
		error?: string;
		details?: string;
	} | null>(null);

	const framework = currentProject.framework;

	const handleParse = async () => {
		if (!code.trim()) return;

		setParsing(true);
		setParseResult(null);

		try {
			const response = await fetch("/api/python/parse", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					code,
					framework,
				}),
			});

			const result = await response.json();
			setParseResult(result);
		} catch (error) {
			setParseResult({
				success: false,
				error: "Failed to parse code",
				details: error instanceof Error ? error.message : String(error),
			});
		} finally {
			setParsing(false);
		}
	};

	const handleImport = () => {
		if (!parseResult?.success || !parseResult.widgets) return;

		// Convert parsed widgets to our Widget interface
		let importCount = 0;
		const skipped: string[] = [];

		for (const parsed of parseResult.widgets) {
			// Map widget type to our types
			const widgetType = mapWidgetType(parsed.type);
			if (!widgetType) {
				// Don't silently drop — record unsupported widgets to report below.
				skipped.push(parsed.type);
				continue;
			}

			// Add widget using the store's addWidget method
			const x = parsed.position?.x || 100;
			const y = parsed.position?.y || 100;
			const props = mapProperties(widgetType, parsed.properties);

			addWidget(widgetType, x, y, props);
			importCount++;
		}

		if (skipped.length > 0) {
			const kinds = [...new Set(skipped)].join(", ");
			toast.info(
				`Imported ${importCount} widget(s). Skipped ${skipped.length} unsupported: ${kinds}`,
			);
		} else {
			toast.success(`Imported ${importCount} widget(s).`);
		}
		onClose();
	};

	// Map parsed widget types to our internal widget types
	// The Python parser already normalizes class names to these internal types
	const mapWidgetType = (
		pythonType: string,
	): Widget["type"] | null => {
		const typeMap: Record<string, Widget["type"]> = {
			button: "button",
			label: "label",
			entry: "entry",
			textarea: "textarea",
			frame: "frame",
			labelframe: "labelframe",
			checkbox: "checkbox",
			radio: "radio",
			listbox: "listbox",
			combobox: "combobox",
			slider: "slider",
			progressbar: "progressbar",
			separator: "separator",
			notebook: "notebook",
			spinbox: "spinbox",
			canvas: "canvas",
			treeview: "treeview",
			menubar: "menubar",
			scrollframe: "scrollframe",
			switch: "switch",
			toggle: "toggle",
			table: "table",
			image: "image",
			webview: "webview",
		};

		return typeMap[pythonType.toLowerCase()] || null;
	};

	// Map Python properties to our widget props
	const mapProperties = (
		widgetType: Widget["type"],
		pythonProps: Record<string, unknown>,
	): Record<string, unknown> => {
		const props: Record<string, unknown> = {};

		// Tkinter-style properties
		if (pythonProps.text) props.text = pythonProps.text;
		if (pythonProps.font) props.font = pythonProps.font;
		if (pythonProps.bg) props.bgColor = pythonProps.bg;
		if (pythonProps.fg) props.fgColor = pythonProps.fg;
		if (pythonProps.relief) props.relief = pythonProps.relief;
		if (pythonProps.borderwidth) props.borderWidth = pythonProps.borderwidth;
		if (pythonProps.command) props.command = pythonProps.command;

		// CustomTkinter-style properties
		if (pythonProps.fg_color) props.bgColor = props.bgColor || pythonProps.fg_color;
		if (pythonProps.text_color) props.fgColor = props.fgColor || pythonProps.text_color;
		if (pythonProps.border_width) props.borderWidth = props.borderWidth || pythonProps.border_width;
		if (pythonProps.corner_radius) props.cornerRadius = pythonProps.corner_radius;
		if (pythonProps.placeholder_text) props.placeholder = pythonProps.placeholder_text;

		// wxPython-style properties
		if (pythonProps.label) props.text = props.text || pythonProps.label;

		// Widget-specific properties
		if (widgetType === "entry" || widgetType === "textarea") {
			if (pythonProps.show) props.show = pythonProps.show;
		}

		return props;
	};

	const exampleCodes: Record<string, string> = {
		tkinter: `import tkinter as tk

root = tk.Tk()
root.geometry("400x300")

title_label = tk.Label(root, text="Hello PyDesigner", font=("Arial", 16))
title_label.place(x=100, y=50, width=200, height=30)

name_entry = tk.Entry(root)
name_entry.place(x=100, y=100, width=200, height=30)

submit_btn = tk.Button(root, text="Submit", bg="#4CAF50", fg="white")
submit_btn.place(x=150, y=150, width=100, height=35)

root.mainloop()`,

		pyqt: `from PyQt5.QtWidgets import *
import sys

app = QApplication(sys.argv)
window = QWidget()
window.setGeometry(100, 100, 400, 300)

title_label = QLabel(window, text="Hello PyDesigner")
title_label.setGeometry(100, 50, 200, 30)

name_entry = QLineEdit(window)
name_entry.setGeometry(100, 100, 200, 30)

submit_btn = QPushButton(window, text="Submit")
submit_btn.setGeometry(150, 150, 100, 35)

window.show()
sys.exit(app.exec_())`,

		customtkinter: `import customtkinter as ctk

app = ctk.CTk()
app.geometry("400x300")

title_label = ctk.CTkLabel(app, text="Hello PyDesigner", font=("Arial", 16))
title_label.place(x=100, y=50, width=200, height=30)

name_entry = ctk.CTkEntry(app, placeholder_text="Enter name")
name_entry.place(x=100, y=100, width=200, height=30)

submit_btn = ctk.CTkButton(app, text="Submit", fg_color="#4CAF50")
submit_btn.place(x=150, y=150, width=100, height=35)

app.mainloop()`,

		wxpython: `import wx

app = wx.App()
frame = wx.Frame(None, title="Hello PyDesigner", size=(400, 300))
panel = wx.Panel(frame)

title_label = wx.StaticText(panel, label="Hello PyDesigner")
name_entry = wx.TextCtrl(panel)
submit_btn = wx.Button(panel, label="Submit")

frame.Show()
app.MainLoop()`,

		toga: `import toga

def build(app):
    box = toga.Box()

    title_label = toga.Label(text="Hello PyDesigner")
    name_entry = toga.TextInput(placeholder="Enter name")
    submit_btn = toga.Button(text="Submit")

    box.add(title_label)
    box.add(name_entry)
    box.add(submit_btn)
    return box

app = toga.App("PyDesigner", "org.pydesigner", startup=build)
app.main_loop()`,
	};

	const exampleCode = exampleCodes[framework] || exampleCodes.tkinter;

	return (
		<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]">
			<div className="bg-surface border border-border rounded-lg shadow-xl w-[900px] h-[700px] flex flex-col">
				{/* Header */}
				<div className="flex items-center justify-between p-4 border-b border-border shrink-0">
					<div className="flex items-center gap-2">
						<FileCode className="w-5 h-5 text-primary" />
						<h2 className="text-lg font-semibold text-foreground">
							Import from Code
						</h2>
					</div>
					<button
						onClick={onClose}
						className="p-1 hover:bg-surface-hover rounded transition-colors"
					>
						<X className="w-5 h-5 text-foreground-muted" />
					</button>
				</div>

				{/* Content */}
				<div className="flex-1 flex overflow-hidden">
					{/* Left: Code Editor */}
					<div className="flex-1 flex flex-col border-r border-border">
						<div className="px-4 py-3 border-b border-border shrink-0">
							<p className="text-sm text-foreground-muted mb-2">
								Paste your {framework} code below:
							</p>
							<button
								onClick={() => setCode(exampleCode)}
								className="text-xs text-primary hover:text-primary/80 transition-colors"
							>
								Load example code
							</button>
						</div>

						<div className="flex-1 overflow-hidden">
							<textarea
								value={code}
								onChange={(e) => setCode(e.target.value)}
								placeholder={`Paste your ${framework} code here...\n\nClick "Load example code" above for a ${framework} sample.`}
								className="w-full h-full p-4 bg-background text-foreground font-mono text-sm resize-none outline-none"
								spellCheck={false}
							/>
						</div>

						<div className="px-4 py-3 border-t border-border shrink-0 flex items-center justify-between">
							<span className="text-xs text-foreground-muted">
								{code.split("\n").length} lines
							</span>
							<button
								onClick={handleParse}
								disabled={!code.trim() || parsing}
								className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
							>
								<FileCode className="w-4 h-4" />
								<span className="text-sm">
									{parsing ? "Parsing..." : "Parse Code"}
								</span>
							</button>
						</div>
					</div>

					{/* Right: Parse Results */}
					<div className="w-96 flex flex-col bg-background">
						<div className="px-4 py-3 border-b border-border shrink-0">
							<h3 className="text-sm font-semibold text-foreground">
								Parse Results
							</h3>
						</div>

						<div className="flex-1 overflow-auto p-4">
							{!parseResult ? (
								<div className="flex flex-col items-center justify-center h-full text-center">
									<FileCode className="w-12 h-12 text-foreground-muted opacity-50 mb-3" />
									<p className="text-sm text-foreground-muted mb-1">
										No results yet
									</p>
									<p className="text-xs text-foreground-muted">
										Paste code and click Parse to analyze
									</p>
								</div>
							) : parseResult.success && parseResult.widgets ? (
								<div>
									<div className="flex items-center gap-2 mb-4 p-3 bg-success/10 border border-success/30 rounded">
										<CheckCircle2 className="w-5 h-5 text-success shrink-0" />
										<div>
											<p className="text-sm font-medium text-success">
												Successfully parsed
											</p>
											<p className="text-xs text-foreground-muted">
												Found {parseResult.widgets.length} widget
												{parseResult.widgets.length !== 1 ? "s" : ""}
											</p>
										</div>
									</div>

									<div className="space-y-2">
										{parseResult.widgets.map((widget, i) => (
											<div
												key={i}
												className="p-3 border border-border rounded bg-surface"
											>
												<div className="flex items-start justify-between mb-2">
													<div>
														<p className="text-sm font-medium text-foreground">
															{widget.name}
														</p>
														<p className="text-xs text-foreground-muted">
															{widget.type}
														</p>
													</div>
												</div>

												{widget.position && (
													<p className="text-xs text-foreground-muted">
														Position: ({widget.position.x}, {widget.position.y})
													</p>
												)}
												{widget.size && (
													<p className="text-xs text-foreground-muted">
														Size: {widget.size.width}×{widget.size.height}
													</p>
												)}

												{Object.keys(widget.properties).length > 0 && (
													<p className="text-xs text-foreground-muted mt-1">
														{Object.keys(widget.properties).length} properties
													</p>
												)}
											</div>
										))}
									</div>
								</div>
							) : (
								<div className="flex flex-col items-center justify-center h-full text-center">
									<AlertCircle className="w-12 h-12 text-error mb-3" />
									<p className="text-sm font-medium text-error mb-2">
										Parse Failed
									</p>
									<p className="text-xs text-foreground-muted mb-3">
										{parseResult.error}
									</p>
									{parseResult.details && (
										<div className="w-full p-3 bg-surface border border-border rounded text-left">
											<p className="text-xs font-mono text-foreground-muted break-words">
												{parseResult.details}
											</p>
										</div>
									)}
								</div>
							)}
						</div>

						{parseResult?.success && parseResult.widgets && (
							<div className="px-4 py-3 border-t border-border shrink-0">
								<button
									onClick={handleImport}
									className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
								>
									<Upload className="w-4 h-4" />
									<span className="text-sm">Import Widgets</span>
								</button>
							</div>
						)}
					</div>
				</div>

				{/* Footer */}
				<div className="flex items-center justify-between p-4 border-t border-border shrink-0">
					<div className="text-xs text-foreground-muted">
						Supports {framework} widget syntax
					</div>
					<button
						onClick={onClose}
						className="px-4 py-2 bg-surface-hover text-foreground rounded hover:bg-surface-active transition-colors"
					>
						Cancel
					</button>
				</div>
			</div>
		</div>
	);
}
