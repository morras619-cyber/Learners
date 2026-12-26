/**
 * The second question after help, with the real questions in the test database: always the same
 * idea, never the same one twice in a round, and an honest end when there is none. Made-up children.
 */
import { afterAll, beforeAll, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { withFairTwins } from "./fair-twin";
import { seededRng } from "./numbers";
import { sameIdea } from "./same-idea";
import {
  scriptedAnswer,
  scriptedHelpAnswer,
  startPractice,
  submitAnswer,
  submitHelp,
} from "./session";

const db = testDb();
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
afterAll(() => db.$disconnect());

type Plan = {
  items: { questionId: string; authoredKey?: string }[];
  pending?: { step: string; twin?: { questionId: string } };
};
const planOf = async (id: string) =>
  (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as unknown as Plan;
const content = async (id: string) =>
  (await db.question.findUniqueOrThrow({ where: { id }, select: { content: true } })).content;

it("every second question fits the first, none comes twice, and some rounds honestly have none", async () => {
  const topics = await db.topic.findMany({
    where: {
      OR: [
        { subject: { code: "ENGHL" }, grade: { number: 7 } },
        { subject: { code: "NST" }, grade: { number: 5 } },
      ],
      objectives: { some: { questions: { some: { source: "authored" } } } },
    },
    select: { id: true, grade: { select: { number: true } } },
    orderBy: { id: "asc" },
    take: 14,
  });
  let twins = 0;
  let none = 0;
  for (const [n, t] of topics.entries()) {
    const kid = await db.learnerProfile.create({
      data: {
        nickname: "Elna",
        gradeNumber: t.grade.number,
        avatarKey: "lion",
        pinHash: "x",
        homeLanguage: "en",
      },
    });
    const id = await startPractice(db, kid, t.id, {
      allowDraftContent: true,
      rng: seededRng(n + 1),
    });
    if (!id) continue;
    const given: string[] = [];
    const { items } = await planOf(id);
    for (let index = 0; index < items.length; index++) {
      const answer = await scriptedAnswer(db, id, index, false);
      const at = { sessionId: id, index };
      const rng = seededRng(index + n * 50);
      const r = await submitAnswer(
        await withFairTwins(db, kid.id, at),
        kid.id,
        { ...at, answer },
        new Date(),
        rng,
      );
      if (!r.ok) throw new Error(r.reason);
      for (;;) {
        const twin = (await planOf(id)).pending?.twin;
        if (twin && items[index].authoredKey && !given.includes(twin.questionId)) {
          twins++;
          given.push(twin.questionId);
          expect(
            sameIdea(await content(items[index].questionId), await content(twin.questionId)),
          ).toBe(true);
        }
        const next = await scriptedHelpAnswer(db, id, false);
        if (!next) break;
        const h = await submitHelp(
          await withFairTwins(db, kid.id, at),
          kid.id,
          { sessionId: id, ...next },
          new Date(),
          rng,
        );
        if (h.ok && h.outcome === "explained") {
          none++;
          expect(h.explained.correctAnswer.length).toBeGreaterThan(0);
        }
      }
    }
    const asked = await db.helpTry.findMany({
      where: { learnerProfileId: kid.id, step: "twin", questionId: { not: null } },
      select: { questionId: true, question: { select: { source: true } } },
    });
    const keys = asked.filter((a) => a.question?.source === "authored").map((a) => a.questionId);
    expect(new Set(keys).size).toBe(keys.length);
  }
  expect(twins).toBeGreaterThan(10);
  expect(none).toBeGreaterThan(0);
}, 300_000);

it("another child's round changes nothing and stays closed", async () => {
  const make = () =>
    db.learnerProfile.create({
      data: { nickname: "Thabo", gradeNumber: 5, avatarKey: "lion", pinHash: "x" },
    });
  const [a, b] = [await make(), await make()];
  const t = await db.topic.findFirstOrThrow({
    where: {
      subject: { code: "NST" },
      grade: { number: 5 },
      objectives: { some: { questions: { some: {} } } },
    },
    select: { id: true },
  });
  const id = (await startPractice(db, a, t.id, { allowDraftContent: true, rng: seededRng(1) }))!;
  const at = { sessionId: id, index: 0 };
  expect(await withFairTwins(db, b.id, at)).toBe(db);
  expect(await withFairTwins(db, b.id, { ...at, sessionId: "no" })).toBe(db);
  expect(await submitAnswer(db, b.id, { ...at, answer: "a" })).toEqual({
    ok: false,
    reason: "not_found",
  });
});
