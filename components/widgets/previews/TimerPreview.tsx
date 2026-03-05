import React from "react";
import { Widget } from "@/lib/types/widget";

export function TimerPreview({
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
				justifyContent: "center",
				backgroundColor:
					(props.bgColor as string) === "transparent"
						? "transparent"
						: (props.bgColor as string),
				color: (props.fgColor as string) || "#000000",
				fontFamily: "Courier New, monospace",
			}}>
			{(props.text as string) || "00:00:00"}
		</div>
	);
}
