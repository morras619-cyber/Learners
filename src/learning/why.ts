/**
 * WHY A SKILL MAY BE HARD (Stage 49b-2, plan sections 3.3-3.5, 4.2, 5.2-5.4).
 *
 * Rules only: nothing here is shown to a child or a parent yet. Parent-facing reasons are released
 * only after a Grade 6 teacher has reviewed the rules and wording (plan 8.4).
 *
 * The cautions the founder asked for are written into the rules, and each has a test:
 *
 *  - Conclusions come from INDEPENDENT evidence across several questions AND days, never from
 *    one answer or one idea check. A reason the child chose is "said": a clue that can start a
 *    check, never evidence (src/learning/independence.ts).
 *  - One right idea check is "the suspected gap was not shown in this check", never "a slip"
 *    (correction A).
 *  - Speed is never a reason on its own: nothing here reads how fast a child answered
 *    (correction B).
 *  - At most ONE reason per skill. More than one, or evidence that fits more than one: "Not enough
 *    evidence yet to say why" (correction C).
 *  - An idea check is used to choose between ideas only when, for those exact numbers, every
 *    candidate gives a different answer (correction D).
 *
 * Every number is a FIRST GUESS, to be checked by the teacher and calibrated in a pilot.
 */
import { misconceptionFindings, saDay, type EvidenceAttempt } from "@/diagnosis/evidence";
import type { HowSure } from "@/diagnosis/progression";
import type { Rng } from "@/practice/numbers";
import { answerIndependence, type ActivityKind, type HistoryAnswer } from "./brain";
import {
  BASIC_FIRST,
  MEANING_IDEAS,
  MIX_UP_IDEAS,
  isMixUp,
  possibleIdeas,
  type Idea,
  type ReasonChosen,
} from "./fractions-ideas";
import { independence } from "./independence";

export const WHY_RULES = {
  changes: ["2026-12-08: first version (Stage 49b-2, plan version 2)"],
  /** Only the most recent independent answers and idea answers are read. */
  recent: 20,
  /** Case A: slips. Wrong answers that fit no mix-up, AND idea questions mostly right. */
  slips: { wrongUnmatched: 3, days: 2, ideaAnswers: 3, ideaDays: 2, ideaAtLeast: 0.75 },
  /** Case B: the meaning of the numbers. A likely meaning mix-up AND failed meaning checks. */
  meaning: { failedChecks: 2, checkDays: 2 },
  /** Case C: steps without why. Calculations mostly right, idea questions mostly wrong. */
  steps: { calcAnswers: 4, calcAtLeast: 0.75, ideaAnswers: 3, ideaBelow: 0.5, days: 2 },
  /** Case D: guessing or unsure. Said so, or wrong answers scattered over many mix-ups. */
  unsure: { signals: 3, days: 2, scatteredMixUps: 3 },
  /** "Quite sure" (not just "fairly sure") once a case's evidence spans this many days. */
  quiteSureDays: 3,
  /** A suspected idea is set aside after this many right checks on this many days (plan 5.2). */
  setAside: { rightChecks: 2, days: 2 },
  /** "How did you work it out?" (plan 4.2). */
  reasons: { notSameIdeaDays: 3, askAgainAboutMixUpDays: 14 },
} as const;

/** Per session (founder decision 3). */
export const SESSION_LIMITS = { reasons: 2, ideaChecks: 2, teaching: 1 } as const;

// ---------------------------------------------------------------------------------------
// What the rules read

/** A short question that tests one idea (plan 5.1 step 3). */
export type IdeaCheck = {
  at: Date;
  idea: Idea;
  correct: boolean;
  activity: ActivityKind;
  /** Given after this idea was taught in the same session: shows learning, not a baseline. */
  afterTeaching: boolean;
  /** The mix-up the wrong answer matched, if any. */
  mixUp: string | null;
  /**
   * From a check not yet reviewed by a teacher (revision 2): recorded, but never evidence and
   * never used to set an idea aside.
   */
  reviewOnly?: boolean;
};

/** A "How did you work it out?" answer. Said, never evidence. */
export type ReasonRecord = { at: Date; chosen: ReasonChosen };

export type WhyInput = {
  /** First tries on this skill, oldest first, with the familiar flag for each. */
  answers: readonly HistoryAnswer[];
  familiar: readonly boolean[];
  /**
   * MIF1.2: for each answer, whether it came straight after teaching (afterTeachingFlags in
   * brain.ts). Required, so no caller can silently count answers straight after teaching as
   * the child's own (MIF1.2 review pass 3, F6).
   */
  afterTeaching: readonly boolean[];
  /** Idea checks given on this skill's questions. */
  checks: readonly IdeaCheck[];
  reasons: readonly ReasonRecord[];
};

/** The one rule, for an idea check. */
export function checkIndependence(c: IdeaCheck) {
  return independence({
    attempt: "first",
    supportedActivity: c.activity === "guided",
    afterTeaching: c.afterTeaching,
  });
}

// ---------------------------------------------------------------------------------------
// One idea check (correction A)

export type CheckResult =
  /** Wrong, with the answer the suspected idea predicts: one piece of evidence, not a case. */
  | "gap_shown"
  /** Right: the suspected gap was not shown IN THIS CHECK. Never "a slip". */
  | "gap_not_shown"
  /** Wrong in another way: recorded, nothing concluded. */
  | "wrong_other";

export function checkResult(c: Pick<IdeaCheck, "correct" | "mixUp">, suspected: Idea): CheckResult {
  if (c.correct) return "gap_not_shown";
  if (c.mixUp && isMixUp(c.mixUp)) {
    const link = MIX_UP_IDEAS[c.mixUp];
    if (link.main.includes(suspected) || link.also.includes(suspected)) return "gap_shown";
  }
  return "wrong_other";
}

/**
 * Is a suspected idea still open? It is set aside only after right checks on 2 different days
 * since the last wrong one (plan 5.2). Checks right after teaching show learning and do not count.
 */
export function suspicion(checks: readonly IdeaCheck[], idea: Idea): "open" | "set_aside" {
  const mine = checks
    .filter((c) => c.idea === idea && !c.afterTeaching && !c.reviewOnly)
    .sort((a, b) => a.at.getTime() - b.at.getTime());
  const lastWrong = mine.findLastIndex((c) => !c.correct);
  const since = mine.slice(lastWrong + 1);
  const r = WHY_RULES.setAside;
  return since.length >= r.rightChecks && new Set(since.map((c) => saDay(c.at))).size >= r.days
    ? "set_aside"
    : "open";
}

// ---------------------------------------------------------------------------------------
// The four cases (plan 3.3) and the overlap rule (plan 3.4)

/** A, B, C, D in the plan. */
export type WhyCase = "slips" | "meaning" | "steps_not_why" | "unsure";

/**
 * How case D was reached (founder review, revision 2). Parents are told a child said they were
 * unsure or guessed ONLY when that was recorded ("said" or "both"); "scattered" means the wrong
 * answers showed several different kinds of mistake, and nothing was said.
 */
export type UnsureRoute = "said" | "scattered" | "both";

export type Why =
  | { show: WhyCase; sure: HowSure; days: number; route?: UnsureRoute }
  | {
      show: null;
      /** Parents see "Not enough evidence yet to say why." for both. */
      because: "not_enough_evidence" | "mixed_evidence";
      /** The cases whose rules were met or partly fitted (for developers and the teacher). */
      fits: WhyCase[];
      /** Ideas a later check should try to tell apart (empty when there is nothing to split). */
      planCheck: Idea[];
    };

type Item = { at: Date; correct: boolean };
const days = (xs: readonly { at: Date }[]) => new Set(xs.map((x) => saDay(x.at))).size;
const right = (xs: readonly Item[]) => xs.filter((x) => x.correct).length;
const recent = <T extends { at: Date }>(xs: readonly T[]) =>
  [...xs].sort((a, b) => a.at.getTime() - b.at.getTime()).slice(-WHY_RULES.recent);

const asAttempt = (a: HistoryAnswer): EvidenceAttempt => ({
  skillCode: "",
  itemId: a.form,
  category: a.category,
  correct: a.correct,
  notSure: a.notSure,
  misconception: a.misconception,
  couldShow: a.couldShow,
  multipleChoice: a.multipleChoice,
  at: a.at,
});

const isMeaningMixUp = (code: string | null) =>
  !!code && isMixUp(code) && MIX_UP_IDEAS[code].main.some((i) => MEANING_IDEAS.includes(i));

export function whyHard(input: WhyInput): Why {
  const ind = recent(
    input.answers.filter(
      (a, i) =>
        answerIndependence(a, input.familiar[i] ?? false, input.afterTeaching[i] ?? false)
          .independent,
    ),
  );
  const indChecks = recent(
    input.checks.filter((c) => !c.reviewOnly && checkIndependence(c).independent),
  );
  const calc = ind.filter((a) => a.category === "procedural");
  const ideaAnswers = ind.filter(
    (a) => a.category === "conceptual" || a.category === "misconception_check",
  );
  const ideaEvidence: (Item & { mixUp: string | null })[] = [
    ...ideaAnswers.map((a) => ({ at: a.at, correct: a.correct, mixUp: a.misconception })),
    ...indChecks.map((c) => ({ at: c.at, correct: c.correct, mixUp: c.mixUp })),
  ];
  const likely = misconceptionFindings(ind.map(asAttempt)).filter((f) => f.status === "likely");

  const met = new Map<WhyCase, number>(); // case -> days its evidence spans
  const partly = new Set<WhyCase>();

  // A. Slips: wrong answers that fit no mix-up, and the ideas mostly right.
  const A = WHY_RULES.slips;
  const unmatched = ind.filter((a) => !a.correct && !a.notSure && !a.misconception);
  if (
    unmatched.length >= A.wrongUnmatched &&
    days(unmatched) >= A.days &&
    ideaEvidence.length >= A.ideaAnswers &&
    days(ideaEvidence) >= A.ideaDays &&
    right(ideaEvidence) >= A.ideaAtLeast * ideaEvidence.length &&
    likely.length === 0
  )
    met.set("slips", days([...unmatched, ...ideaEvidence]));

  // B. The meaning: a likely meaning mix-up AND failed meaning checks on 2 days.
  const B = WHY_RULES.meaning;
  const meaningLikely = likely.filter((f) => isMeaningMixUp(f.code));
  // Only a check whose wrong answer showed the suspected gap counts (revision 2): a check wrong
  // in another way ("wrong_other") is recorded, but says nothing about the meaning.
  const failedMeaning = indChecks.filter(
    (c) => MEANING_IDEAS.includes(c.idea) && checkResult(c, c.idea) === "gap_shown",
  );
  if (
    meaningLikely.length > 0 &&
    failedMeaning.length >= B.failedChecks &&
    days(failedMeaning) >= B.checkDays
  )
    met.set(
      "meaning",
      days([...failedMeaning, ...ind.filter((a) => isMeaningMixUp(a.misconception))]),
    );
  else if (meaningLikely.length > 0 || failedMeaning.length > 0) partly.add("meaning");

  // C. Steps without why: calculations mostly right, idea questions mostly wrong.
  const C = WHY_RULES.steps;
  if (
    calc.length >= C.calcAnswers &&
    right(calc) >= C.calcAtLeast * calc.length &&
    ideaEvidence.length >= C.ideaAnswers &&
    right(ideaEvidence) < C.ideaBelow * ideaEvidence.length &&
    days([...calc, ...ideaEvidence]) >= C.days
  ) {
    met.set("steps_not_why", days([...calc, ...ideaEvidence]));
    // Wrong idea answers that point to the meaning of the numbers also fit B (plan 3.4).
    if (ideaEvidence.some((x) => !x.correct && isMeaningMixUp(x.mixUp))) partly.add("meaning");
  }

  // D. Guessing or unsure: said so, or scattered mix-ups. Speed is never read (correction B).
  const D = WHY_RULES.unsure;
  const since = ind[0]?.at ?? new Date(8.64e15);
  const signals: { at: Date }[] = [
    ...ind.filter((a) => a.notSure),
    ...input.reasons.filter((r) => r.chosen === "guessed" && r.at >= since),
  ];
  const wrongMixUps = ind.filter((a) => !a.correct && a.misconception);
  const codes = wrongMixUps.map((a) => a.misconception!);
  const scattered =
    new Set(codes).size >= D.scatteredMixUps &&
    new Set(codes).size === codes.length &&
    days(wrongMixUps) >= D.days;
  const said = signals.length >= D.signals && days(signals) >= D.days;
  const unsureRoute: UnsureRoute = said && scattered ? "both" : said ? "said" : "scattered";
  if (said || scattered) met.set("unsure", days(scattered ? wrongMixUps : signals));

  // The overlap rule: exactly one case, and nothing else fits, or no reason at all.
  const fits = [...new Set<WhyCase>([...met.keys(), ...partly])];
  if (met.size === 1 && fits.length === 1) {
    const [[show, d]] = [...met];
    const sure = d >= WHY_RULES.quiteSureDays ? "quite_sure" : "fairly_sure";
    return show === "unsure"
      ? { show, sure, days: d, route: unsureRoute }
      : { show, sure, days: d };
  }
  const planCheck = met.size === 0 && partly.size === 0 ? [] : ideasToSplit(ind, indChecks);
  return {
    show: null,
    because: met.size === 0 ? "not_enough_evidence" : "mixed_evidence",
    fits,
    planCheck,
  };
}

/** The ideas behind the recent wrong answers and failed checks, most basic first. */
function ideasToSplit(ind: readonly HistoryAnswer[], checks: readonly IdeaCheck[]): Idea[] {
  const ideas = new Set<Idea>();
  for (const a of ind)
    if (!a.correct && a.misconception)
      for (const c of possibleIdeas([a.misconception], a.category)) ideas.add(c.idea);
  for (const c of checks) if (!c.correct) ideas.add(c.idea);
  return BASIC_FIRST.filter((i) => ideas.has(i));
}

// ---------------------------------------------------------------------------------------
// Telling ideas apart honestly (correction D, plan 5.3)

/** One generated idea check: the right answer and what each candidate idea's mix-up answers. */
export type CheckInstance<T = unknown> = {
  question: T;
  correct: string;
  predicted: readonly { idea: Idea; answer: string }[];
};

/**
 * Does this check tell these ideas apart? Every candidate must have a predicted answer, and the
 * predicted answers must all be different. One of them may be the RIGHT answer: a child missing
 * only that idea would get this check right (for example 1/4 + 2/4 tests "what the numbers mean"
 * but not "same-size pieces"), so a wrong answer still says which idea, and a right one rules
 * the other out. With one candidate, its predicted answer must be wrong. (Answers are compared
 * as the generator writes them.) Added in 49b-3; see plan section 5.3.
 */
export function separates(c: CheckInstance, ideas: readonly Idea[]): boolean {
  const answers = ideas.map((i) => c.predicted.find((p) => p.idea === i)?.answer);
  if (answers.some((a) => a === undefined)) return false;
  if (new Set(answers).size !== ideas.length) return false;
  return answers.some((a) => a !== c.correct);
}

export const SEPARATE_TRIES = 40;

export type ChosenCheck<T> =
  | { ok: true; check: CheckInstance<T>; kind: number }
  | {
      ok: false;
      /** Recorded as "could not tell which idea". No case is concluded from it. */
      couldNotTell: true;
      /** The explanation that covers the more basic idea is taught (plan 5.3). */
      teach: Idea;
    };

/**
 * Choose a check that separates the candidate ideas: new numbers up to 40 times, then the next
 * kind of check or representation in `kinds`. If nothing separates them, say so honestly.
 * With one candidate, any check that predicts its answer (and differs from the right one) works.
 */
export function chooseCheck<T>(
  kinds: readonly ((rng: Rng) => CheckInstance<T>)[],
  ideas: readonly Idea[],
  rng: Rng,
): ChosenCheck<T> {
  for (let k = 0; k < kinds.length; k++)
    for (let t = 0; t < SEPARATE_TRIES; t++) {
      const check = kinds[k](rng);
      if (separates(check, ideas)) return { ok: true, check, kind: k };
    }
  return { ok: false, couldNotTell: true, teach: mostBasic(ideas) };
}

export function mostBasic(ideas: readonly Idea[]): Idea {
  return BASIC_FIRST.find((i) => ideas.includes(i)) ?? ideas[0];
}

// ---------------------------------------------------------------------------------------
// "How did you work it out?": when it may be asked (plan 4.2)

export type ReasonAskFacts = {
  now: Date;
  activity: ActivityKind;
  correct: boolean;
  notSure: boolean;
  /** Every mix-up this wrong answer fits (several when they clash). */
  mixUps: readonly string[];
  category: EvidenceAttempt["category"];
  /** Reason questions already asked in this session, and whether on the question just before. */
  askedThisSession: number;
  askedLastQuestion: boolean;
  /** Earlier wrong first tries on this skill (mix-up codes), any day. */
  earlierMixUps: readonly string[];
  /** Earlier reason questions on this skill: when, about which mix-ups and ideas. */
  earlierAsks: readonly { at: Date; mixUps: readonly string[]; ideas: readonly Idea[] }[];
};

export type ReasonAsk =
  | {
      ask: true;
      because: "clashing_or_two_ideas" | "no_known_mix_up" | "second_time" | "not_asked_lately";
    }
  | {
      ask: false;
      because:
        | "not_in_practice"
        | "right"
        | "said_not_sure"
        | "session_limit"
        | "asked_just_before"
        | "same_idea_lately"
        | "no_reason_to_ask";
    };

/** Speed is not an input on purpose (correction B). */
export function shouldAskReason(f: ReasonAskFacts): ReasonAsk {
  const R = WHY_RULES.reasons;
  if (f.activity !== "guided" && f.activity !== "independent")
    return { ask: false, because: "not_in_practice" };
  if (f.correct) return { ask: false, because: "right" };
  if (f.notSure) return { ask: false, because: "said_not_sure" };
  if (f.askedThisSession >= SESSION_LIMITS.reasons) return { ask: false, because: "session_limit" };
  if (f.askedLastQuestion) return { ask: false, because: "asked_just_before" };
  const ago = (at: Date) => (f.now.getTime() - at.getTime()) / 86_400_000;
  const ideas = possibleIdeas(f.mixUps, f.category).map((c) => c.idea);
  const sameIdea = f.earlierAsks.some(
    (a) => ago(a.at) < R.notSameIdeaDays && a.ideas.some((i) => ideas.includes(i)),
  );
  if (sameIdea) return { ask: false, because: "same_idea_lately" };

  const known = f.mixUps.filter(isMixUp);
  const ideasOfOne =
    known.length === 1
      ? MIX_UP_IDEAS[known[0]].main.length + MIX_UP_IDEAS[known[0]].also.length
      : 0;
  if (f.mixUps.length >= 2 || ideasOfOne >= 2)
    return { ask: true, because: "clashing_or_two_ideas" };
  if (f.mixUps.length === 0) return { ask: true, because: "no_known_mix_up" };
  if (f.earlierMixUps.includes(f.mixUps[0])) return { ask: true, because: "second_time" };
  const askedLately = f.earlierAsks.some(
    (a) => ago(a.at) < R.askAgainAboutMixUpDays && a.mixUps.includes(f.mixUps[0]),
  );
  if (!askedLately) return { ask: true, because: "not_asked_lately" };
  return { ask: false, because: "no_reason_to_ask" };
}

/** Per-session limits (founder decision 3): after them, the gentle short version. */
export function withinLimit(kind: keyof typeof SESSION_LIMITS, usedThisSession: number): boolean {
  return usedThisSession < SESSION_LIMITS[kind];
}

// ---------------------------------------------------------------------------------------
// "How did you choose your answer?" in check-ups (founder decision 271, 22 December 2026)

/** The only activity that may ask: a check-up. Never journeys, practice or any other check. */
export const CHECKUP_REASON_ACTIVITY = "checkup";

export type CheckupReasonFacts = {
  /** The session kind (or teaching-journey step) the answer came from. */
  activity: string;
  /** The question's content is flagged "askReason" (a question whose wrong answers differ). */
  flagged: boolean;
  /** A follow-up question (a second look or the earlier-grade skill). */
  followUp: boolean;
  /** The re-check about a week later (what the child remembers). */
  laterRecheck: boolean;
  /**
   * A later question in the same check-up tests the same skill. Asking why could then prime
   * that question (review F1), so only a skill's last question may ask.
   */
  laterSameSkill: boolean;
  /** The child already said "I'm not sure yet" instead of answering. */
  notSure: boolean;
  askedThisSession: number;
  askedLastQuestion: boolean;
};

export type CheckupReasonAsk =
  | { ask: true; because: "flagged_question" }
  | {
      ask: false;
      because:
        | "not_a_checkup"
        | "not_flagged"
        | "follow_up"
        | "later_recheck"
        | "same_skill_later"
        | "said_not_sure"
        | "session_limit"
        | "asked_just_before";
    };

/**
 * May a check-up ask "How did you choose your answer?" after this question? Whether the answer
 * was right is NOT an input on purpose: flagged questions are asked either way, so asking tells
 * the child nothing about their mark (check-ups show no marks). The reason is asked after the
 * answer is saved, and it never changes the mark or any evidence.
 */
export function shouldAskCheckupReason(f: CheckupReasonFacts): CheckupReasonAsk {
  if (f.activity !== CHECKUP_REASON_ACTIVITY) return { ask: false, because: "not_a_checkup" };
  if (!f.flagged) return { ask: false, because: "not_flagged" };
  if (f.followUp) return { ask: false, because: "follow_up" };
  if (f.laterRecheck) return { ask: false, because: "later_recheck" };
  if (f.laterSameSkill) return { ask: false, because: "same_skill_later" };
  if (f.notSure) return { ask: false, because: "said_not_sure" };
  if (!withinLimit("reasons", f.askedThisSession)) return { ask: false, because: "session_limit" };
  if (f.askedLastQuestion) return { ask: false, because: "asked_just_before" };
  return { ask: true, because: "flagged_question" };
}
