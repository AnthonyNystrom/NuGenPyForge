import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
	output: "standalone",
	agentRules: false, // don't write an AGENTS.md into the repository on `next dev`
	// API routes open paths that are only known at run time, so file tracing would
	// otherwise copy the whole repository, old installers included, into the output.
	// These patterns also match inside node_modules: "dist/**" would remove Next itself.
	outputFileTracingExcludes: {
		"/**": [
			"./.git/**",
			"./dist/NuGenPyForge*",
			"./dist/nugenpyforge*",
			"./dist/__snap*/**",
			"./dist/*-unpacked/**",
			"./dist/mac*/**",
			"./electron-dist/**",
			"./standalone-pkg/**",
		],
	},
	experimental: {
		agentUpgrade: false, // the same for its upgrade reminders
		// Running a project sends its images and fonts along. With proxy.ts in
		// place, Next cuts requests off at 10 MB unless told otherwise.
		proxyClientMaxBodySize: "500mb",
	},
	// Disable Next.js image optimization — no CDN in Electron desktop app
	images: { unoptimized: true },
	turbopack: {
		root: path.resolve(__dirname),
	},
};

export default nextConfig;
