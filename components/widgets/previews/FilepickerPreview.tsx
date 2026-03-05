import React from "react";
import { Widget } from "@/lib/types/widget";

export function FilepickerPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	return (
		<div
			style={{
				width: "100%",
				height: "100%",
				display: "flex",
				gap: 4,
			}}>
			<div
				style={{
					...commonStyle,
					flex: 1,
					padding: "4px 8px",
					display: "flex",
					alignItems: "center",
					backgroundColor:
						(props.bgColor as string) || "#ffffff",
					color: (props.fgColor as string) || "#9ca3af",
					border: `${props.borderWidth || 1}px solid ${(props.borderColor as string) || "#d1d5db"}`,
					borderRadius: 4,
					minWidth: 0,
					overflow: "hidden",
				}}>
				<span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
					{(props.placeholder as string) || "Select file..."}
				</span>
			</div>
			<div
				style={{
					...commonStyle,
					padding: "4px 10px",
					display: "flex",
					alignItems: "center",
					backgroundColor: "#f3f4f6",
					border: "1px solid #d1d5db",
					borderRadius: 4,
					cursor: "default",
					whiteSpace: "nowrap",
					fontSize: 11,
					color: "#374151",
					userSelect: "none",
				}}>
				Browse
			</div>
		</div>
	);
}
