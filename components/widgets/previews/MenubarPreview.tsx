import React from "react";
import { Widget } from "@/lib/types/widget";

export function MenubarPreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const menuItems = ((props.menus as string) || "File,Edit,View,Help")
		.split(",")
		.map((s) => s.trim());

	return (
		<div
			style={{
				...commonStyle,
				width: "100%",
				height: "100%",
				backgroundColor: (props.bgColor as string) || "#ffffff",
				display: "flex",
				alignItems: "center",
				borderBottom: "1px solid #d0d0d0",
				boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
			}}>
			{menuItems.map((item, i) => (
				<div
					key={i}
					style={{
						display: "flex",
						alignItems: "center",
						gap: 3,
						padding: "3px 10px",
						color: (props.fgColor as string) || "#000000",
						fontSize: 11,
						borderRadius: 3,
					}}>
					<span>{item}</span>
					{/* Dropdown arrow */}
					<span style={{ fontSize: 7, opacity: 0.5, marginTop: 1 }}>▾</span>
				</div>
			))}
		</div>
	);
}
