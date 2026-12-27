import { useCallback, useEffect, useRef, useState } from "react";

interface DragResizeOptions {
	initial: number;
	min: number;
	max?: number;
	axis: "x" | "y";
	/** The handle is on the near side, so dragging towards the start makes the panel larger. */
	reversed?: boolean;
}

/** Size of a panel that is resized by dragging a handle. */
export function useDragResize({ initial, min, max = Infinity, axis, reversed }: DragResizeOptions) {
	const [size, setSize] = useState(initial);
	const [isResizing, setIsResizing] = useState(false);
	const stop = useRef<(() => void) | null>(null);
	useEffect(() => () => stop.current?.(), []);

	const onMouseDown = useCallback(
		(event: React.MouseEvent) => {
			event.preventDefault();
			const position = (e: { clientX: number; clientY: number }) =>
				axis === "x" ? e.clientX : e.clientY;
			const start = position(event);

			const move = (e: MouseEvent) => {
				const delta = (position(e) - start) * (reversed ? -1 : 1);
				setSize(Math.min(max, Math.max(min, size + delta)));
			};
			const end = () => {
				window.removeEventListener("mousemove", move);
				window.removeEventListener("mouseup", end);
				stop.current = null;
				setIsResizing(false);
			};
			stop.current = end;
			setIsResizing(true);
			window.addEventListener("mousemove", move);
			window.addEventListener("mouseup", end);
		},
		[axis, max, min, reversed, size],
	);

	return { size, isResizing, onMouseDown };
}
