import React from "react";
import { Widget } from "@/lib/types/widget";

export function ScrollbarPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const isHorizontal = props.orientation === "horizontal";
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				backgroundColor: "#f3f4f6",
				borderRadius: 4,
			}}>
			<div
				style={{
					backgroundColor: "#d1d5db",
					borderRadius: 3,
					width: isHorizontal ? "100%" : 12,
					height: isHorizontal ? 12 : "100%",
					position: "relative",
				}}>
				<div
					style={{
						backgroundColor: "#6b7280",
						borderRadius: 3,
						position: "absolute",
						...(isHorizontal
							? { left: "30%", width: "40%", top: 0, height: "100%" }
							: { top: "30%", height: "40%", left: 0, width: "100%" }),
					}}
				/>
			</div>
		</div>
	);
}
