import React from "react";
import { Widget } from "@/lib/types/widget";

export function SystemtrayiconPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const tooltip = String(props.tooltip || "Application");
	const visible = props.visible !== false;
	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				backgroundColor: "#1f2937",
				borderRadius: 4,
				flexDirection: "column",
				gap: 4,
				opacity: visible ? 1 : 0.4,
			}}>
			<div style={{ display: "flex", alignItems: "center", gap: 6 }}>
				<div style={{ width: 24, height: 24, borderRadius: 4, backgroundColor: "#3b82f6", display: "flex", alignItems: "center", justifyContent: "center" }}>
					<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
						<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
						<path d="M13.73 21a2 2 0 0 1-3.46 0" />
					</svg>
				</div>
				<div style={{ display: "flex", gap: 4 }}>
					{["⬆", "📶", "🔊"].map((icon, i) => (
						<span key={i} style={{ fontSize: 14, opacity: 0.7 }}>{icon}</span>
					))}
				</div>
			</div>
			<span style={{ fontSize: 9, color: "#6b7280" }}>{tooltip}</span>
		</div>
	);
}
