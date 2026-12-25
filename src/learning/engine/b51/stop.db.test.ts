/**
 * A-B51-3 step 8, G7 (AC7; spec 0.9.3 P-d): the child's voluntary stop, in the database, with
 * made-up children only. B51_SLICE1 on unless said:
 *   - no side effects: no completion, no XP, no engine event, no decision;
 *   - the sitting takes nothing more that day and is offered nowhere that day (card, tutor,
 *     start); the next day it is the journey's unfinished sitting again;
 *   - only the child's own sitting: another child, or another family's phone, reads "not found";
 *     with the parent's consent withdrawn the phone cannot stop (or do) anything;
 *   - switch off (a v4.3 journey): no stop, exactly as before.
 * These tests show the rules hold; they say nothing about whether real children learn better.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown }));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});

import { POST as stopRoute } from "@/app/api/mobile/v1/journeys/[sessionId]/stop/route";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { resetConfigForTests } from "@/lib/config";
import { withdrawAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { tutorNextStep } from "@/learning/tutor";
import {
  checkupAnswers,
  makeFamily,
  planItems,
  skillRow,
} from "@/learning/engine/__fixtures__/journeys";
import {
  finishJourneyLesson,
  journeyCards,
  sittingView,
  startSitting,
  startSkillSitting,
  stopJourneySitting,
  submitJourneyAnswer,
} from "../sitting";

const db = testDb();
state.db = db;
const SKILL = "FR6-ADDSUB";
const MIX = "ADDS_TOPS_AND_BOTTOMS";
const DAY = 86_400_000;
const NOW = new Date("2027-06-01T08:00:00Z");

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

/** A child with a journey sitting under way on the skill. */
async function underWay(email: string, nickname: string) {
  const f = await makeFamily(db, email, nickname);
  await checkupAnswers(db, f.childId, SKILL, NOW, { answers: 6, right: 0, days: 3, code: MIX });
  const skill = await skillRow(db, SKILL);
  const s = await startSkillSitting(db, f.learner, skill.id, NOW);
  if (!s.ok) throw new Error("no sitting");
  return { ...f, skill, sessionId: s.sessionId };
}
/** Everything a stop must leave alone. */
async function footprint(childId: string, sessionId: string) {
  const s = await db.practiceSession.findUniqueOrThrow({
    where: { id: sessionId },
    include: { xpEntries: true, attempts: true },
  });
  const j = await db.skillJourney.findFirstOrThrow({ where: { learnerProfileId: childId } });
  return {
    completedAt: s.completedAt,
    xp: s.xpEntries.length,
    attempts: s.attempts.length,
    events: j.events,
    eventCount: j.eventCount,
    phase: j.phase,
    decisions: await db.learningDecision.count({ where: { journeyId: j.id } }),
    allXp: await db.xpLedger.count({ where: { learnerProfileId: childId } }),
  };
}
async function phone(parentId: string, childId: string) {
  const { token: device } = await createFamilyDevice(db, parentId);
  const login = await childLogin(db, device, childId, "1234");
  if (!login.ok) throw new Error("login failed");
  return login.sessionToken;
}
const stopReq = (token: string, sessionId: string) =>
  stopRoute(
    new Request(`https://example.test/api/mobile/v1/journeys/${sessionId}/stop`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: "{}",
    }),
    { params: Promise.resolve({ sessionId }) },
  );

describe("G7: the child's stop has no side effects (AC7)", () => {
  it("nothing is completed, earned, recorded or decided; nothing more that day; resumable the next day", async () => {
    const k = await underWay("stop@example.com", "Ana");
    const journey = await db.skillJourney.findFirstOrThrow({
      where: { learnerProfileId: k.childId },
    });
    expect(journey.rulesVersion).toBe("v4.3-b51");
    const before = await footprint(k.childId, k.sessionId);
    expect((await sittingView(db, k.childId, k.sessionId, NOW))?.canStop).toBe(true);

    const later = new Date(NOW.getTime() + 3_600_000);
    expect(await stopJourneySitting(db, k.childId, k.sessionId, later)).toEqual({ ok: true });
    // Twice is the same as once.
    expect(await stopJourneySitting(db, k.childId, k.sessionId, later)).toEqual({ ok: true });
    expect(await footprint(k.childId, k.sessionId)).toEqual(before);

    // The rest of that day: the screen has nothing to answer; no answer is taken; nothing offers it.
    const v = await sittingView(db, k.childId, k.sessionId, later);
    expect(v).toMatchObject({
      stopped: true,
      current: null,
      lesson: null,
      scene: null,
      help: null,
    });
    expect(v?.canStop).toBeUndefined();
    expect(
      await submitJourneyAnswer(
        db,
        k.learner,
        { sessionId: k.sessionId, index: 0, answer: "1" },
        later,
      ),
    ).toEqual({ ok: false, reason: "not_found" });
    expect(await startSitting(db, k.learner, journey.id, later)).toMatchObject({
      ok: false,
      reason: "wait",
    });
    expect(await startSkillSitting(db, k.learner, k.skill.id, later)).toMatchObject({ ok: false });
    const card = (await journeyCards(db, k.learner, k.skill.topicId, later)).find(
      (c) => c.skillId === k.skill.id,
    );
    expect(card?.state).toBe("wait");
    const step = await tutorNextStep(db, k.learner, { allowDraftContent: true, now: later });
    expect(step.kind === "journey" && step.skillId === k.skill.id, JSON.stringify(step)).toBe(
      false,
    );
    expect(await footprint(k.childId, k.sessionId)).toEqual(before);

    // The next day: the same sitting, carried on (the child's choice), with nothing lost.
    const tomorrow = new Date(NOW.getTime() + DAY);
    expect(await startSitting(db, k.learner, journey.id, tomorrow)).toEqual({
      ok: true,
      sessionId: k.sessionId,
    });
    const v2 = await sittingView(db, k.childId, k.sessionId, tomorrow);
    expect(v2?.stopped).toBeUndefined();
    expect(v2?.canStop).toBe(true);
  });
});

describe("G7: only the child's own sitting (CLAUDE.md scoping)", () => {
  it("another child, of another family, cannot stop it, on the server or the phone", async () => {
    const k = await underWay("own@example.com", "Ben");
    const other = await makeFamily(db, "other@example.com", "Cai");
    const before = await db.practiceSession.findUniqueOrThrow({ where: { id: k.sessionId } });
    expect(await stopJourneySitting(db, other.childId, k.sessionId, NOW)).toEqual({
      ok: false,
      reason: "not_found",
    });
    const r = await stopReq(await phone(other.parentId, other.childId), k.sessionId);
    expect(r.status).toBe(404);
    expect(await db.practiceSession.findUniqueOrThrow({ where: { id: k.sessionId } })).toEqual(
      before,
    );
    // The child's own phone can.
    const own = await stopReq(await phone(k.parentId, k.childId), k.sessionId);
    expect(own.status).toBe(200);
    expect(await own.json()).toEqual({ version: 1, stopped: true });
  });

  it("with the parent's consent withdrawn, the phone can stop nothing", async () => {
    const k = await underWay("withdrawn@example.com", "Dee");
    const token = await phone(k.parentId, k.childId);
    await withdrawAccountConsent(db, k.parentId);
    const before = await db.practiceSession.findUniqueOrThrow({ where: { id: k.sessionId } });
    const r = await stopReq(token, k.sessionId);
    expect(r.status).toBe(401);
    expect(await db.practiceSession.findUniqueOrThrow({ where: { id: k.sessionId } })).toEqual(
      before,
    );
  });
});

describe("G7 with the switch off (control)", () => {
  it("a v4.3 journey's sitting has no stop, exactly as before", async () => {
    set({ TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true" });
    const k = await underWay("off@example.com", "Eli");
    const j = await db.skillJourney.findFirstOrThrow({ where: { learnerProfileId: k.childId } });
    expect(j.rulesVersion).toBe("v4.3");
    const v = await sittingView(db, k.childId, k.sessionId, NOW);
    expect(v && "canStop" in v).toBe(false);
    expect(v && "stopped" in v).toBe(false);
    const before = await db.practiceSession.findUniqueOrThrow({ where: { id: k.sessionId } });
    expect(await stopJourneySitting(db, k.childId, k.sessionId, NOW)).toEqual({
      ok: false,
      reason: "not_available",
    });
    const r = await stopReq(await phone(k.parentId, k.childId), k.sessionId);
    expect(r.status).toBe(404);
    expect(await db.practiceSession.findUniqueOrThrow({ where: { id: k.sessionId } })).toEqual(
      before,
    );
  });
});

describe("G7: the stop never overwrites a plan that changed meanwhile (review F2)", () => {
  /** A database whose first stop write finds the plan changed by `race` (an answer elsewhere). */
  const racing = (race: () => Promise<void>) => {
    let raced = false;
    return new Proxy(db, {
      get(target, prop, receiver) {
        const v = Reflect.get(target, prop, receiver);
        if (prop !== "practiceSession") return v;
        return new Proxy(v as object, {
          get(t, p, r) {
            const f = Reflect.get(t, p, r);
            if (p !== "updateMany") return f;
            return async (args: unknown) => {
              if (!raced) {
                raced = true;
                await race();
              }
              return (f as (a: unknown) => Promise<unknown>).call(t, args);
            };
          },
        });
      },
    }) as typeof db;
  };

  it("the plan changes between the read and the write: re-read, keep the change, then stop", async () => {
    const k = await underWay("race@example.com", "Fay");
    const later = new Date(NOW.getTime() + 3_600_000);
    const changed = async () => {
      const s = await db.practiceSession.findUniqueOrThrow({ where: { id: k.sessionId } });
      const plan = s.plan as Record<string, unknown>;
      await db.practiceSession.update({
        where: { id: k.sessionId },
        data: { plan: { ...plan, shownKeys: ["concurrent-change"] } },
      });
    };
    expect(await stopJourneySitting(racing(changed), k.childId, k.sessionId, later)).toEqual({
      ok: true,
    });
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id: k.sessionId } });
    const plan = s.plan as { shownKeys: string[]; stopped?: boolean; stoppedAt?: string };
    expect(plan.shownKeys).toEqual(["concurrent-change"]);
    expect(plan.stopped).toBe(true);
    expect(plan.stoppedAt).toBe(later.toISOString());
  });

  it("the sitting is finished meanwhile: not stopped, nothing written", async () => {
    const k = await underWay("race-done@example.com", "Gus");
    const done = new Date(NOW.getTime() + 60_000);
    const finished = async () => {
      await db.practiceSession.update({
        where: { id: k.sessionId },
        data: { completedAt: done },
      });
    };
    const before = await db.practiceSession.findUniqueOrThrow({ where: { id: k.sessionId } });
    expect(await stopJourneySitting(racing(finished), k.childId, k.sessionId, NOW)).toEqual({
      ok: false,
      reason: "not_available",
    });
    const after = await db.practiceSession.findUniqueOrThrow({ where: { id: k.sessionId } });
    expect(after.plan).toEqual(before.plan);
    expect(after.completedAt).toEqual(done);
  });
});

describe("G7: an answer racing a stop never wipes the stop (review N-F2b)", () => {
  it("the stop lands after the answer read the sitting, before it is saved: the sitting stays stopped", async () => {
    const k = await underWay("race-answer@example.com", "Hal");
    const at = new Date(NOW.getTime() + 60_000);
    expect(await finishJourneyLesson(db, k.learner, k.sessionId, 1, at)).toBeTruthy();
    const q = (await planItems(db, k.sessionId))[0];
    const stopAt = new Date(NOW.getTime() + 120_000);
    // The answer reads the sitting first (outside its transaction); the stop commits just as
    // the answer's transaction opens, so the answer then saves a plan read before the stop.
    let raced = false;
    const racing = new Proxy(db, {
      get(target, prop, receiver) {
        const v = Reflect.get(target, prop, receiver);
        if (prop !== "$transaction") return v;
        return async (...args: unknown[]) => {
          if (!raced) {
            raced = true;
            expect(await stopJourneySitting(db, k.childId, k.sessionId, stopAt)).toEqual({
              ok: true,
            });
          }
          return (v as (...a: unknown[]) => Promise<unknown>).apply(target, args);
        };
      },
    }) as typeof db;
    const r = await submitJourneyAnswer(
      racing,
      k.learner,
      { sessionId: k.sessionId, index: 0, answer: q.q.answer },
      stopAt,
    );
    expect(raced).toBe(true);
    // The answer is recorded as it was given (evidence unchanged) ...
    expect(r.ok).toBe(true);
    const s = await db.practiceSession.findUniqueOrThrow({
      where: { id: k.sessionId },
      include: { attempts: true },
    });
    expect(s.attempts).toHaveLength(1);
    // ... and the stop is kept: nothing more today.
    const plan = s.plan as { stopped?: boolean; stoppedAt?: string };
    expect(plan.stopped).toBe(true);
    expect(plan.stoppedAt).toBe(stopAt.toISOString());
    expect((await sittingView(db, k.childId, k.sessionId, stopAt))?.stopped).toBe(true);
  });
});
