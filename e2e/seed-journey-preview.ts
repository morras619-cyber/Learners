/**
 * For the preview browser test only: park a made-up child (found by parent email and nickname)
 * at a point of a DRAFT teaching journey, through the real server functions (as the temporary
 * test environment does: scripts/test-environment/journey-children.ts). Refuses to run unless
 * TEST_ENVIRONMENT=temporary, and never in production.
 *   npx tsx e2e/seed-journey-preview.ts <parent email> <nickname> <D1|D2|D3> <A|B|C>
 */
import { createDb } from "@/db/client";
import { parseConfig } from "@/lib/config";
import {
  parkJourneyChild,
  type JourneyKey,
  type JourneyPoint,
} from "../scripts/test-environment/journey-children";

try {
  process.loadEnvFile?.(".env");
} catch {
  // use the real environment
}

async function main() {
  const [email, nickname, journey, point] = process.argv.slice(2);
  const cfg = parseConfig(process.env);
  if (cfg.isProduction || !cfg.previewDayShift)
    throw new Error("Refusing: only for the temporary test environment.");
  const db = createDb(cfg.databaseUrl);
  try {
    const child = await db.learnerProfile.findFirstOrThrow({
      where: { nickname, guardianLinks: { some: { user: { email } } } },
    });
    await parkJourneyChild(db, child.id, journey as JourneyKey, point as JourneyPoint);
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
