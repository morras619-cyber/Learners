/**
 * The answers a child may choose from when a lesson asks "What goes in the box?". Code works out
 * every one of them. A wrong one is always a mistake children really make (the ten that got lost,
 * the start counted as a jump, the smaller digit taken from the larger), never a random number, and
 * each has its own reason, so the reply can say what to look at.
 */
import { formatNumber as f } from "../numbers";

export type Why =
  | "lostTen" // 28 + 17 = 35: the new ten was left behind
  | "zeros" // 20 + 90 = 11: they are tens
  | "start" // counted the number they started on
  | "add" // took away, but the sign adds (and "take", "groups" the same way)
  | "take"
  | "groups"
  | "swapped" // 42 − 17: 7 − 2 instead of opening a ten
  | "partOut" // one part was not added
  | "oneGroup" // one group too few
  | "tooMany"
  | "tooFew"
  | "order" // worked from left to right
  | "bottoms" // added the bottom numbers of fractions too
  | "skipped" // one number too far
  // Places in the picture itself.
  | "same" // the digits here are the same
  | "later" // these differ too, but a bigger place already decides
  | "countUp" // the other digit
  | "half" // the other end of the line
  | "notNext" // another number in the row
  | "otherBar"; // another bar in the graph

/** `n` and `m`: numbers the reply needs. `tip`: a whole sentence of the lesson itself, in the child's language. */
export type Option = { text: string; why?: Why; n?: string; m?: string; tip?: string };

type Op = "+" | "−" | "×" | "÷";
const NUM = "R?(?:\\d{1,3}(?:[ \\u00a0]\\d{3})+|\\d+)";
const SUM = `${NUM}(?: [+−×÷] ${NUM})+`;
/** A whole line that is one sum with its answer: "12 − 7 = 5", "R5 + R6 = R11". */
const WHOLE = new RegExp(`^(${SUM}) = (${NUM})$`);
/** The same inside a sentence; not a part of a longer sum or a list. */
const INSIDE = new RegExp(
  `(?<![\\d,/%=] |[+−×÷] |[\\d,/])(${SUM}) = (${NUM})(?! [+−×÷=]|[\\d,/%])`,
  "g",
);

export type Equation = { sum: string; result: string };
const spaces = (t: string) => t.replace(/\u00a0/g, " ");
const value = (t: string) => Number(t.replace(/\D/g, ""));

function read(sum: string): { nums: number[]; ops: Op[] } {
  return {
    nums: sum.split(/ [+−×÷] /).map(value),
    ops: [...sum.matchAll(/ ([+−×÷]) /g)].map((x) => x[1] as Op),
  };
}
const one = (a: number, op: Op, b: number) =>
  op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : a / b;
const leftToRight = (nums: number[], ops: Op[]) =>
  nums.slice(1).reduce((sum, n, i) => one(sum, ops[i], n), nums[0]);
/** × and ÷ first, then + and −. */
function work({ nums, ops }: { nums: number[]; ops: Op[] }): number {
  const ns = [...nums];
  const os = [...ops];
  for (let i = 0; i < os.length;)
    if (os[i] === "×" || os[i] === "÷") {
      ns.splice(i, 2, one(ns[i], os[i], ns[i + 1]));
      os.splice(i, 1);
    } else i++;
  return leftToRight(ns, os);
}
const holds = (e: Equation) => work(read(e.sum)) === value(e.result);

/** "8 + 5 = 13" as a whole line; null when it is anything else, or not true. */
export function equationOf(line: string): Equation | null {
  const x = WHOLE.exec(spaces(line).trim());
  const e = x && { sum: x[1], result: x[2] };
  return e && holds(e) ? e : null;
}
/** A true sum inside a sentence whose answer is this number. */
export function equationIn(say: string, result: number): Equation | null {
  for (const x of spaces(say).matchAll(INSIDE)) {
    const e = { sum: x[1], result: x[2] };
    if (value(e.result) === result && holds(e)) return e;
  }
  return null;
}

/** Each column alone, the smaller digit from the larger: 42 − 17 becomes 35. */
function swapped(a: number, b: number): number {
  let out = 0;
  for (let p = 1; p <= Math.max(a, b); p *= 10)
    out += Math.abs((Math.floor(a / p) % 10) - (Math.floor(b / p) % 10)) * p;
  return out;
}

const zeros = (n: number) => ({ why: "zeros" as const, n: f(n), m: f(Math.floor(n / 10)) });

/** The mistakes that fit this sum, the most telling first. */
function ideas({ nums, ops }: { nums: number[]; ops: Op[] }, r: number) {
  const out: { v: number; why: Why; n?: string; m?: string }[] = [];
  if (nums.length > 2) {
    if (new Set(ops).size > 1) out.push({ v: leftToRight(nums, ops), why: "order" });
    else if (ops[0] === "+") out.push({ v: r - nums[nums.length - 1], why: "partOut" });
    return out;
  }
  const [a, b] = nums;
  const tens = a % 10 === 0 && b % 10 === 0;
  switch (ops[0]) {
    case "+":
      if (tens) out.push({ v: r / 10, ...zeros(a) });
      else if (Math.max(a, b) >= 10 && (a % 10) + (b % 10) >= 10)
        out.push({ v: r - 10, why: "lostTen" });
      if (Math.min(a, b) < 10) out.push({ v: r - 1, why: "start", n: f(Math.max(a, b)) });
      out.push({ v: Math.abs(a - b), why: "add" });
      break;
    case "−":
      if (tens && r >= 10) out.push({ v: r / 10, ...zeros(a) });
      if (swapped(a, b) !== a + b) out.push({ v: swapped(a, b), why: "swapped" });
      if (b < 10) out.push({ v: r + 1, why: "start", n: f(a) });
      out.push({ v: a + b, why: "take" });
      break;
    case "×":
      if (r % 10 === 0 && Math.max(a, b) >= 20)
        out.push({ v: r / 10, ...zeros(a % 10 === 0 ? a : b) });
      out.push({
        v: r - Math.max(a, b),
        why: "oneGroup",
        n: f(Math.min(a, b)),
        m: f(Math.max(a, b)),
      });
      out.push({ v: a + b, why: "groups", n: f(a), m: f(b) });
      break;
    case "÷":
      out.push({ v: r + 1, why: "tooMany", n: `${f(r + 1)} × ${f(b)}`, m: f((r + 1) * b) });
      out.push({ v: r - 1, why: "tooFew", n: `${f(r - 1)} × ${f(b)}`, m: f((r - 1) * b) });
  }
  return out;
}

/** Two or three answers, small to big; the right one has no `why`. Null: no sensible wrong one. */
export function optionsFor(e: Equation): Option[] | null {
  const r = value(e.result);
  const rand = e.result.startsWith("R") ? "R" : "";
  const seen = new Set([r]);
  const wrong = ideas(read(e.sum), r)
    .filter(({ v }) => Number.isInteger(v) && v > 0 && !seen.has(v) && seen.add(v))
    .slice(0, 2);
  if (wrong.length === 0) return null;
  return [{ v: r }, ...wrong]
    .sort((x, y) => x.v - y.v)
    .map(({ v, ...rest }) => ({ text: rand + f(v), ...rest }));
}

/** "2/5 + 1/5 = 3/5": adding the bottom numbers too gives 3/10. */
export function fractionOptions(line: string): Option[] | null {
  const x = /^(\d+)\/(\d+) \+ (\d+)\/(\d+) = (\d+)\/(\d+)$/.exec(spaces(line).trim());
  if (!x) return null;
  const [a, d, b, d2, n, same] = x.slice(1).map(Number);
  if (d !== d2 || d !== same || a + b !== n) return null;
  return [{ text: `${n}/${d}` }, { text: `${n}/${2 * d}`, why: "bottoms" }];
}
