import React from "react";
import { Widget } from "@/lib/types/widget";

export function StatusbarPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const sections = (
		(props.sections as string) || "Ready,|,Ln 1, Col 1"
	)
		.split(",")
		.map((s) => s.trim());
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				backgroundColor:
					(props.bgColor as string) || "#f3f4f6",
				display: "flex",
				alignItems: "center",
				padding: "0 8px",
				borderTop: "1px solid #d1d5db",
				fontSize: 11,
				color: (props.fgColor as string) || "#000000",
			}}>
			{sections.map((section, i) =>
				section === "|" ? (
					<div
						key={i}
						style={{
							width: 1,
							height: "60%",
							backgroundColor: "#d1d5db",
							margin: "0 8px",
						}}
					/>
				) : (
					<span key={i} style={{ marginRight: 8 }}>
						{section}
					</span>
				),
			)}
		</div>
	);
}
