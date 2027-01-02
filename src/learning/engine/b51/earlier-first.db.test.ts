/**
 * An earlier gap before a request for a grown-up (b51/earlier-first.ts; FD-0067 3a), in the
 * database, on the real routes: the sittings, the tutor's next step, the plan (web and phone), the
 * start itself and the planned steps. Made-up children only: this shows what the software does,
 * never that children learn.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { lineVersion } from "@/learning/engine/b51/__fixtures__/line";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { completeLesson, submitDx, submitDxHelp } from "@/diagnosis/checkup";
import { RULES } from "@/diagnosis/evidence";
import { startPlannedStep, topicDiagnosis } from "@/diagnosis/report";
import { tutorNextStep } from "@/learning/tutor";
import { resetConfigForTests } from "@/lib/config";
import { childTopicSteps } from "@/lib/mobile-checkups";
import {
  DAY,
  checkupAnswers,
  driveSitting,
  makeFamily,
  planItems,
  skillRow,
} from "../__fixtures__/journeys";
import { ownWork, type SittingPlan } from "../own-work";
import { parentJourneyBoxes } from "../parent-boxes";
import { journeyCards, startExtraPractice, startSkillSitting } from "../sitting";
import { earlierGapOf } from "./earlier-first";
import { b51NotYetWords } from "./parent-update-words";
import { B51_NOT_YET_NOTES } from "./review";

vi.mock("server-only", () => ({}));

const db = testDb();
const SKILL = "FR6-ADDSUB";
const EARLIER = "FR5-EQUIV";
const MIX = "ADDS_TOPS_AND_BOTTOMS";
const NOW = new Date("2027-06-01T08:00:00Z");
const at = (days: number, minutes = 0) => new Date(NOW.getTime() + days * DAY + minutes * 60_000);
const OPTS = { allowDraftContent: true };

function set(on: Record<string, string>) {
  for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "B51_SLICE1"]) delete process.env[k];
  Object.assign(process.env, on);
  resetConfigForTests();
}
const OLD = { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true", RETEACH_V44: "false" };
const ON = { ...OLD, B51_SLICE1: "true" };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  set(ON);
});
afterEach(() => {
  vi.useRealTimers();
  set({});
});
afterAll(() => db.$disconnect());

type Q = { answer: string; wrong: Record<string, unknown> };
const wrong = (q: Q) =>
  Object.keys(q.wrong).find((k) => q.wrong[k] === MIX) ?? Object.keys(q.wrong)[0] ?? "0/1";

/** A child with the mix-up on the skill, and (unless `fine`) wrong on the earlier skill too. */
async function kid(email: string, earlierRight = 0) {
  const f = await makeFamily(db, email, "Ana");
  await checkupAnswers(db, f.childId, SKILL, NOW, { answers: 6, right: 0, days: 3, code: MIX });
  await checkupAnswers(db, f.childId, EARLIER, NOW, { answers: 5, right: earlierRight, days: 3 });
  const skill = await skillRow(db, SKILL);
  const earlier = await skillRow(db, EARLIER);
  return { ...f, skill, earlier };
}
type Kid = Awaited<ReturnType<typeof kid>>;

const journeys = (k: Kid) =>
  db.skillJourney.findMany({
    where: { learnerProfileId: k.childId, skillId: k.skill.id },
    orderBy: { episode: "asc" },
    include: { decisions: { orderBy: { seq: "asc" } } },
  });

/** That day's sitting, if one can start. */
async function sitting(k: Kid, day: number, answer: (q: Q) => string = wrong) {
  const s = await startSkillSitting(db, k.learner, k.skill.id, at(day));
  if (s.ok) expect(await driveSitting(db, k.learner, s.sessionId, at(day), { answer })).toBeNull();
}

/** A sitting on each day it can start, everything wrong, until the journey ends. */
async function untilEnd(k: Kid, from: number, days: number) {
  for (let d = from; d < from + days; d++) {
    const js = await journeys(k);
    if (js.length && js.every((j) => j.finishedAt)) return d;
    await sitting(k, d);
  }
  throw new Error("the journey did not end");
}

/** Takes the planned step the app offers on the earlier skill, every answer right. */
async function step(k: Kid, kind: "lesson" | "guided" | "independent", now: Date, right = true) {
  const r = await startPlannedStep(db, k.learner, k.skill.topicId, k.earlier.id, kind, {
    ...OPTS,
    now,
  });
  if (!r.ok) throw new Error(`${kind} is not offered: ${r.reason}`);
  if (r.kind === "lesson") {
    await completeLesson(db, k.learner, k.earlier.id, {
      ...OPTS,
      now,
      explanation: r.explanation,
    });
    return;
  }
  for (const [index, item] of (await planItems(db, r.sessionId)).entries()) {
    const a = await submitDx(
      db,
      k.childId,
      { sessionId: r.sessionId, index, answer: right ? item.q.answer : wrong(item.q) },
      { ...OPTS, now: new Date(now.getTime() + (index + 1) * 1000) },
    );
    expect(a.ok).toBe(true);
    if (!right)
      await submitDxHelp(
        db,
        k.childId,
        { sessionId: r.sessionId, index, step: "again", gaveUp: true },
        { ...OPTS, now: new Date(now.getTime() + (index + 1) * 1000) },
      );
  }
  const done = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
  expect(done.completedAt, `${kind} was not finished`).not.toBeNull();
}

describe("the earlier idea first (B51_SLICE1)", () => {
  it("open gap, everything wrong: the journey waits, the earlier skill is taught on every route, then the original is checked alone before any request", async () => {
    const k = await kid("a@example.com");
    const card = async (now: Date) =>
      (await journeyCards(db, k.learner, k.skill.topicId, now)).find(
        (c) => c.skillId === k.skill.id,
      )!;
    // Taught until the engine would have asked for a grown-up.
    let d = 0;
    for (; d < 45 && (await card(at(d))).pause !== "earlier-first"; d++) await sitting(k, d);
    expect(d).toBeLessThan(45);
    const [j, ...more] = await journeys(k);
    expect(more).toEqual([]);
    expect(j.rulesVersion).toBe(lineVersion());
    expect(j.finishedAt).toBeNull();
    expect(j.decisions.map((x) => x.kind)).not.toContain("parent_suggested");
    expect(j.decisions.at(-1)!.note).toBe(B51_NOT_YET_NOTES.earlierFirst);

    // Nothing more on this skill meanwhile: no teaching, no practice, however long.
    const now = at(d + 4);
    for (const day of [d, d + 4, d + 60]) {
      expect(await startSkillSitting(db, k.learner, k.skill.id, at(day))).toMatchObject({
        ok: false,
      });
      expect(await startExtraPractice(db, k.learner, k.skill.id, at(day))).toMatchObject({
        ok: false,
      });
    }

    // The parent reads why, in both languages.
    const { boxesOf } = await parentJourneyBoxes(db, k.parentId, k.childId, "Ana", "2027-07-01", {
      teachingEngine: true,
    });
    const box = boxesOf(SKILL, "Add and subtract fractions")[0];
    expect(box.view.parentAsked).toBeNull();
    expect(box.view.status).toBe(
      b51NotYetWords(B51_NOT_YET_NOTES.earlierFirst, "en")!.status("Ana"),
    );
    expect(box.update).toMatchObject({ next: { intended: "earlier-idea" }, request: null });
    expect(b51NotYetWords(B51_NOT_YET_NOTES.earlierFirst, "af")!.status("Ana")).toMatch(/vroeëre/);

    // The plan (the web panel and the start itself), the phone and the tutor.
    const dx = (await topicDiagnosis(db, k.learner, k.skill.topicId, { ...OPTS, now }))!;
    expect(dx.plans[0]).toMatchObject({ code: EARLIER, why: "go_back" });
    expect(dx.plans.filter((p) => p.code === SKILL)).toEqual([]);
    // The phone reads the clock itself.
    vi.useFakeTimers({ toFake: ["Date"], now });
    const learner = await db.learnerProfile.findUniqueOrThrow({ where: { id: k.childId } });
    const phone = await childTopicSteps(db, learner, k.skill.topicId, true);
    vi.useRealTimers();
    expect(phone!.steps[0]).toMatchObject({ skillId: k.earlier.id, why: "go_back" });
    expect(phone!.journeys.find((x) => x.skillId === k.skill.id)).toMatchObject({
      state: "wait",
      stopped: true,
    });
    let t = await tutorNextStep(db, k.learner, { ...OPTS, now });
    // At most the day's check-up comes first; then the earlier lesson.
    if (t.kind === "checkup") {
      await db.practiceSession.create({
        data: {
          learnerProfileId: k.childId,
          topicId: k.skill.topicId,
          kind: "checkup",
          startedAt: now,
          completedAt: now,
          plan: { items: [] },
        },
      });
      t = await tutorNextStep(db, k.learner, { ...OPTS, now });
    }
    expect(t).toMatchObject({ kind: "step", skillId: k.earlier.id, step: "lesson" });

    // Taught (lesson, practice with hints), not yet checked alone: still waiting.
    await step(k, "lesson", now);
    await step(k, "guided", new Date(now.getTime() + 600_000));
    expect((await card(new Date(now.getTime() + 1_200_000))).pause).toBe("earlier-first");

    // Checked alone: this skill goes on, checked alone first; only then may help be asked for.
    await step(k, "independent", new Date(now.getTime() + 1_800_000));
    expect((await card(at(d + 5))).state).toBe("ready");
    const end = await untilEnd(k, d + 5, 45);
    const [done] = await journeys(k);
    expect(done.decisions.at(-1)!.kind).toBe("parent_suggested");
    const after = await db.attempt.findMany({
      where: {
        learnerProfileId: k.childId,
        skillId: k.skill.id,
        practiceSession: { kind: "journey", startedAt: { gt: now, lte: at(end) } },
      },
      include: { practiceSession: { select: { plan: true } } },
    });
    const alone = after.filter((a) => ownWork(a.practiceSession.plan as SittingPlan, a));
    expect(alone.length).toBeGreaterThanOrEqual(RULES.some.answers);
    expect(
      new Set(alone.map((a) => a.answeredAt.toISOString().slice(0, 10))).size,
    ).toBeGreaterThanOrEqual(RULES.some.days);
  }, 600_000);

  it("the original goes well once the earlier idea is done: can do it alone, no request", async () => {
    const k = await kid("g@example.com");
    const paused = async (d: number) =>
      (await journeyCards(db, k.learner, k.skill.topicId, at(d))).some(
        (c) => c.pause === "earlier-first",
      );
    let d = 0;
    for (; d < 45 && !(await paused(d)); d++) await sitting(k, d);
    for (const [i, kind] of (["lesson", "guided", "independent"] as const).entries())
      await step(k, kind, at(d, 10 * i));
    for (let x = d + 1; x < d + 45; x++) await sitting(k, x, (q) => q.answer);
    const [j] = await journeys(k);
    const kinds = j.decisions.map((x) => x.kind);
    expect(kinds).toContain("independent_confirmed");
    expect(kinds).not.toContain("parent_suggested");
  }, 600_000);

  it.each([
    ["the app closed it at a request: the earlier idea still needs teaching", "closed", "open"],
    ["control: the child finished it: taught, then checked", "visit", "reassess"],
  ])("a teaching sitting on the earlier idea, %s (question 351)", async (_name, end, state) => {
    const k = await kid(`${end}-earlier@example.com`);
    const sat = (kind: "journey" | "independent", minutes: number, plan: object) =>
      db.practiceSession.create({
        data: {
          learnerProfileId: k.childId,
          topicId: k.earlier.topicId,
          skillId: k.earlier.id,
          kind,
          startedAt: at(1, minutes),
          completedAt: at(1, minutes + 5),
          plan: plan as never,
        },
      });
    await sat("journey", 0, { items: [], scene: { done: true }, end });
    await sat("independent", 10, { items: [] });
    expect((await earlierGapOf(db, k.childId, k.skill.id, at(2)))?.state).toBe(state);
  });

  it("control: no gap in the earlier skill: the request comes as before", async () => {
    const k = await kid("b@example.com", 5);
    await untilEnd(k, 0, 45);
    const [j] = await journeys(k);
    expect(j.decisions.map((d) => d.kind)).toContain("parent_suggested");
    expect(await earlierGapOf(db, k.childId, k.skill.id, at(45))).toBeNull();
    expect(JSON.stringify(j.events)).not.toContain('"earlier"');
  }, 600_000);

  it("control: v4.3 (switch off): the request comes, and nothing about the gap is stored", async () => {
    set(OLD);
    const k = await kid("c@example.com");
    await untilEnd(k, 0, 45);
    const [j] = await journeys(k);
    expect(j.rulesVersion).toBe("v4.3");
    expect(j.decisions.map((d) => d.kind)).toContain("parent_suggested");
    expect(JSON.stringify(j.events)).not.toContain('"earlier"');
  }, 600_000);

  it("the limit: no lesson for the earlier skill for this child is said, never passed over", async () => {
    const k = await kid("d@example.com");
    await db.skillLesson.updateMany({
      where: { skillId: { in: [k.earlier.id, (await skillRow(db, "FR6-EQUIV")).id] } },
      data: { status: "retired" },
    });
    try {
      expect(await earlierGapOf(db, k.childId, k.skill.id, NOW)).toEqual({
        state: "unavailable",
        teach: [],
      });
    } finally {
      await db.skillLesson.updateMany({
        where: { status: "retired" },
        data: { status: "draft" },
      });
    }
  });

  it("every explanation of the earlier idea already failed for this child: said, never a wait nothing can end", async () => {
    // FR6-ADDSUB, everything wrong, to its request; then FR6-MIXED, which builds on it.
    const k = await kid("h@example.com", 5);
    const end = await untilEnd(k, 0, 45);
    expect((await journeys(k)).at(-1)!.decisions.map((d) => d.kind)).toContain("parent_suggested");
    const next = await skillRow(db, "FR6-MIXED");
    const now = at(end + 1);
    await checkupAnswers(db, k.childId, "FR6-MIXED", now, {
      answers: 6,
      right: 0,
      days: 1,
      code: MIX,
    });
    // Taught and checked alone (always so before a request now): nothing to wait for.
    const gap = () => earlierGapOf(db, k.childId, next.id, now);
    expect((await gap())?.state).toBe("reassess");
    // Not checked alone after the teaching (as if every answer had help): no lesson may be given
    // again, so it is unavailable. Before the correction: "open", a wait nothing could end.
    await db.attempt.updateMany({
      where: { learnerProfileId: k.childId, practiceSession: { kind: "journey" } },
      data: { hintShown: true },
    });
    expect(await gap()).toEqual({ state: "unavailable", teach: [] });
    // The app does not offer that lesson either (the route's own guard).
    expect(
      (
        await startPlannedStep(db, k.learner, k.skill.topicId, k.skill.id, "lesson", {
          ...OPTS,
          now,
        })
      ).ok,
    ).toBe(false);
  }, 600_000);

  it("the switch goes off while a journey waits: the earlier idea is still taught, so it can go on (question 352)", async () => {
    const k = await kid("i@example.com");
    const card = async (now: Date) =>
      (await journeyCards(db, k.learner, k.skill.topicId, now)).find(
        (c) => c.skillId === k.skill.id,
      )!;
    let d = 0;
    for (; d < 45 && (await card(at(d))).pause !== "earlier-first"; d++) await sitting(k, d);
    expect(d).toBeLessThan(45);
    set(OLD);
    const dx = (await topicDiagnosis(db, k.learner, k.skill.topicId, { ...OPTS, now: at(d) }))!;
    expect(dx.plans[0]).toMatchObject({ code: EARLIER, why: "go_back" });
    for (const [i, kind] of (["lesson", "guided", "independent"] as const).entries())
      await step(k, kind, at(d, 10 * i));
    expect((await card(at(d + 1))).state).toBe("ready");
  }, 600_000);

  it("the earlier idea has an old finished card: its go-back step is still offered, on every route (review S2)", async () => {
    // FR6-ADDSUB is taught, then the child is away: that journey ends with nothing checked alone.
    const k = await kid("j@example.com", 5);
    for (let x = 0; x < 10; x++) await sitting(k, x);
    const back = await untilEnd(k, 70, 5);
    expect((await journeys(k))[0].decisions.at(-1)!.kind).toBe("insufficient_recent_evidence");
    // Taught, but never checked alone (as if every answer had help).
    await db.attempt.updateMany({
      where: { learnerProfileId: k.childId, practiceSession: { kind: "journey" } },
      data: { hintShown: true },
    });
    // Then FR6-MIXED, which builds on it, is taught until it waits for FR6-ADDSUB.
    const mixed = { ...k, skill: await skillRow(db, "FR6-MIXED") };
    await checkupAnswers(db, k.childId, "FR6-MIXED", at(back), {
      answers: 6,
      right: 0,
      days: 3,
      code: "MIXED_DROPS_WHOLE",
    });
    const cards = (d: number) => journeyCards(db, k.learner, k.skill.topicId, at(d));
    let d = back;
    const waits = async () =>
      (await cards(d)).find((c) => c.skillId === mixed.skill.id)?.pause === "earlier-first";
    for (; d < back + 60 && !(await waits()); d++) await sitting(mixed, d);
    expect(d).toBeLessThan(back + 60);
    d++;
    const now = at(d);
    expect((await cards(d)).map((c) => c.skillId)).not.toContain(k.skill.id);
    vi.useFakeTimers({ toFake: ["Date"], now });
    const learner = await db.learnerProfile.findUniqueOrThrow({ where: { id: k.childId } });
    const phone = await childTopicSteps(db, learner, k.skill.topicId, true);
    vi.useRealTimers();
    expect(phone!.steps[0]).toMatchObject({ skillId: k.skill.id, why: "go_back" });
    await db.practiceSession.create({
      data: {
        learnerProfileId: k.childId,
        topicId: k.skill.topicId,
        kind: "checkup",
        startedAt: now,
        completedAt: now,
        plan: { items: [] },
      },
    });
    expect(await tutorNextStep(db, k.learner, { ...OPTS, now })).toMatchObject({
      kind: "step",
      skillId: k.skill.id,
      step: "lesson",
    });
  }, 600_000);

  it("being checked is not passing: wrong in the earlier check still counts as checked", async () => {
    const k = await kid("e@example.com");
    const session = (kind: "lesson" | "independent", when: Date) =>
      db.practiceSession.create({
        data: {
          learnerProfileId: k.childId,
          topicId: k.skill.topicId,
          skillId: k.earlier.id,
          kind,
          startedAt: when,
          completedAt: when,
          correctCount: 0,
          plan: {},
        },
      });
    const state = async () => (await earlierGapOf(db, k.childId, k.skill.id, at(9)))?.state;
    // Checked but never taught: open. Taught after the check only: open.
    await session("independent", at(1));
    expect(await state()).toBe("open");
    await session("lesson", at(2));
    expect(await state()).toBe("open");
    await session("independent", at(3));
    expect(await state()).toBe("reassess");
    // Another child's work never counts.
    const other = await kid("f@example.com");
    expect((await earlierGapOf(db, other.childId, k.skill.id, at(9)))?.state).toBe("open");
    // The original alone since, on enough days: reassessed.
    await checkupAnswers(db, k.childId, SKILL, at(9), { answers: 6, right: 0, days: 3, code: MIX });
    expect(await state()).toBe("reassessed");
  });
});
