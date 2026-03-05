import React from "react";
import { Widget } from "@/lib/types/widget";

export function TreeviewPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const cols = ((props.columns as string) || "Name,Value,Type")
		.split(",")
		.map((s) => s.trim());
	return (
		<div
			style={{
				width: "100%",
				height: "100%",
				backgroundColor: (props.bgColor as string) || "#ffffff",
				border: `${props.borderWidth || 1}px solid ${(props.borderColor as string) || "#d1d5db"}`,
				borderRadius: 4,
				overflow: "hidden",
				display: "flex",
				flexDirection: "column",
			}}>
			{props.heading !== false && (
				<div
					style={{
						display: "flex",
						borderBottom: "1px solid #d1d5db",
						backgroundColor: "#f9fafb",
					}}>
					{cols.map((col, i) => (
						<span
							key={i}
							style={{
								...commonStyle,
								flex: 1,
								padding: "3px 6px",
								fontSize: 11,
								fontWeight: "bold",
								borderRight:
									i < cols.length - 1
										? "1px solid #e5e7eb"
										: "none",
							}}>
							{col}
						</span>
					))}
				</div>
			)}
			<div style={{ padding: "2px 4px" }}>
				<div style={{ ...commonStyle, padding: "2px 4px", fontSize: 11 }}>
					▸ Item 1
				</div>
				<div
					style={{
						...commonStyle,
						padding: "2px 4px 2px 16px",
						fontSize: 11,
					}}>
					Child 1
				</div>
			</div>
		</div>
	);
}
