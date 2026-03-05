import React from "react";
import { Widget } from "@/lib/types/widget";

export function LabelPreview({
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
				justifyContent:
					(props.anchor as string) === "w"
						? "flex-start"
						: (props.anchor as string) === "e"
							? "flex-end"
							: "center",
				color: (props.fgColor as string) || "#000000",
				backgroundColor:
					(props.bgColor as string) === "transparent"
						? "transparent"
						: (props.bgColor as string),
			}}>
			{(props.text as string) || "Label"}
		</div>
	);
}
