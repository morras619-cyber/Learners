/**
 * npm run db:seed  - grades, curriculum topic maps, and (outside production) the demo family.
 */
import { createDb } from "@/db/client";
import { seedDemoCalendar } from "@/db/demo-calendar";
import { seedDemoCheckups } from "@/db/demo-checkup";
import { seedDemoPractice } from "@/db/demo-practice";
import { seedCurriculum, seedDemoAdmin, seedDemoFamily } from "@/db/seed";
import { parseConfig } from "@/lib/config";

try {
  process.loadEnvFile?.(".env");
} catch {
  // use real environment
}

async function main() {
  const cfg = parseConfig(process.env);
  const db = createDb(cfg.databaseUrl);
  try {
    await seedCurriculum(db);
    console.log("Curriculum seeded.");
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
