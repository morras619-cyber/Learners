/**
 * Gap 7 (FD-0098) with the real database and made-up children: a right answer straight after a
 * lesson is never told as "alone", to the child, the parent or on the test card, on any device;
 * and what old records cannot tell is never told as "alone" either. No stored row changes.
 */
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from "vitest";

vi.mock("server-only", () => ({}));

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { learningPageData } from "@/app/account/children/[childId]/learning/learning-data";
import { ProgressDetails } from "@/app/account/children/[childId]/progress/ProgressDetails";
import { ProgressView } from "@/app/account/children/[childId]/progress/ProgressView";
import type { Prisma } from "@/generated/prisma/client";
import { childProgress as familyPage, weeklySummary } from "@/dashboard/dashboard";
import { parentProgress } from "@/dashboard/parent-progress";
import { countedOf, tally } from "@/dashboard/day-work";
import { HELD_QUESTIONS } from "@/curriculum/held-content";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { readyForTest } from "@/exams/ready";
import { readiness } from "@/exams/readiness";
import { startChosenTest } from "@/exams/practice-test";
import { progressForReady } from "@/exams/ready-evidence";
import { evidenceLines } from "@/i18n/parent/evidence";
import { checkupAnswers, makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { addDays, createEvent, todayInSA } from "@/lib/calendar";
import { resetConfigForTests } from "@/lib/config";
import { missionFacts } from "@/missions/mission";
import { ChildNotFoundError, getChild } from "@/lib/learners";
import { parentChildProgress, parentHome } from "@/lib/mobile-parent";
import { childProgress as childOwnPage, learningProgress } from "@/practice/child-progress";
import { TOP_LEVEL } from "@/practice/levels";
import { computeMastery } from "@/practice/mastery";
import { openRound } from "@/practice/open-round";
import {
  practiceView,
  scriptedAnswer,
  scriptedHelpAnswer,
  startPractice,
  submitAnswer,
  submitHelp,
  tutorExample,
} from "@/practice/session";
import {
  COUNTED_SINCE,
  evidenceOf,
  evidenceReader,
  ownAnswerIds,
  progressFromOwnWork,
} from "./child";

const db = testDb();
const NOW = new Date("2027-03-17T10:00:00Z");
/** Days before NOW, then minutes after that. */
const ago = (days: number, minutes = 0) =>
  new Date(NOW.getTime() - days * 86_400_000 + minutes * 60_000);
const o = (language: "en" | "af" = "en") => ({
  language,
  allowDraftContent: true,
  teachingEngine: true,
  now: NOW,
});

type Topic = Awaited<ReturnType<typeof findTopic>>;
const findTopic = () =>
  db.topic.findFirstOrThrow({
    where: {
      subject: { code: "MATH" },
      grade: { number: 6 },
      code: { not: "G6-T2-05" },
      kind: "topic",
      AND: [
        { objectives: { some: { questions: { some: { source: "template" } } } } },
        { objectives: { some: { questions: { none: {} } } } },
      ],
    },
    include: { objectives: { include: { questions: { take: 1 } } } },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });
let topic: Topic;
let practisable: Topic["objectives"];

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  topic = await findTopic();
  practisable = topic.objectives.filter((x) => x.questions.length > 0);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  vi.stubEnv("INTELLIGENT_HOME", "true");
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
const family = () => makeFamily(db, `evidence-${++made}@example.test`, "Neo");

type Q = {
  right?: boolean;
  hint?: boolean;
  example?: boolean;
  objective?: number;
  /** How hard it was; not given: the records do not say. */
  level?: number;
};
let prompt = 0;
/** One round of everyday practice, a question a minute, each one new. */
async function round(childId: string, at: Date, qs: Q[], plan: object = { allowDraft: true }) {
  const s = await db.practiceSession.create({
    data: {
      learnerProfileId: childId,
      topicId: topic.id,
      startedAt: at,
      completedAt: at,
      plan: plan as Prisma.InputJsonValue,
    },
  });
  await db.attempt.createMany({
    data: qs.map((q, i) => ({
      practiceSessionId: s.id,
      learnerProfileId: childId,
      objectiveId: practisable[q.objective ?? 0].id,
      questionId: practisable[q.objective ?? 0].questions[0].id,
      questionIndex: i,
      shown: { prompt: `Question ${++prompt}`, ...(q.level && { level: q.level }) },
      answerGiven: "1",
      isCorrect: q.right ?? true,
      hintShown: q.hint ?? false,
      exampleShown: q.example ?? false,
      answeredAt: new Date(at.getTime() + (i + 1) * 60_000),
    })),
  });
  return s.id;
}
/** The level everyday practice stored, whatever the answers were. */
const strong = (childId: string) =>
  db.mastery.createMany({
    data: practisable.map((x) => ({
      learnerProfileId: childId,
      objectiveId: x.id,
      level: "strong" as const,
      attemptsCount: 20,
      correctCount: 20,
      sessionsCount: 4,
    })),
  });
const classes = async (childId: string) =>
  (await evidenceOf(db, childId)).sort((a, b) => +a.at - +b.at).map((a) => a.how);

describe("the class of each answer", () => {
  it("“Show me how”, then right in the same round: not alone; another kind of question: alone", async () => {
    expect(practisable.length).toBeGreaterThan(1);
    const f = await family();
    await round(f.childId, ago(3), [{ example: true }, {}, { objective: 1 }]);
    expect(await classes(f.childId)).toEqual(["supported", "after_teaching", "own"]);
  });

  it("on a second phone the same day: still straight after; the next day: alone", async () => {
    const f = await family();
    await round(f.childId, ago(3), [{ example: true }]);
    await round(f.childId, ago(3, 180), [{}]);
    await round(f.childId, ago(2), [{}]);
    expect(await classes(f.childId)).toEqual(["supported", "after_teaching", "own"]);
  });

  it("a wrong answer is explained: the rest of that round on it is not alone, another round is", async () => {
    const f = await family();
    await round(f.childId, ago(3), [{}, { right: false }, {}]);
    await round(f.childId, ago(3, 60), [{}]);
    expect(await classes(f.childId)).toEqual(["own", "own", "after_teaching", "own"]);
  });

  it("after a break: only without practice of it in between", async () => {
    const [a, b] = [await family(), await family()];
    for (const f of [a, b]) await round(f.childId, ago(12), [{}]);
    await round(b.childId, ago(4), [{}]);
    for (const f of [a, b]) await round(f.childId, ago(1), [{}]);
    expect(await classes(a.childId)).toEqual(["own", "after_break"]);
    expect((await classes(b.childId)).at(-1)).toBe("own");
  });

  it("an old round that kept no help, or a question that is gone: not known", async () => {
    const f = await family();
    await round(f.childId, ago(20), [{}, { hint: true }], {});
    const id = await round(f.childId, ago(10), [{}]);
    await db.attempt.updateMany({ where: { practiceSessionId: id }, data: { shown: {} } });
    expect(await classes(f.childId)).toEqual(["not_known", "supported", "not_known"]);
  });

  it("“Show me how” opened on one phone and never answered: not known elsewhere that day", async () => {
    const f = await family();
    await round(f.childId, ago(3), [{ objective: 1 }], {
      allowDraft: true,
      exampleBefore: [1],
      items: [{}, { objectiveId: practisable[0].id }],
    });
    await round(f.childId, ago(3, 30), [{}]);
    await round(f.childId, ago(1), [{}]);
    expect(await classes(f.childId)).toEqual(["own", "not_known", "own"]);
  });

  it("the same, played through the real practice screens", async () => {
    const f = await family();
    const child = await getChild(db, f.parentId, f.childId);
    // One kind of question only: a round chosen by chance need not ask the same work twice.
    const heldObjectives = new Set(practisable.slice(1).map((x) => x.id));
    const id = await startPractice(db, child, topic.id, {
      allowDraftContent: true,
      now: ago(1),
      heldObjectives,
    });
    if (typeof id !== "string") throw new Error("no round");
    // Chance can draw the same question twice. Here it always does; opening the round, as the page
    // and the phone do, puts another in its place (WP02).
    const plan = (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as {
      items: Prisma.InputJsonObject[];
    };
    plan.items[1] = { ...plan.items[0] };
    await db.practiceSession.update({ where: { id }, data: { plan } });
    expect(await openRound(db, f.childId, id)).toBe(true);
    expect(await tutorExample(db, f.childId, id)).not.toBeNull();
    for (const index of [0, 1, 2, 3]) {
      const answer = await scriptedAnswer(db, id, index, true);
      const r = await submitAnswer(db, f.childId, { sessionId: id, index, answer }, ago(1, index));
      expect(r.ok).toBe(true);
    }
    const all = (await evidenceOf(db, f.childId)).sort((a, b) => a.index - b.index);
    expect(all[0].how).toBe("supported");
    for (const a of all.slice(1))
      expect(a.how).toBe(a.objectiveId === all[0].objectiveId ? "after_teaching" : "own");
    expect(all.some((a) => a.how === "after_teaching")).toBe(true);
  });
});

describe("what is said", () => {
  /** Two rounds, each with a lesson first, and everything after it right. */
  async function taughtOnly() {
    const f = await family();
    for (const day of [5, 2])
      for (const objective of practisable.keys())
        await round(f.childId, ago(day, objective * 20), [
          { objective, example: true },
          ...Array.from({ length: 6 }, () => ({ objective })),
        ]);
    await strong(f.childId);
    return f;
  }
  /** The same work without a lesson, with the level everyday practice keeps with each answer. */
  async function alone() {
    const f = await family();
    for (const day of [5, 2])
      for (const objective of practisable.keys())
        await round(
          f.childId,
          ago(day, objective * 20),
          Array.from({ length: 6 }, () => ({ objective, level: TOP_LEVEL })),
        );
    await strong(f.childId);
    return f;
  }
  const stateFor = async (f: { parentId: string; childId: string }) => {
    const child = await getChild(db, f.parentId, f.childId);
    const { subjects } = await learningProgress(db, child, { allowDraftContent: true });
    return subjects.flatMap((s) => s.items).find((x) => x.topicId === topic.id)?.state;
  };

  it("to the child: not “on my own” after lessons only; it is, when done without them", async () => {
    expect(await stateFor(await taughtOnly())).not.toBe("alone");
    expect(await stateFor(await alone())).toBe("alone");
  });

  it("to the parent, on the website and the phone alike: with help, and why", async () => {
    const f = await taughtOnly();
    const n = 2 * practisable.length;
    for (const language of ["en", "af"] as const) {
      const p = await parentProgress(db, f.parentId, f.childId, o(language));
      const counted = countedOf(p.work);
      expect(counted.own.of).toBe(0);
      expect(counted.helped).toEqual({ right: 7 * n, of: 7 * n });
      expect(counted.kinds.taught).toEqual({ right: 6 * n, of: 6 * n });
      const both = evidenceLines(counted, language);
      const lines = [...both.shown, ...both.folded];
      expect(lines.join(" ")).toContain(language === "af" ? "Net ná 'n les" : "Straight after");
      expect(lines.join(" ")).not.toMatch(
        /%|master|proven|diagnos|struggl|sukkel|because of|danksy/i,
      );
      const phone = await parentChildProgress(db, f.parentId, f.childId, o(language));
      expect(phone!.answers).toMatchObject({ own: counted.own, helped: counted.helped });
      expect(phone!.answers.kinds).toEqual(both);
    }
  });

  it("on the family page: never “Strong” from lessons only; stored marks and levels stay", async () => {
    const f = await taughtOnly();
    const stored = () =>
      Promise.all([
        db.mastery.findMany({
          where: { learnerProfileId: f.childId },
          orderBy: { objectiveId: "asc" },
        }),
        db.attempt.findMany({ where: { learnerProfileId: f.childId }, orderBy: { id: "asc" } }),
      ]);
    const before = await stored();
    const page = JSON.stringify(await familyPage(db, f.parentId, f.childId));
    expect(page).not.toContain('"strong"');
    expect(JSON.stringify(await familyPage(db, ...(await alone().then(ids))))).toContain(
      '"strong"',
    );
    expect(await stored()).toEqual(before);
  });
  const ids = (f: { parentId: string; childId: string }) => [f.parentId, f.childId] as const;

  it("on the test card: lessons only never make a topic Ready", async () => {
    const card = async (f: { parentId: string; childId: string }) => {
      const [eventId] = await createEvent(
        db,
        f.parentId,
        f.childId,
        {
          kind: "test",
          title: "Maths test",
          date: addDays(todayInSA(NOW), 10),
          subjectCode: "MATH",
          topicIds: [topic.id],
        },
        { allowDraftContent: true, now: NOW },
      );
      const r = await readyForTest(db, f.parentId, eventId, { allowDraftContent: true, now: NOW });
      return r.card!.topics[0].readiness;
    };
    expect(await card(await alone())).toBe("ready");
    expect(await card(await taughtOnly())).not.toBe("ready");
  });

  it("a difficulty is never hidden: the cautious flag and the date stay as stored", async () => {
    const f = await taughtOnly();
    await db.mastery.updateMany({
      where: { learnerProfileId: f.childId },
      data: { needsPractice: true },
    });
    for (const r of await progressFromOwnWork(db, f.childId, [topic.id]))
      expect([r.needsPractice, r.level]).toEqual([true, "getting_started"]);
  });

  describe("needing help is not the same as knowing too little (#117, WP01)", () => {
    const wrong = (n: number): Q[] => Array.from({ length: n }, () => ({ right: false }));
    const right = (n: number): Q[] => Array.from({ length: n }, () => ({}));
    /** Rounds on one kind of question, and the progress the real rule stores for them. */
    async function rounds(...all: Q[][]) {
      const f = await family();
      for (const [i, qs] of all.entries()) await round(f.childId, ago(2 * (all.length - i)), qs);
      const counted = all.flat().filter((q) => !q.hint && !q.example);
      const attempts = counted.length;
      const sessions = all.filter((qs) => qs.some((q) => !q.hint && !q.example)).length;
      const recent = counted.map((q) => q.right ?? true);
      await db.mastery.create({
        data: {
          learnerProfileId: f.childId,
          objectiveId: practisable[0].id,
          attemptsCount: attempts,
          correctCount: recent.filter(Boolean).length,
          sessionsCount: sessions,
          ...computeMastery({ attempts, sessions, recent }),
        },
      });
      const child = await getChild(db, f.parentId, f.childId);
      const { subjects } = await learningProgress(db, child, { allowDraftContent: true });
      const item = subjects.flatMap((s) => s.items).find((x) => x.topicId === topic.id);
      const [row] = await progressFromOwnWork(db, f.childId, [topic.id]);
      const card = readiness({
        ...row,
        test: null,
        levels: row.level === "not_started" ? [] : [row.level],
      });
      return { state: item?.state, needs: item?.needsTeaching, own: row.sessions, card };
    }

    it("one bad round: too early to say, on the progress page and the test card", async () => {
      expect(await rounds(wrong(10))).toMatchObject({
        state: "unknown",
        needs: false,
        card: "too_early",
      });
    });

    it("wrong again after explanations, almost nothing alone: help is needed, and it is said", async () => {
      // The second round begins with "Show me how", so nothing in it is the child's own work.
      const r = await rounds(wrong(5), [{ example: true, right: false }, ...wrong(5)]);
      expect(r).toEqual({ state: "learning", needs: true, own: 1, card: "needs_work" });
    });

    it("good rounds and then one bad one: not called a difficulty", async () => {
      const r = await rounds(right(5), right(5), wrong(10));
      expect(r).toMatchObject({ state: "learning", needs: false });
      expect(r.card).not.toBe("needs_work");
    });

    it("right after help only: still not known, never a difficulty and never alone", async () => {
      const taught: Q[] = [{ example: true }, ...right(5)];
      expect(await rounds(taught, taught)).toMatchObject({ state: "unknown", needs: false });
    });

    it("still wrong WITH a hint or example, round after round: help is needed, alone is not known", async () => {
      const aided: Q[] = [
        ...Array.from({ length: 2 }, () => ({ hint: true, right: false })),
        { example: true, right: false },
      ];
      const r = await rounds(aided, aided);
      expect(r).toEqual({ state: "learning", needs: true, own: 0, card: "needs_work" });
      // The same number of them in one round: too early.
      expect((await rounds([...aided, ...aided])).needs ?? false).toBe(false);
      // Right with the hint is not wrong, and is not alone.
      const well: Q[] = Array.from({ length: 5 }, () => ({ hint: true }));
      expect((await rounds(well, well)).needs ?? false).toBe(false);
    });

    it("right answers with help do not hide what is wrong without it", async () => {
      const mixed: Q[] = [...wrong(3), ...Array.from({ length: 7 }, () => ({ hint: true }))];
      expect(await rounds(mixed, mixed)).toMatchObject({ needs: true, card: "needs_work" });
    });

    /** What the family page suggests, and what the week's mail names. */
    const toParent = async (f: { parentId: string; childId: string }) => {
      const { suggestions } = await familyPage(db, f.parentId, f.childId);
      const week = await weeklySummary(db, f.parentId, NOW);
      return [suggestions.length, week.children[0].needsPractice.length];
    };

    it("played through the real screens: one bad round, two of them, and new work of their own", async () => {
      const heldObjectives = new Set(practisable.slice(1).map((x) => x.id));
      /** A whole round; after a wrong answer the child gets it right with help. */
      async function play(
        f: { parentId: string; childId: string },
        day: number,
        right: boolean,
        example = false,
      ) {
        const child = await getChild(db, f.parentId, f.childId);
        const o = { allowDraftContent: true, now: ago(day), heldObjectives };
        const id = await startPractice(db, child, topic.id, o);
        if (typeof id !== "string") throw new Error("no round");
        for (let n = 1; n < 60; n++) {
          await openRound(db, f.childId, id);
          const v = (await practiceView(db, f.childId, id))!;
          const at = ago(day, n);
          if (v.help) {
            const help = (await scriptedHelpAnswer(db, id, true))!;
            expect((await submitHelp(db, f.childId, { sessionId: id, ...help }, at)).ok).toBe(true);
          } else if (v.completed) return;
          else {
            if (example) expect(await tutorExample(db, f.childId, id)).not.toBeNull();
            const answer = await scriptedAnswer(db, id, v.index, right);
            const sent = { sessionId: id, index: v.index, answer };
            const r = await submitAnswer(db, f.childId, sent, at);
            expect(r).toMatchObject({ ok: true, correct: right });
          }
        }
        throw new Error("the round did not end");
      }
      const said = async (f: { parentId: string; childId: string }) => {
        const child = await getChild(db, f.parentId, f.childId);
        const { subjects } = await learningProgress(db, child, { allowDraftContent: true });
        const item = subjects.flatMap((s) => s.items).find((x) => x.topicId === topic.id);
        const [{ needsPractice: stored }] = await db.mastery.findMany({
          where: { learnerProfileId: f.childId },
        });
        const plan = (await progressForReady(db, f.childId, [topic.id])).map(
          (r) => r.needsPractice,
        );
        const facts = await missionFacts(db, child, { allowDraftContent: true, now: NOW });
        return {
          state: item?.state,
          needs: item?.needsTeaching,
          stored,
          plan: plan.includes(true),
          mission: facts.topics.find((t) => t.id === topic.id)?.state === "flagged",
        };
      };
      vi.stubEnv("EARLY_HELP", "true");
      resetConfigForTests();
      const [a, b] = [await family(), await family()];
      await play(a, 9, false);
      expect(await said(a)).toMatchObject({
        state: "unknown",
        needs: false,
        plan: false,
        mission: false,
      });
      expect(await toParent(a)).toEqual([0, 0]);
      await play(a, 7, false);
      expect(await said(a)).toEqual({
        state: "learning",
        needs: true,
        stored: true,
        plan: true,
        mission: true,
      });
      expect(await toParent(a)).toEqual([1, 1]);
      await play(a, 5, true);
      expect(await said(a)).toMatchObject({
        state: "learning",
        needs: false,
        plan: false,
        mission: false,
      });
      expect(await toParent(a)).toEqual([0, 0]);

      for (const day of [9, 7]) await play(b, day, true);
      await play(b, 5, false);
      // The stored flag does go up here (and is not changed): nobody may read it as a difficulty.
      expect(await said(b)).toMatchObject({
        needs: false,
        stored: true,
        plan: false,
        mission: false,
      });
      expect(await toParent(b)).toEqual([0, 0]);
      // Without INTELLIGENT_HOME those pages still read the stored flag, as they always did.
      vi.stubEnv("INTELLIGENT_HOME", "false");
      resetConfigForTests();
      expect(await toParent(b)).toEqual([1, 1]);
      expect(await said(b)).toMatchObject({ plan: true, mission: true });
      vi.stubEnv("INTELLIGENT_HOME", "true");
      resetConfigForTests();

      // Only ever tried with an example: no flag is stored, and the difficulty is still seen. Then
      // right with an example: help works, and the need stays until the child is right alone.
      const c = await family();
      const seen = { state: "learning", needs: true, stored: false, plan: true, mission: true };
      await play(c, 9, false, true);
      // Tried once, with help only: shown as done and not known yet, neither left out nor a need.
      const once = { state: "unknown", needs: false, plan: false, mission: false };
      expect(await said(c)).toMatchObject(once);
      await play(c, 7, false, true);
      expect(await said(c)).toEqual(seen);
      expect(await toParent(c)).toEqual([1, 1]);
      await play(c, 5, true, true);
      expect(await said(c)).toEqual(seen);
      await play(c, 3, true);
      expect(await said(c)).toMatchObject({ needs: false, plan: false, mission: false });
    });

    it("right straight after an example is not the child's own recovery", async () => {
      const taught: Q[] = [{ example: true }, ...right(9)];
      expect(await rounds(wrong(5), wrong(5), taught, taught)).toMatchObject({
        needs: true,
        card: "needs_work",
      });
      const alone = await rounds(wrong(5), wrong(5), taught, right(10));
      expect(alone.needs).toBe(false);
    });

    const stored = (childId: string, data: object = {}) =>
      db.mastery.create({
        data: {
          learnerProfileId: childId,
          objectiveId: practisable[0].id,
          level: "strong",
          attemptsCount: 20,
          correctCount: 20,
          sessionsCount: 4,
          ...data,
        },
      });
    const read = async (childId: string) => {
      const [{ level, sessions, difficulty }] = await progressFromOwnWork(db, childId, [topic.id]);
      return { level, sessions, difficulty };
    };

    it("a stored level without answers behind it: started, never strong, never “over”", async () => {
      const [f, g] = [await family(), await family()];
      await stored(f.childId);
      expect(await read(f.childId)).toEqual({
        level: "getting_started",
        sessions: 1,
        difficulty: "not_established",
      });
      await stored(g.childId, { needsPractice: true });
      expect((await read(g.childId)).difficulty).toBe("cannot_tell");
    });

    it("strong, all of it alone, but no level on record: not strong; with the top level: strong", async () => {
      const of = async (...levels: (number | undefined)[]) => {
        const f = await family();
        await stored(f.childId);
        for (const [i, level] of levels.entries())
          await round(
            f.childId,
            ago(2 * (levels.length - i)),
            right(5).map((q) => ({ ...q, level })),
          );
        expect(new Set(await classes(f.childId))).toEqual(new Set(["own"]));
        return (await read(f.childId)).level;
      };
      expect(await of(undefined, undefined)).toBe("building_confidence");
      expect(await of(1, 1)).toBe("building_confidence");
      expect(await of(TOP_LEVEL, TOP_LEVEL)).toBe("strong");
      // Some of it kept no level: the rest shows it. And the climb itself counts, as it is stored.
      expect(await of(TOP_LEVEL, undefined)).toBe("strong");
      expect(await of(1, TOP_LEVEL - 1)).toBe("strong");
      expect(await of(undefined, 1)).toBe("building_confidence");
    });

    it("answers that cannot be used prove nothing: no question, no record of help, or taken out", async () => {
      const spoil = async (how: (childId: string) => Promise<unknown>) => {
        const f = await family();
        for (const day of [6, 4, 2]) await round(f.childId, ago(day), wrong(5));
        await stored(f.childId, { level: "getting_started", needsPractice: true });
        expect((await read(f.childId)).difficulty).toBe("established");
        await how(f.childId);
        const child = await getChild(db, f.parentId, f.childId);
        const { subjects } = await learningProgress(db, child, { allowDraftContent: true });
        const item = subjects.flatMap((s) => s.items).find((x) => x.topicId === topic.id);
        expect(item).toMatchObject({ state: "unknown", needsTeaching: false });
        expect(await toParent(f)).toEqual([0, 0]);
        return read(f.childId);
      };
      const nothing = { level: "getting_started", sessions: 1, difficulty: "cannot_tell" };
      const mine = (learnerProfileId: string) => ({ where: { learnerProfileId } });
      expect(
        await spoil((id) => db.attempt.updateMany({ ...mine(id), data: { questionId: null } })),
      ).toEqual(nothing);
      expect(
        await spoil((id) => db.practiceSession.updateMany({ ...mine(id), data: { plan: {} } })),
      ).toEqual(nothing);
      const held = await db.question.findFirstOrThrow({
        where: { authoredKey: { in: [...HELD_QUESTIONS] } },
        select: { id: true },
      });
      expect(
        await spoil((id) => db.attempt.updateMany({ ...mine(id), data: { questionId: held.id } })),
      ).toEqual(nothing);
    });

    describe("a question had a mistake (E05, E06)", () => {
      /** A question under an id from the list of corrections, never asked again. */
      const questionAs = async (authoredKey: string) => {
        const old = await db.question.findUnique({ where: { authoredKey } });
        if (old) return old.id;
        const like = await db.question.findFirstOrThrow({
          where: { source: "authored" },
          omit: { id: true, createdAt: true, updatedAt: true },
        });
        const made = await db.question.create({
          data: {
            ...(like as Prisma.QuestionUncheckedCreateInput),
            authoredKey,
            objectiveId: practisable[0].id,
            status: "retired",
          },
        });
        return made.id;
      };
      const MARKING = "NST-G5-T4-03-04-Q1";
      const LABEL = "NST-G6-T2-03-02-Q2";
      /** From now on this round was on that question. */
      const wasOn = async (session: string, key: string) =>
        db.attempt.updateMany({
          where: { practiceSessionId: session },
          data: { questionId: await questionAs(key), misconceptionCode: "SOME_MIX_UP" },
        });
      const marks = (childId: string) =>
        db.attempt.findMany({ where: { learnerProfileId: childId }, orderBy: { id: "asc" } });
      const parentSees = async (f: { parentId: string; childId: string }) => {
        const p = await parentProgress(db, f.parentId, f.childId, o());
        return { ...countedOf(p.work), facts: p.facts };
      };

      it("wrong by a wrong key: no difficulty, not counted, and every stored mark stays", async () => {
        const on = async (key: string | null) => {
          const f = await family();
          for (const day of [6, 4, 2]) {
            const id = await round(f.childId, ago(day), wrong(5));
            if (key) await wasOn(id, key);
          }
          await stored(f.childId, { level: "getting_started", needsPractice: true });
          const before = await marks(f.childId);
          const said = {
            ...(await read(f.childId)),
            parent: await parentSees(f),
            to: await toParent(f),
          };
          expect(await marks(f.childId)).toEqual(before);
          expect((await db.mastery.findFirstOrThrow()).needsPractice).toBe(true);
          await db.learnerProfile.deleteMany({ where: { id: f.childId } });
          return said;
        };
        const usual = await on(null);
        expect(usual.difficulty).toBe("established");
        expect(usual.to).toEqual([1, 1]);
        const gone = await on(MARKING);
        expect(gone).toMatchObject({
          level: "getting_started",
          sessions: 1,
          difficulty: "cannot_tell",
        });
        expect(gone.to).toEqual([0, 0]);
        expect(gone.parent).toMatchObject({
          own: { right: 0, of: 0 },
          helped: { right: 0, of: 0 },
          kinds: { unsure: 0 },
          leftOut: 15,
        });
        // Still told as work that was done; never as "not right", and not as "right" either.
        expect(gone.parent.facts).toMatchObject({ stuck: [], right: [] });
        expect(gone.parent.facts!.worked.topics[0].questions).toBeGreaterThan(0);
        // Only the name of the mistake was wrong: the marks count as they always did.
        const label = await on(LABEL);
        expect({ ...label, parent: null }).toEqual({ ...usual, parent: null });
        expect(label.parent.own).toEqual(usual.parent.own);
      });

      it("right by a wrong key: never Strong from it", async () => {
        const f = await family();
        for (const day of [6, 4, 2])
          await wasOn(await round(f.childId, ago(day), right(5)), MARKING);
        await stored(f.childId);
        expect(await read(f.childId)).toEqual({
          level: "getting_started",
          sessions: 1,
          difficulty: "not_established",
        });
        expect([...(await ownAnswerIds(db, f.childId))]).toEqual([]);
      });

      it("a child who can do it is not held back by our mistake", async () => {
        const f = await family();
        const well = right(5).map((q) => ({ ...q, level: TOP_LEVEL }));
        for (const day of [9, 7, 5]) await round(f.childId, ago(day), well);
        for (const day of [3, 1]) await wasOn(await round(f.childId, ago(day), wrong(5)), MARKING);
        await stored(f.childId, { level: "getting_started", needsPractice: true });
        expect(await read(f.childId)).toEqual({
          level: "strong",
          sessions: 3,
          difficulty: "not_established",
        });
        expect(await toParent(f)).toEqual([0, 0]);
        // Where the records do not say how hard the work was, that is not made up.
        for (const a of await db.attempt.findMany({ where: { answeredAt: { lt: ago(4) } } }))
          await db.attempt.update({
            where: { id: a.id },
            data: { shown: { prompt: `Old ${++prompt}` } },
          });
        expect((await read(f.childId)).level).not.toBe("strong");
      });

      it("a try after help on it is not told as right, and the answer is one, not two", async () => {
        const f = await family();
        const id = await round(f.childId, ago(2), wrong(1));
        const a = await db.attempt.findFirstOrThrow({ where: { practiceSessionId: id } });
        await db.helpTry.create({
          data: {
            attemptId: a.id,
            learnerProfileId: f.childId,
            step: "again",
            help: "hint",
            shown: a.shown as Prisma.InputJsonValue,
            questionId: a.questionId,
            answerGiven: "1",
            isCorrect: true,
            answeredAt: new Date(+a.answeredAt + 1000),
          },
        });
        const counts = async () => {
          const { after, leftOut = 0, own, helped } = await parentSees(f);
          return { after, leftOut, all: own.of + helped.of };
        };
        expect(await counts()).toEqual({ after: 1, leftOut: 0, all: 1 });
        await wasOn(id, MARKING);
        expect(await counts()).toEqual({ after: 0, leftOut: 1, all: 0 });
      });

      it("the question kept with the answer is not the one it points to: not known", async () => {
        const f = await family();
        const id = await round(f.childId, ago(2), right(1));
        const shown = { prompt: `Tap ${++prompt}`, authoredKey: "NST-G5-T1-01-01-Q1" };
        await db.attempt.updateMany({ where: { practiceSessionId: id }, data: { shown } });
        expect(await classes(f.childId)).toEqual(["not_known"]);
        // And where the kept name is a corrected one, the mark is out, whatever it points to.
        await db.attempt.updateMany({
          where: { practiceSessionId: id },
          data: { shown: { ...shown, authoredKey: MARKING }, questionId: null },
        });
        expect((await evidenceOf(db, f.childId)).map((a) => [a.withdrawn, a.correct])).toEqual([
          [true, null],
        ]);
      });
    });

    it("a question we can no longer name: done, but its mark is neither right nor wrong", async () => {
      const f = await family();
      await round(f.childId, ago(2), [...right(2), ...wrong(1)]);
      const mine = { where: { learnerProfileId: f.childId } };
      const counts = async () => {
        const {
          own,
          helped,
          leftOut = 0,
        } = countedOf((await parentProgress(db, f.parentId, f.childId, o())).work);
        return [own.of + helped.of, own.right + helped.right, leftOut];
      };
      expect(await counts()).toEqual([3, 2, 0]);
      // Not knowing if there was help is something else: the marks stand, but nothing is "alone".
      await db.practiceSession.updateMany({ ...mine, data: { plan: {} } });
      expect(await counts()).toEqual([3, 2, 0]);
      expect([...(await ownAnswerIds(db, f.childId))]).toEqual([]);
      await db.attempt.updateMany({ ...mine, data: { questionId: null } });
      expect(await counts()).toEqual([0, 0, 3]);
    });

    it("hard for the child at the grade's level: help, easier work and other work do not end it", async () => {
      const f = await family();
      await stored(f.childId, { level: "getting_started", needsPractice: true });
      const at = (level: number, qs: Q[]) => qs.map((q) => ({ ...q, level }));
      const now = async () => ({
        difficulty: (await read(f.childId)).difficulty,
        pages: await toParent(f),
        plan: (await progressForReady(db, f.childId, [topic.id]))[0].needsPractice,
      });
      const needed = { difficulty: "established", pages: [1, 1], plan: true };
      for (const day of [13, 12]) await round(f.childId, ago(day), at(TOP_LEVEL, wrong(5)));
      expect(await now()).toEqual(needed);
      const helped = right(10).map((q) => ({ ...q, hint: true }));
      await round(f.childId, ago(10), at(TOP_LEVEL, helped));
      expect(await now()).toEqual(needed);
      for (const day of [8, 6]) await round(f.childId, ago(day), at(1, right(10)));
      expect(await now()).toEqual(needed);
      const other = at(TOP_LEVEL, right(10)).map((q) => ({ ...q, objective: 1 }));
      await round(f.childId, ago(5), other);
      expect(await now()).toEqual(needed);
      // New questions, as hard, alone, on another day than any help: now it is over.
      await round(f.childId, ago(2), at(TOP_LEVEL, right(10)));
      expect(await now()).toEqual({ difficulty: "not_established", pages: [0, 0], plan: false });
    });

    it("two topics with one name (E07): what is hard in one is never said of the other", async () => {
      const all = await db.topic.findMany({
        where: {
          subject: { code: "MATH" },
          grade: { number: 6 },
          kind: "topic",
          code: { not: "G6-T2-05" },
          objectives: { some: { questions: { some: { source: "template" } } } },
        },
        include: { objectives: { include: { questions: { take: 1 } } } },
        orderBy: { code: "asc" },
      });
      const hard = all[0];
      const fine = all.find((t) => t.termId !== hard.termId)!;
      // No two Grade 6 maths topics with practice share a name, so here one is given the other's.
      const { title } = fine;
      await db.topic.update({ where: { id: fine.id }, data: { title: hard.title } });
      onTestFinished(async () => {
        await db.topic.update({ where: { id: fine.id }, data: { title } });
      });
      const f = await family();
      for (const [t, correct] of [
        [hard, false],
        [fine, true],
      ] as const) {
        const { id: objectiveId, questions } = t.objectives.find((x) => x.questions.length > 0)!;
        await stored(f.childId, {
          objectiveId,
          level: "getting_started",
          needsPractice: !correct,
          lastPractisedAt: ago(2),
        });
        for (const day of [6, 4, 2]) {
          const id = await round(f.childId, ago(day), correct ? right(5) : wrong(5));
          await db.practiceSession.update({ where: { id }, data: { topicId: t.id } });
          const data = { objectiveId, questionId: questions[0].id };
          await db.attempt.updateMany({ where: { practiceSessionId: id }, data });
        }
      }
      const child = await getChild(db, f.parentId, f.childId);
      const { subjects } = await learningProgress(db, child, { allowDraftContent: true });
      const needs = subjects.flatMap((s) => s.items).filter((x) => x.needsTeaching);
      expect(needs.map((x) => x.topicId)).toEqual([hard.id]);
      const plan = await progressForReady(db, f.childId, [hard.id, fine.id]);
      expect(plan.flatMap((r) => (r.needsPractice ? [r.topicId] : []))).toEqual([hard.id]);
      const facts = await missionFacts(db, child, { allowDraftContent: true, now: NOW });
      const flagged = facts.topics.filter((t) => t.state === "flagged");
      expect(flagged.map((t) => t.id)).toEqual([hard.id]);
      // On the parent's page each has its own name and its own counts.
      const { subjects: page } = await parentProgress(db, f.parentId, f.childId, o());
      const items = page.flatMap((s) => s.items);
      const [a, b] = [hard, fine].map((t) => items.find((x) => x.id === t.id)!);
      expect(a.title).not.toBe(b.title);
      expect([a.group, b.group === "needs"]).toEqual(["needs", false]);
      // (After a wrong answer, explained, the rest of that round is not "alone".)
      expect([a, b].map((x) => [tally(x.answers).own, tally(x.answers).helped])).toEqual([
        [
          { right: 0, of: 3 },
          { right: 0, of: 12 },
        ],
        [
          { right: 15, of: 15 },
          { right: 0, of: 0 },
        ],
      ]);
    });

    it("an answer still waiting for the parent, and an answer sent twice (E06)", async () => {
      const f = await family();
      const { id: objectiveId, questions } = practisable[0];
      const at = ago(1);
      const child = await getChild(db, f.parentId, f.childId);
      const scope = { subjectCode: "MATH", topicIds: [topic.id] };
      const start = { allowDraftContent: true, now: NOW };
      const testId = (await startChosenTest(db, child, scope, start))!;
      const data = {
        ...{ startedAt: at, completedAt: at, questionCount: 9, correctCount: 1 },
        ...{ marksTotal: 9, marksAwarded: 1, waitingCount: 7 },
      };
      await db.practiceTest.update({ where: { id: testId }, data });
      await db.practiceTestAnswer.createMany({
        data: Array.from({ length: 9 }, (_, i) => ({
          practiceTestId: testId,
          questionIndex: i,
          topicId: topic.id,
          questionId: questions[0].id,
          shown: { prompt: `Question ${++prompt}` },
          answerGiven: "words",
          isCorrect: i === 0,
          marks: 1,
          marksAwarded: i === 0 ? 1 : i === 1 ? 0 : null,
          markedBy: i < 2 ? ("app" as const) : ("waiting" as const),
          answeredAt: at,
        })),
      });
      const read = async () => {
        const evidence = await evidenceOf(db, f.childId);
        const p = await parentProgress(db, f.parentId, f.childId, o());
        const { own, helped, unmarked, kinds } = countedOf(p.work);
        return { marks: evidence.map((a) => a.correct), own, helped, unmarked, kinds };
      };
      const none = { right: 0, of: 0 };
      const kinds = { taught: none, later: none, unsure: 0 };
      // Seven wait: neither right nor wrong, and never told as wrong. The counts are exact.
      expect(await read()).toEqual({
        marks: [true, false, ...Array(7).fill(null)],
        own: { right: 1, of: 2 },
        helped: none,
        unmarked: 7,
        kinds,
      });
      // Checked by the parent: from then on they count, with no other change.
      await db.practiceTestAnswer.updateMany({
        where: { practiceTestId: testId, marksAwarded: null },
        data: { isCorrect: true, marksAwarded: 1, markedBy: "parent" },
      });
      expect(await read()).toMatchObject({ own: { right: 8, of: 9 }, unmarked: 0, kinds });
      expect(await db.mastery.count({ where: { objectiveId } })).toBe(0);

      // The phone sends one practice answer three times, twice at the same moment: it is one answer.
      const id = await startPractice(db, child, topic.id, start);
      if (typeof id !== "string") throw new Error("no round");
      const answer = await scriptedAnswer(db, id, 0, false);
      const send = () => submitAnswer(db, f.childId, { sessionId: id, index: 0, answer }, NOW);
      await Promise.allSettled([send(), send()]);
      await send();
      expect(await db.attempt.count({ where: { practiceSessionId: id } })).toBe(1);
      expect((await evidenceOf(db, f.childId)).filter((a) => a.session === id)).toHaveLength(1);
      const kept = await db.mastery.findMany({ where: { learnerProfileId: f.childId } });
      expect(kept.map((m) => m.attemptsCount)).toEqual([1]);
    });

    it("strong in one subject and in need of help in another: each says its own (E07)", async () => {
      const other = await db.topic.findFirstOrThrow({
        where: {
          subject: { code: { not: "MATH" } },
          grade: { number: 6 },
          kind: "topic",
          objectives: { some: { questions: { some: { status: { not: "retired" } } } } },
        },
        include: { subject: true, objectives: { include: { questions: { take: 1 } } } },
        orderBy: [{ subject: { code: "asc" } }, { code: "asc" }],
      });
      const f = await family();
      const mine = [practisable[0], other.objectives.find((x) => x.questions.length > 0)!];
      for (const [i, { id: objectiveId, questions }] of mine.entries()) {
        const level = "getting_started" as const;
        await stored(f.childId, {
          objectiveId,
          level,
          needsPractice: i === 0,
          lastPractisedAt: ago(36),
        });
        for (const day of [40, 38, 36]) {
          const id = await round(f.childId, ago(day), i ? right(5) : wrong(5));
          const topicId = i ? other.id : topic.id;
          await db.practiceSession.update({ where: { id }, data: { topicId } });
          const data = { objectiveId, questionId: questions[0].id };
          await db.attempt.updateMany({ where: { practiceSessionId: id }, data });
        }
      }
      const { subjects } = await parentProgress(db, f.parentId, f.childId, o());
      const groups = subjects.flatMap((s) => s.items.map((x) => [x.id, x.group === "needs"]));
      expect(groups).toHaveLength(2);
      expect(new Map(groups as [string, boolean][])).toEqual(
        new Map([
          [topic.id, true],
          [other.id, false],
        ]),
      );
      // Work of more than a month ago: the need is about now, whatever period the page shows.
      const rows = await progressFromOwnWork(db, f.childId, [topic.id, other.id]);
      expect(rows.flatMap((r) => (r.difficulty === "established" ? [r.topicId] : []))).toEqual([
        topic.id,
      ]);
    });

    it("own work on easier questions, and the grade's own numbers only with help: not Strong", async () => {
      const at = async (own: number, aided: number) => {
        const f = await family();
        for (const day of [6, 4, 2]) {
          const id = await round(f.childId, ago(day), [...right(6), { hint: true }]);
          for (const a of await db.attempt.findMany({ where: { practiceSessionId: id } })) {
            const level = a.questionIndex < 6 ? own : aided;
            const shown = { prompt: `Own ${++prompt}`, level };
            await db.attempt.update({ where: { id: a.id }, data: { shown } });
          }
        }
        await stored(f.childId);
        return (await read(f.childId)).level;
      };
      expect(await at(1, TOP_LEVEL)).toBe("building_confidence");
      expect(await at(TOP_LEVEL, 1)).toBe("strong");
    });

    it("new right answers of the child's own: the need is over", async () => {
      const r = await rounds(wrong(5), wrong(5), right(5), right(5));
      expect(r).toMatchObject({ state: "learning", needs: false });
      expect(r.card).not.toBe("needs_work");
    });
  });
});

describe("fractions, skill by skill: the Brain cannot see a lesson in everyday practice", () => {
  /** Skill practice all right on three days; `lesson`: "Show me how" on it, an hour before. */
  async function fractions(lesson: boolean) {
    const f = await family();
    const item = await db.diagnosticItem.findFirstOrThrow({
      where: {
        skill: { kind: "target", topic: { code: "G6-T2-05" } },
        objective: { questions: { some: {} } },
      },
      select: {
        skill: { select: { id: true, code: true, topicId: true } },
        objective: { select: { id: true, questions: { take: 1, select: { id: true } } } },
      },
    });
    const { skill, objective } = item;
    await checkupAnswers(db, f.childId, skill.code, NOW, { answers: 12, right: 12, days: 3 });
    await db.attempt.updateMany({
      where: { learnerProfileId: f.childId },
      data: { objectiveId: objective.id },
    });
    if (lesson)
      for (const day of [3, 2, 1]) {
        const at = ago(day, -60);
        const s = await db.practiceSession.create({
          data: {
            learnerProfileId: f.childId,
            topicId: skill.topicId,
            startedAt: at,
            completedAt: at,
            plan: { allowDraft: true },
          },
        });
        await db.attempt.create({
          data: {
            practiceSessionId: s.id,
            learnerProfileId: f.childId,
            objectiveId: objective.id,
            questionId: objective.questions[0].id,
            questionIndex: 0,
            shown: { prompt: `Question ${++prompt}` },
            answerGiven: "1",
            isCorrect: true,
            exampleShown: true,
            answeredAt: at,
          },
        });
      }
    return { ...f, skillId: skill.id };
  }
  /** Every place that says something of this skill. */
  async function said(f: Awaited<ReturnType<typeof fractions>>, language: "en" | "af") {
    const child = await getChild(db, f.parentId, f.childId);
    const mine = await childOwnPage(db, child, { allowDraftContent: true });
    const p = await parentProgress(db, f.parentId, f.childId, o(language));
    const page = await learningPageData(db, f.parentId, f.childId, {
      ...o(language),
      today: todayInSA(NOW),
    });
    const phone = await parentChildProgress(db, f.parentId, f.childId, o(language));
    const item = p.subjects.flatMap((s) => s.items).find((x) => x.id === f.skillId)!;
    const skill = page.topics.flatMap((t) => t.skills).find((s) => s.skillId === f.skillId)!;
    return {
      child: mine.subjects.flatMap((s) => s.items).find((x) => x.id === f.skillId)?.state,
      parent: item.group,
      bars: tally(item.answers),
      shownAlone: p.improved.length,
      knows: skill.understanding.level,
      knowsAlone: skill.evidence.independent.answers,
      phone: phone!.subjects.flatMap((s) => s.items).find((x) => x.id === f.skillId)?.group,
      phoneShownAlone: phone!.improved.length,
    };
  }

  it.each(["en", "af"] as const)("after a lesson no page says alone (%s)", async (language) => {
    expect(await said(await fractions(true), language)).toMatchObject({
      child: "learning",
      parent: "learning",
      bars: { own: { of: 0 }, kinds: { taught: { right: 12, of: 12 } } },
      shownAlone: 0,
      knows: "getting_it",
      knowsAlone: 0,
      phone: "learning",
      phoneShownAlone: 0,
    });
    expect(await said(await fractions(false), language)).toMatchObject({
      child: "alone",
      parent: "alone",
      bars: { own: { right: 12, of: 12 } },
      knows: "can_do_alone",
      knowsAlone: 12,
      phone: "alone",
    });
  });
});

describe("an honest child whose first answer was wrong", () => {
  /** On four days: one wrong, which is explained, then nine right in the same round. */
  async function honest() {
    const f = await family();
    for (const day of [8, 6, 4, 2])
      await round(f.childId, ago(day), [
        { right: false },
        ...Array.from({ length: 9 }, () => ({})),
      ]);
    await db.mastery.create({
      data: {
        learnerProfileId: f.childId,
        objectiveId: practisable[0].id,
        level: "strong",
        attemptsCount: 40,
        correctCount: 36,
        sessionsCount: 4,
      },
    });
    return f;
  }
  it.each([
    ["en", "Alone: 0 of 4 right", "Straight after a lesson or an explanation: 36 of 36 right."],
    ["af", "Alleen: 0 van 4 reg", "Net ná 'n les of 'n verduideliking: 36 van 36 reg."],
  ] as const)("never only “0 of 4 right” (%s)", async (language, bare, fair) => {
    const f = await honest();
    const p = await parentProgress(db, f.parentId, f.childId, o(language));
    const text = (x: ReturnType<typeof createElement>) =>
      renderToStaticMarkup(x)
        .replaceAll("&#x27;", "'")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .replace(/ :/g, ":");
    // The overview, the topic and the answers behind it: wherever the bars are, the line is too.
    for (const page of [
      text(createElement(ProgressView, { p, today: todayInSA(NOW) })),
      text(createElement(ProgressDetails, { p, today: todayInSA(NOW) })),
    ]) {
      expect(page).toContain(bare);
      expect(page.split(fair).length).toBeGreaterThanOrEqual(page.split(bare).length);
    }
    const phone = await parentChildProgress(db, f.parentId, f.childId, o(language));
    for (const x of [phone!.answers, phone!.subjects[0].items[0].answers])
      expect(x.kinds.shown).toContain(fair);
    // Beside "Getting started" on the page without the new homepage as well.
    const { subjects } = await familyPage(db, f.parentId, f.childId);
    const label = subjects[0].terms[0].topics[0];
    expect(evidenceLines(label.answers, language).shown).toEqual([fair]);
  });
});

describe("the dated line about the change", () => {
  it("only for a child whose earlier answers were told as alone before it", async () => {
    const before = new Date(`${COUNTED_SINCE}T10:00:00Z`);
    before.setUTCDate(before.getUTCDate() - 3);
    const recounted = async (at: Date, qs: Q[]) => {
      const f = await family();
      await round(f.childId, at, qs);
      await strong(f.childId);
      const shown = [
        (await parentProgress(db, f.parentId, f.childId, o())).recounted,
        (await familyPage(db, f.parentId, f.childId)).recounted,
        (await parentChildProgress(db, f.parentId, f.childId, o("af")))!.changed !== null,
        (await parentHome(db, f.parentId, o())).changed !== null,
      ];
      expect(new Set(shown).size).toBe(1);
      return shown[0];
    };
    expect(await recounted(before, [{ example: true }, {}])).toBe(true);
    // Nothing was counted another way, or it never stood there as "alone".
    expect(await recounted(before, [{ hint: true }, {}])).toBe(false);
    expect(await recounted(ago(2), [{ example: true }, {}])).toBe(false);
  });
});

describe("read once, and only what is needed", () => {
  it("one topic's evidence is the same as that topic in all of it", async () => {
    const f = await family();
    await round(f.childId, ago(9), [{ example: true }, {}, { objective: 1 }]);
    await round(f.childId, ago(1), [{}, { right: false }, {}]);
    await checkupAnswers(db, f.childId, "FR6-EQUIV", NOW, { answers: 6, right: 4, days: 2 });
    const all = await evidenceOf(db, f.childId);
    const how = (xs: typeof all) => xs.map((a) => [a.id, a.how]).sort();
    for (const id of new Set(all.map((a) => a.topicId)))
      expect(how(await evidenceOf(db, f.childId, [id]))).toEqual(
        how(all.filter((a) => a.topicId === id)),
      );
    expect(new Set(all.map((a) => a.topicId)).size).toBe(2);
    const read = evidenceReader(db);
    expect(await read(f.childId)).toBe(await read(f.childId));
  });

  it("for the planner: the ids of the child's own answers, and only this child's", async () => {
    const [f, other] = [await family(), await family()];
    const id = await round(f.childId, ago(2), [{ example: true }, {}, { objective: 1 }]);
    await round(other.childId, ago(2), [{}]);
    const own = await db.attempt.findMany({ where: { practiceSessionId: id, questionIndex: 2 } });
    expect([...(await ownAnswerIds(db, f.childId, [topic.id]))]).toEqual(own.map((a) => a.id));
  });
});

it("only this child's own rows; another family's parent reads nothing", async () => {
  const [a, b] = [await family(), await family()];
  await round(b.childId, ago(2), [{ example: true }, {}]);
  expect(await evidenceOf(db, a.childId)).toEqual([]);
  await round(a.childId, ago(2, 5), [{}]);
  // The other child's lesson of five minutes before is not this child's.
  expect(await classes(a.childId)).toEqual(["own"]);
  await expect(parentProgress(db, a.parentId, b.childId, o())).rejects.toThrow(ChildNotFoundError);
});
