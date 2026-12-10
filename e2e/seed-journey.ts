/**
 * For the browser tests only (I3): give a made-up child (found by parent email and nickname)
 * three check-ups on the last three days in which the "adds tops and bottoms" mix-up shows on
 * every question that can show it, through the real code, so the teaching engine offers a
 * journey. Refuses to run in production.
 *   npx tsx e2e/seed-journey.ts <parent email> <nickname>
 */
import { createDb } from "@/db/client";
import { parseConfig } from "@/lib/config";
import { loopKit } from "@/diagnosis/loop-test-kit";

try {
  process.loadEnvFile?.(".env");
} catch {
  // use the real environment
}

const CODE = "ADDS_TOPS_AND_BOTTOMS";

async function main() {
  const [email, nickname] = process.argv.slice(2);
  const cfg = parseConfig(process.env);
  if (cfg.isProduction) throw new Error("Refusing to make test history in production.");
  const db = createDb(cfg.databaseUrl);
  try {
    const child = await db.learnerProfile.findFirstOrThrow({
      where: { nickname, guardianLinks: { some: { user: { email } } } },
    });
    const version = await db.curriculumVersion.findFirstOrThrow({ where: { isActive: true } });
    const topic = await db.topic.findUniqueOrThrow({
      where: { curriculumVersionId_code: { curriculumVersionId: version.id, code: "G6-T2-05" } },
    });
    const kit = loopKit(db, { allowDraftContent: true });
    const DAY = 24 * 3600_000;
    for (const daysAgo of [3, 2, 1]) {
      const at = new Date(Math.floor((Date.now() - daysAgo * DAY) / DAY) * DAY + 13 * 3600_000);
      await kit.checkup(child, topic.id, at, (it) =>
        Object.values(it.q.wrong).includes(CODE) ? { misconception: CODE } : "right",
      );
    }
  } finally {
    await db.$disconnect();
  }
}
main();
