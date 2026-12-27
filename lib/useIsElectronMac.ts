import { useSyncExternalStore } from "react";

const noChanges = () => () => {};
const isElectronMac = () =>
	Boolean(window.electronAPI?.isElectron) && navigator.platform.includes("Mac");

/** True in the macOS desktop app, whose window controls overlap the page's top left corner. */
export function useIsElectronMac(): boolean {
	return useSyncExternalStore(noChanges, isElectronMac, () => false);
}
