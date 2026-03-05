#!/usr/bin/env node
// prepare-standalone.js
// Copies only the essential files from .next/standalone into .next/standalone-pkg.
// Next.js standalone output includes the entire project root (dist/, electron/,
// node_modules/, etc.) which bloats the Electron bundle.  We only need:
//   - server.js (the entry point)
//   - node_modules/ (minimal deps bundled by Next.js)
//   - .next/ (compiled pages and server code)
//   - public/ (static assets)

const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "..", ".next", "standalone");
const DEST = path.join(__dirname, "..", "standalone-pkg");

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.copyFileSync(src, dest);
  }
}

// Clean previous output
if (fs.existsSync(DEST)) {
  fs.rmSync(DEST, { recursive: true, force: true });
}
fs.mkdirSync(DEST, { recursive: true });

// Copy server.js
fs.copyFileSync(path.join(SRC, "server.js"), path.join(DEST, "server.js"));

// Copy package.json if present
const pkgJson = path.join(SRC, "package.json");
if (fs.existsSync(pkgJson)) {
  fs.copyFileSync(pkgJson, path.join(DEST, "package.json"));
}

// Copy node_modules/ — renamed to "deps" to prevent electron-builder from
// stripping it (it has special handling that skips node_modules directories).
const nodeModules = path.join(SRC, "node_modules");
if (fs.existsSync(nodeModules)) {
  copyRecursive(nodeModules, path.join(DEST, "deps"));
}

// Copy .next/ (compiled server code)
const dotNext = path.join(SRC, ".next");
if (fs.existsSync(dotNext)) {
  copyRecursive(dotNext, path.join(DEST, ".next"));
}

// Copy .next/static from the main build into standalone-pkg
const staticDir = path.join(__dirname, "..", ".next", "static");
const destStatic = path.join(DEST, ".next", "static");
if (fs.existsSync(staticDir) && !fs.existsSync(destStatic)) {
  copyRecursive(staticDir, destStatic);
}

// Copy public/ assets
const publicDir = path.join(__dirname, "..", "public");
if (fs.existsSync(publicDir)) {
  copyRecursive(publicDir, path.join(DEST, "public"));
}

// Create a node_modules symlink pointing to deps/ so that Node.js module
// resolution works at runtime.  This is done at build time so we don't need
// write access to the app bundle at runtime.
//
// On Windows, directory symlinks require admin privileges or Developer Mode.
// Use a junction instead — it works without special privileges and is
// functionally identical for local paths.
const nodeModulesLink = path.join(DEST, "node_modules");
if (!fs.existsSync(nodeModulesLink)) {
  try {
    if (process.platform === "win32") {
      // Junction requires an absolute target path
      fs.symlinkSync(path.resolve(path.join(DEST, "deps")), nodeModulesLink, "junction");
    } else {
      fs.symlinkSync("deps", nodeModulesLink, "dir");
    }
    console.log("[prepare:standalone] Created node_modules -> deps symlink");
  } catch (e) {
    console.warn("[prepare:standalone] Symlink failed, runtime fallback will handle it:", e.message);
  }
}

// Report size
const { execSync } = require("child_process");
try {
  const sizeCmd = process.platform === "win32"
    ? `powershell -command "(Get-ChildItem -Recurse '${DEST}' | Measure-Object -Property Length -Sum).Sum / 1MB"`
    : `du -sh "${DEST}"`;
  const size = execSync(sizeCmd).toString().trim();
  const label = process.platform === "win32" ? `${Math.round(parseFloat(size))}M\t${DEST}` : size;
  console.log(`[prepare:standalone] Created standalone-pkg: ${label}`);
} catch {
  console.log(`[prepare:standalone] Created standalone-pkg at: ${DEST}`);
}
