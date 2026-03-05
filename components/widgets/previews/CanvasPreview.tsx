import React from "react";
import { Widget } from "@/lib/types/widget";

export function CanvasPreview({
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
				backgroundColor: (props.canvasBgColor as string) || "#ffffff",
				border: `${props.borderWidth || 1}px solid ${(props.borderColor as string) || "#d1d5db"}`,
				borderRadius: 4,
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
			}}>
			<span style={{ color: "#9ca3af", fontSize: 12 }}>Canvas</span>
		</div>
	);
}
