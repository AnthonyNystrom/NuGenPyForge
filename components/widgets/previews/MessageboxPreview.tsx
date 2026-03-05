import React from "react";
import { Widget } from "@/lib/types/widget";

export function MessageboxPreview({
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
				backgroundColor: (props.bgColor as string) || "#3b82f6",
				color: (props.fgColor as string) || "#ffffff",
				borderRadius: 4,
				cursor: "default",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				gap: 6,
				userSelect: "none",
			}}>
			<svg
				width="14"
				height="14"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2">
				<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
			</svg>
			{(props.text as string) || "Show Message"}
		</div>
	);
}
