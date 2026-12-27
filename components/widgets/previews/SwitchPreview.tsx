import React from "react";
import { foregroundOf } from "@/lib/generators/values";
import { isOn, type PreviewProps } from "./state";

export function SwitchPreview({ widget, commonStyle }: PreviewProps) {
	const on = isOn(widget);
	return (
		<div style={{ ...commonStyle, display: "flex", alignItems: "center", gap: 8, height: "100%", color: foregroundOf(widget) ?? "inherit" }}>
			<div
				style={{
					width: 36,
					height: 18,
					padding: 2,
					flexShrink: 0,
					borderRadius: 9,
					display: "flex",
					justifyContent: on ? "flex-end" : "flex-start",
					backgroundColor: on ? String(widget.props.progress_color ?? "#3b82f6") : "#9ca3af",
				}}>
				<div style={{ width: 14, height: 14, borderRadius: "50%", backgroundColor: "#ffffff" }} />
			</div>
			<span style={{ whiteSpace: "nowrap" }}>{String(widget.props.text ?? "")}</span>
		</div>
	);
}
