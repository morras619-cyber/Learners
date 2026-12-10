/**
 * NEXT ENGINE (inactive): reading the PATTERN of a child's answers on one skill, beyond single
 * mix-ups. Built in the simulation (phase 3, priority 4) and moved here unchanged on
 * 10 December 2026 (founder: "the separate learning-pattern reader" may be integrated, kept
 * inactive). Nothing in the app calls it; it is never shown to a child or a parent. The
 * simulation (its dx3 pattern file) imports it from here, so its tests keep
 * checking this exact code.
 *
 * The founder's four requirements, and how this file keeps them:
 *   1. Different wrong answers must not automatically mean a general weakness.
 *      -> The finding is the OBSERVED pattern ("varied wrong answers"), never "general weakness".
 *   2. Guessing, reading difficulty and careless mistakes stay competing explanations.
 *      -> Every pattern lists them with a status; one is only "points to" when the answers
 *         themselves separate it from the others (for example: wrong only on wordy questions).
 *   3. An observed pattern is not a confirmed explanation.
 *      -> `confirmed` is always false; explanations are "points to", "not ruled out" or "less
 *         likely", never "confirmed".
 *   4. Say when there is not enough evidence.
 *      -> "not enough yet" until there are enough answers, and "unclear" when no rule fits.
 *
 * Every number below is a DESIGN CHOICE for review, not a finding.
 */

export type SkillAnswer = {
  day: number;
  correct: boolean;
  notSure: boolean;
  /** The mix-up the wrong answer matches (practice), or that a confirmation answer showed. */
  matched: string | null;
  /** The kind of question (practice form, or confirmation structure). */
  form: string;
  /** A question with many words (a reading load). */
  wordy: boolean;
  /** Tapped from a list of choices (a guess lands on a mix-up's choice easily). */
  tap: boolean;
  source: "practice" | "confirmation";
};

export type PatternName =
  | "not enough yet"
  | "one mix-up"
  | "mostly right"
  | "mostly not sure"
  | "varied wrong answers"
  | "unclear";

export type ExplanationName =
  | "a specific mix-up"
  | "the skill is not learnt yet"
  | "guessing"
  | "reading the question"
  | "slips";

export type Explanation = {
  name: ExplanationName;
  status: "points to" | "not ruled out" | "less likely" | "not checked";
  why: string;
};

/** What the evidence suggests practising next (the founder's usefulness test). */
export type NextStep =
  | "follow up the mix-up"
  | "teach the skill again"
  | "support reading"
  | "keep practising"
  | "keep watching";

export type ErrorPattern = {
  pattern: PatternName;
  /** Always false: a pattern is something seen, not a proven reason. */
  confirmed: false;
  counts: {
    right: number;
    wrong: number;
    notSure: number;
    matched: number;
    otherWrong: number;
    wrongForms: number;
    wordyWrong: number;
    wordyAsked: number;
    bareWrong: number;
    bareAsked: number;
  };
  topMixUp: string | null;
  explanations: Explanation[];
  next: NextStep;
};

/** The proposed numbers (design choices). */
export type PatternRules = {
  minAnswers: number;
  minTrouble: number;
  mostlyRight: number;
  minOtherWrong: number;
  minForms: number;
  readingRatio: number;
  minWordyWrong: number;
  tapsWeak: boolean;
};
export const PATTERN_RULES: PatternRules = {
  /** At least this many answers, and this many wrong or "not sure", before any pattern. */
  minAnswers: 5,
  minTrouble: 3,
  /** "Mostly right": at least this share right. */
  mostlyRight: 0.6,
  /** "Varied": at least this many wrong answers that match no mix-up, on this many kinds. */
  minOtherWrong: 3,
  minForms: 2,
  /** Reading "points to" when wordy questions go wrong at least this many times as often as
   * bare ones, with at least this many wordy wrong answers and some bare ones right. */
  readingRatio: 2,
  minWordyWrong: 2,
  /** Version 2 (investigation): a mix-up match counts as strong only when typed, or shown by a
   * confirmation question; matches that are only taps count with the other wrong answers. */
  tapsWeak: false,
};

export function readPattern(
  answers: readonly SkillAnswer[],
  rules: PatternRules = PATTERN_RULES,
): ErrorPattern {
  const right = answers.filter((a) => a.correct).length;
  const notSure = answers.filter((a) => a.notSure).length;
  const wrongs = answers.filter((a) => !a.correct && !a.notSure);
  // Version 2: a code counts as matched only if at least one of its matches is not a tap.
  const strongCodes = new Set(wrongs.filter((a) => a.matched && !a.tap).map((a) => a.matched!));
  const counts1 = (a: SkillAnswer) =>
    a.matched !== null && (!rules.tapsWeak || strongCodes.has(a.matched));
  const matchedWrong = wrongs.filter(counts1);
  const other = wrongs.filter((a) => !counts1(a));
  const byCode = new Map<string, number>();
  for (const a of matchedWrong) byCode.set(a.matched!, (byCode.get(a.matched!) ?? 0) + 1);
  const top = [...byCode].sort((a, b) => b[1] - a[1])[0] ?? null;
  const wordy = answers.filter((a) => a.wordy);
  const bare = answers.filter((a) => !a.wordy);
  const counts = {
    right,
    wrong: wrongs.length,
    notSure,
    matched: matchedWrong.length,
    otherWrong: other.length,
    wrongForms: new Set(other.map((a) => a.form)).size,
    wordyWrong: wordy.filter((a) => !a.correct).length,
    wordyAsked: wordy.length,
    bareWrong: bare.filter((a) => !a.correct).length,
    bareAsked: bare.length,
  };
  const base = { confirmed: false as const, counts, topMixUp: top?.[0] ?? null };
  const total = answers.length;
  const trouble = wrongs.length + notSure;
  const rightShare = total ? right / total : 0;

  // Reading: are the wordy questions the trouble, with bare ones mostly right?
  const wordyRate = counts.wordyAsked ? counts.wordyWrong / counts.wordyAsked : 0;
  const bareRate = counts.bareAsked ? counts.bareWrong / counts.bareAsked : 0;
  const reading: Explanation =
    counts.wordyAsked === 0 || counts.bareAsked === 0
      ? {
          name: "reading the question",
          status: "not checked",
          why: "needs both wordy and bare questions",
        }
      : counts.wordyWrong >= rules.minWordyWrong &&
          wordyRate >= rules.readingRatio * bareRate &&
          bareRate < 0.5
        ? {
            name: "reading the question",
            status: "points to",
            why: `wrong on ${counts.wordyWrong} of ${counts.wordyAsked} wordy questions, but ${counts.bareWrong} of ${counts.bareAsked} with few words`,
          }
        : bareRate >= 0.5
          ? {
              name: "reading the question",
              status: "less likely",
              why: `also wrong on ${counts.bareWrong} of ${counts.bareAsked} questions with few words`,
            }
          : {
              name: "reading the question",
              status: "not ruled out",
              why: "no clear difference between wordy and bare questions",
            };

  if (total < rules.minAnswers || trouble < rules.minTrouble)
    return {
      ...base,
      pattern: "not enough yet",
      explanations: [],
      next: "keep watching",
    };

  if (top && top[1] >= 2 && top[1] * 2 >= wrongs.length)
    return {
      ...base,
      pattern: "one mix-up",
      explanations: [
        {
          name: "a specific mix-up",
          status: "not ruled out",
          why: `${top[1]} of ${wrongs.length} wrong answers match ${top[0]}: the mix-up follow-up decides`,
        },
      ],
      next: "follow up the mix-up",
    };

  if (rightShare >= rules.mostlyRight)
    return {
      ...base,
      pattern: "mostly right",
      explanations: [
        reading,
        {
          name: "slips",
          status: reading.status === "points to" ? "less likely" : "not ruled out",
          why: `${right} of ${total} right: the skill is mostly there; the wrong answers may be slips`,
        },
        {
          name: "the skill is not learnt yet",
          status: "less likely",
          why: `${right} of ${total} right`,
        },
      ],
      next: reading.status === "points to" ? "support reading" : "keep practising",
    };

  const guessing: Explanation =
    notSure > 0
      ? {
          name: "guessing",
          status: "less likely",
          why: `the child says "not sure" ${notSure} time(s) rather than guessing every time`,
        }
      : {
          name: "guessing",
          status: "not ruled out",
          why: `no "not sure" answers: wrong answers may be guesses`,
        };
  const notLearnt = (why: string): Explanation => ({
    name: "the skill is not learnt yet",
    status: "not ruled out",
    why,
  });

  if (notSure >= wrongs.length && rightShare < 0.5)
    return {
      ...base,
      pattern: "mostly not sure",
      explanations: [
        {
          name: "the skill is not learnt yet",
          status: "points to",
          why: `the child says "not sure" ${notSure} time(s) and gets ${right} of ${total} right`,
        },
        reading,
      ],
      next: reading.status === "points to" ? "support reading" : "teach the skill again",
    };

  if (
    other.length >= rules.minOtherWrong &&
    counts.wrongForms >= rules.minForms &&
    rightShare < 0.5
  )
    return {
      ...base,
      pattern: "varied wrong answers",
      explanations: [
        notLearnt(
          `${right} of ${total} right; ${other.length} wrong answers on ${counts.wrongForms} kinds of question match no mix-up`,
        ),
        guessing,
        reading,
        {
          name: "slips",
          status: "less likely",
          why: `only ${right} of ${total} right: too many errors for slips alone`,
        },
        {
          name: "a specific mix-up",
          status: top ? "not ruled out" : "less likely",
          why: top
            ? `${top[1]} wrong answer(s) match ${top[0]}, but most match no mix-up`
            : "no wrong answer matches a known mix-up",
        },
      ],
      next: reading.status === "points to" ? "support reading" : "teach the skill again",
    };

  return { ...base, pattern: "unclear", explanations: [reading, guessing], next: "keep watching" };
}
