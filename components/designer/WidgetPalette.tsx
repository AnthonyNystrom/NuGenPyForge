"use client";

import React, { useState, useMemo } from "react";
import {
	RectangleHorizontal,
	Type,
	TextCursorInput,
	Square,
	CheckSquare,
	Circle,
	ChevronDown,
	FileText,
	Puzzle,
	Image as ImageIcon,
	PenTool,
	Menu,
	FolderTree,
	BookOpen,
	PanelTop,
	MessageSquare,
	FolderOpen,
	ScrollText,
	Columns,
	AlignLeft,
	PanelTopOpen,
	Calendar,
	Palette,
	ExternalLink,
	Clock,
	CircleDot,
	BarChart3,
	Layers,
	ToggleLeft,
	Globe,
	Loader2,
	Table,
	List,
	Hash,
	Lock,
	SlidersHorizontal,
	RotateCcw,
	Monitor,
	Search,
	PanelLeft,
	BellRing,
	Play,
	RefreshCw,
} from "lucide-react";
import { useDraggable } from "@dnd-kit/core";
import { WidgetType, Widget, Framework } from "@/lib/types";
import { getWidgetDefinitions } from "@/lib/types/definitions";
import { WIDGET_TEMPLATES, WidgetTemplate, isTemplateCompatible } from "@/lib/templates/widgetTemplates";
import { useProjectStore } from "@/lib/stores/projectStore";
import { isWidgetSupported, getWidgetDisplayClassName } from "@/lib/widgetCapabilities";

export const widgetIcons: Record<string, React.ElementType> = {
	RectangleHorizontal,
	Type,
	TextCursorInput,
	Square,
	CheckSquare,
	Circle,
	ChevronDown,
	FileText,
	Puzzle,
	ImageIcon,
	PenTool,
	Menu,
	FolderTree,
	BookOpen,
	PanelTop,
	MessageSquare,
	FolderOpen,
	ScrollText,
	Columns,
	AlignLeft,
	PanelTopOpen,
	Calendar,
	Palette,
	ExternalLink,
	Clock,
	CircleDot,
	BarChart3,
	Layers,
	ToggleLeft,
	Globe,
	Loader2,
	Table,
	List,
	Hash,
	Lock,
	SlidersHorizontal,
	RotateCcw,
	Monitor,
	Search,
	PanelLeft,
	BellRing,
	Play,
	RefreshCw,
};

const widgetCategories: { label: string; types: string[] }[] = [
	{
		label: "Basic",
		types: ["button", "label", "entry", "checkbox", "toggle", "switch", "radio", "combobox", "optionmenu", "segmentedbutton"],
	},
	{
		label: "Input",
		types: ["textarea", "spinbox", "doublespinbox", "slider", "listbox", "datepicker", "timepicker", "colorpicker", "filepicker", "calendar", "passwordinput", "searchctrl", "fontpicker", "dial", "scrollbar"],
	},
	{
		label: "Display",
		types: ["image", "progressbar", "separator", "led", "hyperlink", "timer", "chart", "activityindicator", "lcdnumber", "video"],
	},
	{
		label: "Containers",
		types: ["frame", "labelframe", "notebook", "scrollframe", "panedwindow", "stackedwidget", "collapsiblepane", "dockwidget"],
	},
	{
		label: "Navigation",
		types: ["menubar", "toolbar", "statusbar", "treeview", "table", "canvas", "webview", "checklistbox", "radiobox", "detailedlist", "recycleview", "plaintextedit"],
	},
	{
		label: "Dialogs",
		types: ["messagebox", "inputdialog", "systemtrayicon"],
	},
];

interface CustomWidgetSubmission {
	id: string;
	name: string;
	widgets: Widget[];
}

export function WidgetPalette() {
	// Get current project framework for filtering
	const { currentProject } = useProjectStore();
	const framework = currentProject?.framework || "tkinter";

	// Get framework-specific widget definitions
	const widgetDefinitions = useMemo(() => getWidgetDefinitions(framework), [framework]);
	const widgets = Object.values(widgetDefinitions);

	const [customWidgets, setCustomWidgets] = useState<CustomWidgetSubmission[]>(
		[],
	);

	// Search query for filtering widgets and templates
	const [searchQuery, setSearchQuery] = useState("");
	const normalizedQuery = searchQuery.trim().toLowerCase();
	const matchesQuery = (text: string) =>
		!normalizedQuery || text.toLowerCase().includes(normalizedQuery);

	// Filter widget categories based on framework support AND search query
	const filteredCategories = useMemo(() => {
		return widgetCategories
			.map((category) => ({
				...category,
				types: category.types.filter((widgetType) => {
					if (!isWidgetSupported(framework, widgetType as any)) return false;
					if (!normalizedQuery) return true;
					const def = widgetDefinitions[widgetType as WidgetType];
					if (!def) return false;
					return (
						matchesQuery(def.label) ||
						matchesQuery(def.type) ||
						matchesQuery(category.label)
					);
				}),
			}))
			.filter((category) => category.types.length > 0);
	}, [framework, normalizedQuery, widgetDefinitions]);

	// Filter templates based on framework compatibility AND search query
	const filteredTemplates = useMemo(() => {
		return WIDGET_TEMPLATES.filter(
			(template) =>
				isTemplateCompatible(template, framework) &&
				(!normalizedQuery ||
					matchesQuery(template.name) ||
					matchesQuery(template.description || "")),
		);
	}, [framework, normalizedQuery]);

	const totalResults =
		filteredCategories.reduce((sum, c) => sum + c.types.length, 0) +
		filteredTemplates.length;

	return (
		<div className="flex flex-col bg-surface overflow-hidden h-full">
			{/* Search */}
			<div className="px-3 pt-3 pb-2 shrink-0">
				<div className="relative">
					<Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-foreground-muted pointer-events-none" />
					<input
						type="text"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						placeholder="Search widgets..."
						className="w-full pl-8 pr-7 py-1.5 text-xs bg-background border border-border rounded-md text-foreground placeholder:text-foreground-muted focus:border-python-blue outline-none"
						aria-label="Search widgets"
					/>
					{searchQuery && (
						<button
							type="button"
							onClick={() => setSearchQuery("")}
							className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-surface-hover text-foreground-muted"
							title="Clear search"
							aria-label="Clear search"
						>
							<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
								<path d="M18 6L6 18M6 6l12 12" />
							</svg>
						</button>
					)}
				</div>
			</div>

			{/* Widget List */}
			<div className="flex-1 overflow-y-auto p-3">
					{normalizedQuery && totalResults === 0 && (
						<div className="text-xs text-foreground-muted text-center py-6">
							No widgets match &quot;{searchQuery}&quot;
						</div>
					)}

					{/* Templates Category - Only show if there are compatible templates */}
					{filteredTemplates.length > 0 && (
						<div className="mb-3">
							<h3 className="text-xs font-medium text-foreground-muted uppercase tracking-wider mb-2 px-1">
								Templates
							</h3>
							<div className="grid grid-cols-2 gap-2">
								{filteredTemplates.map((template) => (
									<DraggableTemplate
										key={template.id}
										template={template}
									/>
								))}
							</div>
						</div>
					)}

					{filteredCategories.map((category) => {
						const categoryWidgets = category.types
							.map((t) => widgetDefinitions[t])
							.filter(Boolean);
						if (categoryWidgets.length === 0) return null;
						return (
							<div key={category.label} className="mb-3">
								<h3 className="text-xs font-medium text-foreground-muted uppercase tracking-wider mb-2 px-1">
									{category.label}
								</h3>
								<div className="grid grid-cols-2 gap-2">
									{categoryWidgets.map((widget) => (
										<DraggableWidget
											key={widget.type}
											type={widget.type}
											label={widget.label}
											apiClassName={getWidgetDisplayClassName(framework as Framework, widget.type) ?? undefined}
											iconName={widget.icon}
										/>
									))}
								</div>
							</div>
						);
					})}

					{customWidgets.length > 0 && (
						<div className="mb-3">
							<h3 className="text-xs font-medium text-foreground-muted uppercase tracking-wider mb-2 px-1">
								Community
							</h3>
							<div className="grid grid-cols-2 gap-2">
								{customWidgets.map((w) => {
									const widgetData = w.widgets[0];
									if (!widgetData) return null;
									return (
										<DraggableWidget
											key={w.id}
											type={widgetData.type}
											label={w.name}
											iconName="Puzzle"
											initialProps={widgetData.props}
										/>
									);
								})}
							</div>
						</div>
					)}

				{/* Footer - Quick Tips inline */}
				<div className="mt-4 px-1">
					<p className="text-xs text-foreground-muted opacity-70">
						Hold Shift to select multiple widgets
					</p>
				</div>
			</div>
		</div>
	);
}

interface DraggableTemplateProps {
	template: WidgetTemplate;
}

function DraggableTemplate({ template }: DraggableTemplateProps) {
	const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
		id: `template-${template.id}`,
		data: {
			type: "template",
			templateId: template.id,
			template,
		},
	});

	return (
		<div
			ref={setNodeRef}
			{...listeners}
			{...attributes}
			className={`
        flex flex-col items-center justify-center gap-1.5 p-3 rounded-lg
        border border-border bg-gradient-to-br from-python-blue/10 to-python-blue/5 cursor-grab
        transition-all duration-150
        hover:border-python-blue hover:from-python-blue/20 hover:to-python-blue/10 hover:shadow-sm
        active:cursor-grabbing active:scale-95
        ${isDragging ? "opacity-50 ring-2 ring-python-blue" : ""}
      `}>
			<Layers className="w-5 h-5 text-python-blue" />
			<span className="text-xs text-foreground font-medium text-center leading-tight">
				{template.name}
			</span>
		</div>
	);
}

interface DraggableWidgetProps {
	type: WidgetType;
	label: string;
	apiClassName?: string;
	iconName: string;
	initialProps?: Record<string, unknown>;
}

function DraggableWidget({
	type,
	label,
	apiClassName,
	iconName,
	initialProps,
}: DraggableWidgetProps) {
	const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
		id: `palette-${type}-${label}`, // Ensure unique ID for multiple custom widgets of same type
		data: {
			type: "palette-widget",
			widgetType: type,
			widgetLabel: label,
			iconName,
			initialProps,
		},
	});

	const Icon = widgetIcons[iconName] || Square;

	return (
		<div
			ref={setNodeRef}
			{...listeners}
			{...attributes}
			className={`
        flex flex-col items-center justify-center gap-1.5 p-3 rounded-lg
        border border-border bg-background cursor-grab overflow-hidden
        transition-all duration-150
        hover:border-python-blue hover:bg-accent-light hover:shadow-sm
        active:cursor-grabbing active:scale-95
        ${isDragging ? "opacity-50 ring-2 ring-python-blue" : ""}
      `}>
			<Icon className="w-5 h-5 text-python-blue flex-shrink-0" />
			<span className="text-xs text-foreground font-medium text-center leading-tight w-full truncate">
				{label}
			</span>
			{apiClassName && (
				<span className="text-[9px] text-foreground-muted/60 text-center leading-tight w-full truncate">
					{apiClassName}
				</span>
			)}
		</div>
	);
}
