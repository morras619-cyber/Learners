/**
 * The hosted preview asks search engines to stay away (#113). Read by next.config.ts, which runs
 * before the app's own configuration exists: the same order as src/lib/config.ts.
 */
export function noIndexHeaders(env: Record<string, string | undefined>) {
  return (env.APP_ENV || env.VERCEL_ENV) === "preview"
    ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
    : [];
}
