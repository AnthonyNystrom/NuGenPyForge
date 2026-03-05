import React from "react";
import { Widget } from "@/lib/types/widget";

export function SegmentedbuttonPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const segments = String(props.values || "Segment 1,Segment 2,Segment 3").split(",").map((s: string) => s.trim());
	const selected = String(props.selected || segments[0]);
	const bgColor = (props.bgColor as string) || "#3b3b3b";
	const selectedColor = (props.selectedColor as string) || "#1f538d";
	const fgColor = (props.fgColor as string) || "#ffffff";
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				display: "flex",
				borderRadius: 6,
				overflow: "hidden",
				border: "1px solid #565b5e",
			}}>
			{segments.map((seg: string, i: number) => (
				<div
					key={i}
					style={{
						flex: 1,
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						backgroundColor: seg === selected ? selectedColor : bgColor,
						color: fgColor,
						borderRight: i < segments.length - 1 ? "1px solid #565b5e" : "none",
						fontSize: Math.min(commonStyle.fontSize as number || 12, 11),
						padding: "0 4px",
						whiteSpace: "nowrap",
						overflow: "hidden",
					}}>
					{seg}
				</div>
			))}
		</div>
	);
}
