import React from "react";
import { Widget } from "@/lib/types/widget";

export function CollapsiblepanePreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const label = String(props.text || "Collapsible Group");
	const collapsed = props.collapsed === true;
	const bgColor = (props.bgColor as string) || "#f3f4f6";
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				backgroundColor: bgColor,
				border: "1px solid #d1d5db",
				borderRadius: 4,
				overflow: "hidden",
			}}>
			<div style={{ display: "flex", alignItems: "center", gap: 4, padding: "6px 8px", borderBottom: collapsed ? "none" : "1px solid #d1d5db" }}>
				<span style={{ fontSize: 10, color: "#6b7280" }}>{collapsed ? "▶" : "▼"}</span>
				<span style={{ fontSize: 12, fontWeight: "bold", color: "#374151" }}>{label}</span>
			</div>
			{!collapsed && (
				<div style={{ padding: "8px", color: "#9ca3af", fontSize: 11 }}>
					Pane content
				</div>
			)}
		</div>
	);
}
