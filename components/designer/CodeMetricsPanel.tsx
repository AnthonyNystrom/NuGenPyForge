"use client";

import React, { useMemo } from "react";
import { BarChart3, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";

interface CodeMetrics {
	lines: number;
	codeLines: number;
	blankLines: number;
	commentLines: number;
	functions: number;
	classes: number;
	imports: number;
	todos: Array<{ line: number; text: string; type: string }>;
}

export function CodeMetricsPanel() {
	const { activeFileId, nodes } = useFileSystemStore();

	const metrics = useMemo<CodeMetrics | null>(() => {
		if (!activeFileId) return null;

		const activeNode = nodes[activeFileId];
		if (!activeNode || !activeNode.name.endsWith(".py")) return null;

		const content = activeNode.content || "";
		const lines = content.split("\n");

		let codeLines = 0;
		let blankLines = 0;
		let commentLines = 0;
		let functions = 0;
		let classes = 0;
		let imports = 0;
		const todos: Array<{ line: number; text: string; type: string }> = [];

		lines.forEach((line, index) => {
			const trimmed = line.trim();

			// Count line types
			if (trimmed === "") {
				blankLines++;
			} else if (trimmed.startsWith("#")) {
				commentLines++;
			} else {
				codeLines++;
			}

			// Count structural elements
			if (trimmed.startsWith("def ")) {
				functions++;
			}
			if (trimmed.startsWith("class ")) {
				classes++;
			}
			if (trimmed.startsWith("import ") || trimmed.startsWith("from ")) {
				imports++;
			}

			// Find TODO/FIXME/NOTE/HACK comments
			const todoMatch = trimmed.match(/#\s*(TODO|FIXME|NOTE|HACK):?\s*(.+)/i);
			if (todoMatch) {
				todos.push({
					line: index + 1,
					text: todoMatch[2].trim(),
					type: todoMatch[1].toUpperCase(),
				});
			}
		});

		return {
			lines: lines.length,
			codeLines,
			blankLines,
			commentLines,
			functions,
			classes,
			imports,
			todos,
		};
	}, [activeFileId, nodes]);

	const getTodoIcon = (type: string) => {
		switch (type) {
			case "TODO":
				return <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />;
			case "FIXME":
				return <AlertCircle className="w-3.5 h-3.5 text-red-500" />;
			case "NOTE":
				return <FileText className="w-3.5 h-3.5 text-yellow-500" />;
			case "HACK":
				return <AlertCircle className="w-3.5 h-3.5 text-orange-500" />;
			default:
				return <CheckCircle2 className="w-3.5 h-3.5 text-gray-500" />;
		}
	};

	const handleTodoClick = (_line: number) => {
		// TODO: Implement jump to line functionality
	};

	if (!metrics) {
		return (
			<div className="flex flex-col h-full bg-background">
				<div className="flex flex-col items-center justify-center flex-1 text-center p-4 text-foreground-muted">
					<BarChart3 className="w-8 h-8 mb-2 opacity-50" />
					<p className="text-xs">Open a Python file to view metrics</p>
				</div>
			</div>
		);
	}

	const codePercentage = Math.round((metrics.codeLines / metrics.lines) * 100);
	const commentPercentage = Math.round((metrics.commentLines / metrics.lines) * 100);

	return (
		<div className="flex flex-col h-full bg-background">
			{/* Metrics */}
			<div className="flex-1 overflow-y-auto">
				<div className="p-3 space-y-4">
					{/* Line Stats */}
					<div>
						<h3 className="text-xs font-semibold text-foreground mb-2">
							Lines
						</h3>
						<div className="space-y-1.5">
							<div className="flex items-center justify-between text-xs">
								<span className="text-foreground-muted">Total</span>
								<span className="font-medium text-foreground">{metrics.lines}</span>
							</div>
							<div className="flex items-center justify-between text-xs">
								<span className="text-foreground-muted">Code</span>
								<span className="font-medium text-foreground">
									{metrics.codeLines} ({codePercentage}%)
								</span>
							</div>
							<div className="flex items-center justify-between text-xs">
								<span className="text-foreground-muted">Comments</span>
								<span className="font-medium text-foreground">
									{metrics.commentLines} ({commentPercentage}%)
								</span>
							</div>
							<div className="flex items-center justify-between text-xs">
								<span className="text-foreground-muted">Blank</span>
								<span className="font-medium text-foreground">{metrics.blankLines}</span>
							</div>
						</div>
					</div>

					{/* Structure */}
					<div>
						<h3 className="text-xs font-semibold text-foreground mb-2">
							Structure
						</h3>
						<div className="space-y-1.5">
							<div className="flex items-center justify-between text-xs">
								<span className="text-foreground-muted">Classes</span>
								<span className="font-medium text-foreground">{metrics.classes}</span>
							</div>
							<div className="flex items-center justify-between text-xs">
								<span className="text-foreground-muted">Functions</span>
								<span className="font-medium text-foreground">{metrics.functions}</span>
							</div>
							<div className="flex items-center justify-between text-xs">
								<span className="text-foreground-muted">Imports</span>
								<span className="font-medium text-foreground">{metrics.imports}</span>
							</div>
						</div>
					</div>

					{/* TODO/FIXME Comments */}
					{metrics.todos.length > 0 && (
						<div>
							<h3 className="text-xs font-semibold text-foreground mb-2">
								Action Items ({metrics.todos.length})
							</h3>
							<div className="space-y-1">
								{metrics.todos.map((todo, index) => (
									<button
										key={index}
										onClick={() => handleTodoClick(todo.line)}
										className="w-full p-2 bg-surface border border-border rounded hover:bg-surface-hover transition-colors text-left">
										<div className="flex items-start gap-2">
											{getTodoIcon(todo.type)}
											<div className="flex-1 min-w-0">
												<div className="flex items-center gap-2 mb-0.5">
													<span className="text-xs font-semibold text-foreground">
														{todo.type}
													</span>
													<span className="text-xs text-foreground-muted">
														Line {todo.line}
													</span>
												</div>
												<p className="text-xs text-foreground-muted break-words">
													{todo.text}
												</p>
											</div>
										</div>
									</button>
								))}
							</div>
						</div>
					)}

					{/* Code Quality Hints */}
					<div>
						<h3 className="text-xs font-semibold text-foreground mb-2">
							Quick Stats
						</h3>
						<div className="space-y-1.5 text-xs text-foreground-muted">
							{metrics.functions === 0 && metrics.classes === 0 && (
								<p>• No functions or classes defined</p>
							)}
							{metrics.codeLines > 500 && (
								<p>• Consider splitting into smaller modules</p>
							)}
							{commentPercentage < 5 && metrics.codeLines > 50 && (
								<p>• Low comment ratio (&lt;5%)</p>
							)}
							{metrics.imports > 20 && (
								<p>• High number of imports ({metrics.imports})</p>
							)}
							{metrics.codeLines > 0 && metrics.functions + metrics.classes === 0 && (
								<p>• Script-style code detected</p>
							)}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
