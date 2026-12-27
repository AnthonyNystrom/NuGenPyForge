import React from "react";
import { Globe } from "lucide-react";
import type { PreviewProps } from "./state";

/** The address only: the page itself would run inside the designer. */
export function WebviewPreview({ widget, commonStyle }: PreviewProps) {
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				gap: 8,
				border: "1px solid #d1d5db",
				backgroundColor: "#ffffff",
				color: "#6b7280",
			}}>
			<Globe size={28} />
			<span style={{ maxWidth: "100%", padding: "0 8px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
				{String(widget.props.url || "https://www.example.com")}
			</span>
		</div>
	);
}
