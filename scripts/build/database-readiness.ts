/**
 * Who changes the shared database: the website build, or the approved GitHub workflow?
 * (CRA5E.3 follow-up, A2 preparation; founder review before anything is merged.)
 *
 * Today a Vercel build on integration or main runs the migrations and the content import itself,
 * so Vercel must hold the database owner's password. The plan (docs/specs/cra5e3-execution-safety.md,
 * O2 and O3) is to take that password away from Vercel. Then the build can no longer change the
 * database, and the "Database changes" workflow in GitHub does it instead, after the founder
 * approves each run.
 *
 * The switch is one Vercel setting, BUILD_DATABASE_CHANGES:
 *   - not set, or "build": exactly today's behaviour (merging this code changes nothing);
 *   - "workflow": the build changes nothing in the database. It only reads whether the database
 *     already has every migration and the content this commit needs, and stops (nothing is
 *     deployed) when it does not, so new code never goes live on an out-of-date database.
 *
 * Build scripts read the environment directly (they run before the app's settings exist);
 * application code still uses getConfig() only.
 */
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

export type BuildDatabaseMode = "build" | "workflow";

export function buildDatabaseMode(env: Record<string, string | undefined>): {
  mode: BuildDatabaseMode;
  problem: string | null;
} {
  const raw = (env.BUILD_DATABASE_CHANGES ?? "").trim().toLowerCase();
  if (raw === "" || raw === "build") return { mode: "build", problem: null };
  if (raw === "workflow") return { mode: "workflow", problem: null };
  // A typo must never quietly fall back to the build changing the database.
  return {
    mode: "workflow",
    problem: `BUILD_DATABASE_CHANGES is "${raw}"; only "build" or "workflow" are allowed`,
  };
}

/** Migration folder names in prisma/migrations, oldest first (Prisma's own order). */
export function expectedMigrations(dir = "prisma/migrations"): string[] {
  return readdirSync(dir)
    .filter((name) => statSync(join(dir, name)).isDirectory())
    .sort();
}

export type AppliedMigration = {
  name: string;
  finished: boolean;
  rolledBack: boolean;
};

/**
 * Is the database ready for this commit? Every migration in the code must be applied and finished;
 * the database may not hold a migration this code does not know (that commit is older than the
 * database); and the stored content version must equal this commit's content version.
 */
export function readinessDecision(input: {
  expected: string[];
  applied: AppliedMigration[];
  storedContent: string | null;
  expectedContent: string;
}): { ready: boolean; problems: string[] } {
  const problems: string[] = [];
  const done = new Set(input.applied.filter((m) => m.finished && !m.rolledBack).map((m) => m.name));
  const unfinished = input.applied.filter((m) => !m.finished && !m.rolledBack).map((m) => m.name);
  const known = new Set(input.expected);
  const missing = input.expected.filter((m) => !done.has(m));
  const unknown = [...done].filter((m) => !known.has(m)).sort();
  if (unfinished.length)
    problems.push(`a migration started but did not finish: ${unfinished.join(", ")}`);
  if (missing.length)
    problems.push(
      `${missing.length} migration(s) not applied yet (first: ${missing[0]}, last: ${missing[missing.length - 1]})`,
    );
  if (unknown.length)
    problems.push(
      `the database has ${unknown.length} migration(s) this commit does not know (first: ${unknown[0]}): this code is older than the database`,
    );
  if (input.storedContent !== input.expectedContent)
    problems.push(
      `content version in the database is ${input.storedContent ? input.storedContent.slice(0, 12) : "none"}, this commit needs ${input.expectedContent.slice(0, 12)}`,
    );
  return { ready: problems.length === 0, problems };
}

/**
 * Reads the applied migrations and the stored content version inside one READ ONLY transaction,
 * so this check cannot change anything even with a login that could.
 */
export async function readDatabaseState(databaseUrl: string): Promise<{
  applied: AppliedMigration[];
  storedContent: string | null;
}> {
  const { createDb } = await import("@/db/client");
  const { storedContentFingerprint } = await import("@/db/content-version");
  const db = createDb(databaseUrl);
  try {
    return await db.$transaction(async (tx) => {
      await tx.$executeRawUnsafe("SET TRANSACTION READ ONLY");
      const rows = await tx.$queryRaw<
        { migration_name: string; finished: boolean; rolled_back: boolean }[]
      >`SELECT migration_name, finished_at IS NOT NULL AS finished, rolled_back_at IS NOT NULL AS rolled_back
          FROM public._prisma_migrations ORDER BY migration_name`;
      const storedContent = await storedContentFingerprint(tx as unknown as typeof db);
      return {
        applied: rows.map((r) => ({
          name: r.migration_name,
          finished: r.finished,
          rolledBack: r.rolled_back,
        })),
        storedContent,
      };
    });
  } finally {
    await db.$disconnect();
  }
}

/** The whole check for one environment: this commit's migrations and content against the database. */
export async function checkDatabaseFor(env: Record<string, string | undefined>): Promise<{
  mode: "preview" | "production";
  ready: boolean;
  problems: string[];
}> {
  const { parseConfig } = await import("@/lib/config");
  const { contentFingerprint } = await import("../db/content-fingerprint");
  const url = env.DATABASE_URL_UNPOOLED || env.DATABASE_URL;
  if (!url) throw new Error("No database address is set.");
  const mode = parseConfig(env).isProduction ? "production" : "preview";
  const expectedContent = await contentFingerprint(process.cwd(), {
    isProduction: mode === "production",
  });
  const state = await readDatabaseState(url);
  return {
    mode,
    ...readinessDecision({
      expected: expectedMigrations(),
      applied: state.applied,
      storedContent: state.storedContent,
      expectedContent,
    }),
  };
}
