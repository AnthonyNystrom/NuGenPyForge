import { linter } from "@codemirror/lint";
import type { Diagnostic } from "@codemirror/lint";
import { lintCode } from "./lintClient";

interface LinterOptions {
	pythonPath: string;
	fileId?: string;
	fileName?: string;
	onDiagnostics?: (diagnostics: Diagnostic[]) => void;
	getProjectFiles?: () => Record<string, string> | undefined;
}

export function createPythonLinter(
	pythonPathOrOptions: string | LinterOptions,
) {
	// Support both old string signature and new options object
	const options: LinterOptions =
		typeof pythonPathOrOptions === "string"
			? { pythonPath: pythonPathOrOptions }
			: pythonPathOrOptions;

	return linter(
		async (view) => {
			const code = view.state.doc.toString();

			// Skip linting for very small files
			if (code.trim().length < 10) {
				// Report empty diagnostics
				if (options.onDiagnostics) {
					options.onDiagnostics([]);
				}
				return [];
			}

			try {
				const projectFiles = options.getProjectFiles?.();
				const diagnostics = await lintCode(code, options.pythonPath, options.fileName, projectFiles);

				// Report diagnostics to callback if provided
				if (options.onDiagnostics) {
					options.onDiagnostics(diagnostics);
				}

				return diagnostics;
			} catch (error) {
				console.warn("Linting failed:", error);

				// Report empty diagnostics on error
				if (options.onDiagnostics) {
					options.onDiagnostics([]);
				}

				return []; // Degrade gracefully
			}
		},
		{
			delay: 750, // Wait 750ms after typing stops before linting
		},
	);
}
