import React from "react";
import { Widget } from "@/lib/types/widget";
import { fractionOf, isVertical as isVerticalWidget } from "./state";

export function SliderPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const isVertical = isVerticalWidget(widget);
	const at = `${fractionOf(widget) * 100}%`;

	return (
		<div
			style={{
				width: "100%",
				height: "100%",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				padding: isVertical ? "8px 0" : "0 8px",
				flexDirection: isVertical ? "column" : "row",
			}}>
			{/* Track */}
			<div
				style={{
					position: "relative",
					backgroundColor: "#e5e7eb",
					borderRadius: 4,
					...(isVertical
						? { width: 6, height: "100%" }
						: { width: "100%", height: 6 }),
				}}>
				{/* Fill */}
				<div
					style={{
						position: "absolute",
						backgroundColor: (props.troughColor as string) || "#3b82f6",
						borderRadius: 4,
						...(isVertical
							? { bottom: 0, left: 0, width: "100%", height: at }
							: { top: 0, left: 0, height: "100%", width: at }),
					}}
				/>
				{/* Thumb */}
				<div
					style={{
						position: "absolute",
						width: 16,
						height: 16,
						borderRadius: "50%",
						backgroundColor: "#ffffff",
						border: "2px solid #3b82f6",
						boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
						...(isVertical
							? { left: "50%", bottom: at, transform: "translate(-50%, 50%)" }
							: { top: "50%", left: at, transform: "translate(-50%, -50%)" }),
					}}
				/>
			</div>
		</div>
	);
}
