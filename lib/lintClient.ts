import type { Diagnostic } from "@codemirror/lint";

interface LintResponse {
	diagnostics: Array<{
		from: number;
		to: number;
		severity: "error" | "warning" | "info";
		message: string;
		source: string;
	}>;
	lintTime?: number;
}

// Simple hash function for caching
function hashCode(str: string): string {
	let hash = 0;
	for (let i = 0; i < str.length; i++) {
		const char = str.charCodeAt(i);
		hash = (hash << 5) - hash + char;
		hash = hash & hash; // Convert to 32bit integer
	}
	return hash.toString();
}

// Cache for lint results (30 second TTL)
const lintCache = new Map<
	string,
	{ diagnostics: Diagnostic[]; timestamp: number }
>();

// Track in-flight requests to prevent duplicates
let abortController: AbortController | null = null;

export async function lintCode(
	code: string,
	pythonPath: string,
	fileName?: string,
	projectFiles?: Record<string, string>,
): Promise<Diagnostic[]> {
	// Check cache first - include project file names in cache key for invalidation
	const projectContext = projectFiles ? Object.keys(projectFiles).sort().join(",") : "";
	const cacheKey = hashCode(code + projectContext);
	const cached = lintCache.get(cacheKey);

	if (cached && Date.now() - cached.timestamp < 30000) {
		return cached.diagnostics;
	}

	// Cancel any in-flight request
	if (abortController) {
		abortController.abort();
	}

	// Create new abort controller for this request
	abortController = new AbortController();

	try {
		const response = await fetch("/api/python/lint", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({ code, pythonPath, fileName, projectFiles }),
			signal: abortController.signal,
		});

		if (!response.ok) {
			console.warn("Lint request failed:", response.status);
			return [];
		}

		const data: LintResponse = await response.json();

		// Cache the results
		lintCache.set(cacheKey, {
			diagnostics: data.diagnostics,
			timestamp: Date.now(),
		});

		// Limit cache size
		if (lintCache.size > 50) {
			const oldest = Array.from(lintCache.entries()).sort(
				(a, b) => a[1].timestamp - b[1].timestamp,
			)[0];
			lintCache.delete(oldest[0]);
		}

		return data.diagnostics;
	} catch (error: unknown) {
		// Handle aborted requests silently
		if (
			error &&
			typeof error === "object" &&
			"name" in error &&
			error.name === "AbortError"
		) {
			return [];
		}

		// Log other errors but return empty array (graceful degradation)
		console.warn("Linting failed:", error);
		return [];
	}
}
