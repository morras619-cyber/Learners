/**
 * Teaching sittings in the real app (I3), with made-up children only. Whole journeys are driven
 * through the same server functions the child's screens call, day by day, with the server's
 * date. Checked: every answer is saved with its own record and owned by one journey; the check-up,
 * the parent report's evidence and the week-later re-check never see journey answers (I3-2);
 * switched off, unsupported or blocked, the existing practice stays; another family's child can
 * never read or change a sitting; a double tap saves one answer.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { resetConfigForTests } from "@/lib/config";
import { dayToDate } from "@/lib/calendar";
import { GENERATORS, isGeneratorKey, type DxQuestion } from "@/diagnosis/generators";
import { laterRecheckStatus, type Learner } from "@/diagnosis/checkup";
import { checkupMixUps, topicDiagnosis } from "@/diagnosis/report";
import { mixUpBlocked, mixUpKinds } from "@/learning/packs/grade6-fractions";
import diagnostics from "../../../data/diagnostics/grade6_fractions.json";
import checkKinds from "../../../data/engine/grade6-fractions-check-kinds.json";
import { positionOf } from "./store";
import {
  answeredJourney,
  finishJourneyLesson,
  helpedJourney,
  journeyCards,
  sittingView,
  startExtraPractice,
  startSitting,
  startSkillSitting,
  submitJourneyAnswer,
  submitJourneyHelp,
} from "./sitting";

const db = testDb();
const NOW = new Date("2027-03-01T08:00:00Z");
const at = (day: number) => new Date(NOW.getTime() + day * 86_400_000);
const OPEN = Object.keys(checkKinds.mixUps).filter((c) => mixUpBlocked(c) === null);

async function makeChild(email: string, nickname: string): Promise<Learner> {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname,
    gradeNumber: 6,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return db.learnerProfile.findUniqueOrThrow({
    where: { id: child.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
}

/** The skill the pack teaches a mix-up on (its first check kind's skill). */
const skillFor = (code: string) => mixUpKinds(code).kinds[0].skill;

/** Made-up check-up answers that make `code` "likely" on a skill (3 times, 2 days, 3 kinds). */
async function checkup(learnerId: string, skillCode: string, code: string) {
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: skillCode },
    orderBy: { createdAt: "desc" },
  });
  const items = await db.diagnosticItem.findMany({
    where: { skillId: skill.id },
    orderBy: { generatorKey: "asc" },
  });
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learnerId,
      topicId: skill.topicId,
      kind: "checkup",
      completedAt: NOW,
    },
  });
  for (const [k, day] of [-3, -3, -2].entries())
    await db.attempt.create({
      data: {
        practiceSessionId: session.id,
        learnerProfileId: learnerId,
        objectiveId: items[k % items.length].objectiveId,
        questionIndex: k,
        shown: {},
        answerGiven: "1",
        isCorrect: false,
        diagnosticItemId: items[k % items.length].id,
        skillId: skill.id,
        category: items[k % items.length].category,
        misconceptionCode: code,
        answeredAt: at(day),
      },
    });
  return skill;
}

type Item = { q: DxQuestion; purpose: string; generatorKey: string; helpAfterWrong: boolean };
async function itemOf(sessionId: string, index: number): Promise<Item> {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  return (s.plan as unknown as { items: Item[] }).items[index];
}

/** A made-up child's answers: always right, or the mix-up's answer whenever a question shows it. */
type Answerer = (item: Item) => string | null;
const right: Answerer = (i) => i.q.answer;
const mixedUp =
  (code: string): Answerer =>
  (i) =>
    Object.entries(i.q.wrong).find(([, c]) => c === code)?.[0] ?? i.q.answer;

/** A wrong answer the question can mark (another choice, or a different number). */
function wrongOf(q: DxQuestion): string {
  if (q.type === "multiple_choice") return q.choices.find((c) => c.key !== q.answer)!.key;
  if (q.type === "numeric") return String(Number(q.answer) + 1);
  return q.answer === "1/9" ? "1/8" : "1/9";
}

/** Wrong again, with another answer than wrongOf (a choice already tried cannot be tapped). */
function secondWrong(q: DxQuestion): string {
  if (q.type === "multiple_choice")
    return q.choices.filter((c) => c.key !== q.answer)[1]?.key ?? q.answer;
  return q.type === "numeric" ? String(Number(q.answer) + 2) : "1/7";
}

/** How often each kind of result was given back after a lost reply. */
const givenBack: Record<string, number> = {};
/** LE9.26: sent again, an answer gets its first result back; nothing is stored, nobody else sees. */
async function sameAgain<R extends { ok: boolean }>(
  first: R,
  again: () => Promise<R>,
  kind: string,
) {
  const all = async () =>
    JSON.stringify([
      await db.practiceSession.findMany({ orderBy: { id: "asc" } }),
      await db.skillJourney.findMany({ orderBy: { id: "asc" } }),
      await db.helpTry.count(),
      await db.attempt.count(),
    ]);
  const was = await all();
  const { xp: _xp, ...expected } = first as R & { xp?: unknown };
  void _xp;
  expect(await again()).toEqual(expected);
  expect(await all()).toBe(was);
  givenBack[kind] = (givenBack[kind] ?? 0) + 1;
}

/** One sitting through the screens' own server functions. Null when there is none today. */
async function sit(learner: Learner, skillId: string, now: Date, answer: Answerer) {
  const r = await startSkillSitting(db, learner, skillId, now);
  if (!r.ok) return null;
  for (let guard = 0; guard < 300; guard++) {
    const v = (await sittingView(db, learner.id, r.sessionId))!;
    if (v.completed) return v;
    if (v.lesson) {
      expect(await finishJourneyLesson(db, learner, r.sessionId, v.lesson, now)).toBe(true);
      continue;
    }
    if (v.help) {
      const h = await submitJourneyHelp(
        db,
        learner,
        { sessionId: r.sessionId, index: v.index, step: v.help.step, gaveUp: true },
        now,
      );
      expect(h.ok).toBe(true);
      continue;
    }
    const raw = answer(await itemOf(r.sessionId, v.index));
    const res = await submitJourneyAnswer(
      db,
      learner,
      { sessionId: r.sessionId, index: v.index, answer: raw ?? "", notSure: raw === null },
      now,
    );
    expect(res.ok).toBe(true);
  }
  throw new Error("sitting did not end");
}

/** A whole journey, one sitting a day (or none, when the child is asked to wait). */
async function wholeJourney(learner: Learner, skillId: string, answer: Answerer, days = 140) {
  let sittings = 0;
  for (let d = 0; d < days; d++) {
    const v = await sit(learner, skillId, at(d), answer);
    if (v) sittings++;
    if (v?.end?.finished) return { view: v, sittings, day: d };
  }
  throw new Error("journey did not finish");
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
});
beforeEach(async () => {
  process.env.ALLOW_DRAFT_CONTENT = "true";
  // Engine v4.3, the default (FD-0069). v4.4 and v4.5 have their own suites (sitting.v44,
  // journey-basis, same-day), which switch them on.
  resetConfigForTests();
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterEach(() => {
  delete process.env.TEACHING_ENGINE;
  delete process.env.ALLOW_DRAFT_CONTENT;
  delete process.env.RETEACH_V44;
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

describe("a teaching sitting", () => {
  it("offers a journey for a likely mix-up, starts with the lesson, and asks without marking", async () => {
    const kid = await makeChild("a@example.com", "Ana");
    const skill = await checkup(kid.id, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS");
    const cards = await journeyCards(db, kid, skill.topicId, NOW);
    expect(cards).toEqual([
      expect.objectContaining({ skillId: skill.id, skillCode: "FR6-ADDSUB", state: "start" }),
    ]);

    const r = await startSkillSitting(db, kid, skill.id, NOW);
    expect(r.ok).toBe(true);
    const sessionId = (r as { sessionId: string }).sessionId;
    let v = (await sittingView(db, kid.id, sessionId))!;
    // The first thing is explanation A (the app's explanation 1), with the prototype banner.
    expect(v.lesson).toBe(1);
    expect(v.showsDraft).toBe(true);
    expect(v.current).toBeNull();
    // Only the explanation the engine asked for counts.
    expect(await finishJourneyLesson(db, kid, sessionId, 2, NOW)).toBe(false);
    expect(await finishJourneyLesson(db, kid, sessionId, 1, NOW)).toBe(true);
    v = (await sittingView(db, kid.id, sessionId))!;
    expect(v.lesson).toBeNull();
    expect(v.mode).toBe("lesson-check");
    expect(v.feedback).toBe(false);
    expect(v.current?.hint).toBeNull();
    // The screen never gets the answer.
    expect(JSON.stringify(v)).not.toContain('"answer"');

    // A question that finds out says nothing about right or wrong (F3).
    const item = await itemOf(sessionId, 0);
    const res = await submitJourneyAnswer(
      db,
      kid,
      { sessionId, index: 0, answer: item.q.answer },
      NOW,
    );
    expect(res).toMatchObject({ ok: true, finished: false, feedback: null, help: null });

    // The record: the visit days are the server's date, and the answer names its record.
    const j = await db.skillJourney.findFirstOrThrow({ where: { learnerProfileId: kid.id } });
    const events = positionOf(j).events;
    expect(events.slice(0, 3)).toEqual([
      { type: "visit", day: 0 },
      { type: "visit", day: 0 },
      { type: "session" },
    ]);
    const attempt = await db.attempt.findFirstOrThrow({
      where: { practiceSessionId: sessionId },
    });
    expect(events[3]).toMatchObject({ type: "ask", attemptId: attempt.id });
    expect(attempt.skillJourneyId).toBe(j.id);
    expect(attempt.diagnosticItemId).not.toBeNull();
    expect(attempt.isCorrect).toBe(true);
  });

  it("asks the child to come back tomorrow, never an extra sitting the same day (F5)", async () => {
    const kid = await makeChild("b@example.com", "Bo");
    const skill = await checkup(kid.id, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS");
    const v = await sit(kid, skill.id, NOW, right);
    expect(v?.end).toEqual({
      finished: null,
      nextOn: dayToDate("2027-03-02"),
      memoryCheck: false,
      howItWent: null,
    });
    const [card] = await journeyCards(db, kid, skill.topicId, NOW);
    expect(card).toMatchObject({ state: "wait", on: dayToDate("2027-03-02") });
    expect(await startSkillSitting(db, kid, skill.id, NOW)).toMatchObject({
      ok: false,
      reason: "wait",
    });
    expect((await journeyCards(db, kid, skill.topicId, at(1)))[0].state).toBe("ready");
    // The finished sitting earned XP like any other practice session.
    expect(v!.xpEarned).toBeGreaterThan(0);
  });

  it("a double tap saves one answer", async () => {
    const kid = await makeChild("c@example.com", "Cy");
    const skill = await checkup(kid.id, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS");
    const r = (await startSkillSitting(db, kid, skill.id, NOW)) as { sessionId: string };
    await finishJourneyLesson(db, kid, r.sessionId, 1, NOW);
    const item = await itemOf(r.sessionId, 0);
    const input = { sessionId: r.sessionId, index: 0, answer: item.q.answer };
    const both = await Promise.all([
      submitJourneyAnswer(db, kid, input, NOW),
      submitJourneyAnswer(db, kid, input, NOW),
    ]);
    expect(both.filter((x) => x.ok)).toHaveLength(1);
    expect(both.filter((x) => !x.ok)).toEqual([{ ok: false, reason: "already_answered" }]);
    expect(await db.attempt.count({ where: { practiceSessionId: r.sessionId } })).toBe(1);
    const j = await db.skillJourney.findFirstOrThrow({ where: { learnerProfileId: kid.id } });
    expect(positionOf(j).trace.answers).toHaveLength(1);
    // The same answer again later is refused too.
    expect(await submitJourneyAnswer(db, kid, input, NOW)).toEqual({
      ok: false,
      reason: "already_answered",
    });
  });

  it("another family's child can never read, answer or start in a sitting", async () => {
    const kid = await makeChild("d@example.com", "Dee");
    const other = await makeChild("e@example.com", "Eli");
    const skill = await checkup(kid.id, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS");
    const r = (await startSkillSitting(db, kid, skill.id, NOW)) as { sessionId: string };
    const j = await db.skillJourney.findFirstOrThrow({ where: { learnerProfileId: kid.id } });
    expect(await sittingView(db, other.id, r.sessionId)).toBeNull();
    expect(await finishJourneyLesson(db, other, r.sessionId, 1, NOW)).toBe(false);
    expect(
      await submitJourneyAnswer(db, other, { sessionId: r.sessionId, index: 0, answer: "1" }, NOW),
    ).toEqual({ ok: false, reason: "not_found" });
    expect(
      await submitJourneyHelp(
        db,
        other,
        { sessionId: r.sessionId, index: 0, step: "again", gaveUp: true },
        NOW,
      ),
    ).toEqual({ ok: false, reason: "not_found" });
    expect(await startSitting(db, other, j.id, NOW)).toEqual({
      ok: false,
      reason: "not_available",
    });
    // The other child has no check-up evidence, so nothing is offered to them.
    expect(await journeyCards(db, other, skill.topicId, NOW)).toEqual([]);
    // The child's own sitting is untouched.
    expect((await sittingView(db, kid.id, r.sessionId))!.lesson).toBe(1);
  });

  it("switched off, nothing is offered and nothing runs (the existing practice stays)", async () => {
    const kid = await makeChild("f@example.com", "Fi");
    const skill = await checkup(kid.id, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS");
    const r = (await startSkillSitting(db, kid, skill.id, NOW)) as { sessionId: string };
    process.env.TEACHING_ENGINE = "false";
    resetConfigForTests();
    expect(await journeyCards(db, kid, skill.topicId, NOW)).toEqual([]);
    expect(await startSkillSitting(db, kid, skill.id, NOW)).toEqual({
      ok: false,
      reason: "not_available",
    });
    expect(await sittingView(db, kid.id, r.sessionId)).toBeNull();
    expect(await finishJourneyLesson(db, kid, r.sessionId, 1, NOW)).toBe(false);
  });

  it("a blocked mix-up keeps the existing practice: no journey is offered", async () => {
    const kid = await makeChild("g@example.com", "Gus");
    const blocked = "MIXED_CONVERSION";
    expect(mixUpBlocked(blocked)).not.toBeNull();
    const item = diagnostics.items.find(
      (it) =>
        it.skill.startsWith("FR6") &&
        isGeneratorKey(it.generator) &&
        (GENERATORS[it.generator].reveals as readonly string[]).includes(blocked),
    )!;
    const skill = await checkup(kid.id, item.skill, blocked);
    expect((await checkupMixUps(db, kid.id, skill.topicId))[0]).toMatchObject({
      code: blocked,
      status: "likely",
    });
    expect(await journeyCards(db, kid, skill.topicId, NOW)).toEqual([]);
    expect(await startSkillSitting(db, kid, skill.id, NOW)).toEqual({
      ok: false,
      reason: "not_available",
    });
  });
});

describe("journey answers are the journey's only (I3-2)", () => {
  it("never change the check-up's findings, the report's evidence or the week-later re-check", async () => {
    const kid = await makeChild("h@example.com", "Hal");
    const code = "ADDS_TOPS_AND_BOTTOMS";
    const skill = await checkup(kid.id, "FR6-ADDSUB", code);
    const opts = { allowDraftContent: true, now: at(10) };
    const before = {
      mixUps: await checkupMixUps(db, kid.id, skill.topicId),
      report: await topicDiagnosis(db, kid, skill.topicId, opts),
      later: await laterRecheckStatus(db, kid.id, [skill.id], at(10)),
    };
    // Several days of sittings that keep showing the mix-up.
    for (let d = 0; d < 6; d++) await sit(kid, skill.id, at(d), mixedUp(code));
    const owned = await db.attempt.count({
      where: { learnerProfileId: kid.id, skillJourneyId: { not: null } },
    });
    expect(owned).toBeGreaterThan(4);
    expect(
      await db.attempt.count({
        where: { learnerProfileId: kid.id, misconceptionCode: code, skillJourneyId: { not: null } },
      }),
    ).toBeGreaterThan(0);
    const after = {
      mixUps: await checkupMixUps(db, kid.id, skill.topicId),
      report: await topicDiagnosis(db, kid, skill.topicId, opts),
      later: await laterRecheckStatus(db, kid.id, [skill.id], at(10)),
    };
    expect(after.mixUps).toEqual(before.mixUps);
    expect(after.later).toEqual(before.later);
    expect(after.report!.skills.map((s) => [s.id, s.evidence, s.change, s.history])).toEqual(
      before.report!.skills.map((s) => [s.id, s.evidence, s.change, s.history]),
    );
    expect(after.report!.findings).toEqual(before.report!.findings);
    expect(after.report!.answers).toBe(before.report!.answers);
    expect(after.report!.plans).toEqual(before.report!.plans);
    // Every journey answer is owned by exactly the one journey, and every answer has its record.
    const attempts = await db.attempt.findMany({
      where: { learnerProfileId: kid.id, practiceSession: { kind: "journey" } },
    });
    expect(attempts.every((a) => a.skillJourneyId !== null && a.diagnosticItemId !== null)).toBe(
      true,
    );
  });
});

describe("whole journeys through the app's own functions", () => {
  it.each(OPEN)(
    "%s: a child who answers well is taught, checked alone and checked for memory",
    async (code) => {
      const kid = await makeChild(`${code.toLowerCase()}@example.com`, "Kim");
      const skill = await checkup(kid.id, skillFor(code), code);
      const { view, day } = await wholeJourney(kid, skill.id, right);
      expect(view.end!.finished).toBe("alone");
      const j = await db.skillJourney.findFirstOrThrow({ where: { learnerProfileId: kid.id } });
      const pos = positionOf(j);
      expect(pos.outcome!.verifiedDay).not.toBeNull();
      expect(pos.outcome!.laterChecks.every((c) => c.shown)).toBe(true);
      expect(day).toBeGreaterThanOrEqual(21);
      // Every answer in the record names its own answer record, each used once.
      const ids = pos.events.flatMap((e) => (e.type === "ask" ? [e.attemptId] : []));
      expect(ids.every(Boolean)).toBe(true);
      expect(new Set(ids).size).toBe(ids.length);
      // Never the same question twice in the journey.
      const sittings = await db.practiceSession.findMany({
        where: { learnerProfileId: kid.id, kind: "journey" },
      });
      const keys = sittings.flatMap((s) =>
        (s.plan as unknown as { items: { key: string }[] }).items.map((i) => i.key),
      );
      expect(new Set(keys).size).toBe(keys.length);
      // The topic card now shows the honest outcome (F6).
      expect((await journeyCards(db, kid, skill.topicId, at(day + 1)))[0]).toMatchObject({
        state: "finished",
        finished: "alone",
      });
    },
    240_000,
  );

  it("a child whose mix-up keeps showing is not given a claim, and a grown-up is called in", async () => {
    const code = "NO_COMMON_DENOMINATOR";
    const kid = await makeChild("m@example.com", "Mo");
    const skill = await checkup(kid.id, skillFor(code), code);
    const { view } = await wholeJourney(kid, skill.id, mixedUp(code));
    expect(view.end!.finished).toBe("grown-up");
    const j = await db.skillJourney.findFirstOrThrow({ where: { learnerProfileId: kid.id } });
    const out = positionOf(j).outcome!;
    expect(out.verifiedDay).toBeNull();
    expect(out.explanationsTried).toEqual(["A", "B"]);
    // Practice with a worked example on screen happened, and counts as supported.
    const sittings = await db.practiceSession.findMany({
      where: { learnerProfileId: kid.id, kind: "journey" },
    });
    const items = sittings.flatMap(
      (s) => (s.plan as unknown as { items: { exampleShown: boolean }[] }).items,
    );
    expect(items.some((i) => i.exampleShown)).toBe(true);
    const practice = positionOf(j).trace.answers.filter((a) => a.purpose === "practice");
    expect(practice.length).toBeGreaterThan(0);
    expect(practice.every((a) => a.helped)).toBe(true);
  }, 240_000);

  it("a wrong first try at the lightest help opens the help ladder, and the journey carries on", async () => {
    const code = "ADDS_TOPS_AND_BOTTOMS";
    const kid = await makeChild("n@example.com", "Nia");
    const skill = await checkup(kid.id, skillFor(code), code);
    const wrongFirst: Answerer = (i) => (i.helpAfterWrong ? wrongOf(i.q) : i.q.answer);
    const { view } = await wholeJourney(kid, skill.id, wrongFirst);
    expect(view.end!.finished).not.toBeNull();
    const tries = await db.helpTry.findMany({ where: { learnerProfileId: kid.id } });
    expect(tries.length).toBeGreaterThan(0);
    // Each help try belongs to a journey answer that was wrong at first.
    const attempts = await db.attempt.findMany({
      where: { id: { in: tries.map((t) => t.attemptId) } },
    });
    expect(attempts.every((a) => !a.isCorrect && a.skillJourneyId !== null)).toBe(true);
    const j = await db.skillJourney.findFirstOrThrow({ where: { learnerProfileId: kid.id } });
    const helpAgain = positionOf(j).events.filter((e) => e.type === "help-again");
    expect(helpAgain.length).toBe(new Set(tries.map((t) => t.attemptId)).size);
  }, 240_000);
});

describe("extra practice (founder decision after the I3 report)", () => {
  /** One extra sitting through the screens' own server functions; the first answer is wrong. */
  async function extra(learner: Learner, skillId: string, now: Date) {
    const r = await startExtraPractice(db, learner, skillId, now);
    if (!r.ok) return null;
    let first = true;
    for (let guard = 0; guard < 100; guard++) {
      const v = (await sittingView(db, learner.id, r.sessionId))!;
      if (v.completed) return v;
      if (v.help) {
        const h = await submitJourneyHelp(
          db,
          learner,
          { sessionId: r.sessionId, index: v.index, step: v.help.step, gaveUp: true },
          now,
        );
        expect(h.ok).toBe(true);
        continue;
      }
      // Extra practice: right or wrong is shown, and help follows a wrong try.
      expect(v.mode).toBe("extra");
      expect(v.feedback).toBe(true);
      const item = await itemOf(r.sessionId, v.index);
      const res = await submitJourneyAnswer(
        db,
        learner,
        { sessionId: r.sessionId, index: v.index, answer: first ? wrongOf(item.q) : item.q.answer },
        now,
      );
      expect(res.ok).toBe(true);
      if (res.ok && !first && !res.help) expect(res.feedback).toMatchObject({ correct: true });
      if (res.ok && first) expect(res.help).not.toBeNull();
      first = false;
    }
    throw new Error("extra sitting did not end");
  }

  it("comes only after today's sitting, is never evidence and never moves the journey on", async () => {
    const kid = await makeChild("x1@example.com", "Xoli");
    const skill = await checkup(kid.id, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS");
    // Not before today's journey sitting.
    expect(await startExtraPractice(db, kid, skill.id, NOW)).toEqual({
      ok: false,
      reason: "not_available",
    });
    expect(await sit(kid, skill.id, NOW, right)).not.toBeNull();
    expect((await journeyCards(db, kid, skill.topicId, NOW))[0].state).toBe("wait");

    const before = await db.skillJourney.findFirstOrThrow({ where: { learnerProfileId: kid.id } });
    const was = positionOf(before);
    const decisions = await db.learningDecision.count({ where: { journeyId: before.id } });

    const v = (await extra(kid, skill.id, NOW))!;
    expect(v).toMatchObject({ completed: true, extra: true, answered: 3 });
    expect(v.xpEarned).toBeGreaterThanOrEqual(0);
    // Twice in a day is fine: still one practice note for the day.
    expect(await extra(kid, skill.id, NOW)).not.toBeNull();

    const after = await db.skillJourney.findFirstOrThrow({ where: { id: before.id } });
    const now = positionOf(after);
    // The engine heard only "practised on day 0": no answer, no new request, no conclusion.
    expect(after.events).toEqual([...(before.events as object[]), { type: "elsewhere", day: 0 }]);
    expect(now.next).toEqual(was.next);
    expect(now.trace.answers).toEqual(was.trace.answers);
    expect(now.trace.elsewhere).toEqual([0]);
    expect(await db.learningDecision.count({ where: { journeyId: before.id } })).toBe(decisions);
    // Its answers belong to no journey, and the check-up never counts them.
    const extras = await db.attempt.findMany({
      where: { learnerProfileId: kid.id, practiceSession: { kind: "journey" } },
      select: { skillJourneyId: true, shown: true },
    });
    const extraAnswers = extras.filter(
      (a) => (a.shown as { purpose?: string }).purpose === "extra-practice",
    );
    expect(extraAnswers).toHaveLength(6);
    expect(extraAnswers.every((a) => a.skillJourneyId === null)).toBe(true);
    expect((await checkupMixUps(db, kid.id, skill.topicId))[0].status).toBe("likely");

    // Still "come back tomorrow", and tomorrow's journey sitting is not blocked.
    expect((await journeyCards(db, kid, skill.topicId, NOW))[0].state).toBe("wait");
    expect(await sit(kid, skill.id, at(1), right)).not.toBeNull();
  });

  it("gives every result again after a lost reply, stores nothing, and tells nobody else", async () => {
    const kid = await makeChild("x4@example.com", "Lebo");
    const other = await makeChild("x5@example.com", "Musa");
    const skill = await checkup(kid.id, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS");
    // A sitting that finds out (never marked), then extra practice (marked, with help).
    for (const kind of ["journey", "extra"] as const) {
      const r =
        kind === "journey"
          ? await startSkillSitting(db, kid, skill.id, NOW)
          : await startExtraPractice(db, kid, skill.id, NOW);
      if (!r.ok) throw new Error(r.reason);
      const { sessionId } = r;
      for (let n = 0; n < 60; n++) {
        const v = (await sittingView(db, kid.id, sessionId))!;
        if (v.completed) break;
        if (v.lesson) {
          await finishJourneyLesson(db, kid, sessionId, v.lesson, NOW);
          continue;
        }
        const item = await itemOf(sessionId, v.index);
        if (v.help) {
          const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
          const twin = (s.plan as unknown as { pending: { twin?: { q: DxQuestion } } }).pending
            .twin;
          const step = v.help.step;
          // Question 1: wrong again, then the twin. Question 2: "Show me the answer".
          const input = {
            sessionId,
            index: v.index,
            step,
            ...(v.index === 0
              ? { answer: twin ? twin.q.answer : secondWrong(item.q) }
              : { gaveUp: true }),
          };
          const h = await submitJourneyHelp(db, kid, input, NOW);
          if (!h.ok) throw new Error(h.reason);
          await sameAgain(h, () => helpedJourney(db, kid.id, input), `help ${h.outcome}`);
          expect(await helpedJourney(db, other.id, input)).toMatchObject({ ok: false });
          continue;
        }
        const input = {
          sessionId,
          index: v.index,
          answer: v.index < 2 ? wrongOf(item.q) : item.q.answer,
        };
        const a = await submitJourneyAnswer(db, kid, input, NOW);
        if (!a.ok) throw new Error(a.reason);
        if (kind === "journey") expect(a.feedback).toBeNull();
        await sameAgain(
          a,
          () => answeredJourney(db, kid.id, input),
          `${kind} ${a.help ? "help" : a.feedback ? "marked" : "unmarked"}`,
        );
        expect(await answeredJourney(db, other.id, input)).toMatchObject({ ok: false });
        expect(
          await answeredJourney(db, kid.id, { ...input, answer: "?", notSure: true }),
        ).toMatchObject({ ok: false });
      }
    }
    expect(Object.keys(givenBack)).toEqual(
      expect.arrayContaining(["journey unmarked", "extra help", "extra marked", "help shown"]),
    );
  });

  it("is refused for another family's child and when switched off", async () => {
    const kid = await makeChild("x2@example.com", "Yaw");
    const other = await makeChild("x3@example.com", "Zan");
    const skill = await checkup(kid.id, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS");
    await sit(kid, skill.id, NOW, right);
    expect(await startExtraPractice(db, other, skill.id, NOW)).toEqual({
      ok: false,
      reason: "not_available",
    });
    const r = (await startExtraPractice(db, kid, skill.id, NOW)) as { sessionId: string };
    expect(await sittingView(db, other.id, r.sessionId)).toBeNull();
    expect(
      await submitJourneyAnswer(db, other, { sessionId: r.sessionId, index: 0, answer: "1" }, NOW),
    ).toEqual({ ok: false, reason: "not_found" });
    process.env.TEACHING_ENGINE = "false";
    resetConfigForTests();
    expect(await startExtraPractice(db, kid, skill.id, NOW)).toEqual({
      ok: false,
      reason: "not_available",
    });
    expect(await sittingView(db, kid.id, r.sessionId)).toBeNull();
  });
});

describe("two journeys on one skill (memory-check regression, 19 December 2026)", () => {
  /** One sitting of a named journey, through the same server functions as `sit`. */
  async function sitIn(learner: Learner, journeyId: string, now: Date) {
    const r = await startSitting(db, learner, journeyId, now);
    if (!r.ok) return r;
    for (let guard = 0; guard < 300; guard++) {
      const v = (await sittingView(db, learner.id, r.sessionId))!;
      if (v.completed) return r;
      if (v.lesson) {
        await finishJourneyLesson(db, learner, r.sessionId, v.lesson, now);
        continue;
      }
      if (v.help) {
        await submitJourneyHelp(
          db,
          learner,
          { sessionId: r.sessionId, index: v.index, step: v.help.step, gaveUp: true },
          now,
        );
        continue;
      }
      const item = await itemOf(r.sessionId, v.index);
      await submitJourneyAnswer(
        db,
        learner,
        { sessionId: r.sessionId, index: v.index, answer: item.q.answer, notSure: false },
        now,
      );
    }
    throw new Error("sitting did not end");
  }

  it("a memory check due today is chosen before another journey that has waited longer", async () => {
    const kid = await makeChild("two@example.com", "Two");
    const skill = await checkup(kid.id, "FR6-MIXED", "MIXED_DROPS_WHOLE");
    await checkup(kid.id, "FR6-MIXED", "MIXED_SUBTRACTS_BACKWARDS");
    // Day 0: the card starts one journey per mix-up and today's sitting runs in one of them.
    const first = await startSkillSitting(db, kid, skill.id, NOW);
    expect(first.ok).toBe(true);
    const rows = await db.skillJourney.findMany({
      where: { learnerProfileId: kid.id, skillId: skill.id, open: true },
    });
    expect(rows).toHaveLength(2);
    const firstPlan = await db.practiceSession.findUniqueOrThrow({
      where: { id: (first as { sessionId: string }).sessionId },
    });
    const j1 = (firstPlan.plan as { journeyId: string }).journeyId;
    const j2 = rows.find((r) => r.id !== j1)!.id;
    await sitIn(kid, j1, NOW);
    expect((await sitIn(kid, j2, NOW)).ok).toBe(true);

    // Journey 1 alone, answered right every day, until it waits for its memory check.
    let checkDay = -1;
    for (let d = 1; d < 60 && checkDay < 0; d++) {
      const r = await sitIn(kid, j1, at(d));
      if (
        !r.ok &&
        r.reason === "wait" &&
        r.on &&
        r.on.getTime() > dayToDate("2027-03-01").getTime() + (d + 1) * 86_400_000
      )
        checkDay = Math.round((r.on.getTime() - dayToDate("2027-03-01").getTime()) / 86_400_000);
    }
    expect(checkDay).toBeGreaterThan(0);

    // Journey 2 sat once, on day 0, and has waited ever since: without the memory check it is
    // the journey the card would pick (the longest waiting one), and it is ready today.
    const j2Row = await db.skillJourney.findUniqueOrThrow({ where: { id: j2 } });
    const j1Row = await db.skillJourney.findUniqueOrThrow({ where: { id: j1 } });
    expect(j2Row.updatedAt.getTime()).toBeLessThan(j1Row.updatedAt.getTime());
    // Journey 1 carries its memory-check day; journey 2 has no date (ready any day).
    expect(j1Row.nextDueOn).not.toBeNull();
    expect(j2Row.nextDueOn).toBeNull();

    // The check day: the card opens journey 1's memory check, not the older journey 2.
    const r = await startSkillSitting(db, kid, skill.id, at(checkDay));
    expect(r.ok).toBe(true);
    const s = await db.practiceSession.findUniqueOrThrow({
      where: { id: (r as { sessionId: string }).sessionId },
    });
    expect((s.plan as { journeyId: string }).journeyId).toBe(j1);
    await sitIn(kid, j1, at(checkDay));
    const done = await db.practiceSession.findUniqueOrThrow({ where: { id: s.id } });
    expect(
      (done.plan as unknown as { items: Item[] }).items.some((i) => i.purpose === "later-check"),
    ).toBe(true);
  });
});
