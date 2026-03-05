import React from "react";
import { Widget } from "@/lib/types/widget";

export function LcdnumberPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const value = String(props.value ?? 0);
	const bgColor = (props.bgColor as string) || "#1a1a1a";
	const fgColor = (props.fgColor as string) || "#00ff00";
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				backgroundColor: bgColor,
				borderRadius: 4,
				border: "2px solid #333",
				padding: "4px 8px",
				overflow: "hidden",
			}}>
			<span
				style={{
					fontFamily: "'Courier New', monospace",
					fontSize: Math.min(widget.size.height * 0.5, 36),
					fontWeight: "bold",
					color: fgColor,
					textShadow: `0 0 8px ${fgColor}80`,
					letterSpacing: 4,
				}}>
				{value}
			</span>
		</div>
	);
}
