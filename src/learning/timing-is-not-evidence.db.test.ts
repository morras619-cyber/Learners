/**
 * Speed is never evidence (FD-0031, "no response-time data … speed is never evidence"; CAR1
 * A-SAF-7, register ASM-28). The demo family is built through the real code, every educational
 * output is read, then ONLY timing is changed (the stored answer times of practice, check-up and
 * journey attempts and practice-test answers; then the finish times of sittings and tests, on the
 * same day) and everything is read again. Evidence, mastery, the Brain, check-up reports, next
 * steps, readiness cards, study plans, practice-test marks and teaching journeys must be identical.
 *
 * What timing may change, and the test names each by its exact place (never by key name alone):
 *  - the mission's pace (`mission.secondsPerQuestion`, src/missions/pace.ts). Pace decides how
 *    many steps fit in the day, so it CAN change which mission topics are offered and which comes
 *    first (pinned in src/missions/plan.test.ts; founder decision, open question 318). Its inputs
 *    here (the topics, fixes, tests) must not change;
 *  - parents see time spent (the dashboard's `thisWeek.minutes`, a practice test's `minutesTaken`
 *    and per-answer `timeTakenMs`): display only.
 *
 * Simulated (made-up) data only.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedDemoCalendar } from "@/db/demo-calendar";
import { seedDemoCheckups } from "@/db/demo-checkup";
import { seedDemoPractice } from "@/db/demo-practice";
import { DEMO_PARENT_EMAIL, seedCurriculum, seedDemoFamily } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { parentDiagnosis } from "@/diagnosis/report";
import { upcomingReady } from "@/exams/ready";
import { practiceTestReport, practiceTestsForParent } from "@/exams/practice-test";
import { parentFractionsBrain } from "@/learning/fractions-brain";
import { parentJourneys } from "@/learning/engine/store";
import { tutorNextStep } from "@/learning/tutor";
import { childProgress, familyOverview, weeklySummary } from "@/dashboard/dashboard";
import { studyPlanForParent } from "@/lib/study";
import { missionFacts } from "@/missions/mission";
import { startSkillSitting } from "@/learning/engine/sitting";
import {
  approveTopicOf,
  checkupAnswers,
  driveSitting,
  makeFamily,
  wrongOf,
} from "@/learning/engine/__fixtures__/journeys";

const db = testDb();
/** Monday 1 March 2027, 12:00 in South Africa. */
const NOW = new Date("2027-03-01T10:00:00Z");
const opts = { allowDraftContent: true, now: NOW };

/**
 * The exact places where time spent may show (display only), as paths: a number stands for any
 * list position. Every other value, including any other `minutes`, is compared.
 */
const TIME_PATHS = [
  /^overview\.\d+\.thisWeek\.minutes$/,
  /^week\.children\.\d+\.minutes$/,
  /^reports\.\d+\.test\.minutesTaken$/,
  /^reports\.\d+\.(?:\w+\.\d+\.)*timeTakenMs$/,
  /^mission\.secondsPerQuestion$/,
];
/**
 * Lists the database returns in no set order (no ORDER BY): the Brain's sessions. Updating a
 * row can change the order the rows come back in, and the Brain only counts them, takes the
 * latest time or checks whether any teaching came before an answer, so the order means nothing.
 * They are compared sorted by start time and kind; every other list keeps its order.
 */
const UNORDERED_PATHS = [/^brain\.(?:\w+\.)*sessions$/];
const sortedPaths = new Set<string>();
const stripped = new Set<string>();
function withoutTime(value: unknown, path = ""): unknown {
  const at = (k: string | number) => (path ? `${path}.${k}` : String(k));
  if (Array.isArray(value)) {
    const out = value.map((v, i) => withoutTime(v, at(i)));
    if (!UNORDERED_PATHS.some((r) => r.test(path))) return out;
    sortedPaths.add(path.replace(/\.\d+\./g, ".N."));
    const key = (v: unknown) => {
      const o = v as { startedAt?: string; kind?: string };
      return `${o.startedAt}|${o.kind}`;
    };
    return [...out].sort((x, y) => (key(x) < key(y) ? -1 : key(x) > key(y) ? 1 : 0));
  }
  if (value instanceof Date) return value.toISOString();
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([k]) => {
          const p = at(k);
          const drop = TIME_PATHS.some((r) => r.test(p));
          if (drop) stripped.add(p.replace(/\.\d+\./g, ".N."));
          return !drop;
        })
        .map(([k, v]) => [k, withoutTime(v, at(k))]),
    );
  }
  return value;
}

/** Moved finish times (new ISO time to the original), for the finish-time case only. */
const moved = new Map<string, string>();
/** Puts each moved finish time back where it is merely shown again; nothing else changes. */
function withoutEcho(value: unknown): unknown {
  if (typeof value === "string") return moved.get(value) ?? value;
  if (Array.isArray(value)) return value.map(withoutEcho);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withoutEcho(v)]));
  }
  return value;
}

const JOURNEY_PARENT = "timing-journey@example.com";

async function family(email: string) {
  const parent = await db.user.findUniqueOrThrow({ where: { email } });
  const children = await db.learnerProfile.findMany({
    where: { guardianLinks: { some: { userId: parent.id } } },
    orderBy: { nickname: "asc" },
    select: {
      id: true,
      nickname: true,
      gradeNumber: true,
      language: true,
      homeLanguage: true,
      artForms: true,
    },
  });
  return { parentId: parent.id, children };
}

/** Every educational output for every demo child, plus the mission pace on its own. */
async function outputs() {
  const perChild: Record<string, unknown> = {};
  const pace: Record<string, number> = {};
  const { parentId } = await family(DEMO_PARENT_EMAIL);
  for (const email of [DEMO_PARENT_EMAIL, JOURNEY_PARENT]) {
    const { parentId, children } = await family(email);
    for (const c of children) {
      const learner = {
        id: c.id,
        gradeNumber: c.gradeNumber,
        language: c.language,
        homeLanguage: c.homeLanguage ?? c.language,
        artForms: c.artForms ?? [],
      };
      const { tests } = await practiceTestsForParent(db, parentId, c.id);
      const reports = [];
      for (const t of tests) reports.push(await practiceTestReport(db, parentId, c.id, t.id));
      const facts = await missionFacts(db, learner, opts);
      pace[c.nickname] = facts.secondsPerQuestion;
      perChild[c.nickname] = withoutTime({
        brain: await parentFractionsBrain(db, parentId, c.id, opts),
        diagnosis: await parentDiagnosis(db, parentId, c.id, opts),
        next: await tutorNextStep(db, learner, opts),
        study: await studyPlanForParent(db, parentId, c.id, opts),
        progress: await childProgress(db, parentId, c.id),
        journeys: await parentJourneys(db, parentId, c.id),
        tests,
        reports,
        mission: facts,
      });
    }
  }
  return {
    perChild,
    // Family-level pages: readiness cards, the family overview and last week's summary.
    family: withoutTime({
      ready: await upcomingReady(db, parentId, opts),
      overview: await familyOverview(db, parentId, NOW),
      week: await weeklySummary(db, parentId, new Date(NOW.getTime() - 3 * 86_400_000)),
    }),
    pace,
  };
}

/** Change only the answer times: every attempt and practice-test answer gets `ms(old)`. */
async function changeTimes(ms: (old: number | null, i: number) => number) {
  const attempts = await db.attempt.findMany({ select: { id: true, timeTakenMs: true } });
  for (const [i, a] of attempts.entries()) {
    await db.attempt.update({ where: { id: a.id }, data: { timeTakenMs: ms(a.timeTakenMs, i) } });
  }
  const answers = await db.practiceTestAnswer.findMany({
    select: { practiceTestId: true, questionIndex: true, timeTakenMs: true },
  });
  for (const [i, a] of answers.entries()) {
    await db.practiceTestAnswer.updateMany({
      where: { practiceTestId: a.practiceTestId, questionIndex: a.questionIndex },
      data: { timeTakenMs: ms(a.timeTakenMs, i) },
    });
  }
  return attempts.length + answers.length;
}

let before: Awaited<ReturnType<typeof outputs>>;

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  await seedDemoFamily(db, { isProduction: false });
  await seedDemoPractice(db, { isProduction: false, now: NOW });
  await seedDemoCheckups(db, { isProduction: false, now: NOW });
  await seedDemoCalendar(db, { isProduction: false, now: NOW });
  // One child with a teaching journey (no demo seed makes one): a check-up showing a mix-up,
  // then one journey sitting answered wrongly, the way the phone drives it.
  await approveTopicOf(db, "FR6-ADDSUB");
  const { learner } = await makeFamily(db, JOURNEY_PARENT, "Kit");
  const skill = await checkupAnswers(db, learner.id, "FR6-ADDSUB", NOW, {
    answers: 6,
    right: 0,
    days: 3,
    code: "ADDS_TOPS_AND_BOTTOMS",
  });
  const sitting = await startSkillSitting(db, learner, skill.id, NOW);
  if (sitting.ok) await driveSitting(db, learner, sitting.sessionId, NOW, { answer: wrongOf });
  before = await outputs();
}, 900_000);
afterAll(() => db.$disconnect());

describe("speed is never evidence (FD-0031, A-SAF-7)", () => {
  it("the demo family has real answers with times, so the test is not empty", async () => {
    const timed = await db.attempt.count({ where: { timeTakenMs: { not: null } } });
    const testTimed = await db.practiceTestAnswer.count({ where: { timeTakenMs: { not: null } } });
    expect(timed).toBeGreaterThan(20);
    expect(testTimed).toBeGreaterThan(0);
    // Something is being compared for every demo child, a teaching journey included.
    expect(Object.keys(before.perChild).length).toBeGreaterThanOrEqual(3);
    const kit = before.perChild.Kit as { journeys: unknown[] };
    expect(kit.journeys.length, "the journey child has a journey to compare").toBeGreaterThan(0);
    expect(
      await db.attempt.count({ where: { practiceSession: { kind: "journey" } } }),
    ).toBeGreaterThan(0);
    // Only the named display places were left out, and each was really there.
    expect([...stripped].sort()).toEqual(
      expect.arrayContaining([
        "mission.secondsPerQuestion",
        "overview.N.thisWeek.minutes",
        "week.children.N.minutes",
        "reports.N.answers.N.timeTakenMs",
        "reports.N.test.minutesTaken",
      ]),
    );
    expect([...stripped].some((p) => p.endsWith("minutesTaken"))).toBe(true);
    // The one list compared without its order is really there (see UNORDERED_PATHS).
    expect(sortedPaths.size).toBeGreaterThan(0);
  });

  it("very fast answers change no educational output", async () => {
    expect(await changeTimes((_, i) => 1_000 + (i % 3) * 100)).toBeGreaterThan(0);
    const after = await outputs();
    expect(after.perChild).toEqual(before.perChild);
    expect(after.family).toEqual(before.family);
  });

  it("very slow answers change no educational output", async () => {
    expect(await changeTimes((_, i) => 170_000 - (i % 5) * 1_000)).toBeGreaterThan(0);
    const after = await outputs();
    expect(after.perChild).toEqual(before.perChild);
    expect(after.family).toEqual(before.family);
  });

  it("no recorded time at all changes no educational output", async () => {
    await db.attempt.updateMany({ data: { timeTakenMs: null } });
    await db.practiceTestAnswer.updateMany({ data: { timeTakenMs: null } });
    const after = await outputs();
    expect(after.perChild).toEqual(before.perChild);
    expect(after.family).toEqual(before.family);
  });

  it("later finish times (same day) change only the time shown to parents", async () => {
    const sast = (d: Date) => new Date(d.getTime() + 2 * 3_600_000).toISOString().slice(0, 10);
    const later = (d: Date) => new Date(d.getTime() + 3 * 60_000);
    for (const t of await db.practiceTest.findMany({ where: { completedAt: { not: null } } })) {
      if (sast(later(t.completedAt!)) !== sast(t.completedAt!)) continue;
      await db.practiceTest.update({
        where: { id: t.id },
        data: { completedAt: later(t.completedAt!) },
      });
      moved.set(later(t.completedAt!).toISOString(), t.completedAt!.toISOString());
    }
    for (const s of await db.practiceSession.findMany({ where: { completedAt: { not: null } } })) {
      if (sast(later(s.completedAt!)) !== sast(s.completedAt!)) continue;
      await db.practiceSession.update({
        where: { id: s.id },
        data: { completedAt: later(s.completedAt!) },
      });
      moved.set(later(s.completedAt!).toISOString(), s.completedAt!.toISOString());
    }
    expect(moved.size).toBeGreaterThan(0);
    const after = await outputs();
    // A moved finish time may be shown back as it is ("completed at", "learnt at", "since");
    // put back, everything must be identical. A shown duration is display only (stripped).
    expect(withoutEcho(after.perChild)).toEqual(withoutEcho(before.perChild));
    expect(withoutEcho(after.family)).toEqual(withoutEcho(before.family));
  });

  it("only the mission's pace follows the answer times; the mission's inputs do not", async () => {
    await changeTimes(() => 30_000);
    const quick = await outputs();
    await changeTimes(() => 110_000);
    const slow = await outputs();
    // The pace differs...
    const kid = Object.keys(quick.pace).find((k) => quick.pace[k] !== slow.pace[k]);
    expect(kid, "some demo child's pace should follow the times").toBeDefined();
    // ...and nothing else in the mission's inputs or any other output does. (The steps that fit
    // the day can differ: src/missions/plan.test.ts, open question 318.)
    expect(slow.perChild).toEqual(quick.perChild);
  });

  it("the comparison would catch a change (sabotage: a changed practice answer is seen)", async () => {
    const one = await db.attempt.findFirstOrThrow({ orderBy: { answeredAt: "asc" } });
    await db.attempt.update({ where: { id: one.id }, data: { isCorrect: !one.isCorrect } });
    try {
      const after = await outputs();
      expect(after.perChild).not.toEqual(before.perChild);
    } finally {
      await db.attempt.update({ where: { id: one.id }, data: { isCorrect: one.isCorrect } });
    }
  });

  it("the comparison would catch a change (sabotage: a changed test answer is seen)", async () => {
    const one = await db.practiceTestAnswer.findFirstOrThrow({ where: { markedBy: "app" } });
    const key = { practiceTestId: one.practiceTestId, questionIndex: one.questionIndex };
    const flip = { isCorrect: !one.isCorrect, marksAwarded: one.isCorrect ? 0 : one.marks };
    await db.practiceTestAnswer.updateMany({ where: key, data: flip });
    try {
      const after = await outputs();
      expect(after.perChild).not.toEqual(before.perChild);
    } finally {
      await db.practiceTestAnswer.updateMany({
        where: key,
        data: { isCorrect: one.isCorrect, marksAwarded: one.marksAwarded },
      });
    }
  });
});
