import React from "react";
import { backgroundOf, foregroundOf } from "@/lib/generators/values";
import type { PreviewProps } from "./state";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export function CalendarPreview({ widget, commonStyle }: PreviewProps) {
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				display: "grid",
				gridTemplateColumns: "repeat(7, 1fr)",
				gridAutoRows: "1fr",
				textAlign: "center",
				alignItems: "center",
				border: "1px solid #d1d5db",
				backgroundColor: backgroundOf(widget) ?? "#ffffff",
				color: foregroundOf(widget) ?? "#000000",
			}}>
			<strong style={{ gridColumn: "1 / -1" }}>Calendar</strong>
			{WEEKDAYS.map((day) => (
				<span key={day} style={{ opacity: 0.6 }}>
					{day}
				</span>
			))}
			{Array.from({ length: 31 }, (_, i) => (
				<span key={i}>{i + 1}</span>
			))}
		</div>
	);
}
