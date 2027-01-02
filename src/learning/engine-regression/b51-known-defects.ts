/**
 * A-B51-2: the pinned known-defect lists of the slice and route files, as plain data (no test
 * runner, no database), so the read-only report check (scripts/review/b51-known-defects-check.ts)
 * can import them. b51-slice1.ts re-exports everything here.
 */
import type { EngineVersion, Order } from "./standard";

/** The seed the lists are pinned for: the standard's first (SEEDS[0]; the guard checks it). */
export const PINNED_SEED = 20270301;

export type SliceScenario = `${EngineVersion} ${Order}`;

/** The slice's check titles, in order (b51-slice1.ts SLICE_CHECKS). */
export const SLICE_TITLES = [
  "D1/G6: a failed intervention is never delivered again for the same child and target while the difficulty is open, whatever the journey id",
  "D3: no journey that was open when a grown-up was asked for resumes teaching on that skill (a due memory check stays available)",
  "D3: extra practice never replays an intervention (no lesson or scene in it)",
  "one-day witness: no request for a grown-up on the first day a difficulty on the skill was observed",
  "B8/Q11: no request for a grown-up straight after a sitting whose answers on the main skill were all right",
  "G8 (measured, not a defect until inspected): the children with exposure-only completed sittings match the pinned measure",
  "D5/AC9: the parent page never says 'Nothing for you to do now' for a journey whose heads-up it shows",
  "parent words: the learning page never uses a banned word (standards section 5)",
  "D5/OQ327: the parent page never shows the unconditional 'Nothing for you to do now' default (no review outcome justifies it today)",
] as const;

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
   * "confirmed": a #51 defect against an approved decision (D1, D3, B8 with OQ330 as resolved
   * in FD-0078, D5 with OQ327). G8 is not here: it is a measure (SLICE_MEASURED, OQ329).
   */
  verdict: "confirmed";
  fails: Partial<Record<SliceScenario, readonly string[]>>;
  /**
   * Scenarios where the check could not observe its behaviour at all (nothing to examine): it
   * fails there as "not observable", never a pass. Only newer engines, which have no gate.
   */
  notObservable?: readonly SliceScenario[];
}[] = [
  {
    title: SLICE_TITLES[0],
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
    title: SLICE_TITLES[1],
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
    title: SLICE_TITLES[4],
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
    title: SLICE_TITLES[6],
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
  {
    title: SLICE_TITLES[8],
    issue: "#51",
    verdict: "confirmed",
    note: "A-B51-2, D5 as OQ327 is resolved (FD-0078): JourneyBox.tsx shows the unconditional 'Nothing for you to do now.' default on every journey box with no request for a grown-up, with no review outcome to justify it (read at the end of the run)",
    fails: {
      "v4.3 asc": ["Sipho", "Marike", "Thando", "Lerato-B", "Naledi", "Kagiso"],
      "v4.3 desc": ["Sipho", "Marike", "Thando", "Lerato-B", "Naledi", "Kagiso"],
      "v4.4 asc": ["Sipho", "Lerato", "Ayo", "Naledi"],
      "v4.4 desc": ["Sipho", "Lerato", "Ayo", "Naledi"],
      "v4.5 asc": ["Sipho", "Lerato", "Lerato-B", "Ayo", "Naledi"],
      "v4.5 desc": ["Sipho", "Lerato", "Lerato-B", "Ayo", "Naledi"],
    },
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
    test: "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route after the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
    issue: "#51",
    note: "A-B51-2, D1/G6 route offer (OQ328, FD-0078): during or after the rest the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep) offers explanation 1, the same approved lesson as the journey's explanation A (lessonFor, way 1; OQ326), which failed for this child and target; an offer, not a delivery, and still a route defect",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route during the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
    issue: "#51",
    note: "A-B51-2, D1/G6 route offer (OQ328, FD-0078): during or after the rest the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep) offers explanation 1, the same approved lesson as the journey's explanation A (lessonFor, way 1; OQ326), which failed for this child and target; an offer, not a delivery, and still a route defect",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D1/G6, the journey route after the rest: with fresh evidence, it never offers or delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1; OQ328): with fresh check-up evidence of the same mix-up, the journey route starts episode 2 under a new journey id and offers or delivers explanation A again, which failed (with participation) for this child and target",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D1/G6, the journey route during the rest: with fresh evidence of the same mix-up, it never offers or delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1; OQ328): with fresh check-up evidence of the same mix-up, the journey route starts episode 2 under a new journey id and offers or delivers explanation A again, which failed (with participation) for this child and target",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
    issue: "#51",
    note: "A-B51-2, D5/AC9, read at the end of every simulated day: under v4.3 the parent page shows Marike's heads-up and says 'Nothing for you to do now.' on the same journey on every day from the first heads-up (day 6) until the request (JourneyBox.tsx)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D5/OQ327, read every day: the parent page never shows the unconditional 'Nothing for you to do now' default (no review outcome justifies it today)",
    issue: "#51",
    note: "A-B51-2, D5 as OQ327 is resolved (FD-0078), read every day: the parent page shows the unconditional 'Nothing for you to do now.' default on the days before the request, with no review outcome to justify it (JourneyBox.tsx)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > retries and concurrent starts: both taps return, giving one sitting and one open journey per target",
    issue: "#51",
    note: "A-B51-2, retries and concurrent starts: of two simultaneous taps on the journey route one throws (Prisma unique constraint skill_journeys_previousJourneyId_key in store.ts startJourney) instead of returning; the constraint keeps the data whole, but the route fails a tap",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route after the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
    issue: "#51",
    note: "A-B51-2, D1/G6 route offer (OQ328, FD-0078): during or after the rest the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep) offers explanation 1, the same approved lesson as the journey's explanation A (lessonFor, way 1; OQ326), which failed for this child and target; an offer, not a delivery, and still a route defect",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route during the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
    issue: "#51",
    note: "A-B51-2, D1/G6 route offer (OQ328, FD-0078): during or after the rest the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep) offers explanation 1, the same approved lesson as the journey's explanation A (lessonFor, way 1; OQ326), which failed for this child and target; an offer, not a delivery, and still a route defect",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D1/G6, the journey route after the rest: with fresh evidence, it never offers or delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1; OQ328): with fresh check-up evidence of the same mix-up, the journey route starts episode 2 under a new journey id and offers or delivers explanation A again, which failed (with participation) for this child and target",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D1/G6, the journey route during the rest: with fresh evidence of the same mix-up, it never offers or delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1; OQ328): with fresh check-up evidence of the same mix-up, the journey route starts episode 2 under a new journey id and offers or delivers explanation A again, which failed (with participation) for this child and target",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
    issue: "#51",
    note: "A-B51-2, D5/AC9, read at the end of every simulated day: under v4.3 the parent page shows Marike's heads-up and says 'Nothing for you to do now.' on the same journey on every day from the first heads-up (day 6) until the request (JourneyBox.tsx)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D5/OQ327, read every day: the parent page never shows the unconditional 'Nothing for you to do now' default (no review outcome justifies it today)",
    issue: "#51",
    note: "A-B51-2, D5 as OQ327 is resolved (FD-0078), read every day: the parent page shows the unconditional 'Nothing for you to do now.' default on the days before the request, with no review outcome to justify it (JourneyBox.tsx)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > retries and concurrent starts: both taps return, giving one sitting and one open journey per target",
    issue: "#51",
    note: "A-B51-2, retries and concurrent starts: of two simultaneous taps on the journey route one throws (Prisma unique constraint skill_journeys_previousJourneyId_key in store.ts startJourney) instead of returning; the constraint keeps the data whole, but the route fails a tap",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route after the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
    issue: "#51",
    note: "A-B51-2, D1/G6 route offer (OQ328, FD-0078): during or after the rest the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep) offers explanation 1, the same approved lesson as the journey's explanation A (lessonFor, way 1; OQ326), which failed for this child and target; an offer, not a delivery, and still a route defect",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route during the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
    issue: "#51",
    note: "A-B51-2, D1/G6 route offer (OQ328, FD-0078): during or after the rest the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep) offers explanation 1, the same approved lesson as the journey's explanation A (lessonFor, way 1; OQ326), which failed for this child and target; an offer, not a delivery, and still a route defect",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D1/G6, the journey route after the rest: with fresh evidence, it never offers or delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1; OQ328): with fresh check-up evidence of the same mix-up, the journey route starts episode 2 under a new journey id and offers or delivers explanation A again, which failed (with participation) for this child and target",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D1/G6, the journey route during the rest: with fresh evidence of the same mix-up, it never offers or delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1; OQ328): with fresh check-up evidence of the same mix-up, the journey route starts episode 2 under a new journey id and offers or delivers explanation A again, which failed (with participation) for this child and target",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
    issue: "#51",
    note: "A-B51-2, NOT OBSERVABLE (not a confirmed defect): no heads-up was shown on the parent page on any day before the request, so D5 beside a heads-up is not seen",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D5/OQ327, read every day: the parent page never shows the unconditional 'Nothing for you to do now' default (no review outcome justifies it today)",
    issue: "#51",
    note: "A-B51-2, D5 as OQ327 is resolved (FD-0078), read every day: the parent page shows the unconditional 'Nothing for you to do now.' default on the days before the request, with no review outcome to justify it (JourneyBox.tsx)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > retries and concurrent starts: both taps return, giving one sitting and one open journey per target",
    issue: "#51",
    note: "A-B51-2, retries and concurrent starts: of two simultaneous taps on the journey route one throws (Prisma unique constraint skill_journeys_previousJourneyId_key in store.ts startJourney) instead of returning; the constraint keeps the data whole, but the route fails a tap",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route after the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
    issue: "#51",
    note: "A-B51-2, D1/G6 route offer (OQ328, FD-0078): during or after the rest the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep) offers explanation 1, the same approved lesson as the journey's explanation A (lessonFor, way 1; OQ326), which failed for this child and target; an offer, not a delivery, and still a route defect",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route during the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
    issue: "#51",
    note: "A-B51-2, D1/G6 route offer (OQ328, FD-0078): during or after the rest the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep) offers explanation 1, the same approved lesson as the journey's explanation A (lessonFor, way 1; OQ326), which failed for this child and target; an offer, not a delivery, and still a route defect",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D1/G6, the journey route after the rest: with fresh evidence, it never offers or delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1; OQ328): with fresh check-up evidence of the same mix-up, the journey route starts episode 2 under a new journey id and offers or delivers explanation A again, which failed (with participation) for this child and target",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D1/G6, the journey route during the rest: with fresh evidence of the same mix-up, it never offers or delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1; OQ328): with fresh check-up evidence of the same mix-up, the journey route starts episode 2 under a new journey id and offers or delivers explanation A again, which failed (with participation) for this child and target",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
    issue: "#51",
    note: "A-B51-2, NOT OBSERVABLE (not a confirmed defect): no heads-up was shown on the parent page on any day before the request, so D5 beside a heads-up is not seen",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D5/OQ327, read every day: the parent page never shows the unconditional 'Nothing for you to do now' default (no review outcome justifies it today)",
    issue: "#51",
    note: "A-B51-2, D5 as OQ327 is resolved (FD-0078), read every day: the parent page shows the unconditional 'Nothing for you to do now.' default on the days before the request, with no review outcome to justify it (JourneyBox.tsx)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > retries and concurrent starts: both taps return, giving one sitting and one open journey per target",
    issue: "#51",
    note: "A-B51-2, retries and concurrent starts: of two simultaneous taps on the journey route one throws (Prisma unique constraint skill_journeys_previousJourneyId_key in store.ts startJourney) instead of returning; the constraint keeps the data whole, but the route fails a tap",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route after the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
    issue: "#51",
    note: "A-B51-2, D1/G6 route offer (OQ328, FD-0078): during or after the rest the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep) offers explanation 1, the same approved lesson as the journey's explanation A (lessonFor, way 1; OQ326), which failed for this child and target; an offer, not a delivery, and still a route defect",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route during the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
    issue: "#51",
    note: "A-B51-2, D1/G6 route offer (OQ328, FD-0078): during or after the rest the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep) offers explanation 1, the same approved lesson as the journey's explanation A (lessonFor, way 1; OQ326), which failed for this child and target; an offer, not a delivery, and still a route defect",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > D1/G6, the journey route after the rest: with fresh evidence, it never offers or delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1; OQ328), round 4: with fresh check-up evidence of the referred journey's own target (skill-gap here), the journey route starts episode 2 under a new journey id and delivers explanation A or B again, which failed (with participation) for this child and target. Round 3 saw nothing to judge because its probe gave evidence of another mix-up (WHOLE_NUMBER_THINKING), a probe defect fixed in round 4 (F5)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > D1/G6, the journey route during the rest: with fresh evidence of the same mix-up, it never offers or delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, NOT OBSERVABLE (not a confirmed defect): with fresh evidence of the referred target, the journey route ran all 6 sittings, each in another journey on the skill with another focus (D3 A allows other targets), and offered or delivered no teaching on the referred target in a later episode, so whether a failed strategy comes back is not seen",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
    issue: "#51",
    note: "A-B51-2, NOT OBSERVABLE (not a confirmed defect): no heads-up was shown on the parent page on any day before the request, so D5 beside a heads-up is not seen",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > D5/OQ327, read every day: the parent page never shows the unconditional 'Nothing for you to do now' default (no review outcome justifies it today)",
    issue: "#51",
    note: "A-B51-2, D5 as OQ327 is resolved (FD-0078), read every day: the parent page shows the unconditional 'Nothing for you to do now.' default on the days before the request, with no review outcome to justify it (JourneyBox.tsx)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route after the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
    issue: "#51",
    note: "A-B51-2, D1/G6 route offer (OQ328, FD-0078): during or after the rest the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep) offers explanation 1, the same approved lesson as the journey's explanation A (lessonFor, way 1; OQ326), which failed for this child and target; an offer, not a delivery, and still a route defect",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route during the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
    issue: "#51",
    note: "A-B51-2, D1/G6 route offer (OQ328, FD-0078): during or after the rest the check-up lesson route (startPlannedStep, behind startStepAction and mobileStartStep) offers explanation 1, the same approved lesson as the journey's explanation A (lessonFor, way 1; OQ326), which failed for this child and target; an offer, not a delivery, and still a route defect",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > D1/G6, the journey route after the rest: with fresh evidence, it never offers or delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, D1/G6 (spec 0.9.1 rule 1; OQ328), round 4: with fresh check-up evidence of the referred journey's own target (skill-gap here), the journey route starts episode 2 under a new journey id and delivers explanation A or B again, which failed (with participation) for this child and target. Round 3 saw nothing to judge because its probe gave evidence of another mix-up (WHOLE_NUMBER_THINKING), a probe defect fixed in round 4 (F5)",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > D1/G6, the journey route during the rest: with fresh evidence of the same mix-up, it never offers or delivers a strategy that failed for this target",
    issue: "#51",
    note: "A-B51-2, NOT OBSERVABLE (not a confirmed defect): with fresh evidence of the referred target, the journey route ran all 6 sittings, each in another journey on the skill with another focus (D3 A allows other targets), and offered or delivered no teaching on the referred target in a later episode, so whether a failed strategy comes back is not seen",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
    issue: "#51",
    note: "A-B51-2, NOT OBSERVABLE (not a confirmed defect): no heads-up was shown on the parent page on any day before the request, so D5 beside a heads-up is not seen",
  },
  {
    file: ROUTES_FILE,
    test: "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > D5/OQ327, read every day: the parent page never shows the unconditional 'Nothing for you to do now' default (no review outcome justifies it today)",
    issue: "#51",
    note: "A-B51-2, D5 as OQ327 is resolved (FD-0078), read every day: the parent page shows the unconditional 'Nothing for you to do now.' default on the days before the request, with no review outcome to justify it (JourneyBox.tsx)",
  },
];

/**
 * Measures, not defects (OQ329, FD-0078: exposure-only reading or listening is permitted and
 * never automatically a defect). G8 reports, per scenario, the children with completed sittings
 * that held exposure only (no answer on the objective, no scene choice); the test asserts the
 * pinned children, so a change is seen. None has defect status: the v4.4 witnesses Marike,
 * Thando and Naledi were inspected (A-B51-2 round 3; see the changed-assertions document).
 */
export const SLICE_MEASURED: readonly {
  title: string;
  note: string;
  children: Partial<Record<SliceScenario, readonly string[]>>;
}[] = [
  {
    title: SLICE_TITLES[5],
    note: "A-B51-2, G8 measure (OQ329, FD-0078): completed sittings that held exposure only (no answer on the objective, no scene choice). Measured, not a confirmed defect.",
    children: {
      "v4.3 asc": ["Lerato-B"],
      "v4.3 desc": ["Lerato-B"],
      "v4.4 asc": ["Marike", "Thando", "Lerato-B", "Naledi"],
      "v4.4 desc": ["Marike", "Thando", "Lerato-B", "Naledi"],
      "v4.5 asc": ["Lerato-B"],
      "v4.5 desc": ["Lerato-B"],
      // Observed 25 December 2026: the same child and measure as v4.3.
      // Was Lerato-B until the question 299 correction (25 December 2026): the practice stop now
      // also holds across that child's two journeys on one skill, and in the changed course of
      // the months no completed sitting is exposure only (sittings were examined, none found).
      "v4.3-b51 asc": [],
      "v4.3-b51 desc": [],
    },
  },
];

export const sliceMeasuredChildren = (
  title: string,
  s: SliceScenario,
): readonly string[] | null => {
  const m = SLICE_MEASURED.find((d) => d.title === title);
  return m ? (m.children[s] ?? []) : null;
};

/**
 * The tests that pass on seed 20270301 (both engine-regression files), by full name, and the
 * column counts and total of the check script (scripts/review/b51-known-defects-check.ts).
 * Pinned from the round-4 run: a pass that disappears (skipped, deleted, renamed) fails it.
 */
export const B51_EXPECTED_PASSING: readonly string[] = [
  "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D3: the extra-practice route, not observable today: it refuses (not_available), so 'never replays the failed intervention' is not seen",
  "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > another family's parent reads none of it; after consent is withdrawn no device can start a sitting",
  "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > control: the next day the tutor offers no teaching on the skill",
  "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > runs the version, and every family reaches the request for a grown-up",
  "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D3: the extra-practice route, not observable today: it refuses (not_available), so 'never replays the failed intervention' is not seen",
  "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > another family's parent reads none of it; after consent is withdrawn no device can start a sitting",
  "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > control: the next day the tutor offers no teaching on the skill",
  "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > runs the version, and every family reaches the request for a grown-up",
  "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D3: the extra-practice route, not observable today: it refuses (not_available), so 'never replays the failed intervention' is not seen",
  "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > another family's parent reads none of it; after consent is withdrawn no device can start a sitting",
  "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > control: the next day the tutor offers no teaching on the skill",
  "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > runs the version, and every family reaches the request for a grown-up",
  "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D3: the extra-practice route, not observable today: it refuses (not_available), so 'never replays the failed intervention' is not seen",
  "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > another family's parent reads none of it; after consent is withdrawn no device can start a sitting",
  "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > control: the next day the tutor offers no teaching on the skill",
  "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > runs the version, and every family reaches the request for a grown-up",
  "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > D3: the extra-practice route, not observable today: it refuses (not_available), so 'never replays the failed intervention' is not seen",
  "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > another family's parent reads none of it; after consent is withdrawn no device can start a sitting",
  "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > control: the next day the tutor offers no teaching on the skill",
  "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > retries and concurrent starts: both taps return, giving one sitting and one open journey per target",
  "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > runs the version, and every family reaches the request for a grown-up",
  "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > D3: the extra-practice route, not observable today: it refuses (not_available), so 'never replays the failed intervention' is not seen",
  "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > another family's parent reads none of it; after consent is withdrawn no device can start a sitting",
  "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > control: the next day the tutor offers no teaching on the skill",
  "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > retries and concurrent starts: both taps return, giving one sitting and one open journey per target",
  "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > runs the version, and every family reaches the request for a grown-up",
  "A-B51-2 slice 1: v4.4, ties asc, selection seed 20270301 (drafts off, founder approval applied) > D3: extra practice never replays an intervention (no lesson or scene in it)",
  "A-B51-2 slice 1: v4.4, ties asc, selection seed 20270301 (drafts off, founder approval applied) > G8 (measured, not a defect until inspected): the children with exposure-only completed sittings match the pinned measure",
  "A-B51-2 slice 1: v4.4, ties asc, selection seed 20270301 (drafts off, founder approval applied) > one-day witness: no request for a grown-up on the first day a difficulty on the skill was observed",
  "A-B51-2 slice 1: v4.4, ties asc, selection seed 20270301 (drafts off, founder approval applied) > parent words: the learning page never uses a banned word (standards section 5)",
  "A-B51-2 slice 1: v4.4, ties desc, selection seed 20270301 (drafts off, founder approval applied) > D3: extra practice never replays an intervention (no lesson or scene in it)",
  "A-B51-2 slice 1: v4.4, ties desc, selection seed 20270301 (drafts off, founder approval applied) > G8 (measured, not a defect until inspected): the children with exposure-only completed sittings match the pinned measure",
  "A-B51-2 slice 1: v4.4, ties desc, selection seed 20270301 (drafts off, founder approval applied) > one-day witness: no request for a grown-up on the first day a difficulty on the skill was observed",
  "A-B51-2 slice 1: v4.4, ties desc, selection seed 20270301 (drafts off, founder approval applied) > parent words: the learning page never uses a banned word (standards section 5)",
  "A-B51-2 slice 1: v4.5, ties asc, selection seed 20270301 (drafts off, founder approval applied) > D3: extra practice never replays an intervention (no lesson or scene in it)",
  "A-B51-2 slice 1: v4.5, ties asc, selection seed 20270301 (drafts off, founder approval applied) > G8 (measured, not a defect until inspected): the children with exposure-only completed sittings match the pinned measure",
  "A-B51-2 slice 1: v4.5, ties asc, selection seed 20270301 (drafts off, founder approval applied) > one-day witness: no request for a grown-up on the first day a difficulty on the skill was observed",
  "A-B51-2 slice 1: v4.5, ties asc, selection seed 20270301 (drafts off, founder approval applied) > parent words: the learning page never uses a banned word (standards section 5)",
  "A-B51-2 slice 1: v4.5, ties desc, selection seed 20270301 (drafts off, founder approval applied) > D3: extra practice never replays an intervention (no lesson or scene in it)",
  "A-B51-2 slice 1: v4.5, ties desc, selection seed 20270301 (drafts off, founder approval applied) > G8 (measured, not a defect until inspected): the children with exposure-only completed sittings match the pinned measure",
  "A-B51-2 slice 1: v4.5, ties desc, selection seed 20270301 (drafts off, founder approval applied) > one-day witness: no request for a grown-up on the first day a difficulty on the skill was observed",
  "A-B51-2 slice 1: v4.5, ties desc, selection seed 20270301 (drafts off, founder approval applied) > parent words: the learning page never uses a banned word (standards section 5)",
];
export const B51_PINNED_COUNTS = {
  total: 112,
  confirmed: 62,
  passing: 26,
  setup: 6,
  measured: 4,
  notObservable: 14,
} as const;

/**
 * "v4.3-b51" (A-B51-3 step 10, observed 25 December 2026 on seed 20270301), kept apart so the
 * lists and counts above stay as they were. The slice checks that had NOTHING to look at in the
 * simulated months: no child came back to a target after a request, no other journey stayed open
 * after one (those open at a request closed at that moment), no memory check came after one, and no heads-up was left on the last day. They FAIL as
 * "not observable" and are never counted as verified; `seenIn` names the test that forces the
 * situation. A check here that starts to observe something must be looked at (the pin fails).
 */
export const V43_B51_NOT_OBSERVABLE: readonly { title: string; seenIn: string }[] = [
  {
    title: SLICE_TITLES[0],
    seenIn:
      "engine/b51/journey-route.db.test.ts (AC6; only A failed), engine/b51/routes.db.test.ts (lessons outside a journey)",
  },
  {
    title: SLICE_TITLES[1],
    seenIn: "engine/b51/routes.db.test.ts (a journey under way closes at the request)",
  },
  {
    title: SLICE_TITLES[6],
    seenIn: "b51-routes.engine-regression.test.ts (D5/AC9, read every day)",
  },
  {
    title: "D3: a memory check after a request was already due and carries no teaching (OQ323)",
    seenIn: "engine/b51/routes.db.test.ts (a journey waiting for a memory check keeps that check)",
  },
  {
    title:
      "D3 (replaces the 14-day rest): teaching that genuinely failed is never offered or given again on the target while the difficulty is open",
    seenIn:
      "engine/b51/journey-route.db.test.ts (AC6; only A failed), engine/b51/routes.db.test.ts (lessons outside a journey)",
  },
  {
    title: "D3 (replaces no automatic restart): the same unsuccessful cycle is never run again",
    seenIn: "engine/b51/journey-route.db.test.ts (AC6: no journey starts again)",
  },
  {
    title: "D5: every heads-up is shown in full",
    seenIn: "engine/b51/parent-update.db.test.ts (heads-up on the rendered page)",
  },
  {
    title: "D5: after consent is withdrawn the page shows no heads-up",
    seenIn: "engine/b51/parent-update.db.test.ts (heads-up on the rendered page)",
  },
];

/** How many v4.3-b51 tests the slice and route files hold (both tie orders). */
export const V43_B51_TESTS = 66;

/**
 * The same for the ROUTE suite under "v4.3-b51" (observed 25 December 2026): every start on the
 * target was refused ("not available"), so there was no offer to judge. A refusal agrees with
 * the approved protection (no untried strategy was left) but does not prove it. They FAIL, are
 * never counted as verified, and are kept apart from the older engines' lists.
 */
export const V43_B51_ROUTES_NOT_OBSERVABLE: readonly { title: string; seenIn: string }[] = [
  {
    title:
      "D1/G6, the journey route during the rest: with fresh evidence of the same mix-up, it never offers or delivers a strategy that failed for this target",
    seenIn: "engine/b51/journey-route.db.test.ts (four days after the request; AC6)",
  },
  {
    title:
      "D1/G6, the journey route after the rest: with fresh evidence, it never offers or delivers a strategy that failed for this target",
    seenIn: "engine/b51/journey-route.db.test.ts (four days after the request; AC6)",
  },
  {
    title:
      "D1/G6 route offer, the check-up lesson route during the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
    seenIn:
      "engine/b51/journey-route.db.test.ts (four days after the request); engine/b51/routes.db.test.ts (lessons outside a journey)",
  },
  {
    title:
      "D1/G6 route offer, the check-up lesson route after the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
    seenIn:
      "engine/b51/journey-route.db.test.ts (four days after the request); engine/b51/routes.db.test.ts (lessons outside a journey)",
  },
  {
    title:
      "retries and concurrent starts: both taps return, giving one sitting and one open journey per target",
    seenIn: "engine/b51/journey-route.db.test.ts (two taps at once on a startable target)",
  },
];
