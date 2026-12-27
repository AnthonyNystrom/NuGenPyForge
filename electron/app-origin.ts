/**
 * Gives the packaged app a fixed web origin.
 *
 * Projects are kept in IndexedDB and localStorage, which browsers separate by
 * origin (scheme + host + port). The bundled Next.js server listens on whatever
 * port is free, so loading it by its own URL would start every launch with empty
 * storage. Instead the window loads app://nugenpyforge, and requests to it are
 * passed on to the server.
 */
import { net, protocol } from "electron";

const SCHEME = "app";
export const APP_ORIGIN = `${SCHEME}://nugenpyforge`;

/** Must run before the app is ready. */
export function registerAppScheme(): void {
  protocol.registerSchemesAsPrivileged([
    {
      scheme: SCHEME,
      privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true },
    },
  ]);
}

/**
 * Pass requests for the app origin on to the local server, adding the secret
 * that the server requires. Pages in ordinary browsers can't produce it.
 */
export function serveAppFrom(serverUrl: () => string, secret: string): void {
  protocol.handle(SCHEME, (request) => {
    const { pathname, search } = new URL(request.url);
    const headers = new Headers(request.headers);
    headers.set("X-Electron-Secret", secret);
    // To the server these are its own pages. With app:// as the origin, the
    // request would count as cross-origin and be blocked (fonts, for example).
    headers.delete("Origin");
    return net.fetch(serverUrl() + pathname + search, {
      method: request.method,
      headers,
      body: request.body,
      // Needed by fetch whenever the body is a stream.
      duplex: "half",
      redirect: "manual",
      signal: request.signal,
      bypassCustomProtocolHandlers: true,
    } as RequestInit & { bypassCustomProtocolHandlers: boolean });
  });
}
