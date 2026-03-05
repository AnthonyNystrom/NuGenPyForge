import React from "react";
import { Widget } from "@/lib/types/widget";

export function EntryPreview({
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
				...commonStyle,
				width: "100%",
				height: "100%",
				padding: "4px 8px",
				display: "flex",
				alignItems: "center",
				backgroundColor: (props.bgColor as string) || "#ffffff",
				color: (props.fgColor as string) || "#9ca3af",
				border: `${props.borderWidth || 1}px solid ${(props.borderColor as string) || "#d1d5db"}`,
				borderRadius: 4,
				overflow: "hidden",
			}}>
			<span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
				{(props.placeholder as string) || "Enter text..."}
			</span>
		</div>
	);
}
