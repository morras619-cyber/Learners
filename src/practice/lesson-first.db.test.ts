/**
 * "Show me first": an ordinary round with the lesson of its first question open. Offered, never
 * forced; the lesson counts as help as always; a topic without a lesson offers nothing.
 */
import { afterAll, beforeAll, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { lessonFirstOffer, opensWithLesson, startWithLesson } from "./lesson-first";
import { seededRng } from "./numbers";
import { practiceView, scriptedAnswer, submitAnswer } from "./session";
import { hasDraftLesson, showMeHow } from "./show-me-how";
import { openWordLesson, wordLessonOffered } from "./words/open";

const db = testDb();
const drafts = { drafts: true };
const opts = { allowDraftContent: true };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 240_000);
afterAll(() => db.$disconnect());

const planOf = async (id: string) =>
  (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as unknown as {
    items: { templateKey?: string; objectiveId: string }[];
  };
const child = (gradeNumber: number, language = "en") =>
  db.learnerProfile.create({
    data: {
      nickname: "Lindi",
      gradeNumber,
      avatarKey: "lion",
      pinHash: "x",
      language,
      homeLanguage: language,
    },
  });
const topicsOf = (grade: number, code: string) =>
  db.topic.findMany({
    where: {
      subject: { code },
      grade: { number: grade },
      curriculumVersion: { isActive: true },
      objectives: { some: { questions: { some: {} } } },
    },
    select: { id: true, objectives: { select: { id: true } } },
    orderBy: { sortOrder: "asc" },
  });

it.each([
  [2, "MATH", "en"],
  [5, "MATH", "af"],
  [7, "MATH", "en"],
  [2, "AFRHL", "af"],
  [6, "ENGHL", "en"],
] as const)(
  "every topic that offers it opens with a real lesson: Grade %i %s (%s)",
  async (grade, code, language) => {
    const kid = await child(grade, language);
    let offered = 0;
    const bare: string[] = [];
    for (const t of await topicsOf(grade, code)) {
      const rng = seededRng(offered + 1);
      const offer = await lessonFirstOffer(db, kid, t.id, { ...opts, rng });
      const id = await startWithLesson(db, kid, t.id, { ...opts, rng });
      expect(!!id).toBe(!!offer);
      if (!id) continue;
      offered++;
      expect(offer).toEqual({ advised: true }); // new to this child
      expect(await opensWithLesson(db, kid.id, id)).toBe(true);
      const lesson =
        (await hasDraftLesson(db, kid.id, id, drafts)) ||
        (await wordLessonOffered(db, kid.id, id, drafts));
      // Small numbers may have no example but the child's own: then a true "why" opens instead.
      if (!lesson) {
        bare.push((await planOf(id)).items[0].templateKey ?? "words");
        expect((await showMeHow(db, kid.id, id, drafts))!.steps.length).toBeGreaterThan(1);
      }
      expect((await practiceView(db, kid.id, id))!.activity).toBe("round");
    }
    expect(offered).toBeGreaterThan(2);
    expect(bare.length / offered, bare.join()).toBeLessThan(0.1);
  },
  120_000,
);

it("the first answer is then helped, not the child's own; the rest of the round is ordinary", async () => {
  const kid = await child(5);
  const other = await child(5);
  const [t] = await topicsOf(5, "MATH");
  const id = (await startWithLesson(db, kid, t.id, { ...opts, rng: seededRng(1) }))!;
  // Another child's round says nothing.
  expect(await opensWithLesson(db, other.id, id)).toBe(false);
  expect(await opensWithLesson(db, kid.id, "nonsense")).toBe(false);
  expect(await showMeHow(db, kid.id, id, drafts)).not.toBeNull();
  // Opened once: a page opened again starts with the question.
  expect(await opensWithLesson(db, kid.id, id)).toBe(false);
  for (const index of [0, 1])
    await submitAnswer(db, kid.id, {
      sessionId: id,
      index,
      answer: await scriptedAnswer(db, id, index, true),
    });
  const rows = await db.attempt.findMany({
    where: { practiceSessionId: id },
    orderBy: { questionIndex: "asc" },
  });
  expect(rows.map((r) => [r.isCorrect, r.exampleShown])).toEqual([
    [true, true],
    [true, false],
  ]);
  const counted = await db.mastery.aggregate({
    where: { learnerProfileId: kid.id },
    _sum: { attemptsCount: true },
  });
  expect(counted._sum.attemptsCount).toBe(1);
});

it("is advised only for something new or something that needs practice, and starts with that", async () => {
  const kid = await child(5);
  const topics = await topicsOf(5, "MATH");
  for (const t of topics) {
    if (t.objectives.length < 2 || !(await lessonFirstOffer(db, kid, t.id, opts))) continue;
    const known = (objectiveId: string, needsPractice: boolean) =>
      db.mastery.create({
        data: {
          learnerProfileId: kid.id,
          objectiveId,
          attemptsCount: 10,
          correctCount: 9,
          sessionsCount: 2,
          level: "building_confidence",
          needsPractice,
          lastPractisedAt: new Date(),
        },
      });
    const [a, b] = t.objectives;
    await known(a.id, false);
    expect(await lessonFirstOffer(db, kid, t.id, opts)).toEqual({ advised: false });
    await known(b.id, true);
    expect(await lessonFirstOffer(db, kid, t.id, opts)).toEqual({ advised: true });
    const id = (await startWithLesson(db, kid, t.id, opts))!;
    const { items } = await planOf(id);
    // Held today: never asked, also not here.
    const held = await startWithLesson(db, kid, t.id, {
      ...opts,
      heldObjectives: new Set([b.id]),
    });
    if (held) expect((await planOf(held)).items.map((x) => x.objectiveId)).not.toContain(b.id);
    if (items[0].objectiveId === b.id) return;
  }
  throw new Error("No topic started with the objective that needs practice");
});

it("offers nothing without drafts, for another grade's topic, or for a wrong id", async () => {
  const kid = await child(5);
  const [mine] = await topicsOf(5, "MATH");
  const [theirs] = await topicsOf(6, "MATH");
  const off = { allowDraftContent: false };
  expect(await lessonFirstOffer(db, kid, mine.id, off)).toBeNull();
  for (const id of [theirs.id, "nonsense"]) {
    expect(await lessonFirstOffer(db, kid, id, opts)).toBeNull();
    expect(await startWithLesson(db, kid, id, opts)).toBeNull();
  }
});

it("a word lesson opens in the same way and counts as help", async () => {
  const kid = await child(6);
  for (const t of await topicsOf(6, "ENGHL")) {
    const id = await startWithLesson(db, kid, t.id, { ...opts, rng: seededRng(3) });
    if (!id) continue;
    expect(await openWordLesson(db, kid.id, id, drafts)).not.toBeNull();
    expect(await opensWithLesson(db, kid.id, id)).toBe(false);
    return;
  }
  throw new Error("No English topic with a lesson");
});
