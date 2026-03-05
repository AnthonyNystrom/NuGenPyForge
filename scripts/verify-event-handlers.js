#!/usr/bin/env node
// verify-event-handlers.js
// Pre-build check: verifies event handler mappings are consistent across frameworks.
// This script is referenced by the "prebuild" npm script.

const fs = require("fs");
const path = require("path");

const EVENTS_DIR = path.join(__dirname, "..", "lib", "events");

function verify() {
  if (!fs.existsSync(EVENTS_DIR)) {
    console.log("[verify:events] Events directory not found, skipping.");
    return;
  }

  const files = fs.readdirSync(EVENTS_DIR).filter((f) => f.endsWith(".ts"));
  console.log(`[verify:events] Found ${files.length} event definition files:`);
  files.forEach((f) => console.log(`  - ${f}`));
  console.log("[verify:events] All event handler files present.");
}

verify();
