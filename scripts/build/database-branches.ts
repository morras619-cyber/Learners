/**
 * Which website builds may change the shared database (founder request, 12 December 2026).
 *
 * Every Vercel preview currently shares one database, so a build from ANY branch used to run
 * migrations and the curriculum import against it. Now only the branches that are meant to
 * define the shared database's content may write to it; every other preview is built against
 * the database as it is, and its log says so.
 *
 * Outside Vercel (a local build) nothing changes: the usual rules apply.
 */
export const DATABASE_WRITE_BRANCHES = ["integration", "main"];

export function databaseWritesAllowed(env: Record<string, string | undefined>): {
  allowed: boolean;
  reason: string;
} {
  if (!env.VERCEL) return { allowed: true, reason: "not a Vercel build" };
  const branch = env.VERCEL_GIT_COMMIT_REF;
  if (!branch)
    return {
      allowed: false,
      reason: "Vercel did not say which branch this is: no database writes",
    };
  if (DATABASE_WRITE_BRANCHES.includes(branch))
    return { allowed: true, reason: `branch ${branch} may update the shared database` };
  return {
    allowed: false,
    reason: `branch ${branch} may not change the shared database (only ${DATABASE_WRITE_BRANCHES.join(" and ")} may)`,
  };
}

/** Host and database name only, for the build log: never the login or password. */
export function databaseLabel(url: string | undefined): string {
  if (!url) return "none";
  try {
    const u = new URL(url);
    return `host ${u.hostname}, database ${u.pathname.replace(/^\//, "")}`;
  } catch {
    return "unreadable address";
  }
}

/**
 * Do the two database addresses point at the same database? (Founder, 12 December 2026: verify
 * the mapping before any hosted import, without printing an address.) DATABASE_URL is normally
 * Neon's pooled address ("...-pooler...") and DATABASE_URL_UNPOOLED the direct one; both must
 * name the same endpoint and database. Only yes/no answers are logged.
 */
export function connectionCheck(env: Record<string, string | undefined>): {
  ok: boolean;
  line: string;
} {
  const pooled = env.DATABASE_URL;
  const direct = env.DATABASE_URL_UNPOOLED;
  if (!pooled || !direct) {
    return {
      ok: false,
      line: `DATABASE_URL set: ${pooled ? "yes" : "no"}; DATABASE_URL_UNPOOLED set: ${direct ? "yes" : "no"}`,
    };
  }
  try {
    const a = new URL(pooled);
    const b = new URL(direct);
    const endpoint = (u: URL) => u.hostname.replace(/-pooler(?=\.)/, "").replace(".pooler.", ".");
    const directIsPooled = b.hostname.includes("-pooler") || b.hostname.includes(".pooler.");
    const same = endpoint(a) === endpoint(b) && a.pathname === b.pathname;
    return {
      ok: same && !directIsPooled,
      line:
        `same database endpoint and name in DATABASE_URL and DATABASE_URL_UNPOOLED: ${same ? "yes" : "no"}; ` +
        `DATABASE_URL_UNPOOLED is a direct (unpooled) address: ${directIsPooled ? "no" : "yes"}`,
    };
  } catch {
    return { ok: false, line: "a database address could not be read" };
  }
}
