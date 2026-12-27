import { useEffect, useRef } from "react";

/** Open dialogs, the one in front last: Escape closes only that one. */
const openDialogs: object[] = [];

/**
 * Closes a dialog with the Escape key while `active`. Inside a code editor or a text
 * area the key belongs to the editor, and closing would throw away what was typed.
 */
export function useCloseOnEscape(active: boolean, close: () => void): void {
	const closeRef = useRef(close);
	useEffect(() => {
		closeRef.current = close;
	});

	useEffect(() => {
		if (!active) return;
		const self = {};
		openDialogs.push(self);
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
			if (openDialogs.at(-1) !== self) return;
			if (event.target instanceof Element && event.target.closest("textarea, .monaco-editor")) return;
			event.preventDefault();
			closeRef.current();
		};
		window.addEventListener("keydown", onKeyDown);
		return () => {
			window.removeEventListener("keydown", onKeyDown);
			openDialogs.splice(openDialogs.indexOf(self), 1);
		};
	}, [active]);
}
