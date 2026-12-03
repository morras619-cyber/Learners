/**
 * npm run db:seed  - grades, curriculum topic maps, and (outside production) the demo family.
 */
import { createDb } from "@/db/client";
import { seedCurriculum, seedDemoFamily } from "@/db/seed";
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
      console.log("Demo family ready (made-up data).");
    }
  } finally {
    await db.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
