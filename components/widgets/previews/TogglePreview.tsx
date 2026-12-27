import React from "react";
import { backgroundOf, foregroundOf } from "@/lib/generators/values";
import { isOn, type PreviewProps } from "./state";

/** A button that stays pressed. */
export function TogglePreview({ widget, commonStyle }: PreviewProps) {
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				borderRadius: 4,
				border: "1px solid rgba(0, 0, 0, 0.2)",
				boxShadow: isOn(widget) ? "inset 0 2px 5px rgba(0, 0, 0, 0.5)" : undefined,
				backgroundColor: backgroundOf(widget) ?? "#e5e7eb",
				color: foregroundOf(widget) ?? "#000000",
			}}>
			{String(widget.props.text ?? "Toggle")}
		</div>
	);
}
