"use client";

import React from "react";
import { FileCode, Package, Terminal } from "lucide-react";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import { useProjectStore } from "@/lib/stores/projectStore";
import { useExecutionStore } from "@/lib/stores/executionStore";

export function StatusBar() {
	const { activeFileId, nodes } = useFileSystemStore();
	const { currentProject } = useProjectStore();
	const { selectedEnvironment } = useExecutionStore();

	const activeNode = activeFileId ? nodes[activeFileId] : null;

	// Get file info
	const fileName = activeNode?.name || "No file open";
	const getFileType = (name: string | undefined): string => {
		if (!name) return "";
		const ext = name.split(".").pop()?.toLowerCase();
		if (name.endsWith(".ngpf")) return `Designer: ${name.replace(".ngpf", "")}`;
		if (ext === "py") return "Python";
		if (ext === "json") return "JSON";
		if (ext === "yaml" || ext === "yml") return "YAML";
		if (ext === "toml") return "TOML";
		if (ext === "md" || ext === "markdown") return "Markdown";
		if (ext === "txt") return "Text";
		if (ext === "xml") return "XML";
		if (ext === "html" || ext === "htm") return "HTML";
		if (ext === "css" || ext === "scss") return "CSS";
		if (ext === "js" || ext === "jsx") return "JavaScript";
		if (ext === "ts" || ext === "tsx") return "TypeScript";
		if (ext === "ini" || ext === "cfg") return "Config";
		// Image formats
		if (ext === "png") return "PNG Image";
		if (ext === "jpg" || ext === "jpeg") return "JPEG Image";
		if (ext === "gif") return "GIF Image";
		if (ext === "svg") return "SVG Image";
		if (ext === "webp") return "WebP Image";
		if (ext === "bmp") return "BMP Image";
		if (ext === "ico") return "Icon";
		// Font formats
		if (ext === "ttf") return "TrueType Font";
		if (ext === "otf") return "OpenType Font";
		if (ext === "woff" || ext === "woff2") return "Web Font";
		// Other binary
		if (ext === "pdf") return "PDF";
		if (ext === "zip" || ext === "gz" || ext === "tar") return "Archive";
		return "File";
	};
	const fileType = getFileType(activeNode?.name);

	// Count lines in active file
	const lineCount = activeNode?.content
		? activeNode.content.split("\n").length
		: 0;

	return (
		<div className="flex items-center justify-between px-3 py-1 bg-surface border-t border-border text-xs text-foreground-muted">
			{/* Left section */}
			<div className="flex items-center gap-4">
				{/* Current file */}
				<div className="flex items-center gap-1.5">
					<FileCode className="w-3.5 h-3.5" />
					<span className="font-medium">{fileName}</span>
					{fileType && (
						<span className="px-1.5 py-0.5 bg-surface-hover rounded text-[10px]">
							{fileType}
						</span>
					)}
				</div>

				{/* Line count */}
				{lineCount > 0 && (
					<div className="flex items-center gap-1">
						<span>{lineCount} lines</span>
					</div>
				)}
			</div>

			{/* Right section */}
			<div className="flex items-center gap-4">
				{/* Framework */}
				<div className="flex items-center gap-1.5">
					<Package className="w-3.5 h-3.5" />
					<span className="capitalize">{currentProject.framework}</span>
				</div>

				{/* Python environment */}
				<div className="flex items-center gap-1.5">
					<Terminal className="w-3.5 h-3.5" />
					<span>
						{selectedEnvironment?.name || "No environment selected"}
					</span>
				</div>
			</div>
		</div>
	);
}
