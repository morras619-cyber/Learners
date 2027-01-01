/**
 * The shared teaching engine's DECISIONS, step by step (founder, 10 December 2026: integrate
 * version 4 into the actual app).
 *
 * Version 4 (the frozen simulation engine, engine-v4.ts) runs a whole three-week journey in one
 * go against a made-up learner. A real child comes back on different days, so here the same
 * logic is written as a GENERATOR: it yields one request at a time (wait for a visit, start a
 * lesson or practice session, ask a question, give help) and receives what happened. Replaying
 * the recorded events (replay.ts) always rebuilds the same position, so a child's journey
 * survives between sessions, devices and server restarts.
 *
 * It is pure: no database, no clock, no randomness, no learner model. It never sees who the
 * child is or the subject; a subject pack turns its requests into real questions.
 *
 * Practice is teaching, never proof. Only answers to "check" and "later-check" questions, given
 * with no hint, example or correction, can confirm independence or retention.
 *
 * EXTRA PRACTICE (founder decision D, 10 December 2026). A child may come back as often as they
 * like; no sitting is refused or thrown away:
 *   - In daily practice, every session teaches: passing it moves the child to less help, even
 *     twice on one day. The short checks alone are asked at most once per calendar day, so
 *     answers from repeated sittings never count as evidence from different days.
 *   - Progress through the teaching window and the earliest referral count distinct practice
 *     days, never sessions; "stuck" counts at most once per day.
 *   - Any other sitting the engine cannot use for its next step (the same day again during the
 *     explanations, or before a later check is due) is an "extra practice" session: teaching
 *     only, its answers are recorded but never evidence.
 *   - Memory checks are fixed by the "can do it alone" milestone (founder approval, 10 December
 *     2026): due 7 and 21 days after it, each with a window. Practice in between never moves
 *     them. A check is the first thing the child does in that sitting, with no help or feedback.
 *     A missed window is "insufficient recent evidence", never forgetting; a catch-up check
 *     follows and is never shown as memory at one or three weeks. Each memory-check decision
 *     records the practice since the milestone: "remembered" only with no practice in the
 *     7 days before; otherwise "alone-while-practising".
 *   - "B helped" is not credited if extra practice happened after the A rounds: B would not be
 *     shown to be the cause.
 *
 * VERSION v4.3 (NOT INDEPENDENTLY VALIDATED; see rules.ts):
 *   - A memory check failed by a child who practised in the 7 days before is
 *     "not-shown-while-practising", never "forgotten". If the mix-up showed, teach again
 *     (version 4); if not, no new lesson: practice at the lightest help, then "can do it alone"
 *     again under version 4's full standard. There is no shorter confirmation check.
 *   - "Practised elsewhere" events (a sitting on the same skill in another open journey) count
 *     in the practice history and block "B helped"; they are never evidence.
 * With FROZEN_V4's rules (version 4's own memory-check timing) and a child who comes at most
 * once a day, the decisions are exactly version 4's (policy.equivalence.test.ts). With the
 * current rules (v4.2) the second memory check can fall on a different day from version 4, so
 * equivalence is not claimed there (policy.retention.test.ts).

 */
import type { EngineRules } from "./rules";
import { afterTeachingVerdict, sameDayOf, type Band } from "./same-day-rules";
import { SHOWN_ALONE } from "./b51/came-back";
import { b51Of, repeatedKindOf, soonerHelpOf, transferOf, wholeDayOf } from "./b51/rules";
import { missesOf, repeatedKinds } from "./b51/repeated-kind";
import { sufficient as enoughEvidence } from "./b51/choose";
import {
  B51_NOT_YET_NOTES,
  PRACTICE_ALONE,
  B51_WHY_UNKNOWN,
  PRACTISED_ELSEWHERE,
  improvingOf,
  MORE_KINDS_REQUEST,
  ONE_KIND_REQUEST,
  ONE_KIND_SWITCH,
  reconsidered,
  requestNoteOf,
  reviewCheckpoint,
  type ReviewOutcome,
  TRANSFER_CUT_SHORT,
} from "./b51/review";
import {
  SUPPORTS,
  type DecisionKind,
  type EarlierState,
  type EngineAnswer,
  type EngineDecision,
  type EngineReply,
  type EngineOutcome,
  type EngineRequest,
  type Method,
  type Purpose,
  type QuestionKind,
  type Activity,
  type Step,
  type Support,
  type VisitFacts,
} from "./types";

/** What the generator writes as it goes (rebuilt on every replay). */
export type Trace = {
  steps: Step[];
  decisions: EngineDecision[];
  /** Every answer, in order, with the day it was given (indexes match decision evidence). */
  answers: (EngineAnswer & { day: number; purpose: Purpose; helped: boolean })[];
  /** Live position, for the app to show (what phase, which help level). */
  phase:
    | "starting"
    | "explaining"
    | "practising"
    | "checking"
    | "waiting-for-later-check"
    | "revising"
    | "finished";
  rung: Support | null;
  /** Days of sittings on this skill in other open journeys ("elsewhere" events), in order. */
  elsewhere: number[];
  /**
   * A-B51-3 ("v4.3-b51" only; D2, D6): the checkpoint reviews, in order. Kept apart from
   * `decisions` (they are not learning conclusions, and the store saves decisions by count).
   * Absent for every other rules version.
   */
  reviews?: B51Review[];
};

/** A-B51-3: one checkpoint review the engine recorded (spec 0.9.2; FD-0076 D2). */
export type B51Review = {
  point: "day-12" | "window-end" | "q107" | "after-reteach" | "repeated-kind";
  day: number;
  /** (a) continue, (b) gather evidence ("we don't know yet"), (c) a qualified-support request.
   * (d) is never returned (R2 inactive). */
  outcome: Exclude<ReviewOutcome, "d">;
  /** v4.3's own measure on the current trajectory (see the checkpoint). */
  improving: boolean;
  /** RULES.some on the journey's answers alone. */
  sufficient: boolean;
  /** The journey's explanations still to give (not failed before, not given yet). */
  remaining: Method[];
  /** The explanation given next on (a), if any. */
  chosen: Method | null;
  /** How many answers the review had (its evidence: t.answers up to here). */
  answers: number;
  reasons: string[];
  /**
   * An outcome (c) that did not end in a request: the checks alone asked before it went well
   * enough, or could not be finished. It is then no longer "not improving", so it never counts as
   * a failure of the explanations given (b51/history.ts).
   */
  setAside?: true;
};

export function newTrace(): Trace {
  return { steps: [], decisions: [], answers: [], phase: "starting", rung: null, elsewhere: [] };
}

type Gen<T> = Generator<EngineRequest, T, EngineReply>;

/** Options for one journey. */
export type JourneyOptions = {
  /**
   * Episode 2 or later of a recurring mix-up (founder approval, 10 December 2026): start with
   * the explanation that worked last time. It is checked afresh like any explanation; nothing
   * from the earlier episode counts as evidence.
   */
  start?: Method | null;
  /** v4.4: the pack has an earlier skill to step back to (fixed when the journey started). */
  stepBack?: boolean;
  /** v4.4: the check-up already showed that the gap starts in the earlier skill: step back first
   * (with the evidence written when the journey started). Needs `stepBack`. */
  prerequisiteFirst?: boolean;
  /** v4.4: the question forms the pack TAGS for transfer for this journey (decision 270: a
   * different application of the skill). Only answers in these forms, never met before in the
   * journey, are transfer evidence. Empty: "not available yet". Absent (pure engine tests
   * only): any form not met before counts. */
  transferForms?: readonly string[];
  /** v4.5: the CAPS phase of the pack's grade (fixed for the journey): question counts. */
  band?: Band;
  /**
   * A-B51-3 ("v4.3-b51" only; G6, FD-0076 D1): explanations that failed before for this child
   * and target (b51/delivery.ts), from the journey's start review. They are not given again.
   * Ignored by every other rules version.
   */
  exclude?: readonly Method[];
  /**
   * A-B51-3 ("v4.3-b51" only; D6): learning days already used in the target's current
   * unresolved chain before this journey (from its start review). The teaching window counts
   * from the chain's first cycle, so a new journey id or another method never resets it. The
   * six-week cap is unchanged. Ignored by every other rules version.
   */
  windowUsed?: number;
};

/** What the checks alone can end in (the joined line reads the latest one when questions run out). */
const ALONE_RESULTS: readonly DecisionKind[] = [
  ...SHOWN_ALONE,
  "forgotten",
  "not-shown-while-practising",
  "late-check-failed",
];
/** No new question is left for a request: the journey ends with what `end` says (WP05 05B). */
class NoQuestionLeft extends Error {
  constructor(readonly end: () => EngineOutcome) {
    super("no new question left");
  }
}

/** The journey for one skill. `code` is the suspected mix-up (null if none was seen). */
export function* journey(...args: Parameters<typeof wholeJourney>): Gen<EngineOutcome> {
  try {
    return yield* wholeJourney(...args);
  } catch (e) {
    if (e instanceof NoQuestionLeft) return e.end();
    throw e;
  }
}

function* wholeJourney(
  code: string | null,
  R: EngineRules,
  t: Trace,
  opts: JourneyOptions = {},
): Gen<EngineOutcome> {
  const start = opts.start ?? null;
  /** v4.4's additions (absent for v4.3 and earlier: every v4.3 path below is unchanged). */
  const V = R.reteach;
  /** v4.5's same-day teaching (absent before v4.5: every v4.4 path below is unchanged). */
  const S = sameDayOf(R);
  /** A-B51-3's first slice (absent before "v4.3-b51": every v4.3 path below is unchanged). */
  const B = b51Of(R);
  /** The transfer check (v4.4, v4.5 and "v4.3-b51-transfer"); null: this version has none. */
  const TR = transferOf(R);
  /** Question 452 (PROPOSED; "v4.3-b51-kind" and the joined line): the repeated-kind rule; null: none. */
  const K = repeatedKindOf(R);
  /** Questions 334 and 339 ("v4.3-b51-joined" only). */
  const whole = wholeDayOf(R);
  /** Issue #168 ("v4.3-b51-sooner" only; no journey can choose it yet). */
  const soonerHelp = soonerHelpOf(R);
  /** K: the kinds already taught once with a worked example of that kind (never a loop). */
  const kindsTaught = new Set<string>();
  const band: Band = opts.band ?? "intermediate";
  /** v4.5: days with a lesson. Checks alone never fall on them (same day = "after teaching"). */
  const lessonDays = new Set<number>();
  /** v4.5: the child ended the last round with "I'm not sure" in a row: another way waits. */
  let tired = false;
  /** v4.5 (decision 275): rounds ended by the child being unsure: "not shown yet", never "did
   * not help", and never a reason to pause. */
  const unsure = new Set<Method | "look">();
  /** How many answers there were at the latest lesson (question 300, B only). */
  let answersAtLesson = 0;
  /** Lessons given, by explanation (v4.4: never a third time). */
  const lessons: Record<Method, number> = { A: 0, B: 0 };
  let stepBacks = 0;
  let switchedEarly = false;
  let transfer: NonNullable<EngineOutcome["transfer"]> | null = null;
  let day = 0;
  /** Sessions started (lessons, guided and extra practice), for the practice history. */
  let sessions = 0;
  /** The latest "can do it alone" day and the sessions up to it (the memory-check schedule). */
  let milestone = 0;
  let sessionsAtMilestone = 0;
  let elsewhereAtMilestone = 0;
  /** The last memory check not passed: was it after recent practice, did the mix-up show? */
  let lastFailed: {
    practised: boolean;
    /** The same, by the journey's own dates only: the one that chooses what the child gets next. */
    ownPractice: boolean;
    mixUpShown: boolean;
    late: boolean;
    /** B only: some answers showed a mix-up, but not this one clearly: why is not known. */
    whyUnknown?: boolean;
  } | null = null;
  let practisedAgain = false;
  /** The latest day of practice on this skill, here or in another open journey. */
  const ownLastPractice = () =>
    Math.max(lastTeach, ...t.elsewhere.filter((d) => d <= day), Number.NEGATIVE_INFINITY);
  /** The joined line's extra facts only make a claim smaller. They never decide whether the child
   * is taught again (`ownPractice`): found in the safety simulation, 31 December 2026. */
  const lastPractice = () =>
    Math.max(
      ownLastPractice(),
      // Never later than the answers read so far, though it can be after `day`: a sitting opened
      // on one day may be finished on another, with practice elsewhere in between.
      ...practisedOn,
      ...workedOn,
    );
  /** Days the child actually came (learning days). Teaching progress counts these. */
  let learn = 0;
  let lastTeach = 0;
  const log = (what: string) => t.steps.push({ day, what });
  const decide = (kind: EngineDecision["kind"], evidence: number[], note: string) =>
    t.decisions.push({ kind, day, evidence, note });

  /** B: the earlier gap's state at the latest visit (b51/earlier-first.ts); null: no such gap. */
  let earlierGap: EarlierState | null = null;
  /** B: the transfer kinds the child had met anywhere by the latest visit (types.ts). */
  let metForms: readonly string[] = [];
  /** Joined line (WP05 05D): days with work on this skill outside this journey. */
  let practisedOn: readonly number[] = [];
  /** Joined line: days the child worked on in one of its own teaching sittings, opened earlier. */
  let workedOn: readonly number[] = [];
  /** Joined line: a check asked for a story question and there was no new one left. */
  let storiesGone = false;
  const did = (f: Omit<VisitFacts, "earlier">) => {
    if (!whole) return;
    metForms = [...new Set([...metForms, ...(f.metForms ?? [])])];
    practisedOn = [...new Set([...practisedOn, ...(f.practisedOn ?? [])])];
    workedOn = [...new Set([...workedOn, ...(f.workedOn ?? [])])];
  };

  /** The child's next sitting: the same day or later (time never goes backwards). */
  const visit = function* (
    reason: "start" | "teaching" | "later-check" | "earlier-first",
    notBefore: number | null = null,
  ): Gen<number> {
    const ev = yield { type: "visit", notBefore, reason } as EngineRequest;
    if (ev.type !== "visit") throw new Error(`expected a visit, got ${ev.type}`);
    if (ev.day < day) throw new Error(`visit day ${ev.day} is before ${day}`);
    if (B) earlierGap = ev.earlier ?? null;
    if (B) metForms = ev.metForms ?? [];
    did(ev);
    return ev.day;
  };
  const session = function* (
    req:
      | { kind: "lesson"; method: Method }
      | { kind: "guided"; support: Support; form?: string }
      | { kind: "extra" }
      | { kind: "step-back"; n: number },
  ): Gen<void> {
    const ev = yield { type: "session", day, ...req } as EngineRequest;
    if (ev.type !== "session") throw new Error(`expected a session, got ${ev.type}`);
    if (req.kind === "lesson") {
      lessons[req.method]++;
      lessonDays.add(day);
      answersAtLesson = t.answers.length;
      if (S) log(`taught explanation ${req.method}`);
    }
    lastTeach = Math.max(lastTeach, day);
    sessions++;
  };
  const ask = function* (
    purpose: Purpose,
    activity: Activity,
    o: {
      kind?: QuestionKind;
      hintBefore?: boolean;
      exampleBefore?: boolean;
      exampleHidden?: boolean;
      helpAfterWrong?: boolean;
      /** K only: a new question of exactly this kind. */
      form?: string;
    } = {},
  ): Gen<{ a: EngineAnswer; i: number }> {
    const ev = yield {
      type: "ask",
      day,
      purpose,
      activity,
      kind: o.kind ?? "new",
      hintBefore: !!o.hintBefore,
      exampleBefore: !!o.exampleBefore,
      exampleHidden: !!o.exampleHidden,
      helpAfterWrong: !!o.helpAfterWrong,
      ...(o.form && { form: o.form }),
    };
    if (ev.type === "no-question" && whole) {
      // Only the kind asked for is used up. A check of a kind missed before cannot go on without
      // it; any other request takes a new question of any kind instead.
      const stillOpen = K && o.form && repeatedKinds(t.answers, K).includes(o.form);
      const missed = stillOpen && purpose === "check" ? missesOf(t.answers, o.form!) : [];
      if (missed.length) throw new NoQuestionLeft(() => noQuestionLeft(purpose, missed));
      const { form, kind, ...rest } = o;
      if (kind === "application" && purpose === "check") storiesGone = true;
      if (form || (kind && kind !== "new")) return yield* ask(purpose, activity, rest);
      throw new NoQuestionLeft(() => noQuestionLeft(purpose));
    }
    if (ev.type !== "ask") throw new Error(`expected an answer, got ${ev.type}`);
    if (o.kind === "application" && purpose === "check") storiesGone = false;
    if ("meanwhile" in ev) {
      if (!whole) throw new Error("only the joined line reads what happened during a sitting");
      did(ev.meanwhile);
    }
    const helped = !!(o.hintBefore || o.exampleBefore);
    t.answers.push({ ...ev.answer, day, purpose, helped });
    return { a: ev.answer, i: t.answers.length - 1 };
  };
  const helpAgain = function* (): Gen<void> {
    const ev = yield { type: "help-again", day };
    if (ev.type !== "help-again") throw new Error(`expected help, got ${ev.type}`);
    lastTeach = Math.max(lastTeach, day);
  };

  /** v4.5: the check after teaching, as long as the evidence needs (afterTeachingVerdict). */
  const afterTeaching = function* (): Gen<{
    got: { a: EngineAnswer; i: number }[];
    helped: boolean;
    tired: boolean;
  }> {
    const got: { a: EngineAnswer; i: number }[] = [];
    for (;;) {
      got.push(yield* ask("after-explain", "independent"));
      const v = afterTeachingVerdict(
        S!,
        band,
        got.map((g) => ({
          correct: g.a.correct,
          notSure: g.a.notSure,
          mixUp: code !== null && g.a.misconception === code,
        })),
      );
      if (v.done) return { got, helped: v.helped, tired: v.tired };
    }
  };

  /** Extra practice sessions so far (decision D). */
  let extras = 0;
  /** A sitting the next step cannot use: extra practice (teaching only, never evidence). */
  const extra = function* (): Gen<void> {
    extras++;
    log("extra practice (teaching, not evidence)");
    const [taught, sat, answered] = [lastTeach, sessions, t.answers.length];
    yield* session({ kind: "extra" });
    try {
      for (let i = 0; i < R.extraPractice.questions; i++) {
        const { a } = yield* ask("extra-practice", "guided", { helpAfterWrong: true });
        if (!a.correct) yield* helpAgain();
      }
    } catch (e) {
      // Only the extra practice stops: nothing rests on it, and the checks still come.
      if (!(e instanceof NoQuestionLeft)) throw e;
      log("no new question left for extra practice: it stops here");
      // Nothing was asked at all: no practice took place, so none is counted or told.
      if (t.answers.length === answered) {
        [lastTeach, sessions] = [taught, sat];
        extras--;
      }
    }
  };
  /** The first sitting on a later calendar day; same-day sittings before it are extra practice. */
  const nextDay = function* (): Gen<number> {
    for (;;) {
      const d = yield* visit("teaching");
      if (d > day) return d;
      yield* extra();
    }
  };
  /**
   * The sitting for a memory check due on day `due`. Coming earlier is practice (teaching only);
   * it never moves the date (founder approval, 10 December 2026).
   */
  const checkVisit = function* (due: number): Gen<number> {
    for (;;) {
      const d = yield* visit("later-check", due);
      if (d >= due) return d;
      day = d;
      yield* extra();
    }
  };

  const explanationsTried: Method[] = [];
  let worked: EngineOutcome["worked"] = null;
  /** B: the explanation a review gave later on (not in the first rounds), until it is shown to
   * have helped: "can do it alone" after it makes it the one that worked. */
  let givenLater: Method | null = null;
  let bEffect: EngineOutcome["bEffect"] = null;
  let improvedAfterExplaining = false;
  let copySign = false;
  let copyingNoticed = false;
  let verifiedDay: number | null = null;
  const decisions: number[] = [];
  let referred: EngineOutcome["referred"] = null;
  let notYetConfirmed = false;
  let insufficientRecentEvidence = false;
  const laterChecks: EngineOutcome["laterChecks"] = [];
  let missedChecks = 0;
  let retaught = false;
  let revised = false;
  let lowestRung: Support | null = null;

  const refer = (reason: string, evidence: number[] = []) => {
    // B (question 300): never on a mix-up the child stopped showing without saying so.
    const why = B
      ? requestNoteOf(
          reason,
          reconsidered(
            code,
            // Extra practice and the transfer check never decide what a request is about.
            t.answers
              .slice(answersAtLesson)
              .filter((a) => a.purpose !== "extra-practice" && a.purpose !== "transfer"),
            R.laterCheck.clearMixUp,
            R.progress.recent,
          ),
        )
      : reason;
    referred = { day, why };
    log(`call in a parent or teacher: ${why}`);
    decide("parent-suggested", evidence, why);
  };
  // ─── A-B51-3 ("v4.3-b51" only; D2): checkpoint reviews, never deadlines ───
  /** D2: one day-12 review per teaching window (reset by each teachDaily, review F5); after
   * (a) or (b) the teaching goes on to that window's end. */
  let day12Reviewed = false;
  /** The journey's own explanations still to give: not failed before (start review), not given
   * yet in this journey. "Another way" is early help in the sittings: the engine does not see
   * it (an honest limit, recorded in the review's reasons). */
  const remainingLessons = (): Method[] =>
    (["A", "B"] as const).filter((m) => !opts.exclude?.includes(m) && lessons[m] === 0);
  /**
   * Outcome (b) "too thin to decide" (spec 0.9.2): RULES.some (5 answers, 2 days, 2 kinds) on
   * the journey's answers, helped ones included, never extra practice (never evidence). A child
   * who cannot manage even with hints never reaches the checks alone, so reading unhelped
   * answers only would keep such a child on (b) for ever, with no honest limitation (a missed
   * referral, 0.9.2 measures). Whether helped answers should count here: teacher review.
   */
  const evidenceEnough = () => {
    const xs = t.answers.filter((a) => a.purpose !== "extra-practice");
    return enoughEvidence({
      answers: xs.length,
      days: new Set(xs.map((a) => a.day)).size,
      categories: new Set(xs.map((a) => a.category)).size,
    });
  };
  const review = (
    point: B51Review["point"],
    improving: boolean,
    remaining: Method[],
    /** What this review could not use, and why (kept with it, for the record). */
    also: string[] = [],
    steady = false,
  ) => {
    const sufficient = evidenceEnough();
    const r = reviewCheckpoint({
      point,
      humanNeed: false,
      remaining: remaining.length > 0,
      improving,
      steady,
      sufficient,
    });
    const rec: B51Review = {
      point,
      day,
      outcome: r.outcome,
      improving,
      sufficient,
      remaining,
      // (a) because an explanation remains, and the child is not improving: it is given next.
      chosen: r.outcome === "a" && !improving && remaining.length ? remaining[0] : null,
      answers: t.answers.length,
      reasons: [...r.reasons, ...also, "another way (early help) is not read by the engine here"],
    };
    (t.reviews ??= []).push(rec);
    log(`review at ${point}: outcome ${rec.outcome} (${r.reasons.join("; ")})`);
    return rec;
  };

  /** B: what a review records when the earlier idea cannot be taught here (an honest limit). */
  const earlierLimit = (): string[] =>
    earlierGap === "unavailable"
      ? ["the check-ups suggest an earlier idea is the gap; no approved teaching for it exists"]
      : [];
  /**
   * B (FD-0067 3a; founder, 25 December 2026): before a request for a grown-up, the earlier idea
   * is taught and checked, then this skill is checked alone again.
   *   - Earlier idea open: this journey waits (visits "earlier-first"; the app offers the earlier
   *     skill instead). It stays open: its explanations are used, so a new journey could neither
   *     teach nor ask for help. The wait uses no learning days and no part of the six weeks.
   *   - Then checks alone, until the store says this skill itself was checked alone enough
   *     (RULES.some answers and days, b51/earlier-first.ts): a check may also be a question on a
   *     related skill, which this engine cannot see and which does not count for this.
   * "request": they did not go well either, or there was nothing to wait for. null: at least
   * `progress.lowShare` right (v4.3's measure), so nothing is asked on them. "capped": these
   * checks were not finished within six weeks of their own start. The teaching's six weeks do not
   * end them: a child who practises once or twice a week still gets an answer (review N1).
   */
  const originalAgain = function* (): Gen<{
    go: "request" | "capped" | null;
    got: { a: EngineAnswer; i: number; day: number }[];
    held: number;
  }> {
    const got: { a: EngineAnswer; i: number; day: number }[] = [];
    const days = new Set<number>();
    const began = day;
    let held = 0;
    if (earlierGap !== "open" && earlierGap !== "reassess") return { go: "request", got, held };
    for (;;) {
      let arrived = false;
      if (earlierGap === "open") {
        log("no request yet: the earlier idea is taught and checked first");
        decide("not-yet-confirmed", [], B51_NOT_YET_NOTES.earlierFirst);
        const from = day;
        while (earlierGap === "open") day = yield* visit("earlier-first");
        held += day - from;
        arrived = true;
        log("the earlier idea is taught and checked: this skill is checked alone again");
      }
      if (!arrived) day = yield* visit("teaching");
      if ((earlierGap as EarlierState | null) === "open") continue;
      if (day - (began + held) > R.calendarCapDays) return { go: "capped", got, held };
      if (!days.has(day)) learn++;
      days.add(day);
      t.phase = "checking";
      for (let i = 0; i < R.checks.perDay; i++)
        got.push({ ...(yield* ask("check", "independent")), day });
      if (earlierGap !== "reassess") break;
    }
    const share = got.filter((g) => g.a.correct).length / got.length;
    log(`checked alone again after the earlier idea: ${Math.round(100 * share)}% right`);
    return { go: share >= R.progress.lowShare ? null : "request", got, held };
  };

  /** v4.4: pause and tell the parent (the referral route, with the reason). */
  const pause = (why: string, evidence: number[]) =>
    refer(`${why}: pause and tell the parent`, evidence);

  /** v4.4: the latest check alone on the earlier skill (the evidence for a pause). */
  let lastEarlier: number[] = [];
  /** v4.4: the transfer check is asked once in a journey. */
  let transferTaken = false;
  /** v4.4: a short check alone on the earlier skill. A gap: under the Stage 24 share right. */
  const earlierCheck = function* (): Gen<{ gap: boolean; ev: number[]; right: number }> {
    const S = V!.stepBack;
    const got: { a: EngineAnswer; i: number }[] = [];
    for (let i = 0; i < S.questions; i++) got.push(yield* ask("earlier-check", "independent"));
    const right = got.filter((g) => g.a.correct).length;
    lastEarlier = got.map((g) => g.i);
    return { gap: right < got.length * S.gapBelow, ev: lastEarlier, right };
  };
  /**
   * v4.4: the step back. With `gate` ("after-b"), first a check alone on the earlier skill: only
   * if it shows the gap is the earlier skill taught (otherwise "not needed"). Without a gate the
   * evidence is the check-up's, written when the journey started. Each step back is a lesson on
   * the earlier skill and, on a later day, the check again; at most V.stepBack.max in a journey.
   */
  const stepBack = function* (
    gate: "after-b" | null,
  ): Gen<"ready" | "not-needed" | "not-repaired"> {
    const S = V!.stepBack;
    let why = "the check-up showed the gap starts in the earlier skill";
    let evidence: number[] = [];
    if (gate) {
      day = yield* nextDay();
      learn++;
      const c = yield* earlierCheck();
      if (!c.gap) {
        log(`earlier skill ${c.right} of ${S.questions} right alone: no step back`);
        decide(
          "step-back-not-needed",
          c.ev,
          `the earlier skill: ${c.right} of ${S.questions} right alone; the gap is in this skill`,
        );
        return "not-needed";
      }
      why = `the earlier skill: ${c.right} of ${S.questions} right alone`;
      evidence = c.ev;
    }
    for (;;) {
      // A step back after its check is in the same sitting; at the very start it is the first
      // sitting; a second step back is on a later day.
      if (stepBacks > 0) {
        day = yield* nextDay();
        learn++;
      } else if (!gate) {
        day = yield* visit("teaching");
        learn++;
      }
      stepBacks++;
      yield* session({ kind: "step-back", n: stepBacks });
      log(`step back ${stepBacks}: the earlier skill taught (${why})`);
      decide("stepped-back", evidence, `step back ${stepBacks}: the earlier skill taught (${why})`);
      day = yield* nextDay();
      learn++;
      const c = yield* earlierCheck();
      if (!c.gap) {
        // Decision 273 (founder, 22 December 2026): the provisional 2-of-3 bar means only "ready
        // to resume teaching this skill". Never mastery, a confirmed repair of the earlier skill,
        // or the difficulty resolved; "can do it alone" still needs its own full standard.
        log(
          `after step back ${stepBacks}: ${c.right} of ${S.questions} right alone on the earlier skill: ready to resume this skill`,
        );
        decide(
          "ready-to-resume",
          c.ev,
          `after step back ${stepBacks}: ${c.right} of ${S.questions} right alone on the earlier skill; ready to resume teaching this skill (not mastery, not a confirmed repair)`,
        );
        return "ready";
      }
      why = `after step back ${stepBacks}: ${c.right} of ${S.questions} right alone on the earlier skill`;
      evidence = c.ev;
      if (stepBacks >= S.max) return "not-repaired";
    }
  };
  /** Every transfer kind of this pack is already known to the child, or there is none. */
  const noNewKind = () =>
    opts.transferForms !== undefined && opts.transferForms.every((f) => metForms.includes(f));
  const notAvailable = () => {
    transfer = { day, shown: null, unfamiliar: 0, available: false };
    log("transfer check: not available yet for this skill");
    decide("transfer-not-available", [], "no unfamiliar transfer questions for this skill yet");
  };
  /** v4.4: the transfer check: unfamiliar questions alone, its own conclusion (decision 270). */
  const transferCheck = function* (): Gen<void> {
    const T = TR!;
    if (noNewKind()) return notAvailable(); // B: met elsewhere since "can do it alone"
    const met = new Set([...t.answers.map((a) => a.form), ...metForms]);
    t.phase = "checking";
    const got: { a: EngineAnswer; i: number; known: boolean }[] = [];
    try {
      for (let i = 0; i < T.questions; i++) {
        const g = yield* ask("transfer", "independent");
        // What the child had met by this answer, during a break in this same sitting too.
        got.push({ ...g, known: met.has(g.a.form) || metForms.includes(g.a.form) });
      }
    } catch (e) {
      // Its own pool is used up: too few answers say nothing, and the memory checks still follow.
      if (!(e instanceof NoQuestionLeft)) throw e;
      if (!got.length) return notAvailable();
    }
    const right = got.filter((g) => g.a.correct).length;
    const seen = got.filter((g) => code !== null && g.a.misconception === code).length;
    // Only answers in a form the child had not met in this journey (B: nor anywhere else) are transfer evidence.
    const tags = opts.transferForms ? new Set(opts.transferForms) : null;
    const fresh = got.filter((g) => !g.known && (!tags || tags.has(g.a.form)));
    const unfamiliar = fresh.length;
    const freshRight = fresh.filter((g) => g.a.correct).length;
    // Too few really unfamiliar questions: we don't know yet (neither shown nor not shown).
    // Cut short: only a "not shown" that the questions not asked could not change is said.
    const missing = T.questions - got.length;
    const open = missing > 0 && seen === 0 && freshRight + missing >= T.passRight;
    const shown = open || unfamiliar < T.passRight ? null : freshRight >= T.passRight && seen === 0;
    transfer = { day, shown, unfamiliar, available: true };
    log(
      `transfer check: ${right} of ${got.length} right alone, ${freshRight} of ${unfamiliar} in a new form: ${shown === null ? "not enough evidence yet" : shown ? "shown" : "not shown"}`,
    );
    decide(
      shown === null
        ? "transfer-not-enough-evidence"
        : shown
          ? "transfer-shown"
          : "transfer-not-shown",
      got.map((g) => g.i),
      `${missing > 0 && shown === null ? `${TRANSFER_CUT_SHORT}: ` : ""}${freshRight} of ${unfamiliar} questions in a form not met before in this journey right alone (${right} of ${got.length} in all${seen ? `; mix-up seen ${seen}` : ""}); not "can do it alone", not memory`,
    );
  };

  /**
   * The whole pool is used up (joined line only): nothing unrelated is asked instead and nothing is
   * made up. The journey ends with "we don't know yet": never a request, never "can do it alone". A
   * "can do it alone" that was already reached stays, and so does what the later checks showed. The
   * decision names the answers of a check that could not be finished. `missed`: only one kind is
   * used up, and those are its misses; or, with `why`, the answers that note is about.
   */
  const noQuestionLeft = (
    purpose: Purpose,
    missed?: number[],
    why: string = B51_NOT_YET_NOTES.noneLeft,
  ): EngineOutcome => {
    log("no new question is left for this: it ends here, and we don't know yet");
    notYetConfirmed = verifiedDay === null;
    // A review that would have asked for help could not be finished: it is no failed teaching.
    const pending = t.reviews?.at(-1);
    if (pending?.outcome === "c") pending.setAside = true;
    const N = B51_NOT_YET_NOTES;
    const last = t.decisions.filter((d) => ALONE_RESULTS.includes(d.kind)).at(-1)?.kind;
    const note = missed
      ? why
      : !last
        ? N.poolEmpty
        : last === "independent-confirmed"
          ? N.poolEmptyAfter
          : SHOWN_ALONE.includes(last)
            ? N.poolEmptyKept
            : N.poolEmptyLost;
    const said = Math.max(-1, ...t.decisions.flatMap((d) => d.evidence));
    const cut =
      purpose === "check" || purpose === "later-check"
        ? t.answers.flatMap((a, i) => (i > said && a.purpose === purpose ? [i] : []))
        : [];
    decide("not-yet-confirmed", missed ?? cut, note);
    return ending();
  };
  /** Everything needed for "can do it alone" but a story question, and none is left (joined line):
   * more checks could never show it, so it ends here and says so. */
  const endWithoutStory = (block: { a: EngineAnswer; i: number }[]): never => {
    const before = t.decisions.some((d) => d.kind === "independent-confirmed");
    const N = B51_NOT_YET_NOTES;
    const seen = block.map((c) => c.i);
    // Question 578: the parent is told when only one kind of question was right alone.
    const one = new Set(block.filter((c) => c.a.correct).map((c) => c.a.form)).size === 1;
    const note = before
      ? one
        ? N.noStoryAgainOneKind
        : N.noStoryAgain
      : one
        ? N.noStoryOneKind
        : N.noStory;
    throw new NoQuestionLeft(() => noQuestionLeft("check", seen, note));
  };
  const ending = (): EngineOutcome => {
    if (copyingNoticed) decide("copying-noticed", [], "follows the worked example; not yet alone");
    t.phase = "finished";
    const v44 = V ? { transfer, stepBacks, switchedEarly } : TR ? { transfer } : {};
    return {
      ...v44,
      worked,
      bEffect,
      explanationsTried,
      copyingNoticed,
      lowestRung,
      verifiedDay,
      decisions,
      laterChecks,
      retaught,
      practisedAgain,
      revised,
      referred,
      notYetConfirmed,
      insufficientRecentEvidence,
      missedChecks,
      lastTeachingDay: lastTeach,
    };
  };

  // 0. Start.
  day = yield* visit("start");
  for (let i = 0; i < R.entryQuestions; i++) yield* ask("entry", "checkup");
  log(`mix-up ${code ?? "none seen"} identified`);
  if (start) log(`a later episode: starting with explanation ${start}, which worked last time`);

  // 1. Explanations A (twice, as a comparison) and then B. A later episode starts with the
  // explanation that worked before (A is already first; B first means B, then A).
  t.phase = "explaining";
  // v4.4: one round of A, then B (never A twice).
  const order0: Method[] =
    start === "B" ? ["B", "A"] : V || !R.bCredit.repeatA ? ["A", "B"] : ["A", "A", "B"];
  // A-B51-3: never an explanation that failed before for this target.
  const order = B ? order0.filter((m) => !opts.exclude?.includes(m)) : order0;
  const aRounds: number[] = [];
  /** Extra practice sessions before the B round started (B is credited only with none since). */
  let extrasBeforeB = 0;
  let elsewhereBeforeB = 0;
  /** Joined line: practice outside the journey since the round before B (that day included: which
   * came first is not known). */
  let bSince = 0;
  const outsideDuringB = () => practisedOn.some((d) => d >= bSince);
  /** v4.4: paused (the parent is told); nothing more is taught. */
  let paused = false;
  /** v4.4: how the step back went (null: none was tried). */
  let stepBackResult: "ready" | "not-needed" | "not-repaired" | null = null;
  if (V && opts.stepBack && opts.prerequisiteFirst) {
    // The check-up showed the gap starts in the earlier skill: step back first. Whatever its
    // result, explanations A and B follow; the parent is told only after they have been given.
    t.phase = "explaining";
    stepBackResult = yield* stepBack(null);
  }
  for (const [r, m] of order.entries()) {
    if (m === "B") {
      extrasBeforeB = extras;
      elsewhereBeforeB = t.elsewhere.length;
      bSince = day;
    }
    // The first lesson may be on the day the journey starts; each round after that on a new day.
    // (v4.4: after a step back first, the first lesson too is on a new day.)
    // v4.5: another way may come the same day (a new sitting: a break first), unless the child
    // ended the last round with "I'm not sure" in a row; then it waits for another day.
    const before = day;
    day =
      (r === 0 && stepBacks === 0) || (S && !tired) ? yield* visit("teaching") : yield* nextDay();
    if (r === 0 || day > before) learn++;
    tired = false;
    yield* session({ kind: "lesson", method: m });
    if (!explanationsTried.includes(m)) explanationsTried.push(m);
    const got: { a: EngineAnswer; i: number }[] = [];
    /** v4.4: clearly confused during this explanation (another one follows at once). */
    let confused = false;
    const more = r < order.length - 1;
    if (S) {
      // v4.5: guided practice at once (teaching: help after a wrong try, never evidence), then
      // the check after teaching, as long as the evidence needs (afterTeachingVerdict).
      for (let i = 0; i < S.guidedAfterLesson[band]; i++) {
        const { a } = yield* ask("practice", "guided", { helpAfterWrong: true });
        if (!a.correct) yield* helpAgain();
      }
      const c = yield* afterTeaching();
      got.push(...c.got);
      tired = c.tired;
      if (tired) unsure.add(m);
    }
    rounds: for (let d = 0; d < (S ? 0 : R.afterExplain.days); d++) {
      if (d > 0) {
        day = yield* nextDay();
        learn++;
      }
      for (let i = 0; i < R.afterExplain.perDay; i++) {
        got.push(yield* ask("after-explain", "independent"));
        if (
          V &&
          more &&
          got.length >= V.confused.minAnswers &&
          got.length < R.afterExplain.days * R.afterExplain.perDay &&
          got.filter((g) => g.a.correct).length < got.length * V.confused.belowShare
        ) {
          confused = true;
          break rounds;
        }
      }
    }
    const right = got.filter((g) => g.a.correct).length;
    if (m === "A") aRounds.push(right);
    const seen = got.filter((g) => code !== null && g.a.misconception === code).length;
    const ok = S
      ? right >= S.afterTeaching.right && right >= got.length * S.afterTeaching.share && seen === 0
      : right >= R.afterExplain.right && seen === 0;
    log(
      `explanation ${m}: ${right} of ${got.length} right alone, mix-up seen ${seen}: ${ok ? "worked" : S && unsure.has(m) ? "not shown yet (child unsure)" : "did not work"}`,
    );
    if (ok) {
      improvedAfterExplaining = true;
      const ev = got.map((g) => g.i);
      if (m === "A") {
        worked = "A";
        decide(
          "explanation-worked",
          ev,
          start === "A" ? "explanation A worked again, checked afresh" : "explanation A worked",
        );
      } else if (start === "B") {
        worked = "B";
        decide("explanation-worked", ev, "explanation B worked again, checked afresh");
      } else if (B && aRounds.length === 0) {
        // F13: no A round in this journey (A failed before for this target): B worked, but
        // "B helped" (B better than A here) cannot be claimed with no A to compare.
        worked = "B";
        decide("explanation-worked", ev, "explanation B worked (A was not given this time)");
      } else if (
        aRounds.every((x) => x <= R.bCredit.aMaxRight) &&
        extras === extrasBeforeB &&
        t.elsewhere.length === elsewhereBeforeB &&
        !outsideDuringB()
      ) {
        worked = "B";
        bEffect = "B helped";
        decide(
          "b-helped",
          ev,
          V ? "A showed no learning; B did" : "A twice showed no learning; B did",
        );
      } else if (t.elsewhere.length !== elsewhereBeforeB || outsideDuringB()) {
        bEffect = "improved, B not shown to be the cause";
        log("practice on this skill in another journey during the B round: B is not credited");
        decide(
          "b-not-shown",
          ev,
          "practice on this skill elsewhere alongside B; B is not shown to be the cause",
        );
      } else if (extras !== extrasBeforeB) {
        bEffect = "improved, B not shown to be the cause";
        log("extra practice during the B round: B is not credited");
        decide("b-not-shown", ev, "extra practice alongside B; B is not shown to be the cause");
      } else {
        bEffect = "improved, B not shown to be the cause";
        log(`already ${aRounds.join(" then ")} of 4 right after A: B is not credited`);
        decide("b-not-shown", ev, "improving already with A; B is not shown to be the cause");
      }
      // v4.5: on the day of the lesson, this is a first sign after teaching, never "alone".
      if (S) t.decisions.at(-1)!.note += "; after teaching, the same day: not yet shown alone";
      break;
    }
    if (V && more) {
      // v4.4: the next explanation is a different one (never the same again), and why.
      const next = order[r + 1];
      if (confused) switchedEarly = true;
      decide(
        "switched-method",
        got.map((g) => g.i),
        confused
          ? `clearly confused during explanation ${m} (${right} of ${got.length} right first time): explanation ${next} at once`
          : S && tired
            ? `child unsure after explanation ${m}: not shown yet whether it helped ("not sure" ${S.notSureInARow} times in a row, ${right} of ${got.length} right); explanation ${next}, a different way, on another day`
            : S
              ? `explanation ${m} did not help yet (${right} of ${got.length} right after teaching): explanation ${next}, a different way, today if the child carries on`
              : `explanation ${m} did not work (${right} of ${got.length} right alone): explanation ${next}, a different way`,
      );
    }
  }
  // v4.5: when the explanations were all given and checked on ONE day, nothing is decided from
  // that one day (CLAUDE.md: never from one session). The next sitting, on a later day, starts
  // with a short check after teaching on fresh questions (the same adaptive length); only if
  // that does not go well either does v4.4's route below go on (step back, or pause and tell).
  if (V && S && !improvedAfterExplaining) {
    // Only answers on a day after the last lesson are a fresh look (review, 22 December 2026).
    const lastLesson = Math.max(...lessonDays);
    if (!t.answers.some((a) => a.purpose === "after-explain" && a.day > lastLesson)) {
      day = yield* nextDay();
      learn++;
      const { got: again, helped, tired: lookUnsure } = yield* afterTeaching();
      if (lookUnsure) unsure.add("look");
      const right = again.filter((g) => g.a.correct).length;
      log(
        `a later day after explanations ${explanationsTried.join(" and ")}: ${right} of ${again.length} right alone: ${helped ? "improved" : lookUnsure ? "not shown yet (child unsure)" : "not yet"}`,
      );
      if (helped) {
        improvedAfterExplaining = true;
        worked = explanationsTried.at(-1)!;
        bEffect = explanationsTried.length > 1 ? "improved, B not shown to be the cause" : null;
        decide(
          explanationsTried.length > 1 ? "b-not-shown" : "explanation-worked",
          again.map((g) => g.i),
          `checked again on a later day after explanations ${explanationsTried.join(" and ")}: ${right} of ${again.length} right alone; not yet "can do it alone"`,
        );
      }
    }
  }
  // v4.4: B did not work either. Step back to the earlier skill, only with evidence that it is
  // the gap (and only if fewer than two step backs were given). Then, unless the step back
  // made the child ready to resume this skill, pause and tell the parent: never run on through the same
  // teaching. The reason names only what was actually tried.
  // v4.5 (decision 275): an "unsure" round is not evidence that teaching failed. The step back
  // is still offered, but nothing claims "A and B have not worked" and it never leads to a
  // pause: the child goes on to practice with help (the help ladder) instead.
  if (V && !improvedAfterExplaining) {
    const before = stepBacks;
    const after = opts.stepBack && stepBacks < V.stepBack.max ? yield* stepBack("after-b") : null;
    if (after !== "ready" && S && unsure.size > 0)
      log("a round ended with the child unsure: no pause; practice with help next");
    else if (after !== "ready") {
      // Every route names only what actually happened in this journey.
      const why =
        after === "not-repaired" || (after === null && stepBackResult === "not-repaired")
          ? "explanations A and B and the step back have not worked"
          : before > 0
            ? after === "not-needed"
              ? "after a step back, explanations A and B have not worked; the earlier step is not the gap now"
              : "after a step back, explanations A and B have not worked"
            : after === "not-needed"
              ? "explanations A and B have not worked; the earlier step is not the gap"
              : "explanations A and B have not worked; there is no earlier step to go back to";
      pause(why, after !== null || before > 0 ? lastEarlier : []);
      paused = true;
    }
  }

  /** Daily practice with short checks alone, until verified, referred, or the window ends. */
  const teachDaily = function* (
    startRung: number,
    until: number,
    /** B: a lesson was just given again, in this same sitting (teachAgain). */
    retaughtNow = false,
    /** #168 ("v4.3-b51-sooner" only): practice without a lesson, after a missed memory check. */
    practiceOnly = false,
  ): Gen<"verified" | "referred" | "not yet"> {
    let rung = startRung;
    let stuck = 0;
    let best = -1;
    // Review F5: each window (the first, and each re-teach after forgetting) has its own day 12.
    day12Reviewed = false;
    const checks: { a: EngineAnswer; i: number; day: number }[] = [];
    let blockStart = 0;
    let need: number = R.verify.firstBlock;
    let extending = 0;
    /** `whole` only: how many answers the block had when its one slip was forgiven. */
    let firstPart: number | null = null;
    let checkDays = 0;
    const startLearn = learn;
    let startDay = day;
    let capped = false;
    /** The day the checks alone were last asked, and the last day "stuck" was counted. */
    let checkedOn = -1;
    let stuckOn = -1;
    /** v4.5: the day of the last practice sitting (one a day, as before v4.5). */
    let sessionsOn = -1;
    let first = true;
    /**
     * A-B51-4 correction (FD-0084; B only): the window end is a REVIEW, never a stop by itself.
     * It decides only when the latest explanation had its own fair try: `progress.recent` checks
     * alone since it, or the engine's own "cannot yet manage even with hints" (counted afresh
     * from it). Until then practice and checks go on. Teaching also goes on while the child
     * improves (v4.3's measure), reviewed again after each further `progress.recent` checks.
     * Limits, all existing: each explanation is given once, and `calendarCapDays` (six weeks).
     */
    let lessonMark = 0;
    let reviewMark = 0;
    /**
     * B (founder, 25 December 2026: a selected explanation must really be used): a lesson given
     * from here on is followed by practice in the SAME sitting. Checks alone wait for another day.
     */
    let sameSitting = !!B && retaughtNow;
    /**
     * B: a mix-up came back and the explanation that helped before was given again. It gets the
     * first lesson's own fair try and measure (`afterExplain`: 4 answers alone, 3 right); when
     * that fails and the mix-up clearly shows (`laterCheck.clearMixUp`), this is an unresolved
     * mix-up, and the explanation not yet given follows. No mix-up: forgetting, so nothing is
     * switched early (question 348).
     */
    let reteachToCheck = !!B && retaughtNow;
    let teachSooner = soonerHelp && practiceOnly;
    /**
     * #168: the explanation given early, until a review reaches the point where it would have
     * given it. That review still counts it as the next step and then gives it its fair try, but
     * it is not taught twice. So a request to a grown-up passes the same reviews as without #168.
     */
    let givenEarly: Method | null = null;
    /** #168: whether any explanation came early in this window. */
    let earlyLesson = false;
    const stillToGive = () =>
      givenEarly ? [...remainingLessons(), givenEarly].sort() : remainingLessons();
    const earlyNote = () =>
      givenEarly
        ? [`explanation ${givenEarly} was already given early; it is counted here, not repeated`]
        : [];
    let windowReview: B51Review | null = null;
    const latest = () => checks.slice(-R.progress.recent);
    const cannotManage = () => rung < R.practice.lowestRung && stuck >= 4;
    const triedSinceLesson = () =>
      checks.length - lessonMark >= R.progress.recent || cannotManage();
    /** An earlier journey in this unresolved chain already used a whole window. "Can do it
     * alone" ends the chain (D6): after it, the days used before no longer count. */
    const chainHadWindow = !!B && (opts.windowUsed ?? 0) >= R.window && decisions.length === 0;
    const oneShare = (xs: typeof checks) =>
      xs.length ? xs.filter((c) => c.a.correct).length / xs.length : 0;
    /** Gives the explanation a review chose, at the next sitting. False: the six weeks passed. */
    const giveChosen = function* (m: Method, early = false): Gen<boolean> {
      // A review's own explanation comes now, so #168 gives none after it.
      if (!early) teachSooner = false;
      if (m === givenEarly) {
        givenEarly = null;
        lessonMark = reviewMark = checks.length;
        stuck = 0;
        best = -1;
        return true;
      }
      // The parent's "what comes next" follows the phase until the lesson starts.
      if (early) t.phase = "explaining";
      const d2 = yield* visit("teaching");
      if (early) t.phase = "practising";
      if (d2 - startDay > R.calendarCapDays) {
        day = d2;
        return false;
      }
      if (d2 > day) learn++;
      day = d2;
      yield* session({ kind: "lesson", method: m });
      if (!explanationsTried.includes(m)) explanationsTried.push(m);
      givenLater = m;
      // Its own fair try: what came before it is not evidence against it.
      lessonMark = reviewMark = checks.length;
      sameSitting = true;
      reteachToCheck = false;
      stuck = 0;
      best = -1;
      return true;
    };
    /**
     * B (FD-0067 3a): whether a request may go now; null: teaching goes on instead. The review
     * (c) is already decided, so its checks run to their end: the days they take are no part of
     * the six weeks of teaching. Six weeks of their own without finishing: "capped", no request.
     */
    const beforeRequest = function* (): Gen<"request" | "capped" | null> {
      const reviewed = t.reviews!.at(-1)!;
      const began = day;
      const go = yield* checkedAlone();
      startDay += day - began;
      if (go !== "request") reviewed.setAside = true;
      if (go === null) backToPractice();
      return go;
    };
    const checkedAlone = function* (): Gen<"request" | "capped" | null> {
      // Review E2: a child who cannot yet manage even with hints is never asked anything alone,
      // so nothing would be known about this skill without help. It is asked first: the same
      // `progress.recent` checks alone since the latest explanation as every other review needs.
      const from = checks.length;
      let began = day;
      for (;;) {
        // The earlier idea first; it can also show while these checks are asked (review S1).
        if (earlierGap === "open" || earlierGap === "reassess") {
          const before = day;
          const r = yield* originalAgain();
          began += day - before;
          for (const c of r.got) checks.push(c);
          if (r.got.length) checkedOn = day;
          if (r.go !== "request") return r.go;
        }
        if (checks.length - lessonMark >= R.progress.recent) break;
        day = yield* nextDay();
        if (day - began > R.calendarCapDays) return "capped";
        if ((earlierGap as EarlierState | null) === "open") continue;
        learn++;
        checkDays++;
        checkedOn = day;
        t.phase = "checking";
        for (let i = 0; i < R.checks.perDay; i++)
          checks.push({
            ...(yield* ask("check", "independent", {
              kind: checkDays % 2 === 0 && i === R.checks.perDay - 1 ? "application" : "new",
            })),
            day,
          });
      }
      if (checks.length === from || oneShare(latest()) < R.progress.lowShare) return "request";
      log("checked alone before a request: at least half right, so teaching goes on");
      return null;
    };
    /** The checks alone went well enough: practice goes on with the lightest help. */
    const backToPractice = () => {
      rung = R.practice.lowestRung;
      stuck = 0;
      best = -1;
      reviewMark = checks.length;
    };

    // ─── Question 452 (K only; PROPOSED): one kind of question wrong again and again ───
    /** A passed check block that waits until every repeated kind was right once more, alone. */
    let held: typeof checks | null = null;
    /** The kind to teach at the next practice (a worked example of it). */
    let teachKind: string | null = null;
    /** The kind just taught: the first question of the next checks alone. */
    let watchKind: string | null = null;
    /** The words for a journey that ends while kinds are still open; null: none is. */
    const kindsNote = () => {
      const open = K ? repeatedKinds(t.answers, K).length : 0;
      return open === 0
        ? null
        : open === 1
          ? B51_NOT_YET_NOTES.oneKind
          : B51_NOT_YET_NOTES.moreKinds;
    };
    /**
     * No new question of an open kind is left, so it can never be shown right alone. The journey
     * ends here with "we don't know yet": not able, no request, and no more visits for nothing.
     */
    const noneLeft = (form: string): "not yet" => {
      log("no new question of the kind missed before is left: we don't know yet, so it ends here");
      decide("not-yet-confirmed", missesOf(t.answers, form), B51_NOT_YET_NOTES.noneLeft);
      return "not yet";
    };
    /** Asks the repeated kinds alone, at most `checks.perDay` a day; stops at the first miss. */
    const askKinds = function* (): Gen<"clear" | "more" | { wrong: string } | { gone: string }> {
      for (let i = 0; i < R.checks.perDay; i++) {
        const form = repeatedKinds(t.answers, K!)[0];
        if (!form) return "clear";
        const g = yield* ask("check", "independent", { form });
        checks.push({ ...g, day });
        log(
          `a kind missed on different days, asked once more alone: ${g.a.correct ? "right" : "wrong"}`,
        );
        if (g.a.form !== form) return { gone: form };
        if (!g.a.correct) return { wrong: form };
      }
      return repeatedKinds(t.answers, K!).length ? "more" : "clear";
    };
    /** The block did not count: a new one starts, exactly as after any block not passed. */
    const newBlock = () => {
      held = null;
      blockStart = checks.length;
      need += R.verify.growBy;
      extending = 0;
      firstPart = null;
    };
    /**
     * The kind was wrong again. First a worked example of that kind. Wrong again: the explanation
     * not given yet, if there is one, with a second worked example of the kind (new numbers, the
     * same type). Then a request, by the same review and the same steps before it as every other
     * request (the earlier idea first). So when both explanations were already given, the child
     * gets one worked example before the request (for a teacher to judge: question 452).
     */
    const kindStillWrong = function* (form: string): Gen<"go on" | "capped" | "referred"> {
      if (!kindsTaught.has(form)) {
        kindsTaught.add(form);
        teachKind = form;
        // The parent's "what comes next" follows the phase: practice with help, not questions alone.
        t.phase = "practising";
        decide("not-yet-confirmed", missesOf(t.answers, form), B51_NOT_YET_NOTES.kindFirst);
        return "go on";
      }
      // #168: after a lesson given early, one kind alone asks for nobody before the window ends.
      if (earlyLesson && learn < until && !stillToGive().length) {
        watchKind = form;
        return "go on";
      }
      const r = review("repeated-kind", false, stillToGive(), [
        ...earlierLimit(),
        ...earlyNote(),
        "judged on one kind of question only; the other kinds may be going well",
      ]);
      if (r.chosen) {
        const early = r.chosen === givenEarly;
        if (!(yield* giveChosen(r.chosen))) return "capped";
        teachKind = form;
        t.phase = "practising";
        if (early) {
          decide("not-yet-confirmed", missesOf(t.answers, form), B51_NOT_YET_NOTES.kindFirst);
          return "go on";
        }
        decide(
          "switched-method",
          missesOf(t.answers, form),
          `${ONE_KIND_SWITCH}: explanation ${r.chosen}, a different way`,
        );
        return "go on";
      }
      watchKind = form;
      if (r.outcome !== "c") return "go on";
      const go = yield* beforeRequest();
      if (go === "capped") return "capped";
      if (go === null) return "go on";
      // The checks before a request may have changed which kinds are open: say what is true now.
      const open = repeatedKinds(t.answers, K!);
      refer(
        open.length === 0
          ? "no progress in the checks alone after many sessions"
          : open.length === 1
            ? ONE_KIND_REQUEST
            : MORE_KINDS_REQUEST,
        open.length ? open.flatMap((k) => missesOf(t.answers, k)) : latest().map((c) => c.i),
      );
      return "referred";
    };
    for (;;) {
      // K: a passed block that waits is answered first (each day of it closes a kind or ends it).
      if (learn >= until && !held) {
        if (!B) break;
        if (
          triedSinceLesson() &&
          (checks.length - reviewMark >= R.progress.recent || cannotManage())
        ) {
          const improvingNow = improvingOf(
            R,
            checks.map((c) => ({ correct: c.a.correct })),
          );
          const left = stillToGive();
          // Half right, not rising: v4.3 keeps practising. Here an explanation not yet given
          // comes first, and a chain that already had a whole window is not kept waiting.
          const steady =
            !left.length && !chainHadWindow && oneShare(latest()) >= R.progress.lowShare;
          const also = [...earlierLimit(), ...earlyNote()];
          windowReview = review("window-end", improvingNow, left, also, steady);
          reviewMark = checks.length;
          if (windowReview.chosen) {
            if (!(yield* giveChosen(windowReview.chosen))) {
              capped = true;
              break;
            }
          } else if (!improvingNow) {
            // Steady at about half right: v4.3 stops here and says "not yet confirmed".
            if (windowReview.outcome !== "c") break;
            const go = yield* beforeRequest();
            if (go === "capped") capped = true;
            if (go) break;
          }
        }
      }
      // v4.5: after a lesson today, practice and checks alone start on a later day; another
      // sitting on a day with practice already done is extra practice (not offered in the app).
      const d: number = sameSitting
        ? day
        : S && first && lessonDays.has(day)
          ? yield* nextDay()
          : yield* visit("teaching");
      sameSitting = false;
      first = false;
      if (S && d === day && sessionsOn === d) {
        yield* extra();
        continue;
      }
      if (S) sessionsOn = d;
      if (d - startDay > R.calendarCapDays) {
        day = d;
        capped = true;
        break;
      }
      // Another session on the same day still teaches, but it is not another practice day.
      if (d > day) learn++;
      day = d;
      if (teachKind) {
        // K: the kind that was wrong again is taught (the existing worked-example practice, all of
        // that kind). Teaching, never evidence; checks alone wait for another day.
        const form: string = teachKind;
        teachKind = null;
        watchKind = form;
        t.rung = "example";
        t.phase = "practising";
        yield* session({ kind: "guided", support: "example", form });
        for (const exampleHidden of [false, false, true])
          yield* ask("practice", "guided", { exampleBefore: true, exampleHidden, form });
        log("the kind that was wrong again: taught with a worked example of it");
        checkedOn = day;
        continue;
      }
      const support = SUPPORTS[rung];
      if (lowestRung === null || SUPPORTS.indexOf(lowestRung) < rung) lowestRung = support;
      t.rung = support;
      t.phase = rung >= R.practice.lowestRung ? "checking" : "practising";
      yield* session({ kind: "guided", support });
      let score = 0;
      let pass = false;
      if (support === "example") {
        const twin = (yield* ask("practice", "guided", {
          kind: "same-as-example",
          exampleBefore: true,
        })).a;
        const shown = (yield* ask("practice", "guided", { exampleBefore: true })).a;
        const hidden = (yield* ask("practice", "guided", {
          exampleBefore: true,
          exampleHidden: true,
        })).a;
        score = [twin, shown, hidden].filter((a) => a.correct).length;
        pass = twin.correct && shown.correct;
        if (twin.correct && shown.correct && !hidden.correct) copySign = true;
      } else {
        const n =
          rung >= R.practice.lowestRung ? R.practice.perSessionLightest : R.practice.perSession;
        for (let i = 0; i < n; i++) {
          if (support === "hint-on-request") {
            if ((yield* ask("practice", "guided", { hintBefore: true })).a.correct) score++;
          } else {
            const { a } = yield* ask("practice", "guided", { helpAfterWrong: true });
            if (a.correct) score++;
            else yield* helpAgain();
          }
        }
        pass = score >= R.practice.pass;
      }
      if (rung < R.practice.lowestRung) {
        if (pass) {
          rung++;
          best = -1;
          stuck = 0;
        } else if (score > best) {
          best = score;
          stuck = 0;
        } else if (stuckOn !== day) {
          stuck++;
          stuckOn = day;
        }
        log(`practice with ${support}: ${pass ? "passed, less help next" : "not yet"}`);
      }

      if (
        rung >= R.practice.lowestRung &&
        checkedOn !== day &&
        !((S || B) && lessonDays.has(day))
      ) {
        checkedOn = day;
        checkDays++;
        const story = checkDays % 2 === 0;
        /** K: a repeated kind that was wrong once more today. */
        let wrongKind: string | null = null;
        // K: a block that passed on an earlier day waits: today's checks are the repeated kinds
        // (below), so there are never more than `checks.perDay` questions alone on one day.
        const waiting = held !== null;
        for (let i = 0; !waiting && i < R.checks.perDay; i++) {
          const form: string | null = i === 0 ? watchKind : null;
          const g = yield* ask("check", "independent", {
            kind: story && i === R.checks.perDay - 1 ? "application" : "new",
            ...(form && { form }),
          });
          checks.push({ ...g, day });
          if (form) {
            watchKind = null;
            // Only while it is still open: checks before a request may have closed it.
            if (g.a.form !== form && repeatedKinds(t.answers, K!).includes(form))
              return noneLeft(form);
            if (g.a.form === form && !g.a.correct) wrongKind = form;
          }
        }
        const wanted = (firstPart ?? need) + extending;
        if (!held && !wrongKind && checks.length - blockStart >= wanted) {
          // Question 334: the answers come two a day, so the last day can hold one more than the
          // block needs. It was given before this decision, so it is read too.
          const block = checks.slice(blockStart, whole ? undefined : blockStart + wanted);
          const size = block.length;
          // Question 339: a wrong answer never shows the second day or the second kind.
          const shows = whole ? block.filter((c) => c.a.correct) : block;
          const wrong = block.filter((c) => !c.a.correct);
          const mixUp = block.some((c) => code !== null && c.a.misconception === code);
          const onDays = new Set(shows.map((c) => c.day)).size >= R.verify.minDays;
          const spread = onDays && new Set(shows.map((c) => c.a.form)).size >= R.verify.minForms;
          const story = block.some((c) => c.a.category === "application" && c.a.correct);
          const slipThenClean =
            extending > 0 &&
            block.slice(0, firstPart ?? need).filter((c) => !c.a.correct).length === 1 &&
            block.slice(firstPart ?? need).every((c) => c.a.correct);
          const allRight = !mixUp && (wrong.length === 0 || slipThenClean);
          const clean = allRight && spread;
          // No story question is left, so "can do it alone" can no longer be shown. It ends once
          // the rest is shown, even with one kind of question only: when just one other kind is
          // left, waiting for a second kind would ask a child who is always right for weeks.
          const onlyStoryMissing = storiesGone && allRight && onDays;
          const ok = clean && story;
          log(
            `check block of ${size} answers alone: ${size - wrong.length} right: ${ok ? "verified" : "not yet"}`,
          );
          if ((ok || onlyStoryMissing) && K && repeatedKinds(t.answers, K).length) held = block;
          else if (ok) {
            decide(
              "independent-confirmed",
              block.map((c) => c.i),
              `${size - wrong.length} of ${size} new questions right alone, on ${new Set(block.map((c) => c.day)).size} days, with a story question`,
            );
            return "verified";
          } else if (onlyStoryMissing) {
            return endWithoutStory(block);
          } else if (extending === 0 && wrong.length === 1 && !mixUp && !wrong[0].a.notSure) {
            extending = R.verify.extendBy;
            if (whole) firstPart = size;
            log(`one careless slip: ${extending} more fresh answers, all must be right`);
          } else {
            blockStart = checks.length;
            need += R.verify.growBy;
            extending = 0;
            firstPart = null;
          }
        }
        if (held && waiting) {
          const from = checks.length;
          const kinds = yield* askKinds();
          held = [...held, ...checks.slice(from)];
          if (kinds === "clear") {
            if (!held.some((c) => c.a.category === "application" && c.a.correct))
              return endWithoutStory(held);
            const right = held.filter((c) => c.a.correct).length;
            decide(
              "independent-confirmed",
              held.map((c) => c.i),
              `${right} of ${held.length} new questions right alone, on ${new Set(held.map((c) => c.day)).size} days, with a story question; the kinds missed before were asked again`,
            );
            return "verified";
          }
          if (kinds !== "more") {
            if ("gone" in kinds) return noneLeft(kinds.gone);
            wrongKind = kinds.wrong;
          }
        }
        if (wrongKind) {
          newBlock();
          const went = yield* kindStillWrong(wrongKind);
          if (went === "referred") return "referred";
          if (went === "capped") {
            capped = true;
            break;
          }
          continue;
        }
      }

      const fairTry = R.afterExplain.perDay * R.afterExplain.days;
      if (reteachToCheck && checks.length >= fairTry) {
        reteachToCheck = false;
        const tried = checks.slice(0, fairTry);
        const seen = tried.filter((c) => code !== null && c.a.misconception === code);
        const right = tried.filter((c) => c.a.correct).length;
        const left = remainingLessons();
        // Nothing left to give: nothing changes here; day 12 and the window end review as before.
        if (left.length && right < R.afterExplain.right && seen.length >= R.laterCheck.clearMixUp) {
          const back = review("after-reteach", false, left);
          if (back.chosen) {
            if (!(yield* giveChosen(back.chosen))) {
              capped = true;
              break;
            }
            decide(
              "switched-method",
              seen.map((c) => c.i),
              `the mix-up showed again after teaching it again: explanation ${back.chosen}, a different way`,
            );
            continue;
          }
        }
      }

      // #168: practice alone is not working (v4.3's own measure), so teaching comes now, not at
      // the day-12 review. Never on one bad day (these answers take three days), and never while
      // the child gains: overall, or from the first of these days to the latest. An explanation
      // given here has the same fair try before the next one.
      if (teachSooner && checks.length - lessonMark >= R.progress.recent) {
        const recent = latest();
        const on = (d: number) => oneShare(recent.filter((c) => c.day === d));
        const gaining =
          on(recent.at(-1)!.day) >= on(recent[0].day) + R.progress.gain ||
          improvingOf(
            R,
            checks.map((c) => ({ correct: c.a.correct })),
          );
        if (oneShare(recent) < R.progress.lowShare && !gaining) {
          const left = remainingLessons();
          const helped = worked === "A" || worked === "B" ? worked : null;
          const m = helped && lessons[helped] < 2 ? helped : (left[0] ?? null);
          if (!m) teachSooner = false;
          else {
            const again = lessons[m] > 0;
            if (!(yield* giveChosen(m, true))) {
              capped = true;
              break;
            }
            if (!again) givenEarly = m;
            earlyLesson = true;
            teachSooner = left.some((x) => x !== m);
            decide(
              again ? "retaught" : "switched-method",
              recent.filter((c) => !c.a.correct).map((c) => c.i),
              `${PRACTICE_ALONE}: explanation ${m}${again ? ", once more" : ", a different way"}`,
            );
            continue;
          }
        }
      }

      if (learn - startLearn >= R.progress.earliestDay && !(B && day12Reviewed)) {
        const cannotWithHints = rung < R.practice.lowestRung && stuck >= 4;
        let recent = checks.slice(-R.progress.recent);
        const flat =
          checks.length - lessonMark >= R.progress.recent &&
          recent.filter((c) => c.a.correct).length / recent.length <= R.progress.flatShare;
        if ((cannotWithHints || flat) && B) {
          // A-B51-3 (D2): day 12 is a review, not a deadline. (c): the request, as v4.3 words
          // it. (a) or (b): teaching goes on, with no further day-12 review in this window.
          day12Reviewed = true;
          const r = review(
            "day-12",
            improvingOf(
              R,
              checks.map((c) => ({ correct: c.a.correct })),
            ),
            stillToGive(),
            [...earlierLimit(), ...earlyNote()],
          );
          if (r.outcome !== "c") {
            if (r.chosen) {
              // (a) with an explanation still to give: it is given at the next sitting.
              if (!(yield* giveChosen(r.chosen))) {
                capped = true;
                break;
              }
            }
            continue;
          }
          const go = yield* beforeRequest();
          if (go === "capped") {
            capped = true;
            break;
          }
          if (!go) continue;
          recent = latest();
        }
        if (cannotWithHints || flat) {
          if (copySign) copyingNoticed = true;
          refer(
            copySign
              ? "can follow a worked example but not yet do a new question alone"
              : cannotWithHints
                ? "cannot yet manage even with hints, after many sessions"
                : "no progress in the checks alone after many sessions",
            recent.map((c) => c.i),
          );
          return "referred";
        }
      }
    }
    // Review E3: away until after the six weeks: the latest answers are not recent, so nothing is
    // decided from them (never a request because a child was away).
    const sinceLast = checks.length > 0 ? day - checks[checks.length - 1].day : 0;
    const away = sinceLast >= R.retention.withoutPracticeDays;
    if (capped && windowReview && !away) {
      // B: teaching went on past the window end and reached the six-week limit. A chosen
      // explanation without its own fair try: we don't know yet. Improving: said so. But a chain
      // that already had a whole window, and is no longer gaining, is not kept waiting again.
      const recent = latest();
      const earlier = checks.slice(0, Math.max(0, checks.length - R.progress.recent));
      const gaining = earlier.length > 0 && oneShare(recent) >= oneShare(earlier) + R.progress.gain;
      // FD-0067 3a: never a request while the earlier idea waits, or this skill's check after it.
      const fair =
        checks.length - lessonMark >= R.progress.recent &&
        earlierGap !== "open" &&
        earlierGap !== "reassess";
      const r = fair
        ? review(
            "window-end",
            gaining,
            stillToGive(),
            earlyNote(),
            !chainHadWindow && oneShare(recent) >= R.progress.lowShare,
          )
        : null;
      if (r?.outcome !== "c") {
        log("six weeks of teaching reached: not yet confirmed, no request");
        decide(
          "not-yet-confirmed",
          recent.map((c) => c.i),
          !r || r.outcome === "b"
            ? B51_NOT_YET_NOTES.thin
            : kindsNote() && r.improving
              ? kindsNote()!
              : r.improving
                ? "still improving; not yet confirmed"
                : remainingLessons().length
                  ? B51_NOT_YET_NOTES.lessonLeft
                  : B51_NOT_YET_NOTES.steady,
        );
        return "not yet";
      }
      windowReview = r;
    } else if (capped) {
      // The child did not come back often enough within six weeks: no outcome is made up.
      log("six weeks passed without enough practice: recent evidence is insufficient");
      insufficientRecentEvidence = true;
      decide("insufficient-recent-evidence", [], "not enough practice within six weeks");
      return "not yet";
    }
    const recent = checks.slice(-R.progress.recent);
    const earlier = checks.slice(0, Math.max(0, checks.length - R.progress.recent));
    const share = (xs: typeof checks) =>
      xs.length ? xs.filter((c) => c.a.correct).length / xs.length : 0;
    const improving =
      recent.length > 0 &&
      (share(recent) >= R.progress.goodShare ||
        (earlier.length > 0 && share(recent) >= share(earlier) + R.progress.gain));
    if (B) {
      // A-B51-3 (D2): the window-end review above decided.
      if (windowReview!.outcome !== "c") {
        log(`window over: review outcome ${windowReview!.outcome}: not yet confirmed, no request`);
        decide(
          "not-yet-confirmed",
          recent.map((c) => c.i),
          windowReview!.outcome === "b"
            ? B51_NOT_YET_NOTES.thin
            : kindsNote() && windowReview!.improving
              ? kindsNote()!
              : windowReview!.improving
                ? "still improving; not yet confirmed"
                : B51_NOT_YET_NOTES.steady,
        );
        return "not yet";
      }
    } else if (
      learn === startLearn ||
      improving ||
      (recent.length > 0 && share(recent) >= R.progress.lowShare)
    ) {
      log(
        `window over: still improving (${Math.round(100 * share(recent))}% right in the latest checks): not yet confirmed, keep practising`,
      );
      decide(
        "not-yet-confirmed",
        recent.map((c) => c.i),
        "still improving; not yet confirmed",
      );
      return "not yet";
    }
    if (copySign) copyingNoticed = true;
    refer(
      copySign
        ? "can follow a worked example but not yet do a new question alone"
        : "no clear progress in the teaching window",
      recent.map((c) => c.i),
    );
    return "referred";
  };

  const verified = (result: "verified" | "referred" | "not yet") => {
    if (result === "verified") {
      verifiedDay = day;
      decisions.push(day);
      // Review E1: the explanation given after the first one stopped helping is what worked.
      if (B && givenLater) worked = givenLater;
      givenLater = null;
      // The learning milestone: it fixes the memory-check schedule.
      milestone = day;
      sessionsAtMilestone = sessions;
      elsewhereAtMilestone = t.elsewhere.length;
      return true;
    }
    if (result === "not yet") notYetConfirmed = true;
    return false;
  };

  // 2. Daily practice with checks (a light start if an explanation worked).
  t.phase = "practising";
  const firstRung = improvedAfterExplaining ? R.practice.lowestRung : 0;
  // A-B51-3 (D6): the window counts from the first cycle of the current unresolved chain:
  // learning days an earlier journey used bring the window-end REVIEW forward. They never take
  // away the practice and checks alone of an explanation given in this journey (teachDaily).
  const firstWindow = B ? Math.max(0, R.window - (opts.windowUsed ?? 0)) : R.window;
  if (!paused && verified(yield* teachDaily(firstRung, firstWindow)) && !worked)
    worked = "practice";

  /**
   * One memory check: due on day `due`, on time until `windowEnd`. It is the first thing the
   * child does in that sitting (earlier sittings are practice), with no help or feedback.
   * Missing the window is "insufficient recent evidence", never forgetting; a catch-up check
   * follows, and it is never shown as memory at one or three weeks.
   */
  const memoryCheck = function* (
    n: 1 | 2,
    due: number,
    windowEnd: number,
    /** v4.4: the child is already here (the transfer sitting fell on or after the due day). */
    arrived = false,
  ): Gen<boolean> {
    t.phase = "waiting-for-later-check";
    const P = R.retention;
    const label = n === 1 ? "one-week" : "three-week";
    if (!arrived) day = yield* checkVisit(due);
    learn++;
    let late = false;
    const missed = (why: string) => {
      late = true;
      missedChecks++;
      log(`${why}: recent evidence is insufficient; a catch-up check follows`);
      decide("insufficient-recent-evidence", [], `${why}; not forgetting`);
    };
    if (day > windowEnd) missed(`the ${label} check was not taken by day ${windowEnd}`);
    const L = R.laterCheck;
    for (;;) {
      const got: { a: EngineAnswer; i: number }[] = [];
      for (let i = 0; i < L.questions; i++) got.push(yield* ask("later-check", "retest"));
      const right = got.filter((g) => g.a.correct).length;
      const seen = got.filter((g) => code !== null && g.a.misconception === code).length;
      let shown: boolean;
      const ev = got.map((g) => g.i);
      if (right >= L.passRight && seen === 0) shown = true;
      else if (right <= L.failAtMost || seen >= L.clearMixUp) shown = false;
      else {
        // The follow-up questions: first thing at the next sitting on a later day, within the
        // follow-up limit (a same-day sitting in between is practice).
        const asked = day;
        let d: number;
        for (;;) {
          d = yield* visit("later-check", asked + 1);
          if (d > asked) break;
          yield* extra();
        }
        day = d;
        learn++;
        if (d - asked > P.followUpWithinDays) {
          missed(
            `the ${label} check's follow-up questions were not taken by day ${asked + P.followUpWithinDays}`,
          );
          continue; // a catch-up check, now
        }
        const more: { a: EngineAnswer; i: number }[] = [];
        for (let i = 0; i < L.moreQuestions; i++) more.push(yield* ask("later-check", "retest"));
        ev.push(...more.map((g) => g.i));
        shown =
          more.filter((g) => g.a.correct).length >= L.morePassRight &&
          !more.some((g) => code !== null && g.a.misconception === code);
      }
      const showed = (yes: (m: string) => boolean) =>
        ev.filter((k) => {
          const m = t.answers[k].misconception;
          return m !== null && yes(m);
        }).length;
      const mixUpShown = showed((m) => m === code) > 0;
      // Review E4: one answer does not show that a mix-up is back: `clearMixUp` of them do. One
      // answer, or signs of another mix-up (E8): we don't know yet why, and we say so.
      const clearlyBack = B ? showed((m) => m === code) >= L.clearMixUp : mixUpShown;
      const whyUnknown = !!B && !shown && !clearlyBack && showed(() => true) > 0;
      const check = {
        number: n,
        late,
        practiceSessions:
          sessions -
          sessionsAtMilestone +
          (t.elsewhere.length - elsewhereAtMilestone) +
          practisedOn.filter((d) => d > milestone && !t.elsewhere.includes(d)).length,
        daysSincePractice: Math.max(0, day - lastPractice()),
        mixUpShown,
      };
      const practised = check.daysSincePractice < P.withoutPracticeDays;
      const ownPractice = day - ownLastPractice() < P.withoutPracticeDays;
      if (!shown)
        lastFailed = { practised, ownPractice, mixUpShown: clearlyBack, late, whyUnknown };
      const notForgetting = practised && P.failedWhilePractising === "v4.3";
      if (late) {
        log(
          `catch-up check (${right} of ${L.questions} right): ${shown ? "could still do it alone" : "could not do it alone"}`,
        );
        t.decisions.push({
          kind: shown ? "late-check-passed" : "late-check-failed",
          day,
          evidence: ev,
          note: `catch-up for the ${label} check, ${day - milestone} days after "can do it alone"; not memory at ${label === "one-week" ? "one week" : "three weeks"}`,
          check,
        });
        laterChecks.push({ day, shown, late: true });
      } else {
        log(
          `later check (${right} of ${L.questions} right): ${shown ? "remembered" : notForgetting ? "not shown alone, while practising" : "forgotten"}`,
        );
        t.decisions.push({
          kind: shown
            ? practised
              ? "alone-while-practising"
              : "remembered"
            : notForgetting
              ? "not-shown-while-practising"
              : "forgotten",
          day,
          evidence: ev,
          note: shown
            ? practised
              ? `still alone at the ${label} check, while practising (${check.practiceSessions} sessions since; last ${check.daysSincePractice} days before)`
              : "remembered alone"
            : notForgetting
              ? `not shown alone at the ${label} check, while practising (${check.practiceSessions} sessions since; last ${check.daysSincePractice} days before); mix-up ${mixUpShown ? "showed" : "did not show"}; not called forgetting${ownPractice ? "" : PRACTISED_ELSEWHERE}`
              : whyUnknown
                ? B51_WHY_UNKNOWN
                : "forgotten",
          check,
        });
        laterChecks.push({ day, shown });
      }
      return shown;
    }
  };
  /**
   * The two memory checks, fixed by the milestone (or, with frozen version 4's timing, the second
   * 14 days after the first). Ordinary practice never moves them.
   */
  const remembers = function* (): Gen<boolean> {
    const P = R.retention;
    const M = milestone;
    const firstDue = M + R.laterCheck.afterDays;
    // v4.4: the transfer check once, after the first "can do it alone": on the next later day,
    // or, if that day is the memory check's, straight after the memory check.
    let transferAfter = false;
    if (TR && !transferTaken && noNewKind()) {
      // The pack has no question tagged for transfer that this journey has not used (B: that this
      // child has not met anywhere): no transfer claim can be made (never "shown").
      transferTaken = true;
      notAvailable();
    }
    if (TR && transfer === null && !transferTaken) {
      transferTaken = true;
      day = yield* nextDay();
      if (day < firstDue) {
        learn++;
        yield* transferCheck();
      } else transferAfter = true;
    }
    const first = yield* memoryCheck(1, firstDue, firstDue + P.firstWindowDays, transferAfter);
    if (transferAfter) yield* transferCheck();
    if (!first) return false;
    const firstLate = laterChecks.at(-1)!.late === true;
    const secondDue =
      P.schedule === "v4"
        ? day + R.laterCheck.secondAfterDays
        : Math.max(M + P.secondAfterDays, day + (firstLate ? P.afterCatchUpDays : P.minGapDays));
    const secondWindowEnd =
      P.schedule === "v4" ? Infinity : M + P.secondAfterDays + P.secondWindowDays;
    // After a late first check the second may fall after its own window: it is then a catch-up
    // too, and never shown as memory at three weeks.
    return yield* memoryCheck(2, secondDue, secondWindowEnd);
  };
  const teachAgain = function* (
    why: "retaught" | "revision-needed",
    /** B only: the explanation a question 107 review chose (a different way, not yet given). */
    chosen?: Method,
  ): Gen<boolean> {
    t.phase = "revising";
    if (chosen) {
      const d = yield* visit("teaching");
      if (d > day) learn++;
      day = d;
      yield* session({ kind: "lesson", method: chosen });
      if (!explanationsTried.includes(chosen)) explanationsTried.push(chosen);
      givenLater = chosen;
      log(`the mix-up came back at the later checks: explanation ${chosen}, a different way`);
      decide(
        "switched-method",
        [],
        `the mix-up showed again at a later check: explanation ${chosen}, a different way`,
      );
      verifiedDay = null;
      return verified(yield* teachDaily(R.practice.lowestRung, learn + R.window, true));
    }
    const whilePractising =
      R.retention.failedWhilePractising === "v4.3" && lastFailed?.ownPractice === true;
    if (whilePractising && !lastFailed!.mixUpShown) {
      // v4.3: the check was not passed after recent practice and the mix-up did not show. No new
      // lesson; practice at the lightest help, then "can do it alone" must be shown again under
      // version 4's full standard (teachDaily's check blocks, unchanged). Founder decision of
      // 10 December 2026: the same at the second failure (question 107's revision): a revision
      // lesson only when the mix-up is still demonstrated.
      practisedAgain = true;
      log(
        why === "retaught"
          ? "not shown alone while practising, mix-up not seen: practise again, then check alone"
          : "not shown alone again while practising, mix-up not seen: revision by practice, then check alone",
      );
      if (why === "revision-needed")
        decide(
          "revision-needed",
          [],
          "revision needed: practising with less help, then checking alone again; no new lesson (the mix-up did not show)",
        );
      else
        decide(
          "practise-again",
          [],
          "practising with less help, then checking alone again; no new lesson (the mix-up did not show)",
        );
      verifiedDay = null;
      return verified(
        yield* teachDaily(R.practice.lowestRung, learn + R.window, false, soonerHelp),
      );
    }
    if (why === "retaught") retaught = true;
    // v4.3: "forgetting" is said only after an on-time check without recent practice; a failed
    // catch-up check is not memory (frozen version 4 keeps its own wording).
    const forgot =
      R.retention.failedWhilePractising !== "v4.3" ||
      (lastFailed !== null && !lastFailed.late && !lastFailed.practised);
    let method: Method | null =
      worked === "A" || worked === "B" ? worked : explanationsTried.at(-1)!;
    if (V && lessons[method] >= V.maxLessonsPerMethod) {
      // v4.4: no explanation a third time: the other one, or none (practice and checks alone).
      const other: Method = method === "A" ? "B" : "A";
      method = lessons[other] < V.maxLessonsPerMethod ? other : null;
    }
    if (method === null) {
      log("both explanations already given twice: no lesson a third time; practice and checks");
      decide(why, [], "practising and checking alone again; no explanation is given a third time");
      verifiedDay = null;
      return verified(yield* teachDaily(R.practice.lowestRung, learn + R.window));
    }
    const d = yield* visit("teaching");
    if (d > day) learn++;
    day = d;
    yield* session({ kind: "lesson", method });
    log(
      why === "retaught"
        ? whilePractising
          ? "mix-up showed again while practising: taught again, then daily practice and checks"
          : forgot
            ? "forgotten: taught again, then daily practice and checks"
            : lastFailed && !lastFailed.late
              ? "not shown alone: taught again, then daily practice and checks"
              : "catch-up check not passed: taught again, then daily practice and checks"
        : whilePractising
          ? "not shown alone again: revision and teaching again, then checks alone"
          : forgot
            ? "forgotten again: revision and teaching again, then checks alone"
            : lastFailed && !lastFailed.late
              ? "not shown alone again: revision and teaching again, then checks alone"
              : "catch-up check not passed again: revision and teaching again, then checks alone",
    );
    decide(
      why,
      [],
      why === "revision-needed"
        ? "revision needed"
        : whilePractising
          ? "the mix-up showed again at the check: taught again with the explanation that worked"
          : B && lastFailed?.mixUpShown
            ? // Not called forgetting: the mix-up itself is back.
              "the mix-up showed again at the check: taught again with the explanation that worked"
            : lastFailed?.whyUnknown
              ? "taught again with the explanation that worked; why it did not last is not known yet"
              : forgot
                ? "taught again after forgetting"
                : lastFailed && !lastFailed.late
                  ? "taught again with the explanation that worked; practised in the days before, so not called forgetting"
                  : "taught again after a catch-up check was not passed",
    );
    verifiedDay = null;
    return verified(yield* teachDaily(R.practice.lowestRung, learn + R.window, true));
  };

  /** v4.3: the referral says "forgets" only if the last failed check was called forgetting. */
  const calledForgetting = () =>
    !lastFailed?.whyUnknown &&
    (R.retention.failedWhilePractising !== "v4.3" ||
      (lastFailed !== null && !lastFailed.late && !lastFailed.practised));
  /** The mix-up showed again in the last later check that was not passed. */
  const mixUpShownAgain = () => lastFailed !== null && lastFailed.mixUpShown;
  if (verifiedDay !== null && !(yield* remembers())) {
    if ((yield* teachAgain("retaught")) && !(yield* remembers())) {
      if (R.forgottenTwice === "refer") {
        refer(
          calledForgetting()
            ? "forgotten twice: needs regular revision with a parent or teacher"
            : "not shown alone at two later checks: needs regular revision with a parent or teacher",
        );
      } else {
        // Question 107: revise first; a parent only if it is still not remembered after that.
        revised = true;
        if ((yield* teachAgain("revision-needed")) && !(yield* remembers())) {
          if (B) {
            // A-B51-3 (D2, question 107 as amended; F6): a review. (c): a request that never
            // asks a parent to revise or teach; otherwise no request, the limit said honestly.
            // What failed decides what may help. The mix-up came back: an unresolved
            // misconception, so an explanation not yet given is appropriate and comes first.
            // Forgetting with no sign of it: another explanation is NOT assumed to suit
            // forgetting (a teacher decides: open question 348), and the review says so.
            for (;;) {
              const left = remainingLessons();
              const mixUpBack = mixUpShownAgain();
              const r = review(
                "q107",
                false,
                mixUpBack ? left : [],
                !mixUpBack && left.length
                  ? [
                      `explanation ${left.join(" and ")} not used: the mix-up did not show, and whether another explanation suits forgetting awaits a teacher (question 348)`,
                    ]
                  : earlierLimit(),
              );
              if (r.chosen) {
                if (!(yield* teachAgain("revision-needed", r.chosen)) || (yield* remembers()))
                  break;
                continue;
              }
              // FD-0067 3a: the memory checks just taken are this skill checked alone, unless the
              // earlier idea is still open: it comes first, then this skill is checked again.
              const go =
                r.outcome === "c" && earlierGap === "open"
                  ? (yield* originalAgain()).go
                  : "request";
              if (go !== "request") r.setAside = true;
              if (r.outcome === "c" && go === "request")
                refer(
                  `after revision and support, ${calledForgetting() ? "not remembered" : "not shown alone"} at a later check: ${
                    !mixUpBack && left.length
                      ? calledForgetting()
                        ? "no teaching approved for forgetting is left to try here"
                        : "why is not known yet, and no teaching approved for that is left to try here"
                      : "no approved teaching is left to try here"
                  } (review q107)`,
                );
              else {
                notYetConfirmed = true;
                decide("not-yet-confirmed", [], B51_NOT_YET_NOTES.afterRevision);
              }
              break;
            }
          } else
            refer(
              calledForgetting()
                ? "still forgets after revision and support: regular revision with a parent helps"
                : "still not shown alone after revision and support: regular revision with a parent helps",
            );
        }
      }
    }
  }

  return ending();
}
