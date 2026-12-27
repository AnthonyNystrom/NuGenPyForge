"use client";

import { useWidgetStore } from "@/lib/stores/widgetStore";
import { Widget } from "@/lib/types/widget";
import { recordHistory } from "@/lib/widgetActions";
import { isContainerType } from "@/lib/widgetModel";
import { cn } from "@/lib/utils";
import {
	ChevronRight,
	ChevronDown,
	Trash2,
	Copy,
	MousePointer2,
	Eye,
	EyeOff,
} from "lucide-react";
import { widgetIcons } from "./WidgetPalette";
import { MouseEvent } from "react";
import { useDraggable, useDroppable } from "@dnd-kit/core";

interface TreeItemProps {
	widget: Widget;
	depth: number;
	selectedIds: Set<string>;
	onSelect: (id: string, multi: boolean) => void;
	expanded: Set<string>;
	toggleExpand: (id: string) => void;
}

export function TreeItem({
	widget,
	depth,
	selectedIds,
	onSelect,
	expanded,
	toggleExpand,
}: TreeItemProps) {
	const widgets = useWidgetStore((state) => state.widgets);
	const deleteWidget = useWidgetStore((state) => state.deleteWidget);
	const duplicateWidget = useWidgetStore((state) => state.duplicateWidget);
	const toggleVisibility = useWidgetStore((state) => state.toggleVisibility);

	const childWidgets = widgets.filter((w) => w.parentId === widget.id);
	const hasChildren = childWidgets.length > 0;
	const isExpanded = expanded.has(widget.id);
	const isSelected = selectedIds.has(widget.id);
	const isParent = isContainerType(widget.type);
	const undoable = (action: (id: string) => void) => () => {
		recordHistory();
		action(widget.id);
	};
	const isVisible = widget.props.visible !== false;

	// Draggable
	const {
		attributes,
		listeners,
		setNodeRef: setDraggableNodeRef,
		isDragging,
	} = useDraggable({
		id: widget.id,
		data: {
			type: "tree-item",
			widgetId: widget.id,
			widgetType: widget.type,
		},
	});

	// Droppable (to accept children)
	const {
		setNodeRef: setDroppableNodeRef,
		isOver,
		over,
	} = useDroppable({
		id: widget.id,
		data: {
			type: "tree-item",
			widgetId: widget.id,
			widgetType: widget.type,
		},
		disabled: !isParent, // Only containers can accept children
	});

	// Combine refs
	const setNodeRef = (node: HTMLElement | null) => {
		setDraggableNodeRef(node);
		setDroppableNodeRef(node);
	};

	// Get icon for widget
	const Icon = widgetIcons[widget.type] || MousePointer2;

	const isActiveDropTarget = isOver && isParent && over?.id !== widget.id;

	const handleExpandClick = (e: MouseEvent) => {
		e.stopPropagation();
		toggleExpand(widget.id);
	};

	return (
		<div className="flex flex-col select-none relative">
			<div
				ref={setNodeRef}
				{...listeners}
				{...attributes}
				className={cn(
					"flex items-center h-8 px-2 cursor-pointer transition-colors border-l-2 border-transparent relative group pr-2",
					isSelected
						? "bg-surface-active text-foreground border-l-primary hover:bg-surface-active"
						: "hover:bg-surface-hover/50",
					isActiveDropTarget &&
						"bg-python-blue/20 ring-1 ring-inset ring-python-blue/30",
					isDragging && "opacity-50",
					!isVisible && "opacity-60 grayscale",
				)}
				style={{ paddingLeft: `${depth * 16 + 8}px` }}
				onClick={(e) => {
					e.stopPropagation();
					onSelect(widget.id, e.shiftKey || e.ctrlKey || e.metaKey);
				}}>
				{/* Expand/Collapse Button */}
				<div
					className={cn(
						"w-4 h-4 mr-1 flex items-center justify-center rounded hover:bg-black/10 transition-colors text-muted-foreground",
						!hasChildren && "invisible pointer-events-none",
					)}
					role="button"
					tabIndex={0}
					onClick={handleExpandClick}>
					{isExpanded ? (
						<ChevronDown className="w-3 h-3" />
					) : (
						<ChevronRight className="w-3 h-3" />
					)}
				</div>

				<Icon
					className={cn(
						"w-3.5 h-3.5 mr-2 text-muted-foreground/80",
						isSelected && "text-foreground",
					)}
				/>

				<span
					className={cn(
						"text-sm truncate flex-1 min-w-0 mr-2",
						!isVisible &&
							"line-through decoration-muted-foreground/50 text-muted-foreground",
					)}>
					{widget.name || widget.type}
				</span>

				{/* Hover Actions */}
				<div
					className={cn(
						"flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity",
						isSelected && "opacity-100", // Always show if selected
					)}
					onClick={(e) => e.stopPropagation()}>
					<button
						onClick={undoable(toggleVisibility)}
						className="p-1 rounded hover:bg-black/10 text-muted-foreground hover:text-foreground"
						title={isVisible ? "Hide" : "Show"}>
						{isVisible ? (
							<Eye className="w-3.5 h-3.5" />
						) : (
							<EyeOff className="w-3.5 h-3.5" />
						)}
					</button>
					<button
						onClick={undoable(duplicateWidget)}
						className="p-1 rounded hover:bg-black/10 text-muted-foreground hover:text-foreground"
						title="Duplicate">
						<Copy className="w-3.5 h-3.5" />
					</button>
					<button
						onClick={undoable(deleteWidget)}
						className="p-1 rounded hover:bg-red-500/10 text-muted-foreground hover:text-red-500"
						title="Delete">
						<Trash2 className="w-3.5 h-3.5" />
					</button>
				</div>
			</div>

			{hasChildren && isExpanded && (
				<div>
					{childWidgets.map((child) => (
						<TreeItem
							key={child.id}
							widget={child}
							depth={depth + 1}
							selectedIds={selectedIds}
							onSelect={onSelect}
							expanded={expanded}
							toggleExpand={toggleExpand}
						/>
					))}
				</div>
			)}
		</div>
	);
}
