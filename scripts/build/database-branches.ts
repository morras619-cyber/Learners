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
