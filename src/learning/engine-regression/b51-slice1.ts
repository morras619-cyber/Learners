/**
 * A-B51-2: the first Grade 6 fractions slice of issue #51 (revision 6.3 section 0.9, approved
 * with the clarifications D1-D6 of #51 comment 8037734868), as regression checks on real engine
 * months. It reuses the engine regression standard (standard.ts): the same made-up children,
 * the same repeatable run (`runVersion`: drafts off, founder approval applied, fixed ids, clock
 * and tie order), and the same known-defect mechanism: a check that fails today is listed, with
 * the versions, tie orders and children it fails for, and
 *
 *   - the known-defect file (b51-slice1.engine-regression.test.ts, outside the CI gate) runs it
 *     unchanged, for every child, where it fails: it is EXPECTED TO FAIL until A-B51-3 fixes it;
 *   - the CI gate (b51-slice1.db.test.ts, v4.3 only, as for the standard) runs every check, and
 *     a listed check for every child except the listed ones, so the others stay covered.
 *
 * The guard (b51-slice1.db.test.ts) pins the list. Removing an entry is done in review, when the
 * check passes. Nothing here is skipped, weakened or switched on; no engine code changes.
 *
 * Scope (founder approval, 24 December 2026): G1a/G6 (failed-intervention protection), D3 (no
 * stale parallel journey resume; extra practice never replays an intervention), the one-day
 * witness, B8/Q11, G8 (participation, measured), D5/AC9 and the parent words. One selection
 * seed (the standard's first) in both tie orders on v4.3, v4.4 and v4.5, to save machine time:
 * the other two seeds are a documented limit (the standard itself still runs all three).
 *
 * Simulated children only. Nothing here is evidence that the app helps real children learn.
 */
import { mixUpAtRequest } from "@/learning/engine/b51/review";
import { B51_VERSIONS } from "@/learning/engine/b51/rules";
import { GENERATORS, isGeneratorKey } from "@/diagnosis/generators";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";
import { readFileSync } from "node:fs";
import type { Db } from "@/db/client";
import { testDb } from "@/db/test-helpers";
import { addDays, dateToDay, daysBetween, todayInSA } from "@/lib/calendar";
import { resetConfigForTests } from "@/lib/config";
import { engineOf, parentJourneys, StoredEvent, StoredRecord } from "@/learning/engine/store";
import { parentHeadsUps } from "@/learning/engine/sitting";
import { headsUpWords, journeyFocusWords, journeyForParent } from "@/learning/engine/parent-words";
import type { EngineEvent } from "@/learning/engine/types";
import {
  B51_CHECKS,
  collectB51,
  D3_CHOICE_ROUTE_TESTS,
  needsHelp,
  renderedBoxes,
  type B51Child,
} from "./b51-d3-d5";
import {
  ENGINE_VERSIONS,
  ORDERS,
  PERSONAS,
  REFERRED,
  runVersion,
  SEEDS,
  SIMULATED_DAYS,
  type EngineVersion,
  type Order,
  type Run,
} from "./standard";
import {
  NOTHING_TO_DO,
  extraPracticeProblems,
  failedInterventionProblems,
  fullyRightProblems,
  oneDayProblems,
  parentWordProblems,
  defaultNothingToDoProblems,
  participationProblems,
  reassuranceProblems,
  staleResumeProblems,
  lessonDeliveries,
  objectiveAnswerCount,
  sceneDeliveries,
  type CheckResult,
  type Delivery,
  type ParentPageEntry,
  type SliceChild,
  type StoredScene,
} from "./b51-slice1-checks";
import {
  SLICE_KNOWN_DEFECTS,
  SLICE_TITLES,
  sliceMeasuredChildren,
  type SliceScenario,
} from "./b51-known-defects";
export {
  SLICE_MEASURED,
  sliceMeasuredChildren,
  B51_ROUTE_KNOWN_DEFECTS,
  PINNED_SEED,
  SLICE_KNOWN_DEFECTS,
  SLICE_TITLES,
  type SliceScenario,
} from "./b51-known-defects";

/** The standard's first simulated day (standard.ts START). */
const START = new Date("2027-03-01T07:00:00Z");
const calendarDay = (d: Date) => daysBetween(todayInSA(START), todayInSA(d)) + 1;
const journeyDay = (startedOn: Date, day: number) =>
  daysBetween(todayInSA(START), addDays(dateToDay(startedOn), day)) + 1;

/**
 * The slice's selection seed: the standard's first (SEEDS[0]), the one the lists are pinned
 * for. A run may choose another of the standard's seeds with B51_SEED (test harness only, never
 * the app: for example `B51_SEED=20270302`); its results are then reported, not pinned.
 */
export const SLICE_SEED: number = (() => {
  const raw = process.env.B51_SEED;
  if (!raw) return SEEDS[0];
  const seed = Number(raw);
  if (!(SEEDS as readonly number[]).includes(seed))
    throw new Error(`B51_SEED must be one of the standard's seeds: ${SEEDS.join(", ")}`);
  return seed;
})();
export const SLICE_SCENARIOS: readonly SliceScenario[] = ENGINE_VERSIONS.flatMap((e) =>
  ORDERS.map((o) => `${e.version} ${o}` as SliceScenario),
);

/** The checks, in order, with what each observes. */
export const SLICE_CHECKS: readonly {
  title: string;
  run: (kids: readonly SliceChild[]) => CheckResult;
}[] = [
  {
    title: SLICE_TITLES[0],
    run: failedInterventionProblems,
  },
  {
    title: SLICE_TITLES[1],
    run: staleResumeProblems,
  },
  {
    title: SLICE_TITLES[2],
    run: extraPracticeProblems,
  },
  {
    title: SLICE_TITLES[3],
    run: oneDayProblems,
  },
  {
    title: SLICE_TITLES[4],
    run: fullyRightProblems,
  },
  {
    title: SLICE_TITLES[5],
    run: participationProblems,
  },
  {
    title: SLICE_TITLES[6],
    run: reassuranceProblems,
  },
  {
    title: SLICE_TITLES[7],
    run: parentWordProblems,
  },
  {
    title: SLICE_TITLES[8],
    run: defaultNothingToDoProblems,
  },
];
export const SLICE_CHECK_TITLES = SLICE_CHECKS.map((c) => c.title);

export const sliceKnownChildren = (title: string, s: SliceScenario): readonly string[] =>
  SLICE_KNOWN_DEFECTS.find((d) => d.title === title)?.fails[s] ?? [];

/**
 * A-B51-3 step 10: a journey's stored records with the store-only bookkeeping records left out
 * (a checkpoint review, "closing" and "closed": store.ts StoreOnlyEvent), so that lesson event
 * indexes and stored[] count the same engine events. Only those three named types are skipped;
 * every other record must be an engine event, or this throws (nothing is dropped silently).
 * Review decisions and closures are not evidence; they keep their own tests (engine/b51:
 * review.test.ts, routes.db.test.ts, journey-route.db.test.ts). Answers, visits, sessions, help
 * and practice elsewhere stay exactly as stored.
 */
export const STORE_ONLY_TYPES = ["review", "closing", "closed"] as const;
export function engineRecordsOf(events: unknown): StoredEvent[] {
  return z
    .array(StoredRecord)
    .parse(events)
    .filter((e) => !(STORE_ONLY_TYPES as readonly string[]).includes(e.type))
    .map((e) => StoredEvent.parse(e));
}

/** OQ343 (FD-0085): the mix-up a "v4.3-b51" journey teaches. Null for every earlier rules
 * version, whose approved reading of participation is unchanged. */
const focusTaught = (row: { rulesVersion: string; mixUp: string | null }): string | null =>
  (B51_VERSIONS as readonly string[]).includes(row.rulesVersion) ? row.mixUp : null;

/**
 * The interventions a journey actually delivered (spec 0.9.1): its lessons the child finished
 * (from the stored record) and its "another way" scenes the child finished. Read-only.
 * `unreplayed` > 0: stored events the replay could not use; the journey is not observable.
 */
export async function deliveredOf(
  db: Db,
  row: Parameters<typeof engineOf>[0] & {
    id: string;
    skillId: string;
    stepBackSkill: string | null;
  },
): Promise<{ delivered: Delivery[]; unreplayed: number }> {
  const sessions = await db.practiceSession.findMany({
    where: { learnerProfileId: row.learnerProfileId, kind: "journey", skillId: row.skillId },
    select: {
      id: true,
      startedAt: true,
      completedAt: true,
      plan: true,
      attempts: {
        select: { skillId: true, diagnosticItem: { select: { generatorKey: true } } },
      },
    },
  });
  const codes = new Map(
    (await db.diagnosticSkill.findMany({ select: { id: true, code: true } })).map((k) => [
      k.id,
      k.code,
    ]),
  );
  const skillCode = codes.get(row.skillId) ?? "?";
  // The sittings (by id) of this journey that were completed and held participation: an answer
  // on its objective, or a choice its scene asked for (OQ328, OQ329; FD-0078).
  const participating = new Set(
    sessions.flatMap((x) => {
      const plan = x.plan as unknown as ScenePlan;
      if (plan.journeyId !== row.id || !x.completedAt || plan.end === "closed") return [];
      const answers = objectiveAnswerCount(
        x.attempts.map((a) => ({
          skill: a.skillId ? (codes.get(a.skillId) ?? "?") : "?",
          form: a.diagnosticItem?.generatorKey ?? null,
        })),
        { skill: skillCode, stepBackSkill: row.stepBackSkill, focus: focusTaught(row) },
      );
      const choices = plan.scene?.steps.some((st) => st.choiceId !== null) ?? false;
      return answers > 0 || choices ? [x.id] : [];
    }),
  );
  const scenes = sceneDeliveries(
    sessions.map((s) => {
      const plan = s.plan as unknown as ScenePlan;
      return { journeyId: plan.journeyId, day: calendarDay(s.startedAt), scene: plan.scene };
    }),
    row.id,
  );
  const { rules, opts } = engineOf(row);
  const stored = engineRecordsOf(row.events);
  const events = stored.map((ev): EngineEvent =>
    ev.type === "ask" ? { type: "ask", answer: ev.answer } : ev,
  );
  const lessons = lessonDeliveries(row.mixUp, rules, opts, events, row.stepBackSkill, (d) =>
    journeyDay(row.startedOn, d),
  );
  // A lesson read is exposure; it is participation only when the sitting it was read in (found
  // by session: the first answer stored after the read, before the next visit) held
  // participation. A read with no answer after it in its sitting stays exposure (a limit: it
  // never over-claims a failed delivery).
  const firstAnswerAfter = (from: number) => {
    for (const ev of stored.slice(from + 1)) {
      if (ev.type === "visit") return null;
      if (ev.type === "ask" && ev.attemptId) return ev.attemptId;
    }
    return null;
  };
  const answerIds = lessons.eventIndex.map((k) => (k >= 0 ? firstAnswerAfter(k) : null));
  const sittingOf = new Map(
    (
      await db.attempt.findMany({
        where: { id: { in: answerIds.filter((x): x is string => !!x) } },
        select: { id: true, practiceSessionId: true },
      })
    ).map((a) => [a.id, a.practiceSessionId]),
  );
  const lessonsLevel = lessons.delivered.map((d, k): Delivery => {
    const answer = answerIds[k];
    const sitting = answer ? sittingOf.get(answer) : undefined;
    return d.level === "exposure" && sitting && participating.has(sitting)
      ? { ...d, level: "participation" }
      : d;
  });
  return {
    delivered: [...lessonsLevel, ...scenes].sort((a, b) => a.day - b.day),
    unreplayed: lessons.unreplayed,
  };
}

type ScenePlan = {
  journeyId: string;
  /** "closed": ended by a request on another journey (v4.3-b51 only), not finished by the child. */
  end?: string;
  extra?: boolean;
  lesson?: unknown;
  scene?: StoredScene;
  items: { purpose: string }[];
};

/**
 * The parent's learning page for one child, as page.tsx and JourneyBox.tsx build it, read at
 * `now`: for each journey, every word its box shows (the skill's name, the mix-up wording, the
 * "try together" line, the journey view and the heads-up) and whether it says "Nothing for you
 * to do now." (JourneyBox.tsx: whenever there is no request for a grown-up).
 */
export async function parentPageOf(
  db: Db,
  parentId: string,
  childId: string,
  nickname: string,
  now: Date,
): Promise<ParentPageEntry[]> {
  const heads = await parentHeadsUps(db, parentId, childId);
  // "v4.3-b51": the box as the page renders it (founder approval, 25 December 2026). Every
  // other version is read exactly as before.
  const rendered = new Map(
    (await renderedBoxes(db, parentId, childId, nickname, now))
      .filter((b) => b.b51)
      .map((b) => [b.journeyId, b]),
  );
  const views = await parentJourneys(db, parentId, childId);
  const mixUps = await db.misconception.findMany({
    where: { code: { in: views.flatMap((r) => (r.mixUp ? [r.mixUp] : [])) } },
    select: { code: true, parentText: true, doTogether: true },
  });
  const names = new Map(
    (
      await db.diagnosticSkill.findMany({
        where: { code: { in: views.map((v) => v.skillCode) } },
        select: { code: true, name: true },
      })
    ).map((k) => [k.code, k.name]),
  );
  return views.map((v) => {
    const box = rendered.get(v.id);
    if (box)
      return {
        journeyId: v.id,
        text: box.text,
        nothingToDo: box.text.includes(NOTHING_TO_DO),
        headsUp: heads.some((x) => x.journeyId === v.id),
      };
    const skillName = names.get(v.skillCode) ?? v.skillCode;
    const m = v.mixUp ? mixUps.find((x) => x.code === v.mixUp) : undefined;
    const mixUpText = journeyFocusWords(
      v.basis,
      skillName.toLowerCase(),
      v.mixUp ? (m?.parentText ?? v.mixUp) : null,
    );
    const doTogether =
      m?.doTogether ?? "Work through a few examples together, away from the screen.";
    const view = journeyForParent(v, nickname, todayInSA(now));
    const h = heads.find((x) => x.journeyId === v.id);
    const words = h ? headsUpWords(nickname, skillName, h.anotherWay, h.note) : null;
    return {
      journeyId: v.id,
      text: JSON.stringify({ skillName, mixUpText, doTogether, view, words }),
      nothingToDo: !view.parentAsked,
      headsUp: !!h,
    };
  });
}

const RUN_END = new Date(START.getTime() + SIMULATED_DAYS * 86_400_000);

/** Each made-up child's own family in the run just written. */
async function familiesOf(db: Db) {
  const out = new Map<string, { parentId: string; childId: string }>();
  for (const [n, p] of PERSONAS.entries()) {
    const parent = await db.user.findUniqueOrThrow({
      where: { email: `standard-${n}@example.com` },
    });
    const child = await db.learnerProfile.findFirstOrThrow({
      where: { nickname: p.name, guardianLinks: { some: { userId: parent.id } } },
    });
    out.set(p.name, { parentId: parent.id, childId: child.id });
  }
  return out;
}

/** What the slice reads for each child, from the database the run just wrote. */
export async function collectSlice(db: Db, run: Run): Promise<SliceChild[]> {
  const codes = new Map(
    (await db.diagnosticSkill.findMany({ select: { id: true, code: true } })).map((k) => [
      k.id,
      k.code,
    ]),
  );
  const end = RUN_END;
  const out: SliceChild[] = [];
  for (const [n, p] of PERSONAS.entries()) {
    const parent = await db.user.findUniqueOrThrow({
      where: { email: `standard-${n}@example.com` },
    });
    const learner = await db.learnerProfile.findFirstOrThrow({
      where: { nickname: p.name, guardianLinks: { some: { userId: parent.id } } },
    });
    const rows = await db.skillJourney.findMany({
      where: { learnerProfileId: learner.id },
      include: { decisions: { orderBy: { seq: "asc" } } },
    });
    const sessions = await db.practiceSession.findMany({
      where: { learnerProfileId: learner.id, kind: "journey" },
      orderBy: { startedAt: "asc" },
      select: {
        id: true,
        skillId: true,
        startedAt: true,
        completedAt: true,
        plan: true,
        attempts: {
          select: {
            skillId: true,
            isCorrect: true,
            misconceptionCode: true,
            hintShown: true,
            exampleShown: true,
            diagnosticItemId: true,
            category: true,
            notSure: true,
            answeredAt: true,
            questionIndex: true,
            diagnosticItem: { select: { generatorKey: true } },
          },
          orderBy: { answeredAt: "asc" },
        },
      },
    });
    const sittings = sessions.map((s) => {
      const plan = s.plan as unknown as ScenePlan;
      const skill = s.skillId ? codes.get(s.skillId)! : "?";
      const main = s.attempts.filter((a) => a.skillId === s.skillId);
      // The sitting's objective: its own skill, or the earlier skill its journey steps back to.
      const mine = rows.find((r) => r.id === plan.journeyId);
      const objectiveAnswers = objectiveAnswerCount(
        s.attempts.map((a) => ({
          skill: a.skillId ? (codes.get(a.skillId) ?? "?") : "?",
          form: a.diagnosticItem?.generatorKey ?? null,
        })),
        {
          skill,
          stepBackSkill: mine?.stepBackSkill ?? null,
          focus: mine ? focusTaught(mine) : null,
        },
      );
      return {
        id: s.id,
        journeyId: plan.journeyId,
        skill,
        startedAt: s.startedAt.getTime(),
        day: calendarDay(s.startedAt),
        completed: s.completedAt !== null,
        extra: plan.extra === true,
        memoryOnly: plan.items.length > 0 && plan.items.every((i) => i.purpose === "later-check"),
        scene: plan.scene
          ? {
              why: plan.scene.why,
              difficultyId: plan.scene.difficultyId,
              steps: plan.scene.steps.length,
              choices: plan.scene.steps.filter((x) => x.choiceId !== null).length,
              done: plan.scene.done,
            }
          : null,
        lesson: !!plan.lesson,
        answers: s.attempts.length,
        objectiveAnswers,
        // As report.ts builds an EvidenceAttempt, so the approved rule reads it the same way.
        mainDetail: main.map((a) => {
          const key = a.diagnosticItem?.generatorKey ?? "";
          return {
            right: a.isCorrect,
            mixUp: a.misconceptionCode,
            helped: a.hintShown || a.exampleShown,
            itemId: a.diagnosticItemId ?? "",
            category: a.category,
            notSure: a.notSure,
            multipleChoice: isGeneratorKey(key) && GENERATORS[key].type === "multiple_choice",
            at: a.answeredAt.getTime(),
            ...(plan.items[a.questionIndex]?.purpose === "transfer" && { transfer: true }),
          };
        }),
        mainAnswers: main.length,
        mainRight: main.filter((a) => a.isCorrect).length,
      };
    });
    const delivered = new Map<string, Awaited<ReturnType<typeof deliveredOf>>>();
    for (const r of rows) delivered.set(r.id, await deliveredOf(db, r));
    const journeys = rows.map((r) => {
      const asked = r.decisions.some((d) => d.kind === "parent_suggested") && r.finishedAt;
      return {
        id: r.id,
        skill: codes.get(r.skillId)!,
        focus: r.mixUp ?? "skill-gap",
        episode: r.episode,
        startedDay: calendarDay(r.startedOn),
        finishedAt: r.finishedAt?.getTime() ?? null,
        closedReason: r.closedReason,
        referredAt: asked ? asked.getTime() : null,
        referredDay: asked ? calendarDay(asked) : null,
        requestMixUp: mixUpAtRequest(
          r.decisions.find((d) => d.kind === "parent_suggested")?.note ?? "",
        ),
        requestUnfinished:
          r.decisions.some((d) => d.kind === "parent_suggested") && r.finishedAt === null,
        confirmedDays: r.decisions
          .filter((d) => d.kind === "independent_confirmed")
          .map((d) => journeyDay(d.decidedOn, 0)),
        delivered: delivered.get(r.id)!.delivered,
        unreplayed: delivered.get(r.id)!.unreplayed,
      };
    });
    const wrongDays: Record<string, number[]> = {};
    for (const a of run.answers.get(p.name)!) {
      if (a.correct || !a.skill) continue;
      const days = (wrongDays[a.skill] ??= []);
      if (!days.includes(calendarDay(a.at))) days.push(calendarDay(a.at));
    }
    // The parent's learning page, as page.tsx and JourneyBox.tsx build it, at the run's end.
    const parentPage = await parentPageOf(db, parent.id, learner.id, p.name, end);
    out.push({
      name: p.name,
      log: run.logs.get(p.name)!,
      journeys,
      sittings,
      wrongDays,
      parentPage,
    });
  }
  return out;
}

/**
 * The gate variants that observe nothing today (A-B51-2 review round 2, blocking 1a). Under v4.3
 * on this seed the children left in them have no referral with a later episode (D1), no
 * parallel journey at a referral (D3), no heads-up at the end (D5) and no journey box at the end
 * (D5/OQ327). Each is pinned to
 * examine exactly GATE_EXAMINED_TODAY (nothing), says so in its title, and fails as soon as it
 * observes something. Every other gate variant must examine something, like a full check.
 */
export const GATE_OBSERVES_NOTHING_TODAY: readonly string[] = [
  SLICE_CHECKS[0].title,
  SLICE_CHECKS[1].title,
  SLICE_CHECKS[6].title,
  // D5/OQ327: the children left (Lerato, Ayo) have no journey box on the page at the end.
  SLICE_CHECKS[8].title,
];
export const GATE_EXAMINED_TODAY: readonly string[] = [];

export type SliceSelection = {
  /** "gate": every check, a known defect for the other children only (default engine);
   * "known": only the known defects, unchanged, where they fail; none: every check unchanged. */
  knownDefects?: "gate" | "known";
};

/** The slice for one engine version and tie order. */
export function sliceSuite(version: EngineVersion, order: Order, select: SliceSelection = {}) {
  const engine = ENGINE_VERSIONS.find((e) => e.version === version)!;
  const scenario: SliceScenario = `${version} ${order}`;
  const tests = SLICE_CHECKS.flatMap((c) => {
    // A measure (G8): one test with every child, asserting the pinned measure (gate and newer
    // engines; the known-defect file runs defects only).
    if (sliceMeasuredChildren(c.title, scenario) !== null)
      return select.knownDefects === "known" ? [] : [{ c, except: [] as readonly string[] }];
    const known = sliceKnownChildren(c.title, scenario);
    if (select.knownDefects === "known") return known.length ? [{ c, except: [] }] : [];
    if (select.knownDefects === "gate" && known.length) return [{ c, except: known }];
    return [{ c, except: [] as readonly string[] }];
  });
  if (!tests.length) return;
  describe(`A-B51-2 slice 1: ${version}, ties ${order}, selection seed ${SLICE_SEED} (drafts off, founder approval applied)`, () => {
    let kids: SliceChild[];
    let b51: B51Child[] = [];
    beforeAll(async () => {
      const run = await runVersion(engine.env, order, SLICE_SEED as (typeof SEEDS)[number]);
      kids = await collectSlice(testDb(), run);
      // LAST: it withdraws the made-up parents' consent (D5).
      if (version === "v4.3-b51")
        b51 = await collectB51(
          testDb(),
          kids,
          await familiesOf(testDb()),
          RUN_END,
          calendarDay,
          run.logs,
        );
    }, 3_000_000);
    afterAll(() => {
      for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", ...Object.keys(engine.env)])
        delete process.env[k];
      resetConfigForTests();
    });
    if (version === "v4.3-b51") {
      for (const c of B51_CHECKS)
        it(c.title, () => {
          const got = c.run(b51, needsHelp(PERSONAS, REFERRED));
          expect(got.problems).toEqual([]);
          expect(got.notObservable, "NOT OBSERVABLE").toEqual([]);
          expect(got.examined, "not observable in this run").not.toEqual([]);
        });
      it("D3: whether the child chose to come back is NOT OBSERVABLE here (not verified by this run); the route tests that verify it exist", () => {
        for (const t of D3_CHOICE_ROUTE_TESTS)
          expect(readFileSync(new URL(t.file, import.meta.url), "utf8"), t.file).toContain(
            `it("${t.title}"`,
          );
      });
    }
    for (const { c, except } of tests) {
      const empty = except.length > 0 && GATE_OBSERVES_NOTHING_TODAY.includes(c.title);
      const title = !except.length
        ? c.title
        : empty
          ? `${c.title}, for every child except ${except.join(", ")} (a known defect for them here; observes nothing today)`
          : `${c.title}, for every child except ${except.join(", ")} (a known defect for them here)`;
      const measured = sliceMeasuredChildren(c.title, scenario);
      it(title, () => {
        const r = c.run(kids.filter((k) => !except.includes(k.name)));
        if (measured !== null) {
          // A measure, not a defect: the children it reports must be exactly the pinned ones.
          expect(r.examined, "not observable in this run").not.toEqual([]);
          const names = [...new Set(r.problems.map((p) => p.split(":")[0]))];
          expect(names.sort(), `measured: ${r.problems.join(" | ")}`).toEqual([...measured].sort());
          return;
        }
        expect(
          r.problems,
          `children: ${[...new Set(r.problems.map((p) => p.split(/[ :]/)[0]))].join(", ")}`,
        ).toEqual([]);
        // Kept apart: never a pass, never a confirmed defect.
        expect(
          r.notObservable,
          `NOT OBSERVABLE (not a confirmed defect): ${r.notObservable.join(" | ")}`,
        ).toEqual([]);
        // Never vacuous: a check that examined nothing is "not observable", never a pass.
        if (!empty) expect(r.examined, "not observable in this run").not.toEqual([]);
        // A gate variant that observes nothing today is pinned to that, so it fails (and must
        // be looked at) as soon as it observes something. It is never evidence that the
        // behaviour is right for anyone.
        else
          expect(
            r.examined,
            "the gate variant now observes something: review it and update GATE_EXAMINED_TODAY",
          ).toEqual(GATE_EXAMINED_TODAY);
      });
    }
  });
}
