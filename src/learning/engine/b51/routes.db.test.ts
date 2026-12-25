/**
 * A-B51-3 step 5 (G6 on the other routes; D3 no stale resume; OQ323), in the database, with
 * made-up children only. B51_SLICE1 on (with it off, the existing suites run unchanged):
 *   - Lessons outside a journey (the check-up's lesson step, the web lesson page's guard, the
 *     phone's GET lessons/{skillId} and POST lessons/{skillId}/complete) never offer an
 *     explanation that failed for this child: the other one if it has not, else not available.
 *     (Run with the teaching engine off: with it on, a skill with a journey's card sends every
 *     lesson to the journey, "in_journey", so these routes are a second guard.)
 *   - D3's closure is kept in the journey's record ("closed" event): the database allows only
 *     "questions_changed" in closedReason, and the slice changes no schema.
 *   - The tutor never offers teaching that failed (no journey, no lesson step) and does not rest
 *     the whole skill: per strategy instead.
 *   - D3: when a "v4.3-b51" journey records its request for help, another journey open on the
 *     skill closes ("closed_at_request") and never resumes teaching; one waiting for a memory
 *     check keeps that check (OQ323), then closes. The parent's words never say "Stopped
 *     early", "completed" or "mastered".
 *   - Another family's child is never read.
 * These tests show the rules hold; they say nothing about whether real children learn better.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown }));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});

import { GET as lessonRoute } from "@/app/api/mobile/v1/lessons/[skillId]/route";
import { POST as lessonDoneRoute } from "@/app/api/mobile/v1/lessons/[skillId]/complete/route";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { startPlannedStep, topicDiagnosis } from "@/diagnosis/report";
import { resetConfigForTests } from "@/lib/config";
import { todayInSA } from "@/lib/calendar";
import { journeyForParent } from "../parent-words";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { ChildNotFoundError } from "@/lib/learners";
import { grade6Fractions } from "@/learning/packs/grade6-fractions";
import { tutorNextStep } from "@/learning/tutor";
import { checkupAnswers, makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { drive, replay } from "../replay";
import { journeyCards, startSitting } from "../sitting";
import {
  CLOSED_AT_REQUEST,
  appendEvents,
  closedReasonOf,
  parentJourneys,
  positionOf,
  startJourney,
  type StoreOnlyEvent,
  type StoredEvent,
} from "../store";
import type { EngineEvent, EngineRequest } from "../types";
import { allowedExplanations, lessonAllowed, lessonWay } from "./guard";
import { failedOnSkill } from "./history";
import { EXPLANATION_A } from "./strategies";

const db = testDb();
state.db = db;
const SKILL = "FR6-ADDSUB";
const C1 = "ADDS_TOPS_AND_BOTTOMS";
const C2 = "NO_COMMON_DENOMINATOR";
const START = new Date("2027-03-01T00:00:00Z");
const DAY = 86_400_000;
const NOW = new Date(START.getTime() + 90 * DAY + 8 * 3_600_000);
const V43 = grade6Fractions.rules;
const BANNED = /stopped early|completed|mastered/i;

/** A made-up child who comes when asked; `right` decides every answer. */
function madeUpChild(right: (req: Extract<EngineRequest, { type: "ask" }>) => boolean) {
  const c = {
    day: -1,
    respond(req: EngineRequest): EngineEvent {
      if (req.type === "visit") {
        c.day = Math.max(c.day + 1, req.notBefore ?? 0);
        return { type: "visit", day: c.day };
      }
      if (req.type === "session") return { type: "session" };
      if (req.type === "help-again") return { type: "help-again", correct: right(req as never) };
      const ok = right(req);
      return {
        type: "ask",
        answer: {
          correct: ok,
          notSure: false,
          misconception: ok ? null : C1,
          form: `f${req.day % 3}`,
          category: req.kind === "application" ? "application" : "procedural",
        },
      };
    },
  };
  return c;
}

/** Where the engine first asks for lesson B. */
function beforeLessonB(events: EngineEvent[]) {
  for (let k = 0; k < events.length; k++) {
    const next = replay(C1, V43, events.slice(0, k)).next;
    if (next?.type === "session" && next.kind === "lesson" && next.method === "B") return k;
  }
  throw new Error("lesson B is never asked for");
}

/**
 * An ended v4.3 episode 1 on C1, stored with its sittings and linked answers (as the app stores
 * them). `onlyA`: ended before lesson B with a not-improving review (A alone failed);
 * otherwise the whole journey, ending in a request after A and B (both failed).
 */
async function storeEpisode1(learnerId: string, onlyA: boolean) {
  const skill = await skillRow(db, SKILL);
  const item = await db.diagnosticItem.findFirstOrThrow({ where: { skillId: skill.id } });
  const all = drive(C1, V43, madeUpChild(() => false).respond).events;
  const events = onlyA ? all.slice(0, beforeLessonB(all)) : all;
  const journey = await db.skillJourney.create({
    data: {
      learnerProfileId: learnerId,
      skillId: skill.id,
      packKey: grade6Fractions.key,
      rulesVersion: V43.version,
      poolVersion: grade6Fractions.poolVersion,
      basis: "misconception",
      mixUp: C1,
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
  return skill;
}

const SWITCHES = ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "B51_SLICE1"] as const;
function set(on: Partial<Record<(typeof SWITCHES)[number], string>>) {
  for (const k of SWITCHES) delete process.env[k];
  Object.assign(process.env, on);
  resetConfigForTests();
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  set({ TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true", B51_SLICE1: "true" });
});
afterEach(() => set({}));
afterAll(() => db.$disconnect());

async function phone(parentId: string, childId: string) {
  const { token: device } = await createFamilyDevice(db, parentId);
  const login = await childLogin(db, device, childId, "1234");
  if (!login.ok) throw new Error("login failed");
  return login.sessionToken;
}
const get = (token: string, way: 1 | 2) =>
  new Request(`https://example.test/api/mobile/v1/lessons/x?way=${way}`, {
    headers: { authorization: `Bearer ${token}` },
  });
const post = (token: string, body: unknown) =>
  new Request("https://example.test/api/mobile/v1/lessons/x/complete", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
const kp = (skillId: string) => ({ params: Promise.resolve({ skillId }) });

describe("lessons outside a journey (web and phone)", () => {
  it("A failed: explanation 2 instead; both failed: not available; switch off: as before", async () => {
    const fa = await makeFamily(db, "lesson-a@example.com", "Ana");
    const fb = await makeFamily(db, "lesson-ab@example.com", "Ben");
    const skill = await storeEpisode1(fa.childId, true);
    await storeEpisode1(fb.childId, false);
    expect((await failedOnSkill(db, fa.childId, skill.id)).failed.map((f) => f.strategy)).toEqual([
      EXPLANATION_A,
    ]);
    // The teaching engine off: no journey card sends the lesson to a journey.
    set({ TEACHING_ENGINE: "false", ALLOW_DRAFT_CONTENT: "true", B51_SLICE1: "true" });

    // The guard the web lesson page and the check-up lesson step use.
    expect(await allowedExplanations(db, fa.childId, skill.id)).toEqual(new Set([2]));
    expect(await lessonWay(db, fa.childId, skill.id, 1)).toBe(2);
    expect(await lessonWay(db, fa.childId, skill.id, 2)).toBe(2);
    expect(await lessonAllowed(db, fa.childId, skill.id, 1)).toBe(false);
    expect(await lessonWay(db, fb.childId, skill.id, 1)).toBeNull();
    expect(await lessonWay(db, fb.childId, skill.id, 2)).toBeNull();

    // The phone.
    const ta = await phone(fa.parentId, fa.childId);
    const tb = await phone(fb.parentId, fb.childId);
    const r1 = await lessonRoute(get(ta, 1), kp(skill.id));
    expect(r1.status).toBe(200);
    expect(await r1.json()).toMatchObject({ skillId: skill.id, explanation: 2 });
    const done1 = await lessonDoneRoute(post(ta, { explanation: 1 }), kp(skill.id));
    expect(done1.status).toBe(404);
    expect(await done1.json()).toEqual({ error: "not_available" });
    for (const way of [1, 2] as const) {
      const r = await lessonRoute(get(tb, way), kp(skill.id));
      expect(r.status).toBe(404);
      expect(await r.json()).toEqual({ error: "not_available" });
    }
    const doneB = await lessonDoneRoute(post(tb, { explanation: 2 }), kp(skill.id));
    expect(await doneB.json()).toEqual({ error: "not_available" });

    // The check-up's lesson step: a planned lesson opens only an explanation that has not failed.
    await checkupAnswers(db, fb.childId, SKILL, NOW, { answers: 6, right: 0, days: 3, code: C1 });
    const d = await topicDiagnosis(db, fb.learner, skill.topicId, {
      allowDraftContent: true,
      now: NOW,
    });
    const plan = d?.plans.find((p) => p.skillId === skill.id);
    expect(plan?.steps.find((s) => s.kind === "lesson")?.status).toBe("next");
    expect(
      await startPlannedStep(db, fb.learner, skill.topicId, skill.id, "lesson", {
        allowDraftContent: true,
        now: NOW,
      }),
    ).toEqual({ ok: false, reason: "not_available" });
    // Only A failed: the planned first explanation becomes the second.
    await checkupAnswers(db, fa.childId, SKILL, NOW, { answers: 6, right: 0, days: 3, code: C1 });
    expect(
      await startPlannedStep(db, fa.learner, skill.topicId, skill.id, "lesson", {
        allowDraftContent: true,
        now: NOW,
      }),
    ).toEqual({ ok: true, kind: "lesson", skillId: skill.id, explanation: 2 });

    // The switch off: every explanation, exactly as before.
    set({ TEACHING_ENGINE: "false", ALLOW_DRAFT_CONTENT: "true" });
    expect(await lessonWay(db, fb.childId, skill.id, 1)).toBe(1);
    const off = await lessonRoute(get(tb, 1), kp(skill.id));
    expect(off.status).toBe(200);
    expect(await off.json()).toMatchObject({ explanation: 1 });
  });

  it("another family's history never changes what this child is offered", async () => {
    const a = await makeFamily(db, "lesson-fa@example.com", "Ana");
    const b = await makeFamily(db, "lesson-fb@example.com", "Ben");
    const skill = await storeEpisode1(a.childId, false);
    set({ TEACHING_ENGINE: "false", ALLOW_DRAFT_CONTENT: "true", B51_SLICE1: "true" });
    expect(await lessonWay(db, b.childId, skill.id, 1)).toBe(1);
    const r = await lessonRoute(get(await phone(b.parentId, b.childId), 1), kp(skill.id));
    expect(await r.json()).toMatchObject({ explanation: 1 });
    await expect(parentJourneys(db, b.parentId, a.childId)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
  });
});

describe("the tutor under v4.3-b51", () => {
  it("offers no failed teaching, and the only-A child is offered the journey (B)", async () => {
    const fb = await makeFamily(db, "tutor-ab@example.com", "Ben");
    const fa = await makeFamily(db, "tutor-a@example.com", "Ana");
    const skill = await storeEpisode1(fb.childId, false);
    await storeEpisode1(fa.childId, true);
    for (const f of [fa, fb])
      await checkupAnswers(db, f.childId, SKILL, NOW, { answers: 6, right: 0, days: 3, code: C1 });
    const teachesHere = (s: Awaited<ReturnType<typeof tutorNextStep>>) =>
      (s.kind === "journey" || s.kind === "step") && s.skillId === skill.id;
    const sb = await tutorNextStep(db, fb.learner, { allowDraftContent: true, now: NOW });
    expect(teachesHere(sb), JSON.stringify(sb)).toBe(false);
    const sa = await tutorNextStep(db, fa.learner, { allowDraftContent: true, now: NOW });
    expect(sa, JSON.stringify(sa)).toMatchObject({ kind: "journey", skillId: skill.id });
  });
});

/** Appends one event at a time, as the app does, until `stop` (or the journey ends). */
async function advance(
  learnerId: string,
  journeyId: string,
  child: ReturnType<typeof madeUpChild>,
  stop: (p: ReturnType<typeof positionOf>) => boolean,
) {
  for (let i = 0; i < 2_000; i++) {
    const row = await db.skillJourney.findUniqueOrThrow({ where: { id: journeyId } });
    if (row.finishedAt) return row;
    const pos = positionOf(row);
    if (stop(pos)) return row;
    const ev = child.respond(pos.next!);
    const at = new Date(row.startedOn.getTime() + Math.max(0, child.day) * DAY + 9 * 3_600_000);
    await appendEvents(db, learnerId, journeyId, row.eventCount, [ev], at);
  }
  throw new Error("the journey did not stop");
}
/** The parent's words for one journey, as the learning page shows them. */
async function wordsFor(f: { parentId: string; childId: string }, journeyId: string, on: Date) {
  const j = (await parentJourneys(db, f.parentId, f.childId)).find((x) => x.id === journeyId);
  if (!j) throw new Error("journey not on the parent page");
  return journeyForParent(j, "Neo", todayInSA(on));
}
const waitingForCheck = (p: ReturnType<typeof positionOf>) =>
  p.trace.phase === "waiting-for-later-check" && p.next?.type === "visit";

describe("D3: no stale resume after a request on the skill", () => {
  it("a journey under way closes at the request and never resumes teaching", async () => {
    const f = await makeFamily(db, "d3-open@example.com", "Cara");
    await checkupAnswers(db, f.childId, SKILL, NOW, { answers: 6, right: 0, days: 3, code: C1 });
    await checkupAnswers(db, f.childId, SKILL, NOW, { answers: 6, right: 0, days: 3, code: C2 });
    const other = await startJourney(db, f.childId, SKILL, C2, NOW);
    const asking = await startJourney(db, f.childId, SKILL, C1, NOW);
    expect(other.rulesVersion).toBe("v4.3-b51");
    // The other journey is part-way through its first lesson's questions.
    const o = madeUpChild(() => true);
    let asks = 0;
    await advance(f.childId, other.id, o, (p) => p.next?.type === "ask" && ++asks > 2);
    const before = await db.skillJourney.findUniqueOrThrow({ where: { id: other.id } });
    expect(before.open).toBe(true);

    const r = await advance(
      f.childId,
      asking.id,
      madeUpChild(() => false),
      () => false,
    );
    expect(positionOf(r).outcome?.referred).toBeTruthy();
    const closed = await db.skillJourney.findUniqueOrThrow({ where: { id: other.id } });
    expect(closed).toMatchObject({ open: null, phase: "finished", nextDueOn: null });
    // The reason is in its record (the closedReason column allows "questions_changed" only).
    expect(closed.closedReason).toBeNull();
    expect(closedReasonOf(closed)).toBe(CLOSED_AT_REQUEST);
    expect(closed.finishedAt).not.toBeNull();
    // Its record is kept.
    expect(closed.eventCount).toBeGreaterThanOrEqual(before.eventCount);
    expect(await startSitting(db, f.learner, other.id, NOW)).toEqual({
      ok: false,
      reason: "not_available",
    });
    const skill = await skillRow(db, SKILL);
    const cards = await journeyCards(db, f.learner, skill.topicId, NOW);
    expect(cards.filter((c) => c.skillId === skill.id).map((c) => c.state)).not.toContain("resume");
    const view = await wordsFor(f, other.id, NOW);
    expect(view.label).toBe("Finished");
    expect(JSON.stringify(view)).not.toMatch(BANNED);
    // Another family's parent reads none of it.
    const g = await makeFamily(db, "d3-other@example.com", "Dee");
    await expect(parentJourneys(db, g.parentId, f.childId)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
  });

  it("a journey waiting for a memory check keeps that check (OQ323), then closes", async () => {
    const f = await makeFamily(db, "d3-wait@example.com", "Eli");
    await checkupAnswers(db, f.childId, SKILL, NOW, { answers: 6, right: 0, days: 3, code: C1 });
    await checkupAnswers(db, f.childId, SKILL, NOW, { answers: 6, right: 0, days: 3, code: C2 });
    const waiting = await startJourney(db, f.childId, SKILL, C2, NOW);
    const w = madeUpChild(() => true);
    const ready = await advance(f.childId, waiting.id, w, waitingForCheck);
    expect(ready.phase).toBe("waiting_for_later_check");

    const asking = await startJourney(db, f.childId, SKILL, C1, NOW);
    const r = await advance(
      f.childId,
      asking.id,
      madeUpChild(() => false),
      () => false,
    );
    expect(positionOf(r).outcome?.referred).toBeTruthy();

    // Still open, marked: the memory check stays available.
    const marked = await db.skillJourney.findUniqueOrThrow({ where: { id: waiting.id } });
    expect(marked.open).toBe(true);
    expect(marked.closedReason).toBeNull();
    expect((marked.events as { type: string }[]).filter((e) => e.type === "closing")).toHaveLength(
      1,
    );
    const skill = await skillRow(db, SKILL);
    const due = new Date(Math.max(NOW.getTime(), marked.nextDueOn?.getTime() ?? 0) + 40 * DAY);
    const card = (await journeyCards(db, f.learner, skill.topicId, due)).find(
      (c) => c.skillId === skill.id,
    );
    expect(card?.memoryCheck).toBe(true);
    expect(JSON.stringify(await wordsFor(f, waiting.id, due))).not.toMatch(BANNED);

    // The memory check itself, then the journey closes rather than teaching again.
    let checked = 0;
    const end = await advance(f.childId, waiting.id, w, (p) => {
      if (p.next?.type === "ask" && p.next.purpose === "later-check") checked++;
      return false;
    });
    expect(checked).toBeGreaterThan(0);
    // The check did not finish the journey on its own, so it closes rather than going on.
    expect(positionOf(end).outcome).toBeNull();
    expect(end).toMatchObject({ open: null, phase: "finished" });
    expect(closedReasonOf(end)).toBe(CLOSED_AT_REQUEST);
    expect(await startSitting(db, f.learner, waiting.id, due)).toEqual({
      ok: false,
      reason: "not_available",
    });
    expect(JSON.stringify(await wordsFor(f, waiting.id, due))).not.toMatch(BANNED);
  });
});
