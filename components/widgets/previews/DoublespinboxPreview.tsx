import React from "react";
import { Widget } from "@/lib/types/widget";

export function DoublespinboxPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const value = (props.value as unknown as number) ?? (props.from as unknown as number) ?? 0;
	const dec = (props.decimals as number) ?? 2;
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				display: "flex",
				alignItems: "center",
				backgroundColor: (props.bgColor as string) || "#ffffff",
				color: (props.fgColor as string) || "#000000",
				border: `1px solid #d1d5db`,
				borderRadius: 4,
				overflow: "hidden",
			}}>
			<span style={{ flex: 1, padding: "4px 8px" }}>{Number(value).toFixed(dec)}</span>
			<div style={{ display: "flex", flexDirection: "column", borderLeft: "1px solid #d1d5db", height: "100%" }}>
				<div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 6px", borderBottom: "1px solid #d1d5db", fontSize: 8, color: "#6b7280" }}>▲</div>
				<div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 6px", fontSize: 8, color: "#6b7280" }}>▼</div>
			</div>
		</div>
	);
}
