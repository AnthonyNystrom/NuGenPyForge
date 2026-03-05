"use client";

import React from "react";
import { GridLayout } from "@/lib/types/widget";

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
					<input
						type="number"
						value={layout.row}
						onChange={(e) =>
							onChange({ ...layout, row: parseInt(e.target.value) || 0 })
						}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
						min="0"
					/>
				</div>
				<div>
					<label className="text-xs text-foreground-muted">Column</label>
					<input
						type="number"
						value={layout.column}
						onChange={(e) =>
							onChange({ ...layout, column: parseInt(e.target.value) || 0 })
						}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
						min="0"
					/>
				</div>
			</div>

			<div className="grid grid-cols-2 gap-2">
				<div>
					<label className="text-xs text-foreground-muted">Row Span</label>
					<input
						type="number"
						value={layout.rowspan || 1}
						onChange={(e) =>
							onChange({
								...layout,
								rowspan: parseInt(e.target.value) || 1,
							})
						}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
						min="1"
					/>
				</div>
				<div>
					<label className="text-xs text-foreground-muted">Column Span</label>
					<input
						type="number"
						value={layout.columnspan || 1}
						onChange={(e) =>
							onChange({
								...layout,
								columnspan: parseInt(e.target.value) || 1,
							})
						}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
						min="1"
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
					<input
						type="number"
						value={layout.padx || 0}
						onChange={(e) =>
							onChange({
								...layout,
								padx: parseInt(e.target.value) || 0,
							})
						}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
					/>
				</div>
				<div>
					<label className="text-xs text-foreground-muted">Pad Y</label>
					<input
						type="number"
						value={layout.pady || 0}
						onChange={(e) =>
							onChange({
								...layout,
								pady: parseInt(e.target.value) || 0,
							})
						}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
					/>
				</div>
			</div>

			<div className="grid grid-cols-2 gap-2">
				<div>
					<label className="text-xs text-foreground-muted">IPad X</label>
					<input
						type="number"
						value={layout.ipadx || 0}
						onChange={(e) =>
							onChange({
								...layout,
								ipadx: parseInt(e.target.value) || 0,
							})
						}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
					/>
				</div>
				<div>
					<label className="text-xs text-foreground-muted">IPad Y</label>
					<input
						type="number"
						value={layout.ipady || 0}
						onChange={(e) =>
							onChange({
								...layout,
								ipady: parseInt(e.target.value) || 0,
							})
						}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
					/>
				</div>
			</div>
		</div>
	);
}
