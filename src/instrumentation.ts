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
