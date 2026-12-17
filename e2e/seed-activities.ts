/**
 * For the browser tests only (Stage 34): give a made-up Grade 5 child (found by parent email
 * and nickname) practice history through the real code, so every activity is offered: two
 * rounds on the number sentences topic (it has puzzles) and one on each of three other Maths
 * topics, all a week and more ago, every answer right. Prints the two topic ids. Refuses to run in production.
 *   npx tsx e2e/seed-activities.ts <parent email> <nickname>
 */
import { createDb } from "@/db/client";
import { parseConfig } from "@/lib/config";
import { scriptedAnswer, startPractice, submitAnswer } from "@/practice/session";

try {
  process.loadEnvFile?.(".env");
} catch {
  // use the real environment
}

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
    const puzzles = await db.objective.findFirstOrThrow({
      where: { code: "G5-T1-02-02", topic: { curriculumVersionId: version.id } },
    });
    const others = await db.topic.findMany({
      where: {
        curriculumVersionId: version.id,
        grade: { number: 5 },
        subject: { code: "MATH" },
        kind: "topic",
        id: { not: puzzles.topicId },
        objectives: { some: { questions: { some: { source: "template" } } } },
      },
      orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
      take: 3,
    });
    const DAY = 24 * 3600_000;
    for (const [topicId, daysAgo] of [
      [puzzles.topicId, 10] as const,
      [puzzles.topicId, 9] as const,
      ...others.map((o) => [o.id, 8] as const),
    ]) {
      const at = new Date(Date.now() - daysAgo * DAY);
      const id = await startPractice(db, child, topicId, { allowDraftContent: true, now: at });
      const s = await db.practiceSession.findUniqueOrThrow({ where: { id: id! } });
      const n = (s.plan as { items: unknown[] }).items.length;
      for (let i = 0; i < n; i++) {
        const answer = await scriptedAnswer(db, id!, i, true);
        await submitAnswer(db, child.id, { sessionId: id!, index: i, answer }, at);
      }
    }
    console.log(JSON.stringify({ puzzles: puzzles.topicId }));
  } finally {
    await db.$disconnect();
  }
}
main();
