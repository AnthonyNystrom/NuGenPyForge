import React from "react";
import { list } from "@/lib/generators/values";
import { Widget } from "@/lib/types/widget";

export function TreeviewPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const cols = list(props.headings ?? props.columns, "Name,Value,Type");
	return (
		<div
			style={{
				width: "100%",
				height: "100%",
				backgroundColor: (props.bgColor as string) || "#ffffff",
				color: (props.fgColor as string) || "#000000",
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
						backgroundColor: "rgba(128, 128, 128, 0.15)",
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
