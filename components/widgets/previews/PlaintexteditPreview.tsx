import React from "react";
import { Widget } from "@/lib/types/widget";

export function PlaintexteditPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const text = String(props.text || "");
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				backgroundColor: (props.bgColor as string) || "#ffffff",
				color: (props.fgColor as string) || "#000000",
				border: `1px solid ${(props.borderColor as string) || "#d1d5db"}`,
				borderRadius: 4,
				padding: "6px 8px",
				overflow: "hidden",
				fontSize: 11,
				whiteSpace: "pre-wrap",
				wordBreak: "break-word",
			}}>
			{text || <span style={{ color: "#9ca3af" }}>Plain text editor...</span>}
		</div>
	);
}
