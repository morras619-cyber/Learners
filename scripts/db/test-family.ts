/**
 * Build step: the made-up preview TEST FAMILY (logic and safety rules in src/db/test-family.ts).
 * Run by scripts/vercel-build.ts after the database approval gate, preview builds only.
 * Prints only what happened, never the email, password or PIN.
 */
import { createDb } from "@/db/client";
import { ensureTestFamily, testFamilySettings } from "@/db/test-family";
import { parseConfig } from "@/lib/config";

async function main() {
  const family = testFamilySettings(process.env);
  if (!family) {
    console.log("Test family: no settings, step skipped.");
    return;
  }
  const cfg = parseConfig(process.env);
  if (cfg.isProduction || process.env.VERCEL_ENV === "production")
    throw new Error("Refusing to create a test family in production.");
  const db = createDb(cfg.databaseUrl);
  try {
    console.log(`Test family: ${await ensureTestFamily(db, cfg, family)}.`);
  } finally {
    await db.$disconnect();
  }
}

if (process.argv[1]?.endsWith("test-family.ts")) {
  main().catch((e) => {
    console.error(`Test family step failed: ${e instanceof Error ? e.message : String(e)}`);
    process.exit(1);
  });
}
