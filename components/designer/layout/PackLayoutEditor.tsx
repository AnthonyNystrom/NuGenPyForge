"use client";

import React from "react";
import { PackLayout } from "@/lib/types/widget";
import { NumberField } from "@/components/ui/NumberField";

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
