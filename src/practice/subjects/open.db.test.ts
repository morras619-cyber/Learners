/**
 * The subject lessons as a child gets them, from the seeded question bank: every question on the list
 * opens its drawn lesson, opening it is recorded as help, and a screen without pictures never gets a
 * lesson that is about reading a map.
 */
import { afterAll, beforeAll, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { seededRng } from "../numbers";
import { createSession, questionsForTopics, scriptedAnswer, submitAnswer } from "../session";
import { askedQuestions } from "../words/bank";
import { openWordLesson, wordLessonOffered } from "../words/open";
import { ATTACHED } from "./attached";
import { MAPS, subjectLessons } from "./index";
import type { SubjectKind } from "./types";

const asked = askedQuestions(process.cwd());
const db = testDb();
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 240_000);
afterAll(() => db.$disconnect());

/** One round per question on the list, in this child's language. */
async function rounds(gradeNumber: number, language: "en" | "af") {
  const child = await db.learnerProfile.create({
    data: { nickname: "Lindi", gradeNumber, language, avatarKey: "lion", pinHash: "x" },
  });
  const topics = await db.topic.findMany({
    where: { curriculumVersion: { isActive: true }, grade: { number: gradeNumber } },
    select: { id: true },
  });
  const bank = await questionsForTopics(
    db,
    child,
    topics.map((t) => t.id),
    true,
  );
  const mine = bank.filter((q) => q.authoredKey && ATTACHED[q.authoredKey]);
  const out: { key: string; id: string }[] = [];
  for (const q of mine) {
    const id = await createSession(db, child, q.objective.topicId, [q], {
      size: 1,
      activity: "quick",
      inOrder: true,
      allowDraftContent: true,
      rng: seededRng(out.length + 1),
    });
    out.push({ key: q.authoredKey!, id: id! });
  }
  return { child, out };
}
const planOf = async (id: string) =>
  (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as {
    exampleBefore?: number[];
  };

it("every question on the list opens its own drawn lesson, and that is help", async () => {
  const drawn = { drafts: true, pictures: true, rng: seededRng(3) };
  for (const language of ["en", "af"] as const) {
    const seen: string[] = [];
    for (const grade of [4, 5, 6, 7]) {
      const { child, out } = await rounds(grade, language);
      for (const { key, id } of out) {
        expect(await wordLessonOffered(db, child.id, id, drawn), key).toBe(true);
        expect((await planOf(id)).exampleBefore).toBeUndefined();
        const lesson = await openWordLesson(db, child.id, id, drawn);
        expect(lesson, key).toMatchObject({
          language,
          subject: { kind: ATTACHED[key].kind, grade },
        });
        expect((await planOf(id)).exampleBefore).toEqual([0]);
        seen.push(key);
      }
    }
    expect(seen.sort()).toEqual(Object.keys(ATTACHED).sort());
  }
}, 240_000);

it("a round that helps in another way opens every drawn lesson on its second way", async () => {
  const oneWay: string[] = [];
  for (const language of ["en", "af"] as const)
    for (const grade of [4, 5, 6, 7]) {
      const { child, out } = await rounds(grade, language);
      for (const { key, id } of out) {
        await db.$executeRaw`UPDATE app.practice_sessions
          SET plan = plan || '{"lessonFirst": true, "secondWay": true}' WHERE id = ${id}::uuid`;
        const { subject } = (await openWordLesson(db, child.id, id, {
          drafts: true,
          pictures: true,
          rng: seededRng(3),
        }))!;
        const q = asked.find((x) => x.id === key && x.language === language)!;
        const ways = subjectLessons(q).filter((l) => l.kind === subject!.kind);
        const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
        // Several lessons of a kind can share their second way: the one that was opened is among them.
        const its = ways.filter((l) => same(l.another, subject!.steps));
        if (its.length > 0)
          expect(
            its.some((l) => same(l.steps, subject!.another)),
            key,
          ).toBe(true);
        else oneWay.push(key);
      }
    }
  // Two map questions have one way only (open question 493); the planner never offers those a second.
  expect([...new Set(oneWay)].sort()).toEqual(["SSG-G4-T2-01-04-Q4", "SSG-G4-T2-01-05-Q5"]);
}, 240_000);

it("without pictures: never a map lesson; with drafts off: nothing", async () => {
  const { child, out } = await rounds(4, "en");
  const seen = new Set<SubjectKind>();
  for (const { key, id } of out) {
    expect(await openWordLesson(db, child.id, id, { drafts: false, pictures: true })).toBeNull();
    const lesson = await openWordLesson(db, child.id, id, { drafts: true });
    // A map cannot be told in words. The other kinds can: the same lesson, as word steps.
    const { kind } = ATTACHED[key];
    seen.add(kind);
    if (MAPS.includes(kind)) expect(lesson?.subject, key).toBeUndefined();
    else {
      expect(lesson?.subject?.kind, key).toBe(kind);
      expect(lesson!.steps.length, key).toBeGreaterThan(2);
    }
  }
  expect([...seen].some((k) => MAPS.includes(k))).toBe(true);
  expect([...seen].some((k) => !MAPS.includes(k))).toBe(true);
}, 120_000);

it("after a wrong answer the drawn lesson starts with its second way, not when only opened again", async () => {
  const { child, out } = await rounds(6, "en");
  let turned = 0;
  for (const { id } of out) {
    const open = () =>
      openWordLesson(db, child.id, id, { drafts: true, pictures: true, rng: seededRng(4) });
    const lesson = (await open())!;
    const first = lesson.subject!;
    expect((await open())!.subject!.steps).toEqual(first.steps);
    await submitAnswer(db, child.id, {
      sessionId: id,
      index: 0,
      answer: await scriptedAnswer(db, id, 0, false),
      way: lesson.way, // as the screen says it
    });
    const after = (await open())?.subject;
    // Every question here starts its own day: what failed is carried over to later rounds.
    await db.practiceSession.delete({ where: { id } });
    // A new question after the help has its own example: compared only while it is the same one.
    if (!first.another || after?.question !== first.question) continue;
    expect(after.steps).toEqual(first.another);
    expect(after.another).toEqual(first.steps);
    turned++;
  }
  expect(turned).toBeGreaterThan(0);
}, 120_000);
