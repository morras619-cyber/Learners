import type { Instrumentation } from "next";

/**
 * Runs once when the Next.js server starts, before it handles any request.
 * We check the configuration here so a misconfigured server (for example,
 * ALLOW_DRAFT_CONTENT=true in production) stops immediately instead of
 * quietly showing unreviewed content to children.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { runStartupCheck } = await import("./lib/startup-check");
    runStartupCheck();
  }
}

/**
 * Every server error (page, route, server action) becomes one JSON line in the server log, with
 * a request id and the error's reference code, and no personal data (src/lib/server-log.ts).
 */
export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  const { logServerError, requestIdFrom } = await import("./lib/server-log");
  logServerError(err, {
    event: "request_error",
    requestId: requestIdFrom(request.headers),
    route: context.routePath,
    method: request.method,
    kind: context.routeType,
  });
};
