"use client";

import React, { useState, useRef } from "react";
import { Widget } from "@/lib/types/widget";
import { useWidgetStore, useHistoryStore, useProjectStore } from "@/lib/stores";
import { useCanvasToolsStore } from "@/lib/stores/canvasToolsStore";
import { snapPositionToGrid } from "@/lib/canvasTools";
import { ButtonPreview } from "./previews/ButtonPreview";
import { LabelPreview } from "./previews/LabelPreview";
import { EntryPreview } from "./previews/EntryPreview";
import { FramePreview } from "./previews/FramePreview";
import { CheckboxPreview } from "./previews/CheckboxPreview";
import { RadioPreview } from "./previews/RadioPreview";
import { ComboboxPreview } from "./previews/ComboboxPreview";
import { TextareaPreview } from "./previews/TextareaPreview";
import { SliderPreview } from "./previews/SliderPreview";
import { SpinboxPreview } from "./previews/SpinboxPreview";
import { ListboxPreview } from "./previews/ListboxPreview";
import { ProgressbarPreview } from "./previews/ProgressbarPreview";
import { SeparatorPreview } from "./previews/SeparatorPreview";
import { CanvasPreview } from "./previews/CanvasPreview";
import { ImagePreview } from "./previews/ImagePreview";
import { MenubarPreview } from "./previews/MenubarPreview";
import { TreeviewPreview } from "./previews/TreeviewPreview";
import { NotebookPreview } from "./previews/NotebookPreview";
import { LabelframePreview } from "./previews/LabelframePreview";
import { MessageboxPreview } from "./previews/MessageboxPreview";
import { FilepickerPreview } from "./previews/FilepickerPreview";
import { ScrollframePreview } from "./previews/ScrollframePreview";
import { PanedwindowPreview } from "./previews/PanedwindowPreview";
import { StatusbarPreview } from "./previews/StatusbarPreview";
import { ToolbarPreview } from "./previews/ToolbarPreview";
import { DatepickerPreview } from "./previews/DatepickerPreview";
import { ColorpickerPreview } from "./previews/ColorpickerPreview";
import { HyperlinkPreview } from "./previews/HyperlinkPreview";
import { TimerPreview } from "./previews/TimerPreview";
import { LedPreview } from "./previews/LedPreview";
import { ChartPreview } from "./previews/ChartPreview";
import { DoublespinboxPreview } from "./previews/DoublespinboxPreview";
import { PasswordinputPreview } from "./previews/PasswordinputPreview";
import { OptionmenuPreview } from "./previews/OptionmenuPreview";
import { ScrollbarPreview } from "./previews/ScrollbarPreview";
import { SegmentedbuttonPreview } from "./previews/SegmentedbuttonPreview";
import { RadioboxPreview } from "./previews/RadioboxPreview";
import { ChecklistboxPreview } from "./previews/ChecklistboxPreview";
import { DialPreview } from "./previews/DialPreview";
import { LcdnumberPreview } from "./previews/LcdnumberPreview";
import { StackedwidgetPreview } from "./previews/StackedwidgetPreview";
import { CollapsiblepanePreview } from "./previews/CollapsiblepanePreview";
import { FontpickerPreview } from "./previews/FontpickerPreview";
import { SearchctrlPreview } from "./previews/SearchctrlPreview";
import { PlaintexteditPreview } from "./previews/PlaintexteditPreview";
import { InputdialogPreview } from "./previews/InputdialogPreview";
import { DockwidgetPreview } from "./previews/DockwidgetPreview";
import { SystemtrayiconPreview } from "./previews/SystemtrayiconPreview";
import { DetailedlistPreview } from "./previews/DetailedlistPreview";
import { VideoPreview } from "./previews/VideoPreview";
import { RecycleviewPreview } from "./previews/RecycleviewPreview";

interface WidgetRendererProps {
	widget: Widget;
	isSelected: boolean;
}

const GRID_SIZE = 10;

export function WidgetRenderer({ widget, isSelected }: WidgetRendererProps) {
	const {
		selectWidget,
		moveWidget,
		resizeWidget,
		setHoveredId,
		hoveredId,
		updateWidgetParent,
	} = useWidgetStore();
	const { push } = useHistoryStore();
	const widgets = useWidgetStore((state) => state.widgets);
	const { gridSettings, zoomSettings } = useCanvasToolsStore();

	const [isDragging, setIsDragging] = useState(false);
	const [isResizing, setIsResizing] = useState(false);
	const [resizeDirection, setResizeDirection] = useState<string | null>(null);
	const dragStart = useRef({ x: 0, y: 0, widgetX: 0, widgetY: 0 });
	const resizeStart = useRef({
		x: 0,
		y: 0,
		width: 0,
		height: 0,
		widgetX: 0,
		widgetY: 0,
	});

	const isHovered = hoveredId === widget.id;

	const handleMouseDown = (e: React.MouseEvent) => {
		e.stopPropagation();

		// Select widget
		selectWidget(widget.id, e.shiftKey);

		if (e.button !== 0) return;

		setIsDragging(true);
		push(widgets);
		dragStart.current = {
			x: e.clientX,
			y: e.clientY,
			widgetX: widget.position.x,
			widgetY: widget.position.y,
		};

		const handleMouseMove = (moveEvent: MouseEvent) => {
			// Account for zoom scale
			const scale = zoomSettings.level / 100;
			const deltaX = (moveEvent.clientX - dragStart.current.x) / scale;
			const deltaY = (moveEvent.clientY - dragStart.current.y) / scale;

			let newX = dragStart.current.widgetX + deltaX;
			let newY = dragStart.current.widgetY + deltaY;

			// Snap to grid if enabled and not holding Alt
			if (gridSettings.snap && !moveEvent.altKey) {
				const snapped = snapPositionToGrid(newX, newY, gridSettings);
				newX = snapped.x;
				newY = snapped.y;
			}

			// Clamp to canvas bounds (all four edges)
			const { currentProject, activeFormId } = useProjectStore.getState();
			const activeForm = (currentProject.forms || []).find((f) => f.id === activeFormId);
			const canvasSize = activeForm?.canvasSize ?? currentProject.canvasSize;
			newX = Math.max(0, Math.min(newX, canvasSize.width - widget.size.width));
			newY = Math.max(0, Math.min(newY, canvasSize.height - widget.size.height));

			moveWidget(widget.id, newX, newY);
		};

		const handleMouseUp = () => {
			setIsDragging(false);
			// Update parent-child relationship if widget is inside a frame
			updateWidgetParent(widget.id);
			window.removeEventListener("mousemove", handleMouseMove);
			window.removeEventListener("mouseup", handleMouseUp);
		};

		window.addEventListener("mousemove", handleMouseMove);
		window.addEventListener("mouseup", handleMouseUp);
	};

	const handleResizeStart = (e: React.MouseEvent, direction: string) => {
		e.stopPropagation();
		e.preventDefault();

		setIsResizing(true);
		setResizeDirection(direction);
		push(widgets);

		resizeStart.current = {
			x: e.clientX,
			y: e.clientY,
			width: widget.size.width,
			height: widget.size.height,
			widgetX: widget.position.x,
			widgetY: widget.position.y,
		};

		const handleMouseMove = (moveEvent: MouseEvent) => {
			// Account for zoom scale
			const scale = zoomSettings.level / 100;
			const deltaX = (moveEvent.clientX - resizeStart.current.x) / scale;
			const deltaY = (moveEvent.clientY - resizeStart.current.y) / scale;

			let newWidth = resizeStart.current.width;
			let newHeight = resizeStart.current.height;
			let newX = resizeStart.current.widgetX;
			let newY = resizeStart.current.widgetY;

			if (direction.includes("e")) newWidth += deltaX;
			if (direction.includes("w")) {
				newWidth -= deltaX;
				newX += deltaX;
			}
			if (direction.includes("s")) newHeight += deltaY;
			if (direction.includes("n")) {
				newHeight -= deltaY;
				newY += deltaY;
			}

			// Snap to grid if not holding Alt
			if (gridSettings.snap && !moveEvent.altKey) {
				const snapSize = gridSettings.size || GRID_SIZE;
				newWidth = Math.round(newWidth / snapSize) * snapSize;
				newHeight = Math.round(newHeight / snapSize) * snapSize;
				newX = Math.round(newX / snapSize) * snapSize;
				newY = Math.round(newY / snapSize) * snapSize;
			}

			// Minimum size
			newWidth = Math.max(20, newWidth);
			newHeight = Math.max(20, newHeight);
			newX = Math.max(0, newX);
			newY = Math.max(0, newY);

			// Clamp to canvas bounds
			const { currentProject, activeFormId } = useProjectStore.getState();
			const activeForm = (currentProject.forms || []).find((f) => f.id === activeFormId);
			const canvasSize = activeForm?.canvasSize ?? currentProject.canvasSize;
			newWidth = Math.min(newWidth, canvasSize.width - newX);
			newHeight = Math.min(newHeight, canvasSize.height - newY);
			// Re-apply minimum after canvas clamp
			newWidth = Math.max(20, newWidth);
			newHeight = Math.max(20, newHeight);

			resizeWidget(widget.id, newWidth, newHeight);
			if (direction.includes("w") || direction.includes("n")) {
				moveWidget(widget.id, newX, newY);
			}
		};

		const handleMouseUp = () => {
			setIsResizing(false);
			setResizeDirection(null);
			window.removeEventListener("mousemove", handleMouseMove);
			window.removeEventListener("mouseup", handleMouseUp);
		};

		window.addEventListener("mousemove", handleMouseMove);
		window.addEventListener("mouseup", handleMouseUp);
	};

	// Lookup object mapping widget types to preview components
	const previewComponents: Record<
		string,
		(props: { widget: Widget; commonStyle: React.CSSProperties }) => React.JSX.Element
	> = {
		button: ButtonPreview,
		label: LabelPreview,
		entry: EntryPreview,
		frame: FramePreview,
		checkbox: CheckboxPreview,
		radio: RadioPreview,
		combobox: ComboboxPreview,
		textarea: TextareaPreview,
		slider: SliderPreview,
		spinbox: SpinboxPreview,
		listbox: ListboxPreview,
		progressbar: ProgressbarPreview,
		separator: SeparatorPreview,
		canvas: CanvasPreview,
		image: ImagePreview,
		menubar: MenubarPreview,
		treeview: TreeviewPreview,
		notebook: NotebookPreview,
		labelframe: LabelframePreview,
		messagebox: MessageboxPreview,
		filepicker: FilepickerPreview,
		scrollframe: ScrollframePreview,
		panedwindow: PanedwindowPreview,
		statusbar: StatusbarPreview,
		toolbar: ToolbarPreview,
		datepicker: DatepickerPreview,
		colorpicker: ColorpickerPreview,
		hyperlink: HyperlinkPreview,
		timer: TimerPreview,
		led: LedPreview,
		chart: ChartPreview,
		doublespinbox: DoublespinboxPreview,
		passwordinput: PasswordinputPreview,
		optionmenu: OptionmenuPreview,
		scrollbar: ScrollbarPreview,
		segmentedbutton: SegmentedbuttonPreview,
		radiobox: RadioboxPreview,
		checklistbox: ChecklistboxPreview,
		dial: DialPreview,
		lcdnumber: LcdnumberPreview,
		stackedwidget: StackedwidgetPreview,
		collapsiblepane: CollapsiblepanePreview,
		fontpicker: FontpickerPreview,
		searchctrl: SearchctrlPreview,
		plaintextedit: PlaintexteditPreview,
		inputdialog: InputdialogPreview,
		dockwidget: DockwidgetPreview,
		systemtrayicon: SystemtrayiconPreview,
		detailedlist: DetailedlistPreview,
		video: VideoPreview,
		recycleview: RecycleviewPreview,
	};

	// Render widget preview based on type
	const renderWidgetPreview = () => {
		const props = widget.props;
		const commonStyle: React.CSSProperties = {
			fontFamily: (props.font as string) || "Arial",
			fontSize: (props.fontSize as number) || 12,
			fontWeight: (props.fontWeight as "normal" | "bold") || "normal",
			pointerEvents: "none", // Prevent inner elements from capturing mouse events
		};

		const PreviewComponent = previewComponents[widget.type];

		if (PreviewComponent) {
			return <PreviewComponent widget={widget} commonStyle={commonStyle} />;
		}

		// Default fallback for unknown widget types
		return (
			<div className="w-full h-full bg-gray-200 flex items-center justify-center text-sm text-gray-500">
				{widget.type}
			</div>
		);
	};

	return (
		<div
			data-widget-id={widget.id}
			className={`absolute ${isDragging || isResizing ? "cursor-move z-50" : ""} ${
				isSelected ? "widget-selected" : isHovered ? "widget-hovered" : ""
			}`}
			style={{
				left: widget.position.x,
				top: widget.position.y,
				width: widget.size.width,
				height: widget.size.height,
				zIndex: widget.zIndex,
				overflow: "hidden",
			}}
			onMouseDown={handleMouseDown}
			onMouseEnter={() => setHoveredId(widget.id)}
			onMouseLeave={() => setHoveredId(null)}>
			{/* Prevent inner elements from capturing mouse events */}
			<div style={{ pointerEvents: "none", width: "100%", height: "100%" }}>
				{renderWidgetPreview()}
			</div>

			{/* Resize Handles (only when selected) */}
			{isSelected && (
				<>
					<div
						className="resize-handle nw"
						onMouseDown={(e) => handleResizeStart(e, "nw")}
					/>
					<div
						className="resize-handle n"
						onMouseDown={(e) => handleResizeStart(e, "n")}
					/>
					<div
						className="resize-handle ne"
						onMouseDown={(e) => handleResizeStart(e, "ne")}
					/>
					<div
						className="resize-handle e"
						onMouseDown={(e) => handleResizeStart(e, "e")}
					/>
					<div
						className="resize-handle se"
						onMouseDown={(e) => handleResizeStart(e, "se")}
					/>
					<div
						className="resize-handle s"
						onMouseDown={(e) => handleResizeStart(e, "s")}
					/>
					<div
						className="resize-handle sw"
						onMouseDown={(e) => handleResizeStart(e, "sw")}
					/>
					<div
						className="resize-handle w"
						onMouseDown={(e) => handleResizeStart(e, "w")}
					/>
				</>
			)}
		</div>
	);
}
