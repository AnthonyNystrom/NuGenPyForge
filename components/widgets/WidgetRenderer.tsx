"use client";

import React, { useState } from "react";
import { Widget } from "@/lib/types/widget";
import { useWidgetStore, useProjectStore } from "@/lib/stores";
import { useCanvasToolsStore } from "@/lib/stores/canvasToolsStore";
import { snapPositionToGrid } from "@/lib/canvasTools";
import { recordHistory } from "@/lib/widgetActions";
import { nudgeWidgets, resizeRect, selectionRoots } from "@/lib/widgetModel";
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
import { SwitchPreview } from "./previews/SwitchPreview";
import { TogglePreview } from "./previews/TogglePreview";
import { TablePreview } from "./previews/TablePreview";
import { TimepickerPreview } from "./previews/TimepickerPreview";
import { CalendarPreview } from "./previews/CalendarPreview";
import { WebviewPreview } from "./previews/WebviewPreview";
import { ActivityindicatorPreview } from "./previews/ActivityindicatorPreview";

interface WidgetRendererProps {
	widget: Widget;
	isSelected: boolean;
}

/** Pixels the pointer must travel before a press counts as a drag. */
const DRAG_THRESHOLD = 3;

const RESIZE_HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const;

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
	switch: SwitchPreview,
	toggle: TogglePreview,
	table: TablePreview,
	timepicker: TimepickerPreview,
	calendar: CalendarPreview,
	webview: WebviewPreview,
	activityindicator: ActivityindicatorPreview,
};

function activeCanvasSize() {
	const project = useProjectStore.getState();
	return project.getActiveForm()?.canvasSize ?? project.currentProject.canvasSize;
}

/**
 * Report pointer movement in canvas pixels until the button is released.
 * `onMove` only runs once the pointer has really moved, so a click is not an edit.
 */
function trackDrag(
	start: React.MouseEvent,
	handlers: {
		onStart: () => void;
		onMove: (dx: number, dy: number, e: MouseEvent) => void;
		onEnd: (dragged: boolean) => void;
	},
) {
	let dragged = false;
	const move = (e: MouseEvent) => {
		const dx = e.clientX - start.clientX;
		const dy = e.clientY - start.clientY;
		if (!dragged) {
			if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
			dragged = true;
			handlers.onStart();
		}
		const scale = useCanvasToolsStore.getState().zoomSettings.level / 100;
		handlers.onMove(dx / scale, dy / scale, e);
	};
	const end = () => {
		window.removeEventListener("mousemove", move);
		window.removeEventListener("mouseup", end);
		handlers.onEnd(dragged);
	};
	window.addEventListener("mousemove", move);
	window.addEventListener("mouseup", end);
}

export const WidgetRenderer = React.memo(function WidgetRenderer({ widget, isSelected }: WidgetRendererProps) {
	const isHovered = useWidgetStore((state) => state.hoveredId === widget.id);
	const setHoveredId = useWidgetStore((state) => state.setHoveredId);
	const [isActive, setIsActive] = useState(false); // being dragged or resized

	const handleMouseDown = (e: React.MouseEvent) => {
		e.stopPropagation();
		// Finish what is being typed in a panel while its widget is still selected.
		(document.activeElement as HTMLElement | null)?.blur();
		const store = useWidgetStore.getState();

		if (e.shiftKey || e.ctrlKey || e.metaKey) {
			store.selectWidget(widget.id, true);
			return;
		}
		// Pressing a widget of a multi-selection keeps it, so the group can be dragged.
		if (!isSelected) store.selectWidget(widget.id);
		if (e.button !== 0) return;

		const ids = useWidgetStore.getState().selectedIds;
		// The layout the drag starts from
		let before: Widget[] = [];
		let origin = widget.position;

		trackDrag(e, {
			onStart: () => {
				before = useWidgetStore.getState().widgets;
				origin = before.find((w) => w.id === widget.id)?.position ?? origin;
				recordHistory();
				setIsActive(true);
			},
			onMove: (dx, dy, moveEvent) => {
				const { gridSettings } = useCanvasToolsStore.getState();
				if (gridSettings.snap && !moveEvent.altKey) {
					const snapped = snapPositionToGrid(origin.x + dx, origin.y + dy, gridSettings);
					dx = snapped.x - origin.x;
					dy = snapped.y - origin.y;
				}
				// Always computed from the starting layout, so rounding never accumulates.
				useWidgetStore.setState({
					widgets: nudgeWidgets(before, ids, dx, dy, activeCanvasSize()),
				});
			},
			onEnd: (dragged) => {
				const current = useWidgetStore.getState();
				if (!dragged) {
					if (ids.length > 1) current.selectWidget(widget.id);
					return;
				}
				setIsActive(false);
				// Dropping a widget into or out of a container changes its parent.
				selectionRoots(current.widgets, ids).forEach((w) => current.updateWidgetParent(w.id));
			},
		});
	};

	const handleResizeStart = (e: React.MouseEvent, direction: string) => {
		e.stopPropagation();
		e.preventDefault();
		if (e.button !== 0) return;

		// preventDefault keeps the focus: finish what is being typed in a panel first.
		(document.activeElement as HTMLElement | null)?.blur();
		const current = useWidgetStore.getState().widgets.find((w) => w.id === widget.id) ?? widget;
		const start = { ...current.position, ...current.size };
		trackDrag(e, {
			onStart: () => {
				recordHistory();
				setIsActive(true);
			},
			onMove: (dx, dy, moveEvent) => {
				const { gridSettings } = useCanvasToolsStore.getState();
				const grid = gridSettings.snap && !moveEvent.altKey ? gridSettings.size : 1;
				useWidgetStore
					.getState()
					.setWidgetBounds(widget.id, resizeRect(start, direction, dx, dy, activeCanvasSize(), grid));
			},
			onEnd: () => setIsActive(false),
		});
	};

	// Render widget preview based on type
	const renderWidgetPreview = () => {
		const props = widget.props;
		const commonStyle: React.CSSProperties = {
			fontFamily: `${props.font || "Arial"}, Arial, sans-serif`,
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
			className={`absolute ${isActive ? "cursor-move" : ""} ${
				isSelected ? "widget-selected" : isHovered ? "widget-hovered" : ""
			}`}
			style={{
				left: widget.position.x,
				top: widget.position.y,
				width: widget.size.width,
				height: widget.size.height,
				zIndex: widget.zIndex,
			}}
			onMouseDown={handleMouseDown}
			onMouseEnter={() => setHoveredId(widget.id)}
			onMouseLeave={() => setHoveredId(null)}>
			{/* Inner elements don't capture the mouse; only the preview is clipped, not the resize handles */}
			<div style={{ pointerEvents: "none", width: "100%", height: "100%", overflow: "hidden" }}>
				{renderWidgetPreview()}
			</div>

			{/* Resize Handles (only when selected) */}
			{isSelected &&
				RESIZE_HANDLES.map((direction) => (
					<div
						key={direction}
						className={`resize-handle ${direction}`}
						onMouseDown={(e) => handleResizeStart(e, direction)}
					/>
				))}
		</div>
	);
});
