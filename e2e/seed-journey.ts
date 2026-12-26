/**
 * For the browser tests only (I3): give a made-up child (found by parent email and nickname)
 * check-ups on the last few days (at least three, more until the mix-up is "likely") in which the "adds tops and bottoms" mix-up shows on
 * every question that can show it, through the real code, so the teaching engine offers a
 * journey. Refuses to run in production.
 *   npx tsx e2e/seed-journey.ts <parent email> <nickname>
 */
import { createDb } from "@/db/client";
import { parseConfig } from "@/lib/config";
import { loopKit } from "@/diagnosis/loop-test-kit";
import { checkupMixUps } from "@/diagnosis/report";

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
    const checkupOn = (daysAgo: number) =>
      kit.checkup(
        child,
        topic.id,
        new Date(Math.floor((Date.now() - daysAgo * DAY) / DAY) * DAY + 13 * 3600_000),
        (it) => (Object.values(it.q.wrong).includes(CODE) ? { misconception: CODE } : "right"),
      );
    for (const daysAgo of [3, 2, 1]) await checkupOn(daysAgo);
    // Which questions a check-up asks depends on the date, so on some dates a check-up has no
    // question that can show the mix-up. Add earlier check-ups until it is "likely" (two days).
    const likely = async () =>
      (await checkupMixUps(db, child.id, topic.id)).some(
        (f) => f.code === CODE && f.status === "likely",
      );
    for (let daysAgo = 4; !(await likely()); daysAgo++) {
      if (daysAgo > 14) throw new Error(`No "likely" ${CODE} after two weeks of check-ups.`);
      await checkupOn(daysAgo);
    }
  } finally {
    await db.$disconnect();
  }
}
main();
