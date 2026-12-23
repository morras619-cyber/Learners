/**
 * Founder decisions 268-270 (22 December 2026) in the database, with made-up children only:
 *   - a journey records its BASIS: "misconception" (a likely mix-up, as before) or "skill_gap"
 *     (a gap the check-up demonstrated, cause unknown). No mix-up code is ever invented: a
 *     skill-gap journey's mix-up is null, and what was observed is stored apart (`observed`);
 *   - the unique constraints use the derived `focus` key, so one open journey per child, skill
 *     and focus still holds with a null mix-up;
 *   - engine v4.4 is used for new journeys only where draft content is allowed AND
 *     RETEACH_V44 is on; otherwise v4.3, as before;
 *   - another family can never read it; the parent's download includes the new fields.
 * These tests show the rules hold; they say nothing about whether real children learn better.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { ChildNotFoundError, createChild } from "@/lib/learners";
import { deleteChild, exportChildData } from "@/lib/child-data";
import { resetConfigForTests } from "@/lib/config";
import { drive } from "./replay";
import type { EngineEvent, EngineRequest } from "./types";
import {
  EngineOffError,
  NotLikelyError,
  SKILL_GAP,
  appendEvents,
  engineOf,
  journeyStartCheck,
  parentJourneys,
  positionOf,
  startJourney,
  type StoredEvent,
} from "./store";

const db = testDb();
const NOW = new Date("2027-03-01T08:00:00Z");
const DAY = 86_400_000;

async function makeFamily(email: string, nickname: string) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname,
    gradeNumber: 6,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return { parentId: parent.id, childId: child.id };
}

/**
 * Made-up check-up answers on one skill: `right` of `answers`, spread over `days` days (before
 * NOW) and over the skill's kinds of question in turn. Wrong answers show `code` (or no mix-up).
 */
async function checkup(
  learnerId: string,
  skillCode: string,
  o: { answers: number; right: number; days: number; code?: string },
) {
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: skillCode },
    orderBy: { createdAt: "desc" },
  });
  const items = await db.diagnosticItem.findMany({
    where: { skillId: skill.id },
    orderBy: [{ category: "asc" }, { generatorKey: "asc" }],
  });
  const asked = Array.from({ length: o.answers }, (_, k) => items[k % items.length]);
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learnerId,
      topicId: skill.topicId,
      kind: "checkup",
      completedAt: NOW,
      plan: {
        items: asked.map((it) => ({
          generatorKey: it.generatorKey,
          q: { answer: "1", wrong: { "2": o.code ?? "NONE" } },
        })),
      },
    },
  });
  for (const [k, it] of asked.entries()) {
    const correct = k < o.right;
    await db.attempt.create({
      data: {
        practiceSessionId: session.id,
        learnerProfileId: learnerId,
        objectiveId: it.objectiveId,
        questionIndex: k,
        shown: {},
        answerGiven: "1",
        isCorrect: correct,
        diagnosticItemId: it.id,
        skillId: skill.id,
        category: it.category,
        misconceptionCode: correct ? null : (o.code ?? null),
        answeredAt: new Date(NOW.getTime() - ((k % o.days) + 1) * DAY + k * 60_000),
      },
    });
  }
}

/** A gap with no mix-up: 1 of 6 right, over 3 days and several kinds ("needs help"). */
const gap = (learnerId: string, skill = "FR6-COMPARE") =>
  checkup(learnerId, skill, { answers: 6, right: 1, days: 3 });

function withV44(on = true) {
  process.env.TEACHING_ENGINE = "true";
  process.env.ALLOW_DRAFT_CONTENT = "true";
  // v4.3 is the default and v4.4 and v4.5 are off (FD-0069). This file switches v4.4 on for
  // its tests (synthetic testing only), and off for the explicit v4.3 test. v4.5 stays at its
  // default (off).
  process.env.RETEACH_V44 = on ? "true" : "false";
  resetConfigForTests();
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
});
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  withV44();
});
afterEach(() => {
  delete process.env.TEACHING_ENGINE;
  delete process.env.ALLOW_DRAFT_CONTENT;
  delete process.env.RETEACH_V44;
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

describe("skill-gap journeys: teaching without a confirmed mix-up (decision 268)", () => {
  it("starts for a demonstrated gap with no likely mix-up, with no mix-up code invented", async () => {
    const { childId } = await makeFamily("a@example.com", "Ana");
    await gap(childId);
    const j = await startJourney(db, childId, "FR6-COMPARE", null, NOW);
    expect(j.basis).toBe("skill_gap");
    expect(j.mixUp).toBeNull();
    expect(j.focus).toBe(SKILL_GAP);
    expect(j.rulesVersion).toBe("v4.4");
    expect(j.stepBackSkill).toBe("FR5-COMPARE");
    // What was observed, apart from any cause: the skill, its state and counts, the dates.
    expect(j.observed).toMatchObject({
      skill: "FR6-COMPARE",
      state: "needs_help",
      answers: 6,
      right: 1,
      days: 3,
      sightings: null,
    });
    // Starting again returns the same open journey.
    const again = await startJourney(db, childId, "FR6-COMPARE", null, NOW);
    expect(again.id).toBe(j.id);
  });

  it("is offered only when the step-back skill's lesson and questions can be shown (FD-0067 b)", async () => {
    const { childId } = await makeFamily("sb@example.com", "Sibu");
    await gap(childId);
    const back = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: "FR5-COMPARE" },
      orderBy: { createdAt: "desc" },
    });
    const lessons = await db.skillLesson.findMany({ where: { skillId: back.id } });
    const items = await db.diagnosticItem.findMany({ where: { skillId: back.id } });
    const restore = async () => {
      for (const l of lessons)
        await db.skillLesson.update({ where: { id: l.id }, data: { status: l.status } });
      for (const i of items)
        await db.diagnosticItem.update({ where: { id: i.id }, data: { status: i.status } });
    };
    try {
      // Retired content is never shown, even where drafts are allowed.
      await db.skillLesson.updateMany({ where: { skillId: back.id }, data: { status: "retired" } });
      const noLesson = await journeyStartCheck(db, childId, "FR6-COMPARE", null);
      expect(noLesson.error).toBeInstanceOf(EngineOffError);
      expect(noLesson.error?.message).toMatch(/step-back skill FR5-COMPARE has no approved lesson/);
      await restore();
      await db.diagnosticItem.updateMany({
        where: { skillId: back.id },
        data: { status: "retired" },
      });
      const noItems = await journeyStartCheck(db, childId, "FR6-COMPARE", null);
      expect(noItems.error).toBeInstanceOf(EngineOffError);
      expect(noItems.error?.message).toMatch(/step-back skill FR5-COMPARE/);
      expect(await db.skillJourney.count({ where: { learnerProfileId: childId } })).toBe(0);
    } finally {
      await restore();
    }
    expect(await journeyStartCheck(db, childId, "FR6-COMPARE", null)).toMatchObject({ ok: true });
  });

  it("never starts from thin evidence, and never while a mix-up on the skill is likely", async () => {
    const { childId } = await makeFamily("b@example.com", "Ben");
    // Two answers on one day: "not enough evidence", whatever the share right.
    await checkup(childId, "FR6-COMPARE", { answers: 2, right: 0, days: 1 });
    const thin = await journeyStartCheck(db, childId, "FR6-COMPARE", null);
    expect(thin.ok).toBe(false);
    expect(thin.error).toBeInstanceOf(NotLikelyError);
    expect(thin.error?.message).toMatch(/not_enough_evidence/);
    // A strong skill shows no gap either.
    await checkup(childId, "FR6-EQUIV", { answers: 6, right: 6, days: 3 });
    expect((await journeyStartCheck(db, childId, "FR6-EQUIV", null)).ok).toBe(false);

    // A likely mix-up on the skill: its own journey comes first (decision 272).
    const { childId: c2 } = await makeFamily("c@example.com", "Cai");
    await checkup(c2, "FR6-ADDSUB", {
      answers: 6,
      right: 0,
      days: 3,
      code: "ADDS_TOPS_AND_BOTTOMS",
    });
    const both = await journeyStartCheck(db, c2, "FR6-ADDSUB", null);
    expect(both.ok).toBe(false);
    expect(both.error?.message).toMatch(/ADDS_TOPS_AND_BOTTOMS.*its own journey comes first/);
    const m = await startJourney(db, c2, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS", NOW);
    expect(m.basis).toBe("misconception");
    expect(m.focus).toBe("ADDS_TOPS_AND_BOTTOMS");
    expect(m.rulesVersion).toBe("v4.4");
    expect(m.observed).toMatchObject({ skill: "FR6-ADDSUB", state: "needs_help" });
    expect((m.observed as { sightings: { times: number } }).sightings.times).toBe(6);
    // Several journeys at once (decision 272): a skill gap on another skill as well.
    await gap(c2, "FR6-COMPARE");
    const g = await startJourney(db, c2, "FR6-COMPARE", null, NOW);
    expect(await db.skillJourney.count({ where: { learnerProfileId: c2, open: true } })).toBe(2);
    expect(g.basis).toBe("skill_gap");
  });

  it("steps back to the weakest earlier skill that is below the threshold, judged one by one", async () => {
    // FR6-ADDSUB links FR5-ADDSUB (listed first) and FR5-EQUIV. Only FR5-EQUIV is weak.
    const { childId } = await makeFamily("h@example.com", "Hal");
    await checkup(childId, "FR6-ADDSUB", { answers: 6, right: 1, days: 3 });
    await checkup(childId, "FR5-ADDSUB", { answers: 3, right: 3, days: 2 });
    await checkup(childId, "FR5-EQUIV", { answers: 3, right: 0, days: 2 });
    const j = await startJourney(db, childId, "FR6-ADDSUB", null, NOW);
    expect(j.stepBackSkill).toBe("FR5-EQUIV");
    expect(j.observed).toMatchObject({
      state: "needs_help",
      earlier: "starts_earlier",
      earlierSkill: "FR5-EQUIV",
      earlierSkills: expect.arrayContaining([
        expect.objectContaining({ skill: "FR5-ADDSUB", verdict: "earlier_fine", right: 3 }),
        expect.objectContaining({ skill: "FR5-EQUIV", verdict: "starts_earlier", right: 0 }),
      ]),
    });
    // The evidence says the gap starts earlier: the step back comes first.
    expect(engineOf(j).opts).toMatchObject({ stepBack: true, prerequisiteFirst: true });

    // Neither earlier skill weak: no step back first; the first linked one if needed later.
    const { childId: c2 } = await makeFamily("i@example.com", "Ida");
    await checkup(c2, "FR6-ADDSUB", { answers: 6, right: 1, days: 3 });
    await checkup(c2, "FR5-ADDSUB", { answers: 3, right: 3, days: 2 });
    await checkup(c2, "FR5-EQUIV", { answers: 3, right: 3, days: 2 });
    const k = await startJourney(db, c2, "FR6-ADDSUB", null, NOW);
    expect(k.stepBackSkill).toBe("FR5-ADDSUB");
    expect(k.observed).toMatchObject({ earlier: "earlier_fine", earlierSkill: null });
    expect(engineOf(k).opts).toMatchObject({ stepBack: true, prerequisiteFirst: false });
  });

  it("is v4.3 and mix-up only with RETEACH_V44 off; draft content is refused at the start", async () => {
    withV44(false);
    const { childId } = await makeFamily("d@example.com", "Dee");
    await gap(childId);
    const off = await journeyStartCheck(db, childId, "FR6-COMPARE", null);
    expect(off.error).toBeInstanceOf(EngineOffError);
    expect(off.error?.message).toMatch(/skill-gap teaching needs engine v4\.4/);
    await checkup(childId, "FR6-ADDSUB", {
      answers: 6,
      right: 0,
      days: 3,
      code: "ADDS_TOPS_AND_BOTTOMS",
    });
    const m = await startJourney(db, childId, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS", NOW);
    expect(m.rulesVersion).toBe("v4.3");
    expect(m.stepBackSkill).toBeNull();
    // The engine version follows RETEACH_V44 alone (b18e226), but a journey on content that
    // is not approved never starts when drafts are off (FD-0067 correction a).
    process.env.RETEACH_V44 = "true";
    process.env.ALLOW_DRAFT_CONTENT = "false";
    resetConfigForTests();
    const drafts = await journeyStartCheck(db, childId, "FR6-COMPARE", null);
    expect(drafts.error).toBeInstanceOf(EngineOffError);
    expect(drafts.error?.message).toMatch(/not approved/);
  });
});

describe("the database keeps basis, mix-up and focus honest", () => {
  it("one open journey per child, skill and focus; a mix-up and a skill gap may share a skill", async () => {
    const { childId } = await makeFamily("e@example.com", "Eli");
    await gap(childId);
    const j = await startJourney(db, childId, "FR6-COMPARE", null, NOW);
    const same = {
      learnerProfileId: j.learnerProfileId,
      skillId: j.skillId,
      packKey: j.packKey,
      rulesVersion: j.rulesVersion,
      poolVersion: j.poolVersion,
      startedOn: j.startedOn,
    };
    // A second open skill-gap journey on the same skill: refused, although mixUp is null.
    await expect(
      db.skillJourney.create({ data: { ...same, basis: "skill_gap", mixUp: null } }),
    ).rejects.toThrow();
    // A misconception journey on the same skill is a different focus: allowed.
    const m = await db.skillJourney.create({
      data: { ...same, basis: "misconception", mixUp: "WHOLE_NUMBER_THINKING" },
    });
    expect(m.focus).toBe("WHOLE_NUMBER_THINKING");
    // Never a skill-gap journey with a mix-up, nor a misconception journey without one, nor a
    // mix-up code that looks like the skill-gap key; the focus is never written by the app.
    await expect(
      db.skillJourney.create({ data: { ...same, basis: "skill_gap", mixUp: "X_CODE" } }),
    ).rejects.toThrow();
    await expect(
      db.skillJourney.create({ data: { ...same, basis: "misconception", mixUp: null } }),
    ).rejects.toThrow();
    await expect(
      db.skillJourney.create({ data: { ...same, basis: "misconception", mixUp: SKILL_GAP } }),
    ).rejects.toThrow();
    await expect(
      db.skillJourney.update({ where: { id: j.id }, data: { focus: "SOMETHING" } as never }),
    ).rejects.toThrow();
  });
});

/** A made-up child who comes every day and gets everything right. */
function rightEveryTime() {
  let day = -1;
  return (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") {
      day = Math.max(day + 1, req.notBefore ?? 0);
      return { type: "visit", day };
    }
    if (req.type === "session") return { type: "session" };
    if (req.type === "help-again") return { type: "help-again", correct: true };
    return {
      type: "ask",
      answer: {
        correct: true,
        notSure: false,
        misconception: null,
        form: req.purpose === "transfer" ? "order-fractions" : `f${req.day % 3}`,
        category: req.kind === "application" ? "application" : "procedural",
      },
    };
  };
}

describe("a v4.4 skill-gap journey is saved, replayed and shown honestly", () => {
  it("stores the transfer check as its own conclusion and shows the parent no mix-up", async () => {
    const { parentId, childId } = await makeFamily("f@example.com", "Fia");
    await gap(childId);
    const j = await startJourney(db, childId, "FR6-COMPARE", null, NOW);
    const { rules, opts } = engineOf(j);
    const { events, trace } = drive(null, rules, rightEveryTime(), 10_000, opts);
    await appendEvents(db, childId, j.id, 0, events as StoredEvent[], NOW);
    const row = await db.skillJourney.findUniqueOrThrow({ where: { id: j.id } });
    expect(positionOf(row).trace.decisions).toEqual(trace.decisions);
    const kinds = (
      await db.learningDecision.findMany({ where: { journeyId: j.id }, orderBy: { seq: "asc" } })
    ).map((d) => d.kind);
    expect(kinds).toContain("independent_confirmed");
    expect(kinds).toContain("transfer_shown");
    expect(kinds.indexOf("transfer_shown")).toBeGreaterThan(kinds.indexOf("independent_confirmed"));
    expect(kinds).toContain("remembered");

    const view = await parentJourneys(db, parentId, childId);
    expect(view).toHaveLength(1);
    expect(view[0]).toMatchObject({ basis: "skill_gap", mixUp: null });
    expect(view[0].observed?.state).toBe("needs_help");
    expect(view[0].observations).toEqual([]);

    // Another family reads nothing.
    const other = await makeFamily("g@example.com", "Gus");
    await expect(parentJourneys(db, other.parentId, childId)).rejects.toThrow(ChildNotFoundError);

    // The download has the basis, the focus key, what was observed and the step-back skill.
    const data = await exportChildData(db, parentId, childId, NOW);
    expect(data.teachingJourneys[0]).toMatchObject({
      basis: "skill_gap",
      mixUp: null,
      focus: SKILL_GAP,
      stepBackSkill: "FR5-COMPARE",
      observed: expect.objectContaining({ state: "needs_help", answers: 6 }),
    });
    await deleteChild(db, parentId, childId, "Fia");
    expect(await db.skillJourney.count({ where: { id: j.id } })).toBe(0);
  });
});
