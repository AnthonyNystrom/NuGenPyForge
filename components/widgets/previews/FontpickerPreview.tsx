import React from "react";
import { Widget } from "@/lib/types/widget";

export function FontpickerPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const label = String(props.text || "Select Font...");
	const bgColor = (props.bgColor as string) || "#3b82f6";
	const fgColor = (props.fgColor as string) || "#ffffff";
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				gap: 6,
				backgroundColor: bgColor,
				color: fgColor,
				borderRadius: 4,
				cursor: "default",
				fontSize: commonStyle.fontSize,
			}}>
			<span style={{ fontSize: 14 }}>A</span>
			<span>{label}</span>
		</div>
	);
}
