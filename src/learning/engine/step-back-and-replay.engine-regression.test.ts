/**
 * Independent review findings P7 and P9 (founder, 23 December 2026), drafts off. These paths
 * exist only in engines v4.4 and v4.5, which are off by default (FD-0069) and for controlled
 * synthetic testing only, so this file runs in the engine-regression project
 * (`npm run test:engines`). Honest expectations:
 *   - P7 (v4.4): a second step back teaches the earlier skill's explanation 2 (sitting.ts, the
 *     "step-back" request with n >= 2), but the start check looks only at its explanation 1
 *     (store.ts contentMissing). No journey may be offered without an approved second step-back
 *     lesson (or the child must never get stuck there).
 *   - P9 (v4.5): "lesson finished" sent again answers `replayed: true` only for a lesson that was
 *     really read. v4.5 marks the sitting `taught` when the lesson is ASSIGNED, so the replay
 *     answer cannot rest on that flag alone.
 * Never loosen these expectations: fix the engine (#51).
 *
 * Simulated children only: nothing here is evidence that the app helps real children learn.
 */
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown }));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});

import { POST as lessonDone } from "@/app/api/mobile/v1/journeys/[sessionId]/lesson-done/route";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { getConfig, resetConfigForTests } from "@/lib/config";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { versionOf } from "@/learning/engine-regression/standard";
import { sittingView, startSkillSitting } from "./sitting";
import { journeyStartCheck } from "./store";
import { approveTopicOf, checkupAnswers, makeFamily, skillRow } from "./__fixtures__/journeys";

const db = testDb();
state.db = db;

function engine(env: Record<string, string>) {
  Object.assign(process.env, { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "false" }, env);
  resetConfigForTests();
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  await approveTopicOf(db, "FR6-ADDSUB");
});
afterEach(() => {
  for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "RETEACH_V44", "TEACHING_V45"])
    delete process.env[k];
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

describe("P7 (v4.4): a second step back needs an approved second lesson", () => {
  it("no skill-gap journey is offered while the step-back skill's explanation 2 is not approved", async () => {
    engine({ RETEACH_V44: "true", TEACHING_V45: "false" });
    expect(versionOf(getConfig())).toBe("v4.4");
    const { learner } = await makeFamily(db, "step-back@example.com");
    const now = new Date("2027-03-01T08:00:00Z");
    await checkupAnswers(db, learner.id, "FR6-COMPARE", now, { answers: 6, right: 1, days: 3 });
    // It happened: with everything approved the journey may start, with step back FR5-COMPARE.
    const ok = await journeyStartCheck(db, learner.id, "FR6-COMPARE", null);
    expect(ok.error?.message ?? null).toBeNull();
    expect(ok.ok).toBe(true);
    const back = await skillRow(db, "FR5-COMPARE");
    const first = await db.skillLesson.count({
      where: { skillId: back.id, explanation: 1, status: "approved" },
    });
    expect(first, "FR5-COMPARE has an approved first lesson").toBeGreaterThan(0);
    const second = await db.skillLesson.findMany({ where: { skillId: back.id, explanation: 2 } });
    await db.skillLesson.updateMany({
      where: { skillId: back.id, explanation: 2 },
      data: { status: "draft" },
    });
    try {
      const no = await journeyStartCheck(db, learner.id, "FR6-COMPARE", null);
      expect(no.ok, "offered without an approved second step-back lesson").toBe(false);
      expect(no.error?.message).toMatch(/step-back skill FR5-COMPARE/);
    } finally {
      for (const l of second)
        await db.skillLesson.update({ where: { id: l.id }, data: { status: l.status } });
    }
  });
});

describe("P9 (v4.5): a lesson-done replay only for a lesson that was read", () => {
  it("answers replayed: true only after the lesson was really read", async () => {
    engine({ RETEACH_V44: "true", TEACHING_V45: "true" });
    expect(versionOf(getConfig())).toBe("v4.5");
    const { parentId, childId, learner } = await makeFamily(db, "replay@example.com");
    const { token: device } = await createFamilyDevice(db, parentId);
    const login = await childLogin(db, device, childId, "1234");
    if (!login.ok) throw new Error("login failed");
    const now = new Date();
    const skill = await checkupAnswers(db, learner.id, "FR6-ADDSUB", now, {
      answers: 6,
      right: 0,
      days: 3,
      code: "ADDS_TOPS_AND_BOTTOMS",
    });
    const r = await startSkillSitting(db, learner, skill.id, now);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    // The lesson is assigned and not read yet: v4.5 has already marked the sitting `taught`.
    const view = (await sittingView(db, learner.id, r.sessionId))!;
    expect(view.lesson, "a lesson was assigned").not.toBeNull();
    const row = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
    const plan = row.plan as { taught?: boolean; lesson?: unknown };
    expect(plan.taught).toBe(true);
    const journey = await db.skillJourney.findFirstOrThrow({
      where: { learnerProfileId: learner.id },
    });
    const eventsBefore = journey.eventCount;
    // The lesson leaves the sitting's screen without being read (constructed in the database:
    // the lesson is no longer pending, `taught` stays, and no "lesson read" event is added).
    await db.practiceSession.update({
      where: { id: r.sessionId },
      data: { plan: { ...(row.plan as object), lesson: undefined } },
    });
    const res = await lessonDone(
      new Request("https://example.test/api/mobile/v1/x", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${login.sessionToken}`,
        },
        body: JSON.stringify({ explanation: 1 }),
      }),
      { params: Promise.resolve({ sessionId: r.sessionId }) },
    );
    const body = (await res.json()) as { replayed?: boolean };
    const after = await db.skillJourney.findUniqueOrThrow({ where: { id: journey.id } });
    expect(after.eventCount, "the lesson was never read").toBe(eventsBefore);
    expect(body.replayed ?? false, "replayed: true for a lesson that was never read").toBe(false);
  });

  it("the normal app path does not reach that state: an unread lesson stays pending, and lesson-done then reads it", async () => {
    engine({ RETEACH_V44: "true", TEACHING_V45: "true" });
    const { parentId, childId, learner } = await makeFamily(db, "replay-path@example.com");
    const { token: device } = await createFamilyDevice(db, parentId);
    const login = await childLogin(db, device, childId, "1234");
    if (!login.ok) throw new Error("login failed");
    const now = new Date();
    const skill = await checkupAnswers(db, learner.id, "FR6-ADDSUB", now, {
      answers: 6,
      right: 0,
      days: 3,
      code: "ADDS_TOPS_AND_BOTTOMS",
    });
    const r = await startSkillSitting(db, learner, skill.id, now);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect((await sittingView(db, learner.id, r.sessionId))!.lesson).not.toBeNull();
    // The child leaves without reading and comes back later: the same sitting, lesson pending.
    const later = new Date(now.getTime() + 2 * 3_600_000);
    const again = await startSkillSitting(db, learner, skill.id, later);
    expect(again).toEqual({ ok: true, sessionId: r.sessionId });
    const view = (await sittingView(db, learner.id, r.sessionId))!;
    expect(view.lesson, "the unread lesson is still pending").not.toBeNull();
    const send = () =>
      lessonDone(
        new Request("https://example.test/api/mobile/v1/x", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${login.sessionToken}`,
          },
          body: JSON.stringify({ explanation: view.lesson }),
        }),
        { params: Promise.resolve({ sessionId: r.sessionId }) },
      );
    // Without a scene the phone's lesson-done reads it (replayed: false); with a scene it is
    // refused until the scene's last frame. Either way, never a replay of an unread lesson.
    const first = (await (await send()).json()) as { replayed?: boolean; error?: string };
    expect(first.replayed ?? false).toBe(false);
  });
});
