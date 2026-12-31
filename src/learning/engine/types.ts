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
  | "entry"
  | "after-explain"
  | "practice"
  | "extra-practice"
  | "check"
  | "later-check"
  /** v4.4: a short check alone on the EARLIER skill (is it the gap?). Never evidence for this
   * skill's "can do it alone". */
  | "earlier-check"
  /** v4.4: the transfer check after "can do it alone" (unfamiliar questions, alone). Its own
   * conclusion: never "can do it alone", never memory. */
  | "transfer";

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
  /** "v4.3-b51" only (FD-0067 3a): this skill waits until an earlier idea is taught and checked.
   * Not a sitting to offer while that is open (sitting-rules.ts). */
  | { type: "visit"; notBefore: null; reason: "earlier-first" }
  /** Start a lesson (explanation A or B) or a guided-practice session at a help level.
   * `form`, only with the repeated-kind rule: the worked example is of this kind of question. */
  | { type: "session"; kind: "lesson"; day: number; method: Method }
  | { type: "session"; kind: "guided"; day: number; support: Support; form?: string }
  /** Extra practice in a sitting the engine cannot use for its next step (the same day again,
   * or before a later check is due). Teaching only: its answers are never evidence. */
  | { type: "session"; kind: "extra"; day: number }
  /** v4.4: a lesson on the EARLIER skill (the step back). `n` is 1 or 2 (never a third). */
  | { type: "session"; kind: "step-back"; day: number; n: number }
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
      /** Only with the repeated-kind rule: a new question of exactly this kind (b51/repeated-kind.ts). */
      form?: string;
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
/**
 * "v4.3-b51" only (FD-0067 3a): where the child is with an earlier gap the check-ups show, on the
 * day of a visit. Worked out by the server (b51/earlier-first.ts) and stored with the visit, so
 * replay always rebuilds the same. Absent: no such gap.
 */
export type EarlierState =
  /** Not taught and checked alone yet. */
  | "open"
  /** Taught and checked alone; the journey's own skill not yet checked alone enough since. */
  | "reassess"
  /** Taught, checked alone, and the journey's own skill checked alone since. */
  | "reassessed"
  /** Not addressed, and no approved teaching for it exists for this child. */
  | "unavailable";
/** What the server writes with a "v4.3-b51" visit, so replay always rebuilds the same. */
export type VisitFacts = {
  earlier?: EarlierState;
  /** "v4.3-b51-transfer": the transfer kinds (question forms) this child had already met by
   * then, in any sitting: they are not new, so never transfer evidence (question 357). */
  metForms?: string[];
  /** The test-only joined line (WP05 05D): the journey days with work on this skill outside this
   * journey. Practice history for a memory check only, never evidence (issue #106). */
  practisedOn?: number[];
  /** The same line: later days on which the child worked on in a sitting of THIS journey opened on
   * an earlier day (never a memory check's own answers). Practice history only, never evidence. */
  workedOn?: number[];
};
export type EngineEvent =
  | ({ type: "visit"; day: number } & VisitFacts)
  | { type: "session" }
  | { type: "ask"; answer: EngineAnswer }
  | { type: "help-again"; correct: boolean }
  /** Not a reply: the child had a sitting on this skill in ANOTHER open journey on this day
   * (decision 2). It counts in the practice history only; it is never evidence. */
  | { type: "elsewhere"; day: number };

/**
 * What the engine can be told: an event, or, on the test-only joined line (WP05), that no new
 * question is left for this request (none of the kind it names, or, if it names none, none at
 * all), or what the child did elsewhere while a sitting was open. Every other version refuses
 * these, so the store can only keep them for a journey on that line.
 */
export type EngineReply =
  | EngineEvent
  | { type: "no-question" }
  /** The same line: an answer, with what the child did elsewhere since the sitting began. */
  | { type: "ask"; answer: EngineAnswer; meanwhile: Omit<VisitFacts, "earlier"> };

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
  /** v4.4: the next explanation was chosen because the last one did not work (or the child was
   * clearly confused during it). The note says which and why. */
  | "switched-method"
  /** v4.4: the earlier skill was taught first (a step back), with the evidence that it is the gap. */
  | "stepped-back"
  /** v4.4: the check alone on the earlier skill did not show a gap there: no step back. */
  | "step-back-not-needed"
  /** v4.4: the transfer check (unfamiliar questions alone): shown or not shown. Never memory. */
  | "transfer-shown"
  | "transfer-not-shown"
  /** v4.4: fewer than the needed transfer questions were in a form new to the child: we don't
   * know yet (neither shown nor not shown). */
  | "transfer-not-enough-evidence"
  /** v4.4: the pack has no question tagged for transfer that this journey has not used. */
  | "transfer-not-available"
  /** v4.4 (decision 273): after a step back, the provisional 2-of-3 check on the earlier skill
   * says only "ready to resume teaching this skill". Never mastery or a confirmed repair. */
  | "ready-to-resume"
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
  /** v4.4 only (absent in earlier versions). The transfer check, if it was taken. */
  transfer?: {
    day: number;
    /** null: too few questions in a form new to the child, so we don't know yet. */
    shown: boolean | null;
    /** Transfer answers in a form not met before in this journey. */
    unfamiliar: number;
    /** False: no transfer-tagged questions for this journey ("not available yet"). */
    available: boolean;
  } | null;
  /** v4.4 only: step-back lessons given (at most 2). */
  stepBacks?: number;
  /** v4.4 only: B started early because the child was clearly confused during A. */
  switchedEarly?: boolean;
};

export type Step = { day: number; what: string };
