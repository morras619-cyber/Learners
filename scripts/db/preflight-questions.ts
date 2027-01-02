/**
 * Read-only question-bank preflight against a hosted database (founder request, 12 December
 * 2026). The checking itself lives in src/questions/preflight.ts (the build uses the same code).
 *
 * Safety gates, in this order; any failure stops it before a single question is read:
 *  1. PREFLIGHT_EXPECT_HOST must equal the host in the database address, so it cannot be
 *     pointed at the wrong database by accident.
 *  2. The login must be genuinely read-only, checked from the database's own privilege tables:
 *     no superuser or neon_superuser membership, no write privilege on any table, no right to
 *     create objects, and read-only by default. The founder's normal (owner) login is refused.
 *  3. All reading happens inside one READ ONLY transaction, so even a mistake cannot write.
 *
 * It prints the host, database name and login name, never a password or full address.
 * See docs/deployment-safety.md ("Read-only preflight") for how the login is created.
 *
 * Usage:
 *   PREFLIGHT_EXPECT_HOST=<host> PREFLIGHT_DATABASE_URL=<read-only url> \
 *     npx tsx scripts/db/preflight-questions.ts [--json]
 * --coarse prints "has answers: yes/no" instead of answer counts (used in CI, whose logs may be
 * readable by more people).
 * Exit code: 0 = an import would pass; 1 = it would be refused (see the report); 2 = not run.
 */
import { readTopicMap } from "@/curriculum/topic-map";
import { createDb } from "@/db/client";
import { storedContentFingerprint } from "@/db/content-version";
import { TOPIC_MAPS } from "@/db/seed";
import { contentFingerprint } from "./content-fingerprint";
import {
  coarseLine,
  describeProblems,
  loginIdentity,
  migrationHistory,
  preflightQuestions,
  type PendingObjective,
} from "@/questions/preflight";
import { PREFLIGHT_LOGIN, preflightAddress } from "./preflight-address";

/** Objectives in the topic map files. A real import adds these before the questions, so a
 *  question on a brand-new objective is not reported as "unknown objective". */
async function topicMapObjectives(): Promise<PendingObjective[]> {
  const out: PendingObjective[] = [];
  for (const file of TOPIC_MAPS) {
    const map = await readTopicMap(file);
    for (const o of map.objectives)
      out.push({
        version: map.source.curriculum_version,
        code: o.code,
        subject: map.source.subject_code,
        grade: map.source.grade,
      });
  }
  return out;
}

async function main() {
  // Only the dedicated variable: never fall back to the app's own (writing) DATABASE_URL.
  const url = preflightAddress(process.env);
  if (!url) {
    console.log("Neither PREFLIGHT_PASSWORD nor PREFLIGHT_DATABASE_URL is set: nothing checked.");
    return 2;
  }
  const parsed = new URL(url);
  const host = parsed.hostname;
  console.log(
    `Login name in the address is ${PREFLIGHT_LOGIN}: ${decodeURIComponent(parsed.username) === PREFLIGHT_LOGIN ? "yes" : "no"}; a password is present: ${parsed.password ? "yes" : "no"}.`,
  );
  if (!process.env.PREFLIGHT_EXPECT_HOST || process.env.PREFLIGHT_EXPECT_HOST.trim() !== host) {
    console.log("PREFLIGHT_EXPECT_HOST does not match the database host: stopped, nothing read.");
    return 2;
  }

  const db = createDb(url);
  try {
    const who = await loginIdentity(db);
    console.log(
      `Database: host ${host}, database ${who.database}, login ${who.user}, PostgreSQL ${who.serverVersion}.`,
    );
    if (who.canWrite.length) {
      console.log("Refused: this login could change the database. Use the read-only login.");
      for (const r of who.canWrite) console.log(`  - it ${r}`);
      return 2;
    }
    console.log("Login is read-only (checked).");
    const m = await migrationHistory(db);
    console.log(
      `Migrations applied: ${m.applied}, first ${m.first?.toISOString() ?? "-"}, last ${m.last?.toISOString() ?? "-"}.`,
    );
    // What the last complete import left behind (read only): the content version it stored and
    // how many questions the database holds, by status. Confirms a deployment after the fact.
    console.log(
      `Imported content version in the database: ${(await storedContentFingerprint(db)) ?? "none"}.`,
    );
    const rows = await db.question.groupBy({
      by: ["source", "status"],
      _count: { _all: true },
    });
    const total = rows.reduce((n, r) => n + r._count._all, 0);
    console.log(
      `Questions in the database: ${total} (${rows
        .map((r) => `${r.source} ${r.status} ${r._count._all}`)
        .sort()
        .join(", ")}).`,
    );

    const report = await preflightQuestions(db, {
      pendingObjectives: await topicMapObjectives(),
    });
    console.log(
      `Questions in the files: ${report.checked}. New (would be added): ${report.created}. Draft wording updates: ${report.wordingUpdates}.`,
    );
    const coarse = process.argv.includes("--coarse");
    const show = (line: string) => (coarse ? coarseLine(line) : line);
    if (report.superseded.length) {
      console.log("Replaced (superseded) questions:");
      for (const line of report.superseded) console.log(`  - ${show(line)}`);
    }
    if (report.problems.length === 0) {
      console.log("No conflicts: the question import would pass.");
      // The versions this check covers: the approval gate (deploy/database-approval.json) may
      // approve exactly the one a build logs as its "Content version".
      for (const isProduction of [false, true])
        console.log(
          `Checked content version (${isProduction ? "production" : "preview"}): ${await contentFingerprint(process.cwd(), { isProduction })}`,
        );
      return 0;
    }
    console.log(`${report.problems.length} problem(s); the question import would be refused:`);
    for (const line of describeProblems(report.problems)) console.log(`  - ${show(line)}`);
    if (process.argv.includes("--json") && !coarse)
      console.log(JSON.stringify(report.problems, null, 2));
    return 1;
  } finally {
    await db.$disconnect();
  }
}

main().then(
  (code) => process.exit(code),
  (e) => {
    // Name, code and first line only: a driver error could otherwise print connection details.
    const err = e as {
      name?: string;
      code?: string;
      message?: string;
      meta?: { driverAdapterError?: { cause?: { kind?: string; originalCode?: string } } };
    };
    const first =
      (err.message ?? "").split("\n")[0] || "no message (often a wrong login or password)";
    // The kind of failure only (for example AuthenticationFailed or DatabaseNotReachable), and
    // PostgreSQL's error code: never the host, login or message text.
    const cause = err.meta?.driverAdapterError?.cause;
    const kind = cause
      ? ` [${cause.kind ?? "?"}${cause.originalCode ? ` ${cause.originalCode}` : ""}]`
      : "";
    console.error(
      `Preflight could not run: ${err.name ?? "Error"} ${err.code ?? ""} ${first}${kind}`,
    );
    process.exit(2);
  },
);
