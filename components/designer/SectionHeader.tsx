"use client";

import React from "react";
import { ChevronDown, ChevronRight, SquareArrowOutUpRight } from "lucide-react";
import { usePanelPopoutStore, PanelId } from "@/lib/stores/panelPopoutStore";

interface SectionHeaderProps {
	label: string;
	panelId: PanelId;
	isOpen: boolean;
	onToggle: () => void;
}

export function SectionHeader({ label, panelId, isOpen, onToggle }: SectionHeaderProps) {
	const popOut = usePanelPopoutStore((s) => s.popOut);

	return (
		<div
			role="button"
			tabIndex={0}
			onClick={onToggle}
			onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(); } }}
			className="flex items-center justify-between px-3 py-2 hover:bg-surface-hover transition-colors w-full cursor-pointer"
		>
			<span className="text-xs font-semibold text-foreground-muted uppercase tracking-wide">
				{label}
			</span>
			<div className="flex items-center gap-1">
				<button
					type="button"
					aria-label="Pop out panel"
					onClick={(e) => {
						e.stopPropagation();
						popOut(panelId);
					}}
					title="Pop out panel"
					className="p-0.5 rounded hover:bg-surface-active text-foreground-muted hover:text-foreground transition-colors"
				>
					<SquareArrowOutUpRight className="w-3 h-3" />
				</button>
				{isOpen ? (
					<ChevronDown className="w-3.5 h-3.5 text-foreground-muted" />
				) : (
					<ChevronRight className="w-3.5 h-3.5 text-foreground-muted" />
				)}
			</div>
		</div>
	);
}
