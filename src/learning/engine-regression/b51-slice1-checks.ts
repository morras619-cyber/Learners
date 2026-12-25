/**
 * A-B51-2 (issue #51, revision 6.3 and the founder-approved clarifications D1-D6 of #51 comment
 * 8037734868): the observations and checks for the first Grade 6 fractions slice. Pure functions
 * over what a run stored, so each check has positive and negative controls in
 * b51-slice1-checks.test.ts (unit project), and runs on real engine months in b51-slice1.ts.
 *
 * Nothing here changes the engine, a rule or a threshold, and no number is new. The "strategy"
 * of a sitting is read from what the engine stored, using only the slice's approved content
 * (spec 0.9.1, G1a): explanation A, explanation B, the "another way" scene and the earlier-skill
 * lesson, each version 1. The register itself (G1a) does not exist yet: A-B51-3 builds it, and
 * these checks must then agree with it. Anything else is "not available", never invented.
 *
 * Simulated children only. Nothing here is evidence that the app helps real children learn.
 */

import { journey, newTrace, type JourneyOptions } from "@/learning/engine/policy";
import type { EngineRules } from "@/learning/engine/rules";
import type { EngineEvent } from "@/learning/engine/types";
import checkKindsFile from "../../../data/engine/grade6-fractions-check-kinds.json";
import { misconceptionFindings, type Category, type EvidenceAttempt } from "@/diagnosis/evidence";

/** The banned parent words (standards section 5; the same list as parent-words.test.ts). */
export const BANNED_PARENT_WORDS =
  /\b(forgot|forgotten|forgets|forgetting|struggl\w*|master\w*|fail\w*|proven|proof|diagnos\w*|weak\w*|lazy|behind)\b|%|\d+\s*per\s*cent/i;

/** The page line that tells a parent no action is needed (JourneyBox.tsx). */
export const NOTHING_TO_DO = "Nothing for you to do now.";

/** A slice-1 strategy identity: strategy id and version (G1a; version 1 for all of them). */
export type Strategy = string;
export const EXPLANATION_A: Strategy = "explanation-A@1";
export const EXPLANATION_B: Strategy = "explanation-B@1";
/**
 * The "another way" scene is ONE strategy for a target (spec 0.9.1: a new picture or scene with
 * the same strategy is the same intervention), whatever scene id carries it. Whether the G1a
 * register lists one "another way" strategy per mix-up or one per scene is an open question
 * (docs/open-questions.md); until it is answered, this check keys it per target.
 */
export const ANOTHER_WAY: Strategy = "another-way@1";
export const earlierLesson = (skill: string, explanation: number): Strategy =>
  `earlier-lesson:${skill}:${explanation}@1`;

/**
 * How far a strategy reached the child (OQ328, FD-0078): "offered" (asked for or started, not
 * finished), "exposure" (a lesson read or a scene moved through, with no action on the
 * objective) or "participation" (the child answered on the objective or made a choice the scene
 * asked for in it). Only "participation" establishes delivery for failed-strategy protection;
 * re-offering a failed strategy at any level is still a defect. None of the three is supported
 * performance or independent evidence: those stay with the existing evidence rules.
 */
export type DeliveryLevel = "offered" | "exposure" | "participation";
/** One strategy that reached the child, and how far (spec 0.9.1; OQ328). */
export type Delivery = { strategy: Strategy; day: number; level: DeliveryLevel };

/** A stored journey event, as the engine reads it (the stored answer id left out). */
export type JourneyEvent = EngineEvent;

/**
 * The lessons a journey delivered: each lesson the engine asked for AND the child finished
 * reading (its "session" event answers the engine's lesson request). A lesson asked for but not
 * read is not delivered. Replayed with the engine's own generator, read-only. `toDay` turns a
 * journey day into the run's calendar day.
 *
 * Delivered is about what teaching was given, never about what the child understood: reading a
 * lesson is content exposure (founder decision, 24 December 2026). Whether a lesson only read
 * is enough to count as "delivered" for D1 is open question 328.
 *
 * `unreplayed` counts stored events left over after the engine's journey ended: never dropped
 * silently, the journey is then "not observable" (failedInterventionProblems).
 */
export function lessonDeliveries(
  mixUp: string | null,
  rules: EngineRules,
  opts: JourneyOptions,
  events: readonly JourneyEvent[],
  stepBackCode: string | null,
  toDay: (journeyDay: number) => number,
): { delivered: Delivery[]; unreplayed: number; eventIndex: number[] } {
  const trace = newTrace();
  const gen = journey(mixUp, rules, trace, opts);
  let step = gen.next();
  let day = 0;
  const out: Delivery[] = [];
  // Per delivery: the index of the event that read the lesson (-1: offered, not read), so the
  // caller can find the sitting it was read in (by session, never by calendar day).
  const eventIndex: number[] = [];
  let unreplayed = 0;
  for (const [i, ev] of events.entries()) {
    if (ev.type === "elsewhere") {
      trace.elsewhere.push(ev.day);
      continue;
    }
    if (step.done) {
      unreplayed++;
      continue;
    }
    const req = step.value;
    if (ev.type === "visit") day = ev.day;
    if (req.type === "session" && ev.type === "session") {
      const strategy = lessonStrategy(req, stepBackCode);
      if (strategy) {
        out.push({ strategy, day: toDay(day), level: "exposure" });
        eventIndex.push(i);
      }
    }
    step = gen.next(ev);
  }
  // A lesson the engine is asking for now, not yet read: offered.
  if (!step.done && step.value.type === "session") {
    const strategy = lessonStrategy(step.value, stepBackCode);
    if (strategy) {
      out.push({ strategy, day: toDay(day), level: "offered" });
      eventIndex.push(-1);
    }
  }
  return { delivered: out, unreplayed, eventIndex };
}

function lessonStrategy(
  req: { kind: string; method?: string; n?: number },
  stepBackCode: string | null,
): Strategy | null {
  if (req.kind === "lesson") return req.method === "A" ? EXPLANATION_A : EXPLANATION_B;
  if (req.kind === "step-back")
    return earlierLesson(stepBackCode ?? "?", (req.n ?? 1) >= 2 ? 2 : 1);
  return null;
}

/** A journey sitting's stored scene (teaching only). */
export type StoredScene = {
  why: string;
  difficultyId: string;
  steps: { frameId: string; choiceId: string | null }[];
  done: boolean;
};

/**
 * The "another way" scenes a journey delivered: only scenes the child finished (`done`). A scene
 * shown and left, or started and not finished, is not delivered.
 */
export function sceneDeliveries(
  sittings: readonly { journeyId: string; day: number; scene?: StoredScene | null }[],
  journeyId: string,
): Delivery[] {
  return sittings.flatMap((s): Delivery[] => {
    if (s.journeyId !== journeyId || s.scene?.why !== "another-way") return [];
    const level: DeliveryLevel = !s.scene.done
      ? "offered"
      : s.scene.steps.some((x) => x.choiceId !== null)
        ? "participation"
        : "exposure";
    return [{ strategy: ANOTHER_WAY, day: s.day, level }];
  });
}

export type SliceJourney = {
  id: string;
  skill: string;
  /** The journey's mix-up, or "skill-gap" (decision 268): with the skill, the target. */
  focus: string;
  episode: number;
  /** Calendar day (1 = the first simulated day) the journey started (`startedOn`). */
  startedDay: number;
  /** When the journey finished (simulated time), if it did. */
  finishedAt: number | null;
  closedReason: string | null;
  /**
   * When the engine asked for a grown-up: a journey with a `parent_suggested` decision ends
   * there, so this is its finish time (the decision itself carries only a day).
   */
  referredAt: number | null;
  referredDay: number | null;
  /** Question 300: what the request says when the first mix-up no longer showed (`now`: the one
   * that shows instead, null: not known). Absent or null: the request is about `focus`. */
  requestMixUp?: { first: string; now: string | null } | null;
  /**
   * A request for a grown-up is recorded but the journey has no finish time: its moment is
   * unknown, so every check built on the request reports it as not observable.
   */
  requestUnfinished: boolean;
  /** The calendar day of each "can do it alone" decision (RULES.verify). */
  confirmedDays: number[];
  delivered: Delivery[];
  /** Stored events the replay could not use (after the journey ended): not observable if > 0. */
  unreplayed: number;
};

export type SliceSitting = {
  id: string;
  journeyId: string;
  skill: string;
  startedAt: number;
  day: number;
  completed: boolean;
  /** An extra-practice sitting (teaching only, never evidence). */
  extra: boolean;
  /** Every question in it was a memory check ("later-check"). */
  memoryOnly: boolean;
  /** The teaching scene in it, if any. */
  /**
   * The teaching scene in it, if any: `steps` frames moved through, `choices` of them where the
   * child made a choice the scene asked for (an interactive action), `done` finished.
   */
  scene: {
    why: string;
    difficultyId: string;
    steps: number;
    choices: number;
    done: boolean;
  } | null;
  /** A lesson still waiting to be read in it (cleared once read). */
  lesson: boolean;
  /** The child's answers in it (one stored answer per question asked; help tries apart). */
  answers: number;
  /**
   * Answers on the sitting's objective: its own skill, or the earlier skill a step-back lesson
   * in it teaches. Answers on any other skill are not participation in this sitting's teaching.
   */
  objectiveAnswers: number;
  /**
   * Each answer on the sitting's own skill, in order: right or not, the mix-up its wrong answer
   * showed (null: none), and whether help came before it (a hint or an example).
   */
  mainDetail: {
    right: boolean;
    mixUp: string | null;
    helped: boolean;
    /** The kind of question (diagnostic item), its category (null: not classified), "not
     * sure", a tap-the-answer question, and when it was answered (simulated ms). */
    itemId: string;
    category: Category | null;
    notSure: boolean;
    multipleChoice: boolean;
    at: number;
    /** A question of the transfer check ("v4.3-b51-transfer" only). */
    transfer?: boolean;
  }[];
  /** Answers on the sitting's own skill, and how many of them were right. */
  mainAnswers: number;
  mainRight: number;
};

export type SliceChild = {
  name: string;
  log: string[];
  journeys: SliceJourney[];
  sittings: SliceSitting[];
  /** Calendar days with a wrong stored answer, per skill (any session kind). */
  wrongDays: Record<string, number[]>;
  /** The parent's learning page at the end of the run, per journey. */
  parentPage: ParentPageEntry[];
};

/** One journey's box on the parent's learning page (JourneyBox.tsx), as words. */
export type ParentPageEntry = {
  journeyId: string;
  /** Every word the box shows: skill name, mix-up wording, "try together", view, heads-up. */
  text: string;
  nothingToDo: boolean;
  headsUp: boolean;
};

const fmt = (c: SliceChild, j: SliceJourney) => `${c.name} ${j.skill} (${j.focus})`;
const sameTarget = (a: SliceJourney, b: SliceJourney) => a.skill === b.skill && a.focus === b.focus;

/**
 * The outcome of one check: confirmed `problems`, what was `examined` (never vacuous), and what
 * it could NOT observe (`notObservable`: never a pass and never a confirmed defect, kept apart
 * so no child is named a confirmed defect when the honest label is NOT OBSERVABLE).
 */
export type CheckResult = { problems: string[]; examined: string[]; notObservable: string[] };

/** Requests for a grown-up with no finish time: never skipped silently (not observable). */
function unfinishedRequests(kids: readonly SliceChild[]): string[] {
  return kids.flatMap((c) =>
    c.journeys
      .filter((j) => j.requestUnfinished)
      .map(
        (j) =>
          `${c.name} ${j.skill} (${j.focus}): a request for a grown-up with no finish time: NOT OBSERVABLE`,
      ),
  );
}

/**
 * D1 and G6 (spec 0.9.1 rule 1, 0.9.4 point 1): an intervention that failed for this child and
 * target is never delivered again while the difficulty is open. The key is child + skill + focus
 * + strategy, never a journey id: a new episode, a new journey id or a closed journey does not
 * lift it. The difficulty stays open until a later "can do it alone" on the target
 * (RULES.verify). "Failed": delivered in a journey that ended with the request for a grown-up and
 * no "can do it alone" (today's record of a cycle ending with no progress; spec 0.9.1).
 * Interventions not delivered are never failed.
 */
export function failedInterventionProblems(kids: readonly SliceChild[]): CheckResult {
  const problems: string[] = [];
  const notObservable: string[] = unfinishedRequests(kids);
  const examined: string[] = [];
  for (const c of kids)
    for (const r of c.journeys) {
      if (r.unreplayed > 0)
        notObservable.push(
          `${fmt(c, r)}: ${r.unreplayed} stored event(s) after the journey ended were not replayed: its deliveries are NOT OBSERVABLE`,
        );
      if (r.referredDay === null || r.confirmedDays.length) continue;
      // A journey with no request for a grown-up is never a failed episode here (a proxy limit:
      // A-B51-2 report, "not yet testable").
      // Failed: only strategies delivered with the child's participation (OQ328, FD-0078);
      // an offer, an opened lesson or a lesson read is never an established failure.
      const failed = new Set(
        r.delivered.filter((d) => d.level === "participation").map((d) => d.strategy),
      );
      if (!failed.size) continue;
      // Later episodes on the same target: a new journey id, same child, skill and focus.
      const later = c.journeys.filter((j) => sameTarget(j, r) && j.episode > r.episode);
      // Examined only when the target came back at all (a later episode): otherwise there was
      // nothing that could have repeated the failed intervention.
      if (!later.length) continue;
      examined.push(
        `${fmt(c, r)}: failed ${[...failed].join(", ")} (day ${r.referredDay}); ${later.length} later episode(s)`,
      );
      // Open until a later "can do it alone" on this target (day granularity: a delivery on the
      // day of that decision is not counted, so no false alarm).
      const closedDay = Math.min(...later.flatMap((j) => j.confirmedDays), Infinity);
      for (const j of later) {
        for (const d of j.delivered)
          // Any level: re-offering a failed strategy is a defect even if nothing is delivered.
          if (failed.has(d.strategy) && d.day < closedDay)
            problems.push(
              `${fmt(c, j)}: ${d.strategy} ${d.level === "offered" ? "offered" : `delivered (${d.level})`} again on day ${d.day} (journey episode ${j.episode}) after it failed and the grown-up request on day ${r.referredDay}`,
            );
      }
    }
  return { problems, examined, notObservable };
}

/**
 * D3 (spec 0.9.4, blocker 6 witness part 2): no journey that was open when a grown-up was asked
 * for resumes teaching on that skill, during the rest or after it. A due memory check in it
 * (every question a "later-check", no scene) stays available (open question 323), and extra
 * practice is checked apart (extraPracticeProblems).
 */
export function staleResumeProblems(kids: readonly SliceChild[]): CheckResult {
  const problems: string[] = [];
  const notObservable: string[] = unfinishedRequests(kids);
  const examined: string[] = [];
  for (const c of kids)
    for (const r of c.journeys) {
      if (r.referredAt === null) continue;
      const parallel = c.journeys.filter(
        (j) =>
          j.id !== r.id &&
          j.skill === r.skill &&
          // Started strictly before the request: an earlier day, or that day with a sitting
          // before the request.
          (j.startedDay < r.referredDay! ||
            c.sittings.some((s) => s.journeyId === j.id && s.startedAt < r.referredAt!)) &&
          (j.finishedAt === null || j.finishedAt > r.referredAt!),
      );
      // Examined only when another journey on the skill was open at the request.
      if (!parallel.length) continue;
      examined.push(
        `${fmt(c, r)} referred day ${r.referredDay}: ${parallel.length} other journey(s) open on ${r.skill}`,
      );
      for (const j of parallel)
        for (const s of c.sittings)
          if (
            s.journeyId === j.id &&
            s.startedAt > r.referredAt! &&
            !s.extra &&
            !(s.memoryOnly && !s.scene)
          )
            problems.push(
              `${fmt(c, j)}: open at the grown-up request on day ${r.referredDay}, resumed on day ${s.day}`,
            );
    }
  return { problems, examined, notObservable };
}

/**
 * D3 (S6): extra practice is not automatically a different method, and never replays an
 * intervention: an extra-practice sitting carries no lesson, step back or teaching scene.
 */
export function extraPracticeProblems(kids: readonly SliceChild[]): CheckResult {
  const problems: string[] = [];
  const examined: string[] = [];
  for (const c of kids)
    for (const s of c.sittings.filter((x) => x.extra)) {
      examined.push(`${c.name} ${s.skill} day ${s.day}`);
      if (s.scene) problems.push(`${c.name}: extra practice on day ${s.day} showed a scene`);
      if (s.lesson) problems.push(`${c.name}: extra practice on day ${s.day} held a lesson`);
    }
  return { problems, examined, notObservable: [] };
}

/**
 * The one-day witness (issue #51 "Done when"; CLAUDE.md: never "struggling" from one session):
 * no request for a grown-up comes on the first calendar day a difficulty on that skill was
 * observed (a wrong first-try answer on it). The evidence rule for "needs help" itself (two
 * separate days) is tested in src/diagnosis/acceptance.db.test.ts (1b).
 */
export function oneDayProblems(kids: readonly SliceChild[]): CheckResult {
  const problems: string[] = [];
  const notObservable: string[] = unfinishedRequests(kids);
  const examined: string[] = [];
  for (const c of kids)
    for (const j of c.journeys) {
      if (j.referredDay === null) continue;
      const first = Math.min(...(c.wrongDays[j.skill] ?? []), Infinity);
      examined.push(`${fmt(c, j)}: first wrong day ${first}, referred day ${j.referredDay}`);
      if (!(first < j.referredDay))
        problems.push(
          `${fmt(c, j)}: a grown-up was asked for on day ${j.referredDay}, the first day a difficulty on it was observed`,
        );
    }
  return { problems, examined, notObservable };
}

/**
 * B8 and spec Q11, as OQ330 is resolved (FD-0078): the safeguard is anchored to the preceding
 * relevant sitting of the requesting journey (its latest completed sitting before the request
 * with answers on the main skill). If that sitting was fully right (at least one answer, all
 * right, helped or not), a request needs reconsideration first, never straight after.
 *
 * Later genuinely relevant evidence across journeys, in time order, may justify the request:
 * independent (unhelped) wrong answers on the main skill showing the requesting journey's own
 * mix-up, after the anchor and before the request, meeting the existing approved rule for a
 * likely mix-up (`misconceptionFindings`, status "likely"). Unrelated errors (another skill), a different mix-up, a single ambiguous answer or a
 * new journey id never remove the safeguard. A skill-gap journey (no mix-up) has no such
 * evidence in this check. No threshold of its own.
 */
export function fullyRightProblems(kids: readonly SliceChild[]): CheckResult {
  const problems: string[] = [];
  const notObservable: string[] = unfinishedRequests(kids);
  const examined: string[] = [];
  for (const c of kids)
    for (const j of c.journeys) {
      if (j.referredAt === null) continue;
      const anchor = c.sittings
        .filter(
          (s) =>
            s.journeyId === j.id &&
            s.startedAt <= j.referredAt! &&
            s.completed &&
            s.mainAnswers > 0,
        )
        .sort((a, b) => b.startedAt - a.startedAt)[0];
      if (!anchor) continue;
      examined.push(`${fmt(c, j)} day ${j.referredDay}`);
      if (!(anchor.mainAnswers > 0 && anchor.mainRight === anchor.mainAnswers)) continue;
      if (relevantLaterEvidence(c, j, anchor)) continue;
      problems.push(
        `${fmt(c, j)}: a grown-up was asked for on day ${j.referredDay} straight after ${anchor.mainRight}/${anchor.mainAnswers} right on ${j.skill}`,
      );
    }
  return { problems, examined, notObservable };
}

/**
 * OQ330: later relevant evidence across journeys, in time order (see fullyRightProblems). The
 * approved rule itself decides (`misconceptionFindings`, src/diagnosis/evidence.ts: times, days,
 * kinds of question, more times if every answer was a tap): the requesting journey's mix-up must
 * be "likely" from the independent (unhelped) answers on the main skill after the anchor and
 * up to the request. Never re-coded here. Answers with no category are never her own work
 * (report.ts) and are left out. Limit: "grown out of" is not read (no `couldShow` stored here).
 */
function relevantLaterEvidence(c: SliceChild, j: SliceJourney, anchor: SliceSitting): boolean {
  if (j.focus === "skill-gap") return false;
  const later = c.sittings
    .filter(
      (s) =>
        s.skill === j.skill &&
        s.completed &&
        s.startedAt > anchor.startedAt &&
        s.startedAt <= j.referredAt!,
    )
    .flatMap((s) =>
      s.mainDetail
        .filter((a) => !a.helped && a.category !== null)
        .map((a): EvidenceAttempt => ({
          skillCode: s.skill,
          itemId: a.itemId,
          category: a.category!,
          correct: a.right,
          notSure: a.notSure,
          misconception: a.mixUp,
          couldShow: [],
          multipleChoice: a.multipleChoice,
          at: new Date(a.at),
        })),
    );
  return misconceptionFindings(later).some((f) => f.code === j.focus && f.status === "likely");
}

/**
 * How many of a sitting's answers serve what it teaches (founder decision OQ343, FD-0085):
 * its own skill, the earlier skill its journey steps back to (null: none), or a question kind
 * version 4's own data file lists as showing the journey's mix-up. Read straight from that data
 * file, apart from the app's rule (engine/b51/purpose.ts), so that one mistake cannot pass both.
 * `focus` is null for the earlier rules versions, whose approved standards stay as they were.
 */
export const objectiveAnswerCount = (
  answers: readonly { skill: string; form: string | null }[],
  sitting: { skill: string; stepBackSkill: string | null; focus: string | null },
): number => {
  const m = (checkKindsFile.mixUps as Record<string, Record<string, unknown>>)[sitting.focus ?? ""];
  const listed = new Set<string>();
  for (const list of [m?.kinds, m?.application])
    if (Array.isArray(list))
      for (const k of list as { skill: string; form: string }[]) listed.add(`${k.skill}/${k.form}`);
  return answers.filter(
    (a) =>
      a.skill === sitting.skill ||
      a.skill === sitting.stepBackSkill ||
      (a.form !== null && listed.has(`${a.skill}/${a.form}`)),
  ).length;
};

/**
 * What a sitting shows of the child's taking part (founder decision, 24 December 2026). Reading
 * or listening is allowed, and is content EXPOSURE: a "lesson read" tap, navigation, a scene
 * moved through without a choice, or time on a screen never counts. PARTICIPATION needs a
 * relevant cognitive or interactive action on the objective: an answer to a question, or a
 * choice the scene asked for. Neither is understanding: supported and independent
 * understanding are judged only by the existing evidence rules (independence.ts, verify),
 * never here.
 */
export type Participation = "participation" | "exposure";
export const participationOf = (
  s: Pick<SliceSitting, "objectiveAnswers" | "scene">,
): Participation =>
  s.objectiveAnswers > 0 || (s.scene?.choices ?? 0) > 0 ? "participation" : "exposure";

/**
 * G8 (participation, measured and reported per spec G8; founder decision 24 December 2026):
 * every completed teaching or practice sitting holds meaningful participation, not only
 * exposure. As OQ329 is resolved (FD-0078), exposure only is permitted and measured apart; it
 * is a defect only when a required guided action is missing or exposure is credited as
 * teaching, understanding or mastery (an A-B51-3 test requirement).
 */
export function participationProblems(kids: readonly SliceChild[]): CheckResult {
  const problems: string[] = [];
  const examined: string[] = [];
  for (const c of kids)
    for (const s of c.sittings.filter((x) => x.completed)) {
      examined.push(`${c.name} ${s.skill} day ${s.day}`);
      if (participationOf(s) === "exposure")
        problems.push(
          `${c.name}: a ${s.extra ? "practice" : "teaching"} sitting on ${s.skill} (day ${s.day}) held exposure only (no answer on its objective, no scene choice)`,
        );
    }
  return { problems, examined, notObservable: [] };
}

/**
 * D5 and AC9 (no false reassurance): the parent's page never says "Nothing for you to do now"
 * for a journey while it also shows that journey's heads-up (awareness of a difficulty).
 */
export function reassuranceProblems(kids: readonly SliceChild[]): CheckResult {
  const problems: string[] = [];
  const examined: string[] = [];
  for (const c of kids)
    for (const p of c.parentPage.filter((x) => x.headsUp)) {
      const j = c.journeys.find((x) => x.id === p.journeyId);
      examined.push(`${c.name} ${j?.skill ?? p.journeyId}`);
      if (p.nothingToDo)
        problems.push(
          `${c.name} ${j?.skill} (${j?.focus}): heads-up shown, and the page says "${NOTHING_TO_DO}"`,
        );
    }
  return { problems, examined, notObservable: [] };
}

/**
 * D5 as OQ327 is resolved (FD-0078): the unconditional "Nothing for you to do now." default is
 * removed wherever the parent projection uses it, not only beside a heads-up. A no-action line
 * is acceptable only when the current review outcome justifies it, and no review outcome exists
 * today (D2 not built), so every journey box that shows it is a problem.
 */
export function defaultNothingToDoProblems(kids: readonly SliceChild[]): CheckResult {
  const problems: string[] = [];
  const examined: string[] = [];
  for (const c of kids)
    for (const p of c.parentPage) {
      const j = c.journeys.find((x) => x.id === p.journeyId);
      examined.push(`${c.name} ${j?.skill ?? p.journeyId}`);
      if (p.nothingToDo)
        problems.push(`${c.name} ${j?.skill} (${j?.focus}): the page says "${NOTHING_TO_DO}"`);
    }
  return { problems, examined, notObservable: [] };
}

/** Standards section 5: parent wording never uses the banned words. */
export function parentWordProblems(kids: readonly SliceChild[]): CheckResult {
  const problems: string[] = [];
  const examined: string[] = [];
  for (const c of kids)
    for (const p of c.parentPage) {
      examined.push(`${c.name} ${p.journeyId}`);
      const m = BANNED_PARENT_WORDS.exec(p.text);
      if (m) problems.push(`${c.name}: the parent page says "${m[0]}"`);
    }
  return { problems, examined, notObservable: [] };
}
