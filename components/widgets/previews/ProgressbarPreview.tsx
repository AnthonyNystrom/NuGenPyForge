import React from "react";
import { Widget } from "@/lib/types/widget";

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
					width: "60%",
					height: "100%",
					backgroundColor: (props.fgColor as string) || "#3b82f6",
					borderRadius: 4,
				}}
			/>
		</div>
	);
}
