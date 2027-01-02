/**
 * For the browser tests only: give a made-up Grade 6 child (found by parent email and
 * nickname) three finished practice tests through the real code, so that a parent sees every kind
 * of result: right, wrong, partly right and waiting for the parent. Also a maths test on the
 * calendar with the stored title "Maths test". Refuses to run in production.
 *   npx tsx e2e/seed-test-results.ts <parent email> <nickname>
 */
import { createDb } from "@/db/client";
import {
  checkTestAnswer,
  readPlan,
  scriptedTestAnswer,
  startChosenTest,
  startPracticeTest,
  submitTestAnswer,
} from "@/exams/practice-test";
import { addDays, createEvent, todayInSA } from "@/lib/calendar";
import { parseConfig } from "@/lib/config";
import { seededRng } from "@/practice/numbers";
import { WRITTEN_DB_TYPES } from "@/questions/written";

try {
  process.loadEnvFile?.(".env");
} catch {
  // use the real environment
}
const DAY = 24 * 3600_000;

async function main() {
  const [email, nickname] = process.argv.slice(2);
  const cfg = parseConfig(process.env);
  if (cfg.isProduction) throw new Error("Refusing to make test history in production.");
  const db = createDb(cfg.databaseUrl);
  try {
    const parent = await db.user.findUniqueOrThrow({ where: { email } });
    const child = await db.learnerProfile.findFirstOrThrow({
      where: { nickname, guardianLinks: { some: { userId: parent.id } } },
    });
    const topicsOf = async (code: string, take: number, written = false) =>
      (
        await db.topic.findMany({
          where: {
            subject: { code },
            grade: { number: child.gradeNumber },
            kind: "topic",
            curriculumVersion: { isActive: true },
            objectives: {
              some: { questions: { some: written ? { type: { in: WRITTEN_DB_TYPES } } : {} } },
            },
          },
          orderBy: { code: "asc" },
          take,
          select: { id: true },
        })
      ).map((t) => t.id);
    /** Answers the whole test: wrong at these positions; the rest right. */
    const sit = async (testId: string, wrong: readonly number[], from: Date) => {
      const { plan } = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
      const { items, language } = readPlan(plan);
      let at = from;
      for (let i = 0; i < items.length; i++) {
        const scripted = await scriptedTestAnswer(db, testId, i, !wrong.includes(i));
        // On an Afrikaans paper the made-up child writes Afrikaans.
        const answer =
          language === "af" && scripted === "My answer in my own words."
            ? "My antwoord in my eie woorde."
            : scripted;
        at = new Date(at.getTime() + 40_000);
        await submitTestAnswer(db, child.id, { testId, index: i, answer, timeTakenMs: 40_000 }, at);
      }
      return db.practiceTestAnswer.findMany({
        where: { practiceTestId: testId, markedBy: "waiting" },
        orderBy: { questionIndex: "asc" },
      });
    };
    const mark = (testId: string, index: number, points: number) =>
      checkTestAnswer(db, parent.id, {
        childId: child.id,
        testId,
        index,
        ticked: Array.from({ length: points }, (_, i) => i),
      });
    const afternoon = (daysAgo: number) =>
      new Date(Math.floor((Date.now() - daysAgo * DAY) / DAY) * DAY + 13 * 3600_000);
    const opts = (now: Date, seed: number) => ({
      allowDraftContent: cfg.allowDraftContent,
      rng: seededRng(seed),
      now,
    });

    const [eventId] = await createEvent(
      db,
      parent.id,
      child.id,
      {
        kind: "test",
        title: "Maths test",
        date: addDays(todayInSA(), 6),
        subjectCode: "MATH",
        topicIds: await topicsOf("MATH", 3),
      },
      { allowDraftContent: cfg.allowDraftContent },
    );
    let at = afternoon(3);
    const first = await startPracticeTest(db, child, eventId, opts(at, 11));
    if (!first) throw new Error("No maths practice test could be made.");
    await sit(first, [2, 7, 8, 13], at);

    // Nothing waits here: every written answer is marked in full.
    at = afternoon(2);
    const language = child.homeLanguage === "af" ? "AFRHL" : "AFRFAL";
    const second = await startChosenTest(
      db,
      child,
      { subjectCode: language, topicIds: await topicsOf(language, 3) },
      opts(at, 12),
    );
    if (!second) throw new Error("No language practice test could be made.");
    for (const a of await sit(second, [4, 9, 15], at)) await mark(second, a.questionIndex, a.marks);

    // One written answer gets some of its marks; the others still wait for the parent.
    at = afternoon(1);
    const third = await startChosenTest(
      db,
      child,
      { subjectCode: "NST", topicIds: await topicsOf("NST", 4, true) },
      opts(at, 13),
    );
    if (!third) throw new Error("No science practice test could be made.");
    const waiting = await sit(third, [1, 6], at);
    const part = waiting.find((a) => a.marks >= 2);
    if (part) await mark(third, part.questionIndex, 1);
    console.log(JSON.stringify({ first, second, third, waiting: waiting.length, part: !!part }));
  } finally {
    await db.$disconnect();
  }
}
main();
