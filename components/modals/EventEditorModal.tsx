"use client";

import React, { useState, useCallback } from "react";
import { useCloseOnEscape } from "@/lib/useCloseOnEscape";
import { X, Sparkles } from "lucide-react";
import { Widget, WidgetType } from "@/lib/types/widget";
import { useWidgetStore } from "@/lib/stores/widgetStore";
import { useProjectStore } from "@/lib/stores/projectStore";
import { MonacoEditorWrapper } from "@/components/designer/MonacoEditor";
import { registerHoverProvider, registerCompletionsProvider } from "@/lib/monaco";
import type { editor as MonacoEditorNs } from "monaco-editor";
import type { Monaco } from "@monaco-editor/react";
import { getHandlersForWidget, generateEventHandlerCode } from "@/lib/eventHandlers";
import { getWidgetEventsForType as getTogaWidgetEventsForType } from "@/lib/events/toga-events";
import { getWidgetEventsForType as getWxWidgetEventsForType } from "@/lib/events/wxpython-events";
import { getWidgetEventsForType as getTkinterWidgetEventsForType } from "@/lib/events/tkinter-events";
import { getWidgetEventsForType as getPyQtWidgetEventsForType } from "@/lib/events/pyqt-events";
import { getWidgetEventsForType as getCTkWidgetEventsForType } from "@/lib/events/customtkinter-events";
import { getWidgetEventsForType as getKivyWidgetEventsForType } from "@/lib/events/kivy-events";
import { recordHistory } from "@/lib/widgetActions";
import { Framework } from "@/lib/types";

interface EventEditorModalProps {
	widget: Widget;
	onClose: () => void;
}

// Get available events for a specific widget (framework-aware)
const getWidgetEvents = (framework: Framework, widgetType: WidgetType, widgetName: string): string[] => {
	let suffixes: string[] = [];

	switch (framework) {
		case 'toga':
			suffixes = getTogaWidgetEventsForType(widgetType);
			break;
		case 'tkinter':
			suffixes = getTkinterWidgetEventsForType(widgetType);
			break;
		case 'customtkinter':
			suffixes = getCTkWidgetEventsForType(widgetType);
			break;
		case 'pyqt':
			suffixes = getPyQtWidgetEventsForType(widgetType);
			break;
		case 'wxpython':
			suffixes = getWxWidgetEventsForType(widgetType);
			break;
		case 'kivy':
			suffixes = getKivyWidgetEventsForType(widgetType);
			break;
		default:
			suffixes = getTkinterWidgetEventsForType(widgetType);
	}

	// Map suffix → on_{widgetName}_{suffix} handler names
	return suffixes.map(suffix => `on_${widgetName}_${suffix}`);
};


export function EventEditorModal({ widget, onClose }: EventEditorModalProps) {
	const { updateWidget } = useWidgetStore();
	const { currentProject } = useProjectStore();
	// Handlers saved under a name that is no longer offered (older versions, another
	// framework) still end up in the code, so they have to be editable here.
	const availableEvents = [
		...new Set([
			...getWidgetEvents(currentProject.framework, widget.type, widget.name),
			...Object.keys(widget.events ?? {}),
		]),
	];
	const [selectedEvent, setSelectedEvent] = useState<string | null>(availableEvents[0] ?? null);
	const prebuiltHandlers = getHandlersForWidget(widget.type);

	const [events, setEvents] = useState<Record<string, string>>(widget.events || {});
	// Handlers that were changed are only given up with the Cancel button
	useCloseOnEscape(JSON.stringify(events) === JSON.stringify(widget.events || {}), onClose);

	const handleEditorMount = useCallback((editor: MonacoEditorNs.IStandaloneCodeEditor, monaco: Monaco) => {
		registerHoverProvider(monaco);
		registerCompletionsProvider(monaco);
	}, []);

	const handleSave = () => {
		// Filter out empty events
		const filteredEvents = Object.fromEntries(
			Object.entries(events).filter(([, code]) => code.trim() !== ""),
		);

		recordHistory();
		updateWidget(widget.id, {
			events: Object.keys(filteredEvents).length > 0 ? filteredEvents : undefined,
		});
		onClose();
	};

	const handleEventCodeChange = (eventName: string, code: string) => {
		setEvents((prev) => ({
			...prev,
			[eventName]: code,
		}));
	};

	if (availableEvents.length === 0) {
		return (
			<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]">
				<div className="bg-surface border border-border rounded-lg shadow-xl w-[600px] p-6">
					<div className="flex items-center justify-between mb-4">
						<h2 className="text-lg font-semibold text-foreground">
							Event Handlers
						</h2>
						<button
							onClick={onClose}
							className="p-1 hover:bg-surface-hover rounded transition-colors"
						>
							<X className="w-5 h-5 text-foreground-muted" />
						</button>
					</div>
					<p className="text-sm text-foreground-muted text-center py-8">
						This widget type does not support event handlers.
					</p>
					<div className="flex justify-end">
						<button
							onClick={onClose}
							className="px-4 py-2 bg-surface-hover text-foreground rounded hover:bg-surface-active transition-colors"
						>
							Close
						</button>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]">
			<div className="bg-surface border border-border rounded-lg shadow-xl w-[900px] h-[700px] flex flex-col">
				{/* Header */}
				<div className="flex items-center justify-between p-4 border-b border-border shrink-0">
					<div>
						<h2 className="text-lg font-semibold text-foreground">
							Event Handlers
						</h2>
						<p className="text-xs text-foreground-muted mt-1">
							Widget: {widget.name} ({widget.type})
						</p>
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
					{/* Pre-built Handlers */}
					<div className="w-64 border-r border-border bg-background overflow-auto">
						<div className="p-3 border-b border-border bg-surface">
							<div className="flex items-center gap-2">
								<Sparkles className="w-4 h-4 text-python-yellow" />
								<h3 className="text-xs font-semibold text-foreground uppercase tracking-wide">
									Pre-built Handlers
								</h3>
							</div>
						</div>
						<div className="p-2">
							{prebuiltHandlers.length > 0 ? (
								<div className="space-y-2">
									{prebuiltHandlers.map((handler) => (
										<button
											key={handler.id}
											onClick={() => {
												let code = generateEventHandlerCode(handler, widget.name, currentProject.framework);

												// Smart event mapping: use currently selected event if it makes sense,
												// otherwise find the best matching event for this handler
												let targetEvent = selectedEvent;

												// If no event selected, or the selected event doesn't match the handler,
												// find the most appropriate event
												if (!targetEvent || !availableEvents.includes(targetEvent)) {
													// Map handler to appropriate event based on handler type
													if (handler.id.includes('validate')) {
														targetEvent = availableEvents.find(e => e.includes('_validate') || e.includes('_change') || e.includes('_blur')) || null;
													} else if (handler.id.includes('browse') || handler.id.includes('file')) {
														targetEvent = availableEvents.find(e => e.includes('_browse') || e.includes('_click')) || null;
													} else if (handler.id.includes('search') || handler.id.includes('filter')) {
														targetEvent = availableEvents.find(e => e.includes('_change') || e.includes('_key_press')) || null;
													} else if (handler.id.includes('submit') || handler.id.includes('save') || handler.id.includes('export')) {
														targetEvent = availableEvents.find(e => e.includes('_click')) || null;
													} else if (handler.id.includes('clear')) {
														targetEvent = availableEvents.find(e => e.includes('_click')) || null;
													} else if (handler.id.includes('load')) {
														targetEvent = availableEvents.find(e => e.includes('_select') || e.includes('_click')) || null;
													} else if (handler.id.includes('pick') || handler.id.includes('color')) {
														targetEvent = availableEvents.find(e => e.includes('_pick') || e.includes('_change')) || null;
													} else if (handler.id.includes('update') || handler.id.includes('change')) {
														targetEvent = availableEvents.find(e => e.includes('_change')) || null;
													} else if (handler.id.includes('confirm')) {
														targetEvent = availableEvents.find(e => e.includes('_click')) || null;
													} else if (handler.id.includes('progress')) {
														targetEvent = availableEvents.find(e => e.includes('_click') || e.includes('_complete')) || null;
													} else if (handler.id.includes('copy') || handler.id.includes('clipboard')) {
														targetEvent = availableEvents.find(e => e.includes('_click')) || null;
													}

													// Fall back to first available event if no match found
													if (!targetEvent) {
														targetEvent = availableEvents[0];
													}
												}

												// CRITICAL FIX: Replace the function name in the generated code to match the target event
												// Pre-built handlers have hardcoded function names like "on_{widget}_click"
												// We need to replace them with the actual target event name
												const lines = code.split('\n');
												if (lines[0].includes('def ') && lines[0].includes(widget.name)) {
													// Extract the current function name from the first line
													const match = lines[0].match(/def\s+(\w+)\(/);
													if (match && match[1] !== targetEvent) {
														// Replace the function name with the target event
														code = code.replace(new RegExp(`def ${match[1]}\\(`, 'g'), `def ${targetEvent}(`);
													}
												}

												handleEventCodeChange(targetEvent, code);
												setSelectedEvent(targetEvent);
											}}
											className="w-full text-left px-3 py-2 rounded text-xs transition-colors bg-surface-hover hover:bg-python-blue/10 hover:border-python-blue border border-transparent"
										>
											<div className="font-medium text-foreground">{handler.name}</div>
											<div className="text-foreground-muted text-[10px] leading-tight mt-0.5">
												{handler.description}
											</div>
											<div className="text-python-blue text-[9px] uppercase tracking-wider mt-1">
												{handler.category}
											</div>
										</button>
									))}
								</div>
							) : (
								<p className="text-xs text-foreground-muted text-center py-4">
									No pre-built handlers for this widget type
								</p>
							)}
						</div>
					</div>

					{/* Event List */}
					<div className="w-40 border-r border-border bg-background overflow-auto">
						<div className="p-2 border-b border-border bg-surface">
							<h3 className="text-xs font-semibold text-foreground uppercase tracking-wide">
								Events
							</h3>
						</div>
						<div className="p-2">
							{availableEvents.map((eventName) => (
								<button
									key={eventName}
									onClick={() => setSelectedEvent(eventName)}
									className={`w-full text-left px-3 py-2 rounded text-sm mb-1 transition-colors ${
										selectedEvent === eventName
											? "bg-primary text-primary-foreground"
											: "text-foreground hover:bg-surface-hover"
									}`}
								>
									{eventName}
									{events[eventName] && (
										<span className="ml-2 text-xs opacity-70">●</span>
									)}
								</button>
							))}
						</div>
					</div>

					{/* Code Editor */}
					<div className="flex-1 flex flex-col overflow-hidden">
						{selectedEvent ? (
							<>
								{/* Event name header */}
								<div className="p-3 border-b border-border shrink-0">
									<span className="text-sm font-medium text-foreground">
										{selectedEvent}
									</span>
								</div>

								{/* Code editor */}
								<div className="flex-1 overflow-hidden" style={{ minHeight: 0 }}>
									{/* One editor per event, so undo cannot bring back another event's code */}
									<MonacoEditorWrapper
										key={selectedEvent}
										value={events[selectedEvent] || ""}
										onChange={(val) => handleEventCodeChange(selectedEvent, val)}
										language="python"
										minimal
										height="100%"
										onEditorMount={handleEditorMount}
									/>
								</div>
							</>
						) : (
							<div className="flex items-center justify-center h-full text-foreground-muted text-sm">
								Select an event to edit
							</div>
						)}
					</div>
				</div>

				{/* Footer */}
				<div className="flex items-center justify-between p-4 border-t border-border shrink-0">
					<div className="text-xs text-foreground-muted">
						{Object.keys(events).filter((k) => events[k].trim() !== "").length}{" "}
						event handler{Object.keys(events).filter((k) => events[k].trim() !== "").length !== 1 ? "s" : ""} defined
					</div>
					<div className="flex gap-2">
						<button
							onClick={onClose}
							className="px-4 py-2 bg-surface-hover text-foreground rounded hover:bg-surface-active transition-colors"
						>
							Cancel
						</button>
						<button
							onClick={handleSave}
							className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
						>
							Save
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
