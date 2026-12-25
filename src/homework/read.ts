/**
 * Homework Helper (LE6), step 1: read one typed maths question. Typed input only; no photos.
 *
 * Nothing is ever guessed. The text is a sum we know, or we say why we can't read it. The child
 * then confirms the sum before any help (LE6.05). Input is digits and maths signs, plus "of"/"van":
 * there is no room for words, so a child can't type personal information here.
 */
import { improper, type Fraction } from "@/diagnosis/fractions";

/** A decimal without rounding errors: 3,25 is { units: 325, places: 2 }. */
export type Decimal = { units: number; places: number };

export type Sum =
  | { kind: "add" | "subtract" | "multiply" | "divide"; a: number; b: number }
  | { kind: "fraction-add" | "fraction-subtract" | "fraction-multiply"; a: Fraction; b: Fraction }
  | { kind: "fraction-of"; n: number; d: number; whole: number }
  | { kind: "percent-of"; percent: number; whole: number }
  | { kind: "decimal-add" | "decimal-subtract" | "decimal-multiply"; a: Decimal; b: Decimal };

export type Problem =
  | "empty"
  | "not_maths" // letters or signs we don't know
  | "answer_typed" // "3 + 4 = 7": we need the question only
  | "one_step_only" // "3 + 4 × 2"
  | "slash" // "12/4" alone: a fraction or a division?
  | "comma" // "1,250" or "1.250": thousands or a decimal?
  | "zero" // divide by 0, or a bottom number of 0
  | "below_zero" // 3 − 7
  | "too_big"
  | "not_yet"; // read, but not a kind of sum we can help with

export type Read = { ok: true; sum: Sum } | { ok: false; problem: Problem };

export const MAX_INPUT = 40;
const no = (problem: Problem): Read => ({ ok: false, problem });

type Part =
  | { kind: "whole"; n: number }
  | { kind: "fraction"; f: Fraction }
  | { kind: "percent"; n: number }
  | { kind: "decimal"; d: Decimal };

/** One number as typed: 347, 4 732, 3/4, 2 1/3, 25% or 3,25. */
function part(raw: string): Part | Problem {
  const t = raw.trim();
  let m: RegExpExecArray | null;
  if (/^\d{1,3}( \d{3})+$/.test(t) || /^\d+$/.test(t)) {
    const n = Number(t.replace(/ /g, ""));
    return n > 9_999_999 ? "too_big" : { kind: "whole", n };
  }
  if ((m = /^(\d+) ?%$/.exec(t))) {
    const n = Number(m[1]);
    return n > 100 ? "not_yet" : { kind: "percent", n };
  }
  if ((m = /^(?:(\d+) +)?(\d+) ?\/ ?(\d+)$/.exec(t))) {
    const f = { w: Number(m[1] ?? 0), n: Number(m[2]), d: Number(m[3]) };
    if (f.d === 0) return "zero";
    // "2 5/3" is not how a mixed number is written: ask the child to look again.
    if (f.w > 0 && f.n >= f.d) return "not_maths";
    if (f.d > 100 || f.n > 1000 || f.w > 1000) return "too_big";
    return f.n === 0 ? "not_yet" : { kind: "fraction", f };
  }
  if ((m = /^(\d+)[.,](\d+)$/.exec(t))) {
    // Three digits after the comma can also be thousands: never guess (LE6 section 4).
    if (m[2].length === 3) return "comma";
    if (m[2].length > 3 || m[1].length > 4) return "too_big";
    return {
      kind: "decimal",
      d: { units: Number(m[1] + m[2]), places: m[2].length },
    };
  }
  if (/[.,].*[.,]/.test(t)) return "comma";
  return "not_maths";
}

const asFraction = (p: Part): Fraction | null =>
  p.kind === "fraction" ? p.f : p.kind === "whole" ? { w: p.n, n: 0, d: 1 } : null;
const asDecimal = (p: Part): Decimal | null =>
  p.kind === "decimal" ? p.d : p.kind === "whole" ? { units: p.n, places: 0 } : null;

/** Both decimals over the same number of places: 3,4 and 2,15 become 340 and 215. */
export function samePlaces(a: Decimal, b: Decimal): { a: number; b: number; places: number } {
  const places = Math.max(a.places, b.places);
  return {
    a: a.units * 10 ** (places - a.places),
    b: b.units * 10 ** (places - b.places),
    places,
  };
}

const OPS = { "+": "add", "−": "subtract", "×": "multiply", "÷": "divide", of: "of" } as const;
type Op = (typeof OPS)[keyof typeof OPS];

export function readHomework(input: string): Read {
  if (typeof input !== "string" || input.length > MAX_INPUT) return no("too_big");
  let t = input
    .toLowerCase()
    .replace(/[\s\u00a0\u202f]+/g, " ")
    .trim();
  if (!t) return no("empty");
  // "= ?" or "=" at the end is part of the question; "= 632" is an answer.
  t = t.replace(/ ?= ?(\?|_+|□)?$/, "").trim();
  if (t.includes("=")) return no("answer_typed");
  t = t
    .replace(/\bof\b|\bvan\b/g, "@")
    .replace(/[-–—]/g, "−")
    .replace(/[x*]/g, "×")
    .replace(/:/g, "÷");
  if (/[^\d +−×÷@/%.,]/.test(t)) return no("not_maths");

  const signs = t.match(/[+−×÷@]/g) ?? [];
  if (signs.length === 0) return no(/^\d+ ?\/ ?\d+$/.test(t) ? "slash" : "not_maths");
  const bits = t.split(/[+−×÷@]/);
  if (bits.some((b) => !b.trim())) return no("not_maths");
  if (signs.length > 1) return no("one_step_only");

  const a = part(bits[0]);
  if (typeof a === "string") return no(a);
  const b = part(bits[1]);
  if (typeof b === "string") return no(b);
  const op: Op = signs[0] === "@" ? "of" : OPS[signs[0] as "+" | "−" | "×" | "÷"];

  if (op === "of") {
    if (b.kind !== "whole") return no("not_yet");
    if (b.n === 0) return no("not_yet");
    if (a.kind === "percent")
      return a.n === 0
        ? no("not_yet")
        : { ok: true, sum: { kind: "percent-of", percent: a.n, whole: b.n } };
    if (a.kind === "fraction" && a.f.w === 0 && a.f.n < a.f.d)
      return { ok: true, sum: { kind: "fraction-of", n: a.f.n, d: a.f.d, whole: b.n } };
    return no("not_yet");
  }
  if (a.kind === "percent" || b.kind === "percent") return no("not_yet");

  if (a.kind === "whole" && b.kind === "whole") {
    if (op === "divide" && b.n === 0) return no("zero");
    if (op === "subtract" && b.n > a.n) return no("below_zero");
    if (op === "multiply" && a.n * b.n > 9_999_999) return no("too_big");
    if (op === "add" && a.n + b.n > 9_999_999) return no("too_big");
    return { ok: true, sum: { kind: op, a: a.n, b: b.n } };
  }

  const [fa, fb] = [asFraction(a), asFraction(b)];
  if (fa && fb) {
    if (op === "divide") return no("not_yet");
    if (op === "multiply") return { ok: true, sum: { kind: "fraction-multiply", a: fa, b: fb } };
    const [x, y] = [improper(fa), improper(fb)];
    if (op === "subtract" && x.n * y.d < y.n * x.d) return no("below_zero");
    return { ok: true, sum: { kind: `fraction-${op}`, a: fa, b: fb } };
  }

  const [da, dd] = [asDecimal(a), asDecimal(b)];
  if (da && dd) {
    if (op === "divide") return no("not_yet");
    const same = samePlaces(da, dd);
    if (op === "subtract" && same.b > same.a) return no("below_zero");
    return { ok: true, sum: { kind: `decimal-${op}`, a: da, b: dd } };
  }
  return no("not_yet"); // a fraction with a decimal
}
