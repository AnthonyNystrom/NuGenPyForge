"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useWidgetStore } from "@/lib/stores/widgetStore";
import { useProjectStore } from "@/lib/stores/projectStore";
import { generateTkinterCode } from "@/lib/generators/tkinter";
import { generatePyQtCode } from "@/lib/generators/pyqt";
import { generateCustomTkinterCode } from "@/lib/generators/customtkinter";
import { Monitor, RefreshCw, Loader2, AlertCircle } from "lucide-react";

export function LivePreviewPanel() {
	const { widgets } = useWidgetStore();
	const { currentProject } = useProjectStore();
	const [screenshot, setScreenshot] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [autoRefresh, setAutoRefresh] = useState(true);

	const updatePreview = useCallback(async () => {
		if (widgets.length === 0) {
			setScreenshot(null);
			setError(null);
			return;
		}

		setLoading(true);
		setError(null);

		try {
			// Generate code based on framework
			const options = {
				className: "App",
				windowTitle: currentProject.name,
				windowSize: currentProject.canvasSize,
				includeComments: true,
				icon: currentProject.icon,
			};

			let code: string;
			switch (currentProject.framework) {
				case "tkinter":
					code = generateTkinterCode(widgets, options);
					break;
				case "pyqt":
					code = generatePyQtCode(widgets, options);
					break;
				case "customtkinter":
					code = generateCustomTkinterCode(widgets, options);
					break;
				default:
					code = "# Select a framework to generate code";
			}

			// Call preview API
			const response = await fetch("/api/python/preview", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					code,
					framework: currentProject.framework,
				}),
			});

			const data = await response.json();

			if (data.success) {
				setScreenshot(data.screenshot);
				setError(null);
			} else {
				setError(data.error || "Preview failed");
				setScreenshot(null);
			}
		} catch (err: any) {
			setError(err.message || "Failed to generate preview");
			setScreenshot(null);
		} finally {
			setLoading(false);
		}
	}, [widgets, currentProject]);

	// Auto-refresh on widget changes (debounced)
	useEffect(() => {
		if (!autoRefresh || widgets.length === 0) return;

		const timer = setTimeout(() => {
			updatePreview();
		}, 300); // 300ms debounce

		return () => clearTimeout(timer);
	}, [widgets, currentProject.framework, autoRefresh, updatePreview]);

	return (
		<div className="flex flex-col h-full bg-background">
			{/* Controls */}
			<div className="flex items-center justify-between p-2 border-b border-border shrink-0">
				<div className="flex items-center gap-2">
					<Monitor className="w-4 h-4 text-foreground-muted" />
					<span className="text-xs font-medium text-foreground">
						Live Preview
					</span>
				</div>
				<div className="flex items-center gap-2">
					<button
						onClick={() => setAutoRefresh(!autoRefresh)}
						className={`text-xs px-2 py-1 rounded transition-colors ${
							autoRefresh
								? "bg-primary text-primary-foreground"
								: "bg-surface text-foreground-muted hover:bg-surface-hover"
						}`}
						title="Toggle auto-refresh"
					>
						Auto
					</button>
					<button
						onClick={updatePreview}
						disabled={loading || widgets.length === 0}
						className="p-1 hover:bg-surface-hover rounded disabled:opacity-50 disabled:cursor-not-allowed"
						title="Refresh preview"
					>
						{loading ? (
							<Loader2 className="w-4 h-4 animate-spin text-foreground-muted" />
						) : (
							<RefreshCw className="w-4 h-4 text-foreground-muted" />
						)}
					</button>
				</div>
			</div>

			{/* Preview */}
			<div className="flex-1 overflow-auto p-4 bg-surface/50">
				{loading && !screenshot && (
					<div className="flex flex-col items-center justify-center h-full">
						<Loader2 className="w-8 h-8 animate-spin text-foreground-muted mb-2" />
						<p className="text-xs text-foreground-muted">Generating preview...</p>
					</div>
				)}

				{error && (
					<div className="flex flex-col items-center justify-center h-full text-center p-4">
						<AlertCircle className="w-12 h-12 mb-3 text-red-500" />
						<p className="text-xs font-semibold text-red-500 mb-2">
							Preview Error
						</p>
						<p className="text-xs text-foreground-muted mb-4 max-w-md">
							{error}
						</p>
						<button
							onClick={updatePreview}
							className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded hover:bg-primary/90"
						>
							Retry
						</button>
						<p className="text-xs text-foreground-muted mt-4">
							Note: Preview requires Python with PIL/Pillow installed
						</p>
					</div>
				)}

				{screenshot && !loading && (
					<div className="flex items-start justify-center">
						<img
							src={screenshot}
							alt="GUI Preview"
							className="border border-border rounded shadow-lg max-w-full h-auto"
						/>
					</div>
				)}

				{!screenshot && !loading && !error && (
					<div className="flex flex-col items-center justify-center h-full text-center p-4">
						<Monitor className="w-12 h-12 mb-3 text-foreground-muted opacity-50" />
						<p className="text-xs font-semibold text-foreground mb-1">
							No preview available
						</p>
						<p className="text-xs text-foreground-muted">
							{widgets.length === 0
								? "Add widgets to see live preview"
								: "Click refresh to generate preview"}
						</p>
					</div>
				)}
			</div>
		</div>
	);
}
