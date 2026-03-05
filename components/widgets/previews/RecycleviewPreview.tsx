import React from "react";
import { Widget } from "@/lib/types/widget";

export function RecycleviewPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const itemCount = Number(props.itemCount ?? 20);
	const visibleItems = Math.min(itemCount, 5);
	const items = Array.from({ length: visibleItems }, (_, i) => `Item ${i}`);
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
						padding: "6px 10px",
						borderBottom: "1px solid #f3f4f6",
						fontSize: 11,
						color: "#374151",
						backgroundColor: i % 2 === 0 ? "#ffffff" : "#f9fafb",
					}}>
					{item}
				</div>
			))}
			{itemCount > visibleItems && (
				<div style={{ padding: "4px 10px", fontSize: 10, color: "#6b7280", textAlign: "center", fontStyle: "italic" }}>
					+{itemCount - visibleItems} more (RecycleView)
				</div>
			)}
		</div>
	);
}
