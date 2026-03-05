"use client";

import React from "react";
import { PackLayout } from "@/lib/types/widget";

interface PackLayoutEditorProps {
	layout: PackLayout;
	onChange: (layout: PackLayout) => void;
}

export function PackLayoutEditor({ layout, onChange }: PackLayoutEditorProps) {
	return (
		<div className="space-y-3">
			<div>
				<label className="text-xs text-foreground-muted">Side</label>
				<select
					value={layout.side || "top"}
					onChange={(e) =>
						onChange({ ...layout, side: e.target.value as any })
					}
					className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
				>
					<option value="top">Top</option>
					<option value="bottom">Bottom</option>
					<option value="left">Left</option>
					<option value="right">Right</option>
				</select>
			</div>

			<div>
				<label className="text-xs text-foreground-muted">Fill</label>
				<select
					value={layout.fill || "none"}
					onChange={(e) =>
						onChange({ ...layout, fill: e.target.value as any })
					}
					className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
				>
					<option value="none">None</option>
					<option value="x">X (Horizontal)</option>
					<option value="y">Y (Vertical)</option>
					<option value="both">Both</option>
				</select>
			</div>

			<div className="flex items-center gap-2">
				<input
					type="checkbox"
					id="pack-expand"
					checked={layout.expand || false}
					onChange={(e) => onChange({ ...layout, expand: e.target.checked })}
					className="w-4 h-4"
				/>
				<label htmlFor="pack-expand" className="text-xs text-foreground-muted">
					Expand
				</label>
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

			<div>
				<label className="text-xs text-foreground-muted">Anchor</label>
				<select
					value={layout.anchor || "center"}
					onChange={(e) =>
						onChange({ ...layout, anchor: e.target.value as any })
					}
					className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
				>
					<option value="center">Center</option>
					<option value="n">North</option>
					<option value="s">South</option>
					<option value="e">East</option>
					<option value="w">West</option>
					<option value="ne">North-East</option>
					<option value="nw">North-West</option>
					<option value="se">South-East</option>
					<option value="sw">South-West</option>
				</select>
			</div>
		</div>
	);
}
