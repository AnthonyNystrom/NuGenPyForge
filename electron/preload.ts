import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
  isElectron: true as const,

  /** Open a native directory picker. Returns the selected path or null. */
  openDirectory: (): Promise<string | null> =>
    ipcRenderer.invoke("dialog:openDirectory"),

  /** Open a native save-file dialog. Returns the chosen file path or null. */
  saveFile: (opts: {
    defaultName: string;
    filters: { name: string; extensions: string[] }[];
  }): Promise<string | null> => ipcRenderer.invoke("dialog:saveFile", opts),

  /** Open a URL in the system's default browser. */
  openExternal: (url: string): Promise<void> =>
    ipcRenderer.invoke("shell:openExternal", url),

  /** Get the Electron app version string. */
  getVersion: (): Promise<string> => ipcRenderer.invoke("app:getVersion"),

  /**
   * Subscribe to a native menu action.
   * Returns an unsubscribe function.
   *
   * @example
   * const unsub = window.electronAPI.onMenuAction("newProject", () => { ... });
   * // later: unsub();
   */
  onMenuAction: (action: string, callback: () => void): (() => void) => {
    const channel = `menu:${action}`;
    const listener = () => callback();
    ipcRenderer.on(channel, listener);
    return () => ipcRenderer.removeListener(channel, listener);
  },
});
