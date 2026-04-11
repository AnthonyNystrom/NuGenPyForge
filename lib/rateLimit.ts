/**
 * Simple in-memory rate limiter for API routes.
 * Prevents abuse of process-spawning endpoints.
 */

const requestCounts = new Map<string, { count: number; resetAt: number }>();

/**
 * Check if a request is within rate limits.
 * @returns true if allowed, false if rate limited
 */
export function checkRateLimit(
	key: string,
	maxRequests = 20,
	windowMs = 60_000,
): boolean {
	const now = Date.now();
	const entry = requestCounts.get(key);

	if (!entry || now > entry.resetAt) {
		requestCounts.set(key, { count: 1, resetAt: now + windowMs });
		return true;
	}

	entry.count++;
	return entry.count <= maxRequests;
}
