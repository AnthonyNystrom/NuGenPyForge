"use client";

import React from "react";
import { useWidgetStore } from "@/lib/stores/widgetStore";
import { recordHistory } from "@/lib/widgetActions";
import {
	AlignHorizontalJustifyStart,
	AlignHorizontalJustifyEnd,
	AlignVerticalJustifyStart,
	AlignVerticalJustifyEnd,
	AlignCenterHorizontal,
	AlignCenterVertical,
	AlignHorizontalDistributeCenter,
	AlignVerticalDistributeCenter,
	ArrowLeftRight,
	ArrowUpDown,
	Maximize,
} from "lucide-react";

export function AlignmentTools() {
	const { selectedIds } = useWidgetStore();
	const {
		alignLeft,
		alignRight,
		alignTop,
		alignBottom,
		alignCenterHorizontal,
		alignCenterVertical,
		distributeHorizontal,
		distributeVertical,
		matchWidth,
		matchHeight,
		matchSize,
	} = useWidgetStore();

	// Only show when 2+ widgets selected
	if (selectedIds.length < 2) return null;

	const undoable = (action: () => void) => () => {
		recordHistory();
		action();
	};
	const canDistribute = selectedIds.length >= 3;

	return (
		<div className="absolute top-16 left-1/2 transform -translate-x-1/2 z-50">
			<div className="bg-surface border border-border rounded-lg shadow-lg p-2 flex items-center gap-1">
				{/* Alignment section */}
				<div className="flex items-center gap-1 pr-2 border-r border-border">
					<button
						onClick={undoable(alignLeft)}
						className="p-2 hover:bg-surface-hover rounded transition-colors"
						title="Align Left"
					>
						<AlignHorizontalJustifyStart className="w-4 h-4 text-foreground" />
					</button>
					<button
						onClick={undoable(alignCenterHorizontal)}
						className="p-2 hover:bg-surface-hover rounded transition-colors"
						title="Align Center Horizontal"
					>
						<AlignCenterHorizontal className="w-4 h-4 text-foreground" />
					</button>
					<button
						onClick={undoable(alignRight)}
						className="p-2 hover:bg-surface-hover rounded transition-colors"
						title="Align Right"
					>
						<AlignHorizontalJustifyEnd className="w-4 h-4 text-foreground" />
					</button>
				</div>

				<div className="flex items-center gap-1 pr-2 border-r border-border">
					<button
						onClick={undoable(alignTop)}
						className="p-2 hover:bg-surface-hover rounded transition-colors"
						title="Align Top"
					>
						<AlignVerticalJustifyStart className="w-4 h-4 text-foreground" />
					</button>
					<button
						onClick={undoable(alignCenterVertical)}
						className="p-2 hover:bg-surface-hover rounded transition-colors"
						title="Align Center Vertical"
					>
						<AlignCenterVertical className="w-4 h-4 text-foreground" />
					</button>
					<button
						onClick={undoable(alignBottom)}
						className="p-2 hover:bg-surface-hover rounded transition-colors"
						title="Align Bottom"
					>
						<AlignVerticalJustifyEnd className="w-4 h-4 text-foreground" />
					</button>
				</div>

				{/* Distribution section - only enabled with 3+ widgets */}
				<div className="flex items-center gap-1 pr-2 border-r border-border">
					<button
						onClick={undoable(distributeHorizontal)}
						disabled={!canDistribute}
						className="p-2 hover:bg-surface-hover rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
						title="Distribute Horizontal"
					>
						<AlignHorizontalDistributeCenter className="w-4 h-4 text-foreground" />
					</button>
					<button
						onClick={undoable(distributeVertical)}
						disabled={!canDistribute}
						className="p-2 hover:bg-surface-hover rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
						title="Distribute Vertical"
					>
						<AlignVerticalDistributeCenter className="w-4 h-4 text-foreground" />
					</button>
				</div>

				{/* Size matching section */}
				<div className="flex items-center gap-1">
					<button
						onClick={undoable(matchWidth)}
						className="p-2 hover:bg-surface-hover rounded transition-colors"
						title="Match Width"
					>
						<ArrowLeftRight className="w-4 h-4 text-foreground" />
					</button>
					<button
						onClick={undoable(matchHeight)}
						className="p-2 hover:bg-surface-hover rounded transition-colors"
						title="Match Height"
					>
						<ArrowUpDown className="w-4 h-4 text-foreground" />
					</button>
					<button
						onClick={undoable(matchSize)}
						className="p-2 hover:bg-surface-hover rounded transition-colors"
						title="Match Size"
					>
						<Maximize className="w-4 h-4 text-foreground" />
					</button>
				</div>

				{/* Selected count */}
				<div className="pl-2 border-l border-border">
					<span className="text-xs text-foreground-muted whitespace-nowrap">
						{selectedIds.length} selected
					</span>
				</div>
			</div>
		</div>
	);
}
