/** @type {import('electron-builder').Configuration} */
module.exports = {
  appId: "com.nugenpyforge.app",
  productName: "NuGenPyForge",
  copyright: "Copyright © 2026",

  directories: {
    output: "dist",
    buildResources: "build",
  },

  // Only include the compiled Electron code in the asar archive.
  // The Next.js standalone server is placed in extraResources (outside the
  // asar) because child_process.spawn() cannot execute scripts from inside
  // an asar file.
  files: [
    // Compiled Electron main + preload + splash screen HTML
    "electron-dist/**/*",
    // Window icon. The server has its own copy of public/.
    "public/icon.png",
    // Data files (settings)
    "data/**/*",
    "package.json",
    // Exclude everything else
    "!node_modules",
    "!app",
    "!lib",
    "!components",
    "!scripts",
    "!electron",
    "!build",
    "!.claude",
    "!.ruff_cache",
    "!.next",
    "!standalone-pkg",
    "!**/*.ts",
    "!**/*.tsx",
    "!**/*.map",
  ],

  // Place the Next.js standalone server outside the asar archive so that
  // child_process.spawn() can execute server.js.  extraResources are placed
  // in the app's Resources/ directory (alongside app.asar).
  //
  // We use standalone-pkg/ which is prepared by the "prepare:standalone"
  // script — it contains only server.js, deps/, .next/, and public/.
  // The full .next/standalone/ is ~4.5GB because Next.js copies the entire
  // project root; the cleaned version is ~60MB.
  //
  // Its modules are in deps/ and get their real name back here: electron-builder
  // leaves out any top-level folder called node_modules.
  extraResources: [
    { from: "standalone-pkg", to: "standalone", filter: ["**/*", "!deps{,/**/*}"] },
    { from: "standalone-pkg/deps", to: "standalone/node_modules" },
  ],
  afterPack: "scripts/verify-packed-app.js",

  mac: {
    target: [
      { target: "dmg", arch: ["arm64", "x64"] },
      { target: "zip", arch: ["arm64", "x64"] },
    ],
    icon: "public/icon.icns",
    category: "public.app-category.developer-tools",
    // Code signing & notarization — activates automatically when these
    // env vars are set at build time:
    //   CSC_NAME          — Developer ID Application certificate name
    //   APPLE_ID          — Apple ID email
    //   APPLE_APP_SPECIFIC_PASSWORD — app-specific password from appleid.apple.com
    //   APPLE_TEAM_ID     — 10-character team ID
    // Without these vars, electron-builder skips signing (app works as unsigned).
    hardenedRuntime: true,
    entitlements: "electron/entitlements.mac.plist",
    entitlementsInherit: "electron/entitlements.mac.inherit.plist",
    gatekeeperAssess: false,
    // Without credentials the build is unsigned instead of failing.
    notarize: Boolean(process.env.APPLE_ID && process.env.APPLE_APP_SPECIFIC_PASSWORD && process.env.APPLE_TEAM_ID),
  },

  win: {
    target: [
      { target: "nsis", arch: ["x64"] },
      { target: "portable", arch: ["x64"] },
    ],
    icon: "public/icon.png",
  },

  linux: {
    target: [
      { target: "AppImage", arch: ["x64", "arm64"] },
      { target: "deb", arch: ["x64", "arm64"] },
      { target: "rpm", arch: ["x64", "arm64"] },
    ],
    icon: "public/icon.png",
    category: "Development",
    synopsis: "Python GUI IDE",
    description: "Design visually, code professionally, run instantly. A browser-based Python GUI IDE supporting tkinter, customtkinter, PyQt5, Kivy, Toga, and wxPython.",
  },

  nsis: {
    oneClick: false,
    allowToChangeInstallationDirectory: true,
    createDesktopShortcut: true,
    createStartMenuShortcut: true,
  },

  dmg: {
    contents: [
      { x: 130, y: 220 },
      { x: 410, y: 220, type: "link", path: "/Applications" },
    ],
    window: { width: 540, height: 380 },
  },
};
