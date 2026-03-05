import React from "react";
import { Widget } from "@/lib/types/widget";

export function TextareaPreview({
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
				padding: 8,
				backgroundColor: (props.bgColor as string) || "#ffffff",
				color: (props.fgColor as string) || "#9ca3af",
				border: `${props.borderWidth || 1}px solid ${(props.borderColor as string) || "#d1d5db"}`,
				borderRadius: 4,
				overflow: "hidden",
			}}>
			Text area...
		</div>
	);
}
