import React from "react";
import { Widget } from "@/lib/types/widget";

export function ChartPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const chartType =
		(props.chartType as string) || "bar";
	return (
		<div
			style={{
				width: "100%",
				height: "100%",
				backgroundColor:
					(props.bgColor as string) || "#ffffff",
				border: `${props.borderWidth || 1}px solid ${(props.borderColor as string) || "#d1d5db"}`,
				borderRadius: 4,
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				gap: 8,
			}}>
			<span
				style={{
					...commonStyle,
					fontSize: 11,
					color: "#6b7280",
				}}>
				{(props.chartTitle as string) || "Chart"}
			</span>
			{chartType === "bar" && (
				<div
					style={{
						display: "flex",
						alignItems: "flex-end",
						gap: 4,
						height: "40%",
					}}>
					{[60, 80, 45, 90, 55].map(
						(h, i) => (
							<div
								key={i}
								style={{
									width: 12,
									height: `${h}%`,
									backgroundColor: [
										"#3b82f6",
										"#22c55e",
										"#eab308",
										"#ef4444",
										"#8b5cf6",
									][i],
									borderRadius: "2px 2px 0 0",
								}}
							/>
						),
					)}
				</div>
			)}
			{chartType === "line" && (
				<svg
					width="60%"
					height="40%"
					viewBox="0 0 100 50">
					<polyline
						points="0,40 25,20 50,35 75,10 100,25"
						fill="none"
						stroke="#3b82f6"
						strokeWidth="2"
					/>
				</svg>
			)}
			{chartType === "pie" && (
				<svg
					width="50"
					height="50"
					viewBox="0 0 32 32">
					<circle
						r="16"
						cx="16"
						cy="16"
						fill="#3b82f6"
					/>
					<circle
						r="8"
						cx="16"
						cy="16"
						fill="transparent"
						stroke="#22c55e"
						strokeWidth="16"
						strokeDasharray="18 50"
						transform="rotate(-90 16 16)"
					/>
					<circle
						r="8"
						cx="16"
						cy="16"
						fill="transparent"
						stroke="#eab308"
						strokeWidth="16"
						strokeDasharray="10 50"
						strokeDashoffset="-18"
						transform="rotate(-90 16 16)"
					/>
				</svg>
			)}
			<span
				style={{ fontSize: 9, color: "#9ca3af" }}>
				{chartType} chart (matplotlib)
			</span>
		</div>
	);
}
