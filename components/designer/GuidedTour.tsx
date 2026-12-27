"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import ReactDOM from "react-dom";
import { X, ArrowRight, ArrowLeft, Sparkles } from "lucide-react";

const TOUR_STORAGE_KEY = "ngpf-tour-completed-v1";

export interface TourStep {
	/** CSS selector or `data-tour` attribute name to highlight. Empty string = centered, no target */
	target: string;
	title: string;
	body: string;
	/** Where to position the tooltip relative to the target */
	placement?: "top" | "bottom" | "left" | "right" | "center";
}

const STEPS: TourStep[] = [
	{
		target: "",
		placement: "center",
		title: "Welcome to NuGenPyForge",
		body:
			"Let's take a 30-second tour. Design Python GUIs visually, switch frameworks instantly, and ship desktop apps — all from one place. You can skip this anytime.",
	},
	{
		target: '[data-tour="widget-palette"]',
		placement: "right",
		title: "Widget Palette",
		body:
			"Drag any widget from here onto the canvas. Use the search box to find widgets by name across all 61 supported types.",
	},
	{
		target: '[data-tour="canvas"]',
		placement: "left",
		title: "Canvas",
		body:
			"Drop widgets here, drag to reposition, resize via the corner handles. Hold Alt (Option on a Mac) while dragging to bypass the grid snap.",
	},
	{
		target: '[data-tour="property-panel"]',
		placement: "left",
		title: "Property Panel",
		body:
			"Select any widget to edit its properties — colors, fonts, text, layout. Changes appear in the generated code immediately.",
	},
	{
		target: '[data-tour="code-preview"]',
		placement: "left",
		title: "Code Preview",
		body:
			"See the generated Python code update as you design. The currently selected framework is shown — switch frameworks in Project Settings.",
	},
	{
		target: '[data-tour="run-button"]',
		placement: "bottom",
		title: "Run Your App",
		body:
			"Press F5 (or click Run) to execute your project. Output appears in the bottom panel.",
	},
	{
		target: "",
		placement: "center",
		title: "You're All Set",
		body:
			"Try Browse Examples on the welcome screen to see multi-form apps for every framework. Press Ctrl+Shift+P anytime to open the command palette.",
	},
];

export function hasCompletedTour(): boolean {
	if (typeof window === "undefined") return true;
	try {
		return localStorage.getItem(TOUR_STORAGE_KEY) === "true";
	} catch {
		return true;
	}
}

export function markTourCompleted(): void {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(TOUR_STORAGE_KEY, "true");
	} catch {
		/* ignore quota errors */
	}
}

export function resetTourCompletion(): void {
	if (typeof window === "undefined") return;
	try {
		localStorage.removeItem(TOUR_STORAGE_KEY);
	} catch {
		/* ignore */
	}
}

interface GuidedTourProps {
	open: boolean;
	onClose: () => void;
}

interface ElementBox {
	top: number;
	left: number;
	width: number;
	height: number;
}

function getElementBox(selector: string): ElementBox | null {
	if (!selector) return null;
	const el = document.querySelector(selector);
	if (!el) return null;
	const rect = el.getBoundingClientRect();
	return {
		top: rect.top,
		left: rect.left,
		width: rect.width,
		height: rect.height,
	};
}

export function GuidedTour({ open, onClose }: GuidedTourProps) {
	const [stepIndex, setStepIndex] = useState(0);
	const [box, setBox] = useState<ElementBox | null>(null);
	const [mounted, setMounted] = useState(false);
	const recalcRef = useRef<number | null>(null);

	useEffect(() => {
		setMounted(true);
	}, []);

	const step = STEPS[stepIndex];

	const recalc = useCallback(() => {
		if (!step) {
			setBox(null);
			return;
		}
		setBox(getElementBox(step.target));
	}, [step]);

	useEffect(() => {
		if (!open) return;
		recalc();
		// Recalc on resize/scroll so the highlight follows the element
		const onResize = () => {
			if (recalcRef.current !== null) cancelAnimationFrame(recalcRef.current);
			recalcRef.current = requestAnimationFrame(recalc);
		};
		window.addEventListener("resize", onResize);
		window.addEventListener("scroll", onResize, true);
		return () => {
			window.removeEventListener("resize", onResize);
			window.removeEventListener("scroll", onResize, true);
			if (recalcRef.current !== null) cancelAnimationFrame(recalcRef.current);
		};
	}, [open, stepIndex, recalc]);

	const finish = useCallback(() => {
		markTourCompleted();
		setStepIndex(0);
		onClose();
	}, [onClose]);

	const next = useCallback(() => {
		if (stepIndex < STEPS.length - 1) {
			setStepIndex(stepIndex + 1);
		} else {
			finish();
		}
	}, [stepIndex, finish]);

	const prev = useCallback(() => {
		if (stepIndex > 0) setStepIndex(stepIndex - 1);
	}, [stepIndex]);

	useEffect(() => {
		if (!open) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") finish();
			else if (e.key === "ArrowRight") next();
			else if (e.key === "ArrowLeft") prev();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [open, next, prev, finish]);

	if (!open || !mounted || !step) return null;

	const placement = step.placement || "bottom";
	const isCenter = placement === "center" || !box;

	// Tooltip dimensions (approximate)
	const TOOLTIP_W = 360;
	const TOOLTIP_H = 200;
	const GAP = 16;

	let tooltipStyle: React.CSSProperties = {};
	if (isCenter) {
		tooltipStyle = {
			top: "50%",
			left: "50%",
			transform: "translate(-50%, -50%)",
		};
	} else if (box) {
		const center = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
		switch (placement) {
			case "top":
				tooltipStyle = {
					top: Math.max(8, box.top - TOOLTIP_H - GAP),
					left: Math.max(8, Math.min(window.innerWidth - TOOLTIP_W - 8, center.x - TOOLTIP_W / 2)),
				};
				break;
			case "bottom":
				tooltipStyle = {
					top: Math.min(window.innerHeight - TOOLTIP_H - 8, box.top + box.height + GAP),
					left: Math.max(8, Math.min(window.innerWidth - TOOLTIP_W - 8, center.x - TOOLTIP_W / 2)),
				};
				break;
			case "left":
				tooltipStyle = {
					top: Math.max(8, Math.min(window.innerHeight - TOOLTIP_H - 8, center.y - TOOLTIP_H / 2)),
					left: Math.max(8, box.left - TOOLTIP_W - GAP),
				};
				break;
			case "right":
				tooltipStyle = {
					top: Math.max(8, Math.min(window.innerHeight - TOOLTIP_H - 8, center.y - TOOLTIP_H / 2)),
					left: Math.min(window.innerWidth - TOOLTIP_W - 8, box.left + box.width + GAP),
				};
				break;
		}
	}

	return ReactDOM.createPortal(
		<div className="fixed inset-0 z-[10000] pointer-events-none">
			{/* Dimmed backdrop with cutout */}
			<svg
				className="absolute inset-0 w-full h-full pointer-events-auto"
				onClick={finish}
				style={{ cursor: "pointer" }}
			>
				<defs>
					<mask id="tour-mask">
						<rect width="100%" height="100%" fill="white" />
						{box && (
							<rect
								x={box.left - 6}
								y={box.top - 6}
								width={box.width + 12}
								height={box.height + 12}
								rx={8}
								fill="black"
							/>
						)}
					</mask>
				</defs>
				<rect width="100%" height="100%" fill="rgba(0,0,0,0.55)" mask="url(#tour-mask)" />
			</svg>

			{/* Highlight ring around target */}
			{box && (
				<div
					className="absolute pointer-events-none"
					style={{
						top: box.top - 6,
						left: box.left - 6,
						width: box.width + 12,
						height: box.height + 12,
						borderRadius: 8,
						boxShadow: "0 0 0 2px rgba(59, 130, 246, 0.9), 0 0 0 8px rgba(59, 130, 246, 0.25)",
						transition: "all 200ms ease",
					}}
				/>
			)}

			{/* Tooltip */}
			<div
				className="absolute pointer-events-auto bg-surface border border-border rounded-xl shadow-2xl p-5"
				style={{ width: TOOLTIP_W, ...tooltipStyle }}
			>
				<div className="flex items-start gap-3 mb-3">
					<div className="w-9 h-9 rounded-lg bg-python-blue/15 flex items-center justify-center shrink-0">
						<Sparkles className="w-5 h-5 text-python-blue" />
					</div>
					<div className="flex-1 min-w-0">
						<div className="text-xs font-semibold text-foreground-muted uppercase tracking-wide">
							Step {stepIndex + 1} of {STEPS.length}
						</div>
						<h3 className="text-base font-bold text-foreground mt-0.5">{step.title}</h3>
					</div>
					<button
						type="button"
						onClick={finish}
						className="p-1 rounded hover:bg-surface-hover text-foreground-muted"
						title="Skip tour"
						aria-label="Skip tour"
					>
						<X className="w-4 h-4" />
					</button>
				</div>

				<p className="text-sm text-foreground leading-relaxed mb-4">{step.body}</p>

				{/* Progress dots */}
				<div className="flex items-center gap-1.5 mb-4">
					{STEPS.map((_, i) => (
						<div
							key={i}
							className={`h-1.5 rounded-full transition-all ${
								i === stepIndex
									? "w-6 bg-python-blue"
									: i < stepIndex
									? "w-1.5 bg-python-blue/60"
									: "w-1.5 bg-border"
							}`}
						/>
					))}
				</div>

				<div className="flex items-center justify-between gap-2">
					<button
						type="button"
						onClick={finish}
						className="text-xs text-foreground-muted hover:text-foreground transition-colors"
					>
						Skip tour
					</button>
					<div className="flex items-center gap-2">
						{stepIndex > 0 && (
							<button
								type="button"
								onClick={prev}
								className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-md bg-surface-hover hover:bg-surface-active text-foreground transition-colors"
							>
								<ArrowLeft className="w-3 h-3" />
								Back
							</button>
						)}
						<button
							type="button"
							onClick={next}
							className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-md bg-python-blue text-white hover:bg-python-blue/90 transition-colors font-medium"
						>
							{stepIndex === STEPS.length - 1 ? "Finish" : "Next"}
							{stepIndex < STEPS.length - 1 && <ArrowRight className="w-3 h-3" />}
						</button>
					</div>
				</div>
			</div>
		</div>,
		document.body,
	);
}
