import React from "react";
import { Widget } from "@/lib/types/widget";

export function PanedwindowPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const isVert =
		(props.orientation as string) === "vertical";
	return (
		<div
			style={{
				width: "100%",
				height: "100%",
				display: "flex",
				flexDirection: isVert ? "column" : "row",
				backgroundColor:
					(props.bgColor as string) || "#f3f4f6",
				borderRadius: 4,
				overflow: "hidden",
				border: "1px solid #d1d5db",
			}}>
			<div
				style={{
					flex: 1,
					backgroundColor: "#ffffff",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
				}}>
				<span style={{ color: "#9ca3af", fontSize: 10 }}>
					Pane 1
				</span>
			</div>
			<div
				style={{
					[isVert ? "height" : "width"]:
						(props.sashWidth as number) || 4,
					backgroundColor: "#d1d5db",
					cursor: isVert
						? "row-resize"
						: "col-resize",
				}}
			/>
			<div
				style={{
					flex: 1,
					backgroundColor: "#ffffff",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
				}}>
				<span style={{ color: "#9ca3af", fontSize: 10 }}>
					Pane 2
				</span>
			</div>
		</div>
	);
}
