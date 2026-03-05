import React from "react";
import { Widget } from "@/lib/types/widget";

export function ColorpickerPreview({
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
				display: "flex",
				alignItems: "center",
				gap: 8,
				padding: "0 8px",
				backgroundColor:
					(props.bgColor as string) || "#ffffff",
				border: `${props.borderWidth || 1}px solid ${(props.borderColor as string) || "#d1d5db"}`,
				borderRadius: 4,
			}}>
			<div
				style={{
					width: 20,
					height: 20,
					borderRadius: 3,
					backgroundColor:
						(props.defaultColor as string) || "#3b82f6",
					border: "1px solid #d1d5db",
					flexShrink: 0,
				}}
			/>
			<span
				style={{
					...commonStyle,
					color: (props.fgColor as string) || "#000000",
					fontSize: 12,
				}}>
				{(props.text as string) || "Choose Color"}
			</span>
		</div>
	);
}
