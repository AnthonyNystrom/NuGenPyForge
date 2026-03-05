import React from "react";
import { Widget } from "@/lib/types/widget";

export function LabelframePreview({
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
				width: "100%",
				height: "100%",
				position: "relative",
				paddingTop: 8,
			}}>
			<div
				style={{
					width: "100%",
					height: "100%",
					backgroundColor:
						(props.bgColor as string) || "#f3f4f6",
					border: `${props.borderWidth || 1}px solid ${(props.borderColor as string) || "#e5e7eb"}`,
					borderRadius: 4,
				}}
			/>
			<span
				style={{
					...commonStyle,
					position: "absolute",
					top: 0,
					left: 12,
					backgroundColor:
						(props.bgColor as string) || "#f3f4f6",
					padding: "0 6px",
					fontSize: 11,
					color: (props.fgColor as string) || "#000000",
				}}>
				{(props.labelText as string) || "Group"}
			</span>
		</div>
	);
}
