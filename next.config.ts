import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
	output: "standalone",
	// Disable Next.js image optimization — no CDN in Electron desktop app
	images: { unoptimized: true },
	turbopack: {
		root: path.resolve(__dirname),
	},
};

export default nextConfig;
