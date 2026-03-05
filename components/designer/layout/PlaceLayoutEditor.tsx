"use client";

import React from "react";
import { PlaceLayout } from "@/lib/types/widget";

interface PlaceLayoutEditorProps {
	layout: PlaceLayout;
	onChange: (layout: PlaceLayout) => void;
}

export function PlaceLayoutEditor({
	layout,
	onChange,
}: PlaceLayoutEditorProps) {
	return (
		<div className="space-y-3">
			<div className="grid grid-cols-2 gap-2">
				<div>
					<label className="text-xs text-foreground-muted">X</label>
					<input
						type="number"
						value={layout.x}
						onChange={(e) =>
							onChange({ ...layout, x: parseInt(e.target.value) || 0 })
						}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
					/>
				</div>
				<div>
					<label className="text-xs text-foreground-muted">Y</label>
					<input
						type="number"
						value={layout.y}
						onChange={(e) =>
							onChange({ ...layout, y: parseInt(e.target.value) || 0 })
						}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
					/>
				</div>
			</div>

			<div className="grid grid-cols-2 gap-2">
				<div>
					<label className="text-xs text-foreground-muted">Width</label>
					<input
						type="number"
						value={layout.width || ""}
						onChange={(e) =>
							onChange({
								...layout,
								width: parseInt(e.target.value) || undefined,
							})
						}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
						placeholder="Auto"
					/>
				</div>
				<div>
					<label className="text-xs text-foreground-muted">Height</label>
					<input
						type="number"
						value={layout.height || ""}
						onChange={(e) =>
							onChange({
								...layout,
								height: parseInt(e.target.value) || undefined,
							})
						}
						className="w-full px-2 py-1 bg-surface border border-border rounded text-xs"
						placeholder="Auto"
					/>
				</div>
			</div>
		</div>
	);
}
