/**
 * NEXT ENGINE (inactive): tracking IMPROVEMENT after teaching, and the four LEARNING OUTCOMES.
 * Founder, 10 December 2026: "identify the difficulty, then teach, then check independently,
 * then confirm improvement, then check retention later. One correct answer after help must not
 * automatically erase a misconception. Improvement, independent understanding and lasting
 * retention should be separate conclusions."
 *
 * Per mix-up that was identified, three SEPARATE conclusions:
 *   - IMPROVEMENT: after teaching, the mix-up shows up less often in the child's own work;
 *   - INDEPENDENT UNDERSTANDING: after teaching, the child gets questions that could show the
 *     mix-up right, alone, on different days and different kinds of question;
 *   - RETENTION: a later check, with no teaching in between, still goes right.
 * Each is "not checked yet", "not enough evidence yet", "shown" or "not shown". Improvement can
 * be shown while independent understanding is not (fewer mix-ups, but still wrong answers).
 *
 * Per skill, the four learning outcomes (founder): UNDERSTANDING (conceptual questions),
 * INDEPENDENT ABILITY (procedural questions), APPLICATION (word problems), RETENTION (a later
 * check). Same four statuses.
 *
 * Rules that hold everywhere:
 *   - only INDEPENDENT first tries count (the app's one rule, src/learning/independence.ts, via
 *     answerIndependence): a right answer after help, a hint or "show me how", or on a question
 *     seen before, never counts;
 *   - one right answer never clears anything: every "shown" needs several answers over 2+ days;
 *   - the conclusion history is append-only: a change is added, never overwritten.
 *
 * INACTIVE: nothing in the app calls this. It is never shown to a child or a parent and never
 * changes the Learning Brain (brain.ts) or the 80% rule (evidence.ts). Its numbers are
 * PROVISIONAL, in OUTCOME_RULES, for the simulation and the shadow comparison only.
 */
import { RULES, saDay, type Category } from "@/diagnosis/evidence";
import { answerIndependence, type SkillHistory } from "../brain";

export const OUTCOME_RULES = {
  changes: ["2026-12-10: first version, provisional (founder, 10 December 2026)"],
  /** Improvement and independent understanding: at least this many independent answers after
   * teaching, on questions that could show the mix-up, on at least this many days. */
  after: { answers: 3, days: 2 },
  /** Improvement: none of the latest `answers` independent answers (on 2+ days) showed the
   * mix-up. Measured in the simulation (q2-results.md): "shows less often than before" was
   * wrong about a quarter of the time, so it is not used. */
  improvement: { answers: 4, days: 2 },
  /** Independent understanding also needs this many different kinds of question. */
  kinds: 2,
  /** A skill outcome: the latest independent answers of that kind (all right = shown). */
  outcome: { answers: 3, days: 2 },
  /** Retention: the app's later-check rule, unchanged (src/diagnosis/evidence.ts). */
  retention: {
    afterDays: RULES.retention.earliestDays,
    questions: RULES.retention.questions,
    passRight: RULES.retention.passRight,
  },
} as const;

export type OutcomeRules = {
  after: { answers: number; days: number };
  improvement: { answers: number; days: number };
  kinds: number;
  outcome: { answers: number; days: number };
  retention: { afterDays: number; questions: number; passRight: number };
};

export type Status = "not checked yet" | "not enough evidence yet" | "shown" | "not shown";
export type Conclusion = { status: Status; why: string };

export type MixUpState =
  /** Not seen in independent work since teaching (not yet a conclusion). */
  | "not seen since teaching"
  /** Seen in independent work since teaching. */
  | "still seen"
  /** Seen again after improvement was shown. */
  | "came back"
  /** No teaching recorded yet. */
  | "not taught yet";

export type HistoryEntry = { day: string; what: string; status: Status };

export type ImprovementCheck = {
  code: string;
  identified: string;
  taught: string | null;
  mixUp: MixUpState;
  improvement: Conclusion;
  independent: Conclusion;
  retention: Conclusion;
  /** Append-only: each change of a conclusion, in order. */
  history: HistoryEntry[];
};

export const OUTCOMES = [
  "understanding",
  "independent ability",
  "application",
  "retention",
] as const;
export type Outcome = (typeof OUTCOMES)[number];
export type LearningOutcomes = Record<Outcome, Conclusion>;

const CATEGORY_OF: Record<Exclude<Outcome, "retention">, Category> = {
  understanding: "conceptual",
  "independent ability": "procedural",
  application: "application",
};

type Own = {
  at: Date;
  day: string;
  correct: boolean;
  notSure: boolean;
  misconception: string | null;
  couldShow: readonly string[];
  form: string;
  questionKey: string;
  category: Category;
};

/** The child's own work: independent first tries only, oldest first. */
function ownWork(h: SkillHistory, familiar: readonly boolean[]): Own[] {
  return h.answers
    .map((a, i) => ({ a, f: familiar[i] ?? false }))
    .filter(({ a, f }) => answerIndependence(a, f).independent)
    .map(({ a }) => ({ ...a, day: saDay(a.at) }))
    .sort((x, y) => x.at.getTime() - y.at.getTime());
}

/** Teaching: a lesson, practice with hints, or help after a wrong answer. */
function teachingTimes(h: SkillHistory): Date[] {
  return [
    ...h.sessions.filter((s) => s.kind === "lesson" || s.kind === "guided").map((s) => s.startedAt),
    ...h.helpTries.map((t) => t.at),
  ].sort((a, b) => a.getTime() - b.getTime());
}

const days = (xs: Own[]) => new Set(xs.map((x) => x.day)).size;
const DAY_MS = 24 * 3600_000;

/**
 * The three conclusions for one identified mix-up. `identifiedAt`: when the difficulty was
 * identified (by whatever diagnosis; this does not decide that). `now`: decides whether a
 * later check is due.
 */
export function checkImprovement(
  h: SkillHistory,
  familiar: readonly boolean[],
  code: string,
  identifiedAt: Date,
  now: Date,
  rules: OutcomeRules = OUTCOME_RULES,
): ImprovementCheck {
  const R = rules;
  const own = ownWork(h, familiar).filter((a) => a.couldShow.includes(code) && a.at <= now);
  const teach = teachingTimes(h).filter((t) => t >= identifiedAt && t <= now);
  const history: HistoryEntry[] = [];
  const base = {
    code,
    identified: saDay(identifiedAt),
    history,
  };
  if (!teach.length) {
    const c: Conclusion = { status: "not checked yet", why: "no teaching recorded yet" };
    return {
      ...base,
      taught: null,
      mixUp: "not taught yet",
      improvement: c,
      independent: c,
      retention: c,
    };
  }
  const taught = teach[0];
  const before = own.filter((a) => a.at < taught);
  const after = own.filter((a) => a.at > taught);

  // Replay day by day, so the history shows when each conclusion changed.
  const none = "no answers alone since teaching";
  let improvement: Conclusion = { status: "not enough evidence yet", why: none };
  let independent: Conclusion = { status: "not enough evidence yet", why: none };
  let retention: Conclusion;
  let shownImprovement = false;
  let cameBack = false;
  const set = (
    which: "improvement" | "independent understanding" | "retention",
    old: Conclusion,
    next: Conclusion,
    day: string,
  ) => {
    if (old.status !== next.status) history.push({ day, what: which, status: next.status });
    return next;
  };
  const dayList = [...new Set(after.map((a) => a.day))];
  for (const day of dayList) {
    const sofar = after.filter((a) => a.day <= day);
    if (shownImprovement && sofar.some((a) => a.day === day && a.misconception === code))
      cameBack = true;

    // Improvement: none of the latest answers (on 2+ days) showed the mix-up.
    const latest = sofar.slice(-R.improvement.answers);
    const enough = latest.length >= R.improvement.answers && days(latest) >= R.improvement.days;
    const seen = latest.filter((a) => a.misconception === code).length;
    improvement = set(
      "improvement",
      improvement,
      seen
        ? {
            status: "not shown",
            why: `the mix-up showed in ${seen} of the latest ${latest.length} answers alone`,
          }
        : !enough
          ? {
              status: "not enough evidence yet",
              why: `${latest.length} of ${R.improvement.answers} answers alone since teaching, on ${days(latest)} of ${R.improvement.days} days, none showing the mix-up`,
            }
          : {
              status: "shown",
              why: `none of the latest ${latest.length} answers alone (${days(latest)} days) showed the mix-up; before teaching: ${before.filter((a) => a.misconception === code).length} of ${before.length}`,
            },
      day,
    );
    if (improvement.status === "shown") shownImprovement = true;

    // Independent understanding: the latest answers all right, across days and kinds.
    const recent = sofar.slice(-R.after.answers);
    const kinds = new Set(recent.map((a) => a.form)).size;
    independent = set(
      "independent understanding",
      independent,
      sofar.length < R.after.answers || days(recent) < R.after.days || kinds < R.kinds
        ? {
            status: "not enough evidence yet",
            why: `needs ${R.after.answers} answers after teaching on ${R.after.days} days and ${R.kinds} kinds of question`,
          }
        : recent.every((a) => a.correct)
          ? {
              status: "shown",
              why: `the latest ${recent.length} answers, alone, were right (${kinds} kinds, ${days(recent)} days)`,
            }
          : {
              status: "not shown",
              why: `${recent.filter((a) => a.correct).length} of the latest ${recent.length} answers right`,
            },
      day,
    );
  }

  // Retention: a later check, after independent understanding was shown, with no teaching for
  // afterDays before it.
  const lastTeach = teach[teach.length - 1];
  const due = new Date(lastTeach.getTime() + R.retention.afterDays * DAY_MS);
  const later = after.filter((a) => a.at >= due).slice(0, R.retention.questions);
  if (!shownImprovement) {
    retention = { status: "not checked yet", why: "improvement not shown yet" };
  } else if (now < due) {
    retention = { status: "not checked yet", why: `a later check is due from ${saDay(due)}` };
  } else if (later.length < R.retention.questions) {
    retention = {
      status: "not enough evidence yet",
      why: `${later.length} of ${R.retention.questions} later-check answers`,
    };
  } else {
    const right = later.filter((a) => a.correct).length;
    retention =
      right >= R.retention.passRight && !later.some((a) => a.misconception === code)
        ? { status: "shown", why: `${right} of ${later.length} right on a later check` }
        : { status: "not shown", why: `${right} of ${later.length} right on a later check` };
    history.push({ day: later[later.length - 1].day, what: "retention", status: retention.status });
  }

  const mixUp: MixUpState = cameBack
    ? "came back"
    : after.some((a) => a.misconception === code)
      ? "still seen"
      : "not seen since teaching";
  return { ...base, taught: saDay(taught), mixUp, improvement, independent, retention };
}

/** The four learning outcomes for one skill, from independent answers only. */
export function learningOutcomes(
  h: SkillHistory,
  familiar: readonly boolean[],
  now: Date,
): LearningOutcomes {
  const R = OUTCOME_RULES;
  const own = ownWork(h, familiar).filter((a) => a.at <= now);
  const byKind = (cat: Category): Conclusion => {
    const xs = own.filter((a) => a.category === cat);
    const recent = xs.slice(-R.outcome.answers);
    if (recent.length < R.outcome.answers || days(recent) < R.outcome.days)
      return {
        status: xs.length ? "not enough evidence yet" : "not checked yet",
        why: `${recent.length} of ${R.outcome.answers} answers, on ${days(recent)} of ${R.outcome.days} days`,
      };
    const right = recent.filter((a) => a.correct).length;
    return right === recent.length
      ? { status: "shown", why: `the latest ${recent.length} were right, alone` }
      : { status: "not shown", why: `${right} of the latest ${recent.length} right` };
  };
  const teach = teachingTimes(h).filter((t) => t <= now);
  const lastTeach = teach[teach.length - 1];
  const due = lastTeach ? new Date(lastTeach.getTime() + R.retention.afterDays * DAY_MS) : null;
  const later = due ? own.filter((a) => a.at >= due).slice(0, R.retention.questions) : [];
  let retention: Conclusion;
  if (!due || now < due)
    retention = {
      status: "not checked yet",
      why: due ? `a later check is due from ${saDay(due)}` : "nothing taught yet",
    };
  else if (later.length < R.retention.questions)
    retention = {
      status: "not enough evidence yet",
      why: `${later.length} of ${R.retention.questions} later-check answers`,
    };
  else {
    const right = later.filter((a) => a.correct).length;
    retention = {
      status: right >= R.retention.passRight ? "shown" : "not shown",
      why: `${right} of ${later.length} right on a later check`,
    };
  }
  return {
    understanding: byKind(CATEGORY_OF.understanding),
    "independent ability": byKind(CATEGORY_OF["independent ability"]),
    application: byKind(CATEGORY_OF.application),
    retention,
  };
}
