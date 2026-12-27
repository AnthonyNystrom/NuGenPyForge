import React from "react";
import { list } from "@/lib/generators/values";
import { Widget } from "@/lib/types/widget";

export function ListboxPreview({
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
				backgroundColor: (props.bgColor as string) || "#ffffff",
				border: `${props.borderWidth || 1}px solid ${(props.borderColor as string) || "#d1d5db"}`,
				borderRadius: 4,
				overflow: "auto",
			}}>
			{list(props.items ?? props.headings, "Item 1,Item 2,Item 3").map((item, i) => (
				<div
					key={i}
					style={{
						...commonStyle,
						padding: "4px 8px",
						color: (props.fgColor as string) || "#000000",
					}}>
					{String(item)}
				</div>
			))}
		</div>
	);
}
