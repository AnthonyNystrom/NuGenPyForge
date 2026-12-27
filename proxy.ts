import { NextRequest, NextResponse } from "next/server";

/**
 * Access guard for a server that can run code on this machine.
 *
 * Desktop app: every request must carry the per-session `X-Electron-Secret`
 * header that Electron adds, so no other program or browser can use the server.
 *
 * Browser (`next dev`, `next start`, Docker): there is no secret, so /api/* must
 * not be usable by other websites the user happens to visit:
 *   - the request has to come from this app's own pages (Origin, Sec-Fetch-Site)
 *   - the Host has to be local, an IP address, or listed in ALLOWED_HOSTS. A
 *     website can point its own domain at 127.0.0.1 (DNS rebinding), and then
 *     only the Host header gives it away.
 * Tools such as curl send neither Origin nor Sec-Fetch-Site and keep working.
 */
export function proxy(request: NextRequest) {
	const secret = process.env.ELECTRON_SECRET;
	if (secret) {
		return request.headers.get("x-electron-secret") === secret
			? NextResponse.next()
			: new NextResponse("Forbidden", { status: 403 });
	}

	if (!request.nextUrl.pathname.startsWith("/api/")) return NextResponse.next();

	const host = request.headers.get("host") ?? "";
	const allowedHosts = (process.env.ALLOWED_HOSTS ?? "")
		.split(",")
		.map((entry) => entry.trim().toLowerCase())
		.filter(Boolean);
	const isAllowed = (value: string) =>
		allowedHosts.includes(value.toLowerCase()) || allowedHosts.includes(hostnameOf(value));

	if (!isLocalOrIp(hostnameOf(host)) && !isAllowed(host)) {
		return forbidden(`Host "${host}" is not allowed. Add it to ALLOWED_HOSTS to use it.`);
	}

	const site = request.headers.get("sec-fetch-site");
	if (site && site !== "same-origin" && site !== "none") {
		return forbidden("Requests from other websites are not allowed.");
	}

	const origin = request.headers.get("origin");
	if (origin) {
		const originHost = URL.canParse(origin) ? new URL(origin).host : "";
		if (originHost !== host.toLowerCase() && !isAllowed(originHost)) {
			return forbidden("Requests from other websites are not allowed.");
		}
	}

	return NextResponse.next();
}

function forbidden(error: string) {
	return NextResponse.json({ error }, { status: 403 });
}

function hostnameOf(host: string): string {
	return host.toLowerCase().replace(/:\d+$/, "");
}

function isLocalOrIp(hostname: string): boolean {
	return (
		hostname === "localhost" ||
		hostname.endsWith(".localhost") ||
		/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) ||
		/^\[[0-9a-f:.]+\]$/.test(hostname)
	);
}

// Run on all routes except Next.js internals and static files.
export const config = {
	matcher: ["/((?!_next/static|_next/image|favicon\\.ico).*)"],
};
