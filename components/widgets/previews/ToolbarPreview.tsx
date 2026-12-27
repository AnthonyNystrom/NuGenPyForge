import React from "react";
import { Widget } from "@/lib/types/widget";
import { textOn } from "./state";

export function ToolbarPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const items = (
		(props.toolbarItems as string) ||
		"New,Open,Save,|,Cut,Copy,Paste"
	)
		.split(",")
		.map((s) => s.trim());

	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				display: "flex",
				alignItems: "center",
				padding: "2px 6px",
				gap: 2,
				background: "linear-gradient(to bottom, #f5f5f5, #e0e0e0)",
				borderBottom: "1px solid #b0b0b0",
			}}>
			{items.map((item, i) =>
				item === "|" ? (
					<div
						key={i}
						style={{
							width: 1,
							height: "65%",
							backgroundColor: "#b0b0b0",
							margin: "0 3px",
						}}
					/>
				) : (
					<div
						key={i}
						style={{
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							gap: 1,
							padding: "2px 5px",
							fontSize: 9,
							backgroundColor: "rgba(255,255,255,0.5)",
							border: "1px solid #c0c0c0",
							borderRadius: 3,
							color: textOn("#f5f5f5", props.fgColor),
							minWidth: 28,
						}}>
						{/* Icon placeholder */}
						<div
							style={{
								width: 12,
								height: 10,
								backgroundColor: "#888",
								borderRadius: 1,
								opacity: 0.4,
							}}
						/>
						{item}
					</div>
				),
			)}
		</div>
	);
}
