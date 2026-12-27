"use client";

import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import {
	Settings,
	ChevronUp,
	ChevronDown,
	ChevronRight,
	ArrowUpToLine,
	ArrowDownToLine,
	Zap,
	AlertCircle,
	SquareArrowOutUpRight,
} from "lucide-react";
import { useWidgetStore, useProjectStore } from "@/lib/stores";
import { recordHistory } from "@/lib/widgetActions";
import { MIN_WIDGET_SIZE } from "@/lib/widgetModel";
import { NumberField } from "@/components/ui/NumberField";
import { toast } from "@/components/ui/Toast";
import { useResourceStore } from "@/lib/stores/resourceStore";
import { getWidgetDefinitions } from "@/lib/types/definitions";
import {
	WidgetProps,
	PropertyDefinition,
	LayoutType,
	WidgetLayout,
} from "@/lib/types";
import { GridLayoutEditor } from "./layout/GridLayoutEditor";
import { PackLayoutEditor } from "./layout/PackLayoutEditor";
import { EventEditorModal } from "@/components/modals/EventEditorModal";
import { isPropertySupported } from "@/lib/widgetCapabilities";

// ─── Property category grouping ───────────────────────────────────────────
type PropertyCategory = "common" | "advanced" | "layout";
const CATEGORY_LABELS: Record<PropertyCategory, string> = {
	common: "Properties",
	advanced: "Advanced",
	layout: "Layout",
};
const CATEGORY_ORDER: PropertyCategory[] = ["common", "advanced", "layout"];
const CATEGORY_STORAGE_KEY = "ngpf-property-category-collapsed";

/**
 * Infer a property's display category from its key when not explicitly set.
 * Common = the 5-10 props 95% of users touch (text, colors, font, command, etc.).
 * Layout = padding/margin/sizing.
 * Advanced = everything else.
 */
const COMMON_KEYS = new Set([
	// Content
	"text", "label", "title", "value", "placeholder", "show", "checked", "selected",
	// Colors
	"bgColor", "fgColor", "backgroundColor", "foregroundColor", "textColor", "color",
	"hover_color", "borderColor", "selectedColor",
	// Font
	"font", "fontFamily", "fontSize", "fontWeight", "fontStyle",
	// Common state
	"enabled", "disabled", "visible", "readonly", "readOnly",
	// Common commands / events
	"command", "onClick", "onChange",
	// Common widget data
	"items", "options", "values", "icon", "image", "imageSrc", "src",
	// Min/max for numeric inputs
	"min", "max", "from", "to", "step",
	// Anchor / alignment for content
	"anchor", "align", "alignment", "textAlignment",
]);

const LAYOUT_KEYS = new Set([
	// Spacing
	"padding", "padding_x", "padding_y", "padx", "pady", "margin",
	"borderWidth", "borderwidth", "border_width", "bd",
	// Corners
	"corner_radius", "cornerRadius",
	// Sizing hints
	"width", "height", "minimumWidth", "minimumHeight", "maximumWidth", "maximumHeight",
	"minWidth", "minHeight", "wraplength", "size_hint_x", "size_hint_y",
	// Layout managers
	"orientation", "orient", "direction", "spacing",
	// Pack / sizer flags
	"packDirection", "packPadding", "packFlex", "packAlignment",
	"sizerProportion", "sizerFlag", "sizerBorder", "sizerAlign", "sizerOrientation",
	"style", // wxpython style flags
]);

function inferCategory(key: string): PropertyCategory {
	if (COMMON_KEYS.has(key)) return "common";
	if (LAYOUT_KEYS.has(key)) return "layout";
	return "advanced";
}

function loadCollapsed(): Record<PropertyCategory, boolean> {
	const defaults: Record<PropertyCategory, boolean> = {
		common: false,
		advanced: true,
		layout: true,
	};
	if (typeof window === "undefined") return defaults;
	try {
		const raw = localStorage.getItem(CATEGORY_STORAGE_KEY);
		if (!raw) return defaults;
		return { ...defaults, ...JSON.parse(raw) };
	} catch {
		return defaults;
	}
}

function saveCollapsed(state: Record<PropertyCategory, boolean>): void {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(state));
	} catch { /* ignore quota */ }
}

export function PropertyPanel({ onPopOut }: { onPopOut?: () => void }) {
	const [isExpanded, setIsExpanded] = useState(true);
	const [eventEditorOpen, setEventEditorOpen] = useState(false);
	const {
		widgets,
		selectedIds,
		updateWidgetProps,
		updateWidget,
		bringToFront,
		sendToBack,
		setWidgetLayoutType,
	} = useWidgetStore();
	const { currentProject } = useProjectStore();
	const framework = currentProject?.framework || "tkinter";

	// Get framework-specific widget definitions
	const widgetDefinitions = getWidgetDefinitions(framework);

	const selectedWidget =
		selectedIds.length === 1
			? widgets.find((w) => w.id === selectedIds[0])
			: null;

	const definition = selectedWidget
		? widgetDefinitions[selectedWidget.type]
		: null;

	// Persisted collapse state per property category
	const [collapsedCategories, setCollapsedCategories] = useState<Record<PropertyCategory, boolean>>(
		() => loadCollapsed(),
	);
	useEffect(() => {
		saveCollapsed(collapsedCategories);
	}, [collapsedCategories]);
	const toggleCategory = useCallback((cat: PropertyCategory) => {
		setCollapsedCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
	}, []);

	// Group definition properties by category. Properties without an explicit
	// `category` are auto-classified by their key (text/colors/font → common,
	// padding/sizing → layout, everything else → advanced).
	const groupedProperties = useMemo(() => {
		const groups: Record<PropertyCategory, PropertyDefinition[]> = {
			common: [],
			advanced: [],
			layout: [],
		};
		if (!definition) return groups;
		for (const prop of definition.properties) {
			const cat = prop.category ?? inferCategory(prop.key);
			groups[cat].push(prop);
		}
		return groups;
	}, [definition]);

	/** Record history for a field; quick successive edits of it are one undo step. */
	const recordField = (field: string) => recordHistory(`${selectedWidget?.id}:${field}`);

	const handlePropertyChange = (key: string, value: unknown) => {
		if (!selectedWidget) return;
		recordField(key);
		updateWidgetProps(selectedWidget.id, {
			[key]: value,
		} as Partial<WidgetProps>);
	};

	const handlePositionChange = (axis: "x" | "y", value: number) => {
		if (!selectedWidget) return;
		recordField(`position.${axis}`);
		updateWidget(selectedWidget.id, {
			position: { ...selectedWidget.position, [axis]: value },
		});
	};

	const handleSizeChange = (dimension: "width" | "height", value: number) => {
		if (!selectedWidget) return;
		recordField(`size.${dimension}`);
		updateWidget(selectedWidget.id, {
			size: { ...selectedWidget.size, [dimension]: value },
		});
	};

	const handleLayoutTypeChange = (layoutType: LayoutType) => {
		if (!selectedWidget) return;
		recordHistory();
		setWidgetLayoutType(selectedWidget.id, layoutType);
	};

	const handleLayoutChange = (layout: WidgetLayout) => {
		if (!selectedWidget) return;
		recordField("layout");
		updateWidget(selectedWidget.id, { layout });
	};

	return (
		<div className="flex flex-col border-b border-border">
			{/* Header */}
			<button
				onClick={() => setIsExpanded(!isExpanded)}
				className="flex items-center justify-between px-4 py-3 hover:bg-surface-hover transition-colors">
				<span className="text-xs font-semibold text-foreground-muted uppercase tracking-wide">
					Properties
				</span>
				<div className="flex items-center gap-1">
					{onPopOut && (
						<span
							role="button"
							onClick={(e) => { e.stopPropagation(); onPopOut(); }}
							title="Pop out panel"
							className="p-0.5 rounded hover:bg-surface-active text-foreground-muted hover:text-foreground transition-colors"
						>
							<SquareArrowOutUpRight className="w-3 h-3" />
						</span>
					)}
					{isExpanded ? (
						<ChevronUp className="w-4 h-4 text-foreground-muted" />
					) : (
						<ChevronDown className="w-4 h-4 text-foreground-muted" />
					)}
				</div>
			</button>

			{/* Content */}
			{isExpanded && (
				<div className="px-4 pb-4 overflow-y-auto" style={{ maxHeight: "60vh" }}>
					{!selectedWidget ? (
						<div className="text-sm text-foreground-muted text-center py-8">
							<Settings className="w-8 h-8 mx-auto mb-2 opacity-50" />
							<p>Select a widget to edit its properties</p>
							<div className="mt-4 text-xs text-foreground-muted">
								Tip: Configure project settings via the{" "}
								<Settings className="w-3 h-3 inline mx-1" /> button in the top
								toolbar.
							</div>
						</div>
					) : (
						<div className="space-y-4">
							{/* Widget Info */}
							<div className="pb-3 border-b border-border">
								<div className="flex items-center justify-between mb-2">
									<span className="text-xs text-foreground-muted uppercase tracking-wide">
										{definition?.label || selectedWidget.type}
									</span>
									<div className="flex gap-1">
										<button
											onClick={() => {
												recordHistory();
												bringToFront(selectedWidget.id);
											}}
											title="Bring to Front (increase z-index)"
											className="p-1.5 rounded hover:bg-python-blue/20 hover:text-python-blue transition-colors group">
											<ArrowUpToLine className="w-4 h-4 text-foreground-muted group-hover:text-python-blue" />
										</button>
										<button
											onClick={() => {
												recordHistory();
												sendToBack(selectedWidget.id);
											}}
											title="Send to Back (decrease z-index)"
											className="p-1.5 rounded hover:bg-python-yellow/20 hover:text-python-yellow transition-colors group">
											<ArrowDownToLine className="w-4 h-4 text-foreground-muted group-hover:text-python-yellow" />
										</button>
									</div>
								</div>
								<WidgetNameField
									key={`${selectedWidget.id}:${selectedWidget.name}`}
									id={selectedWidget.id}
									name={selectedWidget.name}
								/>
							</div>

							{/* Layout Manager */}
							<div>
								<label className="text-xs text-foreground-muted uppercase tracking-wide mb-2 block">
									Layout Manager
								</label>
								<select
									value={selectedWidget.layout.type}
									onChange={(e) =>
										handleLayoutTypeChange(e.target.value as LayoutType)
									}
									className="w-full px-2 py-1.5 bg-surface border border-border rounded text-xs text-foreground mb-3"
								>
									<option value="place">Place (Absolute)</option>
									<option value="grid">Grid</option>
									<option value="pack">Pack</option>
								</select>

								{/* Layout-specific properties ("place" uses Position & Size below) */}
								{selectedWidget.layout.type === "grid" && (
									<GridLayoutEditor
										layout={selectedWidget.layout}
										onChange={handleLayoutChange}
									/>
								)}

								{selectedWidget.layout.type === "pack" && (
									<PackLayoutEditor
										layout={selectedWidget.layout}
										onChange={handleLayoutChange}
									/>
								)}
							</div>

							{/* Position & Size */}
							<div>
								<label className="text-xs text-foreground-muted uppercase tracking-wide mb-2 block">
									Position & Size
								</label>
								<div className="grid grid-cols-2 gap-2">
									<PropertyInput
										label="X"
										type="number"
										value={selectedWidget.position.x}
										onChange={(v) => handlePositionChange("x", v as number)}
									/>
									<PropertyInput
										label="Y"
										type="number"
										value={selectedWidget.position.y}
										onChange={(v) => handlePositionChange("y", v as number)}
									/>
									<PropertyInput
										label="W"
										type="number"
										value={selectedWidget.size.width}
										onChange={(v) => handleSizeChange("width", v as number)}
										min={Math.min(MIN_WIDGET_SIZE, selectedWidget.size.width)}
									/>
									<PropertyInput
										label="H"
										type="number"
										value={selectedWidget.size.height}
										onChange={(v) => handleSizeChange("height", v as number)}
										min={Math.min(MIN_WIDGET_SIZE, selectedWidget.size.height)}
									/>
								</div>
							</div>

							{/* Widget-specific Properties grouped by category */}
							{CATEGORY_ORDER.map((category) => {
								const props = groupedProperties[category];
								if (props.length === 0) return null;
								const collapsed = collapsedCategories[category];
								return (
									<div key={category} className="border-t border-border pt-2">
										<button
											type="button"
											onClick={() => toggleCategory(category)}
											className="w-full flex items-center justify-between px-1 py-1 text-xs font-semibold text-foreground-muted uppercase tracking-wide hover:text-foreground transition-colors"
										>
											<span className="flex items-center gap-1.5">
												{collapsed ? (
													<ChevronRight className="w-3 h-3" />
												) : (
													<ChevronDown className="w-3 h-3" />
												)}
												{CATEGORY_LABELS[category]}
											</span>
											<span className="text-[10px] bg-surface-active text-foreground-muted px-1.5 py-0.5 rounded">
												{props.length}
											</span>
										</button>
										{!collapsed && (
											<div className="space-y-2 mt-2">
												{props.map((prop) => {
													const isSupported = selectedWidget
														? isPropertySupported(framework, selectedWidget.type, prop.key as Parameters<typeof isPropertySupported>[2])
														: true;
													return (
														<div key={`${selectedWidget.id}:${prop.key}`}>
															<PropertyInput
																label={prop.label}
																type={prop.type}
																value={
																	(selectedWidget.props as Record<string, unknown>)[prop.key] ??
																	prop.defaultValue
																}
																onChange={(v) => handlePropertyChange(prop.key, v)}
																options={prop.options}
																min={prop.min}
																max={prop.max}
																warning={!isSupported ? `This property may not be supported in ${framework}` : undefined}
															/>
														</div>
													);
												})}
											</div>
										)}
									</div>
								);
							})}

							{/* Event Handlers */}
							<div className="pt-3 border-t border-border">
								<button
									onClick={() => setEventEditorOpen(true)}
									className="w-full flex items-center justify-between px-3 py-2 bg-surface-hover hover:bg-surface-active rounded transition-colors group"
								>
									<div className="flex items-center gap-2">
										<Zap className="w-4 h-4 text-python-yellow" />
										<span className="text-sm text-foreground">Event Handlers</span>
									</div>
									<div className="flex items-center gap-2">
										{selectedWidget.events &&
											Object.keys(selectedWidget.events).length > 0 && (
												<span className="text-xs bg-python-blue text-white px-2 py-0.5 rounded">
													{Object.keys(selectedWidget.events).length}
												</span>
											)}
										<ChevronDown className="w-4 h-4 text-foreground-muted group-hover:text-foreground" />
									</div>
								</button>
							</div>

						</div>
					)}
				</div>
			)}

			{/* Event Editor Modal */}
			{eventEditorOpen && selectedWidget && (
				<EventEditorModal
					widget={selectedWidget}
					onClose={() => setEventEditorOpen(false)}
				/>
			)}

		</div>
	);
}

/**
 * The name becomes a Python attribute and part of the handler names, so it is
 * applied when editing ends (blur, Enter or selecting something else) instead
 * of on every keystroke.
 */
function WidgetNameField({ id, name }: { id: string; name: string }) {
	const [draft, setDraft] = useState(name);
	const commitRef = useRef<() => void>(() => {});
	const committed = useRef(name);

	const commit = () => {
		const wanted = draft.trim();
		if (wanted === committed.current) return;
		committed.current = wanted;
		if (!wanted || !useWidgetStore.getState().widgets.some((w) => w.id === id)) {
			setDraft(name);
			return;
		}
		recordHistory();
		const actual = useWidgetStore.getState().renameWidget(id, wanted);
		if (actual !== wanted) toast.info(`"${wanted}" is taken or not a valid Python name, using "${actual}".`);
		if (actual === name) setDraft(name);
	};

	useEffect(() => {
		commitRef.current = commit;
	});
	// Selecting another widget removes this field before it gets a blur event.
	useEffect(() => () => commitRef.current(), []);

	return (
		<input
			type="text"
			value={draft}
			onChange={(e) => setDraft(e.target.value)}
			onBlur={commit}
			onKeyDown={(e) => {
				if (e.key === "Enter") commit();
				if (e.key === "Escape") setDraft(name);
			}}
			aria-label="Widget name"
			className="w-full bg-surface-hover border border-border rounded px-2 py-1.5 text-sm text-foreground outline-none focus:border-python-blue"
			placeholder="Widget name"
		/>
	);
}

interface PropertyInputProps {
	label: string;
	type: PropertyDefinition["type"] | "number";
	value: unknown;
	onChange: (value: unknown) => void;
	options?: { label: string; value: string }[];
	min?: number;
	max?: number;
	warning?: string;
}

const PropertyInput = React.memo(function PropertyInput({
	label,
	type,
	value,
	onChange,
	options,
	min,
	max,
	warning,
}: PropertyInputProps) {
	// Hook must be called unconditionally (React rules)
	// Use stable selector to avoid getSnapshot infinite loop
	const allResources = useResourceStore((s) => s.resources);
	const imageResources = useMemo(
		() => (type === "image" ? allResources.filter((r) => r.type === "image") : []),
		[type, allResources],
	);

	if (type === "boolean") {
		return (
			<div className="flex items-center justify-between">
				<label className="text-sm text-foreground flex items-center gap-1.5">
					{label}
					{warning && <span title={warning} className="shrink-0 flex items-center"><AlertCircle className="w-3.5 h-3.5 text-yellow-500" /></span>}
				</label>
				<button
					onClick={() => onChange(!value)}
					className={`w-10 h-5 rounded-full transition-colors ${
						value ? "bg-python-blue" : "bg-surface-active"
					}`}>
					<div
						className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${
							value ? "translate-x-5" : "translate-x-0.5"
						}`}
					/>
				</button>
			</div>
		);
	}

	if (type === "select" && options) {
		return (
			<div>
				<label className="text-xs text-foreground-muted mb-1 flex items-center gap-1.5">
					{label}
					{warning && <span title={warning} className="shrink-0 flex items-center"><AlertCircle className="w-3.5 h-3.5 text-yellow-500" /></span>}
				</label>
				<select
					value={value as string}
					onChange={(e) => onChange(e.target.value)}
					className="w-full bg-surface-hover border border-border rounded px-2 py-1.5 text-sm text-foreground outline-none focus:border-python-blue">
					{options.map((opt) => (
						<option key={opt.value} value={opt.value}>
							{opt.label}
						</option>
					))}
				</select>
			</div>
		);
	}

	if (type === "color") {
		return (
			<div>
				<label className="text-xs text-foreground-muted mb-1 flex items-center gap-1.5">
					{label}
					{warning && <span title={warning} className="shrink-0 flex items-center"><AlertCircle className="w-3.5 h-3.5 text-yellow-500" /></span>}
				</label>
				<div className="flex gap-2">
					<input
						type="color"
						// The browser's picker only accepts #rrggbb, not "transparent" or names.
						value={/^#[0-9a-f]{6}$/i.test(String(value)) ? (value as string) : "#ffffff"}
						onChange={(e) => onChange(e.target.value)}
						className="w-8 h-8 rounded cursor-pointer border border-border"
					/>
					<input
						type="text"
						value={value as string}
						onChange={(e) => onChange(e.target.value)}
						className="flex-1 bg-surface-hover border border-border rounded px-2 py-1.5 text-sm text-foreground font-mono outline-none focus:border-python-blue"
					/>
				</div>
			</div>
		);
	}

	if (type === "number") {
		return (
			<div>
				<label className="text-xs text-foreground-muted mb-1 flex items-center gap-1.5">
					{label}
					{warning && <span title={warning} className="shrink-0 flex items-center"><AlertCircle className="w-3.5 h-3.5 text-yellow-500" /></span>}
				</label>
				<NumberField
					value={value as number}
					onCommit={onChange}
					min={min}
					max={max}
					className="w-full bg-surface-hover border border-border rounded px-2 py-1.5 text-sm text-foreground outline-none focus:border-python-blue"
				/>
			</div>
		);
	}

	if (type === "image") {
		const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
			const file = e.target.files?.[0];
			if (file) {
				const reader = new FileReader();
				reader.onloadend = () => {
					onChange(reader.result as string);
				};
				reader.readAsDataURL(file);
			}
		};

		const currentValue = value as string;
		const isBase64 = currentValue && currentValue.startsWith("data:");
		// Resolve resource path to data URL for browser preview
		const resolvedResource = !isBase64 && currentValue
			? imageResources.find((r) => r.path === currentValue)
			: null;
		const previewSrc = isBase64 ? currentValue : resolvedResource?.dataUrl || "";
		const hasImage = Boolean(previewSrc);

		return (
			<div>
				<label className="text-xs text-foreground-muted mb-1 flex items-center gap-1.5">
					{label}
					{warning && <span title={warning} className="shrink-0 flex items-center"><AlertCircle className="w-3.5 h-3.5 text-yellow-500" /></span>}
				</label>
				<div className="space-y-2">
					{hasImage && (
						<div className="relative w-full h-20 bg-surface-hover rounded border border-border overflow-hidden">
							<img
								src={previewSrc}
								alt="Preview"
								className="w-full h-full object-contain"
							/>
							<button
								onClick={() => onChange("")}
								className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
								title="Remove image">
								<svg
									className="w-3 h-3"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24">
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M6 18L18 6M6 6l12 12"
									/>
								</svg>
							</button>
						</div>
					)}
					{imageResources.length > 0 && (
						<div>
							<p className="text-xs text-foreground-muted mb-1">From Resources:</p>
							<div className="grid grid-cols-4 gap-1 max-h-24 overflow-y-auto">
								{imageResources.map((resource) => (
									<button
										key={resource.id}
										onClick={() => onChange(resource.path)}
										className={`w-full aspect-square rounded border overflow-hidden hover:border-python-blue transition-colors ${
											currentValue === resource.path ? "border-python-blue ring-1 ring-python-blue" : "border-border"
										}`}
										title={resource.name}
									>
										<img src={resource.dataUrl} alt={resource.name} className="w-full h-full object-cover" />
									</button>
								))}
							</div>
						</div>
					)}
					<label className="flex items-center justify-center gap-2 w-full px-3 py-2 bg-surface-hover border border-dashed border-border rounded cursor-pointer hover:border-python-blue hover:bg-accent-light transition-colors">
						<svg
							className="w-4 h-4 text-foreground-muted"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24">
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
							/>
						</svg>
						<span className="text-xs text-foreground-muted">
							{hasImage ? "Replace Image" : "Upload Image"}
						</span>
						<input
							type="file"
							accept="image/*"
							onChange={handleFileChange}
							className="hidden"
						/>
					</label>
					<p className="text-xs text-foreground-muted opacity-75">
						PNG, JPG, GIF (embedded as base64)
					</p>
				</div>
			</div>
		);
	}

	// Default: text input
	return (
		<div>
			<label className="text-xs text-foreground-muted mb-1 flex items-center gap-1.5">
				{label}
				{warning && <span title={warning} className="shrink-0 flex items-center"><AlertCircle className="w-3.5 h-3.5 text-yellow-500" /></span>}
			</label>
			<input
				type="text"
				value={value as string}
				onChange={(e) => onChange(e.target.value)}
				className="w-full bg-surface-hover border border-border rounded px-2 py-1.5 text-sm text-foreground outline-none focus:border-python-blue"
			/>
		</div>
	);
});
