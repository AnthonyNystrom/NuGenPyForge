import React from "react";
import { Clock } from "lucide-react";
import { backgroundOf, foregroundOf } from "@/lib/generators/values";
import type { PreviewProps } from "./state";

export function TimepickerPreview({ widget, commonStyle }: PreviewProps) {
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				padding: "0 8px",
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				border: "1px solid #d1d5db",
				borderRadius: 4,
				backgroundColor: backgroundOf(widget) ?? "#ffffff",
				color: foregroundOf(widget) ?? "#000000",
			}}>
			<span>{widget.props.timeFormat === "12h" ? "09:30 AM" : "09:30"}</span>
			<Clock size={14} style={{ opacity: 0.6 }} />
		</div>
	);
}
