import React from "react";
import { list } from "@/lib/generators/values";
import { Widget } from "@/lib/types/widget";

export function ComboboxPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const displayValue = props.text || list(props.values, "Option 1")[0];
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				padding: "4px 8px",
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				backgroundColor: (props.bgColor as string) || "#ffffff",
				color: (props.fgColor as string) || "#000000",
				border: "1px solid #d1d5db",
				borderRadius: 4,
				userSelect: "none",
			}}>
			<span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>
				{displayValue as string}
			</span>
			<svg
				width="12"
				height="12"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				style={{ flexShrink: 0, marginLeft: 4, opacity: 0.5 }}>
				<polyline points="6 9 12 15 18 9" />
			</svg>
		</div>
	);
}
