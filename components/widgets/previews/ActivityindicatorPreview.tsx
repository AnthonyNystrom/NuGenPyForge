import React from "react";
import { LoaderCircle } from "lucide-react";
import type { PreviewProps } from "./state";

export function ActivityindicatorPreview({ widget }: PreviewProps) {
	const size = Math.max(12, Math.min(widget.size.width, widget.size.height) - 4);
	return (
		<div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
			<LoaderCircle size={size} color="#6b7280" />
		</div>
	);
}
