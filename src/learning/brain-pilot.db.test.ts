/**
 * UEI2, Pilot A (FD-0124): Grade 6 comparing decimals, played by made-up children through the app's
 * own practice, check-up, lesson and planning functions, in both languages, with the switch on and
 * off. Simulated children only: this shows what the app does, not that children learn.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, learner: undefined as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (original) => ({
  ...(await original<typeof import("@/db/client")>()),
  getDb: () => state.db,
}));
vi.mock("@/lib/child-session", async (original) => ({
  ...(await original<typeof import("@/lib/child-session")>()),
  requireChild: async () => ({ learner: state.learner, deviceId: "none" }),
}));

import ProgressPage from "@/app/kids/progress/page";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import { parentProgress } from "@/dashboard/parent-progress";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import {
  openLesson,
  scriptedDxAnswer,
  scriptedDxHelp,
  startCheckup,
  startSkillSession,
  submitDx,
  submitDxHelp,
} from "@/diagnosis/checkup";
import { readyForTest } from "@/exams/ready";
import { learnerOptions } from "@/curriculum/browse";
import { homeMessagesFor } from "@/i18n/home";
import { journeyMessagesFor } from "@/i18n/journey";
import { createEvent } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";
import { mobilePracticeView } from "@/lib/mobile-practice";
import { mobileProgress } from "@/lib/mobile-progress";
import { studyPlanForParent } from "@/lib/study";
import { checkupAnswers } from "@/learning/engine/__fixtures__/journeys";
import { brainStudyNeed, FOR_THE_CHILD } from "@/practice/brain-states";
import { childProgress } from "@/practice/child-progress";
import { seededRng } from "@/practice/numbers";
import { scriptedAnswer, startPractice, submitAnswer } from "@/practice/session";
import { asWorded } from "@/evidence/as-worded";
import { evidenceOf } from "@/evidence/child";
import { questionTraits } from "@/diagnosis/question-traits";
import { packFor } from "./packs";
import { referredJourney } from "./planner/__fixtures__/referred";
import { plannerFacts } from "./planner/facts";
import { homeInvitation, topicHelp } from "./planner/home";
import { plan } from "./planner/plan";
import { brainScope } from "./brain-scope";
import { hardObjectives, helpFacts } from "./planner/difficulty";
import { topicBrain } from "./topic-brain";

const db = testDb();
state.db = db;
const DAY = 86_400_000;
/** Real time: the pages read the clock themselves. */
const at = (ago: number, minutes = 0) => new Date(Date.now() - ago * DAY + minutes * 60_000);
const drafts = { allowDraftContent: true };
const SKILL = "DEC6-COMPARE";
let topicId = "";
let skillId = "";
let covered: string[] = [];

function pilot(on: boolean) {
  vi.stubEnv("UEI_PILOT", String(on));
  resetConfigForTests();
}
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: SKILL },
    include: { objectives: true },
  });
  skillId = skill.id;
  topicId = skill.topicId;
  covered = skill.objectives.map((o) => o.objectiveId);
  // Without its stories (src/diagnosis/stories.ts) the skill has two kinds of question, and the Brain
  // asks for three before "on their own" (the last test of this file). A third kind, for these tests.
  const { objectiveId, params, generatorKey } = await db.diagnosticItem.findFirstOrThrow({
    where: { skillId, category: "conceptual" },
    orderBy: { generatorKey: "asc" },
  });
  await db.diagnosticItem.create({
    data: {
      ...{ skillId, objectiveId, params: params!, generatorKey },
      category: "misconception_check",
    },
  });
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  for (const s of ["INTELLIGENT_HOME", "TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT"])
    vi.stubEnv(s, "true");
  pilot(true);
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function family(language: "en" | "af" = "en") {
  const parent = await db.user.create({
    data: { email: `pilot-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: 6,
    avatarKey: "lion",
    language,
    homeLanguage: "en",
    pin: "1234",
    consent: true,
  });
  const child = await getChild(db, parent.id, c.id);
  state.learner = child;
  return { parentId: parent.id, child };
}
type Family = Awaited<ReturnType<typeof family>>;

/** One ordinary round on decimals: right or not by the objective of each question. */
async function round({ child }: Family, ago: number, right: (objectiveId: string) => boolean) {
  const rng = seededRng(ago);
  const id = (await startPractice(db, child, topicId, { ...drafts, now: at(ago), rng }))!;
  const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id } });
  const { items } = plan as unknown as { items: { objectiveId: string }[] };
  for (const [index, item] of items.entries()) {
    const answer = await scriptedAnswer(db, id, index, right(item.objectiveId));
    const input = { sessionId: id, index, answer, hintShown: false };
    await submitAnswer(db, child.id, input as never, at(ago, index + 1), rng);
    // A wrong first answer opens help: this child closes the page and comes back to the next one.
    await db.$executeRaw`UPDATE app.practice_sessions SET plan = plan - 'pending' WHERE id = ${id}::uuid`;
  }
  await db.practiceSession.updateMany({
    where: { id, completedAt: null },
    data: { completedAt: at(ago, 30), questionCount: items.length },
  });
  return items.map((x) => x.objectiveId);
}

/** A check-up, or practice on the skill; `right` by the code of the skill asked. */
async function sitting(
  { child }: Family,
  kind: "checkup" | "guided" | "independent",
  ago: number,
  right: (skillCode: string) => boolean,
) {
  const opts = (minute: number) => ({
    ...drafts,
    now: at(ago, minute),
    rng: seededRng(ago * 50 + minute),
  });
  const r =
    kind === "checkup"
      ? await startCheckup(db, child, topicId, opts(0))
      : await startSkillSession(db, child, skillId, kind, opts(0));
  if (!r.ok) throw new Error(r.reason);
  const asked: string[] = [];
  // Follow-up questions may join while it runs, so the plan is read again each time.
  for (let index = 0; ; index++) {
    const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
    const item = (plan as unknown as { items: { skillCode: string }[] }).items[index];
    if (!item) break;
    asked.push(item.skillCode);
    const answer = await scriptedDxAnswer(
      db,
      r.sessionId,
      index,
      right(item.skillCode) ? "right" : "wrong",
    );
    const input = { sessionId: r.sessionId, index, answer };
    const done = await submitDx(db, child.id, input, opts(index + 1));
    if (!done.ok) throw new Error(done.reason);
    for (let help; (help = await scriptedDxHelp(db, r.sessionId, false));)
      await submitDxHelp(
        db,
        child.id,
        { sessionId: r.sessionId, ...help, gaveUp: true },
        opts(index + 1),
      );
  }
  return asked;
}
const all = () => true;
/** The answers that say something of the skill itself: all but its stories (stories.ts). */
const noStories = (f: Family) =>
  db.attempt.count({
    where: { learnerProfileId: f.child.id, category: { not: "application" } },
  });
const brainOf = async (f: Family) => (await topicBrain(db, f.child, topicId, drafts))!.skills[0];
const progressOf = async (f: Family) =>
  (await childProgress(db, f.child, drafts)).subjects.flatMap((s) => s.items);
const hardOf = async (f: Family) =>
  (
    await helpFacts(db, f.child, { ...drafts, ...FOR_THE_CHILD, now: new Date() })
  ).difficulties?.find((d) => d.topicId === topicId);
async function testOn(f: Family) {
  const [eventId] = await createEvent(
    db,
    f.parentId,
    f.child.id,
    {
      kind: "test",
      title: "Decimals",
      date: at(-10).toISOString().slice(0, 10),
      subjectCode: "MATH",
      topicIds: [topicId],
    },
    drafts,
  );
  return eventId;
}
/** All that a family is shown or offered: compared with the switch on and off. */
async function everything(f: Family, eventId?: string) {
  const now = new Date();
  const opts = { ...drafts, now };
  const clean = (x: unknown) =>
    JSON.parse(
      JSON.stringify(x, (_, v) =>
        v instanceof Map ? [...v] : v instanceof Set ? ["set", ...v] : (v as unknown),
      ),
    ) as unknown;
  return clean({
    child: await childProgress(db, f.child, opts),
    parent: await parentProgress(db, f.parentId, f.child.id, {
      ...opts,
      language: "en",
      teachingEngine: true,
    }),
    hard: await helpFacts(db, f.child, { ...opts, ...FOR_THE_CHILD }),
    need: await brainStudyNeed(db, f.child, [topicId], opts),
    plan: eventId ? await studyPlanForParent(db, f.parentId, f.child.id, opts) : null,
    ready: eventId ? await readyForTest(db, f.parentId, eventId, opts) : null,
  });
}
async function onAndOff(f: Family, eventId?: string) {
  const now = new Date();
  vi.useFakeTimers({ now, toFake: ["Date"] });
  try {
    pilot(false);
    const off = await everything(f, eventId);
    pilot(true);
    return { off, on: await everything(f, eventId) };
  } finally {
    vi.useRealTimers();
  }
}

describe("Pilot A: what a family sees", () => {
  it.each([
    ["en", "Which decimal is bigger?"],
    ["af", "Watter desimale breuk is groter?"],
  ] as const)(
    "a whole story, from practice to knowing it alone (%s)",
    async (language, name) => {
      const f = await family(language);
      const elsewhere = (id: string) => !covered.includes(id);
      // Practice: comparing goes well, the other parts of the topic (rounding, sums) never do.
      const asked = [];
      for (const ago of [19, 18, 17, 16, 15])
        asked.push(...(await round(f, ago, (id) => !elsewhere(id))));
      expect(asked.some(elsewhere)).toBe(true);
      const practised = await progressOf(f);
      expect(practised.map((x) => x.state)).toEqual(["learning"]);

      // Five check-ups: comparing goes wrong, the earlier step is fine.
      const probes = [];
      for (const ago of [13, 12, 11, 10, 9])
        probes.push(...(await sitting(f, "checkup", ago, (c) => c !== SKILL)));
      expect(new Set(probes)).toEqual(new Set([SKILL, "DEC6-TENTHS"]));
      let b = await brainOf(f);
      expect(b.understanding.pattern).toBe("pattern");
      // A gap, and no reason: no question here can show one.
      expect(b.evidence.mixUps).toEqual([]);

      // The page: the topic's own item as it was, and the skill beside it, in the child's language.
      const now = await progressOf(f);
      expect(now).toHaveLength(2);
      expect(now).toContainEqual(practised[0]);
      expect(now).toContainEqual({ id: skillId, topicId, title: name, state: "learning" });
      const html = await renderPage(ProgressPage());
      expect(html).toContain(name);
      expect(html.replace(/<[^>]+>/g, " ")).not.toMatch(/%|weak|struggl|swak|misconception/i);
      // The phone says the same.
      const { token: device } = await createFamilyDevice(db, f.parentId);
      const login = await childLogin(db, device, f.child.id, "1234");
      if (!login.ok) throw new Error("login failed");
      const request = new Request("https://example.test/api/mobile/v1/progress", {
        headers: { authorization: `Bearer ${login.sessionToken}` },
      });
      const phone = (await (await mobileProgress(request)).json()) as {
        subjects: { items: { id: string; state: string }[] }[];
      };
      const pairs = (xs: { id: string; state: string }[]) => xs.map((x) => [x.id, x.state]).sort();
      expect(pairs(phone.subjects.flatMap((s) => s.items))).toEqual(pairs(now));

      // Help is about what was hard in practice AND what the check-ups found.
      expect(await hardOf(f)).toMatchObject({ persistent: true });
      const hard = await hardObjectives(db, f.child, topicId, {
        ...drafts,
        ...FOR_THE_CHILD,
        now: new Date(),
      });
      expect(covered.every((o) => hard.has(o))).toBe(true);
      expect([...hard].some(elsewhere)).toBe(true);

      // A lesson and practice with hints, all right: teaching, so no level rises from it.
      expect(
        await openLesson(db, f.child, skillId, { ...drafts, now: at(8, -5), explanation: 1 }),
      ).toBe(true);
      await sitting(f, "guided", 8, all);
      b = await brainOf(f);
      expect(["not_enough_evidence", "getting_it"]).toContain(b.understanding.level);

      // Then alone and right, on several days.
      for (const ago of [7, 6, 5, 4, 3]) await sitting(f, "independent", ago, all);
      b = await brainOf(f);
      expect(b.understanding.level).toBe("can_do_alone");
      // The other parts are still hard: that is not lost, and the topic is not called known.
      const late = await progressOf(f);
      expect(late.find((x) => x.id === skillId)?.state).toBe("alone");
      expect(late.find((x) => x.id === topicId)?.state).toBe("learning");
      expect(await hardOf(f)).toMatchObject({ persistent: true });
      const eventId = await testOn(f);
      const { topics } = (await readyForTest(db, f.parentId, eventId, drafts)).card!;
      expect(topics.map((t) => t.readiness)).toEqual(["needs_work"]);

      // New wrong answers on another day stand beside what was known: the claim is withdrawn.
      for (const ago of [2, 1]) await sitting(f, "checkup", ago, (c) => c !== SKILL);
      expect((await progressOf(f)).find((x) => x.id === skillId)?.state).not.toBe("alone");
    },
    180_000,
  );

  it("another family's child is refused, and nothing of theirs is read", async () => {
    const owner = await family();
    const nosy = await family();
    for (const ago of [5, 4, 3]) await sitting(owner, "checkup", ago, (c) => c !== SKILL);
    const eventId = await testOn(owner);
    await expect(
      studyPlanForParent(db, nosy.parentId, owner.child.id, drafts),
    ).rejects.toMatchObject({ name: "ChildNotFoundError" });
    await expect(readyForTest(db, nosy.parentId, eventId, drafts)).rejects.toMatchObject({
      name: "ReadyNotFoundError",
    });
    expect((await brainOf(nosy)).activity.questionsAnswered).toBe(0);
    expect(await progressOf(nosy)).toEqual([]);
    expect(await hardOf(nosy)).toBeUndefined();
  });
});

describe("only the child's own new work raises a level", () => {
  it.each([
    ["with a hint", { hintShown: true }],
    ["after an example", { exampleShown: true }],
  ])("right answers %s", async (_, help) => {
    const f = await family();
    await checkupAnswers(db, f.child.id, SKILL, new Date(), { answers: 20, right: 20, days: 5 });
    expect((await brainOf(f)).understanding.level).toBe("can_do_alone");
    await db.attempt.updateMany({ where: { learnerProfileId: f.child.id }, data: help });
    const b = await brainOf(f);
    expect(b.evidence.independent.answers).toBe(0);
    expect(["not_enough_evidence", "getting_it"]).toContain(b.understanding.level);
  });

  it("the same question again and again is one question", async () => {
    const f = await family();
    await checkupAnswers(db, f.child.id, SKILL, new Date(), { answers: 20, right: 20, days: 5 });
    await db.attempt.updateMany({
      where: { learnerProfileId: f.child.id },
      data: { shown: { prompt: "Which is bigger?", correctAnswer: "0,5" } },
    });
    const b = await brainOf(f);
    expect(b.evidence.independent.answers).toBe(1);
    expect(b.understanding.level).toBe("not_enough_evidence");
  });

  it("ordinary practice does not reach the Brain (question 609)", async () => {
    const f = await family();
    await round(f, 3, all);
    await round(f, 1, all);
    expect((await brainOf(f)).activity.questionsAnswered).toBe(0);
  });

  it("a mix-up kept with an answer is never named, only that the same mistake came back", async () => {
    const f = await family();
    const code = "ADDS_TOPS_AND_BOTTOMS";
    await checkupAnswers(db, f.child.id, SKILL, new Date(), {
      answers: 12,
      right: 0,
      days: 4,
      code,
    });
    const b = await brainOf(f);
    expect(b.understanding.pattern).toBe("pattern");
    expect(b.evidence.mixUps.map((m) => m.code)).toEqual(["NOT_NAMED_1"]);
    expect(JSON.stringify(b)).not.toContain(code);
  });

  it("a mistake that came back holds 'on my own' back, though it may not be named", async () => {
    const f = await family();
    const code = "READS_DECIMALS_AS_WHOLE_NUMBERS";
    const mine = { learnerProfileId: f.child.id };
    // Twenty answers over five days; the last one of two days was wrong: one typed, one tapped.
    const skill = await checkupAnswers(db, f.child.id, SKILL, new Date(), {
      answers: 20,
      right: 20,
      days: 5,
    });
    const items = await db.diagnosticItem.findMany({ where: { skillId: skill.id } });
    const rows = await db.attempt.findMany({ where: mine, orderBy: { answeredAt: "asc" } });
    for (const [i, tapped] of [
      [15, false],
      [19, true],
    ] as const) {
      const item = items.find((x) => questionTraits(x.generatorKey).multipleChoice === tapped)!;
      await db.attempt.update({ where: { id: rows[i].id }, data: { diagnosticItemId: item.id } });
    }
    expect((await brainOf(f)).understanding.level).toBe("can_do_alone");
    const wrong = async (misconceptionCode: string | null) => {
      for (const i of [15, 19])
        await db.attempt.update({
          where: { id: rows[i].id },
          data: { isCorrect: false, misconceptionCode },
        });
      return brainOf(f);
    };
    // The same two mistakes with nothing in common are slips: here the code makes the difference.
    expect((await wrong(null)).understanding.level).toBe("can_do_alone");
    const b = await wrong(code);
    expect(b.understanding).toMatchObject({ level: "getting_it", pattern: "pattern" });
    expect((await progressOf(f)).map((x) => x.state)).toEqual(["learning"]);
    // No name leaves, in any part of it, nor after the pages have read the answers again.
    const all = await topicBrain(db, f.child, topicId, drafts);
    const again = asWorded(all!.skills[0], new Map(), { mark: new Set(), mixUp: new Set() });
    for (const text of [JSON.stringify(all), JSON.stringify(again)])
      expect(text).not.toContain(code);
    expect(again.understanding.level).not.toBe("can_do_alone");
    // A correction that takes another answer out reads the rest with the same care.
    const less = asWorded(all!.skills[0], new Map(rows.map((r) => [r.id, "own"] as const)), {
      mark: new Set([rows[0].id]),
      mixUp: new Set(),
    });
    expect(less.understanding.level).toBe("getting_it");
  });
});

describe("which answers count, and how often", () => {
  const hard = { answers: 12, right: 0, days: 4 };

  it("a corrected question, and one nobody can trace, say nothing", async () => {
    for (const [done, data] of [
      // Its answer was wrong in the bank (corrections.ts): the child did answer it. And an answer
      // whose question is gone: nothing tells what was asked.
      [12, { shown: { authoredKey: "LS-G1-T2-04-04-Q3" } }],
      [0, { shown: { prompt: "?" }, diagnosticItemId: null, questionId: null }],
    ] as const) {
      const f = await family();
      await checkupAnswers(db, f.child.id, SKILL, new Date(), hard);
      expect((await brainOf(f)).understanding.pattern).toBe("pattern");
      await db.attempt.updateMany({ where: { learnerProfileId: f.child.id }, data });
      const b = await brainOf(f);
      expect(b.activity.questionsAnswered).toBe(done);
      expect(b.evidence.independent.answers).toBe(0);
      expect(b.understanding).toMatchObject({ level: "not_enough_evidence", pattern: "none" });
      expect((await progressOf(f)).map((x) => x.state)).not.toContain("learning");
      expect(await hardOf(f)).toBeUndefined();
    }
  });

  it("an answer that waits for a parent's mark changes nothing yet", async () => {
    const f = await family();
    await checkupAnswers(db, f.child.id, SKILL, new Date(), { answers: 20, right: 20, days: 5 });
    await round(f, 3, all);
    const before = [await brainOf(f), await progressOf(f), await hardOf(f)];
    const question = await db.question.findFirstOrThrow({
      where: { objectiveId: { in: covered } },
      include: { objective: { include: { topic: true } } },
    });
    const written = await db.practiceTest.create({
      data: {
        learnerProfileId: f.child.id,
        subjectId: question.objective.topic.subjectId,
        minutes: 30,
        plan: {},
        questionCount: 8,
        waitingCount: 8,
        completedAt: at(0),
        answers: {
          create: [0, 1, 2, 3, 4, 5, 6, 7].map((questionIndex) => ({
            questionIndex,
            topicId,
            questionId: question.id,
            shown: { prompt: `Written ${questionIndex}` },
            answerGiven: "",
            isCorrect: false,
            markedBy: "waiting" as const,
          })),
        },
      },
    });
    const now = [await brainOf(f), await progressOf(f), await hardOf(f)];
    const still = (x: unknown) => JSON.stringify(x, (k, v) => (k === "now" ? 0 : (v as unknown)));
    expect(still(now)).toBe(still(before));
    const marks = async () =>
      (await evidenceOf(db, f.child.id)).flatMap((a) => (a.kind === "test" ? [a.correct] : []));
    expect(new Set(await marks())).toEqual(new Set([null]));
    // Once marked they are evidence of their own kind; the wait was what held them back.
    await db.practiceTestAnswer.updateMany({
      where: { practiceTestId: written.id },
      data: { marksAwarded: 0, markedBy: "parent" },
    });
    expect(await marks()).toEqual(Array(8).fill(false));
  });

  it("one answer is counted once, also when it is sent twice or read twice", async () => {
    const f = await family();
    const r = await startCheckup(db, f.child, topicId, {
      ...drafts,
      now: at(1),
      rng: seededRng(1),
    });
    if (!r.ok) throw new Error(r.reason);
    const input = {
      sessionId: r.sessionId,
      index: 0,
      answer: await scriptedDxAnswer(db, r.sessionId, 0, "wrong"),
    };
    const send = () => submitDx(db, f.child.id, input, { ...drafts, now: at(1, 1) });
    expect((await send()).ok).toBe(true);
    expect((await send()).ok).toBe(false);
    const { skills } = (await topicBrain(db, f.child, topicId, drafts))!;
    const asked = await db.attempt.findMany({ where: { learnerProfileId: f.child.id } });
    expect(asked).toHaveLength(1);
    const mine = asked[0].skillId === skillId ? 1 : 0;
    expect(skills[0].activity.questionsAnswered).toBe(mine);
    // In My Progress and in the help offered it is a check-up answer, and never a practice one too.
    const brain = await brainOf(f);
    expect(brain.evidence.independent.answers + brain.evidence.supported.answers).toBe(mine);
    const g = await family();
    await checkupAnswers(db, g.child.id, SKILL, new Date(), hard);
    expect((await brainOf(g)).evidence.independent.answers).toBe(await noStories(g));
    expect((await progressOf(g)).map((x) => x.id)).toEqual([skillId]);
  });

  it("hard first, then good work beside it: both are kept, and only enough of it settles it", async () => {
    const f = await family();
    const add = (ago: number, answers: number, days: number, right: number) =>
      checkupAnswers(db, f.child.id, SKILL, at(ago), { answers, right, days });
    await add(20, 12, 4, 0);
    const first = await brainOf(f);
    expect(first.understanding.pattern).toBe("pattern");
    // One good day: the difficulty stays, and the good answers stand beside it.
    await add(8, 3, 1, 3);
    const beside = await brainOf(f);
    expect(beside.activity.questionsAnswered).toBe(15);
    expect(beside.evidence.independent.answers).toBe(await noStories(f));
    expect(beside.understanding.pattern).toBe("pattern");
    expect((await progressOf(f)).map((x) => x.state)).toEqual(["learning"]);
    // Enough good days since: it is settled by that, with every old answer still there.
    await add(1, 20, 5, 20);
    const later = await brainOf(f);
    expect(later.evidence.independent.answers).toBe(await noStories(f));
    expect(later.understanding.level).toBe("can_do_alone");
    expect((await progressOf(f)).map((x) => x.state)).toEqual(["alone"]);
  });
});

describe("the switch and the areas around it", () => {
  it("a topic that rests stays at rest, with all its history", async () => {
    // Fractions: nothing at all changes with the switch.
    const f = await family();
    const held = await referredJourney(db, f.child.id, new Date());
    await checkupAnswers(db, f.child.id, "FR6-ADDSUB", at(20), { answers: 12, right: 0, days: 4 });
    const { off, on } = await onAndOff(f);
    expect(on).toEqual(off);
    const offers = async (x: Family, topic: string) => {
      const facts = await plannerFacts(db, x.parentId, x.child.id, { ...drafts, ...FOR_THE_CHILD });
      const p = plan(facts, "home");
      const holds = facts.brain.filter((b) => b.advice === "hold" && b.topicId === topic).length;
      const steps = [...(p.primary ? [p.primary] : []), ...p.alternatives];
      return { holds, steps: steps.filter((c) => c.topicId === topic && c.purpose === "teach") };
    };
    expect(await offers(f, held.topicId)).toMatchObject({ holds: 1, steps: [] });

    // Decimals itself: a grown-up was asked to help with this skill, and it was hard before that.
    const g = await family();
    const pack = packFor(SKILL)!;
    await referredJourney(db, g.child.id, new Date(), { skill: SKILL, pack });
    await checkupAnswers(db, g.child.id, SKILL, at(20), { answers: 12, right: 0, days: 4 });
    await round(g, 2, () => false);
    // My Progress keeps saying what is known, and the rest is not lifted by the pilot.
    expect((await progressOf(g)).find((x) => x.id === skillId)?.state).toBe("learning");
    expect((await offers(g, topicId)).holds).toBeGreaterThan(0);
    const rested = (await offers(g, topicId)).steps;
    pilot(false);
    expect(rested).toEqual((await offers(g, topicId)).steps);
  });

  it("one bad round and hard check-ups: the switch only adds the difficulty", async () => {
    const f = await family();
    await round(f, 2, () => false);
    await checkupAnswers(db, f.child.id, SKILL, new Date(), { answers: 12, right: 0, days: 4 });
    pilot(false);
    const before = await hardOf(f);
    expect(before).toMatchObject({ persistent: false });
    pilot(true);
    expect(await hardOf(f)).toMatchObject({ persistent: true });
  });

  it("the child's own next step goes to help with it, before the class topic", async () => {
    const f = await family();
    const { device } = await createFamilyDevice(db, f.parentId);
    const other = await db.topic.findFirstOrThrow({
      where: { code: "G6-T1-01", subject: { code: "MATH" } },
    });
    await setClassTopic(db, f.child.id, other.id, learnerOptions(f.child, true));
    await round(f, 3, () => false);
    await checkupAnswers(db, f.child.id, SKILL, at(1), { answers: 12, right: 0, days: 4 });
    const next = async () =>
      (await homeInvitation(db, device.id, f.child, homeMessagesFor("en"), drafts)).activity
        ?.topicId;
    pilot(false);
    const before = await next();
    pilot(true);
    expect([before === topicId, (await next()) === topicId]).toEqual([false, true]);
  });

  it("never sends the child to a grown-up who is told nothing: where only the pilot calls it lasting", async () => {
    const f = await family();
    const { token, device } = await createFamilyDevice(db, f.parentId);
    const other = await db.topic.findFirstOrThrow({
      where: { code: "G6-T1-01", subject: { code: "MATH" } },
    });
    await setClassTopic(db, f.child.id, other.id, learnerOptions(f.child, true));
    // One hard round, every way of helping used (right only with hints), then bad check-ups.
    await round(f, 6, () => false);
    const { id: hardRound } = await db.practiceSession.findFirstOrThrow({
      where: { learnerProfileId: f.child.id },
    });
    for (const [ago, way] of [
      [5, "lesson"],
      [4, "second_way"],
      [3, "smaller"],
    ] as const) {
      await round(f, ago, all);
      const { id } = await db.practiceSession.findFirstOrThrow({
        where: { learnerProfileId: f.child.id },
        orderBy: { startedAt: "desc" },
      });
      await db.$executeRaw`UPDATE app.practice_sessions
        SET plan = plan || jsonb_build_object('helpWay', ${way}::text) WHERE id = ${id}::uuid`;
      await db.attempt.updateMany({ where: { practiceSessionId: id }, data: { hintShown: true } });
    }
    await checkupAnswers(db, f.child.id, SKILL, at(1), { answers: 12, right: 0, days: 2 });
    const login = await childLogin(db, token, f.child.id, "1234");
    if (!login.ok) throw new Error("login failed");
    const phoneEnd = async () => {
      const r = await mobilePracticeView(
        new Request(`https://example.test/api/mobile/v1/practice/${hardRound}`, {
          headers: { authorization: `Bearer ${login.sessionToken}` },
        }),
        { params: Promise.resolve({ sessionId: hardRound }) } as never,
      );
      expect(r.status).toBe(200);
      return JSON.stringify(((await r.json()) as { end?: unknown }).end);
    };
    const shown = async () => ({
      help: await topicHelp(db, device.id, f.child, topicId, drafts),
      home: (await homeInvitation(db, device.id, f.child, homeMessagesFor("en"), drafts)).board,
      phone: await phoneEnd(),
    });
    pilot(false);
    const off = await shown();
    expect(off.phone).toBeDefined();
    pilot(true);
    expect((await brainOf(f)).understanding.pattern).toBe("pattern");
    const on = await shown();
    expect(on.help).not.toEqual({ way: null });
    expect(on.phone).not.toContain(journeyMessagesFor("en").finishedGrownUp);
    // The ordinary next step: the same as the child gets without the pilot.
    expect(on).toEqual(off);
    // Still a difficulty, and still about what the check-ups found.
    const hard = await hardObjectives(db, f.child, topicId, {
      ...drafts,
      ...FOR_THE_CHILD,
      now: new Date(),
    });
    expect(covered.every((o) => hard.has(o))).toBe(true);
  }, 60_000);

  it("known alone in check-ups and never practised: not strong, not ready, not nearly", async () => {
    const f = await family();
    await checkupAnswers(db, f.child.id, SKILL, new Date(), { answers: 20, right: 20, days: 5 });
    expect((await brainOf(f)).understanding.level).toBe("can_do_alone");
    const eventId = await testOn(f);
    const { off, on } = (await onAndOff(f, eventId)) as Record<
      "on" | "off",
      { plan: unknown; ready: { card: { topics: { readiness: string }[] } } }
    >;
    expect(on.plan).toEqual(off.plan);
    expect(on.ready).toEqual(off.ready);
    expect(on.ready.card.topics[0].readiness).toBe("too_early");
  });

  it("fractions, held and unconnected topics: everything is identical, switch on and off", async () => {
    const histories: [string, string, Parameters<typeof checkupAnswers>[4]][] = [
      [
        "a mix-up that comes back",
        "FR6-ADDSUB",
        { answers: 8, right: 0, days: 3, code: "ADDS_TOPS_AND_BOTTOMS" },
      ],
      ["a gap without one", "FR6-COMPARE", { answers: 12, right: 2, days: 4 }],
      ["known alone", "FR6-EQUIV", { answers: 20, right: 20, days: 5 }],
      ["too little to say", "FR6-EQUIV", { answers: 2, right: 1, days: 1 }],
      ["another check-up topic of the grade", "ADD6-6DIGIT", { answers: 12, right: 0, days: 4 }],
    ];
    for (const [what, code, answers] of histories) {
      const f = await family();
      const skill = await checkupAnswers(db, f.child.id, code, new Date(), answers);
      const { off, on } = await onAndOff(f);
      expect(on, what).toEqual(off);
      pilot(false);
      const shown = await topicBrain(db, f.child, skill.topicId, drafts);
      expect(shown !== null, what).toBe(code.startsWith("FR6"));
    }
    // Nothing done on decimals, work elsewhere: the same.
    const f = await family();
    expect((await onAndOff(f)).on).toEqual((await onAndOff(f)).off);
  });

  it("no other topic of any grade is supported, on or off", async () => {
    const topics = await db.topic.findMany({
      where: { kind: "topic" },
      select: { id: true, code: true, grade: { select: { number: true } } },
    });
    expect(new Set(topics.map((t) => t.grade.number)).size).toBe(7);
    const open = async () => {
      const out: string[] = [];
      for (const t of topics)
        if ((await brainScope(db, t.grade.number, t.id)).state === "supported") out.push(t.code);
      return out.sort();
    };
    expect(await open()).toEqual(["G6-T2-05", "G6-T2-06"]);
    pilot(false);
    expect(await open()).toEqual(["G6-T2-05"]);
  });

  it("the parent's progress page is the same with the pilot on", async () => {
    const f = await family();
    await round(f, 6, all);
    await checkupAnswers(db, f.child.id, SKILL, new Date(), { answers: 12, right: 0, days: 4 });
    const { off, on } = (await onAndOff(f)) as Record<
      "on" | "off",
      { child: unknown; parent: unknown; need: unknown }
    >;
    expect(on.child).not.toEqual(off.child);
    expect(on.parent).toEqual(off.parent);
    expect(on.need).toEqual(off.need);
  });

  it("only draft content: without drafts the Brain has nothing to speak about", async () => {
    const f = await family();
    await checkupAnswers(db, f.child.id, SKILL, new Date(), { answers: 12, right: 0, days: 4 });
    expect(await topicBrain(db, f.child, topicId, { allowDraftContent: false })).toBeNull();
    expect((await childProgress(db, f.child, drafts)).showsDraft).toBe(true);
  });

  it("with today's two kinds of question beside the stories, 'on their own' cannot be reached", async () => {
    // Known, and not solved here (open question 619): the Brain asks for three kinds.
    const f = await family();
    await checkupAnswers(db, f.child.id, SKILL, new Date(), { answers: 40, right: 40, days: 5 });
    expect((await brainOf(f)).understanding.level).toBe("can_do_alone");
    await db.attempt.updateMany({
      where: { learnerProfileId: f.child.id, category: "misconception_check" },
      data: { category: "conceptual" },
    });
    expect((await brainOf(f)).understanding.level).toBe("getting_it");
  });
});
