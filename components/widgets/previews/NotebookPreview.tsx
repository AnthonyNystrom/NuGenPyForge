import React from "react";
import { Widget } from "@/lib/types/widget";
import { textOn } from "./state";

export function NotebookPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const tabs = ((props.tabs as string) || "Tab 1,Tab 2,Tab 3")
		.split(",")
		.map((s) => s.trim());
	return (
		<div
			style={{
				width: "100%",
				height: "100%",
				display: "flex",
				flexDirection: "column",
			}}>
			<div
				style={{
					display: "flex",
					borderBottom: "1px solid #d1d5db",
				}}>
				{tabs.map((tab, i) => (
					<span
						key={i}
						style={{
							...commonStyle,
							padding: "4px 12px",
							fontSize: 11,
							backgroundColor:
								i === 0 ? "#ffffff" : "#f3f4f6",
							color: textOn("#ffffff", props.fgColor),
							borderTop:
								i === 0
									? "2px solid #3b82f6"
									: "2px solid transparent",
							borderLeft: "1px solid #d1d5db",
							borderRight: "1px solid #d1d5db",
							marginBottom: i === 0 ? -1 : 0,
						}}>
						{tab}
					</span>
				))}
			</div>
			<div
				style={{
					flex: 1,
					backgroundColor:
						(props.bgColor as string) || "#ffffff",
					border: "1px solid #d1d5db",
					borderTop: "none",
					borderRadius: "0 0 4px 4px",
				}}
			/>
		</div>
	);
}
