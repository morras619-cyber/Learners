/**
 * "Show me one like it" in the Homework Helper, where the child does the steps (TutorDo.tsx): the
 * same drafted lessons as in practice (src/practice/how-to). The child's sum is only turned into
 * the words of the practice question, so that the lesson picks fresh numbers of the same kind.
 *
 * Pure: nothing is stored. The answer of the homework sum is used here, on the server, only to keep
 * it out of the example. Null: no such lesson for this sum; the worked example (help.ts) stays.
 */
import { formatFraction, simplest, toMixed } from "@/diagnosis/fractions";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import type { Messages } from "@/i18n/en";
import { shortDecimal, signed } from "@/practice/maths/kit";
import { formatNumber as f, type Rng } from "@/practice/numbers";
import { howToLesson } from "@/practice/how-to";
import { handsOn, type DoStep, type HandsOn } from "@/practice/how-to/act";
import { showsAnswer } from "@/practice/how-to/own-answer";
import { YOUNG_LIMIT, YOUNG_TABLES } from "./families";
import { showSum, solve, type Exact } from "./help";
import { isMore } from "./kinds";
import type { Sum } from "./read";

/** `own`: the child's sum, shown again at "Now you". */
export type HandsOnExample = {
  prompt: string;
  steps: DoStep[];
  another?: DoStep[];
  handsOn: HandsOn;
  own?: string;
  onesHeading?: string;
};

/** Every way to write the right answer, so that none of them is in the example. */
function answers(x: Exact): string[] {
  switch (x.kind) {
    case "whole":
      return [String(x.n)];
    case "integer":
      return [signed(x.n)];
    case "fraction":
    case "simplest": {
      const { n, d } = simplest(x.f);
      return [...new Set([formatFraction(toMixed(n, d)), `${n}/${d}`, formatFraction(x.f)])];
    }
    case "decimal":
      return [shortDecimal(x.d.units, x.d.places)];
    case "remainder":
      return x.r === 0 ? [String(x.q)] : [`${x.q} r ${x.r}`];
    case "compare":
      return [x.sign];
    case "story":
      return answers(x.inner);
  }
}

type Ask = { key: string; prompt: string; params: Record<string, unknown>; says?: string[] };

/** The same question as practice asks it; null where the drafted lessons do not fit (yet). */
function asPractice(sum: Sum, grade: number, m: Messages): Ask | null {
  const q = m.mq;
  const shown = showSum(sum, "of");
  const max = YOUNG_LIMIT[grade] ?? 9999;
  const calc = (params: Record<string, unknown> = {}) => ({
    key: "decimal-calc",
    prompt: `${shown} = ?`,
    params,
  });
  if (!isMore(sum))
    switch (sum.kind) {
      case "add":
      case "subtract":
        return { key: "add-subtract-within", prompt: `${shown} = □`, params: { max } };
      case "fraction-add":
      case "fraction-subtract":
        return { key: "add-subtract-fractions", prompt: `${shown} = ?`, params: {} };
      case "fraction-multiply":
        return {
          key: "multiply-fractions",
          prompt: `${shown} = ?`,
          params: { denominators: [2, 3, 4, 5, 6, 8, 10] },
        };
      case "fraction-of":
        return {
          key: "fraction-of",
          prompt: q.fractionOfNumber(`${sum.n}/${sum.d}`, f(sum.whole)),
          params: {
            denominators: grade <= 4 ? [2, 3, 4, 5, 6, 7, 8] : [2, 3, 4, 5, 6, 8, 10, 12],
            max: Math.min(Math.max(sum.whole, 24), grade <= 4 ? 100 : 1000),
          },
        };
      case "percent-of":
        return {
          key: "percent-of",
          prompt: q.percentOf(f(sum.percent), f(sum.whole)),
          params: {},
        };
      case "decimal-add":
      case "decimal-subtract":
        return calc({ maxWhole: 50 });
      case "decimal-multiply":
        return calc({ maxWhole: 20 });
      case "multiply":
      case "divide": {
        // The times tables only; bigger numbers and remainders have no drafted lesson here yet.
        const table =
          sum.kind === "multiply"
            ? sum.a <= 10 && sum.b >= 2 && sum.b <= 10
            : sum.b >= 2 && sum.b <= 10 && sum.a % sum.b === 0 && sum.a / sum.b <= 10;
        return table ? { key: "times-table", prompt: `${shown} = □`, params: {} } : null;
      }
      default:
        return null;
    }
  switch (sum.kind) {
    case "missing":
      return {
        key: "missing-number",
        prompt: q.fillBox(shown),
        params: { max: Math.min(max, 999) },
      };
    case "equivalent":
      return {
        key: "equivalent-fraction",
        prompt: q.fillBox(shown),
        params: { denominators: [2, 3, 4, 5, 6, 8], maxFactor: 4 },
      };
    case "compare":
      return sum.a.t === "whole" && sum.b.t === "whole"
        ? {
            key: "compare-symbol",
            prompt: q.whichSign(f(sum.a.n), f(sum.b.n)),
            params: { max: Math.max(max, 9999) },
          }
        : null; // the lessons on fractions and decimals ask which is bigger, not which sign
    case "power":
      return sum.exp === 2 || sum.exp === 3
        ? { key: "squares-cubes", prompt: `${shown} = □`, params: {} }
        : null;
    case "root":
      return { key: "squares-cubes", prompt: `${shown} = □`, params: {} };
    case "integer":
      return { key: "integers", prompt: `${shown} = ?`, params: {} };
    case "decimal-divide":
      return calc();
    case "round-decimal":
      return {
        ...calc(),
        prompt: q.roundDecimal(
          shortDecimal(sum.a.units, sum.a.places),
          q.decimalPlaces(sum.places),
        ),
      };
    case "story": {
      const op = ({ join: "+", take: "−", groups: "×", share: "÷" } as const)[
        sum.story as "join" | "take" | "groups" | "share"
      ];
      if (!op) return null; // "how many more" and packing: other pictures than these lessons have
      const words = grade <= 2 && (op === "×" || op === "÷");
      const tables = YOUNG_TABLES[grade] ?? [2, 3, 4, 5];
      return {
        key: "word-problem",
        prompt: shown,
        params: { max: Math.min(max, 99), tables, divisors: tables },
        says: [words ? q.whatHappensWords(op) : q.whatHappens(op)],
      };
    }
    default:
      return null;
  }
}

export function handsOnLesson(
  sum: Sum,
  grade: number,
  rng: Rng,
  language: string,
): HandsOnExample | null {
  const m = messagesFor(language);
  const ask = asPractice(sum, grade, m);
  if (!ask) return null;
  const h = howToMessagesFor(language);
  const [answer, ...others] = answers(solve(sum));
  const own = { prompt: ask.prompt, answer, choices: undefined, says: ask.says ?? [] };
  for (let i = 0; i < 20; i++) {
    const x = howToLesson(ask.key, { own, params: ask.params, grade, rng, m, h });
    if (!x) return null;
    if (others.some((o) => showsAnswer(x, { ...own, answer: o }))) continue;
    return {
      prompt: x.prompt,
      steps: x.steps,
      ...(x.another.length > 0 ? { another: x.another } : {}),
      handsOn: handsOn(x.steps, grade, true, answer),
      own: ask.prompt,
      ...(grade <= 3 ? { onesHeading: h.onesLetter } : {}),
    };
  }
  return null;
}

/** The worked example of help.ts, acted out as well; it has no second way. */
export const actedOut = (x: { prompt: string; steps: DoStep[] }, sum: Sum, grade: number) =>
  ({
    prompt: x.prompt,
    steps: x.steps,
    handsOn: handsOn(x.steps, grade, false, answers(solve(sum))[0]),
  }) satisfies HandsOnExample;
