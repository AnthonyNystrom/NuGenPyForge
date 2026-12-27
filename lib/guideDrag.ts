/** Dragging the ruler guides of the design area. */
import { useCanvasToolsStore } from "./stores/canvasToolsStore";

type GuideType = "horizontal" | "vertical";

/**
 * Moves a guide with the pointer until the button is released. A guide that is
 * dropped outside the design area is removed.
 */
export function dragGuide(id: string, type: GuideType, canvas: HTMLElement): void {
	const positionOf = (e: MouseEvent) => {
		const rect = canvas.getBoundingClientRect();
		const scale = useCanvasToolsStore.getState().zoomSettings.level / 100;
		return Math.round((type === "horizontal" ? e.clientY - rect.top : e.clientX - rect.left) / scale);
	};
	const move = (e: MouseEvent) => useCanvasToolsStore.getState().updateGuide(id, { position: positionOf(e) });
	const end = (e: MouseEvent) => {
		window.removeEventListener("mousemove", move);
		window.removeEventListener("mouseup", end);
		const length = type === "horizontal" ? canvas.offsetHeight : canvas.offsetWidth;
		const position = positionOf(e);
		if (position < 0 || position > length) useCanvasToolsStore.getState().removeGuide(id);
	};
	window.addEventListener("mousemove", move);
	window.addEventListener("mouseup", end);
}
