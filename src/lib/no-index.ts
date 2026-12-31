/**
 * The hosted preview asks search engines to stay away (#113). Read by next.config.ts, which runs
 * before the app's own configuration exists: the same order as src/lib/config.ts.
 */
export function noIndexHeaders(env: Record<string, string | undefined>) {
  const appEnv = env.APP_ENV?.trim();
  return env.VERCEL_ENV === "preview" || appEnv === "preview"
    ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
    : [];
}
