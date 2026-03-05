import React from "react";
import { Widget } from "@/lib/types/widget";

export function StackedwidgetPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const currentIndex = Number(props.currentIndex ?? 0);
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
				display: "flex",
				flexDirection: "column",
				overflow: "hidden",
			}}>
			<div style={{ backgroundColor: "#e5e7eb", padding: "4px 8px", display: "flex", justifyContent: "space-between", fontSize: 10, color: "#6b7280", borderBottom: "1px solid #d1d5db" }}>
				<span>Stacked Widget</span>
				<span>Page {currentIndex + 1}</span>
			</div>
			<div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#9ca3af", fontSize: 11 }}>
				Page {currentIndex + 1} content
			</div>
		</div>
	);
}
