import React from "react";
import { Widget } from "@/lib/types/widget";

export function PasswordinputPreview({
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
				backgroundColor: (props.bgColor as string) || "#ffffff",
				color: "#9ca3af",
				border: `${props.borderWidth || 1}px solid ${(props.borderColor as string) || "#d1d5db"}`,
				borderRadius: 4,
				padding: "4px 8px",
				overflow: "hidden",
				letterSpacing: 4,
			}}>
			••••••••
		</div>
	);
}
