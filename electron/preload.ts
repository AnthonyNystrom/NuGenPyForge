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

  /** Reveal a file or folder in Finder / Explorer. */
  showItemInFolder: (fullPath: string): Promise<void> =>
    ipcRenderer.invoke("shell:showItemInFolder", fullPath),

  /** Open a file/folder with its default application. Returns "" on success. */
  openPath: (fullPath: string): Promise<string> =>
    ipcRenderer.invoke("shell:openPath", fullPath),

  /** Write text to the system clipboard. */
  writeClipboard: (text: string): Promise<void> =>
    ipcRenderer.invoke("clipboard:writeText", text),

  /** Open a native file picker. Returns the selected path or null. */
  openFile: (opts?: {
    filters?: { name: string; extensions: string[] }[];
  }): Promise<string | null> => ipcRenderer.invoke("dialog:openFile", opts),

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
