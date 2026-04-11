"use client";

import React, { useMemo } from "react";
import { AlertCircle, AlertTriangle, Info } from "lucide-react";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import { useLintingStore } from "@/lib/stores/lintingStore";
import type { EditorDiagnostic } from "@/lib/stores/lintingStore";

interface Problem {
	severity: "error" | "warning" | "info";
	line: number;
	message: string;
	file: string;
	fileId: string;
}

// Convert editor diagnostics to Problem format
function diagnosticToProblem(
	diagnostic: EditorDiagnostic,
	fileName: string,
	fileId: string,
	content: string,
): Problem {
	// Convert character position to line number
	const lines = content.substring(0, diagnostic.from).split("\n");
	const line = lines.length;

	return {
		severity: diagnostic.severity as "error" | "warning" | "info",
		line,
		message: diagnostic.message,
		file: fileName,
		fileId,
	};
}

export function ProblemsPanel() {
	const { activeFileId, nodes } = useFileSystemStore();
	const { getAllDiagnostics } = useLintingStore();

	// Get all problems from linting store
	const problems = useMemo<Problem[]>(() => {
		const allDiagnostics = getAllDiagnostics();
		const allProblems: Problem[] = [];

		for (const fileDiag of allDiagnostics) {
			const node = nodes[fileDiag.fileId];
			if (!node) continue;

			const content = node.content || "";

			for (const diagnostic of fileDiag.diagnostics) {
				allProblems.push(
					diagnosticToProblem(diagnostic, fileDiag.fileName, fileDiag.fileId, content),
				);
			}
		}

		// Sort by severity (errors first, then warnings, then info)
		const severityOrder = { error: 0, warning: 1, info: 2 };
		allProblems.sort(
			(a, b) =>
				severityOrder[a.severity] - severityOrder[b.severity] ||
				a.file.localeCompare(b.file) ||
				a.line - b.line,
		);

		return allProblems;
	}, [getAllDiagnostics, nodes]);

	const errorCount = problems.filter(p => p.severity === "error").length;
	const warningCount = problems.filter(p => p.severity === "warning").length;
	const infoCount = problems.filter(p => p.severity === "info").length;

	const getSeverityIcon = (severity: Problem["severity"]) => {
		switch (severity) {
			case "error":
				return <AlertCircle className="w-4 h-4 text-red-500" />;
			case "warning":
				return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
			case "info":
				return <Info className="w-4 h-4 text-blue-500" />;
		}
	};

	const handleProblemClick = (_line: number) => {
		// TODO: Implement jump to line functionality
		// This would need to integrate with CodeMirror to set cursor position
	};

	return (
		<div className="flex flex-col h-full bg-background">
			{/* Problems List */}
			<div className="flex-1 overflow-y-auto">
				{problems.length === 0 ? (
					<div className="flex flex-col items-center justify-center h-full text-center p-4 text-foreground-muted">
						<AlertCircle className="w-8 h-8 mb-2 opacity-50" />
						<p className="text-xs">No problems detected</p>
					</div>
				) : (
					<div className="divide-y divide-border">
						{problems.map((problem, index) => (
							<button
								key={index}
								onClick={() => handleProblemClick(problem.line)}
								className="w-full px-3 py-2 text-left hover:bg-surface-hover transition-colors">
								<div className="flex items-start gap-2">
									{getSeverityIcon(problem.severity)}
									<div className="flex-1 min-w-0">
										<p className="text-xs text-foreground break-words">
											{problem.message}
										</p>
										<p className="text-xs text-foreground-muted mt-0.5">
											{problem.file}:{problem.line}
										</p>
									</div>
								</div>
							</button>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
