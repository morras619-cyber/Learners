/**
 * For the browser tests only: give a made-up Grade 4 child (found by parent email and nickname) two
 * rounds on adding and subtracting: adding goes well alone, story sums do not (WP10 follow-up).
 * 12 of 14 right alone, 13 more with help. Refuses to run in production.
 *   npx tsx e2e/seed-parts.ts <parent email> <nickname>
 */
import { createDb } from "@/db/client";
import { parseConfig } from "@/lib/config";

try {
  process.loadEnvFile?.(".env");
} catch {
  // use the real environment
}

const DAY = 24 * 3600_000;
/** Kind of question, right, wrong, with a hint. */
const ROUNDS: [daysAgo: number, work: ["add" | "word-problem", number, number, boolean][]][] = [
  [
    5,
    [
      ["add", 6, 0, false],
      ["word-problem", 0, 1, false],
      ["word-problem", 0, 3, true],
    ],
  ],
  [
    2,
    [
      ["add", 6, 0, false],
      ["word-problem", 0, 1, false],
      ["word-problem", 1, 3, true],
      ["add", 6, 0, true],
    ],
  ],
];

async function main() {
  const [email, nickname] = process.argv.slice(2);
  const cfg = parseConfig(process.env);
  if (cfg.isProduction) throw new Error("Refusing to make test history in production.");
  const db = createDb(cfg.databaseUrl);
  try {
    const { id: learnerProfileId } = await db.learnerProfile.findFirstOrThrow({
      where: { nickname, guardianLinks: { some: { user: { email } } } },
    });
    const version = await db.curriculumVersion.findFirstOrThrow({ where: { isActive: true } });
    const question = (templateKey: string) =>
      db.question.findFirstOrThrow({
        where: {
          templateKey,
          objective: { topic: { curriculumVersionId: version.id, code: "G4-T1-03" } },
        },
        include: { objective: true },
      });
    const about = { add: await question("add"), "word-problem": await question("word-problem") };
    for (const [daysAgo, work] of ROUNDS) {
      const at = new Date(Date.now() - daysAgo * DAY);
      const round = await db.practiceSession.create({
        data: {
          learnerProfileId,
          topicId: about.add.objective.topicId,
          startedAt: at,
          completedAt: at,
          plan: { allowDraft: true },
        },
      });
      const all = work.flatMap(([kind, right, wrong, hint]) =>
        Array.from({ length: right + wrong }, (_, i) => ({ kind, isCorrect: i < right, hint })),
      );
      await db.attempt.createMany({
        data: all.map(({ kind, isCorrect, hint }, i) => ({
          practiceSessionId: round.id,
          learnerProfileId,
          objectiveId: about[kind].objectiveId,
          questionId: about[kind].id,
          questionIndex: i,
          shown: { prompt: `Question ${daysAgo}-${i}`, level: 3 },
          answerGiven: "1",
          isCorrect,
          hintShown: hint,
          timeTakenMs: 20_000,
          answeredAt: new Date(at.getTime() + i * 1000),
        })),
      });
    }
    for (const [kind, right, wrong] of [
      ["add", 18, 0],
      ["word-problem", 1, 8],
    ] as const)
      await db.mastery.create({
        data: {
          learnerProfileId,
          objectiveId: about[kind].objectiveId,
          level: wrong > 0 ? "getting_started" : "strong",
          attemptsCount: right + wrong,
          correctCount: right,
          sessionsCount: ROUNDS.length,
          needsPractice: wrong > 0,
        },
      });
  } finally {
    await db.$disconnect();
  }
}
main();
