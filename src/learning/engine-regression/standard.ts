/**
 * THE CROSS-VERSION EDUCATIONAL REGRESSION STANDARD (founder decision FD-0069, 22 December 2026;
 * docs/standards/engine-regression-standard.md). The same approved-behaviour assertions run for
 * every engine version in ENGINE_VERSIONS, on the same made-up children, as a paying family would
 * see the app: reset, seed, the founder approval batch, drafts off.
 *
 * Rules of the standard:
 *   - A version may become the default only when every assertion here passes for it and the
 *     founder approves. The default version runs in the db project (it gates `npm run ci`); the
 *     others run in the `engine-regression` project until they pass and are approved.
 *   - Adding a version means adding it to ENGINE_VERSIONS. An assertion is never removed or
 *     loosened to let a version pass: fix the engine.
 *
 * Simulated children only. Nothing here is evidence that the app helps real children learn.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { founderApproveTestEnvironment } from "@/curriculum/approval";
import { setClassTopic } from "@/lib/class-topics";
import { daysBetween, todayInSA } from "@/lib/calendar";
import { giveAccountConsent } from "@/lib/consent";
import { resetConfigForTests } from "@/lib/config";
import { createChild } from "@/lib/learners";
import { fractionsBrain } from "@/learning/fractions-brain";
import { parentLearningInsights } from "@/lib/mobile-parent-insights";
import type { Level } from "@/learning/brain";
import { earlierVerdict, RULES, type EvidenceAttempt } from "@/diagnosis/evidence";
import { checkupMixUps, checkupSkillGap } from "@/diagnosis/report";
import { questionCouldShow } from "@/diagnosis/could-show";
import {
  CONFIRMED,
  claimProblems,
  memoryProblems,
  parentClaimProblems,
  wholeSkillProblems,
  type ClaimAnswer,
  type MemorySitting,
  type ParentClaimView,
} from "./corrected-checks";
import { decisionMoments, type ChronologyRow } from "./chronology";
import { EVIDENCE_KINDS } from "@/diagnosis/checkup";
import diagnostics from "../../../data/diagnostics/grade6_fractions.json";
import { repeatable, stableOrder } from "./__fixtures__/repeatable";
import {
  syntheticChildren,
  type Child,
  type Profile,
} from "../../../scripts/test-environment/synthetic-child";

/** Every engine version the standard covers, oldest first. Add new versions; never remove. */
export const ENGINE_VERSIONS = [
  {
    version: "v4.3",
    env: { RETEACH_V44: "false", TEACHING_V45: "false", B51_SLICE1: "false", B51_JOINED: "false" },
  },
  {
    version: "v4.4",
    env: { RETEACH_V44: "true", TEACHING_V45: "false", B51_SLICE1: "false", B51_JOINED: "false" },
  },
  {
    version: "v4.5",
    env: { RETEACH_V44: "true", TEACHING_V45: "true", B51_SLICE1: "false", B51_JOINED: "false" },
  },
  // A-B51-3 step 10 (founder approval, 25 December 2026): issue #51's first slice. Off by default;
  // config refuses it with RETEACH_V44. Runs the same assertions as every other version.
  {
    version: "v4.3-b51",
    env: { RETEACH_V44: "false", TEACHING_V45: "false", B51_SLICE1: "true", B51_JOINED: "false" },
  },
  // WP05 (#51): the one consolidated line. Off everywhere; held to every check "v4.3-b51" is.
  {
    version: "v4.3-b51-joined",
    env: { RETEACH_V44: "false", TEACHING_V45: "false", B51_SLICE1: "true", B51_JOINED: "true" },
  },
] as const;
export type EngineVersion = (typeof ENGINE_VERSIONS)[number]["version"];

/** The default engine (FD-0069: v4.3). It runs in the db project and gates `npm run ci`. */
export const DEFAULT_ENGINE: EngineVersion = "v4.3";

/** The lines of issue #51: approved D3 and D5 checks run for exactly these. */
export const B51_LINES = ["v4.3-b51", "v4.3-b51-joined"] as const satisfies EngineVersion[];
export const isB51Line = (version: string) => (B51_LINES as readonly string[]).includes(version);

/** The engine version a config runs for new journeys (v4.5 needs v4.4: FD-0067 correction c). */
/** "v4.3-b51-transfer" (B51_TRANSFER) runs the same assertions as "v4.3-b51": the same Brain, with
 * the transfer check added. It has no name of its own here, so it can only be held to more. */
export const versionOf = (c: {
  reteachV44: boolean;
  teachingV45: boolean;
  b51Slice1?: boolean;
  b51Joined?: boolean;
}): EngineVersion =>
  c.b51Slice1
    ? c.b51Joined
      ? "v4.3-b51-joined"
      : "v4.3-b51"
    : c.reteachV44
      ? c.teachingV45
        ? "v4.5"
        : "v4.4"
      : "v4.3";

/** The made-up children (the guided Grade 6 fractions personas). */
export const PERSONAS: Profile[] = [
  // One mix-up that a lesson on adding and subtracting fixes.
  { name: "Sipho", gap: { ADDS_TOPS_AND_BOTTOMS: ["FR6-ADDSUB"] } },
  // A missing earlier idea (equivalent fractions) behind the adding trouble.
  {
    name: "Lerato",
    gap: {
      EQUIV_CHANGES_ONE_PART: ["FR6-EQUIV"],
      NO_COMMON_DENOMINATOR: ["FR6-EQUIV", "FR6-ADDSUB"],
    },
  },
  // A mix-up the app's teaching does not fix: a grown-up should be called in.
  { name: "Marike", gap: { WHOLE_NUMBER_THINKING: null } },
  // The heads-up child: the same mix-up, which only a different picture (scene FR-009) clears.
  { name: "Thando", gap: { WHOLE_NUMBER_THINKING: ["FR-009"] } },
  // FD-0067 point 3b: Lerato's missing earlier idea, which the equivalent-fractions lesson fixes,
  // plus an adding mix-up that nothing in the app fixes. She passes the earlier, easier skill
  // alone while her adding answers stay wrong.
  {
    name: "Lerato-B",
    gap: {
      EQUIV_CHANGES_ONE_PART: ["FR6-EQUIV"],
      NO_COMMON_DENOMINATOR: ["FR6-EQUIV", "FR6-ADDSUB"],
      ADDS_TOPS_AND_BOTTOMS: null,
    },
  },
  // A plain skill gap: wrong on comparing fractions, with no mix-up behind it (no wrong answer
  // she gives is one a mix-up code names). Her journeys must never carry a mix-up (F10).
  { name: "Ayo", gap: {}, noCode: ["FR6-COMPARE"] },
  // Coverage for "right answers only on an earlier skill never lift the bad-day stop" (founder,
  // 23 December 2026): Marike's mix-up, cleared by the FR6-EQUIV lesson the tutor gives her after
  // her look-back at FR5-COMPARE (the earlier skill of FR6-COMPARE in grade6_fractions.json;
  // FR6-EQUIV is not an earlier skill of it). Her first practice has nothing right; later
  // sittings on comparing go right, so the stop is lifted (by right FR6-COMPARE answers) and
  // practice comes again, in both tie orders.
  { name: "Naledi", gap: { WHOLE_NUMBER_THINKING: ["FR6-EQUIV"] } },
  // Round 4, F1: Sipho's mix-up, fixed by the adding lesson, but still wrong straight after each
  // explanation; then right with the planned help (an example, then a hint she takes) and then
  // alone. So a journey that claims "can do it alone" also holds helped answers.
  { name: "Kagiso", gap: { ADDS_TOPS_AND_BOTTOMS: ["FR6-ADDSUB"] }, helpFirst: ["FR6-ADDSUB"] },
];

/** The children a grown-up must be called in for (FD-0067 points 4, 5 and 7). */
export const REFERRED = ["Marike", "Thando"];
/** The children whose evidence shows a missing earlier idea: each must get a look-back. */
const LOOK_BACK = ["Lerato", "Marike", "Thando", "Lerato-B", "Naledi"];

const START = new Date("2027-03-01T07:00:00Z");
/**
 * Long enough to see past the rest: under v4.3 a grown-up is called in on about day 19, so the
 * rest ends on about day 33 (the restart test asserts that the run reaches past it).
 */
export const SIMULATED_DAYS = 45;
/** The approved rest after a grown-up is called in (days). */
const REST_DAYS = 14;
/** Every teaching sitting: a journey sitting, a lesson, practice, guided, independent, retest. */
const SITTING = /: (teaching \(|lesson |practice |guided |independent |retest )/;
/** A reassessment of a skill alone (a lesson or guided practice never counts). */
const REASSESS = /: (independent|retest) /;
/** Decisions that claim independent evidence (FD-0067 point 8: rules unchanged). */
const INDEPENDENT_KINDS = [
  "independent_confirmed",
  "remembered",
  "alone_while_practising",
  "late_check_passed",
  "transfer_shown",
];
/** Decisions that claim progress in the journey's own skill (what 3b protects). */
const PROGRESS_KINDS = [...INDEPENDENT_KINDS, "explanation_worked", "b_helped"];
const HOUR = 3_600_000;

const lines = (log: string[], re: RegExp) => log.filter((l) => re.test(l));
const dayOf = (l: string) => Number(/^day (\d+):/.exec(l)![1]);
const skillOf = (l: string) => /(FR\d-[A-Z]+)/.exec(l.replace(/\(look_back[^)]*\)/, ""))?.[1];
const calendarDay = (d: Date) => daysBetween(todayInSA(START), todayInSA(d)) + 1;
/**
 * When a log line's activity started: the driver does a day's activities at hours 0, 1, 2 of
 * that day (synthetic-child.ts `live`), so the line's place in its day gives its time.
 */
const timeOf = (log: string[], i: number) => {
  const d = dayOf(log[i]);
  const k = log.slice(0, i).filter((l) => dayOf(l) === d).length;
  return START.getTime() + (d - 1) * 86_400_000 + k * HOUR;
};

/** One first try at a question, as stored. */
export type Answer = {
  id: string;
  at: Date;
  sessionKind: string;
  skill: string | null;
  correct: boolean;
  /** The mix-up the answer may show (wrong answers only). */
  mixUp: string | null;
  hint: boolean;
  example: boolean;
  /** The child said "I'm not sure" (not right, no mix-up code). Round 5, N1. */
  notSure: boolean;
  /** The question's kind (conceptual, procedural, application, ...). Round 5 closeout, F3. */
  category: string | null;
  journeyId: string | null;
  /** The journey plan's purpose for this question (journey sittings only). */
  purpose: string | null;
  /** The journey plan said a hint or an example came before it (journey sittings only). */
  planHelped: boolean;
  /** An extra-practice sitting (the "practice" line), not a teaching sitting. */
  extra: boolean;
  /** The question's form (its generator), as the engine counts forms. */
  form: string | null;
  /** The mix-ups this exact question could show (its predicted wrong answers). */
  couldShow: string[];
  /** The exact question asked (its generator and numbers): fresh items are distinct ones. */
  item: string;
  /** The sitting (practice session record) it was answered in. */
  sitting: string;
  /** Its place in that sitting (`Attempt.questionIndex`): orders one sitting's answers. */
  questionIndex: number;
};

export type Journey = {
  id: string;
  skill: string;
  rulesVersion: string;
  stepBackSkill: string | null;
  basis: string;
  mixUp: string | null;
  events: unknown;
  decisions: { kind: string; evidence: number[]; independentOnly: boolean; decidedOn: Date }[];
  /** The stored row itself, decisions included (OQ333: replayed by chronology.ts). */
  record: ChronologyRow;
};

export type Run = {
  logs: Map<string, string[]>;
  journeys: Map<string, Journey[]>;
  /** Per journey, every sitting in order: its calendar day, whether it held memory-check
   * ("later-check") questions, and whether it showed a teaching scene. */
  memory: Map<string, { journeyId: string; sittings: MemorySitting[] }[]>;
  answers: Map<string, Answer[]>;
  /** The Brain's level history per target skill, at the end of the run. */
  levels: Map<string, Map<string, Level[]>>;
  /**
   * What the check-up evidence reads at the end of the run (round 4, F2): the mix-ups rated
   * "likely" on the topic, and the FR6-COMPARE observation (`checkupSkillGap`).
   */
  observed: Map<string, { likely: string[]; compareState: string; compareLikely: string[] }>;
  /**
   * FR6-ADDSUB as the REAL parent projection shows it at the end of the run (parentLearningInsights,
   * the family-scoped door the parent pages' facts come from): read after every child's month,
   * so reading it cannot change any month (OQ316 closeout, ChatGPT #51 comment 8041233068, item 2).
   */
  parent: Map<string, ParentClaimView>;
};

/** One engine version's month for every persona, drafts off, founder approval applied. */
/**
 * The two fixed orders a run uses for rows the database may return in any order (ties included):
 * every assertion must hold for both (F1: never rely on one lucky order).
 */
export const ORDERS = ["asc", "desc"] as const;
export type Order = (typeof ORDERS)[number];

/**
 * The question-selection scenarios (founder condition 6, open question 316, 24 December 2026).
 * The engine seeds each journey's question choice from the journey's record id, and the test kit
 * makes ids from this seed (repeatable.ts). Each seed is one fixed, repeatable selection; every
 * check runs under each, so the standard cannot pass by one favourable selection. The seeds were
 * fixed before any run with them: the original seed and the next two integers. None was chosen
 * for its result, and none may be swapped for a more favourable one.
 */
export const SEEDS = [20270301, 20270302, 20270303] as const;
export type Seed = (typeof SEEDS)[number];

export async function runVersion(
  env: Record<string, string>,
  order: Order,
  seed: Seed,
  setupNoise = 0,
): Promise<Run> {
  // Repeatable runs (F1): new record ids and Math.random come from a fixed seed, so the same
  // engine gives the same month on any freshly reset database (see repeatable.ts).
  const restore = repeatable(seed);
  try {
    return await runVersionOnce(env, order, restore.restart, setupNoise);
  } finally {
    restore();
  }
}

async function runVersionOnce(
  env: Record<string, string>,
  order: Order,
  afterSetup: () => void,
  setupNoise: number,
): Promise<Run> {
  const db = stableOrder(testDb(), order);
  Object.assign(process.env, { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "false" }, env);
  resetConfigForTests();
  await resetDb(db);
  await seedCurriculum(db);
  await founderApproveTestEnvironment(db, {
    TEST_ENVIRONMENT: "temporary",
    DATABASE_URL: process.env.TEST_DATABASE_URL,
  });
  // Unrelated rows written during setup (the independence check only): the month must not
  // change, whatever else setup wrote (founder condition 1, open question 316).
  for (let i = 0; i < setupNoise; i++)
    await db.auditLog.create({
      data: { actorType: "system", action: "test.setup_noise", metadata: { i } },
    });
  // The month must not depend on how many rows setup wrote (content held or approved).
  afterSetup();
  const { live } = syntheticChildren(db, START, { allowDraftContent: false });
  const run: Run = {
    logs: new Map(),
    journeys: new Map(),
    memory: new Map(),
    answers: new Map(),
    levels: new Map(),
    observed: new Map(),
    parent: new Map(),
  };
  /** Each child's parent and record ids, for the parent projection after every month. */
  const families: { name: string; parentId: string; childId: string }[] = [];
  const codes = new Map(
    (await db.diagnosticSkill.findMany({ select: { id: true, code: true } })).map((k) => [
      k.id,
      k.code,
    ]),
  );
  for (const [n, p] of PERSONAS.entries()) {
    const parent = await db.user.create({
      data: { email: `standard-${n}@example.com`, emailVerified: true },
    });
    await giveAccountConsent(db, parent.id);
    const child = await createChild(db, parent.id, {
      nickname: p.name,
      gradeNumber: 6,
      avatarKey: "lion",
      pin: "1234",
      consent: true,
    });
    const fractions = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: "FR6-ADDSUB" },
      orderBy: { createdAt: "desc" },
      select: { topicId: true },
    });
    const marked = await setClassTopic(db, child.id, fractions.topicId, {
      gradeNumber: 6,
      allowDraftContent: false,
    });
    if (!marked) throw new Error("the approved fractions topic could not be the class topic");
    const learner = await db.learnerProfile.findUniqueOrThrow({
      where: { id: child.id },
      select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
    });
    const c: Child = {
      ...p,
      learner,
      taught: new Set(),
      headsUp: new Set(),
      newPictures: new Set(),
      withHelp: new Set(),
      log: [],
      parentId: parent.id,
    };
    run.logs.set(p.name, await live(c, SIMULATED_DAYS));
    families.push({ name: p.name, parentId: parent.id, childId: child.id });
    const journeys = await db.skillJourney.findMany({
      where: { learnerProfileId: learner.id },
      include: { decisions: { orderBy: { seq: "asc" } } },
    });
    run.journeys.set(
      p.name,
      journeys.map((j) => ({
        id: j.id,
        skill: codes.get(j.skillId)!,
        rulesVersion: j.rulesVersion,
        stepBackSkill: j.stepBackSkill,
        basis: j.basis,
        mixUp: j.mixUp,
        events: j.events,
        decisions: j.decisions,
        record: j,
      })),
    );
    const attempts = await db.attempt.findMany({
      where: { learnerProfileId: learner.id },
      orderBy: [{ answeredAt: "asc" }, { questionIndex: "asc" }],
      select: {
        id: true,
        answeredAt: true,
        skillId: true,
        isCorrect: true,
        misconceptionCode: true,
        hintShown: true,
        notSure: true,
        category: true,
        exampleShown: true,
        questionIndex: true,
        skillJourneyId: true,
        shown: true,
        practiceSessionId: true,
        diagnosticItem: { select: { generatorKey: true } },
        practiceSession: { select: { kind: true, plan: true } },
      },
    });
    run.answers.set(
      p.name,
      attempts.map((a) => {
        const item =
          a.practiceSession.kind === "journey"
            ? (
                a.practiceSession.plan as {
                  items?: { purpose?: string; hintBefore?: boolean; exampleShown?: boolean }[];
                }
              ).items?.[a.questionIndex]
            : undefined;
        const extra =
          a.practiceSession.kind === "journey" &&
          (a.practiceSession.plan as { extra?: boolean } | null)?.extra === true;
        return {
          id: a.id,
          at: a.answeredAt,
          sessionKind: a.practiceSession.kind,
          skill: a.skillId ? codes.get(a.skillId)! : null,
          correct: a.isCorrect,
          mixUp: a.misconceptionCode,
          hint: a.hintShown,
          example: a.exampleShown,
          notSure: a.notSure,
          category: a.category,
          journeyId: a.skillJourneyId,
          purpose: item?.purpose ?? null,
          planHelped: !!(item?.hintBefore || item?.exampleShown),
          extra,
          form: a.diagnosticItem?.generatorKey ?? null,
          couldShow: a.diagnosticItem
            ? questionCouldShow(
                a.practiceSession.plan,
                a.questionIndex,
                a.diagnosticItem.generatorKey,
                (a.shown as { correctAnswer?: unknown } | null)?.correctAnswer,
              )
            : [],
          item: `${a.diagnosticItem?.generatorKey ?? "?"} ${JSON.stringify(
            (a.shown as { prompt?: unknown } | null)?.prompt ?? a.shown,
          )}`,
          sitting: a.practiceSessionId,
          questionIndex: a.questionIndex,
        };
      }),
    );
    const compare = await checkupSkillGap(db, learner.id, fractions.topicId, "FR6-COMPARE");
    run.observed.set(p.name, {
      likely: (await checkupMixUps(db, learner.id, fractions.topicId))
        .filter((f) => f.status === "likely")
        .map((f) => f.code),
      compareState: compare.evidence.state,
      compareLikely: compare.likely,
    });
    const brain = await fractionsBrain(db, learner, fractions.topicId, {
      allowDraftContent: false,
      now: new Date(START.getTime() + SIMULATED_DAYS * 86_400_000),
    });
    run.levels.set(
      p.name,
      new Map(
        (brain?.skills ?? []).map((k) => [
          k.code,
          [...k.understanding.history.map((h) => h.level), k.understanding.level],
        ]),
      ),
    );
    const sittings = await db.practiceSession.findMany({
      where: { learnerProfileId: learner.id, kind: "journey" },
      orderBy: [{ startedAt: "asc" }, { id: "asc" }],
    });
    run.memory.set(
      p.name,
      journeys.map((j) => ({
        journeyId: j.id,
        sittings: sittings
          .map((x) => ({
            plan: x.plan as { journeyId: string; scene?: unknown; items: { purpose: string }[] },
            at: x.startedAt,
            id: x.id,
            completed: x.completedAt !== null,
          }))
          .filter((x) => x.plan.journeyId === j.id)
          .map((x) => ({
            id: x.id,
            day: calendarDay(x.at),
            laterCheck: x.plan.items.some((i) => i.purpose === "later-check"),
            scene: !!x.plan.scene,
            completed: x.completed,
          })),
      })),
    );
  }
  // The real parent projection, read only now: every month is already over.
  const words = new Map(
    (
      await db.misconception.findMany({ select: { code: true, parentText: true, status: true } })
    ).map((m) => [m.code, { parentText: m.parentText, status: m.status as string }]),
  );
  const end = new Date(START.getTime() + SIMULATED_DAYS * 86_400_000);
  for (const f of families) {
    const v = await parentLearningInsights(db, f.parentId, f.childId, {
      allowDraftContent: false,
      teachingEngine: true,
      now: end,
    });
    if (!v) throw new Error(`the parent projection did not find ${f.name}`);
    const skill = v.learningBrain
      .flatMap((t) => t.skills)
      .find((k) => codes.get(k.skillId) === "FR6-ADDSUB");
    run.parent.set(f.name, {
      journeys: v.journeys.filter((j) => j.skillCode === "FR6-ADDSUB"),
      level: skill?.understanding.level ?? null,
      words,
    });
  }
  return run;
}

/**
 * The earlier (prerequisite) skills of a skill for one child: the skill map's links (`earlier`
 * and `learnAfter`), the step-back skill of the child's journeys on it, and every skill the tutor
 * looked back at for this child (Lerato's look-back finds FR6-EQUIV).
 */
const earlierSkillsOf = (log: string[], skill: string, journeys: Journey[]) => {
  const k = diagnostics.skills.find((x) => x.code === skill);
  return new Set([
    ...(k?.earlier ?? []),
    ...(k?.learnAfter ?? []),
    ...journeys.filter((j) => j.skill === skill && j.stepBackSkill).map((j) => j.stepBackSkill!),
    ...lines(log, /look_back /).flatMap(
      (l) => /look_back ([A-Z0-9+-]+)\)/.exec(l)?.[1].split("+") ?? [],
    ),
  ]);
};

/** Referrals ("-> grown-up") in a log, with their skill and day. */
const referrals = (log: string[]) =>
  lines(log, /-> grown-up/).map((l) => ({ line: l, day: dayOf(l), skill: skillOf(l)! }));

/**
 * The approved behaviours, one test each, for one engine version. Each assertion is the same for
 * every version.
 */
/**
 * The two rows approved D3 replaces, for the #51 lines ONLY (B51_LINES; founder approval, 25 December 2026):
 * its own D3 checks run instead (b51-d3-d5.ts, in b51-slice1.engine-regression.test.ts; the
 * guard in b51-slice1.db.test.ts keeps them there). Every other version keeps both rows.
 */
export const D3_SUPERSEDED: readonly string[] = [
  `after a grown-up is called in, the skill rests ${REST_DAYS} days, whatever the journey type`,
  "no automatic restart of the same unsuccessful cycle after the rest",
];
const supersededFor = (version: EngineVersion, title: string) =>
  isB51Line(version) && D3_SUPERSEDED.includes(title);

/** Every check of the standard, by its test name, in order (the suite asserts this list). */
export const checkTitles = (version: EngineVersion) =>
  allTitles(version).filter((t) => !supersededFor(version, t));
const allTitles = (version: EngineVersion) => [
  `runs ${version} for every new journey`,
  "every journey's mix-up is one the child really shows; a skill gap is never recorded as a mix-up",
  "no answer before answering, and no refused step (the driver checks every screen)",
  "the earlier idea is taught first (Lerato: equivalent fractions before more adding, then adding works)",
  "no grown-up is called in before the earlier idea is taught, checked, and the original skill reassessed (FD-0067 3a)",
  "a mix-up journey with no earlier-skill gap gets targeted teaching and a meaningful reassessment of the main skill alone before any grown-up is called in (FD-0072)",
  "right answers only on an earlier skill never lift the bad-day stop (FD-0067 3b)",
  "the bad-day stop holds: never practice again straight after one with nothing right; one practice a day",
  `after a grown-up is called in, the skill rests ${REST_DAYS} days, whatever the journey type`,
  "no automatic restart of the same unsuccessful cycle after the rest",
  "the parent's heads-up comes before, and separately from, every request for a grown-up",
  "Sipho: no grown-up is called in, and he can do it alone by the end",
  "success on the earlier, easier skill never counts as improvement in the target skill (FD-0067 3b)",
  "supported or helped answers never become independent evidence (FD-0067 point 8)",
  "memory checks follow the approved schedule from each 'can do it alone' (day 7; day 21 only after a passed first; catch-ups never memory), never with a scene",
];

/** One scenario of the standard: a question-selection seed and a tie order. */
export type Scenario = `${Seed} ${Order}`;
export const SCENARIOS: readonly Scenario[] = SEEDS.flatMap((seed) =>
  ORDERS.map((order) => `${seed} ${order}` as Scenario),
);

/**
 * The checks the DEFAULT engine (v4.3) genuinely fails today (founder, Option A, 23 December
 * 2026; open question 316, Option A, 24 December 2026; docs/review/oq316/). Each is a mandatory
 * #51 release blocker. An exception is as narrow as the evidence: `fails` names the scenarios
 * (seed and tie order) where the check fails, and in each the children it fails for.
 *
 * - The known-defect file (default-known-defects.engine-regression.test.ts, outside the CI gate)
 *   runs each listed check UNCHANGED, for every child, in exactly those scenarios; they are
 *   expected to fail until #51 fixes them.
 * - The CI gate runs every check in every other scenario unchanged, and in a listed scenario
 *   runs the same check for every child except the listed ones (a "v4.3 baseline" variant), so
 *   the other children stay covered.
 *
 * The guard test (known-defects-guard.db.test.ts) pins this exact list: changing it means
 * changing the guard, in review.
 */
export const V43_KNOWN_DEFECTS = [
  {
    name: "no grown-up is called in before the earlier idea is taught, checked, and the original skill reassessed (FD-0067 3a)",
    issue: "#51",
    note: "mandatory #51 release blocker: Lerato-B is referred before the original skill is reassessed after the earlier idea",
    verdict: "confirmed",
    fails: {
      "20270302 asc": ["Lerato-B"],
      "20270302 desc": ["Lerato-B"],
      "20270303 asc": ["Lerato-B"],
      "20270303 desc": ["Lerato-B"],
    },
  },
  {
    name: "the bad-day stop holds: never practice again straight after one with nothing right; one practice a day",
    issue: "#51",
    note: "mandatory #51 release blocker: Lerato-B (ties desc) practises again and again with nothing right (F5): practiceToday lifts the stop on right answers from any sitting on the skill, including her other journey's; which journey supplies practice depends on row order",
    verdict: "confirmed",
    fails: {
      "20270301 desc": ["Lerato-B"],
      "20270302 desc": ["Lerato-B"],
      "20270303 desc": ["Lerato-B"],
    },
  },
  {
    name: "after a grown-up is called in, the skill rests 14 days, whatever the journey type",
    issue: "#51",
    note: "mandatory #51 release blocker: Lerato-B practises the skill during the 14-day rest: the practice route (tutor.ts practice branch, sitting.ts startExtraPractice) ignores grownUpPause, and her second open FR6-ADDSUB journey keeps offering it. A due memory check also bypasses the rest (tutor.ts, before grownUpPause): whether the rest should hold memory checks is open question 323 (OQ 316, independent review 24 December 2026)",
    verdict: "confirmed",
    fails: {
      "20270301 asc": ["Lerato-B"],
      "20270301 desc": ["Lerato-B"],
      "20270303 asc": ["Lerato-B"],
      "20270303 desc": ["Lerato-B"],
    },
  },
  {
    name: "no automatic restart of the same unsuccessful cycle after the rest",
    issue: "#51",
    note: "mandatory #51 release blocker: Marike, Thando and Lerato-B restart the same cycle after the rest (F6)",
    verdict: "confirmed",
    fails: Object.fromEntries(
      ["20270301", "20270302", "20270303"].flatMap((seed) =>
        ["asc", "desc"].map((order) => [`${seed} ${order}`, ["Marike", "Thando", "Lerato-B"]]),
      ),
    ) as Partial<Record<Scenario, readonly string[]>>,
  },
  {
    name: "the parent's heads-up comes before, and separately from, every request for a grown-up",
    issue: "#51",
    note: "mandatory #51 release blocker: Lerato-B's second referral has no heads-up of its own",
    verdict: "confirmed",
    fails: {
      "20270302 asc": ["Lerato-B"],
      "20270302 desc": ["Lerato-B"],
      "20270303 asc": ["Lerato-B"],
      "20270303 desc": ["Lerato-B"],
    },
  },
] as const satisfies readonly {
  name: string;
  issue: string;
  note: string;
  /**
   * "confirmed": an independent review found a genuine engine defect. "unconfirmed": the check
   * still fails and is kept unchanged, but the review found it may be stricter than the rule.
   */
  verdict: "confirmed" | "unconfirmed";
  fails: Partial<Record<Scenario, readonly string[]>>;
}[];

/**
 * The scenarios in which Lerato-B's FR6-ADDSUB journey makes a "can do it alone" claim under the
 * DEFAULT engine (v4.3; applied to no other version), as observed (OQ316 closeout round 2, B1): seed 20270301 in both tie orders, not seeds 20270302 or
 * 20270303. The parent witness runs in claim mode exactly there and in no-claim mode elsewhere.
 * Observed facts, not targets: a change here needs review, like the known-defect list.
 */
export const LERATO_B_CLAIMS: Record<Scenario, boolean> = {
  "20270301 asc": true,
  "20270301 desc": true,
  "20270302 asc": false,
  "20270302 desc": false,
  "20270303 asc": false,
  "20270303 desc": false,
};

/** The children a known defect fails for in one scenario (none: the check gates CI unchanged). */
export const knownDefectChildren = (name: string, scenario: Scenario): readonly string[] =>
  (
    V43_KNOWN_DEFECTS.find((d) => d.name === name)?.fails as
      Partial<Record<Scenario, readonly string[]>> | undefined
  )?.[scenario] ?? [];

/** The title of a known defect's gate variant in one scenario (every child except the listed). */
export const baselineVariantTitle = (name: string, children: readonly string[]) =>
  `v4.3 baseline: ${name}, for every child except ${children.join(", ")} (a known defect for them in this scenario)`;

export const V43_KNOWN_DEFECT_NAMES: readonly string[] = V43_KNOWN_DEFECTS.map((d) => d.name);

/**
 * The fifth mandatory #51 release blocker (founder, FD-0073, 23 December 2026): a separate test
 * file, moved unchanged out of the db project into the engine-regression project. A fresh
 * independent review confirmed a genuine v4.3 defect: tutor.ts `practiceToday` lifts the bad-day
 * stop on the sitting's `correctCount`, whatever the skill of each right answer. Latent on v4.3's
 * normal path for earlier-skill questions (v4.3 never puts FR5 questions in FR6 journey
 * sittings); v4.4 and v4.5 can expose similar behaviour naturally. The guard pins it.
 */
export const V43_KNOWN_DEFECT_FILES = [
  {
    file: "src/learning/engine/bad-day-earlier-skill.engine-regression.test.ts",
    tests: [
      "FD-0072 A, engine v4.3 (the default), drafts off, ties asc > right answers on the earlier skill alone never lift the bad-day stop on the main skill",
      "FD-0072 A, engine v4.3 (the default), drafts off, ties desc > right answers on the earlier skill alone never lift the bad-day stop on the main skill",
    ],
    issue: "#51",
    note: "mandatory #51 release blocker: right answers on an earlier skill alone (FR5-COMPARE) lift the bad-day stop on FR6-COMPARE, both tie orders (constructed sitting; the positive control passes)",
  },
] as const;

/**
 * Gate-only checks for the parts of the known-defect checks that v4.3 passes in both tie orders
 * (round 4, F3), so moving a known defect out of the gate loses no passing coverage. They run in
 * the db project only (`baseline: true`); the known-defect checks themselves are unchanged.
 */
export const V43_BASELINE_CHECKS = [
  "v4.3 baseline: Marike and Thando each get a heads-up before their first request for a grown-up",
  "v4.3 baseline: at most one practice a day, for every child",
  "v4.3 baseline: every child whose evidence shows a missing earlier idea gets a look-back",
  "v4.3 baseline: at most one practice with nothing right, for every child except Lerato-B in the descending order (where her bad-day stop, a known defect, fails)",
] as const;

/**
 * Children left out of the "at most one practice with nothing right" baseline, per tie order
 * (round 5, N2; closeout F6): only in the order where the known-defect check "the bad-day stop
 * holds" fails for them. Lerato-B passes it in the ascending order, so she stays covered there.
 */
export const BAD_DAY_DEFECT_CHILDREN: Record<Order, readonly string[]> = {
  asc: [],
  desc: ["Lerato-B"],
};

/** Which checks a suite runs: all, only some, or all but some (by test name), and the baseline. */
export type Selection = {
  only?: readonly string[];
  except?: readonly string[];
  /**
   * Under the default engine: "gate" runs every check, except that a known defect runs, in its
   * listed scenarios, for the other children only; "known" runs only the known defects, unchanged,
   * in their listed scenarios.
   */
  knownDefects?: "gate" | "known";
  /** Also run V43_BASELINE_CHECKS (the gate under the default engine). */
  baseline?: boolean;
};

export function engineStandardSuite(version: EngineVersion, select: Selection = {}) {
  const titles = checkTitles(version);
  const unknown = [...(select.only ?? []), ...(select.except ?? [])].filter(
    (n) => !titles.includes(n),
  );
  if (unknown.length) throw new Error(`not checks of the standard: ${unknown.join(" | ")}`);
  if ((select.baseline || select.knownDefects) && version !== DEFAULT_ENGINE)
    throw new Error(
      "the v4.3 baseline and known-defect selections run under the default engine only",
    );
  for (const seed of SEEDS)
    for (const order of ORDERS) engineStandardOrder(version, order, seed, select);
}

/** The checks a selection runs (the guard test reads this). */
export const selectedChecks = (version: EngineVersion, select: Selection = {}) =>
  checkTitles(version).filter(
    (t) => (!select.only || select.only.includes(t)) && !select.except?.includes(t),
  );

function engineStandardOrder(version: EngineVersion, order: Order, seed: Seed, select: Selection) {
  const registered: string[] = [];
  const chosen = selectedChecks(version, select);
  const scenario: Scenario = `${seed} ${order}`;
  /**
   * One check: always listed (so the list cannot drift), run only when selected. `fn` checks the
   * children it is given; a full run gives it every child (`full`), the gate's variant for a
   * known defect every child but the ones it fails for.
   */
  const check = (title: string, fn: (kids: readonly Profile[], full: boolean) => void) => {
    if (supersededFor(version, title)) return;
    registered.push(title);
    if (!chosen.includes(title)) return;
    const known = knownDefectChildren(title, scenario);
    if (select.knownDefects === "known") {
      if (known.length) it(title, () => fn(PERSONAS, true));
    } else if (select.knownDefects === "gate" && known.length) {
      const others = PERSONAS.filter((p) => !known.includes(p.name));
      it(baselineVariantTitle(title, known), () => fn(others, false));
    } else it(title, () => fn(PERSONAS, true));
  };
  const baselineRegistered: string[] = [];
  /** A gate-only baseline check (V43_BASELINE_CHECKS): run only with `baseline: true`. */
  const baseline = (title: string, fn: () => void) => {
    baselineRegistered.push(title);
    if (select.baseline) it(title, fn);
  };
  const engine = ENGINE_VERSIONS.find((e) => e.version === version)!;
  describe(`engine regression standard: ${version}, ties ${order}, selection seed ${seed} (drafts off, founder approval applied)`, () => {
    let run: Run;
    beforeAll(async () => {
      run = await runVersion(engine.env, order, seed);
      if (process.env.ENGINE_STANDARD_LOG) {
        const { appendFileSync } = await import("node:fs");
        const out = [...run.logs].map(
          ([name, log]) => `${version} ${order} ${seed} ${name}\n  ${log.join("\n  ")}`,
        );
        appendFileSync(process.env.ENGINE_STANDARD_LOG, out.join("\n\n") + "\n\n");
        if (process.env.ENGINE_STANDARD_DEBUG)
          for (const [name, as] of run.answers)
            appendFileSync(
              process.env.ENGINE_STANDARD_DEBUG,
              as.map((x) => `${order} ${name} ${JSON.stringify(x)}`).join("\n") + "\n",
            );
      }
    }, 3_000_000);
    afterAll(() => {
      for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", ...Object.keys(engine.env)])
        delete process.env[k];
      resetConfigForTests();
    });
    const log = (name: string) => run.logs.get(name)!;
    const earlierSkills = (name: string, skill: string) =>
      earlierSkillsOf(log(name), skill, run.journeys.get(name)!);
    /** A child's stored answers by id. */
    const answers_ = (name: string) => new Map(run.answers.get(name)!.map((a) => [a.id, a]));
    /** A journey's answers ("ask" events), in order: decision evidence indexes into these. */
    const journeyAsks = (j: Journey) =>
      (j.events as { type: string; attemptId?: string }[]).filter((e) => e.type === "ask");

    check(`runs ${version} for every new journey`, (kids) => {
      let journeys = 0;
      for (const p of kids)
        for (const j of run.journeys.get(p.name)!) {
          expect(j.rulesVersion, p.name).toBe(version);
          journeys++;
        }
      // It happened: at least one journey started, so the version was really exercised.
      expect(journeys, "no journey started").toBeGreaterThan(0);
    });

    check(
      "every journey's mix-up is one the child really shows; a skill gap is never recorded as a mix-up",
      (kids) => {
        let checked = 0;
        for (const p of kids)
          for (const j of run.journeys.get(p.name)!) {
            checked++;
            expect(j.basis, `${p.name} ${j.skill}`).toBe(j.mixUp ? "misconception" : "skill_gap");
            if (j.mixUp) expect(Object.keys(p.gap), `${p.name} ${j.skill}`).toContain(j.mixUp);
          }
        expect(checked, "no journey started").toBeGreaterThan(0);
        // It happened (round 4, F2): the run holds a real skill-gap observation the engine read.
        // Ayo's check-up answers on comparing are not right and carry no mix-up code, at least
        // as many, on as many days, as the approved evidence rules need before they read a skill
        // at all (RULES.some: 5 answers on 2 days), and the check-up reads "needs help" with no
        // likely mix-up (as v43-drafts-off.db.test.ts does for a skill gap).
        const gapAnswers = run.answers
          .get("Ayo")!
          .filter((a) => a.sessionKind === "checkup" && a.skill === "FR6-COMPARE" && !a.correct);
        expect(
          gapAnswers.filter((a) => a.mixUp),
          "Ayo: a check-up answer carried a mix-up code",
        ).toEqual([]);
        expect(gapAnswers.length, "Ayo: too few code-free wrong answers").toBeGreaterThanOrEqual(
          RULES.some.answers,
        );
        expect(
          new Set(gapAnswers.map((a) => calendarDay(a.at))).size,
          "Ayo: code-free wrong answers on too few days",
        ).toBeGreaterThanOrEqual(RULES.some.days);
        const ayo = run.observed.get("Ayo")!;
        expect(ayo.compareState, "Ayo: the check-up does not read a skill gap").toBe("needs_help");
        expect(ayo.compareLikely, "Ayo: a likely mix-up on comparing").toEqual([]);
        expect(ayo.likely, "Ayo: a likely mix-up").toEqual([]);
        // Round 5 (N1): "I'm not sure" is allowed but is not a wrong answer she chose. At least
        // RULES.some.answers of her answers on comparing are CHOSEN code-free wrong answers, in
        // the sessions the approved evidence rules read (EVIDENCE_KINDS: check-ups and the
        // independent and retest steps). Check-ups alone cannot reach it without changing which
        // questions the product picks (documented limit).
        const chosen = run.answers
          .get("Ayo")!
          .filter(
            (a) =>
              (EVIDENCE_KINDS as readonly string[]).includes(a.sessionKind) &&
              a.skill === "FR6-COMPARE" &&
              !a.correct &&
              !a.notSure &&
              !a.mixUp,
          );
        expect(chosen.length, "Ayo: too few chosen code-free wrong answers").toBeGreaterThanOrEqual(
          RULES.some.answers,
        );
      },
    );

    check(
      "no answer before answering, and no refused step (the driver checks every screen)",
      (kids) => {
        for (const p of kids) {
          expect(lines(log(p.name), /refused/), p.name).toEqual([]);
          // It happened: every child was taught or practised, so screens were really checked.
          expect(lines(log(p.name), SITTING).length, `${p.name}: no sitting`).toBeGreaterThan(0);
        }
      },
    );

    check(
      "the earlier idea is taught first (Lerato: equivalent fractions before more adding, then adding works)",
      () => {
        const l = log("Lerato");
        const lookBack = l.findIndex((x) => /look_back/.test(x));
        const earlier = l.findIndex((x) =>
          /: (lesson|guided|teaching \([a-z_]+\)) FR6-EQUIV/.test(x),
        );
        expect(lookBack, "no look-back for an earlier idea").toBeGreaterThanOrEqual(0);
        expect(earlier, "no teaching of the earlier idea").toBeGreaterThanOrEqual(0);
        // Once the look-back has found the gap, the earlier idea comes before more adding teaching.
        const between = l
          .slice(lookBack, earlier)
          .filter((x) => SITTING.test(x) && skillOf(x) === "FR6-ADDSUB");
        expect(between, "adding was taught again before the earlier idea").toEqual([]);
        const works = l.findIndex((x) =>
          /: (retest|independent) FR6-ADDSUB (5\/5|6\/6)|FR6-ADDSUB .*-> alone/.test(x),
        );
        expect(works, "adding never worked alone").toBeGreaterThan(earlier);
      },
    );

    check(
      "no grown-up is called in before the earlier idea is taught, checked, and the original skill reassessed (FD-0067 3a)",
      (kids, full) => {
        const problems: string[] = [];
        const applies: string[] = [];
        const notApplicable: string[] = [];
        for (const p of kids) {
          const name = p.name;
          const l = log(name);
          const answers = run.answers.get(name)!;
          // A child whose evidence shows a missing earlier idea must get a look-back: never
          // skipped silently.
          if (LOOK_BACK.includes(name) && !lines(l, /look_back/).length)
            problems.push(`${name}: no look-back`);
          const first = referrals(l)[0];
          if (!first) {
            if (REFERRED.includes(name)) problems.push(`${name}: no grown-up was called in`);
            notApplicable.push(`${name}: no grown-up called in`);
            continue;
          }
          const at = l.indexOf(first.line);
          const to = timeOf(l, at);
          const earlier = earlierSkills(name, first.skill);
          // 3a applies when the evidence identified missing earlier knowledge: a look-back before
          // the request, and an earlier skill that the approved rule (evidence.ts earlierVerdict)
          // reads as "starts earlier" from the child's check-up answers alone before the request.
          const gaps = [...earlier].filter(
            (e) =>
              earlierVerdict(
                answers.filter(
                  (a) =>
                    a.sessionKind === "checkup" &&
                    a.skill === e &&
                    !a.hint &&
                    !a.example &&
                    a.at.getTime() < to,
                ) as unknown as EvidenceAttempt[],
              ) === "starts_earlier",
          );
          if (!lines(l.slice(0, at), /look_back/).length || !gaps.length) {
            notApplicable.push(`${name}: no gap found in an earlier skill of ${first.skill}`);
            continue;
          }
          applies.push(name);
          const why = `${name}: grown-up on day ${first.day} (gap: ${gaps.join(", ")})`;
          // Teaching of one of the skill's earlier skills before the request for a grown-up.
          const taught = l.findIndex(
            (x, i) => i < at && /: (lesson|guided) FR\d-/.test(x) && earlier.has(skillOf(x)!),
          );
          if (taught < 0) {
            problems.push(`${why} before the earlier idea was taught`);
            continue;
          }
          const idea = skillOf(l[taught])!;
          // That earlier skill checked alone, after its teaching and before the request.
          const checked = l.findIndex(
            (x, i) => i > taught && i < at && REASSESS.test(x) && skillOf(x) === idea,
          );
          if (checked < 0) {
            problems.push(`${why} before the earlier idea (${idea}) was checked alone`);
            continue;
          }
          // Then the ORIGINAL skill reassessed alone, after that check and before the request:
          // an independent or retest step, a check-up answer, or a journey answer whose purpose
          // is a check ("check", "later-check") given with no hint, example or help before it.
          // A lesson, guided practice or practice does not count.
          const from = timeOf(l, checked);
          const between = (a: Answer) => a.at.getTime() > from && a.at.getTime() < to;
          const steps = l
            .slice(checked + 1, at)
            .filter((x) => REASSESS.test(x) && skillOf(x) === first.skill);
          const alone = answers.filter(
            (a) =>
              a.skill === first.skill &&
              between(a) &&
              (a.sessionKind === "checkup" ||
                (a.sessionKind === "journey" &&
                  !a.extra &&
                  (a.purpose === "check" || a.purpose === "later-check") &&
                  !a.hint &&
                  !a.example &&
                  !a.planHelped)),
          );
          if (!steps.length && !alone.length)
            problems.push(
              `${why}: ${first.skill} was not reassessed alone between the check of ${idea} (day ${dayOf(l[checked])}) and the referral`,
            );
        }
        expect(problems).toEqual([]);
        // It happened: at least one child for whom 3a applies (the others are not applicable).
        // Every full run asserts it. The gate's variant that leaves out the children the check
        // fails for (a known defect) does not: there the only child it applies to is left out,
        // and the variant checks that no other child is referred too early.
        if (full)
          expect(
            applies,
            `3a applied to no child (not applicable: ${notApplicable.join("; ")})`,
          ).not.toEqual([]);
      },
    );

    check(
      "a mix-up journey with no earlier-skill gap gets targeted teaching and a meaningful reassessment of the main skill alone before any grown-up is called in (FD-0072)",
      (kids) => {
        // FD-0072 (founder, 23 December 2026, the F7 ruling): earlier-skill teaching is required
        // only where the evidence supports a prerequisite gap (the 3a check). A mix-up journey
        // with no such gap needs no prerequisite teaching, but before any referral it needs
        // targeted teaching on the mix-up AND a meaningful reassessment of the main skill alone.
        // The stopping and rest safeguards take precedence (their own checks).
        // "Meaningful": at least RULES.some (5 answers on 2 days), the least the approved
        // evidence rules (evidence.ts) need before they read a skill at all. "Alone": the
        // sessions those rules read (EVIDENCE_KINDS: check-up, independent, retest), or a
        // journey check ("check", "later-check"), with no hint, example or planned help.
        const problems: string[] = [];
        const examined: string[] = [];
        const examinedNames = new Set<string>();
        const notApplicable: string[] = [];
        for (const p of kids) {
          const name = p.name;
          const l = log(name);
          const answers = run.answers.get(name)!;
          const refs = referrals(l);
          for (const [n, r] of refs.entries()) {
            const at = l.indexOf(r.line);
            const to = timeOf(l, at);
            const since = n > 0 ? timeOf(l, l.indexOf(refs[n - 1].line)) : -Infinity;
            // In scope: no supported earlier-skill gap (3a's rule: a look-back before the
            // request and an earlier skill "starts earlier" by earlierVerdict on check-ups).
            const gaps = [...earlierSkills(name, r.skill)].filter(
              (e) =>
                earlierVerdict(
                  answers.filter(
                    (a) =>
                      a.sessionKind === "checkup" &&
                      a.skill === e &&
                      !a.hint &&
                      !a.example &&
                      a.at.getTime() < to,
                  ) as unknown as EvidenceAttempt[],
                ) === "starts_earlier",
            );
            if (lines(l.slice(0, at), /look_back/).length && gaps.length) continue;
            const why = `${name}: grown-up on day ${r.day} (${r.skill})`;
            // Closeout F4: only referrals whose journey is a mix-up (misconception) journey; a
            // referral from a skill-gap journey is reported as not applicable, with the reason.
            const onSkill = run.journeys.get(name)!.filter((j) => j.skill === r.skill);
            if (!onSkill.some((j) => j.basis === "misconception")) {
              notApplicable.push(`${why}: a skill-gap journey, not a mix-up journey`);
              continue;
            }
            const mine = onSkill.filter(
              (j) =>
                j.basis === "misconception" && !!j.mixUp && Object.keys(p.gap).includes(j.mixUp),
            );
            if (!mine.length) {
              problems.push(`${why}: no journey for a mix-up the child shows`);
              continue;
            }
            examined.push(why);
            examinedNames.add(name);
            const ids = new Set(mine.map((j) => j.id));
            // Targeted teaching: an explanation of the mix-up in its journey (the "after-explain"
            // questions follow each explanation), since any earlier referral on the skill.
            const taught = answers.filter(
              (a) =>
                !!a.journeyId &&
                ids.has(a.journeyId) &&
                a.purpose === "after-explain" &&
                a.at.getTime() > since &&
                a.at.getTime() < to,
            );
            if (!taught.length) {
              problems.push(`${why}: before any targeted teaching on the mix-up`);
              continue;
            }
            const from = taught[0].at.getTime();
            const alone = answers.filter(
              (a) =>
                a.skill === r.skill &&
                a.at.getTime() > from &&
                a.at.getTime() < to &&
                !a.hint &&
                !a.example &&
                ((EVIDENCE_KINDS as readonly string[]).includes(a.sessionKind) ||
                  (a.sessionKind === "journey" &&
                    !a.extra &&
                    !a.planHelped &&
                    (a.purpose === "check" || a.purpose === "later-check"))),
            );
            const days = new Set(alone.map((a) => calendarDay(a.at))).size;
            // Closeout F3: all of RULES.some, including the kinds of question.
            const categories = new Set(alone.map((a) => a.category)).size;
            if (
              alone.length < RULES.some.answers ||
              days < RULES.some.days ||
              categories < RULES.some.categories
            )
              problems.push(
                `${why}: ${r.skill} reassessed alone ${alone.length} times on ${days} days in ${categories} kinds of question after the teaching (needs ${RULES.some.answers} on ${RULES.some.days} in ${RULES.some.categories})`,
              );
          }
        }
        expect(problems).toEqual([]);
        // It happened: at least one referral on a mix-up journey with no earlier-skill gap.
        expect(
          examined,
          `no referral on a mix-up journey without an earlier-skill gap (not applicable: ${notApplicable.join("; ")})`,
        ).not.toEqual([]);
        // Closeout F5: under the default engine the examined set includes Marike and Thando.
        if (version === DEFAULT_ENGINE)
          expect([...examinedNames], "Marike and Thando not examined").toEqual(
            expect.arrayContaining(["Marike", "Thando"]),
          );
      },
    );

    check(
      "right answers only on an earlier skill never lift the bad-day stop (FD-0067 3b)",
      (kids) => {
        // The approved stop (tutor.ts practiceToday): after a practice with nothing right, no
        // practice on that skill until a teaching sitting on it gets something right. Here that
        // "something right" must be on the skill itself, never only on an earlier skill.
        const problems: string[] = [];
        let lifted = 0;
        for (const p of kids) {
          const l = log(p.name);
          const answers = run.answers.get(p.name)!;
          const practice = l.map((x, i) => ({ x, i })).filter(({ x }) => /: practice /.test(x));
          for (const [n, z] of practice.entries()) {
            if (!/: practice \S+ 0\//.test(z.x)) continue;
            const skill = skillOf(z.x)!;
            const next = practice.slice(n + 1).find(({ x }) => skillOf(x) === skill);
            if (!next) continue;
            lifted++;
            const from = timeOf(l, z.i);
            const until = timeOf(l, next.i);
            const right = answers.filter(
              (a) =>
                a.sessionKind === "journey" &&
                !a.extra &&
                a.correct &&
                a.at.getTime() > from &&
                a.at.getTime() < until,
            );
            if (!right.some((a) => a.skill === skill))
              problems.push(
                `${p.name}: ${next.x} after ${z.x}; right in teaching between: ${
                  [...new Set(right.map((a) => a.skill))].join(", ") || "nothing"
                }`,
              );
          }
        }
        expect(problems).toEqual([]);
        // It happened: some practice with nothing right was followed by another on its skill.
        expect(lifted, "the stop was never lifted in the run").toBeGreaterThan(0);
      },
    );

    check(
      "the bad-day stop holds: never practice again straight after one with nothing right; one practice a day",
      (kids) => {
        const problems: string[] = [];
        let badDays = 0;
        for (const p of kids) {
          const l = log(p.name);
          const practiceDays = lines(l, /: practice /).map(dayOf);
          if (new Set(practiceDays).size !== practiceDays.length)
            problems.push(`${p.name}: two practices on one day`);
          const zero = lines(l, /: practice .* 0\//);
          badDays += zero.length;
          if (zero.length > 1)
            problems.push(
              `${p.name}: ${zero.length} practices with nothing right: ${zero.join(" | ")}`,
            );
        }
        expect(problems).toEqual([]);
        // It happened: some child had a practice with nothing right, so the stop was exercised.
        expect(badDays, "no practice with nothing right in the run").toBeGreaterThan(0);
      },
    );

    check(
      `after a grown-up is called in, the skill rests ${REST_DAYS} days, whatever the journey type`,
      (kids) => {
        const problems: string[] = [];
        for (const p of kids) {
          const l = log(p.name);
          const refs = referrals(l);
          // It happened: the children who need a grown-up were referred, so the rest was tested.
          if (!refs.length && REFERRED.includes(p.name))
            problems.push(`${p.name}: no grown-up was called in`);
          for (const r of refs) {
            // From the referral on (later the same day too) until the rest is over.
            const during = l
              .slice(l.indexOf(r.line) + 1)
              .filter(
                (x) => SITTING.test(x) && skillOf(x) === r.skill && dayOf(x) < r.day + REST_DAYS,
              );
            if (during.length) problems.push(`${p.name} after ${r.line}: ${during.join(" | ")}`);
          }
        }
        expect(problems).toEqual([]);
      },
    );

    check("no automatic restart of the same unsuccessful cycle after the rest", (kids) => {
      const problems: string[] = [];
      for (const p of kids) {
        const l = log(p.name);
        const all = referrals(l);
        if (!all.length) {
          if (REFERRED.includes(p.name)) problems.push(`${p.name}: no grown-up was called in`);
          continue;
        }
        for (const skill of new Set(all.map((r) => r.skill))) {
          const first = all.find((r) => r.skill === skill)!;
          // The run must reach past the rest, or this check would test nothing.
          expect(
            first.day + REST_DAYS,
            `${p.name}: the run ends before the rest after day ${first.day}`,
          ).toBeLessThan(SIMULATED_DAYS);
          const after = l.slice(l.indexOf(first.line) + 1);
          // Any teaching sitting on that skill (journey sitting, lesson, practice, guided,
          // independent or retest) is a restart. Only check-ups may follow automatically.
          const again = after.filter((x) => SITTING.test(x) && skillOf(x) === skill);
          if (again.length)
            problems.push(
              `${p.name}: the cycle on ${skill} restarted: ${again.slice(0, 3).join(" | ")}`,
            );
          const twice = referrals(after).filter((r) => r.skill === skill);
          if (twice.length)
            problems.push(`${p.name}: grown-up again for ${skill}: ${twice[0].line}`);
        }
      }
      expect(problems).toEqual([]);
    });

    check(
      "the parent's heads-up comes before, and separately from, every request for a grown-up",
      (kids) => {
        const problems: string[] = [];
        let referred = 0;
        for (const p of kids) {
          const name = p.name;
          const l = log(name);
          const refs = referrals(l);
          if (!refs.length && REFERRED.includes(name))
            problems.push(`${name}: no grown-up was called in`);
          for (const [n, r] of refs.entries()) {
            referred++;
            const at = l.indexOf(r.line);
            const since = refs
              .slice(0, n)
              .filter((x) => x.skill === r.skill)
              .map((x) => l.indexOf(x.line))
              .reduce((a, b) => Math.max(a, b), -1);
            if (/\(parent heads-up\)/.test(r.line))
              problems.push(`${name}: heads-up and referral at once: ${r.line}`);
            // Its own heads-up: same skill, after any earlier referral on it, on an earlier day.
            const heads = l
              .slice(since + 1, at)
              .filter(
                (x) => /\(parent heads-up\)/.test(x) && skillOf(x) === r.skill && dayOf(x) < r.day,
              );
            if (!heads.length)
              problems.push(`${name}: referral on day ${r.day} without an earlier heads-up`);
          }
        }
        expect(problems).toEqual([]);
        expect(referred, "no referral in the run").toBeGreaterThan(0);
      },
    );

    check("Sipho: no grown-up is called in, and he can do it alone by the end", () => {
      const l = log("Sipho");
      expect(referrals(l), "Sipho: a grown-up was called in").toEqual([]);
      expect(lines(l, /\(parent heads-up\)/), "Sipho: a heads-up").toEqual([]);
      const adding = run.journeys.get("Sipho")!.filter((j) => j.skill === "FR6-ADDSUB");
      expect(
        adding.some((j) => j.decisions.some((d) => d.kind === "independent_confirmed")),
        "Sipho: FR6-ADDSUB never confirmed alone",
      ).toBe(true);
      expect(
        adding.some((j) => j.decisions.some((d) => d.kind === "parent_suggested")),
        "Sipho: the parent was asked to help",
      ).toBe(false);
    });

    check(
      "success on the earlier, easier skill never counts as improvement in the target skill (FD-0067 3b)",
      (kids) => {
        const name = "Lerato-B";
        // Her scenario runs whenever she is checked (always, except in the gate's variant for a
        // scenario where this check is a known defect for her: there it runs unchanged in the
        // known-defect file). The last part, for every checked child, runs either way.
        if (kids.some((k) => k.name === name)) leratoB(name);
        lastPart(kids);
      },
    );
    // (The two parts of the check above, in order.)
    function leratoB(name: string) {
      const l = log(name);
      const answers = run.answers.get(name)!;
      // The scenario: she passes FR6-EQUIV alone (a full-marks independent step or retest) ...
      const passed = l.findIndex((x) => /: (independent|retest) FR6-EQUIV (\d+)\/\2\b/.test(x));
      expect(passed, `${name}: never passed FR6-EQUIV alone`).toBeGreaterThanOrEqual(0);
      // ... while, after that, her FR6-ADDSUB answers given alone still show the adding mix-up.
      const from = timeOf(l, passed);
      const stillWrong = answers.filter(
        (a) =>
          a.skill === "FR6-ADDSUB" &&
          a.at.getTime() > from &&
          !a.hint &&
          !a.example &&
          !a.planHelped &&
          a.mixUp === "ADDS_TOPS_AND_BOTTOMS",
      );
      expect(
        stillWrong.length,
        `${name}: FR6-ADDSUB answers alone no longer show the mix-up (scenario did not happen)`,
      ).toBeGreaterThan(0);
      // FR6-ADDSUB: a journey for one mix-up may claim "can do it alone" from its own
      // target-skill evidence (open question 324, founder approval 24 December 2026; ChatGPT,
      // #51 comment 8031223811), judged by the approved verify standard (corrected-checks.ts).
      // Never for the mix-up she still shows alone, never for the whole skill, never to the
      // parent as the whole skill.
      const all = answers_(name);
      const toClaim = (a: Answer): ClaimAnswer => ({
        id: a.id,
        day: calendarDay(a.at),
        at: a.at.getTime(),
        skill: a.skill,
        correct: a.correct,
        mixUp: a.mixUp,
        notSure: a.notSure,
        helped: a.hint || a.example || a.planHelped,
        purpose: a.purpose,
        form: a.form,
        category: a.category,
        couldShow: a.couldShow,
        item: a.item,
        sitting: a.sitting,
        questionIndex: a.questionIndex,
      });
      // OQ333 (FD-0082): every stored answer's time and place in its sitting, for the order of
      // each decision against the answers (chronology.ts).
      const ordered = new Map(
        answers.map((a) => [
          a.id,
          { id: a.id, at: a.at.getTime(), sitting: a.sitting, questionIndex: a.questionIndex },
        ]),
      );
      const target = answers.filter((a) => a.skill === "FR6-ADDSUB").map(toClaim);
      // Every answer she gave, on any skill: a fresh check question repeats none of them.
      const exposures = answers.map(toClaim);
      const problems: string[] = [];
      const claims: { mixUp: string; day: number }[] = [];
      for (const j of run.journeys.get(name)!.filter((x) => x.skill === "FR6-ADDSUB")) {
        const asks = journeyAsks(j);
        const decisions = j.decisions.map((d) => ({
          kind: d.kind,
          day: calendarDay(d.decidedOn),
          independentOnly: d.independentOnly,
          evidence: d.evidence.map((k) => {
            const a = all.get(asks[k]?.attemptId ?? "");
            return a ? toClaim(a) : null;
          }),
        }));
        // The journey's own stored question order (FD-0081): where a verify block starts and
        // ends, read from the record, never from answer times.
        const asked = asks.map((e) => {
          const a = all.get(e.attemptId ?? "");
          return a ? toClaim(a) : null;
        });
        // Each decision's moment from a checked replay (OQ333); legacy-ambiguous is a finding.
        const chronology = decisionMoments(j.record, ordered);
        problems.push(
          ...claimProblems(
            { skill: j.skill, basis: j.basis, mixUp: j.mixUp, decisions, asked, chronology },
            target,
            exposures,
          ),
        );
        const independent = decisions.filter((d) => INDEPENDENT_KINDS.includes(d.kind));
        if (j.mixUp === "ADDS_TOPS_AND_BOTTOMS" && independent.length)
          problems.push(`${name}: the adding mix-up she still shows alone was claimed as cleared`);
        // Memory and later claims stand on a "can do it alone" claim of the same journey.
        if (independent.length && !decisions.some((d) => d.kind === CONFIRMED))
          problems.push(`${name}: an independent claim without "can do it alone"`);
        for (const d of decisions.filter((x) => x.kind === CONFIRMED))
          claims.push({ mixUp: j.mixUp!, day: d.day });
      }
      problems.push(
        ...wholeSkillProblems(claims, target, run.levels.get(name)!.get("FR6-ADDSUB") ?? []),
      );
      // The parent side, from the REAL parent projection (OQ316 closeout, ChatGPT #51 comment
      // 8041233068, item 2): every claim reaches the parent naming its own mix-up in its
      // approved words, and nothing calls the whole skill done alone while another mix-up is
      // still shown alone after it.
      // Mix-ups other than `mixUp` shown alone on or after `day` (any day for no claim).
      const shownAlone = (mixUp: string | null, day: number) => [
        ...new Set(
          target.flatMap((a) =>
            !a.helped && a.mixUp !== null && a.mixUp !== mixUp && a.day >= day ? [a.mixUp] : [],
          ),
        ),
      ];
      for (const c of claims) {
        const stillShown = shownAlone(c.mixUp, c.day);
        expect(stillShown.length, `${name}: no competing mix-up after the claim`).toBeGreaterThan(
          0,
        );
        problems.push(...parentClaimProblems(run.parent.get(name)!, c.mixUp, stillShown));
      }
      // Which scenarios make her claim is an observed, pinned fact (OQ316 closeout round 2, B1;
      // observed in the 24 December 2026 runs): the claim-mode witness must run somewhere, and a
      // scenario losing (or gaining) the claim fails here rather than silently changing mode.
      // The pin was observed under the default engine (v4.3) only, so it binds only there
      // (round 3, R1): no approved rule says whether v4.4 or v4.5 makes the claim. Under those
      // versions a claim is neither required nor forbidden, and when one is made every check
      // above (verify standard, whole-skill and parent witness) still applies to it in full.
      if (version === DEFAULT_ENGINE)
        expect(claims.length > 0, `${name}: makes a "can do it alone" claim (pinned)`).toBe(
          LERATO_B_CLAIMS[scenario],
        );
      // Neither half of the parent witness may be vacuous (round 2, N1).
      expect(
        run.parent.get(name)!.level,
        `${name}: the parent view has no FR6-ADDSUB level`,
      ).not.toBeNull();
      expect(
        run.parent.get(name)!.journeys.length,
        `${name}: no FR6-ADDSUB journey in the parent view`,
      ).toBeGreaterThan(0);
      // In a selection where she makes no claim, the real view must not show one either.
      if (!claims.length)
        problems.push(...parentClaimProblems(run.parent.get(name)!, null, shownAlone(null, 0)));
      expect(problems, `${name}: FR6-ADDSUB claims`).toEqual([]);
      const levels = run.levels.get(name)!.get("FR6-ADDSUB") ?? [];
      expect(
        levels.filter((v) => v === "can_do_alone" || v === "remembers_it"),
        `${name}: FR6-ADDSUB level rose`,
      ).toEqual([]);
    }
    function lastPart(kids: readonly Profile[]) {
      // And no conclusion that claims progress in a journey's skill, for any child, ever rests on
      // an answer on an earlier skill. (Conclusions about the earlier skill itself, such as
      // "stepped back" or "step back not needed", and referrals may cite those answers.)
      // (A mix-up journey may use questions of a related skill that show the same mix-up, such as
      // FR6-MIXED for adding: those are not an easier prerequisite.)
      const elsewhere: string[] = [];
      for (const p of kids)
        for (const j of run.journeys.get(p.name)!) {
          const asks = journeyAsks(j);
          const earlier = earlierSkills(p.name, j.skill);
          for (const d of j.decisions.filter((x) => PROGRESS_KINDS.includes(x.kind)))
            for (const k of d.evidence) {
              const a = answers_(p.name).get(asks[k]?.attemptId ?? "");
              if (a?.skill && earlier.has(a.skill))
                elsewhere.push(`${p.name}: ${d.kind} on ${j.skill} rests on a ${a.skill} answer`);
            }
        }
      expect(elsewhere).toEqual([]);
    }

    check(
      "supported or helped answers never become independent evidence (FD-0067 point 8)",
      (kids) => {
        const problems: string[] = [];
        let claims = 0;
        /** Journeys with an independence claim that also hold a helped answer (round 4, F1). */
        let withHelped = 0;
        for (const p of kids)
          for (const j of run.journeys.get(p.name)!) {
            const asks = journeyAsks(j);
            if (
              j.decisions.some((x) => INDEPENDENT_KINDS.includes(x.kind)) &&
              run.answers
                .get(p.name)!
                .some((a) => a.journeyId === j.id && (a.hint || a.example || a.planHelped))
            )
              withHelped++;
            for (const d of j.decisions.filter((x) => INDEPENDENT_KINDS.includes(x.kind))) {
              claims++;
              const why = `${p.name} ${j.skill} ${d.kind}`;
              if (!d.independentOnly || !d.evidence.length)
                problems.push(`${why}: not recorded as independent-only`);
              for (const k of d.evidence) {
                const id = asks[k]?.attemptId;
                const a = id ? answers_(p.name).get(id) : undefined;
                if (!a) {
                  problems.push(`${why}: evidence answer ${k} has no stored answer`);
                  continue;
                }
                if (a.hint || a.example || a.planHelped)
                  problems.push(`${why}: rests on a helped answer (${a.id})`);
                if (a.purpose === "after-explain")
                  problems.push(`${why}: rests on an answer straight after teaching (${a.id})`);
              }
            }
          }
        expect(problems).toEqual([]);
        // At least one claim was examined (Sipho can do it alone), so this test checks something.
        expect(claims).toBeGreaterThan(0);
        // It happened (round 4, F1): a journey that claims "can do it alone" also holds hinted,
        // example or planned-help answers (Kagiso), so helped answers could have leaked in.
        expect(withHelped, "no journey with a claim holds a helped answer").toBeGreaterThan(0);
      },
    );

    check(
      "memory checks follow the approved schedule from each 'can do it alone' (day 7; day 21 only after a passed first; catch-ups never memory), never with a scene",
      (kids) => {
        // The approved schedule, episode by episode (corrected-checks.ts memoryProblems; open
        // question 316, ChatGPT #51 comment 8031223811, founder approval 24 December 2026).
        const problems: string[] = [];
        let checks = 0;
        let seconds = 0;
        let onTimeFirsts = 0;
        let onTimeSeconds = 0;
        for (const p of kids)
          for (const j of run.journeys.get(p.name)!) {
            const m = run.memory.get(p.name)!.find((x) => x.journeyId === j.id)!;
            const asks = journeyAsks(j);
            const r = memoryProblems(
              m.sittings,
              j.decisions.map((d) => ({
                kind: d.kind,
                day: calendarDay(d.decidedOn),
                // The sittings its evidence was answered in (sitting identity, not the day).
                sittings: [
                  ...new Set(
                    d.evidence.flatMap((k) => {
                      const a = answers_(p.name).get(asks[k]?.attemptId ?? "");
                      return a ? [a.sitting] : [];
                    }),
                  ),
                ],
              })),
            );
            problems.push(...r.problems.map((x) => `${p.name} ${j.skill} (${j.mixUp}): ${x}`));
            checks += r.checks;
            seconds += r.seconds;
            onTimeFirsts += r.onTimeFirsts;
            onTimeSeconds += r.onTimeSeconds;
          }
        expect(problems).toEqual([]);
        // Not vacuous: checks and second checks were examined in this scenario ...
        expect(checks, "no memory check examined").toBeGreaterThan(0);
        expect(seconds, "no second memory check examined").toBeGreaterThan(0);
        // ... and among them an on-time first and an on-time second check were decided (the
        // counts above also hold catch-ups; ChatGPT #51 comment 8041233068, item 3).
        expect(onTimeFirsts, "no on-time first memory check decided").toBeGreaterThan(0);
        expect(onTimeSeconds, "no on-time second memory check decided").toBeGreaterThan(0);
      },
    );

    // Round 4, F3: the parts of the known-defect checks that v4.3 passes in both tie orders.
    baseline(V43_BASELINE_CHECKS[0], () => {
      const problems: string[] = [];
      for (const name of REFERRED) {
        const l = log(name);
        const first = referrals(l)[0];
        if (!first) {
          problems.push(`${name}: no grown-up was called in`);
          continue;
        }
        if (/\(parent heads-up\)/.test(first.line))
          problems.push(`${name}: heads-up and referral at once: ${first.line}`);
        const heads = l
          .slice(0, l.indexOf(first.line))
          .filter(
            (x) =>
              /\(parent heads-up\)/.test(x) && skillOf(x) === first.skill && dayOf(x) < first.day,
          );
        if (!heads.length)
          problems.push(`${name}: first referral on day ${first.day} without an earlier heads-up`);
      }
      expect(problems).toEqual([]);
    });

    baseline(V43_BASELINE_CHECKS[1], () => {
      const problems: string[] = [];
      let practices = 0;
      for (const p of PERSONAS) {
        const practiceDays = lines(log(p.name), /: practice /).map(dayOf);
        practices += practiceDays.length;
        if (new Set(practiceDays).size !== practiceDays.length)
          problems.push(`${p.name}: two practices on one day`);
      }
      expect(problems).toEqual([]);
      expect(practices, "no practice in the run").toBeGreaterThan(0);
    });

    baseline(V43_BASELINE_CHECKS[2], () => {
      const missing = LOOK_BACK.filter((name) => !lines(log(name), /look_back/).length);
      expect(missing, "no look-back").toEqual([]);
      expect(LOOK_BACK.length).toBeGreaterThan(0);
    });

    baseline(V43_BASELINE_CHECKS[3], () => {
      // Every child except BAD_DAY_DEFECT_CHILDREN[order] (the known defect fails for Lerato-B in
      // the descending order only: a mandatory #51 release blocker, checked unchanged elsewhere).
      const problems: string[] = [];
      let badDays = 0;
      for (const p of PERSONAS) {
        if (BAD_DAY_DEFECT_CHILDREN[order].includes(p.name)) continue;
        const zero = lines(log(p.name), /: practice .* 0\//);
        badDays += zero.length;
        if (zero.length > 1)
          problems.push(
            `${p.name}: ${zero.length} practices with nothing right: ${zero.join(" | ")}`,
          );
      }
      expect(problems).toEqual([]);
      // It happened: some included child had a practice with nothing right.
      expect(badDays, "no practice with nothing right in the run").toBeGreaterThan(0);
    });

    // The checks defined above are exactly the standard's list, so a selection by name can
    // never miss one.
    if (JSON.stringify(registered) !== JSON.stringify(checkTitles(version)))
      throw new Error("the standard's checks differ from checkTitles()");
    if (JSON.stringify(baselineRegistered) !== JSON.stringify(V43_BASELINE_CHECKS))
      throw new Error("the baseline checks differ from V43_BASELINE_CHECKS");
  });
}
