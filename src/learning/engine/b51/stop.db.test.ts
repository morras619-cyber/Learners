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

import { lineVersion } from "@/learning/engine/b51/__fixtures__/line";
import { POST as stopRoute } from "@/app/api/mobile/v1/journeys/[sessionId]/stop/route";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { resetConfigForTests } from "@/lib/config";
import { withdrawAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { POST as lessonDoneRoute } from "@/app/api/mobile/v1/journeys/[sessionId]/lesson-done/route";
import { tutorNextStep } from "@/learning/tutor";
import { anotherSceneFor, startScene } from "@/teaching/scenes";
import { cardForPhone } from "@/lib/mobile-checkups";
import {
  checkupAnswers,
  makeFamily,
  planItems,
  skillRow,
} from "@/learning/engine/__fixtures__/journeys";
import {
  finishJourneyLesson,
  journeyCards,
  startExtraPractice,
  sittingView,
  startSitting,
  startSkillSitting,
  stopJourneySitting,
  submitJourneyAnswer,
  submitJourneyHelp,
  submitSceneAction,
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
    expect(journey.rulesVersion).toBe(lineVersion());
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
    expect(card).toMatchObject({ state: "wait", stopped: true });
    // The phone is told too; a card that was not stopped has no such field.
    expect(cardForPhone(card!, "en")).toMatchObject({ state: "wait", stopped: true });
    expect(cardForPhone({ ...card!, stopped: undefined }, "en")).not.toHaveProperty("stopped");
    // A-B51-4 review: no "practise more" on the skill either: not on the card, not on the server,
    // not from the tutor (below); so there is still only one unfinished sitting.
    expect(await startExtraPractice(db, k.learner, k.skill.id, later)).toEqual({
      ok: false,
      reason: "not_available",
    });
    expect(
      await db.practiceSession.count({
        where: { learnerProfileId: k.childId, kind: "journey", completedAt: null },
      }),
    ).toBe(1);
    const step = await tutorNextStep(db, k.learner, { allowDraftContent: true, now: later });
    const onSkill = "skillId" in step && step.skillId === k.skill.id;
    expect(onSkill, JSON.stringify(step)).toBe(false);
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

describe("G7: a stop holds for the skill and its lesson (second review)", () => {
  it("another journey ready on the same skill is not offered or started that day", async () => {
    // Two likely mix-ups on one skill: the card starts a journey for each (decision C).
    const f = await makeFamily(db, "stop2@example.com", "Bea");
    for (const code of ["MIXED_DROPS_WHOLE", "MIXED_SUBTRACTS_BACKWARDS"])
      await checkupAnswers(db, f.childId, "FR6-MIXED", NOW, {
        answers: 4,
        right: 0,
        days: 3,
        code,
      });
    const skill = await skillRow(db, "FR6-MIXED");
    const start = (now: Date) => startSkillSitting(db, f.learner, skill.id, now);
    const first = await start(NOW);
    if (!first.ok) throw new Error("no sitting");
    expect(
      await db.skillJourney.count({ where: { learnerProfileId: f.childId, open: true } }),
    ).toBe(2);
    expect(await stopJourneySitting(db, f.childId, first.sessionId, NOW)).toEqual({ ok: true });
    const card = (await journeyCards(db, f.learner, skill.topicId, NOW)).find(
      (c) => c.skillId === skill.id,
    );
    expect(card).toMatchObject({ state: "wait", stopped: true });
    expect(await start(NOW)).toMatchObject({ ok: false, reason: "wait" });
    // Tomorrow it is offered again.
    expect((await start(new Date(NOW.getTime() + DAY))).ok).toBe(true);
  });

  it("a hidden lesson is never answered as read from the phone", async () => {
    const k = await underWay("stop3@example.com", "Cas");
    vi.useFakeTimers({ toFake: ["Date"], now: NOW });
    try {
      const token = await phone(k.parentId, k.childId);
      const explanation = (await sittingView(db, k.childId, k.sessionId, NOW))!.lesson;
      expect(explanation).toBeTruthy();
      // A sitting that already had some teaching: the case the route once answered with "done".
      const row = await db.practiceSession.findUniqueOrThrow({ where: { id: k.sessionId } });
      await db.practiceSession.update({
        where: { id: k.sessionId },
        data: { plan: { ...(row.plan as object), taught: true } },
      });
      expect(await stopJourneySitting(db, k.childId, k.sessionId, NOW)).toEqual({ ok: true });
      const before = await footprint(k.childId, k.sessionId);
      const res = await lessonDoneRoute(
        new Request(`https://example.test/api/mobile/v1/journeys/${k.sessionId}/lesson-done`, {
          method: "POST",
          headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
          body: JSON.stringify({ explanation }),
        }),
        { params: Promise.resolve({ sessionId: k.sessionId }) },
      );
      const said = await res.json();
      expect(said).not.toHaveProperty("done");
      expect(JSON.stringify(said)).toContain("not_available");
      expect(await footprint(k.childId, k.sessionId)).toEqual(before);
    } finally {
      vi.useRealTimers();
    }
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

/**
 * Question 342: an answer saves a plan it read before its transaction. A teaching-scene step the
 * child took in between must be kept, so no step is shown twice.
 */
describe("question 342: an answer never undoes a teaching-scene step taken meanwhile", () => {
  it("the scene step lands after the answer read the sitting: both are kept", async () => {
    const k = await underWay("race-scene@example.com", "Ira");
    const at = new Date(NOW.getTime() + 60_000);
    expect(await finishJourneyLesson(db, k.learner, k.sessionId, 1, at)).toBeTruthy();
    // An "another way" scene open in the sitting, at its first frame.
    const lesson = anotherSceneFor(SKILL, MIX, []);
    if (!lesson) throw new Error("no scene in the library");
    const row = await db.practiceSession.findUniqueOrThrow({ where: { id: k.sessionId } });
    await db.practiceSession.update({
      where: { id: k.sessionId },
      data: {
        plan: { ...(row.plan as object), scene: startScene(lesson, "another-way") } as never,
      },
    });
    const first = (await sittingView(db, k.childId, k.sessionId, at))!.scene!;
    const choices = (first.frame.action as { choices?: { id: string }[] }).choices;
    let raced = false;
    const racing = new Proxy(db, {
      get(target, prop, receiver) {
        const v = Reflect.get(target, prop, receiver);
        if (prop !== "$transaction") return v;
        return async (...args: unknown[]) => {
          if (!raced) {
            raced = true;
            const step = { sessionId: k.sessionId, frameId: first.frame.frameId };
            const moved = await submitSceneAction(
              db,
              k.learner,
              { ...step, choiceId: choices?.[0]?.id ?? null },
              at,
            );
            expect(moved).toMatchObject({ ok: true, replayed: false });
          }
          return (v as (...a: unknown[]) => Promise<unknown>).apply(target, args);
        };
      },
    }) as typeof db;
    const q = (await planItems(db, k.sessionId))[0];
    const r = await submitJourneyAnswer(
      racing,
      k.learner,
      { sessionId: k.sessionId, index: 0, answer: q.q.answer },
      at,
    );
    expect(raced).toBe(true);
    expect(r.ok).toBe(true);
    const after = await db.practiceSession.findUniqueOrThrow({
      where: { id: k.sessionId },
      include: { attempts: true },
    });
    expect(after.attempts).toHaveLength(1);
    const scene = (after.plan as { scene: { steps: { frameId: string }[] } }).scene;
    expect(scene.steps.map((x) => x.frameId)).toEqual([first.frame.frameId]);
  });
});

/**
 * Review of 01fc185 (finding 2): the help path takes no lock before writePlan, so a stop can land
 * between writePlan's own read and its write. These drive that window, and the give-up branch.
 */
describe("G7: help racing a stop, inside writePlan's window (review of 01fc185)", () => {
  /**
   * A journey sitting with a help step waiting: wrong answers, sitting by sitting and day by
   * day through the screens' own functions, until a practice question offers help.
   */
  async function helpWaiting(email: string, nickname: string) {
    const k = await underWay(email, nickname);
    let sessionId = k.sessionId;
    for (let day = 0; day < 10; day++) {
      const at = new Date(NOW.getTime() + day * DAY + 60_000);
      if (day > 0) {
        const s = await startSkillSitting(db, k.learner, k.skill.id, at);
        if (!s.ok) continue;
        sessionId = s.sessionId;
      }
      for (let guard = 0; guard < 60; guard++) {
        const v = (await sittingView(db, k.childId, sessionId, at))!;
        if (v.help) return { ...k, sessionId, index: v.index, step: v.help.step, at };
        if (v.completed) break;
        if (v.lesson) {
          expect(await finishJourneyLesson(db, k.learner, sessionId, v.lesson, at)).toBeTruthy();
          continue;
        }
        // Right answers move the journey on; the first try is wrong only where help follows a
        // wrong try, which opens the help step.
        const row = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
        const item = (
          row.plan as unknown as {
            items: { helpAfterWrong: boolean; q: { answer: string; wrong: object } }[];
          }
        ).items[v.index];
        const q = item.q;
        const wrong = Object.keys(q.wrong)[0] ?? (q.answer === "1/9" ? "1/8" : "1/9");
        const r = await submitJourneyAnswer(
          db,
          k.learner,
          { sessionId, index: v.index, answer: item.helpAfterWrong ? wrong : q.answer },
          at,
        );
        expect(r.ok).toBe(true);
      }
    }
    throw new Error("no help step was offered");
  }

  /** `db` whose transactions call `onPlanRead` at each plan-only read of the sitting. */
  function intercepted(onPlanRead: (n: number) => Promise<void>) {
    let reads = 0;
    const wrapTx = (tx: typeof db) =>
      new Proxy(tx, {
        get(t, prop, r) {
          const v = Reflect.get(t, prop, r);
          if (prop !== "practiceSession") return v;
          return new Proxy(v as object, {
            get(ps, name, r2) {
              const f = Reflect.get(ps, name, r2);
              if (name !== "findUnique") return f;
              return async (args: { select?: Record<string, boolean> }) => {
                const sel = args?.select;
                // Read first, then let the other writer in: the window between read and write.
                const got = await (f as (a: unknown) => Promise<unknown>).call(ps, args);
                if (sel && Object.keys(sel).length === 1 && sel.plan) await onPlanRead(++reads);
                return got;
              };
            },
          });
        },
      }) as typeof db;
    const proxied = new Proxy(db, {
      get(target, prop, receiver) {
        const v = Reflect.get(target, prop, receiver);
        if (prop !== "$transaction") return v;
        return (fn: unknown, ...rest: unknown[]) =>
          typeof fn === "function"
            ? (v as (...a: unknown[]) => Promise<unknown>).call(
                target,
                (tx: typeof db) => (fn as (t: typeof db) => Promise<unknown>)(wrapTx(tx)),
                ...rest,
              )
            : (v as (...a: unknown[]) => Promise<unknown>).call(target, fn, ...rest);
      },
    }) as typeof db;
    return { proxied, reads: () => reads };
  }

  it("a stop committed between writePlan's read and its write is kept (the retry runs)", async () => {
    const k = await helpWaiting("race-help@example.com", "Ina");
    const stopAt = new Date(k.at.getTime() + 60_000);
    let stopped = false;
    const { proxied, reads } = intercepted(async (n) => {
      if (n !== 1) return;
      // Inside the help's transaction, after nothing has locked the row: the stop commits on
      // its own connection, so writePlan's first compare finds a newer plan.
      expect(await stopJourneySitting(db, k.childId, k.sessionId, stopAt)).toEqual({ ok: true });
      stopped = true;
    });
    const h = await submitJourneyHelp(
      proxied,
      k.learner,
      { sessionId: k.sessionId, index: k.index, step: k.step, gaveUp: true },
      stopAt,
    );
    expect(stopped).toBe(true);
    // The retry ran: writePlan read the plan a second time.
    expect(reads()).toBeGreaterThanOrEqual(2);
    expect(h.ok).toBe(true);
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id: k.sessionId } });
    const plan = s.plan as { stopped?: boolean; stoppedAt?: string };
    expect(plan.stopped).toBe(true);
    expect(plan.stoppedAt).toBe(stopAt.toISOString());
    expect((await sittingView(db, k.childId, k.sessionId, stopAt))?.stopped).toBe(true);
  });

  it("when the plan keeps changing under it, writePlan gives up: nothing half-written, 'already answered'", async () => {
    const k = await helpWaiting("race-help-2@example.com", "Jo");
    const before = await db.practiceSession.findUniqueOrThrow({ where: { id: k.sessionId } });
    const tries = await db.helpTry.count({ where: { learnerProfileId: k.childId } });
    const { proxied, reads } = intercepted(async (n) => {
      // Every read: someone else changes the plan before writePlan's compare (a harmless key).
      const cur = await db.practiceSession.findUniqueOrThrow({ where: { id: k.sessionId } });
      await db.practiceSession.update({
        where: { id: k.sessionId },
        data: { plan: { ...(cur.plan as object), raceMark: n } },
      });
    });
    const h = await submitJourneyHelp(
      proxied,
      k.learner,
      { sessionId: k.sessionId, index: k.index, step: k.step, gaveUp: true },
      k.at,
    );
    // Two compares per try, and the help retries once: four reads, then it stops.
    expect(reads()).toBe(4);
    expect(h).toEqual({ ok: false, reason: "already_answered" });
    // The transaction rolled back: no help record, the help step still waiting.
    expect(await db.helpTry.count({ where: { learnerProfileId: k.childId } })).toBe(tries);
    const after = await db.practiceSession.findUniqueOrThrow({ where: { id: k.sessionId } });
    const rest = { ...(after.plan as Record<string, unknown>) };
    delete rest.raceMark;
    expect(rest).toEqual(before.plan);
  });
});
