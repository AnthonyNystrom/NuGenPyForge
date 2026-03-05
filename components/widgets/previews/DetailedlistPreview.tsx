import React from "react";
import { Widget } from "@/lib/types/widget";

export function DetailedlistPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const itemCount = Math.min(Number(props.itemCount ?? 3), 5);
	const items = Array.from({ length: itemCount }, (_, i) => ({
		title: `Item ${i + 1}`,
		subtitle: `Subtitle ${i + 1}`,
	}));
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				backgroundColor: "#ffffff",
				border: "1px solid #d1d5db",
				borderRadius: 4,
				overflow: "hidden",
			}}>
			{items.map((item, i) => (
				<div
					key={i}
					style={{
						display: "flex",
						alignItems: "center",
						gap: 8,
						padding: "6px 8px",
						borderBottom: i < items.length - 1 ? "1px solid #f3f4f6" : "none",
					}}>
					<div style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: "#e5e7eb", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#6b7280" }}>
						{i + 1}
					</div>
					<div>
						<div style={{ fontSize: 11, fontWeight: "bold", color: "#111827" }}>{item.title}</div>
						<div style={{ fontSize: 10, color: "#6b7280" }}>{item.subtitle}</div>
					</div>
				</div>
			))}
		</div>
	);
}
