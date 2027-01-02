/**
 * The safety moments the simulation never reached (#170), each reached here by a whole journey in
 * the app on the consolidated line: every sitting is opened, taught and answered as the phone does
 * it, from the first question to the moment itself. No stored history stands in for a sitting; only
 * the check-up answers that call for teaching are made up. Every test first shows that it reached
 * its moment. Made-up children: this shows what the software does, never that children learn.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { startPlannedStep, topicDiagnosis } from "@/diagnosis/report";
import { resetConfigForTests } from "@/lib/config";
import { DAY, checkupAnswers, driveSitting, makeFamily, skillRow } from "../__fixtures__/journeys";
import { sittingView, startExtraPractice, startSitting, startSkillSitting } from "../sitting";
import { CLOSED_AT_REQUEST, closedReasonOf, startJourney } from "../store";
import { failedOnSkill, targetHistory } from "./history";
import { EXPLANATION_A, EXPLANATION_B } from "./strategies";

vi.mock("server-only", () => ({}));

const db = testDb();
const SKILL = "FR6-ADDSUB";
const MIX = "ADDS_TOPS_AND_BOTTOMS";
const OTHER = "NO_COMMON_DENOMINATOR";
const START = new Date("2027-06-01T08:00:00Z");
const at = (d: number, hours = 0) => new Date(START.getTime() + d * DAY + hours * 3_600_000);

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "B51_SLICE1", "B51_JOINED"])
    vi.stubEnv(k, "true");
  for (const k of ["B51_REPEATED_KIND", "B51_TRANSFER"]) vi.stubEnv(k, "");
  vi.stubEnv("RETEACH_V44", "false");
  resetConfigForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

type Answer = Parameters<typeof driveSitting>[4]["answer"];
const right: Answer = (q) => q.answer;
/** Wrong with the mix-up where the question can show it, else another listed wrong answer. */
const wrongWith =
  (mix: string): Answer =>
  (q) =>
    Object.entries(q.wrong).find(([, code]) => code === mix)?.[0] ??
    Object.keys(q.wrong)[0] ??
    `${q.answer}9`;

const signs = (childId: string, d: number, code = MIX) =>
  checkupAnswers(db, childId, SKILL, at(d), { answers: 6, right: 0, days: 3, code });

async function begin(email: string, codes: string[] = [MIX]) {
  const f = await makeFamily(db, email, "Lerato");
  for (const code of codes) await signs(f.childId, 0, code);
  // The earlier idea is there, so the skill itself is taught.
  await checkupAnswers(db, f.childId, "FR5-EQUIV", START, { answers: 5, right: 5, days: 3 });
  return { ...f, skill: await skillRow(db, SKILL) };
}
type Child = Awaited<ReturnType<typeof begin>>;
type Started = { ok: true; sessionId: string } | { ok: false; reason: string };

const asked = (childId: string) =>
  db.learningDecision.count({ where: { learnerProfileId: childId, kind: "parent_suggested" } });
const journeyRow = (id: string) => db.skillJourney.findUniqueOrThrow({ where: { id } });

/** Every explanation and scene the child was given on the skill so far, at whatever point. */
const taught = async (c: Child) => {
  const h = await targetHistory(db, c.childId, c.skill.id);
  expect(h.notObservable).toEqual([]);
  return h.episodes.flatMap((e) => e.deliveries.map((x) => x.strategy));
};
/** Goes through one opened sitting to its end; says what teaching it gave, anywhere in it. */
async function through(c: Child, sessionId: string, d: number, answer: Answer) {
  const before = (await taught(c)).length;
  const v = await sittingView(db, c.childId, sessionId);
  const first = v?.lesson || v?.scene ? ["teaching at the start"] : [];
  expect(await driveSitting(db, c.learner, sessionId, at(d), { answer })).toBeNull();
  return [...first, ...(await taught(c)).slice(before)];
}
/** One day after another in one journey until `done`; the day it was, never a silent miss. */
async function until(
  c: Child,
  open: (d: number) => Promise<Started>,
  answer: Answer,
  from: number,
  done: () => Promise<boolean>,
) {
  for (let d = from; d < from + 90; d++) {
    const s = await open(d);
    if (s.ok) await through(c, s.sessionId, d, answer);
    if (await done()) return d;
  }
  throw new Error("the moment was never reached");
}

describe("after a request for help, with fresh signs of the same mix-up", () => {
  it("for six weeks no failed explanation, no failed teaching and no same cycle comes back, on any route", async () => {
    const c = await begin("after@example.test");
    const day = await until(
      c,
      (d) => startSkillSitting(db, c.learner, c.skill.id, at(d)),
      wrongWith(MIX),
      0,
      async () => (await asked(c.childId)) > 0,
    );
    // The moment: both explanations were really given in the app, both failed, a grown-up is asked.
    const failed = (await failedOnSkill(db, c.childId, c.skill.id)).failed.map((f) => f.strategy);
    expect(failed).toEqual(expect.arrayContaining([EXPLANATION_A, EXPLANATION_B]));

    const journeys = await db.skillJourney.count({ where: { learnerProfileId: c.childId } });
    let called = 0;
    const given: string[] = [];
    // Inside the old 14-day rest and long after it, with new signs every week.
    for (let d = day + 1; d <= day + 42; d++) {
      if ((d - day) % 7 === 3) await signs(c.childId, d);
      const o = { allowDraftContent: true, now: at(d) };
      const topic = await topicDiagnosis(db, c.learner, c.skill.topicId, o);
      if (topic?.plans.some((p) => p.skillId === c.skill.id)) called++;
      const step = await startPlannedStep(db, c.learner, c.skill.topicId, c.skill.id, "lesson", o);
      if (step.ok) given.push(`check-up lesson on day ${d}`);
      const s = await startSkillSitting(db, c.learner, c.skill.id, at(d));
      if (s.ok) given.push(...(await through(c, s.sessionId, d, wrongWith(MIX))));
    }
    // The signs did call for teaching, so the refusals mean something.
    expect(called).toBeGreaterThan(20);
    expect(given).toEqual([]);
    expect(await db.skillJourney.count({ where: { learnerProfileId: c.childId } })).toBe(journeys);
    expect(await asked(c.childId)).toBe(1);

    // Control: on the same history, the Brain in use now does teach the skill again. So the days
    // above really asked for teaching, and only this line's own rules held it back.
    vi.stubEnv("B51_SLICE1", "");
    vi.stubEnv("B51_JOINED", "");
    resetConfigForTests();
    await signs(c.childId, day + 43);
    const s = await startSkillSitting(db, c.learner, c.skill.id, at(day + 43));
    if (!s.ok) throw new Error(`the control started nothing: ${s.reason}`);
    const view = await sittingView(db, c.childId, s.sessionId);
    expect(Boolean(view?.lesson ?? view?.scene)).toBe(true);
  }, 600_000);
});

describe("another journey on the skill when a grown-up is asked", () => {
  it.each(["the asking one first", "the asking one last"])(
    "one still teaching closes and never teaches again (%s)",
    async (order) => {
      const c = await begin("under-way@example.test", [MIX, OTHER]);
      const codes = order === "the asking one first" ? [MIX, OTHER] : [OTHER, MIX];
      const ids = new Map<string, string>();
      for (const code of codes)
        ids.set(code, (await startJourney(db, c.childId, SKILL, code, at(0))).id);
      const other = ids.get(OTHER)!;
      const s = await startSitting(db, c.learner, other, at(0));
      if (!s.ok) throw new Error(`the other journey never began: ${s.reason}`);
      expect((await through(c, s.sessionId, 0, wrongWith(OTHER))).length).toBeGreaterThan(0);
      // The moment: it was open, under way, when the grown-up was asked.
      let openBefore = false;
      const day = await until(
        c,
        async (d) => {
          openBefore = (await journeyRow(other)).open === true;
          return startSitting(db, c.learner, ids.get(MIX)!, at(d));
        },
        wrongWith(MIX),
        1,
        async () => (await asked(c.childId)) > 0,
      );
      expect(openBefore).toBe(true);
      const closed = await journeyRow(other);
      expect(closed.open).toBeNull();
      expect(closedReasonOf(closed)).toBe(CLOSED_AT_REQUEST);
      for (let d = day; d <= day + 21; d++)
        expect(await startSitting(db, c.learner, other, at(d))).toEqual({
          ok: false,
          reason: "not_available",
        });
    },
    600_000,
  );

  it("one waiting for its memory check keeps only that check (and extra practice): it was already due, and teaches nothing", async () => {
    // How long the asking journey takes, so that the other one is waiting at that moment.
    const first = await begin("measure@example.test");
    const request = await until(
      first,
      (d) => startSkillSitting(db, first.learner, first.skill.id, at(d)),
      wrongWith(MIX),
      0,
      async () => (await asked(first.childId)) > 0,
    );

    const c = await begin("waiting@example.test", [MIX, OTHER]);
    const asking = (await startJourney(db, c.childId, SKILL, MIX, at(0))).id;
    const waiting = (await startJourney(db, c.childId, SKILL, OTHER, at(0))).id;
    const waits = async () => (await journeyRow(waiting)).phase === "waiting_for_later_check";
    let day = 0;
    for (; day < request + 60 && !(await asked(c.childId)); day++) {
      // The other one starts late enough to be waiting when the grown-up is asked.
      if (day >= request - 8 && !(await waits())) {
        const s = await startSitting(db, c.learner, waiting, at(day));
        if (s.ok) await through(c, s.sessionId, day, right);
      }
      const s = await startSitting(db, c.learner, asking, at(day, 2));
      if (s.ok) await through(c, s.sessionId, day, wrongWith(MIX));
    }
    expect(await asked(c.childId)).toBe(1);
    const row = await journeyRow(waiting);
    expect(row.phase).toBe("waiting_for_later_check");
    expect(row.open).toBe(true);
    const due = Math.ceil((row.nextDueOn!.getTime() - START.getTime()) / DAY);

    // Extra practice the child asks for while it waits: it opens, it is only questions, and it
    // neither gives back a failed explanation nor moves the memory check.
    const extra: string[] = [];
    for (let d = day; d < due; d++) {
      const s = await startExtraPractice(db, c.learner, c.skill.id, at(d, 3));
      extra.push(s.ok ? "opened" : s.reason);
      if (!s.ok) continue;
      expect(await through(c, s.sessionId, d, wrongWith(MIX))).toEqual([]);
      const plan = (await db.practiceSession.findUniqueOrThrow({ where: { id: s.sessionId } }))
        .plan as unknown as { extra?: boolean; items: unknown[] };
      expect(plan.extra).toBe(true);
      expect(plan.items.length).toBeGreaterThan(0);
    }
    expect(extra).toContain("opened");
    expect((await journeyRow(waiting)).nextDueOn).toEqual(row.nextDueOn);
    expect(await asked(c.childId)).toBe(1);

    // Nothing before it is due but the check itself when it is, with no teaching in it.
    let checks = 0;
    for (let d = day; d <= due + 30; d++) {
      const s = await startSitting(db, c.learner, waiting, at(d));
      if (!s.ok) continue;
      const items = async () =>
        (await db.practiceSession.findUniqueOrThrow({ where: { id: s.sessionId } }))
          .plan as unknown as { extra?: boolean; items: { purpose: string }[] };
      expect(await through(c, s.sessionId, d, wrongWith(OTHER))).toEqual([]);
      const plan = await items();
      if (plan.extra) continue;
      expect(d).toBeGreaterThanOrEqual(due);
      expect(new Set(plan.items.map((i) => i.purpose))).toEqual(new Set(["later-check"]));
      checks++;
    }
    expect(checks).toBeGreaterThan(0);
    const end = await journeyRow(waiting);
    expect(end.open).toBeNull();
    expect(closedReasonOf(end)).toBe(CLOSED_AT_REQUEST);
  }, 600_000);
});

describe("two taps at once in a later episode", () => {
  it("the mix-up is back after a journey that went well: one sitting and one open journey", async () => {
    const c = await begin("again@example.test");
    const day = await until(
      c,
      (d) => startSkillSitting(db, c.learner, c.skill.id, at(d)),
      right,
      0,
      async () =>
        (await db.skillJourney.count({
          where: { learnerProfileId: c.childId, finishedAt: { not: null } },
        })) > 0,
    );
    const back = day + 30;
    await signs(c.childId, back);
    const where = { learnerProfileId: c.childId, kind: "journey" as const };
    const before = await db.practiceSession.count({ where });
    const taps = await Promise.all(
      [0, 1].map(() => startSkillSitting(db, c.learner, c.skill.id, at(back))),
    );
    expect(taps.map((t) => t.ok)).toEqual([true, true]);
    expect(new Set(taps.map((t) => (t.ok ? t.sessionId : ""))).size).toBe(1);
    expect(await db.practiceSession.count({ where })).toBe(before + 1);
    const open = await db.skillJourney.findMany({
      where: { learnerProfileId: c.childId, open: true },
    });
    expect(open.map((j) => j.episode)).toEqual([2]);
  }, 600_000);
});
