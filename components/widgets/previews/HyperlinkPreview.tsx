import React from "react";
import { Widget } from "@/lib/types/widget";

export function HyperlinkPreview({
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
				color: (props.fgColor as string) || "#3b82f6",
				textDecoration: "underline",
				cursor: "default",
			}}>
			{(props.text as string) || "Click here"}
		</div>
	);
}
