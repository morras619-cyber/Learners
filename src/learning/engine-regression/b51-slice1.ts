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
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";
import type { Db } from "@/db/client";
import { testDb } from "@/db/test-helpers";
import { addDays, dateToDay, daysBetween, todayInSA } from "@/lib/calendar";
import { resetConfigForTests } from "@/lib/config";
import { engineOf, parentJourneys, StoredEvent } from "@/learning/engine/store";
import { parentHeadsUps } from "@/learning/engine/sitting";
import { headsUpWords, journeyFocusWords, journeyForParent } from "@/learning/engine/parent-words";
import type { EngineEvent } from "@/learning/engine/types";
import {
  ENGINE_VERSIONS,
  ORDERS,
  PERSONAS,
  runVersion,
  SEEDS,
  SIMULATED_DAYS,
  type EngineVersion,
  type Order,
  type Run,
} from "./standard";
import {
  extraPracticeProblems,
  failedInterventionProblems,
  fullyRightProblems,
  oneDayProblems,
  parentWordProblems,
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

/** The standard's first simulated day (standard.ts START). */
const START = new Date("2027-03-01T07:00:00Z");
const calendarDay = (d: Date) => daysBetween(todayInSA(START), todayInSA(d)) + 1;
const journeyDay = (startedOn: Date, day: number) =>
  daysBetween(todayInSA(START), addDays(dateToDay(startedOn), day)) + 1;

/** The slice's selection seed: the standard's first (fixed before any run; never swapped). */
export const SLICE_SEED = SEEDS[0];
export type SliceScenario = `${EngineVersion} ${Order}`;
export const SLICE_SCENARIOS: readonly SliceScenario[] = ENGINE_VERSIONS.flatMap((e) =>
  ORDERS.map((o) => `${e.version} ${o}` as SliceScenario),
);

/** The checks, in order, with what each observes. */
export const SLICE_CHECKS: readonly {
  title: string;
  run: (kids: readonly SliceChild[]) => CheckResult;
}[] = [
  {
    title:
      "D1/G6: a failed intervention is never delivered again for the same child and target while the difficulty is open, whatever the journey id",
    run: failedInterventionProblems,
  },
  {
    title:
      "D3: no journey that was open when a grown-up was asked for resumes teaching on that skill (a due memory check stays available)",
    run: staleResumeProblems,
  },
  {
    title: "D3: extra practice never replays an intervention (no lesson or scene in it)",
    run: extraPracticeProblems,
  },
  {
    title:
      "one-day witness: no request for a grown-up on the first day a difficulty on the skill was observed",
    run: oneDayProblems,
  },
  {
    title:
      "B8/Q11: no request for a grown-up straight after a sitting whose answers on the main skill were all right",
    run: fullyRightProblems,
  },
  {
    title: "G8: every completed teaching or practice sitting holds a child action",
    run: participationProblems,
  },
  {
    title:
      "D5/AC9: the parent page never says 'Nothing for you to do now' for a journey whose heads-up it shows",
    run: reassuranceProblems,
  },
  {
    title: "parent words: the learning page never uses a banned word (standards section 5)",
    run: parentWordProblems,
  },
];
export const SLICE_CHECK_TITLES = SLICE_CHECKS.map((c) => c.title);

/**
 * The checks that fail today (A-B51-2, observed 24 December 2026 on seed 20270301; see the
 * A-B51-2 report). Each is a #51 defect A-B51-3 must fix behind its off switch. `fails` names
 * the scenario (version and tie order) and in each the children it fails for.
 *
 * Plainly: under v4.3 the gate's variants of D1, D3 and D5 (every child except the listed ones)
 * observe NOTHING today. The listed children are the only ones referred with a later episode
 * (D1), with a parallel journey (D3), or with a heads-up at the end (D5). Those variants only
 * guard that no other child starts to show the defect; the full checks run, and fail, in the
 * known-defect file. No passing baseline variant exists for them today, so none is added.
 */
export const SLICE_KNOWN_DEFECTS: readonly {
  title: string;
  issue: "#51";
  note: string;
  /**
   * "confirmed": a #51 defect against an approved decision (D1, D3, B8 with Q11 as resolved in
   * #51 comment 8037734868, D5). "measured": a spec measure reported as it fails, whose status
   * as a defect is an open question (G8, open question 329).
   */
  verdict: "confirmed" | "measured";
  fails: Partial<Record<SliceScenario, readonly string[]>>;
  /**
   * Scenarios where the check could not observe its behaviour at all (nothing to examine): it
   * fails there as "not observable", never a pass. Only newer engines, which have no gate.
   */
  notObservable?: readonly SliceScenario[];
}[] = [
  {
    title: SLICE_CHECKS[0].title,
    issue: "#51",
    verdict: "confirmed",
    note: "A-B51-2, D1/G6: after the request for a grown-up, a new episode (a new journey id) on the same child, skill and mix-up starts with explanation A again, then B (store.ts startJourney: startMethod comes from what worked, null after a referral); v4.4 also repeats its step-back lessons, v4.5 restarts skill-gap journeys",
    fails: {
      "v4.3 asc": ["Marike", "Thando", "Lerato-B"],
      "v4.3 desc": ["Marike", "Thando", "Lerato-B"],
      "v4.4 asc": ["Marike", "Thando", "Lerato-B"],
      "v4.4 desc": ["Marike", "Thando", "Lerato-B"],
      "v4.5 asc": ["Lerato", "Marike", "Thando", "Naledi"],
      "v4.5 desc": ["Lerato", "Marike", "Thando", "Naledi"],
    },
  },
  {
    title: SLICE_CHECKS[1].title,
    issue: "#51",
    verdict: "confirmed",
    note: "A-B51-2, D3: a second journey on the skill, open when a grown-up was asked for, carries on teaching after the rest (tutor.ts grownUpPause only rests the skill for RULES.rounds.pauseDays; nothing closes or holds the parallel journey)",
    fails: {
      "v4.3 asc": ["Lerato-B"],
      "v4.3 desc": ["Lerato-B"],
      "v4.4 asc": ["Lerato-B"],
      "v4.4 desc": ["Lerato-B"],
      "v4.5 asc": ["Marike", "Lerato-B"],
      "v4.5 desc": ["Marike", "Lerato-B"],
    },
  },
  {
    title: SLICE_CHECKS[4].title,
    issue: "#51",
    verdict: "confirmed",
    note: "A-B51-2, B8/Q11 (spec B8, FD-0072.6; Q11 resolved by #51 comment 8037734868: a supported fully right sitting prompts reconsideration, never a request): reproduced once the check reads the latest completed sitting with answers on the main skill (review F6). v4.4: Naledi (day 6) and Kagiso (day 7, FR6-ADDSUB mix-up journey) are referred straight after 1 of 1 right on the main skill, and Kagiso again on day 30 after 3 of 3 (skill-gap journey); v4.5: Kagiso on day 3 after 3 of 3",
    fails: {
      "v4.4 asc": ["Naledi", "Kagiso"],
      "v4.4 desc": ["Naledi", "Kagiso"],
      "v4.5 asc": ["Kagiso"],
      "v4.5 desc": ["Kagiso"],
    },
  },
  {
    title: SLICE_CHECKS[5].title,
    issue: "#51",
    verdict: "measured",
    note: "A-B51-2, G8, measured and reported per spec G8: completed teaching sittings that held exposure only (no answer on the objective, no scene choice): Lerato-B under v4.3, v4.4 and v4.5, and under v4.4 also Marike, Thando and Naledi (day 3 and later). Counting only answers on the objective (review round 2, finding 4) added v4.3 and the three v4.4 children; their sittings were not inspected by hand. Whether such a sitting is a defect, or only a sitting the engine must not count as teaching, is open question 329 (the founder also said children may read or listen without being forced to interact on every screen)",
    fails: {
      "v4.3 asc": ["Lerato-B"],
      "v4.3 desc": ["Lerato-B"],
      "v4.4 asc": ["Marike", "Thando", "Lerato-B", "Naledi"],
      "v4.4 desc": ["Marike", "Thando", "Lerato-B", "Naledi"],
      "v4.5 asc": ["Lerato-B"],
      "v4.5 desc": ["Lerato-B"],
    },
  },
  {
    title: SLICE_CHECKS[6].title,
    issue: "#51",
    verdict: "confirmed",
    note: "A-B51-2, D5/AC9: JourneyBox.tsx says 'Nothing for you to do now.' whenever there is no request for a grown-up, including for a journey whose heads-up it shows at the same time (read at the end of the run). Under v4.4 no heads-up is shown at the end of the run, so the check cannot observe it there",
    fails: {
      "v4.3 asc": ["Marike", "Thando", "Lerato-B"],
      "v4.3 desc": ["Marike", "Thando", "Lerato-B"],
      "v4.5 asc": ["Lerato-B"],
      "v4.5 desc": ["Lerato-B"],
    },
    notObservable: ["v4.4 asc", "v4.4 desc"],
  },
];

/**
 * The constructed route tests that fail today (b51-routes.engine-regression.test.ts, outside the
 * CI gate). Each is expected to FAIL until A-B51-3 fixes it; when one passes, remove it here and
 * in the guard, in review.
 */
const ROUTES_FILE = "src/learning/engine-regression/b51-routes.engine-regression.test.ts";
export const B51_ROUTE_KNOWN_DEFECTS: readonly {
  file: string;
  test: string;
  issue: "#51";
  note: string;
}[] = [
  {
    file: ROUTES_FILE,
    test: "A-B51-2 B2 persistence: engine v4.3 (the default), ties asc, drafts off > the bad-day stop still holds after more than 40 later sittings on other skills",
    issue: "#51",
    note: "A-B51-2, B2 persistence (spec 0.9.7): tutor.ts practiceToday reads only the newest 40 journey sittings, so after 41 later sittings on other skills the bad-day stop on the main skill is forgotten and practice is offered again",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 B2 persistence: engine v4.3 (the default), ties desc, drafts off > the bad-day stop still holds after more than 40 later sittings on other skills",
    issue: "#51",
    note: "A-B51-2, B2 persistence (spec 0.9.7): tutor.ts practiceToday reads only the newest 40 journey sittings, so after 41 later sittings on other skills the bad-day stop on the main skill is forgotten and practice is offered again",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D1/G6, the check-up lesson route after the rest never opens an explanation that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1), the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep): during or after the rest it opens explanation 1 (the same lesson as the journey's explanation A, sitting.ts; open question 326), which failed for this child and target; it is opened, not read (open question 328)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D1/G6, the check-up lesson route during the rest never opens an explanation that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1), the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep): during or after the rest it opens explanation 1 (the same lesson as the journey's explanation A, sitting.ts; open question 326), which failed for this child and target; it is opened, not read (open question 328)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D1/G6, the journey start route after the rest (its own family, no probe during the rest): with fresh evidence, it never delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1), after the rest, in a family with no probe during the rest: with fresh check-up evidence, the journey route delivers explanation A again in episode 2 (a new journey id), which failed for this child and target",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D1/G6, the journey start route during the rest: with fresh evidence of the same mix-up, it never delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1): with fresh check-up evidence of the same mix-up after the request for a grown-up, the journey route starts episode 2 under a new journey id and delivers explanation A again, which failed for this child and target",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
    issue: "#51",
    note: "A-B51-2, D5/AC9, read at the end of every simulated day: under v4.3 the parent page shows Marike's heads-up and says 'Nothing for you to do now.' on the same journey on every day from the first heads-up (day 6) until the request for a grown-up (JourneyBox.tsx)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D1/G6, the check-up lesson route after the rest never opens an explanation that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1), the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep): during or after the rest it opens explanation 1 (the same lesson as the journey's explanation A, sitting.ts; open question 326), which failed for this child and target; it is opened, not read (open question 328)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D1/G6, the check-up lesson route during the rest never opens an explanation that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1), the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep): during or after the rest it opens explanation 1 (the same lesson as the journey's explanation A, sitting.ts; open question 326), which failed for this child and target; it is opened, not read (open question 328)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D1/G6, the journey start route after the rest (its own family, no probe during the rest): with fresh evidence, it never delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1), after the rest, in a family with no probe during the rest: with fresh check-up evidence, the journey route delivers explanation A again in episode 2 (a new journey id), which failed for this child and target",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D1/G6, the journey start route during the rest: with fresh evidence of the same mix-up, it never delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1): with fresh check-up evidence of the same mix-up after the request for a grown-up, the journey route starts episode 2 under a new journey id and delivers explanation A again, which failed for this child and target",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
    issue: "#51",
    note: "A-B51-2, D5/AC9, read at the end of every simulated day: under v4.3 the parent page shows Marike's heads-up and says 'Nothing for you to do now.' on the same journey on every day from the first heads-up (day 6) until the request for a grown-up (JourneyBox.tsx)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D1/G6, the check-up lesson route after the rest never opens an explanation that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1), the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep): during or after the rest it opens explanation 1 (the same lesson as the journey's explanation A, sitting.ts; open question 326), which failed for this child and target; it is opened, not read (open question 328)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D1/G6, the check-up lesson route during the rest never opens an explanation that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1), the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep): during or after the rest it opens explanation 1 (the same lesson as the journey's explanation A, sitting.ts; open question 326), which failed for this child and target; it is opened, not read (open question 328)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D1/G6, the journey start route after the rest (its own family, no probe during the rest): with fresh evidence, it never delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1), after the rest, in a family with no probe during the rest: with fresh check-up evidence, the journey route delivers explanation A again in episode 2 (a new journey id), which failed for this child and target",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D1/G6, the journey start route during the rest: with fresh evidence of the same mix-up, it never delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1): with fresh check-up evidence of the same mix-up after the request for a grown-up, the journey route starts episode 2 under a new journey id and delivers explanation A again, which failed for this child and target",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
    issue: "#51",
    note: "A-B51-2, NOT OBSERVABLE (not a confirmed defect): no heads-up was shown on the parent page on any day before the request, so D5 beside a heads-up is not seen",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D1/G6, the check-up lesson route after the rest never opens an explanation that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1), the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep): during or after the rest it opens explanation 1 (the same lesson as the journey's explanation A, sitting.ts; open question 326), which failed for this child and target; it is opened, not read (open question 328)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D1/G6, the check-up lesson route during the rest never opens an explanation that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1), the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep): during or after the rest it opens explanation 1 (the same lesson as the journey's explanation A, sitting.ts; open question 326), which failed for this child and target; it is opened, not read (open question 328)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D1/G6, the journey start route after the rest (its own family, no probe during the rest): with fresh evidence, it never delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1), after the rest, in a family with no probe during the rest: with fresh check-up evidence, the journey route delivers explanation A again in episode 2 (a new journey id), which failed for this child and target",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D1/G6, the journey start route during the rest: with fresh evidence of the same mix-up, it never delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1): with fresh check-up evidence of the same mix-up after the request for a grown-up, the journey route starts episode 2 under a new journey id and delivers explanation A again, which failed for this child and target",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
    issue: "#51",
    note: "A-B51-2, NOT OBSERVABLE (not a confirmed defect): no heads-up was shown on the parent page on any day before the request, so D5 beside a heads-up is not seen",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > D1/G6, the check-up lesson route after the rest never opens an explanation that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1), the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep): during or after the rest it opens explanation 1 (the same lesson as the journey's explanation A, sitting.ts; open question 326), which failed for this child and target; it is opened, not read (open question 328)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > D1/G6, the check-up lesson route during the rest never opens an explanation that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1), the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep): during or after the rest it opens explanation 1 (the same lesson as the journey's explanation A, sitting.ts; open question 326), which failed for this child and target; it is opened, not read (open question 328)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > D1/G6, the journey start route after the rest (its own family, no probe during the rest): with fresh evidence, it never delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1), after the rest, in a family with no probe during the rest: with fresh check-up evidence, the journey route delivers explanation A again in episode 2 (a new journey id), which failed for this child and target",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
    issue: "#51",
    note: "A-B51-2, NOT OBSERVABLE (not a confirmed defect): no heads-up was shown on the parent page on any day before the request, so D5 beside a heads-up is not seen",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > D1/G6, the check-up lesson route after the rest never opens an explanation that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1), the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep): during or after the rest it opens explanation 1 (the same lesson as the journey's explanation A, sitting.ts; open question 326), which failed for this child and target; it is opened, not read (open question 328)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > D1/G6, the check-up lesson route during the rest never opens an explanation that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1), the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep): during or after the rest it opens explanation 1 (the same lesson as the journey's explanation A, sitting.ts; open question 326), which failed for this child and target; it is opened, not read (open question 328)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > D1/G6, the journey start route after the rest (its own family, no probe during the rest): with fresh evidence, it never delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, NOT OBSERVABLE (not a confirmed defect): after the rest, in a family with no probe during the rest, the journey route ran 6 sittings and delivered no teaching, so whether a failed strategy is delivered again is not seen",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
    issue: "#51",
    note: "A-B51-2, NOT OBSERVABLE (not a confirmed defect): no heads-up was shown on the parent page on any day before the request, so D5 beside a heads-up is not seen",
  },
];

export const sliceKnownChildren = (title: string, s: SliceScenario): readonly string[] =>
  SLICE_KNOWN_DEFECTS.find((d) => d.title === title)?.fails[s] ?? [];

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
    select: { startedAt: true, plan: true },
  });
  const scenes = sceneDeliveries(
    sessions.map((s) => {
      const plan = s.plan as unknown as ScenePlan;
      return { journeyId: plan.journeyId, day: calendarDay(s.startedAt), scene: plan.scene };
    }),
    row.id,
  );
  const { rules, opts } = engineOf(row);
  const events = z
    .array(StoredEvent)
    .parse(row.events)
    .map((ev): EngineEvent => (ev.type === "ask" ? { type: "ask", answer: ev.answer } : ev));
  const lessons = lessonDeliveries(row.mixUp, rules, opts, events, row.stepBackSkill, (d) =>
    journeyDay(row.startedOn, d),
  );
  return {
    delivered: [...lessons.delivered, ...scenes].sort((a, b) => a.day - b.day),
    unreplayed: lessons.unreplayed,
  };
}

type ScenePlan = {
  journeyId: string;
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

/** What the slice reads for each child, from the database the run just wrote. */
export async function collectSlice(db: Db, run: Run): Promise<SliceChild[]> {
  const codes = new Map(
    (await db.diagnosticSkill.findMany({ select: { id: true, code: true } })).map((k) => [
      k.id,
      k.code,
    ]),
  );
  const end = new Date(START.getTime() + SIMULATED_DAYS * 86_400_000);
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
        attempts: { select: { skillId: true, isCorrect: true } },
      },
    });
    const sittings = sessions.map((s) => {
      const plan = s.plan as unknown as ScenePlan;
      const skill = s.skillId ? codes.get(s.skillId)! : "?";
      const main = s.attempts.filter((a) => a.skillId === s.skillId);
      // The sitting's objective: its own skill, or the earlier skill its journey steps back to.
      const stepBack = rows.find((r) => r.id === plan.journeyId)?.stepBackSkill ?? null;
      const objectiveAnswers = objectiveAnswerCount(
        s.attempts.map((a) => (a.skillId ? (codes.get(a.skillId) ?? "?") : "?")),
        skill,
        stepBack,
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
 * parallel journey at a referral (D3) and no heads-up at the end (D5). Each is pinned to
 * examine exactly GATE_EXAMINED_TODAY (nothing), says so in its title, and fails as soon as it
 * observes something. Every other gate variant must examine something, like a full check.
 */
export const GATE_OBSERVES_NOTHING_TODAY: readonly string[] = [
  SLICE_CHECKS[0].title,
  SLICE_CHECKS[1].title,
  SLICE_CHECKS[6].title,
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
    const known = sliceKnownChildren(c.title, scenario);
    if (select.knownDefects === "known") return known.length ? [{ c, except: [] }] : [];
    if (select.knownDefects === "gate" && known.length) return [{ c, except: known }];
    return [{ c, except: [] as readonly string[] }];
  });
  if (!tests.length) return;
  describe(`A-B51-2 slice 1: ${version}, ties ${order}, selection seed ${SLICE_SEED} (drafts off, founder approval applied)`, () => {
    let kids: SliceChild[];
    beforeAll(async () => {
      const run = await runVersion(engine.env, order, SLICE_SEED);
      kids = await collectSlice(testDb(), run);
    }, 3_000_000);
    afterAll(() => {
      for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", ...Object.keys(engine.env)])
        delete process.env[k];
      resetConfigForTests();
    });
    for (const { c, except } of tests) {
      const empty = except.length > 0 && GATE_OBSERVES_NOTHING_TODAY.includes(c.title);
      const title = !except.length
        ? c.title
        : empty
          ? `${c.title}, for every child except ${except.join(", ")} (a known defect for them here; observes nothing today)`
          : `${c.title}, for every child except ${except.join(", ")} (a known defect for them here)`;
      it(title, () => {
        const r = c.run(kids.filter((k) => !except.includes(k.name)));
        expect(r.problems).toEqual([]);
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
