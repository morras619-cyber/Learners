/**
 * The shared teaching engine's vocabulary (founder, 10 December 2026: "Integrate Learners
 * intelligence into the actual full app"). Subject-free: a subject pack (../packs) turns these
 * requests into real questions and lessons; the engine never knows the subject.
 */

/** Help during guided practice, from most to least. The engine never practises with none. */
export const SUPPORTS = ["example", "hint-on-request", "hint-after-wrong", "none"] as const;
export type Support = (typeof SUPPORTS)[number];
export type Method = "A" | "B";

/** What a question is for. Only "check" and "later-check" answers can confirm independence or
 * retention; "practice" and "extra-practice" are teaching, never proof. */
export type Purpose =
  "entry" | "after-explain" | "practice" | "extra-practice" | "check" | "later-check";

/** The kind of question wanted: new numbers, an unfamiliar story, or one like the example. */
export type QuestionKind = "new" | "application" | "same-as-example";

export type Activity = "checkup" | "independent" | "guided" | "retest";

/** What the engine asks the app (or the simulation) to do next. */
export type EngineRequest =
  /** Wait for the child's next sitting. `notBefore` (a day number) is set for later checks:
   * elapsed calendar time, never "you were away". A child may still come earlier, or again on
   * the same day (founder decision D): such a sitting is never refused; it becomes practice
   * (teaching), and a memory check's date never moves. */
  | { type: "visit"; notBefore: number | null; reason: "start" | "teaching" | "later-check" }
  /** Start a lesson (explanation A or B) or a guided-practice session at a help level. */
  | { type: "session"; kind: "lesson"; day: number; method: Method }
  | { type: "session"; kind: "guided"; day: number; support: Support }
  /** Extra practice in a sitting the engine cannot use for its next step (the same day again,
   * or before a later check is due). Teaching only: its answers are never evidence. */
  | { type: "session"; kind: "extra"; day: number }
  /** One first try at a question. */
  | {
      type: "ask";
      day: number;
      purpose: Purpose;
      activity: Activity;
      kind: QuestionKind;
      hintBefore: boolean;
      exampleBefore: boolean;
      /** The example was seen this session but is hidden now (still counted as supported). */
      exampleHidden: boolean;
      /** If the first try is wrong, the app gives help and another try ("help-again"). */
      helpAfterWrong: boolean;
    }
  /** Help after a wrong first try, then another try. Never counts as independent evidence. */
  | { type: "help-again"; day: number };

/** One answer as the engine reads it: only what it needs, never the child's typed text. */
export type EngineAnswer = {
  correct: boolean;
  notSure: boolean;
  /** The mix-up code the answer matched, if any. */
  misconception: string | null;
  /** Question form and category (e.g. "application" for an unfamiliar story). */
  form: string;
  category: string;
};

/** What happened, in reply to each request, in order. This list IS the journey's record. */
export type EngineEvent =
  | { type: "visit"; day: number }
  | { type: "session" }
  | { type: "ask"; answer: EngineAnswer }
  | { type: "help-again"; correct: boolean }
  /** Not a reply: the child had a sitting on this skill in ANOTHER open journey on this day
   * (decision 2). It counts in the practice history only; it is never evidence. */
  | { type: "elsewhere"; day: number };

/** A conclusion the engine reached, with the answers it rests on (indexes into the answers,
 * in order of the "ask" events). Parents read these; nothing else may claim them. */
export type DecisionKind =
  | "explanation-worked"
  | "b-helped"
  | "b-not-shown"
  | "independent-confirmed"
  | "remembered"
  | "forgotten"
  | "retaught"
  | "revision-needed"
  /** A memory check passed on time, but the child practised this in the 7 days before: "could
   * still do it alone, while still practising" (never the strict "remembered" claim). */
  | "alone-while-practising"
  /** A catch-up check after a missed window: never proof of memory at one or three weeks. */
  | "late-check-passed"
  | "late-check-failed"
  /** v4.3: a memory check not passed by a child who practised in the 7 days before. Never
   * called forgetting: practice was recent, so time without practice cannot explain it. */
  | "not-shown-while-practising"
  /** v4.3: after "not-shown-while-practising" with the mix-up not showing: no new lesson;
   * practice at the lightest help, then "can do it alone" must be shown again in full. */
  | "practise-again"
  | "not-yet-confirmed"
  | "insufficient-recent-evidence"
  | "copying-noticed"
  | "parent-suggested";

export type EngineDecision = {
  kind: DecisionKind;
  day: number;
  /** Indexes of the answers ("ask" events, counted from 0) this conclusion rests on. */
  evidence: number[];
  /** A short reason in plain words (for the record; parent wording comes from the pack). */
  note: string;
  /** Memory checks only: which check, whether it was a late catch-up, and the practice history
   * since the "can do it alone" milestone. */
  check?: MemoryCheck;
};

export type MemoryCheck = {
  /** 1: the one-week check; 2: the three-week check. */
  number: 1 | 2;
  /** Taken after its window closed (a catch-up check). */
  late: boolean;
  /** Practice and teaching sessions since the milestone, before this check was decided. */
  practiceSessions: number;
  /** Days from the latest practice or teaching to this check. */
  daysSincePractice: number;
  /** Whether any answer in this check showed the journey's mix-up. */
  mixUpShown: boolean;
};

export type EngineOutcome = {
  worked: Method | "practice" | null;
  bEffect: "B helped" | "improved, B not shown to be the cause" | null;
  explanationsTried: Method[];
  copyingNoticed: boolean;
  lowestRung: Support | null;
  verifiedDay: number | null;
  /** Every "can do it alone" decision (day), first and after re-teaching. */
  decisions: number[];
  /** Memory checks. `late` is present only for catch-up checks after a missed window. */
  laterChecks: { day: number; shown: boolean; late?: true }[];
  /** Memory-check windows missed (each recorded as "insufficient recent evidence"). */
  missedChecks: number;
  retaught: boolean;
  /** v4.3: practised again without a new lesson after a check not passed while practising. */
  practisedAgain: boolean;
  revised: boolean;
  referred: { day: number; why: string } | null;
  notYetConfirmed: boolean;
  insufficientRecentEvidence: boolean;
  lastTeachingDay: number;
};

export type Step = { day: number; what: string };
