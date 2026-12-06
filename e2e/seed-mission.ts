/**
 * For the browser tests only: give a made-up child (found by parent email and nickname) a
 * known mission today, through the real code, then set its steps to two Grade 4 Maths rounds:
 * Remember on G4-T1-05 (5 questions) and Something new on G4-T1-03 (10 questions). Prints the
 * two topic ids as JSON. Refuses to run in production.
 *   npx tsx e2e/seed-mission.ts <parent email> <nickname>
 */
import { createDb } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";
import { parseConfig } from "@/lib/config";
import { todaysMission } from "@/missions/mission";

try {
  process.loadEnvFile?.(".env");
} catch {
  // use the real environment
}

async function main() {
  const [email, nickname] = process.argv.slice(2);
  const cfg = parseConfig(process.env);
  if (cfg.isProduction) throw new Error("Refusing to make a test mission in production.");
  const db = createDb(cfg.databaseUrl);
  try {
    const child = await db.learnerProfile.findFirstOrThrow({
      where: { nickname, guardianLinks: { some: { user: { email } } } },
    });
    const mission = await todaysMission(db, child, { allowDraftContent: true });
    if (!mission) throw new Error("Missions are off for this child.");
    const version = await db.curriculumVersion.findFirstOrThrow({ where: { isActive: true } });
    const topic = (code: string) =>
      db.topic.findUniqueOrThrow({
        where: { curriculumVersionId_code: { curriculumVersionId: version.id, code } },
        select: { id: true, title: true },
      });
    const [remember, fresh] = [await topic("G4-T1-05"), await topic("G4-T1-03")];
    const step = (kind: string, t: { id: string; title: string }, size: number) => ({
      kind,
      topic: { id: t.id, subjectCode: "MATH", title: t.title },
      size,
      minutes: size,
      reason:
        kind === "remember"
          ? { code: "revision", lastPractised: mission.day, daysAgo: 5 }
          : { code: "new" },
      swaps: 0,
      swappedAway: [],
      doneBy: null,
    });
    await db.dailyMission.update({
      where: { id: mission.id },
      data: {
        steps: [
          step("remember", remember, 5),
          step("new", fresh, 10),
        ] as unknown as Prisma.InputJsonValue,
      },
    });
    console.log(JSON.stringify({ remember: remember.id, fresh: fresh.id }));
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
