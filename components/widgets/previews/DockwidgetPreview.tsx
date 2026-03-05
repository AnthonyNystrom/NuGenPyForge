import React from "react";
import { Widget } from "@/lib/types/widget";

export function DockwidgetPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const title = String(props.text || "Dock");
	const area = String(props.area || "Left");
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				border: "1px solid #d1d5db",
				borderLeft: area === "Left" ? "3px solid #3b82f6" : "1px solid #d1d5db",
				borderRight: area === "Right" ? "3px solid #3b82f6" : "1px solid #d1d5db",
				borderTop: area === "Top" ? "3px solid #3b82f6" : "1px solid #d1d5db",
				borderBottom: area === "Bottom" ? "3px solid #3b82f6" : "1px solid #d1d5db",
				borderRadius: 4,
				backgroundColor: "#f9fafb",
				overflow: "hidden",
				display: "flex",
				flexDirection: "column",
			}}>
			<div style={{ backgroundColor: "#e5e7eb", padding: "3px 8px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #d1d5db" }}>
				<span style={{ fontSize: 11, fontWeight: "bold", color: "#374151" }}>{title}</span>
				<span style={{ fontSize: 9, color: "#6b7280" }}>⊞ {area}</span>
			</div>
			<div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#9ca3af", fontSize: 11 }}>
				Dock content
			</div>
		</div>
	);
}
