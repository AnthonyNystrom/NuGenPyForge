import React from "react";
import { Widget } from "@/lib/types/widget";

export function RadioboxPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const label = String(props.text || "Options");
	const choices = String(props.choices || "Option 1,Option 2,Option 3").split(",").map((s: string) => s.trim());
	const selected = Number(props.selected ?? 0);
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				border: "1px solid #d1d5db",
				borderRadius: 4,
				padding: "6px 8px",
				overflow: "hidden",
			}}>
			<div style={{ fontSize: 10, fontWeight: "bold", marginBottom: 4, color: "#374151" }}>{label}</div>
			{choices.map((choice: string, i: number) => (
				<div key={i} style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 2 }}>
					<div style={{
						width: 12,
						height: 12,
						borderRadius: "50%",
						border: `2px solid ${i === selected ? "#3b82f6" : "#d1d5db"}`,
						backgroundColor: i === selected ? "#3b82f6" : "white",
						flexShrink: 0,
					}} />
					<span style={{ fontSize: 10, color: "#374151" }}>{choice}</span>
				</div>
			))}
		</div>
	);
}
