/**
 * Founder decision #114: a question or lesson with a known mistake reaches no child, by any door of
 * the website or the phone: chosen by the app, by its own address, or in work begun before. The
 * database keeps every row (controls), and answers already given stay. Made-up children only.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, learner: undefined as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", () => ({
  requireChild: async () => ({ learner: state.learner, deviceId: "d" }),
}));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
  notFound: () => {
    throw new Error("not found");
  },
}));

import { GET as lessonRoute } from "@/app/api/mobile/v1/lessons/[skillId]/route";
import { POST as startRoute } from "@/app/api/mobile/v1/practice/route";
import { GET as viewRoute } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { GET as testRoute } from "@/app/api/mobile/v1/tests/[testId]/route";
import { renderWholePage } from "@/app/kids/__fixtures__/render-page";
import LessonPage from "@/app/kids/lesson/[skillId]/page";
import { answerAction, startPracticeAction } from "@/app/kids/practice/actions";
import { testAnswerAction } from "@/app/kids/test/actions";
import type { Prisma } from "@/generated/prisma/client";
import { getLearnerDb } from "@/db/learner-db";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { lessonFor } from "@/diagnosis/checkup";
import { checkupAnswers, makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { journeyStartCheck } from "@/learning/engine/store";
import { phoneOf, stopSwitches } from "@/learning/planner/__fixtures__/stopped";
import { helpTonight } from "@/exams/help-tonight";
import { readyForTest } from "@/exams/ready";
import { addDays, createEvent, todayInSA } from "@/lib/calendar";
import { resetConfigForTests } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { hasPracticeQuestions, startPractice } from "@/practice/session";
import { addReplacedHeld } from "./__fixtures__/held-replaced";
import { HELD_LESSONS, HELD_QUESTIONS } from "./held-content";

const db = testDb();
state.db = db;
const opts = { allowDraftContent: true };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  await addReplacedHeld(db);
}, 600_000);
beforeEach(() => {
  for (const [k, v] of stopSwitches) vi.stubEnv(k, v);
  resetConfigForTests();
});
afterEach(async () => {
  vi.unstubAllEnvs();
  resetConfigForTests();
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

type Item = { questionId: string; authoredKey?: string };
const went = (go: Promise<unknown>) =>
  go.then(
    () => "nowhere",
    (e: Error) => e.message,
  );
const at = <K extends string>(key: K, id: string) => ({
  params: Promise.resolve({ [key]: id } as Record<K, string>),
});
const itemsOf = (row: { plan: unknown }) => (row.plan as { items: Item[] }).items;
const round = (id: string) => db.practiceSession.findUniqueOrThrow({ where: { id } });

/** A child who takes this question's subject and grade. */
async function childFor(key: string, email: string) {
  const q = await db.question.findUniqueOrThrow({
    where: { authoredKey: key },
    select: { id: true, objective: { select: { topicId: true } } },
  });
  const f = await makeFamily(db, email);
  await db.learnerProfile.update({
    where: { id: f.childId },
    data: {
      gradeNumber: Number(/-G(\d)-/.exec(key)![1]),
      homeLanguage: key.startsWith("AFRHL") ? "af" : "en",
    },
  });
  const learner = await getChild(db, f.parentId, f.childId);
  return { ...f, learner, topicId: q.objective.topicId, questionId: q.id };
}
/** While `work` runs, the held question is the only one of its topic. */
async function onlyHeldLeft<T>(c: { topicId: string; questionId: string }, work: () => Promise<T>) {
  const others = await db.question.findMany({
    where: { objective: { topicId: c.topicId }, id: { not: c.questionId } },
    select: { id: true, status: true },
  });
  await db.question.updateMany({
    where: { id: { in: others.map((o) => o.id) } },
    data: { status: "retired" },
  });
  try {
    return await work();
  } finally {
    for (const status of new Set(others.map((o) => o.status)))
      await db.question.updateMany({
        where: { id: { in: others.filter((o) => o.status === status).map((o) => o.id) } },
        data: { status },
      });
  }
}
const KEY = "AFRFAL-G7-T1-02-01-Q6";
/** A round begun before the question was held: `place` is where it stands in the round. */
async function oldRound(c: Awaited<ReturnType<typeof childFor>>, place: number) {
  const only = await onlyHeldLeft(c, () => startPractice(db, c.learner, c.topicId, opts));
  const held = itemsOf(await round(only!))[0];
  expect(held.questionId).toBe(c.questionId);
  await db.practiceSession.delete({ where: { id: only! } });
  const id = (await startPractice(getLearnerDb(), c.learner, c.topicId, opts))!;
  const s = await round(id);
  const rest = itemsOf(s);
  const items = [...rest.slice(0, place), held, ...rest.slice(place)];
  const plan = JSON.parse(JSON.stringify({ ...(s.plan as object), items }));
  await db.practiceSession.update({ where: { id }, data: { plan: plan as Prisma.InputJsonValue } });
  return { id, rest };
}

describe("held questions (#114)", () => {
  it("the database still holds every one of them; a child's view finds none, and all the others", async () => {
    const held = { authoredKey: { in: [...HELD_QUESTIONS] } };
    expect(await db.question.count({ where: held })).toBe(HELD_QUESTIONS.size);
    expect(await getLearnerDb().question.count({ where: held })).toBe(0);
    expect(await getLearnerDb().question.count()).toBe(
      (await db.question.count()) - HELD_QUESTIONS.size,
    );
  });

  it.each([...HELD_QUESTIONS])("%s cannot be chosen for a round, website or phone", async (key) => {
    const c = await childFor(key, "chosen@example.test");
    state.learner = c.learner;
    const phone = await phoneOf(db, c.parentId, c.childId);
    await onlyHeldLeft(c, async () => {
      // Control: without the containment this round would ask it.
      expect(await hasPracticeQuestions(db, c.learner, c.topicId, true)).toBe(true);
      expect(await went(startPracticeAction(c.topicId))).not.toMatch(/^to:\/kids\/practice\//);
      const r = await startRoute(phone("practice", { topicId: c.topicId }));
      expect(r.status).toBe(404);
    });
    // Control: the rest of the topic is still practised.
    expect(await went(startPracticeAction(c.topicId))).toMatch(/^to:\/kids\/practice\//);
  });

  it("a round begun before: still to come, it is taken out; the rest carries on", async () => {
    const c = await childFor(KEY, "later@example.test");
    const r = await oldRound(c, 2);
    const phone = await phoneOf(db, c.parentId, c.childId);
    const v = await (await viewRoute(phone(`practice/${r.id}`), at("sessionId", r.id))).json();
    expect(v.current).not.toBeNull();
    expect(itemsOf(await round(r.id)).map((i) => i.questionId)).toEqual(
      r.rest.map((i) => i.questionId),
    );
  });

  it("a round begun before: on the screen now, it is not marked and the answers stay", async () => {
    const c = await childFor(KEY, "screen@example.test");
    state.learner = c.learner;
    const r = await oldRound(c, 0);
    // One answer to it from before it was held.
    await db.attempt.create({
      data: {
        practiceSessionId: r.id,
        learnerProfileId: c.childId,
        questionId: c.questionId,
        objectiveId: (await db.question.findUniqueOrThrow({ where: { id: c.questionId } }))
          .objectiveId,
        questionIndex: 0,
        shown: {},
        answerGiven: "a",
        isCorrect: true,
      },
    });
    const s = await round(r.id);
    const items = itemsOf(s);
    const again = [items[0], items[0], ...items.slice(1)];
    await db.practiceSession.update({
      where: { id: r.id },
      data: { plan: JSON.parse(JSON.stringify({ ...(s.plan as object), items: again })) },
    });
    await answerAction({ sessionId: r.id, index: 1, answer: "a" }).catch(() => null);
    const after = await round(r.id);
    expect(after.completedAt).not.toBeNull();
    expect(itemsOf(after)).toHaveLength(1);
    // What was answered is history, also when the question is held now.
    const kept = await db.attempt.findMany({ where: { practiceSessionId: r.id } });
    expect(kept).toMatchObject([{ questionId: c.questionId, answerGiven: "a", isCorrect: true }]);
  });

  it.each(["en", "af"] as const)(
    "a parent is never given one to ask at supper (%s); other questions still come",
    async (language) => {
      const c = await childFor("AFRHL-G4-T1-04-03-Q3", "supper@example.test");
      const [eventId] = await createEvent(
        db,
        c.parentId,
        c.childId,
        {
          kind: "test",
          title: "Taaltoets",
          date: addDays(todayInSA(), 7),
          subjectCode: "AFRHL",
          topicIds: [c.topicId],
        },
        opts,
      );
      const help = async () =>
        (await readyForTest(db, c.parentId, eventId, { ...opts, language })).help;
      await onlyHeldLeft(c, async () => {
        const topic = await db.topic.findUniqueOrThrow({ where: { id: c.topicId } });
        // Control: the full database would give it.
        const full = await helpTonight(db, c.learner, topic, "AFRHL", opts);
        expect(JSON.stringify(full.questions)).toMatch(/maandag/);
        expect((await help())?.questions).toEqual([]);
      });
      expect((await help())?.questions.length).toBeGreaterThan(0);
    },
  );

  it("another family's round is never touched", async () => {
    const c = await childFor(KEY, "mine@example.test");
    const r = await oldRound(c, 2);
    const other = await makeFamily(db, "theirs@example.test");
    const phone = await phoneOf(db, other.parentId, other.childId);
    const res = await viewRoute(phone(`practice/${r.id}`), at("sessionId", r.id));
    expect(res.status).toBe(404);
    expect(itemsOf(await round(r.id)).some((i) => i.questionId === c.questionId)).toBe(true);
  });

  it("a test begun before: taken out when opened on the phone, never marked on the website", async () => {
    const c = await childFor(KEY, "test@example.test");
    state.learner = c.learner;
    const r = await oldRound(c, 1);
    const items = itemsOf(await round(r.id)).map((i) => ({
      questionId: i.questionId,
      objectiveId: "",
      topicId: c.topicId,
      variant: i,
    }));
    const subject = await db.subject.findUniqueOrThrow({ where: { code: "AFRFAL" } });
    const make = (list: unknown[]) =>
      db.practiceTest.create({
        data: {
          learnerProfileId: c.childId,
          subjectId: subject.id,
          minutes: 30,
          plan: JSON.parse(
            JSON.stringify({ language: "en", items: list, onPaper: [], showsDraft: true }),
          ),
        },
      });
    const phone = await phoneOf(db, c.parentId, c.childId);
    const t = await make(items);
    await testRoute(phone(`tests/${t.id}`), at("testId", t.id));
    const left = itemsOf(await db.practiceTest.findUniqueOrThrow({ where: { id: t.id } }));
    expect(left.map((i) => i.questionId)).toEqual(r.rest.map((i) => i.questionId));
    const now = await make([items[1], ...items]);
    expect(await testAnswerAction({ testId: now.id, index: 0, answer: "a" })).toEqual({
      ok: false,
      reason: "not_found",
    });
    expect(await db.practiceTestAnswer.count({ where: { practiceTestId: now.id } })).toBe(0);
  });
});

describe("held lessons (#114)", () => {
  it.each(HELD_LESSONS.map((l) => l.skill))(
    "%s: the held lesson is never shown, nor the first one again in its place",
    async (code) => {
      const f = await makeFamily(db, "lesson@example.test");
      state.learner = f.learner;
      const skill = await skillRow(db, code);
      // Control: the lesson is there.
      expect((await lessonFor(db, f.learner, skill.id, true, 2))?.explanation).toBe(2);
      const seen = await lessonFor(getLearnerDb(), f.learner, skill.id, true, 2);
      expect(seen).toMatchObject({ explanation: 1, hasOtherWay: false });
      const phone = await phoneOf(db, f.parentId, f.childId);
      const get = async (way: number) => {
        const r = await lessonRoute(
          phone(`lessons/${skill.id}?way=${way}`),
          at("skillId", skill.id),
        );
        return { status: r.status, body: await r.json() };
      };
      expect(await get(1)).toMatchObject({ status: 200, body: { explanation: 1 } });
      // Asked for "another way": the phone refuses, the website goes to the topic (held-steps.ts).
      expect(await get(2)).toEqual({ status: 404, body: { error: "not_available" } });
      const page = (way: string) =>
        renderWholePage(
          LessonPage({
            params: Promise.resolve({ skillId: skill.id }),
            searchParams: Promise.resolve({ way }),
          } as never),
        );
      expect(await page("1")).toContain("<");
      await expect(page("2")).rejects.toThrow(`to:/kids/topics/${seen!.topicId}`);
    },
  );

  it("control: another skill keeps its second lesson", async () => {
    const f = await makeFamily(db, "other@example.test");
    const skill = await skillRow(db, "FR6-ADDSUB");
    expect(await lessonFor(getLearnerDb(), f.learner, skill.id, true, 2)).toMatchObject({
      explanation: 2,
      hasOtherWay: true,
    });
  });

  it("a teaching sitting that would need the held lesson is not started; others are", async () => {
    const f = await makeFamily(db, "journey@example.test");
    const wrong = { answers: 6, right: 0, days: 3, code: "EQUIV_ADDS_SAME_NUMBER" };
    await checkupAnswers(db, f.childId, "FR6-EQUIV", new Date(), wrong);
    const can = async (view: typeof db, skill: string, mixUp: string) =>
      (await journeyStartCheck(view, f.childId, skill, mixUp)).ok;
    expect(await can(db, "FR6-EQUIV", "EQUIV_ADDS_SAME_NUMBER")).toBe(true);
    expect(await can(getLearnerDb(), "FR6-EQUIV", "EQUIV_ADDS_SAME_NUMBER")).toBe(false);
    await checkupAnswers(db, f.childId, "FR6-ADDSUB", new Date(), {
      ...wrong,
      code: "ADDS_TOPS_AND_BOTTOMS",
    });
    expect(await can(getLearnerDb(), "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS")).toBe(true);
  });
});
