/**
 * Build steps on Vercel. If no real database is connected yet (DATABASE_URL missing or a
 * placeholder pointing at localhost), the database steps are skipped so the test link still
 * builds. The app itself works without a database until features that store data arrive.
 *
 * A failed or refused content import stops the build and changes nothing else. No build ever
 * wipes, resets or replaces a database (founder, 12 December 2026). If stored wording must
 * change, a person decides how, by hand.
 *
 * Only integration and main may change the shared database (scripts/build/database-branches.ts);
 * other previews build against it as it is. Imports run one at a time and check every question
 * file before writing any (scripts/db/seed.ts, docs/deployment-safety.md).
 *
 * Approval gate (founder, 12 December 2026): even on integration or main, the database is changed
 * only when deploy/database-approval.json names the exact content version this build would
 * import, verified first with the read-only preflight against the hosted database. Otherwise
 * the build stops before any database step and nothing is deployed
 * (scripts/build/database-approval.ts).
 *
 * Unchanged content is not re-imported: the seed compares a content fingerprint first
 * (scripts/db/content-fingerprint.ts), so most builds read almost nothing from the database.
 *
 * Who changes the database (A2 preparation, scripts/build/database-readiness.ts): with the Vercel
 * setting BUILD_DATABASE_CHANGES=workflow the build changes nothing in the database. The approved
 * "Database changes" GitHub workflow does that instead, and the build only checks, read-only, that
 * the database already matches this commit. Without the setting, everything above is unchanged.
 */
import { execSync } from "node:child_process";
import { parseConfig } from "@/lib/config";
import { approvalDecision, readApproval } from "./build/database-approval";
import { connectionCheck, databaseLabel, databaseWritesAllowed } from "./build/database-branches";
import { buildDatabaseMode, checkDatabaseFor } from "./build/database-readiness";
import { prepareGame } from "./build/pizza-game";
import { contentFingerprint } from "./db/content-fingerprint";

const run = (cmd: string) => execSync(cmd, { stdio: "inherit" });

function buildWebsite() {
  prepareGame(process.env.VERCEL_ENV, run);
  run("next build");
}

function hasRealDatabase(): boolean {
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url) return false;
  try {
    const host = new URL(url).hostname;
    return !["localhost", "127.0.0.1", ""].includes(host) && !url.includes("placeholder");
  } catch {
    return false;
  }
}

async function main() {
  run("prisma generate");
  const target = databaseLabel(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);
  console.log(
    `Build: Vercel environment ${process.env.VERCEL_ENV ?? "-"}, branch ${process.env.VERCEL_GIT_COMMIT_REF ?? "-"}, database ${target}.`,
  );
  const connections = connectionCheck(process.env);
  console.log(`Database connections: ${connections.line}.`);
  const writes = databaseWritesAllowed(process.env);
  const changes = buildDatabaseMode(process.env);
  if (changes.problem) {
    console.error(`Stopped, and nothing is deployed: ${changes.problem}.`);
    process.exit(1);
  }
  if (changes.mode === "workflow") {
    console.log(
      "Database changes: made only by the approved GitHub workflow, never by this build.",
    );
    if (hasRealDatabase() && writes.allowed) await checkDatabaseIsReady();
    buildWebsite();
    return;
  }
  if (!hasRealDatabase()) {
    console.log("No real database connected yet: skipping migrations and seed.");
  } else if (!writes.allowed) {
    console.log(`Database left unchanged: ${writes.reason}.`);
  } else {
    if (!connections.ok) {
      console.error(
        "Stopped before any database change, and nothing is deployed: the two database addresses do not point at the same database through a direct connection. See docs/deployment-safety.md, section 6.",
      );
      process.exit(1);
    }
    // Same mode and fingerprint as the seed itself uses.
    const mode = parseConfig(process.env).isProduction ? "production" : "preview";
    const version = await contentFingerprint(process.cwd(), {
      isProduction: mode === "production",
    });
    console.log(`Content version (${mode}): ${version}`);
    const gate = approvalDecision(readApproval(), mode, version);
    if (!gate.approved) {
      console.error(
        `Stopped before any database change, and nothing is deployed: ${gate.reason}. See docs/deployment-safety.md, section 4.`,
      );
      process.exit(1);
    }
    console.log(`Database changes approved: ${gate.reason}.`);
    run("prisma migrate deploy");
    run("tsx scripts/db/seed.ts");
    // Preview-only made-up test family, when the founder has set its settings (section 11 of
    // docs/deployment-safety.md). It refuses production and never changes an existing family.
    // No email service on previews: the confirmation link stays in memory.
    if (mode === "preview")
      execSync("tsx scripts/db/test-family.ts", {
        stdio: "inherit",
        env: { ...process.env, MAIL_TRANSPORT: "memory" },
      });
  }
  buildWebsite();
}

/**
 * Integration and main only (the branches whose code must match the shared database): read-only,
 * stop before deploying when the database lacks a migration or content this commit needs.
 */
async function checkDatabaseIsReady() {
  const r = await checkDatabaseFor(process.env);
  if (!r.ready) {
    console.error(
      "Stopped, and nothing is deployed: the database is not ready for this commit.\n" +
        r.problems.map((p) => `  - ${p}`).join("\n") +
        `\nRun the "Database changes" workflow in GitHub for ${r.mode} (founder approval), then redeploy. See docs/specs/cra5e3/a2-database-changes.md.`,
    );
    process.exit(1);
  }
  console.log(`Database ready for this commit (read-only check, ${r.mode}).`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
