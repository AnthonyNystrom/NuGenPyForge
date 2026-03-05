import React from "react";
import { Widget } from "@/lib/types/widget";

export function LedPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const ledOn = props.on !== false;
	const color =
		(props.ledColor as string) || "#22c55e";
	return (
		<div
			style={{
				width: "100%",
				height: "100%",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
			}}>
			<div
				style={{
					width: Math.min(
						widget.size.width,
						widget.size.height,
					),
					height: Math.min(
						widget.size.width,
						widget.size.height,
					),
					borderRadius: "50%",
					backgroundColor: ledOn
						? color
						: "#6b7280",
					boxShadow: ledOn
						? `0 0 8px ${color}80`
						: "none",
					border: "1px solid #d1d5db",
				}}
			/>
		</div>
	);
}
