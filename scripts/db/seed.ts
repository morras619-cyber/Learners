/**
 * npm run db:seed  - grades, curriculum topic maps, and (outside production) the demo family.
 *
 * The curriculum import is skipped when the database already holds content with the same
 * fingerprint (scripts/db/content-fingerprint.ts), so unchanged builds do not download every
 * question again. `npm run db:seed -- --force` imports everything regardless.
 */
import { createDb } from "@/db/client";
import { seedDemoCalendar } from "@/db/demo-calendar";
import { seedDemoCheckups } from "@/db/demo-checkup";
import { seedDemoPractice } from "@/db/demo-practice";
import { seedCurriculum, seedDemoAdmin, seedDemoFamily } from "@/db/seed";
import { parseConfig } from "@/lib/config";
import { closeOutdatedJourneys } from "@/learning/engine/store";
import { storeContentFingerprint, storedContentFingerprint } from "@/db/content-version";
import { withImportLock } from "@/db/import-lock";
import { describeProblems, preflightQuestions } from "@/questions/preflight";
import { contentFingerprint } from "./content-fingerprint";

try {
  process.loadEnvFile?.(".env");
} catch {
  // use real environment
}

async function main() {
  const cfg = parseConfig(process.env);
  const db = createDb(cfg.databaseUrl);
  try {
    const fingerprint = await contentFingerprint(process.cwd(), { isProduction: cfg.isProduction });
    const force = process.argv.includes("--force");
    // One import at a time; the fingerprint is compared only once the lock is held, so a build
    // that waited for another finds the work already done.
    await withImportLock(cfg.databaseUrlDirect, async () => {
      if (!force && (await storedContentFingerprint(db)) === fingerprint) {
        console.log("Curriculum unchanged since the last import: import skipped.");
      } else {
        // Outside production, changed draft content updates in place (founder, 10 December 2026).
        const { updated } = await seedCurriculum(db, {
          updateDrafts: !cfg.isProduction,
          // Every question file is checked before the first is written: a conflict anywhere
          // stops the import with the complete list and no question changed.
          beforeQuestions: async () => {
            const report = await preflightQuestions(db);
            if (report.problems.length) {
              throw new Error(
                `Import refused by the question preflight: ${report.problems.length} problem(s); no question was changed.\n` +
                  describeProblems(report.problems)
                    .map((l) => `  - ${l}`)
                    .join("\n"),
              );
            }
            console.log(
              `Question preflight passed: ${report.checked} questions, ${report.created} new, ${report.wordingUpdates} draft wording updates.`,
            );
          },
        });
        console.log("Curriculum seeded.");
        if (updated.length) {
          console.log(`Draft content updated (${updated.length}):`);
          for (const u of updated) console.log(`  - ${u}`);
        }
        // An unfinished teaching journey from an older question set or rules is closed with a
        // note to the parent; the child starts afresh. Nothing is removed (founder, 11 Dec 2026).
        const closed = await closeOutdatedJourneys(db);
        if (closed)
          console.log(`Closed ${closed} unfinished teaching journeys: the questions changed.`);
        // Written last, only after everything above worked.
        await storeContentFingerprint(db, fingerprint);
      }
    });
    if (cfg.isProduction) {
      console.log("Production: demo family NOT created.");
    } else {
      await seedDemoFamily(db, { isProduction: false });
      await seedDemoAdmin(db, { isProduction: false, authSecret: cfg.authSecret });
      await seedDemoPractice(db, { isProduction: false });
      await seedDemoCheckups(db, { isProduction: false });
      await seedDemoCalendar(db, { isProduction: false });
      console.log("Demo family and demo admin ready (made-up data).");
    }
  } finally {
    await db.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
