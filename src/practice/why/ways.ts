/**
 * DRAFT: what a worked example says besides the reasons (kinds.ts): how to look before the sum, the
 * step that is easily missed, and a last check the child can really do. The explanation after an
 * answer stays as it is. Pure: words and numbers only.
 */
import { waysAf } from "@/i18n/ways-af";
import { waysEn, type WaysMessages } from "@/i18n/ways-en";
import type { Messages } from "@/i18n/en";
import { f, numbersIn } from "../how-to/kit";
import type { TutorLine } from "../template-kit";
import type { Visual } from "../visuals";

export const waysFor = (m: Messages): WaysMessages => (m.places[0] === "eenhede" ? waysAf : waysEn);

type Q = {
  prompt: string;
  answer: string;
  choices?: string[];
  workedStep?: string;
  visual?: Visual;
};
const plain = (t: string) => t.replace(/\u00a0/g, " ");

/** Lines before and after the reasons of the example's own numbers. */
export function wayOf(
  key: string,
  q: Q,
  m: Messages,
  /** Can this be said without the child's own answer in it? */
  safe: (say: string) => boolean = () => true,
): { before: TutorLine[]; after: TutorLine[] } {
  const w = waysFor(m);
  const none = { before: [], after: [] };
  const nums = numbersIn(q.prompt);
  const line = (say: string, show?: string): TutorLine => (show ? { say, show } : { say });
  switch (key) {
    case "factor-of": {
      const [n] = nums;
      const tried = (q.choices ?? [])
        .filter((c) => c !== q.answer)
        .map((c) => numbersIn(c)[0])
        .filter((x) => x > 1 && x < n && n % x > 0)
        .sort((a, b) => a - b)
        .map((x) => w.notFactor(f(n), f(x), f(n % x)))
        .find(safe);
      return { before: [line(w.tryEach(f(n))), ...(tried ? [line(tried)] : [])], after: [] };
    }
    case "divide-remainder": {
      const sum = `${plain(q.prompt).split(" = ")[0]} = ${plain(q.answer)}`;
      return { before: [], after: [line(w.writeRemainder(sum), sum)] };
    }
    case "convert-decimal-units": {
      const [, op, per] = /([×÷]) (10*|1 000) = /.exec(plain(q.workedStep ?? "")) ?? [];
      const zeros = per?.replace(/[^0]/g, "").length ?? 0;
      if (!zeros) return none;
      return { before: [], after: [line(w.digitsMove(per, zeros, op === "÷", q.answer))] };
    }
    case "repeated-addition": {
      const sum = `${plain(q.prompt).split(" = ")[0]} = ${plain(q.answer)}`;
      return { before: [], after: [line(w.so(sum), sum)] };
    }
    case "angle-type": {
      const names: Record<string, string> = m.mq.angleName;
      const so = w.angleSo[Object.keys(names).find((x) => names[x] === q.answer) ?? ""];
      const said = so && safe(so) ? [so] : [];
      return { before: [...w.angleTwo, ...said].map((x) => line(x)), after: [] };
    }
    case "triangle-type":
      return { before: [line(/°/.test(q.prompt) ? w.threeAngles : w.threeSides)], after: [] };
    case "outcomes":
      // A coin and a dice are listed and counted already; the spinner is not.
      return /\d/.test(q.prompt) && !/ (and|en) /.test(q.prompt)
        ? { before: [], after: [line(w.outcomes(q.answer))] }
        : none;
    case "tally":
      return q.prompt.endsWith(m.mq.graphTotal) ? { before: [line(w.everyRow)], after: [] } : none;
    default:
      return none;
  }
}

/** The check that belongs to the child's own question. Never its answer. */
export function checkOf(
  key: string,
  own: Pick<Q, "prompt" | "visual">,
  grade: number,
  m: Messages,
): string {
  const w = waysFor(m);
  // To tell a square from a rectangle, counting to four does not help: compare the sides.
  const four = key === "name-shape" && fourSided(own.visual);
  if (four) return grade <= 3 ? w.youngFour : w.checks["four-sides"];
  if (grade <= 3) return w.young[key] ?? w.young.any;
  const line = (id: string) => w.checks[id] ?? w.checks.any;
  const first = own.prompt.split("\n")[0];
  switch (key) {
    case "ratio-rate":
      return line(
        numbersIn(own.prompt).length === 3 && !isRate(own.prompt, m) ? "ratio-parts" : key,
      );
    case "data-summary":
      return line(
        (["mode", "median", "mean", "range"] as const).find(
          (s) => first === m.mq.statQuestion(s, "").split("\n")[0],
        ) ?? "any",
      );
    // "5 boxes and 4 marbles balance 99 marbles": the loose ones count too.
    case "puzzle.balance":
      return line(numbersIn(own.prompt).length > 2 ? "balance-loose" : key);
    // 256 dots are not drawn.
    case "geometric-pattern":
      return line((numbersIn(own.prompt).at(-1) ?? 0) > 6 ? "big-stage" : key);
    case "lcm-hcf":
      return line(/LCM|KGV/.test(own.prompt) ? "lcm" : "hcf");
    case "angle-type":
      return line(/°/.test(own.prompt) ? "angle-degrees" : key);
    case "triangle-type":
      return line(/°/.test(own.prompt) ? "triangle-angles" : "triangle-sides");
    default:
      return line(key);
  }
}
const FOUR = /^(square|rectangle|parallelogram|rhombus|kite|trapezium|irregularQuadrilateral)$/;
export const fourSided = (v: Visual | null | undefined) =>
  v?.kind === "shape" && FOUR.test(v.shape);

const isRate = (prompt: string, { mq }: Messages) => {
  const [a, b, c] = numbersIn(prompt);
  return prompt === mq.rate(f(a), f(b), f(c));
};
