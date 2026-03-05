"use client";

import React from "react";
import { useWidgetStore } from "@/lib/stores/widgetStore";
import { useProjectStore } from "@/lib/stores/projectStore";
import { Widget } from "@/lib/types/widget";
import { Monitor } from "lucide-react";

export function BrowserPreview() {
	const { widgets } = useWidgetStore();
	const { currentProject } = useProjectStore();

	if (widgets.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center h-full text-center p-4">
				<Monitor className="w-12 h-12 mb-3 text-foreground-muted opacity-50" />
				<p className="text-xs font-semibold text-foreground mb-1">
					No widgets to preview
				</p>
				<p className="text-xs text-foreground-muted">
					Add widgets to see live preview
				</p>
			</div>
		);
	}

	return (
		<div className="flex items-start justify-center p-4 overflow-auto">
			<div
				className="relative bg-white border border-gray-300 rounded shadow-lg"
				style={{
					width: currentProject.canvasSize.width,
					height: currentProject.canvasSize.height,
				}}
			>
				{/* Render all widgets */}
				{widgets.map((widget) => (
					<RenderedWidget key={widget.id} widget={widget} />
				))}
			</div>
		</div>
	);
}

interface RenderedWidgetProps {
	widget: Widget;
}

function RenderedWidget({ widget }: RenderedWidgetProps) {
	const baseStyle: React.CSSProperties = {
		position: "absolute",
		left: widget.position.x,
		top: widget.position.y,
		width: widget.size.width,
		height: widget.size.height,
		fontSize: widget.props.fontSize || 12,
		fontWeight: widget.props.fontWeight || "normal",
		color: widget.props.fgColor || "#000000",
		backgroundColor: widget.props.bgColor || "transparent",
		borderWidth: widget.props.borderWidth || 0,
		borderColor: widget.props.borderColor || "#000000",
		borderStyle: "solid",
		padding: widget.props.padding || 0,
		opacity: widget.props.visible === false ? 0.3 : 1,
		pointerEvents: "none",
		userSelect: "none",
	};

	// Render different widget types
	switch (widget.type) {
		case "button":
			return (
				<button
					style={{
						...baseStyle,
						backgroundColor: widget.props.bgColor || "#e0e0e0",
						border: "1px solid #999",
						borderRadius: 4,
						cursor: "default",
						padding: 5,
					}}
				>
					{widget.props.text || "Button"}
				</button>
			);

		case "label":
			return (
				<div
					style={{
						...baseStyle,
						display: "flex",
						alignItems: "center",
						justifyContent:
							widget.props.anchor === "center"
								? "center"
								: widget.props.anchor === "e"
								? "flex-end"
								: "flex-start",
					}}
				>
					{widget.props.text || "Label"}
				</div>
			);

		case "entry":
			return (
				<input
					type={widget.props.show ? "password" : "text"}
					placeholder={widget.props.placeholder as string}
					style={{
						...baseStyle,
						backgroundColor: widget.props.bgColor || "#ffffff",
						border: "1px solid #ccc",
						borderRadius: 2,
						padding: 4,
					}}
					readOnly
				/>
			);

		case "frame":
		case "labelframe":
			return (
				<div
					style={{
						...baseStyle,
						border: `${widget.props.borderWidth || 2}px ${
							widget.props.relief === "sunken"
								? "inset"
								: widget.props.relief === "raised"
								? "outset"
								: "solid"
						} ${widget.props.borderColor || "#999"}`,
						backgroundColor: widget.props.bgColor || "#f0f0f0",
						borderRadius: 4,
					}}
				>
					{widget.type === "labelframe" && widget.props.labelText && (
						<div
							style={{
								position: "absolute",
								top: -8,
								left: 10,
								backgroundColor: widget.props.bgColor || "#f0f0f0",
								padding: "0 5px",
								fontSize: (widget.props.fontSize || 12) - 1,
							}}
						>
							{widget.props.labelText}
						</div>
					)}
				</div>
			);

		case "checkbox":
			return (
				<label
					style={{
						...baseStyle,
						display: "flex",
						alignItems: "center",
						gap: 5,
					}}
				>
					<input type="checkbox" style={{ pointerEvents: "none" }} />
					<span>{widget.props.text || "Checkbox"}</span>
				</label>
			);

		case "radio":
			return (
				<label
					style={{
						...baseStyle,
						display: "flex",
						alignItems: "center",
						gap: 5,
					}}
				>
					<input type="radio" style={{ pointerEvents: "none" }} />
					<span>{widget.props.text || "Radio"}</span>
				</label>
			);

		case "textarea":
			return (
				<textarea
					placeholder={widget.props.placeholder as string}
					style={{
						...baseStyle,
						backgroundColor: widget.props.bgColor || "#ffffff",
						border: "1px solid #ccc",
						borderRadius: 2,
						padding: 4,
						resize: "none",
					}}
					readOnly
				/>
			);

		case "combobox":
			return (
				<select
					style={{
						...baseStyle,
						backgroundColor: widget.props.bgColor || "#ffffff",
						border: "1px solid #ccc",
						borderRadius: 2,
						padding: 4,
					}}
				>
					<option>
						{widget.props.values && Array.isArray(widget.props.values)
							? widget.props.values[0]
							: "Select..."}
					</option>
				</select>
			);

		case "slider":
			return (
				<input
					type="range"
					min={widget.props.from || 0}
					max={widget.props.to || 100}
					style={{
						...baseStyle,
						padding: 0,
					}}
					readOnly
				/>
			);

		case "progressbar":
			return (
				<div
					style={{
						...baseStyle,
						backgroundColor: "#e0e0e0",
						border: "1px solid #999",
						borderRadius: 2,
						overflow: "hidden",
					}}
				>
					<div
						style={{
							width: "50%",
							height: "100%",
							backgroundColor: widget.props.bgColor || "#4CAF50",
						}}
					/>
				</div>
			);

		case "listbox":
		case "treeview":
			return (
				<div
					style={{
						...baseStyle,
						backgroundColor: widget.props.bgColor || "#ffffff",
						border: "1px solid #ccc",
						borderRadius: 2,
						padding: 4,
						overflow: "auto",
					}}
				>
					{widget.props.items && Array.isArray(widget.props.items) ? (
						widget.props.items.slice(0, 5).map((item, i) => (
							<div
								key={i}
								style={{ padding: "2px 4px", fontSize: widget.props.fontSize }}
							>
								{item}
							</div>
						))
					) : (
						<div style={{ padding: "2px 4px", color: "#999" }}>Empty list</div>
					)}
				</div>
			);

		case "separator":
			return (
				<div
					style={{
						...baseStyle,
						backgroundColor: widget.props.borderColor || "#ccc",
						...(widget.props.orientation === "vertical"
							? { width: 2, height: widget.size.height }
							: { width: widget.size.width, height: 2 }),
					}}
				/>
			);

		case "notebook":
			return (
				<div
					style={{
						...baseStyle,
						backgroundColor: widget.props.bgColor || "#ffffff",
						border: "1px solid #ccc",
						borderRadius: 4,
					}}
				>
					<div
						style={{
							display: "flex",
							gap: 2,
							borderBottom: "1px solid #ccc",
							padding: 4,
							backgroundColor: "#f0f0f0",
						}}
					>
						{(widget.props.tabs as string)?.split(",").map((tab, i) => (
							<div
								key={i}
								style={{
									padding: "4px 12px",
									backgroundColor: i === 0 ? "#ffffff" : "#e0e0e0",
									border: "1px solid #ccc",
									borderRadius: "4px 4px 0 0",
									fontSize: (widget.props.fontSize || 12) - 1,
								}}
							>
								{tab.trim()}
							</div>
						))}
					</div>
				</div>
			);

		case "statusbar":
			return (
				<div
					style={{
						...baseStyle,
						backgroundColor: widget.props.bgColor || "#f0f0f0",
						border: "1px solid #999",
						borderTop: "2px solid #999",
						padding: "2px 8px",
						display: "flex",
						alignItems: "center",
						gap: 10,
						fontSize: (widget.props.fontSize || 12) - 1,
					}}
				>
					{(widget.props.sections as string)?.split(",").map((section, i) => (
						<span key={i} style={{ borderRight: i === 0 ? "1px solid #ccc" : "none", paddingRight: 10 }}>
							{section.trim()}
						</span>
					))}
				</div>
			);

		case "toolbar":
			return (
				<div
					style={{
						...baseStyle,
						backgroundColor: widget.props.bgColor || "#e0e0e0",
						border: "1px solid #999",
						borderBottom: "2px solid #999",
						padding: 4,
						display: "flex",
						gap: 4,
					}}
				>
					{(widget.props.toolbarItems as string)?.split(",").map((item, i) => (
						<button
							key={i}
							style={{
								padding: "4px 8px",
								backgroundColor: "#f0f0f0",
								border: "1px solid #999",
								borderRadius: 2,
								fontSize: (widget.props.fontSize || 12) - 1,
							}}
						>
							{item.trim()}
						</button>
					))}
				</div>
			);

		case "image":
			return (
				<div
					style={{
						...baseStyle,
						backgroundColor: widget.props.bgColor || "#e0e0e0",
						border: "1px solid #ccc",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						fontSize: 10,
						color: "#999",
					}}
				>
					{widget.props.imageSrc ? "🖼️ Image" : "No image"}
				</div>
			);

		default:
			// Generic fallback for any other widget types
			return (
				<div
					style={{
						...baseStyle,
						backgroundColor: widget.props.bgColor || "#f0f0f0",
						border: "1px dashed #999",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						fontSize: 10,
						color: "#666",
					}}
				>
					{widget.type}
				</div>
			);
	}
}
