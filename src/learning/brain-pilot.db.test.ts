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
import { createEvent } from "@/lib/calendar";

import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";
import { mobileProgress } from "@/lib/mobile-progress";
import { studyPlanForParent } from "@/lib/study";
import { checkupAnswers } from "@/learning/engine/__fixtures__/journeys";
import { brainStudyNeed } from "@/practice/brain-states";
import { childProgress } from "@/practice/child-progress";
import { seededRng } from "@/practice/numbers";
import { scriptedAnswer, startPractice, submitAnswer } from "@/practice/session";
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
const brainOf = async (f: Family) => (await topicBrain(db, f.child, topicId, drafts))!.skills[0];
const progressOf = async (f: Family) =>
  (await childProgress(db, f.child, drafts)).subjects.flatMap((s) => s.items);
const hardOf = async (f: Family) =>
  (await helpFacts(db, f.child, { ...drafts, now: new Date() })).difficulties?.find(
    (d) => d.topicId === topicId,
  );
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
    hard: await helpFacts(db, f.child, opts),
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
      for (const ago of [16, 15, 14, 13, 12])
        asked.push(...(await round(f, ago, (id) => !elsewhere(id))));
      expect(asked.some(elsewhere)).toBe(true);
      const practised = await progressOf(f);
      expect(practised.map((x) => x.state)).toEqual(["learning"]);

      // Three check-ups: comparing goes wrong, the earlier step is fine.
      const probes = [];
      for (const ago of [11, 10, 9])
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
      const hard = await hardObjectives(db, f.child, topicId, { ...drafts, now: new Date() });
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

  it("a mix-up kept with an answer is not read: the reason is not known", async () => {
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
    expect(b.evidence.mixUps).toEqual([]);
    expect(JSON.stringify(b)).not.toContain(code);
  });
});

describe("the switch and the areas around it", () => {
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
      { child: unknown; parent: { subjects: unknown } }
    >;
    expect(on.child).not.toEqual(off.child);
    expect(on.parent.subjects).toEqual(off.parent.subjects);
  });

  it("only draft content: without drafts the Brain has nothing to speak about", async () => {
    const f = await family();
    await checkupAnswers(db, f.child.id, SKILL, new Date(), { answers: 12, right: 0, days: 4 });
    expect(await topicBrain(db, f.child, topicId, { allowDraftContent: false })).toBeNull();
    expect((await childProgress(db, f.child, drafts)).showsDraft).toBe(true);
  });
});
