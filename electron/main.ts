// ELECTRON_RUN_AS_NODE=1 causes Electron to run in plain Node.js mode (no
// process.type, no require("electron") API). Unset it at startup so child
// processes inherit a clean environment.
delete process.env.ELECTRON_RUN_AS_NODE;

// Next.js dev server requires 'unsafe-eval' for HMR — suppress the Electron
// CSP warning in dev mode only. In production the packaged app has no warning.
if (process.env.ELECTRON_DEV === "true") {
  process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = "true";
}

import { app, BrowserWindow, clipboard, ipcMain, dialog, shell, Menu, nativeImage, utilityProcess } from "electron";
import type { MenuItemConstructorOptions } from "electron";
import crypto from "crypto";
import fs from "fs";
import net from "net";
import path from "path";
import waitForServer from "./wait-for-server";

const DEV_PORT = 3000;
const isDev = process.env.ELECTRON_DEV === "true";

// Secret token — Electron injects this as a header on every request.
// The Next.js middleware rejects any request without it, preventing browser access.
const ELECTRON_SECRET = crypto.randomUUID();

// Resolved at startup: dev uses fixed port 3000, production finds a free port.
let serverPort = DEV_PORT;

/** Find an available TCP port by binding to port 0 and reading the assignment. */
function getAvailablePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      if (addr && typeof addr === "object") {
        const port = addr.port;
        srv.close(() => resolve(port));
      } else {
        srv.close(() => reject(new Error("Failed to get port")));
      }
    });
    srv.on("error", reject);
  });
}

// Minimum time (ms) the splash screen stays visible so users can see it.
const SPLASH_MIN_MS = 4000;

// ─── Single Instance Lock ────────────────────────────────────────────────────
// CRITICAL: Prevents multiple instances of the app from running simultaneously.
// Without this, double-clicking the app, macOS re-open events, or Spotlight
// launches could spawn duplicate instances — each starting its own Next.js
// server child process, which previously caused a fork-bomb.
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  // Another instance is already running — quit immediately, do nothing else.
  app.quit();
} else {

// Must be set before app is ready so the dock, menu bar, and About panel all
// show "NuGenPyForge" rather than the default "Electron".
app.setName("NuGenPyForge");
// On macOS, also set the name property which controls the application menu title
if (process.platform === "darwin") {
  app.name = "NuGenPyForge";
}

let mainWindow: BrowserWindow | null = null;
let splashWindow: BrowserWindow | null = null;
let nextServer: Electron.UtilityProcess | null = null;
let serverStarted = false; // Guard: never spawn more than one server

// When a second instance tries to launch, focus the existing window instead.
app.on("second-instance", () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

function createSplashWindow(): void {
  splashWindow = new BrowserWindow({
    width: 360,
    height: 280,
    frame: false,
    transparent: true,
    resizable: false,
    center: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  splashWindow.loadFile(path.join(__dirname, "splash.html"));

  splashWindow.on("closed", () => {
    splashWindow = null;
  });
}

async function startNextServer(): Promise<void> {
  if (isDev) {
    // In dev mode, Next.js dev server is already running via `npm run dev`
    return;
  }

  // Guard: absolutely never spawn more than one server process.
  if (serverStarted) {
    console.log("[Electron] Server already started, skipping spawn.");
    return;
  }
  serverStarted = true;

  // Pick a random available port to avoid conflicts with other apps.
  serverPort = await getAvailablePort();
  console.log("[Electron] Using port:", serverPort);

  // In production, the standalone server lives in extraResources (outside the
  // asar archive) because child_process.spawn() cannot execute scripts from
  // inside an asar file.  process.resourcesPath points to the Resources/
  // directory in the packaged app.
  const serverPath = path.join(process.resourcesPath, "standalone", "server.js");
  const serverCwd = path.join(process.resourcesPath, "standalone");

  console.log("[Electron] Starting Next.js server at:", serverPath);

  // node_modules is renamed to "deps" in the standalone package to prevent
  // electron-builder from stripping it.  A symlink (deps -> node_modules) is
  // created at build time by prepare-standalone.js.  As a fallback, create it
  // at runtime if it's missing (e.g. symlink wasn't preserved during packaging).
  //
  // On Windows, directory symlinks require admin privileges or Developer Mode.
  // If symlink creation fails, fall back to a directory junction (no special
  // privileges required) or, as a last resort, rename deps → node_modules.
  const depsPath = path.join(serverCwd, "deps");
  const nodeModulesLink = path.join(serverCwd, "node_modules");
  try {
    if (fs.existsSync(depsPath) && !fs.existsSync(nodeModulesLink)) {
      if (process.platform === "win32") {
        // Junction works without admin privileges on Windows
        fs.symlinkSync(path.resolve(depsPath), nodeModulesLink, "junction");
      } else {
        fs.symlinkSync("deps", nodeModulesLink, "dir");
      }
      console.log("[Electron] Created runtime node_modules -> deps link");
    }
  } catch (e) {
    console.warn("[Electron] Symlink/junction failed, trying rename:", e);
    // Last resort: rename deps to node_modules directly
    try {
      if (fs.existsSync(depsPath) && !fs.existsSync(nodeModulesLink)) {
        fs.renameSync(depsPath, nodeModulesLink);
        console.log("[Electron] Renamed deps -> node_modules");
      }
    } catch (e2) {
      console.error("[Electron] Could not create node_modules:", e2);
    }
  }

  // Use utilityProcess.fork() instead of child_process.spawn() so the server
  // runs as an invisible background process.  spawn(process.execPath, ...) would
  // launch the Electron binary which macOS registers as a separate dock icon
  // (the bouncing "exec" icon).  utilityProcess avoids this entirely.
  nextServer = utilityProcess.fork(serverPath, [], {
    cwd: serverCwd,
    env: {
      ...process.env,
      PORT: String(serverPort),
      NODE_ENV: "production",
      NEXT_PUBLIC_URL: `http://localhost:${serverPort}`,
      // Secret token — Next.js middleware rejects requests without it.
      ELECTRON_SECRET,
    },
    stdio: "pipe",
    serviceName: "nextjs-server",
  });

  nextServer.stdout?.on("data", (data: Buffer) => {
    console.log("[Next.js]", data.toString().trim());
  });

  nextServer.stderr?.on("data", (data: Buffer) => {
    console.error("[Next.js]", data.toString().trim());
  });

  nextServer.on("exit", (code) => {
    console.log("[Next.js] Server exited with code:", code);
    nextServer = null;
    // Intentionally do NOT reset serverStarted — prevent re-spawn on crash.
  });
}

async function createWindow(): Promise<void> {
  // Show splash immediately while server starts and record the time.
  createSplashWindow();
  const splashShownAt = Date.now();

  await startNextServer();

  console.log("[Electron] Waiting for Next.js server on port", serverPort);
  try {
    await waitForServer(`http://localhost:${serverPort}`, 60_000);
  } catch (err) {
    console.error("[Electron] Server failed to start:", err);
    splashWindow?.close();
    dialog.showErrorBox(
      "NuGenPyForge — Server Error",
      `The Next.js server failed to start within 60 seconds.\n\n${(err as Error).message}`
    );
    app.quit();
    return;
  }
  console.log("[Electron] Server ready");

  // Ensure the splash screen stays visible for at least SPLASH_MIN_MS so users
  // can actually see it — otherwise it flashes too quickly to notice.
  const elapsed = Date.now() - splashShownAt;
  if (elapsed < SPLASH_MIN_MS) {
    await new Promise((resolve) => setTimeout(resolve, SPLASH_MIN_MS - elapsed));
  }

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: "NuGenPyForge",
    icon: path.join(__dirname, "../public/icon.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: process.platform === "darwin" ? "hiddenInset" : "default",
    // Center traffic lights vertically in the 56px (h-14) toolbar
    trafficLightPosition: process.platform === "darwin" ? { x: 15, y: 18 } : undefined,
    show: false, // Avoid white flash on startup
  });

  // Inject the secret token into every request the BrowserWindow makes.
  // This prevents browsers from accessing the server — only this Electron
  // window has the header, and Next.js middleware rejects anything without it.
  mainWindow.webContents.session.webRequest.onBeforeSendHeaders(
    { urls: [`http://localhost:${serverPort}/*`] },
    (details, callback) => {
      details.requestHeaders["X-Electron-Secret"] = ELECTRON_SECRET;
      callback({ requestHeaders: details.requestHeaders });
    }
  );

  // Load the Next.js app
  mainWindow.loadURL(`http://localhost:${serverPort}`);

  // Show window once it has content; close splash at the same time
  mainWindow.once("ready-to-show", () => {
    splashWindow?.close();
    mainWindow?.show();
    if (isDev) {
      mainWindow?.webContents.openDevTools({ mode: "detach" });
    }
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// ─── IPC Handlers ────────────────────────────────────────────────────────────

ipcMain.handle("dialog:openDirectory", async () => {
  if (!mainWindow) return null;
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ["openDirectory", "createDirectory"],
    title: "Select Project Folder",
  });
  return result.canceled ? null : result.filePaths[0];
});

ipcMain.handle(
  "dialog:saveFile",
  async (_, opts: { defaultName: string; filters: Electron.FileFilter[] }) => {
    if (!mainWindow) return null;
    const result = await dialog.showSaveDialog(mainWindow, {
      defaultPath: opts.defaultName,
      filters: opts.filters,
      title: "Save File",
    });
    return result.canceled ? null : result.filePath;
  }
);

ipcMain.handle("shell:openExternal", async (_, url: string) => {
  await shell.openExternal(url);
});

ipcMain.handle("shell:showItemInFolder", async (_, fullPath: string) => {
  if (typeof fullPath === "string" && fullPath.length > 0) {
    shell.showItemInFolder(fullPath);
  }
});

ipcMain.handle("shell:openPath", async (_, fullPath: string) => {
  if (typeof fullPath !== "string" || fullPath.length === 0) return "";
  return shell.openPath(fullPath);
});

ipcMain.handle("clipboard:writeText", async (_, text: string) => {
  if (typeof text === "string") clipboard.writeText(text);
});

ipcMain.handle(
  "dialog:openFile",
  async (_, opts?: { filters?: Electron.FileFilter[] }) => {
    if (!mainWindow) return null;
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ["openFile"],
      filters: opts?.filters,
    });
    return result.canceled ? null : result.filePaths[0];
  },
);

ipcMain.handle("app:getVersion", () => app.getVersion());

// ─── Application Menu ─────────────────────────────────────────────────────────

function buildMenu(): void {
  const sendToRenderer = (action: string) => () => {
    mainWindow?.webContents.send(`menu:${action}`);
  };

  const isMac = process.platform === "darwin";

  const template: MenuItemConstructorOptions[] = [
    // macOS app menu
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: "about" as const },
              { type: "separator" as const },
              { role: "services" as const },
              { type: "separator" as const },
              { role: "hide" as const },
              { role: "hideOthers" as const },
              { role: "unhide" as const },
              { type: "separator" as const },
              { role: "quit" as const },
            ],
          },
        ]
      : []),

    {
      label: "File",
      submenu: [
        {
          label: "New Project",
          accelerator: "CmdOrCtrl+N",
          click: sendToRenderer("newProject"),
        },
        {
          label: "Open Project…",
          accelerator: "CmdOrCtrl+O",
          click: sendToRenderer("openProject"),
        },
        { type: "separator" },
        {
          label: "Save",
          accelerator: "CmdOrCtrl+S",
          click: sendToRenderer("save"),
        },
        {
          label: "Export Project…",
          accelerator: "CmdOrCtrl+Shift+E",
          click: sendToRenderer("export"),
        },
        { type: "separator" },
        isMac ? { role: "close" as const } : { role: "quit" as const },
      ],
    },

    {
      label: "Edit",
      submenu: [
        { role: "undo" as const },
        { role: "redo" as const },
        { type: "separator" as const },
        { role: "cut" as const },
        { role: "copy" as const },
        { role: "paste" as const },
        { role: "selectAll" as const },
      ],
    },

    {
      label: "View",
      submenu: [
        { role: "reload" as const },
        { role: "forceReload" as const },
        { type: "separator" as const },
        { role: "resetZoom" as const },
        { role: "zoomIn" as const },
        { role: "zoomOut" as const },
        { type: "separator" as const },
        { role: "togglefullscreen" as const },
        {
          label: "Toggle Developer Tools",
          accelerator: isMac ? "Alt+Cmd+I" : "Ctrl+Shift+I",
          click: () => mainWindow?.webContents.toggleDevTools(),
        },
      ],
    },

    {
      label: "Run",
      submenu: [
        {
          label: "Run Project",
          accelerator: "F5",
          click: sendToRenderer("runProject"),
        },
        {
          label: "Run Current File",
          accelerator: "Shift+F5",
          click: sendToRenderer("runCurrentFile"),
        },
        {
          label: "Stop",
          accelerator: "CmdOrCtrl+.",
          click: sendToRenderer("stopExecution"),
        },
      ],
    },

    {
      label: "Help",
      submenu: [
        {
          label: "GitHub Repository",
          click: () => shell.openExternal("https://github.com/AnthonyNystrom/NuGenPyForge"),
        },
        {
          label: "Report an Issue",
          click: () => shell.openExternal("https://github.com/AnthonyNystrom/NuGenPyForge/issues/new"),
        },
        { type: "separator" },
        ...(!isMac ? [{ role: "about" as const }] : []),
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// ─── App Lifecycle ────────────────────────────────────────────────────────────

const ICON_PATH = path.join(__dirname, "../public/icon.png");

app.whenReady().then(async () => {
  // Populate the native About panel (App menu → About NuGenPyForge).
  app.setAboutPanelOptions({
    applicationName: "NuGenPyForge",
    applicationVersion: app.getVersion(),
    version: app.getVersion(),
    copyright: `© ${new Date().getFullYear()} NuGenPyForge`,
    iconPath: ICON_PATH,
  });

  buildMenu();
  await createWindow();

  // Set dock icon after window is ready — more reliable timing on macOS dev builds.
  if (process.platform === "darwin" && app.dock) {
    app.dock.setIcon(nativeImage.createFromPath(ICON_PATH));
  }

  app.on("activate", async () => {
    // macOS: re-create window when dock icon is clicked and no windows open
    if (BrowserWindow.getAllWindows().length === 0) {
      await createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  // On macOS keep the app in the dock unless explicitly quit.
  // Do NOT kill the server here — the user may click the dock icon to
  // re-open, which needs the server still running.
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// Kill the Next.js server when the app is truly quitting.
app.on("before-quit", () => {
  if (nextServer) {
    nextServer.kill();
    nextServer = null;
  }
});

} // end of gotTheLock block
