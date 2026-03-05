import { NextRequest, NextResponse } from "next/server";

/**
 * Electron-only access guard.
 *
 * In production the packaged Electron app passes a per-session secret token via
 * the `X-Electron-Secret` header (injected by webRequest.onBeforeSendHeaders).
 * This middleware rejects any request that doesn't carry the correct token,
 * which prevents browsers from accessing the locally-running Next.js server.
 *
 * In dev mode (`next dev`) the env var is unset, so all requests pass through.
 */
export function proxy(request: NextRequest) {
  const expected = process.env.ELECTRON_SECRET;

  // No secret configured (dev mode) — allow everything.
  if (!expected) {
    return NextResponse.next();
  }

  const provided = request.headers.get("x-electron-secret");
  if (provided === expected) {
    return NextResponse.next();
  }

  return new NextResponse("Forbidden", { status: 403 });
}

// Run on all routes except Next.js internals and static files.
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico).*)"],
};
