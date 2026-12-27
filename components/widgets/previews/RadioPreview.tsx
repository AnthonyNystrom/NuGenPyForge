import React from "react";
import { Widget } from "@/lib/types/widget";
import { isOn } from "./state";

export function RadioPreview({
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
					borderRadius: "50%",
					border: "2px solid #3b82f6",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					flexShrink: 0,
				}}>
				<div
					style={{
						width: 8,
						height: 8,
						borderRadius: "50%",
						backgroundColor: isOn(widget) ? "#3b82f6" : "transparent",
					}}
				/>
			</div>
			{(props.text as string) || "Radio Option"}
		</div>
	);
}
