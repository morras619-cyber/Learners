/**
 * A-B51-3 step 4 (G6 on the journey route, AC6, concurrency), in the database, with made-up
 * children only. B51_SLICE1 on (the off switch's other side is the existing suites, unchanged):
 *   - A and B both failed for this child and target, and fresh check-up evidence of the same
 *     mix-up: no journey, no card offering one, and no teaching sitting (AC6). With the switch
 *     off, the same history starts a journey as before (the control).
 *   - Only A failed: the new episode is given B and never A, and so is the episode after it
 *     (another new journey id): the failed key is child + skill + focus + strategy.
 *   - The start review is stored once, by the store, as the journey's first event; a device can
 *     never send one.
 *   - Two starts at once on a startable target give one open journey.
 *   - Another child's history never blocks this child, and another family's parent reads none.
 * These tests show the rules hold; they say nothing about whether real children learn better.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { lineVersion } from "@/learning/engine/b51/__fixtures__/line";
import { Prisma } from "@/generated/prisma/client";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { ChildNotFoundError } from "@/lib/learners";
import { resetConfigForTests } from "@/lib/config";
import { startCheckup } from "@/diagnosis/checkup";
import { startPlannedStep, topicDiagnosis } from "@/diagnosis/report";
import { grade6Fractions } from "@/learning/packs/grade6-fractions";
import { checkupAnswers, makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { drive, replay } from "../replay";
import { journeyCards, startSkillSitting, sittingView } from "../sitting";
import {
  AnswerOwnershipError,
  NotAvailableError,
  QUESTIONS_CHANGED,
  appendEvents,
  journeyStartCheck,
  parentJourneys,
  startJourney,
  type StoredEvent,
  type StoreOnlyEvent,
} from "../store";
import type { EngineEvent, EngineRequest } from "../types";
import { failedOnSkill, targetHistory } from "./history";
import { EXPLANATION_A, EXPLANATION_B } from "./strategies";

const db = testDb();
const SKILL = "FR6-ADDSUB";
const MIX = "ADDS_TOPS_AND_BOTTOMS";
const START = new Date("2027-03-01T00:00:00Z");
const DAY = 86_400_000;
/** Fresh evidence and the new start: long after episode 1 ended (past any rest). */
const NOW = new Date(START.getTime() + 90 * DAY + 8 * 3_600_000);
const V43 = grade6Fractions.rules;

/** A made-up child who comes every day and gets everything wrong: v4.3 refers after A and B. */
function wrongChild() {
  let day = -1;
  return (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") return { type: "visit", day: ++day };
    if (req.type === "session") return { type: "session" };
    if (req.type === "help-again") return { type: "help-again", correct: false };
    return {
      type: "ask",
      answer: {
        correct: false,
        notSure: false,
        misconception: MIX,
        form: "f",
        category: "procedural",
      },
    };
  };
}

/** Where the engine first asks for lesson B (a cut there leaves A alone delivered). */
function beforeLessonB(events: EngineEvent[]) {
  for (let k = 0; k < events.length; k++) {
    const next = replay(MIX, V43, events.slice(0, k)).next;
    if (next?.type === "session" && next.kind === "lesson" && next.method === "B") return k;
  }
  throw new Error("lesson B is never asked for");
}

/**
 * An ended episode 1 (v4.3), stored with its sittings and the child's answers linked, as the app
 * stores them. `onlyA`: it ended before lesson B, with a not-improving review in the slice's
 * format (a failure point after A alone); otherwise the whole journey, ending in a request
 * after A and B.
 */
async function storeEpisode1(learnerId: string, onlyA: boolean) {
  const skill = await skillRow(db, SKILL);
  const item = await db.diagnosticItem.findFirstOrThrow({ where: { skillId: skill.id } });
  const all = drive(MIX, V43, wrongChild()).events;
  const events = onlyA ? all.slice(0, beforeLessonB(all)) : all;
  const journey = await db.skillJourney.create({
    data: {
      learnerProfileId: learnerId,
      skillId: skill.id,
      packKey: grade6Fractions.key,
      rulesVersion: V43.version,
      poolVersion: grade6Fractions.poolVersion,
      basis: "misconception",
      mixUp: MIX,
      episode: 1,
      startedOn: START,
      open: null,
      finishedAt: new Date(START.getTime() + 30 * DAY),
      phase: "finished",
    },
  });
  const stored: (StoredEvent | StoreOnlyEvent)[] = [];
  let session: { id: string } | null = null;
  let index = 0;
  for (const ev of events) {
    if (ev.type === "visit") {
      session = await db.practiceSession.create({
        data: {
          learnerProfileId: learnerId,
          topicId: skill.topicId,
          kind: "journey",
          skillId: skill.id,
          startedAt: new Date(START.getTime() + ev.day * DAY + 8 * 3600_000),
          completedAt: new Date(START.getTime() + ev.day * DAY + 9 * 3600_000),
          plan: { journeyId: journey.id, items: [], shownKeys: [] },
        },
      });
      index = 0;
    }
    if (ev.type === "ask" && session) {
      const a = await db.attempt.create({
        data: {
          practiceSessionId: session.id,
          learnerProfileId: learnerId,
          objectiveId: item.objectiveId,
          questionIndex: index++,
          shown: {},
          answerGiven: "1",
          isCorrect: ev.answer.correct,
          diagnosticItemId: item.id,
          skillId: skill.id,
          category: item.category,
          skillJourneyId: journey.id,
        },
      });
      stored.push({ ...ev, attemptId: a.id });
    } else stored.push(ev);
  }
  if (onlyA)
    stored.push({
      type: "review",
      point: "day-12",
      outcome: "c",
      chosen: null,
      excluded: [],
      limitations: [],
      reasons: ["not improving"],
      improving: false,
    });
  await db.skillJourney.update({
    where: { id: journey.id },
    data: { events: stored, eventCount: stored.length },
  });
  return { journey, skill };
}

/** Fresh check-up evidence of the mix-up, just before NOW (after episode 1 ended). */
const freshEvidence = (learnerId: string, now = NOW) =>
  checkupAnswers(db, learnerId, SKILL, now, { answers: 6, right: 0, days: 3, code: MIX });

function set(on: Record<string, string>) {
  for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "B51_SLICE1"]) delete process.env[k];
  Object.assign(process.env, on);
  resetConfigForTests();
}
const B51_ON = { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true", B51_SLICE1: "true" };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  set(B51_ON);
});
afterEach(() => set({}));
afterAll(() => db.$disconnect());

/** The strategies the history reader sees delivered (any level) in one journey. */
async function deliveredIn(learnerId: string, skillId: string, journeyId: string) {
  const h = await targetHistory(db, learnerId, skillId);
  expect(h.notObservable).toEqual([]);
  return h.episodes.find((e) => e.journeyId === journeyId)?.deliveries.map((d) => d.strategy);
}

describe("AC6: A and B both failed, fresh evidence", () => {
  it("no journey, no card offering one, no teaching sitting; the switch off starts one as before", async () => {
    const { childId, learner } = await makeFamily(db, "ac6@example.com", "Ana");
    const { skill } = await storeEpisode1(childId, false);
    await freshEvidence(childId);
    const { failed } = await failedOnSkill(db, childId, skill.id);
    expect(failed.map((f) => f.strategy)).toEqual(
      expect.arrayContaining([EXPLANATION_A, EXPLANATION_B]),
    );

    const c = await journeyStartCheck(db, childId, SKILL, MIX);
    expect(c.ok).toBe(false);
    expect(c.error).toBeInstanceOf(NotAvailableError);
    await expect(startJourney(db, childId, SKILL, MIX, NOW)).rejects.toBeInstanceOf(
      NotAvailableError,
    );
    const cards = await journeyCards(db, learner, skill.topicId, NOW);
    const card = cards.find((x) => x.skillId === skill.id);
    expect(card?.state ?? "none").not.toMatch(/start|ready|resume/);
    const sittingsBefore = await db.practiceSession.count({
      where: { learnerProfileId: childId, kind: "journey" },
    });
    expect(await startSkillSitting(db, learner, skill.id, NOW)).toEqual({
      ok: false,
      reason: "not_available",
    });
    expect(await db.skillJourney.count({ where: { learnerProfileId: childId } })).toBe(1);
    expect(
      await db.practiceSession.count({ where: { learnerProfileId: childId, kind: "journey" } }),
    ).toBe(sittingsBefore);

    // Control: with the switch off, v4.3 starts a new episode on the same history.
    set({ TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true" });
    const off = await journeyStartCheck(db, childId, SKILL, MIX);
    expect(off.ok).toBe(true);
  });
});

describe("four days after the request, A and B both failed (inside the old 14-day rest)", () => {
  /** Episode 1 ended at its request; now is four days later. */
  async function fourDaysAfter(childId: string) {
    const { journey, skill } = await storeEpisode1(childId, false);
    const row = await db.skillJourney.findUniqueOrThrow({ where: { id: journey.id } });
    const last = Math.max(
      ...(row.events as StoredEvent[]).flatMap((e) => (e.type === "visit" ? [e.day] : [])),
    );
    const request = new Date(START.getTime() + last * DAY + 9 * 3_600_000);
    await db.skillJourney.update({ where: { id: journey.id }, data: { finishedAt: request } });
    return { skill, now: new Date(request.getTime() + 4 * DAY) };
  }

  it("with fresh evidence, no journey and no check-up lesson gives the failed teaching again", async () => {
    const { childId, learner } = await makeFamily(db, "rest@example.com", "Eva");
    const { skill, now } = await fourDaysAfter(childId);
    await freshEvidence(childId, now);
    const refused = { ok: false, reason: "not_available" };
    expect(await startSkillSitting(db, learner, skill.id, now)).toEqual(refused);
    const o = { allowDraftContent: true, now };
    const d = await topicDiagnosis(db, learner, skill.topicId, o);
    // The evidence does call for teaching on this skill, so the refusals below mean something.
    expect(d?.plans.some((p) => p.skillId === skill.id)).toBe(true);
    expect(await startPlannedStep(db, learner, skill.topicId, skill.id, "lesson", o)).toEqual(
      refused,
    );
    expect(await db.skillJourney.count({ where: { learnerProfileId: childId } })).toBe(1);
  });

  it("after the request the child may choose a new check on the skill: nothing starts by itself, and it holds no teaching", async () => {
    const { childId, learner } = await makeFamily(db, "choice@example.com", "Finn");
    const { skill, now } = await fourDaysAfter(childId);
    const count = () => db.practiceSession.count({ where: { learnerProfileId: childId } });
    const before = await count();
    // Looking at the topic and the journey cards starts nothing.
    await journeyCards(db, learner, skill.topicId, now);
    await topicDiagnosis(db, learner, skill.topicId, { allowDraftContent: true, now });
    expect(await count()).toBe(before);
    // The child taps the check-up: it opens, asks about this skill, and teaches nothing.
    const s = await startCheckup(db, learner, skill.topicId, {
      allowDraftContent: true,
      now,
      focus: [skill.id],
    });
    if (!s.ok) throw new Error(`the child's own check was refused: ${s.reason}`);
    expect(await count()).toBe(before + 1);
    const row = await db.practiceSession.findUniqueOrThrow({ where: { id: s.sessionId } });
    expect(row.kind).toBe("checkup");
    const plan = row.plan as {
      lesson?: unknown;
      scene?: unknown;
      items: { skillId: string; hintBefore?: boolean; exampleShown?: boolean }[];
    };
    expect(plan.lesson ?? plan.scene).toBeUndefined();
    expect(plan.items.length).toBeGreaterThan(0);
    expect(new Set(plan.items.map((i) => i.skillId))).toEqual(new Set([skill.id]));
    expect(plan.items.some((i) => i.hintBefore || i.exampleShown)).toBe(false);
  });
});

describe("only A failed: B only, across new journey ids", () => {
  it("the new episode gives B, never A; so does the next one; the start review is the store's", async () => {
    const { childId, learner } = await makeFamily(db, "onlya@example.com", "Ben");
    const { journey: ep1, skill } = await storeEpisode1(childId, true);
    const { failed } = await failedOnSkill(db, childId, skill.id);
    expect(failed.map((f) => f.strategy)).toEqual([EXPLANATION_A]);
    await freshEvidence(childId);

    const ep2 = await startJourney(db, childId, SKILL, MIX, NOW);
    expect(ep2.id).not.toBe(ep1.id);
    expect(ep2.rulesVersion).toBe(lineVersion());
    expect(ep2.eventCount).toBe(1);
    const [review] = ep2.events as StoreOnlyEvent[];
    expect(review).toMatchObject({
      type: "review",
      point: "start",
      outcome: "a",
      chosen: EXPLANATION_B,
      excluded: [EXPLANATION_A],
    });
    // The child's sitting: the lesson shown is explanation B (2).
    const s = await startSkillSitting(db, learner, skill.id, NOW);
    expect(s.ok).toBe(true);
    const view = s.ok ? await sittingView(db, childId, s.sessionId) : null;
    expect(view?.lesson).toBe(2);
    const row2 = await db.skillJourney.findUniqueOrThrow({ where: { id: ep2.id } });
    expect(await deliveredIn(childId, skill.id, ep2.id)).toEqual([EXPLANATION_B]);

    // A device can never write a review (or any store-only event).
    await expect(
      appendEvents(db, childId, ep2.id, row2.eventCount, [{ ...review } as unknown as StoredEvent]),
    ).rejects.toBeInstanceOf(AnswerOwnershipError);

    // Episode 2 closes because the questions changed; episode 3, another new journey id: B.
    await db.skillJourney.update({
      where: { id: ep2.id },
      data: {
        open: null,
        finishedAt: NOW,
        phase: "finished",
        closedReason: QUESTIONS_CHANGED,
      },
    });
    await db.practiceSession.updateMany({
      where: { learnerProfileId: childId, completedAt: null },
      data: { completedAt: NOW },
    });
    const later = new Date(NOW.getTime() + DAY);
    const ep3 = await startJourney(db, childId, SKILL, MIX, later);
    expect(ep3.id).not.toBe(ep2.id);
    expect(ep3.episode).toBe(3);
    expect((ep3.events as StoreOnlyEvent[])[0]).toMatchObject({
      excluded: [EXPLANATION_A],
      chosen: EXPLANATION_B,
    });
    const s3 = await startSkillSitting(db, learner, skill.id, later);
    expect(s3.ok && (await sittingView(db, childId, s3.sessionId))?.lesson).toBe(2);
    expect(await deliveredIn(childId, skill.id, ep3.id)).toEqual([EXPLANATION_B]);
  });
});

describe("concurrency", () => {
  it("two starts at once on a startable target give one open journey", async () => {
    const { childId } = await makeFamily(db, "twice@example.com", "Cara");
    await freshEvidence(childId);
    const [a, b] = await Promise.all([
      startJourney(db, childId, SKILL, MIX, NOW),
      startJourney(db, childId, SKILL, MIX, NOW),
    ]);
    expect(a.id).toBe(b.id);
    expect(await db.skillJourney.count({ where: { learnerProfileId: childId, open: true } })).toBe(
      1,
    );
    // Nothing failed: nothing excluded, A leads as in v4.3.
    expect((a.events as StoreOnlyEvent[])[0]).toMatchObject({
      excluded: [],
      chosen: EXPLANATION_A,
    });
  });

  it("two taps at once on a startable target give one sitting and one open journey", async () => {
    const { childId, learner } = await makeFamily(db, "taps@example.com", "Dina");
    await freshEvidence(childId);
    const skill = await skillRow(db, SKILL);
    const taps = await Promise.all([
      startSkillSitting(db, learner, skill.id, NOW),
      startSkillSitting(db, learner, skill.id, NOW),
    ]);
    expect(taps.map((t) => t.ok)).toEqual([true, true]);
    expect(
      await db.practiceSession.count({ where: { learnerProfileId: childId, kind: "journey" } }),
    ).toBe(1);
    expect(await db.skillJourney.count({ where: { learnerProfileId: childId, open: true } })).toBe(
      1,
    );
  });
});

describe("scoping (CLAUDE.md: every learner-data query is scoped)", () => {
  it("another child's failures never block this child; another family's parent reads none", async () => {
    const a = await makeFamily(db, "fam-a@example.com", "Ana");
    const b = await makeFamily(db, "fam-b@example.com", "Ben");
    await storeEpisode1(a.childId, false);
    await freshEvidence(a.childId);
    await freshEvidence(b.childId);
    expect((await journeyStartCheck(db, a.childId, SKILL, MIX)).error).toBeInstanceOf(
      NotAvailableError,
    );
    const jb = await startJourney(db, b.childId, SKILL, MIX, NOW);
    expect((jb.events as StoreOnlyEvent[])[0]).toMatchObject({ excluded: [] });
    await expect(parentJourneys(db, a.parentId, b.childId)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    await expect(parentJourneys(db, b.parentId, a.childId)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    const own = await parentJourneys(db, b.parentId, b.childId);
    expect(own.map((j) => j.id)).toContain(jb.id);
  });
});

// ─── Review items N1, N4, N5 (the P2002 catch), N10 and the device refusal ───

/**
 * The database with one change: before its first journey create, `before` runs (for example a
 * competing start inserting the open journey between the check and the create).
 */
function dbWithCreateHook(before: (args: { data: Record<string, unknown> }) => Promise<void>) {
  let done = false;
  const journeys = new Proxy(db.skillJourney, {
    get(target, key, receiver) {
      if (key !== "create") return Reflect.get(target, key, receiver);
      return async (args: { data: Record<string, unknown> }) => {
        if (!done) {
          done = true;
          await before(args);
        }
        return target.create(args as Parameters<typeof target.create>[0]);
      };
    },
  });
  return new Proxy(db, {
    get: (target, key, receiver) =>
      key === "skillJourney" ? journeys : Reflect.get(target, key, receiver),
  }) as typeof db;
}
/** A competing start: the same journey, created first (as a second request would). */
const competing = async (args: { data: Record<string, unknown> }) => {
  await db.skillJourney.create({
    data: args.data as Parameters<typeof db.skillJourney.create>[0]["data"],
  });
};

describe("the concurrent-start catch, deterministically (review N1, N4, N5)", () => {
  it("N1: an open journey inserted between the check and the create is returned", async () => {
    const { childId } = await makeFamily(db, "p2002@example.com", "Dee");
    await freshEvidence(childId);
    const j = await startJourney(dbWithCreateHook(competing), childId, SKILL, MIX, NOW);
    const open = await db.skillJourney.findMany({
      where: { learnerProfileId: childId, open: true },
    });
    expect(open.map((x) => x.id)).toEqual([j.id]);
  });

  it("N4: a P2002 with no open journey to return is thrown, never hidden", async () => {
    const { childId } = await makeFamily(db, "p2002-none@example.com", "Eli");
    await freshEvidence(childId);
    const err = new Prisma.PrismaClientKnownRequestError("unique", {
      code: "P2002",
      clientVersion: "test",
    });
    const failing = new Proxy(db, {
      get: (target, key, receiver) =>
        key === "skillJourney"
          ? new Proxy(db.skillJourney, {
              get: (t, k, r) => (k === "create" ? () => Promise.reject(err) : Reflect.get(t, k, r)),
            })
          : Reflect.get(target, key, receiver),
    }) as typeof db;
    await expect(startJourney(failing, childId, SKILL, MIX, NOW)).rejects.toBe(err);
  });

  it("N5: under v4.3 (switch off) there is no catch: the competing start's error is thrown", async () => {
    set({ TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true" });
    const { childId } = await makeFamily(db, "p2002-v43@example.com", "Fay");
    await freshEvidence(childId);
    await expect(
      startJourney(dbWithCreateHook(competing), childId, SKILL, MIX, NOW),
    ).rejects.toMatchObject({ code: "P2002" });
  });
});

describe("the start review stores fixed codes only (review N10)", () => {
  it("history that cannot be read is recorded as a fixed code, never its error text", async () => {
    const { childId } = await makeFamily(db, "n10@example.com", "Gus");
    const skill = await skillRow(db, SKILL);
    // An old finished journey on rules this pack no longer knows: NOT OBSERVABLE to the reader.
    await db.skillJourney.create({
      data: {
        learnerProfileId: childId,
        skillId: skill.id,
        packKey: grade6Fractions.key,
        rulesVersion: "v0-unknown",
        poolVersion: grade6Fractions.poolVersion,
        basis: "misconception",
        mixUp: MIX,
        episode: 1,
        startedOn: START,
        open: null,
        finishedAt: new Date(START.getTime() + 30 * DAY),
        phase: "finished",
      },
    });
    expect((await targetHistory(db, childId, skill.id)).notObservable).not.toEqual([]);
    await freshEvidence(childId);
    const j = await startJourney(db, childId, SKILL, MIX, NOW);
    const [review] = j.events as StoreOnlyEvent[];
    expect(review).toMatchObject({ type: "review", limitations: ["history-not-observable"] });
    expect(JSON.stringify(review)).not.toMatch(/NOT OBSERVABLE|v0-unknown/);
  });
});

describe("a device can never write store-only events", () => {
  it('"closing" and "closed" are refused like a review', async () => {
    const { childId } = await makeFamily(db, "dev@example.com", "Hal");
    await freshEvidence(childId);
    const j = await startJourney(db, childId, SKILL, MIX, NOW);
    for (const ev of [
      { type: "closing", reason: "closed_at_request" },
      { type: "closed", reason: "closed_at_request" },
    ])
      await expect(
        appendEvents(db, childId, j.id, j.eventCount, [ev as unknown as StoredEvent]),
      ).rejects.toBeInstanceOf(AnswerOwnershipError);
    const after = await db.skillJourney.findUniqueOrThrow({ where: { id: j.id } });
    expect(after.eventCount).toBe(j.eventCount);
  });
});
