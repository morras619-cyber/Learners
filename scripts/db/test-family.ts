/**
 * Build step: the made-up preview TEST FAMILY (logic and safety rules in src/db/test-family.ts)
 * and the founder's private test parent (src/db/private-parent.ts, #113).
 * Run by scripts/vercel-build.ts after the database approval gate, preview builds only.
 * Prints only what happened, never the email, password or PIN.
 */
import { createDb } from "@/db/client";
import { ensurePrivateParent, privateParentPassword } from "@/db/private-parent";
import { ensureTestFamily, testFamilySettings } from "@/db/test-family";
import { parseConfig } from "@/lib/config";

async function main() {
  const family = testFamilySettings(process.env);
  const password = privateParentPassword(process.env);
  if (!family) console.log("Test family: no settings, step skipped.");
  if (!password) console.log("Private test parent: no setting, step skipped.");
  if (!family && !password) return;
  const cfg = parseConfig(process.env);
  if (cfg.isProduction || process.env.VERCEL_ENV === "production")
    throw new Error("Refusing to create a test family in production.");
  const db = createDb(cfg.databaseUrl);
  try {
    if (family) console.log(`Test family: ${await ensureTestFamily(db, cfg, family)}.`);
    if (password) {
      const r = await ensurePrivateParent(db, { isProduction: cfg.isProduction, password });
      console.log(`Private test parent: ${r.outcome}; learners in this family: ${r.learners}.`);
    }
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
