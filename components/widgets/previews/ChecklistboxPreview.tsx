import React from "react";
import { Widget } from "@/lib/types/widget";

export function ChecklistboxPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const items = String(props.items || "Item 1,Item 2,Item 3").split(",").map((s: string) => s.trim());
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				backgroundColor: (props.bgColor as string) || "#ffffff",
				color: (props.fgColor as string) || "#000000",
				border: "1px solid #d1d5db",
				borderRadius: 4,
				overflow: "hidden",
			}}>
			{items.map((item: string, i: number) => (
				<div
					key={i}
					style={{
						display: "flex",
						alignItems: "center",
						gap: 6,
						padding: "3px 6px",
						borderBottom: i < items.length - 1 ? "1px solid #f3f4f6" : "none",
					}}>
					<div style={{
						width: 12,
						height: 12,
						border: "1px solid #d1d5db",
						borderRadius: 2,
						backgroundColor: "#ffffff",
						flexShrink: 0,
					}} />
					<span style={{ fontSize: 11 }}>{item}</span>
				</div>
			))}
		</div>
	);
}
