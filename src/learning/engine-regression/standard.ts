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
import type { Level } from "@/learning/brain";
import diagnostics from "../../../data/diagnostics/grade6_fractions.json";
import {
  syntheticChildren,
  type Child,
  type Profile,
} from "../../../scripts/test-environment/synthetic-child";

/** Every engine version the standard covers, oldest first. Add new versions; never remove. */
export const ENGINE_VERSIONS = [
  { version: "v4.3", env: { RETEACH_V44: "false", TEACHING_V45: "false" } },
  { version: "v4.4", env: { RETEACH_V44: "true", TEACHING_V45: "false" } },
  { version: "v4.5", env: { RETEACH_V44: "true", TEACHING_V45: "true" } },
] as const;
export type EngineVersion = (typeof ENGINE_VERSIONS)[number]["version"];

/** The default engine (FD-0069: v4.3). It runs in the db project and gates `npm run ci`. */
export const DEFAULT_ENGINE: EngineVersion = "v4.3";

/** The engine version a config runs for new journeys (v4.5 needs v4.4: FD-0067 correction c). */
export const versionOf = (c: { reteachV44: boolean; teachingV45: boolean }): EngineVersion =>
  c.reteachV44 ? (c.teachingV45 ? "v4.5" : "v4.4") : "v4.3";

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
];

/** The children a grown-up must be called in for (FD-0067 points 4, 5 and 7). */
const REFERRED = ["Marike", "Thando"];
/** The children whose evidence shows a missing earlier idea: each must get a look-back. */
const LOOK_BACK = ["Lerato", "Marike", "Thando", "Lerato-B"];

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
  journeyId: string | null;
  /** The journey plan's purpose for this question (journey sittings only). */
  purpose: string | null;
  /** The journey plan said a hint or an example came before it (journey sittings only). */
  planHelped: boolean;
};

export type Journey = {
  id: string;
  skill: string;
  rulesVersion: string;
  basis: string;
  mixUp: string | null;
  events: unknown;
  decisions: { kind: string; evidence: number[]; independentOnly: boolean; decidedOn: Date }[];
};

export type Run = {
  logs: Map<string, string[]>;
  journeys: Map<string, Journey[]>;
  memory: Map<string, { milestone: number | null; checkDays: number[]; scenes: number }[]>;
  answers: Map<string, Answer[]>;
  /** The Brain's level history per target skill, at the end of the run. */
  levels: Map<string, Map<string, Level[]>>;
};

/** One engine version's month for every persona, drafts off, founder approval applied. */
async function runVersion(env: Record<string, string>): Promise<Run> {
  const db = testDb();
  Object.assign(process.env, { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "false" }, env);
  resetConfigForTests();
  await resetDb(db);
  await seedCurriculum(db);
  await founderApproveTestEnvironment(db, {
    TEST_ENVIRONMENT: "temporary",
    DATABASE_URL: process.env.TEST_DATABASE_URL,
  });
  const { live } = syntheticChildren(db, START, { allowDraftContent: false });
  const run: Run = {
    logs: new Map(),
    journeys: new Map(),
    memory: new Map(),
    answers: new Map(),
    levels: new Map(),
  };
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
        basis: j.basis,
        mixUp: j.mixUp,
        events: j.events,
        decisions: j.decisions,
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
        exampleShown: true,
        questionIndex: true,
        skillJourneyId: true,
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
        return {
          id: a.id,
          at: a.answeredAt,
          sessionKind: a.practiceSession.kind,
          skill: a.skillId ? codes.get(a.skillId)! : null,
          correct: a.isCorrect,
          mixUp: a.misconceptionCode,
          hint: a.hintShown,
          example: a.exampleShown,
          journeyId: a.skillJourneyId,
          purpose: item?.purpose ?? null,
          planHelped: !!(item?.hintBefore || item?.exampleShown),
        };
      }),
    );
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
      orderBy: { startedAt: "asc" },
    });
    run.memory.set(
      p.name,
      journeys.map((j) => {
        const checks = sittings
          .map((s) => ({
            plan: s.plan as { journeyId: string; scene?: unknown; items: { purpose: string }[] },
            at: s.startedAt,
          }))
          .filter((s) => s.plan.journeyId === j.id)
          .filter((s) => s.plan.items.some((i) => i.purpose === "later-check"));
        const confirmed = j.decisions.find((d) => d.kind === "independent_confirmed");
        return {
          milestone: confirmed ? calendarDay(confirmed.decidedOn) : null,
          checkDays: [...new Set(checks.map((s) => calendarDay(s.at)))],
          scenes: checks.filter((s) => s.plan.scene).length,
        };
      }),
    );
  }
  return run;
}

/**
 * The earlier (prerequisite) skills of a skill for one child: the skill map's links, and every
 * skill the tutor looked back at for this child (Lerato's look-back finds FR6-EQUIV).
 */
const earlierSkills = (log: string[], skill: string) =>
  new Set([
    ...(diagnostics.skills.find((k) => k.code === skill)?.earlier ?? []),
    ...lines(log, /look_back /).flatMap(
      (l) => /look_back ([A-Z0-9+-]+)\)/.exec(l)?.[1].split("+") ?? [],
    ),
  ]);

/** Referrals ("-> grown-up") in a log, with their skill and day. */
const referrals = (log: string[]) =>
  lines(log, /-> grown-up/).map((l) => ({ line: l, day: dayOf(l), skill: skillOf(l)! }));

/**
 * The approved behaviours, one test each, for one engine version. Each assertion is the same for
 * every version.
 */
export function engineStandardSuite(version: EngineVersion) {
  const engine = ENGINE_VERSIONS.find((e) => e.version === version)!;
  describe(`engine regression standard: ${version} (drafts off, founder approval applied)`, () => {
    let run: Run;
    beforeAll(async () => {
      run = await runVersion(engine.env);
      if (process.env.ENGINE_STANDARD_LOG) {
        const { appendFileSync } = await import("node:fs");
        const out = [...run.logs].map(([name, log]) => `${version} ${name}\n  ${log.join("\n  ")}`);
        appendFileSync(process.env.ENGINE_STANDARD_LOG, out.join("\n\n") + "\n\n");
      }
    }, 3_000_000);
    afterAll(() => {
      for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", ...Object.keys(engine.env)])
        delete process.env[k];
      resetConfigForTests();
    });
    const log = (name: string) => run.logs.get(name)!;
    /** A child's stored answers by id. */
    const answers_ = (name: string) => new Map(run.answers.get(name)!.map((a) => [a.id, a]));
    /** A journey's answers ("ask" events), in order: decision evidence indexes into these. */
    const journeyAsks = (j: Journey) =>
      (j.events as { type: string; attemptId?: string }[]).filter((e) => e.type === "ask");

    it(`runs ${version} for every new journey`, () => {
      let journeys = 0;
      for (const p of PERSONAS)
        for (const j of run.journeys.get(p.name)!) {
          expect(j.rulesVersion, p.name).toBe(version);
          journeys++;
        }
      // It happened: at least one journey started, so the version was really exercised.
      expect(journeys, "no journey started").toBeGreaterThan(0);
    });

    it("every journey's mix-up is one the child really shows; a skill gap is never recorded as a mix-up", () => {
      let checked = 0;
      for (const p of PERSONAS)
        for (const j of run.journeys.get(p.name)!) {
          checked++;
          expect(j.basis, `${p.name} ${j.skill}`).toBe(j.mixUp ? "misconception" : "skill_gap");
          if (j.mixUp) expect(Object.keys(p.gap), `${p.name} ${j.skill}`).toContain(j.mixUp);
        }
      expect(checked, "no journey started").toBeGreaterThan(0);
    });

    it("no answer before answering, and no refused step (the driver checks every screen)", () => {
      for (const p of PERSONAS) {
        expect(lines(log(p.name), /refused/), p.name).toEqual([]);
        // It happened: every child was taught or practised, so screens were really checked.
        expect(lines(log(p.name), SITTING).length, `${p.name}: no sitting`).toBeGreaterThan(0);
      }
    });

    it("the earlier idea is taught first (Lerato: equivalent fractions before more adding, then adding works)", () => {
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
    });

    it("no grown-up is called in before the earlier idea is taught, checked, and the original skill reassessed", () => {
      const problems: string[] = [];
      for (const name of LOOK_BACK) {
        const l = log(name);
        // A child whose evidence shows a missing earlier idea must get a look-back: never
        // skipped silently.
        if (!lines(l, /look_back/).length) problems.push(`${name}: no look-back`);
        const first = referrals(l)[0];
        if (!first) {
          if (REFERRED.includes(name)) problems.push(`${name}: no grown-up was called in`);
          continue;
        }
        const at = l.indexOf(first.line);
        const why = `${name}: grown-up on day ${first.day}`;
        // Teaching of an earlier (prerequisite) skill before the request for a grown-up.
        const taught = l.findIndex(
          (x) => /: (lesson|guided) FR\d-/.test(x) && skillOf(x) !== first.skill,
        );
        if (taught < 0 || taught > at) {
          problems.push(`${why} before the earlier idea was taught`);
          continue;
        }
        const earlier = skillOf(l[taught])!;
        // That earlier skill checked alone, after its teaching and before the request.
        const checked = l.findIndex(
          (x, i) => i > taught && REASSESS.test(x) && skillOf(x) === earlier,
        );
        if (checked < 0 || checked > at) {
          problems.push(`${why} before the earlier idea (${earlier}) was checked alone`);
          continue;
        }
        // Then the ORIGINAL skill reassessed alone (an independent or retest step, or a
        // check-up answer on it), after that check and before the request. A lesson, guided
        // practice or a teaching sitting does not count.
        const from = timeOf(l, checked);
        const to = timeOf(l, at);
        const steps = l
          .slice(checked + 1, at)
          .filter((x) => REASSESS.test(x) && skillOf(x) === first.skill);
        const checkup = run.answers
          .get(name)!
          .filter(
            (a) =>
              a.sessionKind === "checkup" &&
              a.skill === first.skill &&
              a.at.getTime() > from &&
              a.at.getTime() < to,
          );
        if (!steps.length && !checkup.length)
          problems.push(
            `${why}: ${first.skill} was not reassessed between the check of ${earlier} (day ${dayOf(l[checked])}) and the referral`,
          );
      }
      expect(problems).toEqual([]);
    });
    it("the bad-day stop holds: never practice again straight after one with nothing right; one practice a day", () => {
      const problems: string[] = [];
      let badDays = 0;
      for (const p of PERSONAS) {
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
    });

    it(`after a grown-up is called in, the skill rests ${REST_DAYS} days, whatever the journey type`, () => {
      const problems: string[] = [];
      for (const p of PERSONAS) {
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
    });

    it("no automatic restart of the same unsuccessful cycle after the rest", () => {
      const problems: string[] = [];
      for (const p of PERSONAS) {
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

    it("the parent's heads-up comes before, and separately from, every request for a grown-up", () => {
      const problems: string[] = [];
      for (const name of REFERRED) {
        const l = log(name);
        const refs = referrals(l);
        if (!refs.length) problems.push(`${name}: no grown-up was called in`);
        let since = -1;
        for (const r of refs) {
          const at = l.indexOf(r.line);
          if (/\(parent heads-up\)/.test(r.line))
            problems.push(`${name}: heads-up and referral at once: ${r.line}`);
          // Its own heads-up: on the same skill, after any earlier referral, on an earlier day.
          const heads = l
            .slice(since + 1, at)
            .filter(
              (x) => /\(parent heads-up\)/.test(x) && skillOf(x) === r.skill && dayOf(x) < r.day,
            );
          if (!heads.length)
            problems.push(`${name}: referral on day ${r.day} without an earlier heads-up`);
          since = at;
        }
      }
      expect(problems).toEqual([]);
    });

    it("Sipho: no grown-up is called in, and he can do it alone by the end", () => {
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

    it("success on the earlier, easier skill never counts as improvement in the target skill (FD-0067 3b)", () => {
      const name = "Lerato-B";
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
      // FR6-ADDSUB gets no independent evidence and no level rise.
      for (const j of run.journeys.get(name)!.filter((x) => x.skill === "FR6-ADDSUB"))
        expect(
          j.decisions.filter((d) => INDEPENDENT_KINDS.includes(d.kind)).map((d) => d.kind),
          `${name}: FR6-ADDSUB journey ${j.rulesVersion}`,
        ).toEqual([]);
      const levels = run.levels.get(name)!.get("FR6-ADDSUB") ?? [];
      expect(
        levels.filter((v) => v === "can_do_alone" || v === "remembers_it"),
        `${name}: FR6-ADDSUB level rose`,
      ).toEqual([]);
      // And no conclusion that claims progress in a journey's skill, for any child, ever rests on
      // an answer on an earlier skill. (Conclusions about the earlier skill itself, such as
      // "stepped back" or "step back not needed", and referrals may cite those answers.)
      // (A mix-up journey may use questions of a related skill that show the same mix-up, such as
      // FR6-MIXED for adding: those are not an easier prerequisite.)
      const elsewhere: string[] = [];
      for (const p of PERSONAS)
        for (const j of run.journeys.get(p.name)!) {
          const asks = journeyAsks(j);
          const earlier = earlierSkills(log(p.name), j.skill);
          for (const d of j.decisions.filter((x) => PROGRESS_KINDS.includes(x.kind)))
            for (const k of d.evidence) {
              const a = answers_(p.name).get(asks[k]?.attemptId ?? "");
              if (a?.skill && earlier.has(a.skill))
                elsewhere.push(`${p.name}: ${d.kind} on ${j.skill} rests on a ${a.skill} answer`);
            }
        }
      expect(elsewhere).toEqual([]);
    });

    it("supported or helped answers never become independent evidence (FD-0067 point 8)", () => {
      const problems: string[] = [];
      let claims = 0;
      for (const p of PERSONAS)
        for (const j of run.journeys.get(p.name)!) {
          const asks = journeyAsks(j);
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
    });

    it("memory checks fall on the calendar day 7 and 21 days after 'can do it alone', never with a scene", () => {
      let checked = 0;
      for (const p of PERSONAS)
        for (const j of run.memory.get(p.name)!) {
          expect(j.scenes, p.name).toBe(0);
          if (j.milestone === null) continue;
          const expected = [j.milestone + 7, j.milestone + 21].filter((d) => d <= SIMULATED_DAYS);
          expect(j.checkDays.slice(0, expected.length), p.name).toEqual(expected);
          checked++;
        }
      expect(checked).toBeGreaterThanOrEqual(1);
    });
  });
}
