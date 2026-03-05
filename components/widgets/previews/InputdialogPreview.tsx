import React from "react";
import { Widget } from "@/lib/types/widget";

export function InputdialogPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const label = String(props.text || "Ask Input...");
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
			}}>
			<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={fgColor} strokeWidth="2">
				<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
			</svg>
			<span>{label}</span>
		</div>
	);
}
