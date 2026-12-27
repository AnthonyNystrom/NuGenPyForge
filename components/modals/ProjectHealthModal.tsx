"use client";

import React, { useMemo, useState } from "react";
import { useCloseOnEscape } from "@/lib/useCloseOnEscape";
import {
	X,
	Activity,
	AlertCircle,
	AlertTriangle,
	Info,
	CheckCircle,
	RefreshCw,
} from "lucide-react";
import { useProjectStore } from "@/lib/stores/projectStore";
import { useWidgetStore } from "@/lib/stores/widgetStore";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import {
	analyzeProject,
	summarizeReport,
	type HealthReport,
	type IssueSeverity,
} from "@/lib/projectHealth";
import type { Widget } from "@/lib/types";

interface ProjectHealthModalProps {
	isOpen: boolean;
	onClose: () => void;
}

const SEVERITY_META: Record<
	IssueSeverity,
	{ icon: React.ElementType; color: string; bg: string; label: string }
> = {
	error: {
		icon: AlertCircle,
		color: "#ef4444",
		bg: "rgba(239, 68, 68, 0.1)",
		label: "Error",
	},
	warning: {
		icon: AlertTriangle,
		color: "#f59e0b",
		bg: "rgba(245, 158, 11, 0.1)",
		label: "Warning",
	},
	info: {
		icon: Info,
		color: "#3b82f6",
		bg: "rgba(59, 130, 246, 0.1)",
		label: "Info",
	},
};

export function ProjectHealthModal({ isOpen, onClose }: ProjectHealthModalProps) {
	const { currentProject, activeFormId } = useProjectStore();
	const { widgets: activeWidgets } = useWidgetStore();
	const { nodes } = useFileSystemStore();

	const [filter, setFilter] = useState<"all" | IssueSeverity>("all");
	const [refreshTick, setRefreshTick] = useState(0);

	const report: HealthReport = useMemo(() => {
		// Build form snapshots from project + filesystem widget JSON
		const forms = currentProject.forms || [];
		const formSnapshots = forms.map((form) => {
			// Active form widgets come from the widget store; others come from filesystem JSON
			if (form.id === activeFormId) {
				return { form, widgets: activeWidgets };
			}
			// Look for .ngpf/<FormName>.json
			const node = Object.values(nodes).find(
				(n) => n.type === "file" && n.name === `${form.name}.json`,
			);
			let widgets: Widget[] = [];
			if (node?.content) {
				try {
					const parsed = JSON.parse(node.content);
					if (Array.isArray(parsed.widgets)) widgets = parsed.widgets;
				} catch {
					/* ignore parse error */
				}
			}
			return { form, widgets };
		});

		// Build .py file snapshot for line count
		const files: Record<string, string> = {};
		for (const node of Object.values(nodes)) {
			if (node.type === "file" && node.name.endsWith(".py") && node.content) {
				files[node.name] = node.content;
			}
		}

		return analyzeProject({
			framework: currentProject.framework,
			forms: formSnapshots,
			files,
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [currentProject, activeFormId, activeWidgets, nodes, refreshTick]);

	const filteredIssues = useMemo(() => {
		if (filter === "all") return report.issues;
		return report.issues.filter((i) => i.severity === filter);
	}, [report.issues, filter]);

	useCloseOnEscape(isOpen, onClose);

	if (!isOpen) return null;

	const noIssues = report.issues.length === 0;

	return (
		<div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
			<div className="bg-background border border-border rounded-xl shadow-2xl w-[90vw] max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
				{/* Header */}
				<div className="flex items-center justify-between px-6 py-4 border-b border-border">
					<div className="flex items-center gap-3">
						<div className="w-10 h-10 rounded-lg bg-python-blue/10 flex items-center justify-center">
							<Activity className="w-5 h-5 text-python-blue" />
						</div>
						<div>
							<h2 className="text-xl font-bold text-foreground">Project Health</h2>
							<p className="text-sm text-foreground-muted">{summarizeReport(report)}</p>
						</div>
					</div>
					<div className="flex items-center gap-2">
						<button
							onClick={() => setRefreshTick((n) => n + 1)}
							className="p-2 rounded-lg hover:bg-surface-hover transition-colors text-foreground-muted"
							title="Re-scan"
						>
							<RefreshCw className="w-4 h-4" />
						</button>
						<button
							onClick={onClose}
							className="p-2 rounded-lg hover:bg-surface-hover transition-colors text-foreground-muted"
						>
							<X className="w-5 h-5" />
						</button>
					</div>
				</div>

				{/* Stats grid */}
				<div className="px-6 py-4 border-b border-border grid grid-cols-2 md:grid-cols-4 gap-3">
					<StatCard label="Forms" value={report.stats.totalForms} />
					<StatCard label="Widgets" value={report.stats.totalWidgets} />
					<StatCard label="Event Handlers" value={report.stats.totalEventHandlers} />
					<StatCard label="Lines of Code" value={report.stats.totalLinesOfCode} />
				</div>

				{/* Filter tabs */}
				<div className="px-6 py-3 border-b border-border flex items-center gap-2">
					<FilterPill
						label="All"
						count={report.issues.length}
						active={filter === "all"}
						onClick={() => setFilter("all")}
					/>
					<FilterPill
						label="Errors"
						count={report.stats.errors}
						active={filter === "error"}
						color={SEVERITY_META.error.color}
						onClick={() => setFilter("error")}
					/>
					<FilterPill
						label="Warnings"
						count={report.stats.warnings}
						active={filter === "warning"}
						color={SEVERITY_META.warning.color}
						onClick={() => setFilter("warning")}
					/>
					<FilterPill
						label="Info"
						count={report.stats.infos}
						active={filter === "info"}
						color={SEVERITY_META.info.color}
						onClick={() => setFilter("info")}
					/>
				</div>

				{/* Issues list */}
				<div className="flex-1 overflow-auto p-6">
					{noIssues ? (
						<div className="flex flex-col items-center justify-center py-12 text-center">
							<div className="w-14 h-14 rounded-full bg-emerald-500/10 flex items-center justify-center mb-4">
								<CheckCircle className="w-7 h-7 text-emerald-500" />
							</div>
							<h3 className="text-lg font-semibold text-foreground">All clear</h3>
							<p className="text-sm text-foreground-muted mt-1">
								No issues found in this project.
							</p>
						</div>
					) : filteredIssues.length === 0 ? (
						<div className="text-center py-12 text-sm text-foreground-muted">
							No issues match the current filter.
						</div>
					) : (
						<div className="space-y-2">
							{filteredIssues.map((issue) => {
								const meta = SEVERITY_META[issue.severity];
								const Icon = meta.icon;
								return (
									<div
										key={issue.id}
										className="flex gap-3 p-3 bg-surface border border-border rounded-lg hover:border-python-blue/40 transition-colors"
									>
										<div
											className="w-8 h-8 rounded-md flex items-center justify-center shrink-0"
											style={{ background: meta.bg }}
										>
											<Icon className="w-4 h-4" style={{ color: meta.color }} />
										</div>
										<div className="flex-1 min-w-0">
											<div className="flex items-center gap-2 mb-1">
												<h4 className="text-sm font-semibold text-foreground">
													{issue.title}
												</h4>
												{issue.context && (
													<span className="text-[10px] uppercase tracking-wide bg-surface-active text-foreground-muted px-1.5 py-0.5 rounded">
														{issue.context}
													</span>
												)}
											</div>
											<p className="text-xs text-foreground-muted leading-relaxed">
												{issue.detail}
											</p>
											{issue.suggestion && (
												<p className="text-xs text-python-blue mt-1.5">
													→ {issue.suggestion}
												</p>
											)}
										</div>
									</div>
								);
							})}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}

function StatCard({ label, value }: { label: string; value: number }) {
	return (
		<div className="bg-surface border border-border rounded-lg p-3">
			<div className="text-2xl font-bold text-foreground">{value}</div>
			<div className="text-xs text-foreground-muted uppercase tracking-wide mt-0.5">
				{label}
			</div>
		</div>
	);
}

function FilterPill({
	label,
	count,
	active,
	color,
	onClick,
}: {
	label: string;
	count: number;
	active: boolean;
	color?: string;
	onClick: () => void;
}) {
	return (
		<button
			onClick={onClick}
			className={`px-3 py-1 text-xs rounded-full transition-colors flex items-center gap-1.5 ${
				active
					? "bg-python-blue text-white"
					: "bg-surface-hover text-foreground-muted hover:bg-surface-active"
			}`}
		>
			{color && !active && (
				<span
					className="w-1.5 h-1.5 rounded-full"
					style={{ background: color }}
				/>
			)}
			{label}
			<span
				className={`text-[10px] px-1.5 py-0.5 rounded-full ${
					active ? "bg-white/20" : "bg-background"
				}`}
			>
				{count}
			</span>
		</button>
	);
}
