/**
 * THE EVIDENCE RULES: when is there enough evidence to tell a parent something?
 *
 * Plain rules, no AI and no hidden scoring, so a teacher can check them and a parent can be
 * told exactly why a label was given. All numbers here are FIRST GUESSES that must be
 * calibrated against real results and reviewed by a teacher (open question 36).
 *
 *  1. Each skill is judged on its own (a child can be strong in five fraction skills and weak
 *     in one).
 *  2. The SCORE (share of recent answers right) and the CONFIDENCE (how much evidence there
 *     is) are kept apart. A label is only shown with at least "some" confidence:
 *       - some:   5+ answers, on 2+ different days, from 2+ kinds of question
 *       - strong: 10+ answers, on 3+ different days, from 3+ kinds of question
 *     Otherwise the app says "Not enough evidence yet". One session can NEVER label a child.
 *  3. Labels: Strong (80%+ of recent answers right), Still learning (50-79%), Needs help
 *     (under 50%). "I'm not sure yet" counts as not right, but is reported separately (it is
 *     honest, and better than a guess).
 *  4. A possible misunderstanding (a wrong answer the code predicted) is only reported as
 *     LIKELY when it is seen 2+ times, in 2+ different kinds of question, on 2+ different
 *     days. If every sighting was a tap-the-answer question (a lucky or unlucky guess is
 *     easy there), it needs 3+ sightings. It is reported as GROWN OUT OF when 3+ later
 *     answers to questions that could show it were right.
 *  5. "Word problems are the hurdle": 4+ word-problem answers over 2+ days with under half
 *     right, while 4+ plain calculation answers on the same skills are 75%+ right.
 *  6. "The gap may start earlier": the skill needs help AND the linked earlier-grade skill
 *     has 3+ answers with under half right. If the earlier skill is 80%+ right, the gap is in
 *     the new grade's step.
 *
 *  7. The learning loop (Stage 24): re-check pass marks, the re-check a week later, when to go
 *     back a step, when to pause and tell the parent, and when parents see numbers. See
 *     progression.ts.
 *
 * Which answers count: check-ups, "practise on my own" and retests. "Practise with hints" does
 * not count (the hints help), and nor do lessons.
 */

export type Category = "conceptual" | "procedural" | "application" | "misconception_check";

export type EvidenceAttempt = {
  skillCode: string;
  /** The kind of question (one generator for one skill and category). */
  itemId: string;
  category: Category;
  correct: boolean;
  notSure: boolean;
  misconception: string | null;
  /** The misunderstandings this kind of question COULD show (for "grown out of"). */
  couldShow: readonly string[];
  /** A tap-the-answer question (guessing is easier). */
  multipleChoice: boolean;
  at: Date;
};

export const RULES = {
  recentWindow: 12,
  some: { answers: 5, days: 2, categories: 2 },
  strong: { answers: 10, days: 3, categories: 3 },
  strongAtLeast: 0.8,
  learningAtLeast: 0.5,
  misconception: { times: 2, days: 2, kinds: 2, timesIfOnlyTapped: 3, grownOutAfterRight: 3 },
  wordProblems: { answers: 4, days: 2, below: 0.5, calcAnswers: 4, calcAtLeast: 0.75 },
  earlier: { answers: 3, below: 0.5, fineAtLeast: 0.8 },

  // ---- Stage 24: the learning loop (used by progression.ts; spec section 6) ----
  /** "Show what you learnt": out of 5 questions. */
  recheck: { questions: 5, passRight: 4, onceMoreRight: 3 },
  /** The later re-check about a week after a skill is first learnt. */
  retention: { afterDays: 7, earliestDays: 6, questions: 3, passRight: 2 },
  /** Rounds that end in "try it another way". */
  rounds: { goBackAfter: 2, pauseAfter: 3, pauseDays: 14 },
  /** "Before x of y, after x of y" for parents: enough answers on both sides. */
  change: { before: 6, after: 6, afterDays: 2, improvedBy: 0.2 },
  /** A re-check avoids question forms the child practised this recently. */
  fresh: { avoidDays: 3 },

  // ---- Stage 24e: the parent report (first guesses, like everything here) ----
  /** "How sure are we?" from all counted answers on the topic. Below "fairly": "not sure yet". */
  howSure: { fairly: { answers: 15, days: 3 }, quite: { answers: 40, days: 5 } },
} as const;

export type Confidence = "none" | "low" | "some" | "strong";
export type SkillState = "not_enough_evidence" | "needs_help" | "still_learning" | "strong";

/** The day in South Africa (SAST, UTC+2 all year), e.g. "2026-12-04". */
export function saDay(at: Date): string {
  return new Date(at.getTime() + 2 * 3600_000).toISOString().slice(0, 10);
}

export type SkillEvidence = {
  answers: number;
  right: number;
  notSure: number;
  days: number;
  categories: number;
  /** Share right among the most recent answers (null when none). */
  recentShare: number | null;
  recentAnswers: number;
  confidence: Confidence;
  state: SkillState;
};

export function skillEvidence(attempts: readonly EvidenceAttempt[]): SkillEvidence {
  const sorted = [...attempts].sort((a, b) => a.at.getTime() - b.at.getTime());
  const recent = sorted.slice(-RULES.recentWindow);
  const answers = sorted.length;
  const days = new Set(sorted.map((a) => saDay(a.at))).size;
  const categories = new Set(sorted.map((a) => a.category)).size;
  const recentShare = recent.length ? recent.filter((a) => a.correct).length / recent.length : null;

  let confidence: Confidence = "none";
  if (answers > 0) confidence = "low";
  const meets = (r: { answers: number; days: number; categories: number }) =>
    answers >= r.answers && days >= r.days && categories >= r.categories;
  if (meets(RULES.some)) confidence = "some";
  if (meets(RULES.strong)) confidence = "strong";

  let state: SkillState = "not_enough_evidence";
  if ((confidence === "some" || confidence === "strong") && recentShare !== null) {
    state =
      recentShare >= RULES.strongAtLeast
        ? "strong"
        : recentShare >= RULES.learningAtLeast
          ? "still_learning"
          : "needs_help";
  }
  return {
    answers,
    right: sorted.filter((a) => a.correct).length,
    notSure: sorted.filter((a) => a.notSure).length,
    days,
    categories,
    recentShare,
    recentAnswers: recent.length,
    confidence,
    state,
  };
}

export type MisconceptionFinding = {
  code: string;
  times: number;
  days: number;
  kinds: number;
  skills: string[];
  lastSeen: Date;
  status: "possible" | "likely" | "grown_out_of";
};

export function misconceptionFindings(
  attempts: readonly EvidenceAttempt[],
): MisconceptionFinding[] {
  const sorted = [...attempts].sort((a, b) => a.at.getTime() - b.at.getTime());
  const codes = new Set(sorted.map((a) => a.misconception).filter((c): c is string => !!c));
  const out: MisconceptionFinding[] = [];
  for (const code of codes) {
    const seen = sorted.filter((a) => a.misconception === code);
    const times = seen.length;
    const days = new Set(seen.map((a) => saDay(a.at))).size;
    const kinds = new Set(seen.map((a) => a.itemId)).size;
    const onlyTapped = seen.every((a) => a.multipleChoice);
    const r = RULES.misconception;
    const enough =
      times >= (onlyTapped ? r.timesIfOnlyTapped : r.times) && days >= r.days && kinds >= r.kinds;
    const lastSeen = seen[seen.length - 1].at;
    const rightSince = sorted.filter(
      (a) => a.at > lastSeen && a.correct && a.couldShow.includes(code),
    ).length;
    let status: MisconceptionFinding["status"] = enough ? "likely" : "possible";
    if (enough && rightSince >= r.grownOutAfterRight) status = "grown_out_of";
    out.push({
      code,
      times,
      days,
      kinds,
      skills: [...new Set(seen.map((a) => a.skillCode))],
      lastSeen,
      status,
    });
  }
  // Most evidence first.
  return out.sort((a, b) => b.times - a.times || b.days - a.days);
}

export type WordProblemFinding = {
  flagged: boolean;
  application: { answers: number; right: number; days: number };
  calculation: { answers: number; right: number };
};

export function wordProblemFinding(attempts: readonly EvidenceAttempt[]): WordProblemFinding {
  const app = attempts.filter((a) => a.category === "application");
  // Calculations on the same skills as the word problems, so like is compared with like.
  const skills = new Set(app.map((a) => a.skillCode));
  const calc = attempts.filter((a) => a.category === "procedural" && skills.has(a.skillCode));
  const r = RULES.wordProblems;
  const appRight = app.filter((a) => a.correct).length;
  const calcRight = calc.filter((a) => a.correct).length;
  const appDays = new Set(app.map((a) => saDay(a.at))).size;
  const flagged =
    app.length >= r.answers &&
    appDays >= r.days &&
    appRight / app.length < r.below &&
    calc.length >= r.calcAnswers &&
    calcRight / calc.length >= r.calcAtLeast;
  return {
    flagged,
    application: { answers: app.length, right: appRight, days: appDays },
    calculation: { answers: calc.length, right: calcRight },
  };
}

export type EarlierVerdict = "starts_earlier" | "earlier_fine" | "unknown";

/** Only asked when a skill needs help: is the earlier-grade skill the reason? */
export function earlierVerdict(earlier: readonly EvidenceAttempt[]): EarlierVerdict {
  if (earlier.length < RULES.earlier.answers) return "unknown";
  const share = earlier.filter((a) => a.correct).length / earlier.length;
  if (share < RULES.earlier.below) return "starts_earlier";
  if (share >= RULES.earlier.fineAtLeast) return "earlier_fine";
  return "unknown";
}
