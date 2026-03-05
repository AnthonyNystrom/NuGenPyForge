import React from "react";
import { Widget } from "@/lib/types/widget";
import { useResourceStore } from "@/lib/stores/resourceStore";

export function ImagePreview({
	widget,
	commonStyle,
}: {
	widget: Widget;
	commonStyle: React.CSSProperties;
}) {
	const props = widget.props;
	const imageSrc = props.imageSrc as string;

	// Resolve resource path to data URL for browser preview
	const previewSrc = React.useMemo(() => {
		if (!imageSrc) return "";
		if (imageSrc.startsWith("data:")) return imageSrc;
		// Look up resource by path to get its data URL
		const resource = useResourceStore.getState().getResourceByPath(imageSrc);
		return resource?.dataUrl || "";
	}, [imageSrc]);

	return (
		<div
			style={{
				width: "100%",
				height: "100%",
				backgroundColor:
					(props.bgColor as string) === "transparent"
						? "transparent"
						: (props.bgColor as string) || "#f3f4f6",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				borderRadius: 4,
				overflow: "hidden",
			}}>
			{previewSrc ? (
				<img
					src={previewSrc}
					alt="Preview"
					style={{
						maxWidth: "100%",
						maxHeight: "100%",
						objectFit: "contain",
					}}
				/>
			) : (
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: 4,
						color: "#9ca3af",
					}}>
					<svg
						width="32"
						height="32"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.5">
						<rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
						<circle cx="8.5" cy="8.5" r="1.5" />
						<path d="M21 15l-5-5L5 21" />
					</svg>
					<span style={{ fontSize: 10 }}>Image</span>
				</div>
			)}
		</div>
	);
}
