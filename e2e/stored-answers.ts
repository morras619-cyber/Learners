/**
 * For the browser tests only: what the server has on record for one made-up round (practice or a
 * practice test), and for practice the answers its open question would take. Refuses to run in production.
 *   npx tsx e2e/stored-answers.ts <session id>
 */
import { createDb } from "@/db/client";
import { parseConfig } from "@/lib/config";
import { scriptedAnswer } from "@/practice/session";

try {
  process.loadEnvFile?.(".env");
} catch {
  // use the real environment
}

export type Stored = {
  attempts: { index: number; right: boolean; given: string; tries: number }[];
  /** The round's own score. */
  answered: number;
  correct: number;
  /** For the next question: what a child would send to be right or wrong. */
  next: { right: string; wrong: string } | null;
};

async function main() {
  const cfg = parseConfig(process.env);
  if (cfg.isProduction) throw new Error("Refusing to read answers in production.");
  const db = createDb(cfg.databaseUrl);
  try {
    const t = await db.practiceTest.findUnique({
      where: { id: process.argv[2] },
      include: { answers: { orderBy: { questionIndex: "asc" } } },
    });
    if (t) {
      const stored: Stored = {
        attempts: t.answers.map((a) => ({
          index: a.questionIndex,
          right: a.isCorrect,
          given: a.answerGiven,
          tries: 0,
        })),
        answered: t.questionCount,
        correct: t.correctCount,
        next: null,
      };
      console.log(JSON.stringify(stored));
      return;
    }
    const s = await db.practiceSession.findUniqueOrThrow({
      where: { id: process.argv[2] },
      include: {
        attempts: {
          orderBy: { questionIndex: "asc" },
          include: { _count: { select: { helpTries: true } } },
        },
      },
    });
    const n = s.attempts.length;
    const open = s.kind === "practice" && !s.completedAt;
    const stored: Stored = {
      attempts: s.attempts.map((a) => ({
        index: a.questionIndex,
        right: a.isCorrect,
        given: a.answerGiven,
        tries: a._count.helpTries,
      })),
      answered: s.questionCount,
      correct: s.correctCount,
      next: open
        ? {
            right: await scriptedAnswer(db, s.id, n, true),
            wrong: await scriptedAnswer(db, s.id, n, false),
          }
        : null,
    };
    console.log(JSON.stringify(stored));
  } finally {
    await db.$disconnect();
  }
}
main();
