/**
 * The repeated-kind rule in the app ("v4.3-b51-kind", B51_SLICE1 with B51_REPEATED_KIND; question
 * 452, PROPOSED), on real sittings in the database. Made-up children only: this shows what the
 * software does, never that children learn.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { resetConfigForTests } from "@/lib/config";
import { todayInSA } from "@/lib/calendar";
import { DAY, checkupAnswers, driveSitting, makeFamily, skillRow } from "../__fixtures__/journeys";
import { wrong } from "../../../../scripts/review/repeated-kind";
import { parentJourneyBoxes } from "../parent-boxes";
import { sittingView, startSkillSitting, stopJourneySitting } from "../sitting";
import { historyOf } from "../store";
import { ONE_KIND_REQUEST } from "./review";

vi.mock("server-only", () => ({}));

const db = testDb();
const SKILL = "FR6-ADDSUB";
const START = new Date("2027-06-01T08:00:00Z");
const at = (d: number, hours = 0) => new Date(START.getTime() + d * DAY + hours * 3_600_000);

function set(on: Record<string, string>) {
  for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "B51_SLICE1", "B51_REPEATED_KIND"])
    vi.stubEnv(k, on[k] ?? "");
  vi.stubEnv("B51_TRANSFER", "");
  vi.stubEnv("RETEACH_V44", "false");
  resetConfigForTests();
}
const SLICE = { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true", B51_SLICE1: "true" };
const ON = { ...SLICE, B51_REPEATED_KIND: "true" };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

/** The kind this child gets wrong every time it is tried alone. */
const KIND = "add-missing";
type Plan = {
  stopped?: boolean;
  example?: { form: string };
  items: { purpose: string; generatorKey: string; exampleShown?: boolean }[];
};

async function begin(email: string) {
  const f = await makeFamily(db, email, "Ana");
  await checkupAnswers(db, f.childId, SKILL, START, {
    answers: 6,
    right: 0,
    days: 3,
    code: "ADDS_TOPS_AND_BOTTOMS",
  });
  await checkupAnswers(db, f.childId, "FR5-EQUIV", START, { answers: 5, right: 5, days: 3 });
  return { ...f, skill: await skillRow(db, SKILL) };
}
type Child = Awaited<ReturnType<typeof begin>>;
const answer = (q: { answer: string }, kind: string) =>
  kind === KIND ? wrong(q as Parameters<typeof wrong>[0]) : q.answer;
const plansOf = async (childId: string) =>
  (
    await db.practiceSession.findMany({
      where: { learnerProfileId: childId, kind: "journey" },
      orderBy: { startedAt: "asc" },
      select: { plan: true },
    })
  ).map((s) => s.plan as unknown as Plan);
async function days(c: Child, from: number, to: number, stop?: (p: Plan) => boolean) {
  for (let d = from; d < to; d++) {
    const s = await startSkillSitting(db, c.learner, c.skill.id, at(d));
    if (!s.ok) continue;
    if (stop?.((await plansOf(c.childId)).at(-1)!)) return { day: d, sessionId: s.sessionId };
    expect(await driveSitting(db, c.learner, s.sessionId, at(d), { answer })).toBeNull();
  }
  return null;
}
const journeyOf = (childId: string) =>
  db.skillJourney.findFirstOrThrow({
    where: { learnerProfileId: childId },
    include: { decisions: { orderBy: { seq: "asc" } } },
  });

describe("one kind of question wrong every time, in the app", () => {
  it("off: called able (question 452). On: never; the kind is taught, then a grown-up is asked", async () => {
    set(SLICE);
    const off = await begin("off@example.test");
    await days(off, 0, 30);
    const before = await journeyOf(off.childId);
    expect(before.rulesVersion).toBe("v4.3-b51");
    expect(before.decisions.map((d) => d.kind)).toContain("independent_confirmed");

    set(ON);
    const on = await begin("on@example.test");
    await days(on, 0, 60);
    const row = await journeyOf(on.childId);
    expect(row.rulesVersion).toBe("v4.3-b51-kind");
    const kinds = row.decisions.map((d) => d.kind);
    expect(kinds).not.toContain("independent_confirmed");
    expect(kinds.at(-1)).toBe("parent_suggested");
    expect(row.decisions.at(-1)!.note).toContain(ONE_KIND_REQUEST);
    // Taught with a worked example of that very kind, and every question there is of it.
    const taught = (await plansOf(on.childId)).filter(
      (p) =>
        p.items.length === 3 &&
        p.items.every((x) => x.purpose === "practice" && x.generatorKey === KIND),
    );
    expect(taught.length).toBeGreaterThan(0);
    // The stored record replays to the same conclusions.
    expect(historyOf(row)!.trace.decisions.map((d) => d.note)).toEqual(
      row.decisions.map((d) => d.note),
    );
    // What the parent reads: one kind only, no label, and nothing untrue about the rest.
    const page = await parentJourneyBoxes(db, on.parentId, on.childId, "Ana", todayInSA(at(60)), {
      teachingEngine: true,
    });
    const box = page.boxesOf(on.skill.code, on.skill.name)[0];
    expect(box.update?.request?.tried).toMatch(/One kind of question about this is not steady yet/);
    expect(box.update?.request?.tried).not.toMatch(/has not yet shown it/);
    expect(box.view.timeline.at(-1)!.text).toMatch(/One kind of question/);
  }, 600_000);

  it("a journey under way keeps the rules it started with when the switch is turned on", async () => {
    set(SLICE);
    const c = await begin("keep@example.test");
    await days(c, 0, 3);
    set(ON);
    await days(c, 3, 25);
    const row = await journeyOf(c.childId);
    expect(row.rulesVersion).toBe("v4.3-b51");
    expect(row.decisions.map((d) => d.kind)).toContain("independent_confirmed");
  }, 600_000);

  it("the child's stop wins: nothing more that day; the same question waits for the next day", async () => {
    set(ON);
    const c = await begin("stop@example.test");
    // The first sitting that teaches the kind.
    const s = await days(c, 0, 60, (p) => p.example?.form === KIND);
    if (!s) throw new Error("the kind was never taught");
    const index = (await sittingView(db, c.childId, s.sessionId, at(s.day)))!.index;
    expect(await stopJourneySitting(db, c.childId, s.sessionId, at(s.day, 1))).toEqual({
      ok: true,
    });
    const events = (await journeyOf(c.childId)).eventCount;
    expect(await startSkillSitting(db, c.learner, c.skill.id, at(s.day, 2))).toMatchObject({
      ok: false,
      reason: "wait",
    });
    expect((await journeyOf(c.childId)).eventCount).toBe(events);
    expect(await startSkillSitting(db, c.learner, c.skill.id, at(s.day + 1))).toEqual({
      ok: true,
      sessionId: s.sessionId,
    });
    expect((await sittingView(db, c.childId, s.sessionId, at(s.day + 1)))!.index).toBe(index);
  }, 600_000);
});
