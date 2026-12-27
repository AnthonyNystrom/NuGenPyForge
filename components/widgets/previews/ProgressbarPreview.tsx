import React from "react";
import { Widget } from "@/lib/types/widget";
import { fractionOf } from "./state";

export function ProgressbarPreview({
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
				backgroundColor: (props.bgColor as string) || "#e5e7eb",
				borderRadius: 4,
				overflow: "hidden",
			}}>
			<div
				style={{
					// Without a value of its own: partly filled, so it can be told from a frame
					width: props.value === undefined ? "60%" : `${fractionOf(widget) * 100}%`,
					height: "100%",
					backgroundColor: (props.fgColor as string) || "#3b82f6",
					borderRadius: 4,
				}}
			/>
		</div>
	);
}
