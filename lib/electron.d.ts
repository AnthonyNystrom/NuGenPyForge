/**
 * Type declarations for the Electron context bridge API.
 * Exposed by electron/preload.ts via contextBridge.exposeInMainWorld("electronAPI", ...).
 * Only available when running inside the Electron app (window.electronAPI?.isElectron === true).
 */
interface Window {
  electronAPI?: {
    /** True when running inside Electron (use to detect desktop vs browser) */
    isElectron: true;

    /**
     * Open a native OS directory picker dialog.
     * @returns The selected directory path, or null if cancelled.
     */
    openDirectory: () => Promise<string | null>;

    /**
     * Open a native OS save-file dialog.
     * @returns The chosen file path, or null if cancelled.
     */
    saveFile: (opts: {
      defaultName: string;
      filters: { name: string; extensions: string[] }[];
    }) => Promise<string | null>;

    /**
     * Open a URL in the user's default system browser.
     */
    openExternal: (url: string) => Promise<void>;

    /**
     * Get the current Electron app version (from package.json).
     */
    getVersion: () => Promise<string>;

    /**
     * Subscribe to a native menu action event.
     * Returns an unsubscribe function.
     *
     * Available actions: "newProject" | "openProject" | "save" | "export" |
     *                    "runProject" | "runCurrentFile" | "stopExecution"
     *
     * @example
     * const unsub = window.electronAPI?.onMenuAction("newProject", () => {
     *   // handle File > New Project menu click
     * });
     * return () => unsub?.(); // cleanup in useEffect
     */
    onMenuAction: (action: string, callback: () => void) => () => void;
  };
}
