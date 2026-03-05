import React from "react";
import { Widget } from "@/lib/types/widget";

export function SearchctrlPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const placeholder = String(props.text || "Search...");
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				display: "flex",
				alignItems: "center",
				backgroundColor: (props.bgColor as string) || "#ffffff",
				color: "#9ca3af",
				border: "1px solid #d1d5db",
				borderRadius: 20,
				padding: "4px 10px",
				gap: 6,
				overflow: "hidden",
			}}>
			<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5">
				<circle cx="11" cy="11" r="8" />
				<path d="m21 21-4.35-4.35" />
			</svg>
			<span style={{ fontSize: commonStyle.fontSize, flex: 1 }}>{placeholder}</span>
			<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5">
				<path d="M18 6 6 18M6 6l12 12" />
			</svg>
		</div>
	);
}
