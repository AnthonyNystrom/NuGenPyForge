import React from "react";
import { Widget } from "@/lib/types/widget";

export function VideoPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const source = String(props.source || "");
	const state = String(props.state || "stop");
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				backgroundColor: "#111827",
				borderRadius: 4,
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				gap: 8,
				overflow: "hidden",
			}}>
			<div style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "#374151", display: "flex", alignItems: "center", justifyContent: "center" }}>
				{state === "play" ? (
					<svg width="20" height="20" viewBox="0 0 24 24" fill="white"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
				) : (
					<svg width="20" height="20" viewBox="0 0 24 24" fill="white"><polygon points="5,3 19,12 5,21" /></svg>
				)}
			</div>
			<div style={{ fontSize: 10, color: "#6b7280", textAlign: "center", padding: "0 8px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "90%" }}>
				{source ? source.split("/").pop() : "No source set"}
			</div>
		</div>
	);
}
