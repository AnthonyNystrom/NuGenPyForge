import React from "react";
import { Widget } from "@/lib/types/widget";

export function ScrollframePreview({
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
				backgroundColor:
					(props.bgColor as string) || "#f3f4f6",
				border: `${props.borderWidth || 1}px solid ${(props.borderColor as string) || "#e5e7eb"}`,
				borderRadius: 4,
				position: "relative",
			}}>
			<div
				style={{
					position: "absolute",
					right: 2,
					top: 4,
					bottom: 4,
					width: 6,
					backgroundColor: "#e5e7eb",
					borderRadius: 3,
				}}>
				<div
					style={{
						width: "100%",
						height: "30%",
						backgroundColor: "#9ca3af",
						borderRadius: 3,
					}}
				/>
			</div>
		</div>
	);
}
