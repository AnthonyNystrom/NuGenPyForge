"use client";

import { useWidgetStore } from "@/lib/stores/widgetStore";
import { recordHistory } from "@/lib/widgetActions";
import { useState, useMemo } from "react";
import { TreeItem } from "./TreeItem";
import { FolderPlus } from "lucide-react";

export function WidgetTree() {
	const widgets = useWidgetStore((state) => state.widgets);
	const selectedIds = useWidgetStore((state) => state.selectedIds);
	const selectWidget = useWidgetStore((state) => state.selectWidget);
	const groupWidgets = useWidgetStore((state) => state.groupWidgets);

	const [expanded, setExpanded] = useState<Set<string>>(new Set<string>());

	// Filter for root widgets (those with no parent or invalid parent)
	const rootWidgets = useMemo(() => {
		const allIds = new Set(widgets.map((w) => w.id));
		return widgets.filter((w) => !w.parentId || !allIds.has(w.parentId));
	}, [widgets]);

	// Derived state for selection to pass down
	const selectedIdsSet = useMemo(() => new Set(selectedIds), [selectedIds]);

	const toggleExpand = (id: string) => {
		const newExpanded = new Set(expanded);
		if (newExpanded.has(id)) {
			newExpanded.delete(id);
		} else {
			newExpanded.add(id);
		}
		setExpanded(newExpanded);
	};

	const handleSelect = (id: string, multi: boolean) => {
		selectWidget(id, multi);
	};

	return (
		<div className="flex flex-col bg-surface w-full overflow-hidden h-full">
			{/* Action Buttons */}
			<div className="px-3 py-2 border-b border-border flex items-center justify-end">
				<button
					className="p-1 rounded hover:bg-surface-hover text-foreground-muted hover:text-foreground transition-colors disabled:opacity-50"
					title="Group selected into Frame (Ctrl/Cmd+G, ungroup with Shift)"
					disabled={selectedIds.length === 0}
					onClick={(e) => {
						e.stopPropagation();
						recordHistory();
						groupWidgets();
					}}>
					<FolderPlus className="w-4 h-4" />
				</button>
			</div>

			<div className="flex-1 overflow-y-auto py-2 custom-scrollbar">
				{rootWidgets.length === 0 ? (
					<div className="text-xs text-muted-foreground p-4 text-center">
						No widgets on canvas
					</div>
				) : (
					rootWidgets.map((widget) => (
						<TreeItem
							key={widget.id}
							widget={widget}
							depth={0}
							selectedIds={selectedIdsSet}
							expanded={expanded}
							toggleExpand={toggleExpand}
							onSelect={handleSelect}
						/>
					))
				)}
			</div>
		</div>
	);
}
