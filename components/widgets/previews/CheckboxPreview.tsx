import React from "react";
import { Widget } from "@/lib/types/widget";
import { isOn } from "./state";

export function CheckboxPreview({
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
				display: "flex",
				alignItems: "center",
				gap: 8,
				color: (props.fgColor as string) || "#000000",
				userSelect: "none",
			}}>
			<div
				style={{
					width: 16,
					height: 16,
					borderRadius: 3,
					border: "2px solid #3b82f6",
					backgroundColor: isOn(widget) ? "#3b82f6" : "#ffffff",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					flexShrink: 0,
				}}>
				{isOn(widget) && (
					<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="3">
						<polyline points="20 6 9 17 4 12" />
					</svg>
				)}
			</div>
			{(props.text as string) || "Checkbox"}
		</div>
	);
}
