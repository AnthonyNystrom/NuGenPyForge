import React from "react";
import { backgroundOf, foregroundOf, isTrue, list } from "@/lib/generators/values";
import type { PreviewProps } from "./state";

const ROW_HEIGHT = 24;

export function TablePreview({ widget, commonStyle }: PreviewProps) {
	const { props, size } = widget;
	const columns = list(props.headings ?? props.columns, "Column 1,Column 2,Column 3");
	const hasHeading = props.heading === undefined || isTrue(props.heading);
	const rows = Math.max(0, Math.floor(size.height / ROW_HEIGHT) - (hasHeading ? 1 : 0));
	const cell: React.CSSProperties = {
		height: ROW_HEIGHT,
		padding: "0 6px",
		lineHeight: `${ROW_HEIGHT}px`,
		overflow: "hidden",
		whiteSpace: "nowrap",
		borderRight: "1px solid rgba(128, 128, 128, 0.3)",
		borderBottom: "1px solid rgba(128, 128, 128, 0.3)",
	};
	return (
		<div
			style={{
				...commonStyle,
				height: "100%",
				display: "grid",
				gridTemplateColumns: `repeat(${columns.length}, 1fr)`,
				alignContent: "start",
				border: "1px solid #d1d5db",
				backgroundColor: backgroundOf(widget) ?? "#ffffff",
				color: foregroundOf(widget) ?? "#000000",
			}}>
			{hasHeading &&
				columns.map((column, i) => (
					<div key={i} style={{ ...cell, fontWeight: "bold", backgroundColor: "rgba(128, 128, 128, 0.2)" }}>
						{column}
					</div>
				))}
			{Array.from({ length: rows * columns.length }, (_, i) => (
				<div key={`cell-${i}`} style={cell} />
			))}
		</div>
	);
}
