/**
 * For the browser tests only: give a made-up child (found by parent email and nickname) one finished
 * practice test that is on no calendar (#176). Refuses to run in production.
 *   npx tsx e2e/seed-finished-test.ts <parent email> <nickname>
 */
import { createDb } from "@/db/client";
import { parseConfig } from "@/lib/config";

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
    const topics = await db.topic.findMany({
      where: { subject: { code: "AFRFAL" }, grade: { number: child.gradeNumber } },
      orderBy: { code: "asc" },
      take: 3,
    });
    const at = new Date(Date.now() - 3600_000);
    await db.practiceTest.create({
      data: {
        learnerProfileId: child.id,
        subjectId: topics[0].subjectId,
        minutes: 20,
        kind: "full",
        plan: {
          items: topics.map((t) => ({ topicId: t.id })),
          showsDraft: true,
          language: "af",
          blueprint: null,
          onPaper: [],
          missingTopicIds: [],
        },
        questionCount: 20,
        correctCount: 17,
        marksTotal: 20,
        marksAwarded: 17,
        startedAt: at,
        completedAt: at,
      },
    });
  } finally {
    await db.$disconnect();
  }
}
main();
