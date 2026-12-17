/**
 * QUESTION QUALITY CHECK (founder, 10 December 2026): before a question enters the question bank,
 * judge it TWICE, separately:
 *
 *   - PRACTICE quality: is it a sound question to practise on (one right answer, worked out by
 *     code, a hint and a worked step to show)? A question can be excellent practice and still tell
 *     us little about WHY a child goes wrong.
 *   - DIAGNOSTIC quality: when a child gives the answer a mix-up predicts, how much does that
 *     answer actually tell us? "A question can be mathematically correct and still be
 *     diagnostically poor."
 *
 * The two judgements never affect each other. A question that is diagnostically weak is kept
 * for practice; it simply does not count (or counts little) as evidence of a mix-up.
 *
 * For every answer a mix-up predicts, the check answers the founder's eight questions:
 *   1. which skill the question tests;
 *   2. which mix-up the answer is meant to expose;
 *   3. could GUESSING give that answer (a tap at random, or a simple guess from the numbers)?
 *   4. could COPYING a number from the question give it?
 *   5. could a CARELESS slip on the right method give it?
 *   6. does ANOTHER mix-up give the same answer (or is that unknown)?
 *   7. does the answer FORMAT give enough evidence?
 *   8. would a DIFFERENT question tell the explanations apart better?
 *
 * ISOLATED COMPONENT: nothing in the app calls this yet. It changes nothing a child or parent
 * sees, and it never changes the evidence rules (evidence.ts) or the Learning Brain. The ratings
 * are DESIGN ASSUMPTIONS checked in the simulation (phase 3 review, q1-quality.md),
 * not measurements on real children.
 */
import { parseFraction } from "./fractions";
import type { DxQuestion } from "./generators";

/** A question as the check sees it: what the child is shown, and what each answer would mean. */
export type ReviewQuestion = {
  /** A name for the report. */
  id: string;
  skill: string;
  prompt: string;
  /** Tap = choose one of the choices shown. Typed = the child writes the answer. */
  format: "tap" | "typed";
  /** For tap questions: what each choice shows, by key. */
  choices?: { key: string; label: string }[];
  /** The right answer (a choice key for tap questions). */
  right: string;
  /** Predicted wrong answers (choice key, or as written) -> the mix-up that predicts it. */
  predicted: Record<string, string>;
  /** The mix-ups this kind of question is meant to reveal (may be more than `predicted` shows). */
  meantToReveal?: string[];
  /** What OTHER mix-ups would answer, when a model of them exists for this question. Undefined:
   * nobody has worked it out, so criterion 6 is "not checked" (never "no"). */
  rivalAnswers?: Record<string, string>;
  /** Practice information. */
  hint?: string;
  workedStep?: string;
};

export type Reach = "yes" | "no" | "not checked";

export type DiagnosticRating =
  /** Typed, and no guess, copy or slip gives it: a matching answer is strong evidence. */
  | "strong"
  /** Counts, but only together with other answers. */
  | "supporting"
  /** A matching answer is easily explained another way. */
  | "weak"
  /** The answer cannot point to this mix-up at all. */
  | "cannot show";

export type PredictionCheck = {
  answer: string;
  /** What the child would see or type (the choice label for a tap question). */
  shown: string;
  /** 1 and 2. */
  skill: string;
  misconception: string;
  /** 3. The chance a guess lands here (a tap at random, or simple guesses from the numbers). */
  guess: { reach: Reach; chance: number; how: string };
  /** 4. */
  copy: { reach: Reach; how: string };
  /** 5. */
  slip: { reach: Reach; how: string };
  /** 6. */
  otherMixUps: { reach: Reach; codes: string[]; how: string };
  /** 7. */
  format: { enough: boolean; how: string };
  rating: DiagnosticRating;
  /** 8. What a better question would change (empty when nothing obvious). */
  better: string[];
};

export type PracticeRating = "fit for practice" | "fix before use";

export type QualityReport = {
  id: string;
  skill: string;
  practice: { rating: PracticeRating; problems: string[] };
  diagnostic: {
    /** The best rating among its predicted answers ("cannot show" when it predicts none). */
    rating: DiagnosticRating;
    predictions: PredictionCheck[];
    /** Mix-ups the question kind is meant to reveal but which have no answer of their own here. */
    hidden: string[];
  };
  /** The entry decision: practice and evidence are decided separately. */
  admit: {
    practice: boolean;
    evidence: "counts as evidence" | "counts only with other answers" | "practice only";
  };
};

/** Guess chance below which a typed prediction is "not reachable by guessing" (the frozen
 * system's 5% estimate for an answer no simple guess gives). DESIGN ASSUMPTION. */
export const GUESS_FLOOR = 0.05;

const RANK: DiagnosticRating[] = ["cannot show", "weak", "supporting", "strong"];

type V = { n: number; d: number };
function value(raw: string): V | null {
  const t = raw.trim().replace(/%$/, "");
  const f = parseFraction(t);
  if (f) return { n: f.w * f.d + f.n, d: f.d };
  return null;
}
const same = (a: V, b: V) => a.n * b.d === b.n * a.d;

/** Numbers and fractions as written in the prompt ("2 1/3", "3/4", "40"). */
function written(prompt: string): string[] {
  return prompt.match(/\d+ \d+\/\d+|\d+\/\d+|\d+/g) ?? [];
}

/** What simple guesses built from the prompt's numbers could type, with how. */
function simpleGuesses(prompt: string): { raw: string; how: string }[] {
  const nums = (prompt.match(/\d+/g) ?? []).map(Number);
  const out: { raw: string; how: string }[] = [];
  for (let i = 0; i < nums.length; i++)
    for (let j = 0; j < nums.length; j++) {
      if (i === j) continue;
      const [a, b] = [nums[i], nums[j]];
      if (i < j) out.push({ raw: String(a + b), how: `adding ${a} and ${b}` });
      if (i < j) out.push({ raw: String(a * b), how: `multiplying ${a} by ${b}` });
      if (a > b) out.push({ raw: String(a - b), how: `taking ${b} from ${a}` });
      if (b > 0) out.push({ raw: `${a}/${b}`, how: `putting ${a} over ${b}` });
    }
  if (nums.length) out.push({ raw: String(Math.max(...nums)), how: "taking the biggest number" });
  return out;
}

/** Answers a careless slip on the RIGHT method could give: one off, a top or bottom one off,
 * digits swapped, or ten times too big or small. */
function slips(right: V): { v: V; how: string }[] {
  const out: { v: V; how: string }[] = [];
  if (right.d === 1) {
    const n = right.n;
    out.push({ v: { n: n + 1, d: 1 }, how: "one too many" });
    if (n > 0) out.push({ v: { n: n - 1, d: 1 }, how: "one too few" });
    out.push({ v: { n: n * 10, d: 1 }, how: "ten times too big" });
    if (n % 10 === 0) out.push({ v: { n: n / 10, d: 1 }, how: "ten times too small" });
    const rev = Number(String(n).split("").reverse().join(""));
    if (n >= 10 && rev !== n) out.push({ v: { n: rev, d: 1 }, how: "digits swapped" });
  } else {
    out.push({ v: { n: right.n + 1, d: right.d }, how: "top number one off" });
    if (right.n > 1) out.push({ v: { n: right.n - 1, d: right.d }, how: "top number one off" });
    out.push({ v: { n: right.n, d: right.d + 1 }, how: "bottom number one off" });
    if (right.d > 2) out.push({ v: { n: right.n, d: right.d - 1 }, how: "bottom number one off" });
  }
  return out;
}

function checkPrediction(q: ReviewQuestion, answer: string, code: string): PredictionCheck {
  const label = (key: string) => q.choices?.find((c) => c.key === key)?.label ?? key;
  const shown = q.format === "tap" ? label(answer) : answer;
  const rightShown = q.format === "tap" ? label(q.right) : q.right;
  const v = value(shown);
  const rv = value(rightShown);
  const better: string[] = [];

  // A prediction equal to the right answer cannot show the mix-up.
  if (v && rv && same(v, rv)) {
    return {
      answer,
      shown,
      skill: q.skill,
      misconception: code,
      guess: { reach: "not checked", chance: 0, how: "the mix-up gives the right answer here" },
      copy: { reach: "not checked", how: "" },
      slip: { reach: "not checked", how: "" },
      otherMixUps: { reach: "not checked", codes: [], how: "" },
      format: { enough: false, how: "the mix-up gives the right answer here" },
      rating: "cannot show",
      better: ["choose numbers where the mix-up gives a wrong answer"],
    };
  }

  // 3. Guessing.
  let guess: PredictionCheck["guess"];
  if (q.format === "tap") {
    const k = q.choices?.length ?? 2;
    guess = {
      reach: "yes",
      chance: 1 / k,
      how: `a tap at random lands on it 1 time in ${k}`,
    };
  } else {
    const hits = simpleGuesses(q.prompt).filter((g) => {
      const gv = value(g.raw);
      return gv && v && same(gv, v);
    });
    guess = hits.length
      ? { reach: "yes", chance: 0.5, how: `a simple guess gives it: ${hits[0].how}` }
      : { reach: "no", chance: GUESS_FLOOR, how: "no simple guess from the numbers gives it" };
  }

  // 4. Copying a number from the question (a tap question shows every answer, so not asked).
  let copy: PredictionCheck["copy"];
  if (q.format === "tap") {
    copy = { reach: "not checked", how: "every answer is shown as a choice" };
  } else {
    const w = written(q.prompt).find((s) => s.trim() === shown.trim());
    copy = w
      ? { reach: "yes", how: `${w} is written in the question` }
      : { reach: "no", how: "the answer is not a number written in the question" };
  }

  // 5. A careless slip on the right method.
  let slip: PredictionCheck["slip"] = { reach: "not checked", how: "the answer is not a number" };
  if (v && rv) {
    const s = slips(rv).find((x) => same(x.v, v));
    slip = s
      ? { reach: "yes", how: `a slip on the right answer (${rightShown}) gives it: ${s.how}` }
      : { reach: "no", how: "no simple slip on the right answer gives it" };
  }

  // 6. Another mix-up giving the same answer.
  let otherMixUps: PredictionCheck["otherMixUps"];
  if (q.rivalAnswers) {
    const codes = Object.entries(q.rivalAnswers)
      .filter(([c, a]) => {
        if (c === code) return false;
        const av = value(a);
        return av && v ? same(av, v) : a.trim() === shown.trim();
      })
      .map(([c]) => c);
    otherMixUps = codes.length
      ? { reach: "yes", codes, how: `also what ${codes.join(", ")} predicts` }
      : { reach: "no", codes: [], how: "no other known mix-up predicts it" };
  } else {
    otherMixUps = {
      reach: "not checked",
      codes: [],
      how: "no model of the other mix-ups for this kind of question",
    };
  }

  // 7. Format.
  const k = q.choices?.length ?? 0;
  const format =
    q.format === "typed"
      ? { enough: true, how: "typed: the child has to produce the answer" }
      : {
          enough: false,
          how:
            k === 2
              ? "2 choices: a coin toss gives it half the time"
              : `${k} choices: a tap gives little evidence on its own`,
        };

  // Rating.
  const explained =
    guess.reach === "yes" ||
    copy.reach === "yes" ||
    slip.reach === "yes" ||
    otherMixUps.reach === "yes";
  let rating: DiagnosticRating;
  if (q.format === "tap") rating = k >= 3 && otherMixUps.reach !== "yes" ? "supporting" : "weak";
  else if (!explained) rating = otherMixUps.reach === "no" ? "strong" : "supporting";
  else if (guess.reach === "yes" || copy.reach === "yes" || otherMixUps.reach === "yes")
    rating = "weak";
  else rating = "supporting";

  // 8. A better question.
  if (q.format === "tap")
    better.push("a typed version of the question, so the child has to produce the answer");
  if (q.format === "tap" && k < 4) better.push("more choices, including other mix-ups' answers");
  if (copy.reach === "yes")
    better.push("numbers where the mix-up's answer is not a number shown in the question");
  else if (guess.reach === "yes" && q.format === "typed")
    better.push("numbers where no simple guess gives the mix-up's answer");
  if (slip.reach === "yes")
    better.push("numbers where the mix-up's answer is far from the right answer");
  if (otherMixUps.reach === "yes")
    better.push(
      `a question where ${code} and ${otherMixUps.codes.join(", ")} give different answers`,
    );
  if (otherMixUps.reach === "not checked")
    better.push("work out what the other mix-ups would answer (a teacher question)");

  return {
    answer,
    shown,
    skill: q.skill,
    misconception: code,
    guess,
    copy,
    slip,
    otherMixUps,
    format,
    rating,
    better,
  };
}

/** Practice quality, judged without looking at any mix-up. */
function practiceProblems(q: ReviewQuestion): string[] {
  const p: string[] = [];
  if (!q.prompt.trim()) p.push("no question text");
  if (q.format === "tap") {
    const cs = q.choices ?? [];
    if (cs.length < 2) p.push("fewer than two choices");
    if (!cs.some((c) => c.key === q.right)) p.push("the right answer is not one of the choices");
    const rv = value(cs.find((c) => c.key === q.right)?.label ?? "");
    if (rv) {
      const twins = cs.filter(
        (c) => c.key !== q.right && value(c.label) && same(value(c.label)!, rv),
      );
      if (twins.length) p.push("another choice is the same amount as the right answer");
    }
    if (new Set(cs.map((c) => c.label)).size !== cs.length) p.push("two choices look the same");
  } else if (!q.right.trim()) p.push("no right answer");
  for (const a of Object.keys(q.predicted)) {
    const shown = q.format === "tap" ? (q.choices?.find((c) => c.key === a)?.label ?? a) : a;
    const rightShown =
      q.format === "tap" ? (q.choices?.find((c) => c.key === q.right)?.label ?? q.right) : q.right;
    const v = value(shown);
    const rv = value(rightShown);
    if (a === q.right || (v && rv && same(v, rv)))
      p.push(`a predicted wrong answer (${shown}) is marked right`);
  }
  if (q.hint !== undefined && !q.hint.trim()) p.push("empty hint");
  if (q.workedStep !== undefined && !q.workedStep.trim()) p.push("empty worked step");
  return p;
}

/** Judge one question. Pure: no database, no settings, no randomness. */
export function assessQuestion(q: ReviewQuestion): QualityReport {
  const predictions = Object.entries(q.predicted).map(([a, c]) => checkPrediction(q, a, c));
  const best = predictions.reduce<DiagnosticRating>(
    (b, p) => (RANK.indexOf(p.rating) > RANK.indexOf(b) ? p.rating : b),
    "cannot show",
  );
  const shownCodes = new Set(Object.values(q.predicted));
  const hidden = (q.meantToReveal ?? []).filter((c) => !shownCodes.has(c));
  const problems = practiceProblems(q);
  return {
    id: q.id,
    skill: q.skill,
    practice: { rating: problems.length ? "fix before use" : "fit for practice", problems },
    diagnostic: { rating: best, predictions, hidden },
    admit: {
      practice: problems.length === 0,
      evidence:
        best === "strong"
          ? "counts as evidence"
          : best === "supporting"
            ? "counts only with other answers"
            : "practice only",
    },
  };
}

/** The app's check-up question (generators.ts) as the check sees it. */
export function fromDxQuestion(
  id: string,
  skill: string,
  q: DxQuestion,
  meantToReveal: readonly string[],
): ReviewQuestion {
  const predicted: Record<string, string> = {};
  for (const [answer, code] of Object.entries(q.wrong)) if (code) predicted[answer] = code;
  return {
    id,
    skill,
    prompt: q.prompt,
    format: q.type === "multiple_choice" ? "tap" : "typed",
    choices: q.type === "multiple_choice" ? q.choices : undefined,
    right: q.answer,
    predicted,
    meantToReveal: [...meantToReveal],
    hint: q.hint,
    workedStep: q.workedStep,
  };
}
