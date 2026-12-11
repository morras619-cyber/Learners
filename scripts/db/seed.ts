/**
 * npm run db:seed  - grades, curriculum topic maps, and (outside production) the demo family.
 */
import { createDb } from "@/db/client";
import { seedDemoCalendar } from "@/db/demo-calendar";
import { seedDemoCheckups } from "@/db/demo-checkup";
import { seedDemoPractice } from "@/db/demo-practice";
import { seedCurriculum, seedDemoAdmin, seedDemoFamily } from "@/db/seed";
import { parseConfig } from "@/lib/config";
import { closeOutdatedJourneys } from "@/learning/engine/store";

try {
  process.loadEnvFile?.(".env");
} catch {
  // use real environment
}

async function main() {
  const cfg = parseConfig(process.env);
  const db = createDb(cfg.databaseUrl);
  try {
    // Outside production, changed draft content updates in place (founder, 10 December 2026).
    const { updated } = await seedCurriculum(db, { updateDrafts: !cfg.isProduction });
    console.log("Curriculum seeded.");
    if (updated.length) {
      console.log(`Draft content updated (${updated.length}):`);
      for (const u of updated) console.log(`  - ${u}`);
    }
    // An unfinished teaching journey from an older question set or rules is closed with a note
    // to the parent; the child starts afresh. Nothing is removed (founder, 11 December 2026).
    const closed = await closeOutdatedJourneys(db);
    if (closed)
      console.log(`Closed ${closed} unfinished teaching journeys: the questions changed.`);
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
