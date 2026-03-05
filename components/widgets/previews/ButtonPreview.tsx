import React from "react";
import { Widget } from "@/lib/types/widget";

export function ButtonPreview({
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
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				backgroundColor: (props.bgColor as string) || "#3b82f6",
				color: (props.fgColor as string) || "#ffffff",
				borderRadius: 4,
				cursor: "default",
				userSelect: "none",
			}}>
			{(props.text as string) || "Button"}
		</div>
	);
}
