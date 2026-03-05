import React from "react";
import { Widget } from "@/lib/types/widget";

export function OptionmenuPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const selected = (props.selected as string) || "Option 1";
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				backgroundColor: (props.bgColor as string) || "#ffffff",
				color: (props.fgColor as string) || "#000000",
				border: "1px solid #d1d5db",
				borderRadius: 4,
				padding: "4px 8px",
				overflow: "hidden",
			}}>
			<span>{selected}</span>
			<span style={{ color: "#6b7280", fontSize: 10 }}>▼</span>
		</div>
	);
}
