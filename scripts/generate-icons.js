#!/usr/bin/env node
/**
 * Generates all icon formats for NuGenPyForge from public/icon.svg.
 *
 * Outputs:
 *   public/icon.png   – 512×512 PNG  (Electron dev + Linux)
 *   public/icon.icns  – macOS bundle  (Electron production)
 *   public/icon.ico   – Windows       (Electron production)
 *   app/favicon.ico   – Web favicon
 *
 * Requires: sharp (already in devDependencies), macOS iconutil (built-in)
 */

const sharp = require("sharp");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const SVG_PATH = path.join(ROOT, "public", "icon.svg");
const svgBuffer = fs.readFileSync(SVG_PATH);

// ─── helpers ──────────────────────────────────────────────────────────────────

async function renderPng(size) {
  return sharp(svgBuffer).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
}

async function writePng(size, dest) {
  const buf = await renderPng(size);
  fs.writeFileSync(dest, buf);
  console.log(`  wrote ${dest} (${size}×${size})`);
  return buf;
}

// Minimal ICO encoder — embeds one or more PNG images.
// ICO format: 6-byte header + 16-byte dir per image + PNG data.
function buildIco(pngBuffers) {
  const count = pngBuffers.length;
  const headerSize = 6 + count * 16;
  const parts = [Buffer.alloc(headerSize)];
  const header = parts[0];

  // File header
  header.writeUInt16LE(0, 0);     // reserved
  header.writeUInt16LE(1, 2);     // type: ICO
  header.writeUInt16LE(count, 4); // count

  let offset = headerSize;
  pngBuffers.forEach((png, i) => {
    // For ICO, width/height 0 means 256
    const w = Math.min(png._icoWidth || 256, 255) || 0;
    const h = Math.min(png._icoHeight || 256, 255) || 0;
    const base = 6 + i * 16;
    header.writeUInt8(w, base);            // width (0 = 256)
    header.writeUInt8(h, base + 1);        // height
    header.writeUInt8(0, base + 2);        // colour count
    header.writeUInt8(0, base + 3);        // reserved
    header.writeUInt16LE(1, base + 4);     // planes
    header.writeUInt16LE(32, base + 6);    // bit count
    header.writeUInt32LE(png.length, base + 8);  // bytes in resource
    header.writeUInt32LE(offset, base + 12);     // offset
    offset += png.length;
    parts.push(png);
  });

  return Buffer.concat(parts);
}

// ─── main ─────────────────────────────────────────────────────────────────────

(async () => {
  console.log("Generating NuGenPyForge icons from public/icon.svg …\n");

  // 1. icon.png (512×512) — Electron dev + Linux
  await writePng(512, path.join(ROOT, "public", "icon.png"));

  // 2. icon.icns — macOS production build
  if (process.platform === "darwin") {
    const iconsetDir = path.join(ROOT, "public", "icon.iconset");
    fs.mkdirSync(iconsetDir, { recursive: true });

    const iconsetSizes = [
      { file: "icon_16x16.png",      size: 16  },
      { file: "icon_16x16@2x.png",   size: 32  },
      { file: "icon_32x32.png",      size: 32  },
      { file: "icon_32x32@2x.png",   size: 64  },
      { file: "icon_128x128.png",    size: 128 },
      { file: "icon_128x128@2x.png", size: 256 },
      { file: "icon_256x256.png",    size: 256 },
      { file: "icon_256x256@2x.png", size: 512 },
      { file: "icon_512x512.png",    size: 512 },
      { file: "icon_512x512@2x.png", size: 1024},
    ];

    for (const { file, size } of iconsetSizes) {
      await writePng(size, path.join(iconsetDir, file));
    }

    const icnsPath = path.join(ROOT, "public", "icon.icns");
    execSync(`iconutil -c icns "${iconsetDir}" -o "${icnsPath}"`);
    console.log(`  wrote ${icnsPath}`);

    // Clean up iconset directory
    fs.rmSync(iconsetDir, { recursive: true });
  } else {
    console.log("  skipped icon.icns (not macOS)");
  }

  // 3. icon.ico — Windows (256×256 + 48×48 + 32×32 + 16×16 embedded PNGs)
  const icoPngs = await Promise.all(
    [256, 48, 32, 16].map(async (s) => {
      const buf = await renderPng(s);
      buf._icoWidth = s;
      buf._icoHeight = s;
      return buf;
    })
  );
  const icoBuffer = buildIco(icoPngs);
  fs.writeFileSync(path.join(ROOT, "public", "icon.ico"), icoBuffer);
  console.log(`  wrote public/icon.ico`);

  // 4. app/favicon.ico — use 32×32 + 16×16 embedded PNGs
  const faviconPngs = await Promise.all(
    [32, 16].map(async (s) => {
      const buf = await renderPng(s);
      buf._icoWidth = s;
      buf._icoHeight = s;
      return buf;
    })
  );
  const faviconBuffer = buildIco(faviconPngs);
  fs.writeFileSync(path.join(ROOT, "app", "favicon.ico"), faviconBuffer);
  console.log(`  wrote app/favicon.ico`);

  console.log("\nAll icons generated successfully.");
})();
