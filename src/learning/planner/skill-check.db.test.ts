/**
 * The shared skill step (issue #6, FD-0127; switch SKILL_STEP) on a real database: a kind of
 * question that was taught is asked again alone on another day, and once more after a real break.
 * Made-up children only; every answer goes through the app's own marking.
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

import { learnerOptions } from "@/curriculum/browse";
import { leaveOut } from "@/db/leave-out";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { evidenceOf } from "@/evidence/child";
import { kindNameFor } from "@/i18n/kind-names";
import { resetConfigForTests } from "@/lib/config";
import { setClassTopic } from "@/lib/class-topics";
import { startMemory } from "@/practice/activities";
import { askedSkill, checkedSkill, kindOf, startWithLesson } from "@/practice/lesson-first";
import { seededRng, type Rng } from "@/practice/numbers";
import { practiceView, questionsForTopics, submitHelp, type Variant } from "@/practice/session";
import { showMeHow } from "@/practice/show-me-how";
import { noWork } from "@/practice/easy-answers";
import { skillOfSum } from "@/practice/skill-asked";
import { ALLOWED_KINDS, kindIn, skillName } from "@/practice/skill-kinds";
import { startOwnPractice } from "@/practice/todays-holds";
import * as unseen from "@/practice/unseen";
import { openWordLesson } from "@/practice/words/open";
import {
  askable,
  check,
  day,
  family,
  home,
  inMaths,
  lesson,
  onlyRealWork,
  planOf,
  play,
  round,
  type Family,
} from "./__fixtures__/skill-step";
import { plannerFacts } from "./facts";
import { freshCheckHere, linkOf, quietHere, topicHelp } from "./home";
import { plan, skillOf } from "./plan";
import {
  mayBeAsked,
  otherWayAbout,
  skillCheckEnd,
  startFreshQuestions,
  startSkillCheck,
} from "./skill-check";

const db = testDb();
const drafts = { allowDraftContent: true };
const switchTo = (on: boolean) => {
  vi.stubEnv("SKILL_STEP", String(on));
  resetConfigForTests();
};

/** Maths topics without a check-up, and the kind of question that is hard there. */
type Place = { topicId: string; part: string };
const KINDS: Record<number, [topic: string, kind: string]> = {
  2: ["G2-T1-02", "order-numbers"],
  4: ["G4-T1-01", "expand-number"],
  5: ["G5-T1-01", "expand-number"],
  // A second one for the same child (Grade 4).
  14: ["G4-T1-05", "multiply"],
  6: ["G6-T1-01", "expand-number"],
};
const PLACES: Record<number, Place> = {};

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  // "The 7 in 57" needs no work, so a lesson on it starts no check. Here the part asks another kind.
  await db.question.updateMany({
    where: { templateKey: "place-value", objective: { topic: { code: "G4-T1-01" } } },
    data: { templateKey: "expand-number" },
  });
  await onlyRealWork(db);
  for (const [grade, [code, templateKey]] of Object.entries(KINDS)) {
    const rows = await db.question.findMany({
      where: { templateKey, objective: { topic: { code, diagnosticSkills: { none: {} } } } },
      orderBy: [{ objective: { sortOrder: "asc" } }, { id: "asc" }],
      select: {
        id: true,
        params: true,
        objective: { select: { id: true, topicId: true } },
      },
    });
    const own = rows.filter((r) => skillName("MATH", templateKey, r) === templateKey);
    const q = own[0];
    PLACES[Number(grade)] = { topicId: q.objective.topicId, part: q.objective.id };
  }
}, 600_000);
beforeEach(async () => {
  vi.stubEnv("INTELLIGENT_HOME", "true");
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  switchTo(true);
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

const all = () => true;
const first = (n: number) => (i: number) => i < n;
/** Hard on day 1, the lesson on day 2; then the questions alone are for day 3. */
async function taught(gradeNumber = 4, language: "en" | "af" = "en") {
  const p = PLACES[gradeNumber];
  const f = await family(db, gradeNumber, language);
  await round(db, f, p.topicId, [p.part], first(0), day(1));
  const id = (await lesson(db, f, p.topicId, all, day(2)))!;
  const { items } = await planOf(db, id);
  return { f, ...p, kind: await kindAsked(f, p.topicId, items[0].questionId) };
}
const kindAsked = async (f: Family, topicId: string, questionId: string) => {
  const q = (await questionsForTopics(db, f.child, [topicId], true)).find(
    (x) => x.id === questionId,
  )!;
  return askedSkill(q, "MATH", f.child)!;
};
/** And alone on day 3, all right. */
async function aloneSeen(gradeNumber = 4, language: "en" | "af" = "en") {
  const t = await taught(gradeNumber, language);
  const c = (await check(db, t.f, t.topicId, day(3)))!;
  await play(db, t.f, c.id, all, day(3));
  return { ...t, alone: c.id };
}
/** The ways of this child's lessons so far. */
const helps = async (f: Family) =>
  (
    await db.practiceSession.findMany({
      where: { learnerProfileId: f.child.id },
      orderBy: { startedAt: "asc" },
      select: { plan: true },
    })
  ).flatMap((s) => (s.plan as { helpWay?: string }).helpWay ?? []);
const skillOffered = async (f: Family, now: Date) =>
  skillOf((await inMaths(db, f, now))?.activity ?? null);

describe("alone, on another day", () => {
  it("all five at one level, whatever the answers: the next question tells nothing", async () => {
    for (const right of [all, first(0)]) {
      const { f, topicId } = await taught();
      // A start in the middle can go up and down.
      for (const objectiveId of await askable(db, f, topicId))
        await db.mastery.upsert({
          where: { learnerProfileId_objectiveId: { learnerProfileId: f.child.id, objectiveId } },
          create: { learnerProfileId: f.child.id, objectiveId, difficultyLevel: 2 },
          update: { difficultyLevel: 2 },
        });
      const { id } = (await check(db, f, topicId, day(3)))!;
      const levels = async () =>
        (await planOf(db, id)).items.map((i) => (i as { level?: number }).level);
      const before = await levels();
      expect(before).toEqual([2, 2, 2, 2, 2]);
      await play(db, f, id, right, day(3));
      expect(await levels()).toEqual(before);
    }
  });

  it("one good ordinary round after the lesson does not lose the first check", async () => {
    const { f, topicId, part, kind } = await taught();
    await round(db, f, topicId, [part], all, day(3));
    expect(await skillOffered(f, day(3, 600))).toBeNull();
    for (const n of [4, 20, 25])
      expect(await skillOffered(f, day(n))).toMatchObject({ kind, step: "alone" });
    const c = (await check(db, f, topicId, day(20)))!;
    await play(db, f, c.id, all, day(20));
    expect(await skillCheckEnd(db, f.child, c.id)).toEqual({ step: "alone", right: 5 });
  });

  it("help on an older question during the check is teaching: nobody can tell", async () => {
    const { f, topicId, part } = await taught();
    const old = await db.attempt.findFirstOrThrow({
      where: { learnerProfileId: f.child.id, objectiveId: part, isCorrect: false },
      orderBy: { answeredAt: "asc" },
    });
    const { id } = (await check(db, f, topicId, day(3)))!;
    await play(db, f, id, all, day(3));
    const end = { step: "alone", right: 5 };
    expect(await skillCheckEnd(db, f.child, id)).toEqual(end);
    await db.helpTry.create({
      data: {
        attemptId: old.id,
        learnerProfileId: f.child.id,
        step: "again",
        help: "hint",
        answerGiven: "",
        isCorrect: false,
        gaveUp: true,
        answeredAt: day(3, 1),
      },
    });
    const asked = (await planOf(db, id)).items.some((i) => i.objectiveId === part);
    expect(asked).toBe(true);
    expect(await skillCheckEnd(db, f.child, id)).toEqual({ ...end, right: null });
  });

  it.each(["en", "af"] as const)(
    "five new questions of the taught kind, no help of any sort (%s)",
    async (language) => {
      const { f, topicId, kind } = await taught(4, language);
      // The same day: nothing to ask.
      expect(await skillOffered(f, day(2, 600))).toBeNull();
      expect(
        await startSkillCheck(db, f.child, topicId, { ...drafts, now: day(2, 600) }),
      ).toBeNull();

      const step = (await inMaths(db, f, day(3)))!;
      expect(step.activity).toMatchObject({
        source: "difficulty",
        purpose: "independent_check",
        detail: { alone: true, skill: { kind, step: "alone" } },
      });
      const name = kindNameFor(kind, language)!;
      expect(step.board.title).toBe(language === "af" ? "Jou beurt" : "Your turn");
      expect(step.board.mission).toBe(
        `${language === "af" ? "Op jou eie" : "On your own"}: ${name}`,
      );
      // The topic's own page says it too.
      const topic = { id: topicId, subject: { code: "MATH" } };
      const here = await freshCheckHere(db, f.deviceId, f.child, topic, { ...drafts, now: day(3) });
      expect(here?.title).toBe(step.board.mission);

      const { id } = (await check(db, f, topicId, day(3)))!;
      const p = await planOf(db, id);
      expect(p).toMatchObject({ noHints: true, skillCheck: { kind, step: "alone" } });
      expect(p.items).toHaveLength(5);
      for (const i of p.items) expect(await kindAsked(f, topicId, i.questionId)).toBe(kind);
      const row = await db.practiceSession.findUniqueOrThrow({ where: { id } });
      expect(row.activity).toBe("round");

      // No hint, no lesson, no board, and no second try after a wrong answer.
      expect(await showMeHow(db, f.child.id, id, { drafts: true })).toBeNull();
      const before = (await practiceView(db, f.child.id, id))!;
      expect(before.noHints).toBe(true);
      expect(before.current?.board ?? null).toBeNull();
      // Tapped again, or a lost reply: the same round.
      expect(await startSkillCheck(db, f.child, topicId, { ...drafts, now: day(3, 5) })).toBe(id);
      await play(db, f, id, (i) => i !== 0, day(3, 10));
      expect((await practiceView(db, f.child.id, id))!.help).toBeNull();
      const help = { sessionId: id, index: 4, step: "again", answer: "1" } as const;
      expect((await submitHelp(db, f.child.id, help)).ok).toBe(false);

      // Every question was new to this child, as the one evidence reader says.
      const mine = (await evidenceOf(db, f.child.id)).filter((a) => a.session === id);
      expect(mine.map((a) => a.seenBefore)).toEqual([false, false, false, false, false]);
      expect(await skillCheckEnd(db, f.child, id)).toEqual({ step: "alone", right: 4 });
      // 4 of 5: nothing more now.
      expect(await skillOffered(f, day(4))).toBeNull();
    },
  );

  it("2 of 5: another way of teaching comes next, and then the questions alone again", async () => {
    const { f, topicId, kind } = await taught();
    const { id } = (await check(db, f, topicId, day(3)))!;
    await play(db, f, id, first(2), day(3));
    const help = await topicHelp(db, f.deviceId, f.child, topicId, { ...drafts, now: day(4) });
    expect(help?.way).toBe("second_way");
    const second = (await lesson(db, f, topicId, all, day(4)))!;
    expect(await kindAsked(f, topicId, (await planOf(db, second)).items[0].questionId)).toBe(kind);
    expect((await check(db, f, topicId, day(5)))?.skill).toEqual({ kind, step: "alone" });
  });

  it("another way waits on a topic where a check of another kind is going on", async () => {
    const { f, topicId, kind } = await taught();
    const other = (await questionsForTopics(db, f.child, [topicId], true)).find(
      (q) => q.templateKey && ![null, kind].includes(checkedSkill(q, "MATH", f.child)),
    )!;
    // A fixed draw: 60 to the nearest 10 would be a short cut.
    const like = { ...drafts, now: day(2, 60), like: other.id, rng: seededRng(3) };
    const second = (await startWithLesson(db, f.child, topicId, like))!;
    await showMeHow(db, f.child.id, second, { drafts: true });
    await play(db, f, second, all, day(2, 60));
    await play(db, f, (await check(db, f, topicId, day(3)))!.id, first(2), day(3));
    const at = { ...drafts, now: day(4) };
    const going = (await startSkillCheck(db, f.child, topicId, at))!;
    await play(db, f, going, first(0), day(4), 4);
    const now = day(4, 30);
    const { activity } = (await inMaths(db, f, now))!;
    expect(activity).toMatchObject({ topicId, source: "skill_check", inProgress: true });
    expect(await topicHelp(db, f.deviceId, f.child, topicId, { ...drafts, now })).toBeNull();
  });

  it("3 of 5: once more on another day; nearly enough again: the other way", async () => {
    const { f, topicId, kind } = await taught();
    const one = (await check(db, f, topicId, day(3)))!;
    await play(db, f, one.id, first(3), day(3));
    expect(await skillOffered(f, day(3, 600))).toBeNull();
    const two = (await check(db, f, topicId, day(4)))!;
    expect(two.skill).toEqual({ kind, step: "alone" });
    expect(two.id).not.toBe(one.id);
    await play(db, f, two.id, first(3), day(4));
    expect(await skillOffered(f, day(5))).toBeNull();
    const help = await topicHelp(db, f.deviceId, f.child, topicId, { ...drafts, now: day(5) });
    expect(help?.way).toBe("second_way");
  });

  it("always 3 of 5: each way of teaching once, then the long pause and a grown-up", async () => {
    const { f, topicId } = await taught();
    const ways: string[] = [(await helps(f))[0]];
    const asked: number[] = [];
    let told: number | null = null;
    for (let n = 3; n <= 30; n++) {
      const c = await check(db, f, topicId, day(n));
      if (c) {
        asked.push(n);
        await play(db, f, c.id, first(3), day(n));
        continue;
      }
      const help = await topicHelp(db, f.deviceId, f.child, topicId, { ...drafts, now: day(n) });
      if (help?.way) {
        ways.push(help.way);
        await lesson(db, f, topicId, all, day(n));
      } else if (help) told ??= n;
    }
    expect(new Set(ways).size, ways.join()).toBe(ways.length);
    expect(asked).toHaveLength(2 * ways.length);
    // Two days of questions for each way, and from the last one on a grown-up can help.
    expect(told).toBe(asked.at(-1)! + 1);
    const { way } = (await topicHelp(db, f.deviceId, f.child, topicId, {
      ...drafts,
      now: day(told! + 5),
    }))!;
    expect(way).toBeNull();
  });

  it("the later questions never right: no way of teaching twice within the pause", async () => {
    const { f, topicId } = await aloneSeen();
    const ways: [number, string][] = [[2, (await helps(f))[0]]];
    for (let n = 4; n <= 39; n++) {
      const c = await check(db, f, topicId, day(n));
      if (c) {
        await play(db, f, c.id, c.skill.step === "later" ? first(0) : all, day(n));
        continue;
      }
      const help = await topicHelp(db, f.deviceId, f.child, topicId, { ...drafts, now: day(n) });
      if (!help?.way) continue;
      ways.push([n, help.way]);
      await lesson(db, f, topicId, all, day(n));
    }
    const again = ways.filter(([, w], i) => ways.findIndex(([, x]) => x === w) !== i);
    expect(again, JSON.stringify(ways)).toEqual([]);
  });

  it("two starts at the same moment make one round", async () => {
    const { f, topicId } = await taught();
    const start = () => startSkillCheck(db, f.child, topicId, { ...drafts, now: day(3) });
    const ids = await Promise.all([start(), start(), start()]);
    expect(ids[0]).not.toBeNull();
    expect(new Set(ids).size).toBe(1);
  });

  it("a kind that runs out of new questions is not asked: never an old one to fill up", async () => {
    const small = await db.question.findFirstOrThrow({
      where: { objective: { code: "G4-T1-05-05" } },
      select: { objective: { select: { id: true, topicId: true } } },
    });
    const { id: part, topicId } = small.objective;
    // Only a few multiples of 8 and 9 are left to ask about.
    const where = { templateKey: "multiple-of", objectiveId: part };
    const { id: one, params } = await db.question.findFirstOrThrow({ where });
    const few = { divisor: { min: 8, max: 9 }, max: 40 };
    await db.question.update({ where: { id: one }, data: { params: few } });
    onTestFinished(async () => {
      await db.question.update({ where: { id: one }, data: { params: params as object } });
    });
    const f = await family(db, 4, "en");
    await round(db, f, topicId, [part], first(0), day(1));
    const shown = (await lesson(db, f, topicId, all, day(2)))!;
    const kind = await kindAsked(f, topicId, (await planOf(db, shown)).items[0].questionId);
    // Nothing is held, retired or doubted: the questions are there.
    const there = (await questionsForTopics(db, f.child, [topicId], true)).filter(
      (q) => kindOf(q, "MATH", f.child) === kind && mayBeAsked(q, day(3)),
    );
    expect(there.length).toBeGreaterThan(0);
    expect(skillOf((await inMaths(db, f, day(3)))?.activity ?? null)).toBeNull();
    expect(await startSkillCheck(db, f.child, topicId, { ...drafts, now: day(3) })).toBeNull();
  });

  it("a question somebody doubts is never asked", async () => {
    const q = await db.question.findUniqueOrThrow({
      where: { authoredKey: "NST-G5-T2-01-04-Q3" },
      select: { templateKey: true, authoredKey: true },
    });
    const sound = await db.question.findFirstOrThrow({
      where: { authoredKey: { startsWith: "NST-G5-T2-01-01-" } },
      select: { templateKey: true, authoredKey: true },
    });
    expect(mayBeAsked(q, day(3))).toBe(false);
    expect(mayBeAsked(sound, day(3))).toBe(true);
  });

  it.each(["word-problem", "measure-story", "times-table"])(
    "%s mixes tasks that one lesson does not cover: no step (open question 621)",
    async (templateKey) => {
      const params = templateKey === "times-table" ? { path: ["divide"], equals: true } : undefined;
      const mixed = { templateKey, ...(params && { params }) };
      const q = await db.question.findFirstOrThrow({
        where: {
          ...mixed,
          objective: {
            topic: { subject: { code: "MATH" }, diagnosticSkills: { none: {} } },
            // Only such questions on that part, so the lesson is surely about one.
            questions: { every: mixed },
          },
        },
        orderBy: { id: "asc" },
        select: {
          objective: {
            select: {
              id: true,
              topicId: true,
              topic: { select: { grade: { select: { number: true } } } },
            },
          },
        },
      });
      const { id: part, topicId, topic } = q.objective;
      const f = await family(db, topic.grade.number, "en");
      await round(db, f, topicId, [part], first(0), day(1));
      const shown = (await lesson(db, f, topicId, all, day(2)))!;
      const asked = await kindAsked(f, topicId, (await planOf(db, shown)).items[0].questionId);
      expect(asked).toBe(templateKey);
      for (const n of [3, 4]) expect(await check(db, f, topicId, day(n))).toBeNull();
    },
  );

  it("too few new questions: today's ordinary round, and nothing says otherwise", async () => {
    const { f, topicId, kind } = await taught();
    // Every question of the kind asks one and the same thing now.
    const qs = (await questionsForTopics(db, f.child, [topicId], true)).filter(
      (q) => kindOf(q, "MATH", f.child) === kind,
    );
    const where = { id: { in: qs.map((q) => q.id) } };
    await db.question.updateMany({
      where,
      data: { status: "retired" },
    });
    try {
      const step = await inMaths(db, f, day(3));
      expect(skillOf(step?.activity ?? null)).toBeNull();
      expect(await startSkillCheck(db, f.child, topicId, { ...drafts, now: day(3) })).toBeNull();
    } finally {
      await db.question.updateMany({
        where,
        data: { status: "draft" },
      });
    }
  });
});

describe("later, after a real break", () => {
  it("not before the allowed day; then three new questions, and no other look back that day", async () => {
    const { f, topicId, kind, alone } = await aloneSeen();
    for (const n of [4, 5, 6, 7, 8]) expect(await skillOffered(f, day(n))).toBeNull();
    const step = (await inMaths(db, f, day(9)))!;
    expect(step.activity).toMatchObject({
      source: "skill_check",
      purpose: "retention_check",
      detail: { skill: { kind, step: "later" } },
    });
    expect(step.board).toMatchObject({
      title: "Remember this?",
      mission: `See if you still remember: ${kindNameFor(kind, "en")}`,
    });
    const topic = { id: topicId, subject: { code: "MATH" } };
    const here = await freshCheckHere(db, f.deviceId, f.child, topic, { ...drafts, now: day(9) });
    expect(here?.title).toBe(`Remember this? ${kindNameFor(kind, "en")}`);

    const { id } = (await check(db, f, topicId, day(9)))!;
    const p = await planOf(db, id);
    expect(p).toMatchObject({ noHints: true, skillCheck: { kind, step: "later" } });
    // Only the parts that were seen alone: there the break is known.
    const seen = (await planOf(db, alone)).items.map((i) => i.objectiveId);
    expect(p.items).toHaveLength(3);
    for (const i of p.items) expect(seen).toContain(i.objectiveId);
    expect((await db.practiceSession.findUniqueOrThrow({ where: { id } })).activity).toBe("memory");
    expect(await startSkillCheck(db, f.child, topicId, { ...drafts, now: day(9, 5) })).toBe(id);
    const facts = await plannerFacts(db, f.parentId, f.child.id, {
      ...drafts,
      now: day(9, 5),
      parts: true,
    });
    expect(facts.lookBack ?? []).toEqual([]);
    await play(db, f, id, (i) => i !== 1, day(9, 10));
    const own = (await evidenceOf(db, f.child.id)).filter((a) => a.session === id);
    expect(own[0].how).toBe("after_break");
    expect(await skillCheckEnd(db, f.child, id)).toEqual({ step: "later", right: 2 });
    for (const n of [9, 10, 20, 40]) expect(await skillOffered(f, day(n, 600))).toBeNull();
  });

  it("practice on that part in between moves it; not taking it changes nothing", async () => {
    const { f, topicId, part } = await aloneSeen();
    await round(db, f, topicId, [part], all, day(8));
    for (const n of [9, 12, 13]) expect(await skillOffered(f, day(n))).toBeNull();
    const offered = async (n: number) =>
      (await inMaths(db, f, day(n)))!.activity.detail as { skill?: unknown };
    const then = await offered(15);
    expect(then.skill).toMatchObject({ step: "later" });
    const count = () => db.practiceSession.count({ where: { learnerProfileId: f.child.id } });
    const before = await count();
    // Looked at, and left: the same offer, no trace, and no word about waiting.
    expect(await offered(25)).toEqual(then);
    expect(await count()).toBe(before);
    expect(JSON.stringify(await inMaths(db, f, day(25)))).not.toMatch(/late\b|overdue|missed/i);
  });

  it("two topics started at the same moment: still one look back that day", async () => {
    const one = await aloneSeen();
    const { f } = one;
    const two = PLACES[14];
    await round(db, f, two.topicId, [two.part], first(0), day(4));
    await lesson(db, f, two.topicId, all, day(5));
    await play(db, f, (await check(db, f, two.topicId, day(6)))!.id, all, day(6));
    const ids = await Promise.all(
      [one.topicId, two.topicId].map((id) =>
        startSkillCheck(db, f.child, id, { ...drafts, now: day(20) }),
      ),
    );
    expect(ids.filter(Boolean)).toHaveLength(1);
  });

  it("none on a day that already had a look back", async () => {
    const { f, topicId } = await aloneSeen();
    const other = await askable(db, f, PLACES[4].topicId);
    expect(other.length).toBeGreaterThan(0);
    const { id } = (await check(db, f, topicId, day(9)))!;
    // The same day with a memory challenge of another sort in its place.
    await db.practiceSession.update({
      where: { id },
      data: { plan: { items: [] }, completedAt: day(9) },
    });
    expect(await skillOffered(f, day(9, 30))).toBeNull();
    expect(
      await startMemory(db, f.child, { subjectCode: "MATH" }, { ...drafts, now: day(9, 30) }),
    ).toBeNull();
    expect(await skillOffered(f, day(10))).toMatchObject({ step: "later" });
  });

  it("two kinds wait: one a day, the one that waited longest first", async () => {
    const one = await aloneSeen();
    const { f } = one;
    const two = PLACES[14];
    await round(db, f, two.topicId, [two.part], first(0), day(4));
    await lesson(db, f, two.topicId, all, day(5));
    await play(db, f, (await check(db, f, two.topicId, day(6)))!.id, all, day(6));
    const facts = (n: number) =>
      plannerFacts(db, f.parentId, f.child.id, { ...drafts, now: day(n, 30), parts: true });
    expect((await facts(20)).skillChecks?.map((c) => c.topicId)).toEqual([one.topicId]);
    await play(db, f, (await check(db, f, one.topicId, day(20)))!.id, all, day(20));
    expect((await facts(20)).skillChecks ?? []).toEqual([]);
    const at = { ...drafts, now: day(20, 40) };
    expect(await startSkillCheck(db, f.child, two.topicId, at)).toBeNull();
    expect((await facts(21)).skillChecks?.map((c) => c.topicId)).toEqual([two.topicId]);
  });

  it("0 or 1 right: the other way is offered kindly, about the same kind, with no flag", async () => {
    const { f, topicId, kind } = await aloneSeen();
    const flags = () =>
      db.mastery.count({ where: { learnerProfileId: f.child.id, needsPractice: true } });
    const { id } = (await check(db, f, topicId, day(9)))!;
    const before = await flags();
    await play(db, f, id, first(1), day(9));
    expect(await flags()).toBe(before);
    const at = { ...drafts, now: day(10) };
    const facts = await plannerFacts(db, f.parentId, f.child.id, { ...at, parts: true });
    const offer = plan(facts, "subject", "MATH");
    expect(offer.forAdults).toEqual([]);
    expect((await topicHelp(db, f.deviceId, f.child, topicId, at))?.way).toBe("second_way");
    const { board } = (await inMaths(db, f, day(10)))!;
    expect(`${board.title} ${board.mission}`).not.toMatch(/forgot|wrong|hard|again/i);
    const other = (await lesson(db, f, topicId, all, day(10)))!;
    const p = await planOf(db, other);
    expect(p).toMatchObject({ helpWay: "second_way", secondWay: true });
    expect(await kindAsked(f, topicId, p.items[0].questionId)).toBe(kind);
  });
});

describe("the app does not start the wait again by itself", () => {
  const at = (n: number) => ({ ...drafts, now: day(n) });
  const markTopic = (f: Family, topicId: string) =>
    setClassTopic(db, f.child.id, topicId, learnerOptions(f.child, true));
  const quiet = (f: Family, topicId: string, n: number) =>
    quietHere(db, f.deviceId, f.child, topicId, at(n));

  it("an invited round leaves out what waits; the child's own choice does not", async () => {
    const { f, topicId, alone } = await aloneSeen();
    await markTopic(f, topicId);
    const waiting = new Set((await planOf(db, alone)).items.map((i) => i.objectiveId));
    const others = (await askable(db, f, topicId)).filter((id) => !waiting.has(id));
    expect(others.length).toBeGreaterThan(0);
    for (const n of [4, 5, 8]) {
      const a = (await inMaths(db, f, day(n)))!;
      expect(a.activity.topicId).toBe(topicId);
      expect(linkOf(a.board)).toBe(`/kids/topics/${topicId}?invited=1`);
      const held = await quiet(f, topicId, n);
      expect(held).toEqual(waiting);
      const id = (await startOwnPractice(db, f.child, topicId, {
        ...at(n),
        heldObjectives: held,
      }))!;
      for (const i of (await planOf(db, id)).items) expect(waiting).not.toContain(i.objectiveId);
      await play(db, f, id, all, day(n));
    }
    expect(await skillOffered(f, day(9))).toMatchObject({ step: "later" });
    expect(await quiet(f, topicId, 9)).toEqual(new Set());
    switchTo(false);
    expect(await quiet(f, topicId, 5)).toEqual(new Set());
    expect(linkOf((await inMaths(db, f, day(5)))!.board)).toBe(`/kids/topics/${topicId}`);
  });

  it("nothing else left on the topic: no plain invitation there, until the later questions", async () => {
    const { f, topicId, alone } = await aloneSeen();
    await markTopic(f, topicId);
    const waiting = new Set((await planOf(db, alone)).items.map((i) => i.objectiveId));
    const others = (await askable(db, f, topicId)).filter((id) => !waiting.has(id));
    const only = leaveOut(db, { objectiveIds: others });
    const invited = async (n: number) => (await inMaths(only, f, day(n)))?.activity.topicId;
    for (const n of [4, 8]) expect(await invited(n)).not.toBe(topicId);
    expect(await invited(9)).toBe(topicId);
    // The child's own "Start" on that topic is there all the time.
    expect(await startOwnPractice(only, f.child, topicId, at(5))).not.toBeNull();
    switchTo(false);
    expect(await invited(4)).toBe(topicId);
  });

  it("too few new questions for the later check: nothing is waited for", async () => {
    const { f, topicId } = await aloneSeen();
    await markTopic(f, topicId);
    expect((await quiet(f, topicId, 5)).size).toBeGreaterThan(0);
    const few = vi.spyOn(unseen, "unseenQuestions").mockReturnValue(null);
    try {
      for (const n of [4, 20]) {
        expect(await quiet(f, topicId, n), `day ${n}`).toEqual(new Set());
        const a = (await inMaths(db, f, day(n)))!;
        expect(linkOf(a.board), `day ${n}`).toBe(`/kids/topics/${topicId}`);
      }
      expect(few).toHaveBeenCalled();
    } finally {
      few.mockRestore();
    }
  });

  it("a lesson on it opens it again", async () => {
    const { f, topicId, kind } = await aloneSeen();
    await markTopic(f, topicId);
    expect((await quiet(f, topicId, 5)).size).toBeGreaterThan(0);
    const shown = (await startWithLesson(db, f.child, topicId, at(5)))!;
    const { items } = await planOf(db, shown);
    // Any lesson of the kind, also one about another setting of it.
    const same = kindIn(await kindAsked(f, topicId, items[0].questionId)) === kindIn(kind);
    await showMeHow(db, f.child.id, shown, { drafts: true, rng: seededRng(3) });
    await play(db, f, shown, all, day(5));
    expect((await quiet(f, topicId, 6)).size > 0).toBe(!same);
  });
});

describe("what never counts, and what always wins", () => {
  it("an answer with help makes the check unreadable: nothing is offered from it", async () => {
    const { f, topicId } = await taught();
    const { id } = (await check(db, f, topicId, day(3)))!;
    await play(db, f, id, all, day(3));
    expect(await skillCheckEnd(db, f.child, id)).toEqual({ step: "alone", right: 5 });
    await db.attempt.updateMany({
      where: { practiceSessionId: id, questionIndex: 2 },
      data: { exampleShown: true },
    });
    expect(await skillCheckEnd(db, f.child, id)).toEqual({ step: "alone", right: null });
    for (const n of [4, 9, 12]) expect(await skillOffered(f, day(n))).toBeNull();
  });

  it("a lesson before the last answer: no count is said, and nobody can tell", async () => {
    const { f, topicId, kind } = await taught();
    const { id } = (await check(db, f, topicId, day(3)))!;
    await play(db, f, id, first(0), day(3), 1);
    const shown = await startWithLesson(db, f.child, topicId, { ...drafts, now: day(3, 5) });
    await showMeHow(db, f.child.id, shown!, { drafts: true, rng: seededRng(3) });
    await play(db, f, shown!, all, day(3, 5));
    await play(db, f, id, all, day(3, 10));
    expect(await skillCheckEnd(db, f.child, id)).toEqual({ step: "alone", right: null });
    // A lesson about another kind may have its own questions; this one is never asked on from here.
    for (const n of [4, 9, 12]) expect((await skillOffered(f, day(n)))?.kind).not.toBe(kind);
  });

  it("a round without the mark is read as explained: what follows a mistake is no own work", async () => {
    const { f, topicId } = await taught();
    const { id } = (await check(db, f, topicId, day(3)))!;
    const { skillCheck, ...plan } = await planOf(db, id);
    await play(db, f, id, (i) => i !== 0, day(3));
    expect((await skillCheckEnd(db, f.child, id))?.right).toBe(4);
    const now = (await planOf(db, id)) as object;
    const bare = { kind: skillCheck!.kind, step: skillCheck!.step };
    expect(plan.items).toHaveLength(5);
    await db.practiceSession.update({
      where: { id },
      data: { plan: { ...now, skillCheck: bare } as never },
    });
    expect((await skillCheckEnd(db, f.child, id))?.right).toBeNull();
  });

  it("a held part is never asked: the other parts of the kind, or no step at all", async () => {
    const { f, topicId, part, kind } = await taught();
    const alone = await startSkillCheck(leaveOut(db, { objectiveIds: [part] }), f.child, topicId, {
      ...drafts,
      now: day(3),
    });
    for (const i of alone ? (await planOf(db, alone)).items : [])
      expect(i.objectiveId).not.toBe(part);
    const parts = (await questionsForTopics(db, f.child, [topicId], true))
      .filter((q) => kindOf(q, "MATH", f.child) === kind)
      .map((q) => q.objectiveId);
    const held = leaveOut(db, { objectiveIds: parts });
    if (alone) await db.practiceSession.delete({ where: { id: alone } });
    expect(skillOf((await inMaths(held, f, day(3)))?.activity ?? null)).toBeNull();
    expect(await startSkillCheck(held, f.child, topicId, { ...drafts, now: day(3) })).toBeNull();
  });

  it("another family's child gets nothing of it, and no round can be opened for them", async () => {
    const { f, topicId, alone } = await aloneSeen();
    const other = await family(db, 4, "en");
    expect(await startSkillCheck(db, other.child, topicId, { ...drafts, now: day(9) })).toBeNull();
    expect(await skillCheckEnd(db, other.child, alone)).toBeNull();
    await expect(
      plannerFacts(db, other.parentId, f.child.id, { ...drafts, now: day(9), parts: true }),
    ).rejects.toThrow();
    // Another family's phone with this child: no invitation at all.
    const wrong = { ...f, deviceId: other.deviceId };
    expect((await home(db, wrong, day(9))).activity).toBeNull();
  });

  it("the parent's own facts are as they were, and drafts off means no step", async () => {
    const { f, topicId } = await aloneSeen();
    const facts = () => plannerFacts(db, f.parentId, f.child.id, { ...drafts, now: day(9) });
    const on = await facts();
    switchTo(false);
    expect(await facts()).toEqual(on);
    switchTo(true);
    const noDrafts = { allowDraftContent: false, now: day(9) };
    expect(await startSkillCheck(db, f.child, topicId, noDrafts)).toBeNull();
  });
});

describe("switch off: identical; switch on: identical where the step does not belong", () => {
  /** All a child is offered: facts, both plans, and the rounds a tap starts. */
  async function everything(f: Family, topicId: string, n: number) {
    const now = day(n);
    const facts = await plannerFacts(db, f.parentId, f.child.id, { ...drafts, now, parts: true });
    const started = await startFreshQuestions(db, f.child, topicId, {
      ...drafts,
      now,
      rng: seededRng(5),
    });
    const made = started && (await planOf(db, started));
    if (started) await db.practiceSession.delete({ where: { id: started } });
    return {
      facts,
      home: plan(facts, "home"),
      board: (await home(db, f, now)).board,
      subject: await inMaths(db, f, now),
      made,
    };
  }
  const topicOf = (subject: string, checkup: boolean) =>
    db.topic.findFirstOrThrow({
      where: {
        grade: { number: 4 },
        kind: "topic",
        subject: { code: subject },
        diagnosticSkills: checkup ? { some: {} } : { none: {} },
        objectives: { some: { questions: { some: {} } } },
      },
      orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    });

  it("topics with a check-up, English and Natural Sciences: the same with the switch on", async () => {
    const places = [
      await topicOf("MATH", true),
      await topicOf("ENGHL", false),
      await topicOf("NST", false),
    ];
    let compared = 0;
    for (const t of places) {
      const f = await family(db, 4, "en");
      await round(db, f, t.id, null, first(0), day(1));
      await round(db, f, t.id, null, first(0), day(1, 60));
      await lesson(db, f, t.id, all, day(2));
      for (const n of [2, 3, 9]) {
        switchTo(true);
        const on = await everything(f, t.id, n);
        switchTo(false);
        expect(on).toEqual(await everything(f, t.id, n));
        compared++;
      }
      switchTo(true);
    }
    expect(compared).toBe(9);
  });

  it("maths without a check-up, switch off: no trace of the step in any of four histories", async () => {
    const { topicId, part } = PLACES[4];
    const histories: ((f: Family) => Promise<unknown>)[] = [
      async () => {},
      (f) => round(db, f, topicId, [part], all, day(1)),
      (f) => round(db, f, topicId, [part], first(0), day(1)),
      async (f) => {
        await round(db, f, topicId, [part], first(0), day(1));
        await lesson(db, f, topicId, all, day(2));
      },
    ];
    for (const [k, history] of histories.entries()) {
      const f = await family(db, 4, "en");
      switchTo(false);
      await history(f);
      for (const n of [2, 3, 9]) {
        switchTo(false);
        const off = await everything(f, topicId, n);
        expect(JSON.stringify(off)).not.toMatch(/skill_?check|"skill":/i);
        expect(off.made).toBeNull();
        // Until a lesson went well there is no step, so the switch changes nothing at all.
        switchTo(true);
        if (k < 3 || n === 2) expect(await everything(f, topicId, n)).toEqual(off);
      }
    }
  });
});

describe("only what a real lesson taught", () => {
  /** The questions of this topic as the child can get them, by kind and setting. */
  async function topicWith(grade: number, code: string) {
    const f = await family(db, grade, "en");
    const t = await db.topic.findFirstOrThrow({ where: { code }, select: { id: true } });
    const qs = await questionsForTopics(db, f.child, [t.id], true);
    const of = (templateKey: string, skill: string | null) =>
      qs.find((q) => q.templateKey === templateKey && checkedSkill(q, "MATH", f.child) === skill)!;
    const begin = async (like: string, now: Date, to = Infinity, rng?: Rng) => {
      const id = (await startWithLesson(db, f.child, t.id, { ...drafts, now, like, rng }))!;
      await showMeHow(db, f.child.id, id, { drafts: true });
      await play(db, f, id, all, now, to);
      return planOf(db, id) as Promise<{ [k: string]: unknown }>;
    };
    const start = (now: Date) => startSkillCheck(db, f.child, t.id, { ...drafts, now });
    return { f, topicId: t.id, qs, of, begin, start };
  }

  it("a child taught the tables is asked the tables, never 78 × 28", async () => {
    const { f, qs, of, begin, start } = await topicWith(4, "G4-T1-05");
    const tables = "multiply#tables";
    const big = qs.filter((q) => checkedSkill(q, "MATH", f.child) === "multiply#break up");
    expect(big.length).toBeGreaterThan(0);
    expect(await begin(of("multiply", tables).id, day(1))).toMatchObject({ taughtSkill: tables });
    const { items, skillCheck } = await planOf(db, (await start(day(2)))!);
    expect(skillCheck).toMatchObject({ kind: tables });
    for (const i of items) {
      const q = qs.find((x) => x.id === i.questionId)!;
      expect(checkedSkill(q, "MATH", f.child)).toBe(tables);
    }
  });

  it("a lesson on the mixed setting of the same kind starts the real break again", async () => {
    const seenAlone = async () => {
      const t = await topicWith(3, "G3-T3-08");
      await t.begin(t.of("times-table", "times-table#times").id, day(1), Infinity, seededRng(5));
      await play(db, t.f, (await t.start(day(2)))!, all, day(2));
      return t;
    };
    expect(await (await seenAlone()).start(day(10))).not.toBeNull();
    // Answered afterwards, or only opened.
    for (const to of [Infinity, 0]) {
      const { of, begin, start } = await seenAlone();
      const plan = await begin(of("times-table", null).id, day(9), to);
      expect(plan).toMatchObject({ exampleBefore: [0] });
      expect(plan).not.toHaveProperty("taughtSkill");
      expect(await start(day(10))).toBeNull();
    }
  });

  it("a lesson opened after a mistake starts the real break again, tried once more or not", async () => {
    for (const tried of [true, false, null]) {
      const { f, topicId, of, begin, start } = await topicWith(3, "G3-T3-08");
      await begin(of("times-table", "times-table#times").id, day(1), Infinity, seededRng(5));
      await play(db, f, (await start(day(2)))!, all, day(2));
      // Another part of the topic, the same kind: wrong, and then "Show me how" (or nothing).
      const other = of("times-table", null);
      const id = (await startWithLesson(db, f.child, topicId, {
        ...{ ...drafts, now: day(9), like: other.id },
      }))!;
      const { lessonFirst, ...plan } = await planOf(db, id);
      expect(lessonFirst).toBe(true);
      // An ordinary round: no lesson before the answer.
      await db.practiceSession.update({ where: { id }, data: { plan: plan as never } });
      await play(db, f, id, first(0), day(9), 1);
      if (tried !== null) {
        const shown = await showMeHow(db, f.child.id, id, { drafts: true });
        expect(shown?.another?.length).toBeGreaterThan(0);
      }
      if (tried) {
        const again = { sessionId: id, index: 0, step: "again", gaveUp: true } as const;
        expect((await submitHelp(db, f.child.id, again, day(9, 1))).ok).toBe(true);
        const kept = await db.helpTry.findFirst({ where: { learnerProfileId: f.child.id } });
        expect(kept?.help).toBe("example");
      }
      // Without the lesson the later questions are due.
      const later = await start(day(10));
      expect(later === null, String(tried)).toBe(tried !== null);
    }
  });

  /** The skill each question of a round asked, as it stood at the level it was asked at. */
  async function skillsIn(f: Family, id: string) {
    const { items } = (await planOf(db, id)) as unknown as {
      items: { questionId: string; level?: number; variants: Variant[] }[];
    };
    const rows = await db.question.findMany({
      where: { id: { in: items.map((i) => i.questionId) } },
    });
    return items.map((i) => {
      const q = rows.find((r) => r.id === i.questionId)!;
      const made = {
        ...{ subject: "MATH", templateKey: q.templateKey!, params: q.params },
        ...{ grade: f.child.gradeNumber, language: "en" as const },
      };
      return skillOfSum(made, i.variants[(i.level ?? 1) - 1]);
    });
  }
  const TAUGHT = [
    [1, "G1-T3-01", "count-on"],
    [1, "G1-T3-02", "number-neighbours"],
    [2, "G2-T4-08", "add-subtract-within"],
    [5, "G5-T2-02", "divide"],
    [5, "G5-T1-03", "subtract"],
  ] as const;

  it.each(TAUGHT)(
    "Grade %i, %s, %s: every question of the check asks what its lesson taught",
    async (grade, code, kind) => {
      // A fixed first sum: some have no lesson, and some skills have too few sums in Grade 1.
      const { f, qs, begin, start } = await topicWith(grade, code);
      const like = qs.find((q) => q.templateKey === kind)!;
      const { taughtSkill } = await begin(like.id, day(1), Infinity, seededRng(5));
      expect(taughtSkill).toMatch(new RegExp(`^${kind}#.+`));
      const id = (await start(day(2)))!;
      expect(await planOf(db, id)).toMatchObject({ skillCheck: { kind: taughtSkill } });
      expect(await skillsIn(f, id)).toEqual(Array(5).fill(taughtSkill));
      await play(db, f, id, all, day(2));
      // The same after a real break.
      const later = (await start(day(10)))!;
      expect(new Set(await skillsIn(f, later))).toEqual(new Set([taughtSkill]));
    },
  );

  it.each(TAUGHT)(
    "Grade %i, %s, %s: after a check that did not go well the other way is about the same skill",
    async (grade, code, kind) => {
      const { f, topicId, qs, begin, start } = await topicWith(grade, code);
      const { taughtSkill } = await begin(
        qs.find((q) => q.templateKey === kind)!.id,
        day(1),
        Infinity,
        seededRng(5),
      );
      await play(db, f, (await start(day(2)))!, first(1), day(2));
      const id = (await lesson(db, f, topicId, all, day(3)))!;
      expect(await planOf(db, id)).toMatchObject({ helpWay: "second_way", taughtSkill });
      expect((await skillsIn(f, id))[0]).toBe(taughtSkill);
      // So the questions alone come back.
      expect(await planOf(db, (await start(day(4)))!)).toMatchObject({
        skillCheck: { kind: taughtSkill },
      });
    },
  );

  it("never at a harder level than the child works at, also where the skill is asked only there", async () => {
    const { f, topicId, qs, start } = await topicWith(5, "G5-T1-03");
    // Opening a ten: never in the small sums of level 1.
    const skill = "subtract#open ten";
    const { id: like, objectiveId } = qs.find((q) => q.templateKey === "subtract")!;
    const on = { learnerProfileId_objectiveId: { learnerProfileId: f.child.id, objectiveId } };
    const at = (difficultyLevel: number) =>
      db.mastery.upsert({
        where: on,
        create: { learnerProfileId: f.child.id, objectiveId, difficultyLevel },
        update: { difficultyLevel },
      });
    await at(3);
    for (let plan: object = {}; (plan as { taughtSkill?: string }).taughtSkill !== skill;) {
      await db.practiceSession.deleteMany({ where: { learnerProfileId: f.child.id } });
      const only = new Set(qs.map((q) => q.objectiveId).filter((id) => id !== objectiveId));
      const opts = { ...drafts, now: day(1), like, heldObjectives: only };
      const id = (await startWithLesson(db, f.child, topicId, opts))!;
      await showMeHow(db, f.child.id, id, { drafts: true });
      await play(db, f, id, all, day(1));
      plan = await planOf(db, id);
    }
    await at(1);
    expect(await start(day(2))).toBeNull();
    await at(3);
    const plan = await planOf(db, (await start(day(2)))!);
    expect(plan).toMatchObject({ fixedLevel: 3, skillCheck: { kind: skill } });
  });

  /** Multiplying is asked in two parts here; the child works at level 3 in the first one only. */
  async function helpedAtThree() {
    const t = await topicWith(6, "G6-T1-03");
    const parts = [
      ...new Set(t.qs.filter((q) => q.templateKey === "multiply").map((q) => q.objectiveId)),
    ];
    expect(parts).toHaveLength(2);
    const on = { learnerProfileId: t.f.child.id, objectiveId: parts[0] };
    await db.mastery.create({ data: { ...on, difficultyLevel: 3 } });
    const like = t.qs.find((q) => q.objectiveId === parts[0])!.id;
    const others = new Set(t.qs.map((q) => q.objectiveId).filter((id) => id !== parts[0]));
    const opts = { ...drafts, now: day(1), like, heldObjectives: others, rng: seededRng(5) };
    const id = (await startWithLesson(db, t.f.child, t.topicId, opts))!;
    await showMeHow(db, t.f.child.id, id, { drafts: true });
    await play(db, t.f, id, all, day(1));
    const plan = await planOf(db, id);
    expect(plan).toMatchObject({ taughtSkill: "multiply#break up" });
    expect(plan.items[0]).toMatchObject({ level: 3 });
    return { ...t, parts };
  }

  it("never easier than the question the child was helped with", async () => {
    const { f, topicId, qs, parts, start } = await helpedAtThree();
    const id = (await start(day(2)))!;
    const plan = await planOf(db, id);
    expect(plan).toMatchObject({ fixedLevel: 3, skillCheck: { kind: "multiply#break up" } });
    for (const i of plan.items)
      expect(qs.find((q) => q.id === i.questionId)!.objectiveId).toBe(parts[0]);
    // Not well enough: the other way is about the same part, so it is no easier by accident.
    await play(db, f, id, first(1), day(2));
    const other = await otherWayAbout(db, f.child, topicId, { ...drafts, now: day(3) });
    expect(other).toMatchObject({ skill: "multiply#break up" });
    expect([...other!.objectives]).toEqual([parts[0]]);
  });
  it("too few new sums at that level: no check, and not an easier one", async () => {
    const { f, parts, start } = await helpedAtThree();
    await db.mastery.updateMany({
      where: { learnerProfileId: f.child.id, objectiveId: parts[0] },
      data: { difficultyLevel: 2 },
    });
    expect(await start(day(2))).toBeNull();
  });

  it("an answer counts only for the way its own sum needs", async () => {
    for (const swap of [false, true]) {
      const { f, qs, begin, start } = await topicWith(5, "G5-T2-02");
      const { taughtSkill } = await begin(
        qs.find((q) => q.templateKey === "divide")!.id,
        day(1),
        Infinity,
        seededRng(5),
      );
      const id = (await start(day(2)))!;
      await play(db, f, id, all, day(2));
      if (swap) {
        // One of the five was another sum after all.
        const plan = (await planOf(db, id)) as unknown as { items: { variants: Variant[] }[] };
        const other = ["960 ÷ 12 = □", "96 ÷ 48 = □"];
        const at = taughtSkill === "divide#tens of groups" ? 1 : 0;
        const sum = { ...plan.items[0].variants[0], prompt: other[at], answer: ["80", "2"][at] };
        plan.items[0].variants = [sum, sum, sum];
        await db.practiceSession.update({ where: { id }, data: { plan: plan as never } });
        const mine = { practiceSessionId: id, questionIndex: 0 };
        const a = await db.attempt.findFirstOrThrow({ where: mine });
        const shown = { ...(a.shown as object), prompt: sum.prompt, correctAnswer: sum.answer };
        await db.attempt.update({ where: { id: a.id }, data: { shown } });
      }
      // The end of the round and the step itself count the same.
      expect(await skillCheckEnd(db, f.child, id)).toEqual({
        step: "alone",
        right: swap ? null : 5,
      });
      expect((await start(day(10))) === null).toBe(swap);
    }
  });

  it("a short cut for 10 × 27 does not start a check of multiplying", async () => {
    const { f, of, begin, start } = await topicWith(4, "G4-T1-05");
    const q = of("multiply", "multiply#break up");
    const { params } = await db.question.findUniqueOrThrow({ where: { id: q.id } });
    const only = (a: object, b: object) =>
      db.question.update({ where: { id: q.id }, data: { params: { a, b } } });
    try {
      let plan: Awaited<ReturnType<typeof begin>>;
      let asked: string;
      await only({ min: 10, max: 11 }, { min: 12, max: 19 });
      do {
        await db.practiceSession.deleteMany({ where: { learnerProfileId: f.child.id } });
        plan = await begin(q.id, day(1));
        const [{ variants, level }] = plan.items as {
          variants: { prompt: string }[];
          level: number;
        }[];
        asked = variants[level - 1].prompt;
      } while (!/^10\s/.test(asked));
      expect(plan).toMatchObject({ exampleBefore: [0] });
      expect(plan).not.toHaveProperty("taughtSkill");
      expect(await start(day(2))).toBeNull();
    } finally {
      await db.question.update({ where: { id: q.id }, data: { params: params as object } });
    }
  });

  it("no written lesson for this very sum: help all the same, and no check after it", async () => {
    const { f, of, begin, start } = await topicWith(4, "G4-T1-05");
    const q = of("factor-of", "factor-of");
    /** A lesson round whose first answer is 1, or is not: then every example would give it away. */
    const withAnswer = async (one: boolean) => {
      for (;;) {
        await db.practiceSession.deleteMany({ where: { learnerProfileId: f.child.id } });
        const plan = await begin(q.id, day(1));
        const [{ variants, level }] = plan.items as {
          variants: { prompt: string; answer: string }[];
          level: number;
        }[];
        const sum = variants[level - 1];
        if (one ? sum.answer === "1" : !noWork("factor-of", sum)) return plan;
      }
    };
    expect(await withAnswer(false)).toMatchObject({ taughtSkill: "factor-of" });
    await db.question.update({ where: { id: q.id }, data: { params: { min: 6, max: 7 } } });
    try {
      const plan = await withAnswer(true);
      expect(plan).toMatchObject({ exampleBefore: [0] });
      expect(plan).not.toHaveProperty("taughtSkill");
      expect(await start(day(2))).toBeNull();
    } finally {
      await db.question.update({ where: { id: q.id }, data: { params: q.params as object } });
    }
  });

  it("kept only when it is opened before the first answer, and with the step on", async () => {
    const { f, topicId, of } = await topicWith(5, "G5-T1-01");
    const like = of("expand-number", "expand-number").id;
    const begun = async () =>
      (await startWithLesson(db, f.child, topicId, { ...drafts, now: day(1), like }))!;
    const late = await begun();
    await play(db, f, late, all, day(1), 1);
    await showMeHow(db, f.child.id, late, { drafts: true });
    expect(await planOf(db, late)).not.toHaveProperty("taughtSkill");
    switchTo(false);
    const off = await begun();
    await showMeHow(db, f.child.id, off, { drafts: true });
    expect(await planOf(db, off)).not.toHaveProperty("taughtSkill");
  });
});

describe("a hand-written kind whose lessons differ", () => {
  const SUBJECT = "ENGFAL";
  // No such subject is allowed in the app: only these tests open one.
  beforeEach(() => {
    ALLOWED_KINDS[SUBJECT] = { "who-word": true };
    ALLOWED_KINDS.SSG = { "drawn compass": true };
  });
  afterEach(() => {
    delete ALLOWED_KINDS[SUBJECT];
    delete ALLOWED_KINDS.SSG;
  });
  const topicOf = async (authoredKey: string) =>
    (
      await db.topic.findFirstOrThrow({
        where: { objectives: { some: { questions: { some: { authoredKey } } } } },
        select: { id: true },
      })
    ).id;
  /** "he, she" or "his, her": one kind, several lessons (practice/words/skill.ts). */
  const questionsOf = async (f: Family) => {
    const topicId = await topicOf("ENGFAL-G3-T4-07-03-Q1");
    const found = await questionsForTopics(db, f.child, [topicId], true);
    return { topicId, all: found.filter((q) => kindOf(q, SUBJECT, f.child) === "who-word") };
  };
  const OWN = "who-word#own, lesson 5+6";
  /** Afrikaans at home, so English is the additional language. Its lesson was opened on day 1. */
  async function shownWords(pictures: boolean) {
    const f = await family(db, 3, "af");
    const { topicId, all: both } = await questionsOf(f);
    const side = (id: string) =>
      askedSkill(
        both.find((q) => q.id === id)!,
        SUBJECT,
        f.child,
      );
    const like = both.find((q) => side(q.id) === OWN)!.id;
    const opts = { ...drafts, now: day(1), rng: seededRng(4), size: 5 as const, like };
    const id = (await startWithLesson(db, f.child, topicId, opts))!;
    expect(await openWordLesson(db, f.child.id, id, { drafts: true, pictures })).not.toBeNull();
    await play(db, f, id, all, day(1));
    return { f, topicId, id, side, both };
  }

  it.each([
    ["website", true],
    ["phone", false],
  ])("%s: the check asks what that lesson answers, and nothing else", async (_, pictures) => {
    const { f, topicId, id, side, both } = await shownWords(pictures);
    expect(new Set(both.map((q) => side(q.id))).size).toBeGreaterThan(3);
    expect(await planOf(db, id)).toMatchObject({ taughtSkill: OWN });
    const checked = (await startSkillCheck(db, f.child, topicId, { ...drafts, now: day(2) }))!;
    const { items, skillCheck } = await planOf(db, checked);
    expect(skillCheck).toMatchObject({ kind: OWN, step: "alone" });
    expect(items.map((i) => side(i.questionId))).toEqual(Array(5).fill(OWN));
  });

  it("no check where that screen showed another lesson, or none that is known", async () => {
    const { f, topicId, id } = await shownWords(false);
    const start = () => startSkillCheck(db, f.child, topicId, { ...drafts, now: day(2) });
    const { taughtSkill, ...before } = await planOf(db, id);
    for (const plan of [before, { ...before, taughtSkill: "who-word#he-his" }]) {
      await db.practiceSession.update({ where: { id }, data: { plan: plan as never } });
      expect(await start()).toBeNull();
    }
    const plan = { ...before, taughtSkill } as never;
    await db.practiceSession.update({ where: { id }, data: { plan } });
    expect(await start()).not.toBeNull();
  });

  it("a question about a map: only the website shows that lesson, the phone another", async () => {
    const key = "SSG-G4-T2-01-05-Q8";
    const topicId = await topicOf(key);
    const { id: like } = await db.question.findUniqueOrThrow({ where: { authoredKey: key } });
    const opened = async (pictures: boolean, again = false) => {
      const f = await family(db, 4, "en");
      const opts = { ...drafts, now: day(1), size: 5 as const, like };
      const id = (await startWithLesson(db, f.child, topicId, opts))!;
      const open = (p: boolean) =>
        openWordLesson(db, f.child.id, id, { drafts: true, pictures: p });
      const view = (await open(pictures))!;
      if (again) await open(!pictures);
      return { view, plan: (await planOf(db, id)) as { [k: string]: unknown } };
    };
    const website = await opened(true);
    expect(website.view.subject?.kind).toBe("compass");
    expect(website.plan).toMatchObject({ exampleBefore: [0], taughtSkill: "drawn compass" });
    // The phone gets the question's own clue: help all the same, and it taught nothing to check.
    const phone = await opened(false);
    expect(phone.view).toMatchObject({ own: true });
    expect(phone.view.subject).toBeUndefined();
    expect(phone.plan.exampleBefore).toEqual([0]);
    expect(phone.plan).not.toHaveProperty("taughtSkill");
    // Begun on one and opened on the other: the map was really seen.
    for (const startedOn of [true, false])
      expect((await opened(startedOn, true)).plan).toMatchObject({ taughtSkill: "drawn compass" });
  });

  it("another subject, or the switch off: the kind alone, and nothing is kept", async () => {
    const f = await family(db, 3, "af");
    const { all: both } = await questionsOf(f);
    const names = () => new Set(both.map((q) => askedSkill(q, SUBJECT, f.child)));
    expect(names().size).toBeGreaterThan(3);
    delete ALLOWED_KINDS[SUBJECT];
    expect([...names()]).toEqual(["who-word"]);
    ALLOWED_KINDS[SUBJECT] = { "who-word": true };
    switchTo(false);
    expect([...names()]).toEqual(["who-word"]);
    const { id } = await shownOff(f);
    expect(await planOf(db, id)).not.toHaveProperty("taughtSkill");
  });
  async function shownOff(f: Family) {
    const { topicId, all: both } = await questionsOf(f);
    const opts = { ...drafts, now: day(1), size: 5 as const, like: both[0].id };
    const id = (await startWithLesson(db, f.child, topicId, opts))!;
    expect(await openWordLesson(db, f.child.id, id, { drafts: true })).not.toBeNull();
    return { id };
  }
});

describe("the whole way, as one made-up child", () => {
  it.each([
    [2, "en"],
    [2, "af"],
    [5, "en"],
    [5, "af"],
    [6, "en"],
    [6, "af"],
  ] as const)("Grade %i in %s: hard, lesson, other way, alone, later", async (grade, language) => {
    const { topicId, part } = PLACES[grade];
    const f = await family(db, grade, language);
    await round(db, f, topicId, [part], first(0), day(1));
    // The lesson does not help yet, so the other way comes the next day.
    const one = (await lesson(db, f, topicId, (i) => i === 0, day(2)))!;
    const two = (await lesson(db, f, topicId, all, day(3)))!;
    expect((await planOf(db, one)).helpWay).toBe("lesson");
    expect((await planOf(db, two)).helpWay).toBe("second_way");
    const alone = (await check(db, f, topicId, day(4)))!;
    expect(alone.skill.step).toBe("alone");
    await play(db, f, alone.id, all, day(4));
    const later = (await check(db, f, topicId, day(10)))!;
    expect(later.skill).toEqual({ kind: alone.skill.kind, step: "later" });
    await play(db, f, later.id, all, day(10));
    expect(await skillCheckEnd(db, f.child, later.id)).toEqual({ step: "later", right: 3 });
    expect(await skillOffered(f, day(11))).toBeNull();
  });
});
