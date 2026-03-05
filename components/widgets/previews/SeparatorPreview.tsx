import React from "react";
import { Widget } from "@/lib/types/widget";

export function SeparatorPreview({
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
				width: (props.orientation as string) === "vertical" ? 2 : "100%",
				height: (props.orientation as string) === "vertical" ? "100%" : 2,
				backgroundColor: (props.bgColor as string) || "#e5e7eb",
			}}
		/>
	);
}
