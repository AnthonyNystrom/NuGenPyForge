import http from "http";

/**
 * Polls the given URL until it responds (any HTTP status code).
 * Rejects if the server hasn't started within `timeout` ms.
 */
export default function waitForServer(
  url: string,
  timeout = 30_000
): Promise<void> {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();

    const attempt = () => {
      http
        .get(url, (res) => {
          // Any response means the server is up
          res.destroy();
          resolve();
        })
        .on("error", () => {
          const elapsed = Date.now() - startTime;
          if (elapsed > timeout) {
            reject(
              new Error(
                `Timed out waiting for server at ${url} after ${timeout}ms`
              )
            );
          } else {
            setTimeout(attempt, 300);
          }
        });
    };

    attempt();
  });
}
