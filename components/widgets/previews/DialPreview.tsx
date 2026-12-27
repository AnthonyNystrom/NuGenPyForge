import React from "react";
import { Widget } from "@/lib/types/widget";

export function DialPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const min = Number(props.from ?? 0);
	const max = Number(props.to ?? 100);
	const value = Number(props.value ?? 0);
	const pct = Math.max(0, Math.min(1, (value - min) / (max - min || 1)));
	// Map 0–1 to angle range: -135deg to 135deg (270deg arc)
	const angle = -135 + pct * 270;
	const rad = (angle * Math.PI) / 180;
	const cx = 50;
	const cy = 50;
	const r = 32;
	const nx = cx + r * Math.cos(rad);
	const ny = cy + r * Math.sin(rad);
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
			}}>
			<svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
				<circle cx={cx} cy={cy} r={r} fill="#e5e7eb" stroke="#d1d5db" strokeWidth={2} />
				<circle cx={cx} cy={cy} r={10} fill="#6b7280" />
				<line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#3b82f6" strokeWidth={3} strokeLinecap="round" />
				<text x={cx} y={cy + 18} textAnchor="middle" fontSize={10} fill="#374151">{value}</text>
			</svg>
		</div>
	);
}
