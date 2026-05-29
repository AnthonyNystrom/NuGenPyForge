/**
 * Validation helpers for user-supplied LLM settings.
 *
 * The LLM routes attach the user's API key as a Bearer header to requests sent
 * to `baseUrl`. A malformed or non-http(s) `baseUrl` could send that key to an
 * unintended destination, so we validate the shape before using it. We keep this
 * permissive about hosts (localhost is required for Ollama, and users may run
 * self-hosted / proxy endpoints) but require a well-formed http(s) URL.
 */
export function isValidHttpUrl(value: string): boolean {
	let url: URL;
	try {
		url = new URL(value);
	} catch {
		return false;
	}
	return url.protocol === "http:" || url.protocol === "https:";
}
