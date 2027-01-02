/** The read-only login created by scripts/db/read-only-role.sql. */
export const PREFLIGHT_LOGIN = "learners_preflight";

/**
 * The address to check with. Preferred: PREFLIGHT_PASSWORD (the bare password, pasted as it is)
 * plus PREFLIGHT_EXPECT_HOST, so nobody has to edit a long address by hand on a phone. Otherwise
 * a whole PREFLIGHT_DATABASE_URL. Never the app's own (writing) DATABASE_URL.
 */
export function preflightAddress(env: Record<string, string | undefined>): string | undefined {
  const password = env.PREFLIGHT_PASSWORD?.trim();
  const host = env.PREFLIGHT_EXPECT_HOST?.trim();
  if (password && host)
    return `postgresql://${PREFLIGHT_LOGIN}:${encodeURIComponent(password)}@${host}/neondb?sslmode=require`;
  return env.PREFLIGHT_DATABASE_URL?.trim() || undefined;
}
