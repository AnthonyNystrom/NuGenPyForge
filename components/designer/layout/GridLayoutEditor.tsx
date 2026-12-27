"use client";

import React from "react";
import { GridLayout } from "@/lib/types/widget";
import { NumberField } from "@/components/ui/NumberField";

interface GridLayoutEditorProps {
	layout: GridLayout;
	onChange: (layout: GridLayout) => void;
}

export function GridLayoutEditor({ layout, onChange }: GridLayoutEditorProps) {
	return (
		<div className="space-y-3">
			<div className="grid grid-cols-2 gap-2">
				<div>
					<label className="text-xs text-foreground-muted">Row</label>
					<NumberField
						value={layout.row}
						onCommit={(row) => onChange({ ...layout, row: Math.round(row) })}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
						min={0}
					/>
				</div>
				<div>
					<label className="text-xs text-foreground-muted">Column</label>
					<NumberField
						value={layout.column}
						onCommit={(column) => onChange({ ...layout, column: Math.round(column) })}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
						min={0}
					/>
				</div>
			</div>

			<div className="grid grid-cols-2 gap-2">
				<div>
					<label className="text-xs text-foreground-muted">Row Span</label>
					<NumberField
						value={layout.rowspan || 1}
						onCommit={(rowspan) => onChange({ ...layout, rowspan: Math.round(rowspan) })}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
						min={1}
					/>
				</div>
				<div>
					<label className="text-xs text-foreground-muted">Column Span</label>
					<NumberField
						value={layout.columnspan || 1}
						onCommit={(columnspan) => onChange({ ...layout, columnspan: Math.round(columnspan) })}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
						min={1}
					/>
				</div>
			</div>

			<div>
				<label className="text-xs text-foreground-muted">Sticky</label>
				<select
					value={layout.sticky || ""}
					onChange={(e) =>
						onChange({
							...layout,
							sticky: (e.target.value as any) || undefined,
						})
					}
					className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
				>
					<option value="">None</option>
					<option value="n">North</option>
					<option value="s">South</option>
					<option value="e">East</option>
					<option value="w">West</option>
					<option value="ne">North-East</option>
					<option value="nw">North-West</option>
					<option value="se">South-East</option>
					<option value="sw">South-West</option>
					<option value="nsew">Fill (NSEW)</option>
				</select>
			</div>

			<div className="grid grid-cols-2 gap-2">
				<div>
					<label className="text-xs text-foreground-muted">Pad X</label>
					<NumberField
						value={layout.padx || 0}
						onCommit={(padx) => onChange({ ...layout, padx: Math.round(padx) })}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
						min={0}
					/>
				</div>
				<div>
					<label className="text-xs text-foreground-muted">Pad Y</label>
					<NumberField
						value={layout.pady || 0}
						onCommit={(pady) => onChange({ ...layout, pady: Math.round(pady) })}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
						min={0}
					/>
				</div>
			</div>

			<div className="grid grid-cols-2 gap-2">
				<div>
					<label className="text-xs text-foreground-muted">IPad X</label>
					<NumberField
						value={layout.ipadx || 0}
						onCommit={(ipadx) => onChange({ ...layout, ipadx: Math.round(ipadx) })}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
						min={0}
					/>
				</div>
				<div>
					<label className="text-xs text-foreground-muted">IPad Y</label>
					<NumberField
						value={layout.ipady || 0}
						onCommit={(ipady) => onChange({ ...layout, ipady: Math.round(ipady) })}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
						min={0}
					/>
				</div>
			</div>
		</div>
	);
}
