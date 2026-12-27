"use client";

import React, { useState } from "react";
import { useCloseOnEscape } from "@/lib/useCloseOnEscape";
import { X, FileCode, Upload, AlertCircle, CheckCircle2 } from "lucide-react";
import { useExecutionStore, useWidgetStore, useProjectStore } from "@/lib/stores";
import type { WidgetType } from "@/lib/types/widget";
import { getWidgetDefinitions } from "@/lib/types/definitions";
import { recordHistory } from "@/lib/widgetActions";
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
	useCloseOnEscape(true, onClose);
	const { currentProject } = useProjectStore();

	const [code, setCode] = useState("");
	const [parsing, setParsing] = useState(false);
	const [parseResult, setParseResult] = useState<{
		success: boolean;
		widgets?: ParsedWidget[];
		unknown?: string[];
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
					pythonPath: useExecutionStore.getState().selectedEnvironment?.path,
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

		const definitions = getWidgetDefinitions(framework);
		const supported = parseResult.widgets.filter((w) => definitions[w.type as WidgetType]);
		const skipped = parseResult.widgets.filter((w) => !definitions[w.type as WidgetType]);
		const byName = new Map(supported.map((w) => [w.name, w]));

		// Code places children relative to their parent; the canvas is absolute.
		// Widgets without coordinates (pack, grid, sizers) are listed top to bottom.
		const absolute = (w: ParsedWidget, seen = new Set<ParsedWidget>()): { x: number; y: number } => {
			const own = w.position ?? { x: 20, y: 20 + supported.indexOf(w) * 40 };
			const parent = w.parent ? byName.get(w.parent) : undefined;
			if (!parent || !w.position || seen.has(w)) return own;
			const origin = absolute(parent, seen.add(w));
			return { x: origin.x + own.x, y: origin.y + own.y };
		};

		if (supported.length > 0) recordHistory();
		const store = useWidgetStore.getState();
		const ids = new Map<string, string>();
		for (const parsed of supported) {
			const type = parsed.type as WidgetType;
			const { x, y } = absolute(parsed);
			const { id } = store.addWidget(type, x, y, mapProperties(type, parsed.properties));
			if (parsed.size) store.updateWidget(id, { size: parsed.size });
			store.renameWidget(id, parsed.name);
			ids.set(parsed.name, id);
		}
		for (const { name, parent } of supported) {
			if (parent && ids.has(parent)) store.setWidgetParent(ids.get(name)!, ids.get(parent));
		}
		store.selectMultiple([...ids.values()]);

		const left = [...new Set([...skipped.map((w) => w.type), ...(parseResult.unknown ?? [])])];
		if (left.length > 0) {
			toast.info(
				`Imported ${supported.length} widget(s). The designer has no equivalent for: ${left.join(", ")}`,
			);
		} else {
			toast.success(`Imported ${supported.length} widget(s).`);
		}
		onClose();
	};

	// Map Python properties to our widget props
	const mapProperties = (
		widgetType: WidgetType,
		pythonProps: Record<string, unknown>,
	): Record<string, unknown> => {
		const props: Record<string, unknown> = {};
		// First source that is present wins (0 and "" are real values).
		const map = (target: string, ...sources: string[]) => {
			const source = sources.find((key) => pythonProps[key] !== undefined && pythonProps[key] !== null);
			if (source) props[target] = pythonProps[source];
		};

		map("text", "text", "label");
		map("font", "font");
		map("bgColor", "bg", "background", "fg_color");
		map("fgColor", "fg", "foreground", "text_color");
		map("relief", "relief");
		map("borderWidth", "borderwidth", "bd", "border_width");
		map("command", "command");
		map("cornerRadius", "corner_radius");
		map("placeholder", "placeholder_text", "hint_text", "placeholder");
		if (widgetType === "entry" || widgetType === "textarea") map("show", "show");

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
