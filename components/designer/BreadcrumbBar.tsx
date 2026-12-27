"use client";

import React, { useMemo, useState } from "react";
import {
	ChevronRight,
	Folder,
	HardDrive,
	Copy,
	Check,
} from "lucide-react";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import { useProjectStore } from "@/lib/stores/projectStore";
import { getRelativePath } from "@/lib/fileSystemAccess";

interface BreadcrumbSegment {
	id: string;
	name: string;
	type: "file" | "folder";
}

export function BreadcrumbBar() {
	const { activeFileId, nodes, openFile } = useFileSystemStore();
	const directoryName = useProjectStore((s) => s.directoryName);
	const [copied, setCopied] = useState(false);

	const segments = useMemo(() => {
		if (!activeFileId || !nodes[activeFileId]) return [];
		const result: BreadcrumbSegment[] = [];
		let current: typeof nodes[string] | undefined = nodes[activeFileId];
		while (current) {
			result.unshift({ id: current.id, name: current.name, type: current.type });
			current = current.parentId ? nodes[current.parentId] : undefined;
		}
		return result;
	}, [activeFileId, nodes]);

	if (segments.length === 0) return null;

	const virtualPath = activeFileId ? nodes[activeFileId]?.path || "" : "";
	const fullPath = directoryName
		? `${directoryName}/${getRelativePath(virtualPath)}`
		: virtualPath;

	const handleSegmentClick = (segment: BreadcrumbSegment) => {
		if (segment.type === "file") {
			openFile(segment.id);
		}
	};

	const handleCopyPath = () => {
		navigator.clipboard.writeText(fullPath);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	return (
		<div className="flex items-center px-3 py-1 bg-background border-b border-border text-xs overflow-hidden shrink-0">
			{/* Disk indicator */}
			{directoryName && (
				<>
					<HardDrive className="w-3 h-3 text-foreground-muted shrink-0 mr-1" />
					<span className="text-foreground-muted truncate max-w-[120px] mr-1.5">
						{directoryName}
					</span>
					<span className="text-foreground-muted mr-1.5 shrink-0">|</span>
				</>
			)}

			{/* Breadcrumb segments */}
			<div className="flex items-center overflow-hidden min-w-0">
				{segments.map((seg: BreadcrumbSegment, i: number) => (
					<React.Fragment key={seg.id}>
						{i > 0 && (
							<ChevronRight className="w-3 h-3 text-foreground-muted mx-0.5 shrink-0" />
						)}
						<button
							className={`hover:text-foreground hover:bg-surface-hover px-1 py-0.5 rounded truncate max-w-[160px] transition-colors ${
								i === segments.length - 1
									? "text-foreground font-medium"
									: "text-foreground-muted"
							}`}
							onClick={() => handleSegmentClick(seg)}
							title={seg.name}
						>
							{i === 0 && (
								<Folder className="w-3 h-3 inline-block mr-1 -mt-px text-python-yellow" />
							)}
							{seg.name}
						</button>
					</React.Fragment>
				))}
			</div>

			{/* Copy path button */}
			<button
				onClick={handleCopyPath}
				className="ml-auto p-1 hover:bg-surface-hover rounded transition-colors shrink-0"
				title="Copy full path"
			>
				{copied ? (
					<Check className="w-3 h-3 text-green-500" />
				) : (
					<Copy className="w-3 h-3 text-foreground-muted" />
				)}
			</button>
		</div>
	);
}
