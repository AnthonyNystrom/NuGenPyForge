import React from "react";
import { Widget } from "@/lib/types/widget";

export function DatepickerPreview({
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
			}}>
			<div
				style={{
					...commonStyle,
					flex: 1,
					height: "100%",
					padding: "4px 8px",
					display: "flex",
					alignItems: "center",
					backgroundColor:
						(props.bgColor as string) || "#ffffff",
					color: (props.fgColor as string) || "#9ca3af",
					border: `${props.borderWidth || 1}px solid ${(props.borderColor as string) || "#d1d5db"}`,
					borderRadius: "4px 0 0 4px",
					minWidth: 0,
					overflow: "hidden",
				}}>
				<span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
					{(props.placeholder as string) || "Select date..."}
				</span>
			</div>
			<div
				style={{
					height: "100%",
					padding: "0 8px",
					backgroundColor: "#f3f4f6",
					border: "1px solid #d1d5db",
					borderLeft: "none",
					borderRadius: "0 4px 4px 0",
					display: "flex",
					alignItems: "center",
				}}>
				<svg
					width="14"
					height="14"
					viewBox="0 0 24 24"
					fill="none"
					stroke="#6b7280"
					strokeWidth="2">
					<rect
						x="3"
						y="4"
						width="18"
						height="18"
						rx="2"
					/>
					<line x1="16" y1="2" x2="16" y2="6" />
					<line x1="8" y1="2" x2="8" y2="6" />
					<line x1="3" y1="10" x2="21" y2="10" />
				</svg>
			</div>
		</div>
	);
}
