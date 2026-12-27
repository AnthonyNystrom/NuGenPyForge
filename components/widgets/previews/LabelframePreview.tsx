import React from "react";
import { Widget } from "@/lib/types/widget";
import { textOn } from "./state";

export function LabelframePreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const background = String(props.bgColor || "#f3f4f6");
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
					backgroundColor: background,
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
					backgroundColor: background,
					padding: "0 6px",
					fontSize: 11,
					color: background === "transparent" ? (props.fgColor as string) : textOn(background, props.fgColor),
				}}>
				{(props.labelText as string) || "Group"}
			</span>
		</div>
	);
}
