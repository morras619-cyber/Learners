/**
 * Homework Helper (LE6), step 1: read one typed maths question. Typed input only; no photos.
 *
 * Nothing is ever guessed. The text is a sum we know, or we say why we can't read it. The child
 * then confirms the sum before any help (LE6.05). Input is digits and maths signs, plus "of"/"van":
 * there is no room for words, so a child can't type personal information here. A question the child
 * picks in parts (forms.ts) comes as "#kind:number:number" and is read just as strictly.
 */
import { improper, type Fraction } from "@/diagnosis/fractions";
import type { Decimal, More } from "./kinds";
import { readForm } from "./read-form";
import { tokensOf, workOut } from "./steps";

export type { Decimal };

export type Sum =
  | More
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
  | "too_many_steps" // more than three
  | "part_missing" // a picked question with a number left out, or one we can't read
  | "find_mismatch" // a word sum whose question does not fit what happens in it
  | "no_shape" // three sides that never meet
  | "not_yet"; // read, but not a kind of sum we can help with

export type Read = { ok: true; sum: Sum } | { ok: false; problem: Problem };

export const MAX_INPUT = 40;
/** Before these grades a sum with more steps, or one that goes below 0, is asked about instead. */
export const STEPS_FROM = 6;
export const BELOW_ZERO_FROM = 7;
const no = (problem: Problem): Read => ({ ok: false, problem });

export type Part =
  | { kind: "whole"; n: number }
  | { kind: "fraction"; f: Fraction }
  | { kind: "percent"; n: number }
  | { kind: "decimal"; d: Decimal };

/** One number as typed: 347, 4 732, 3/4, 2 1/3, 25% or 3,25. */
export function part(raw: string): Part | Problem {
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
  if ((m = /^(\d{1,3}(?: \d{3})+|\d+)[.,](\d+)$/.exec(t))) {
    const digits = m[1].replace(/ /g, "");
    // Three digits after the comma can also be thousands: never guess (LE6 section 4).
    if (m[2].length === 3) return "comma";
    if (m[2].length > 3 || digits.length > 4) return "too_big";
    return {
      kind: "decimal",
      d: { units: Number(digits + m[2]), places: m[2].length },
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

const BOX = "□";
const whole = (t: string): number | null => {
  const p = part(t);
  return typeof p === "object" && p.kind === "whole" ? p.n : null;
};

/** "□ + 5 = 12", "28 ÷ □ = 4", "2/3 = □/12": one box, and an answer beside the = sign. */
function readBox(t: string): Read {
  const sides = t.split("=").map((s) => s.trim());
  if (sides.length !== 2 || sides.some((s) => !s) || t.split(BOX).length !== 2)
    return no("not_maths");
  const [box, other] = sides[0].includes(BOX) ? sides : [sides[1], sides[0]];
  if (box === BOX) return no("not_maths"); // "□ = 7 + 5" was turned round before
  let m = /^(?:□ ?\/ ?(\d+)|(\d+) ?\/ ?□)$/.exec(box);
  if (m) {
    const given = part(other);
    if (typeof given === "string") return no(given);
    if (given.kind !== "fraction" || given.f.w > 0) return no("not_yet");
    const { n, d } = given.f;
    const to = Number(m[1] ?? m[2]);
    if (to === 0) return no("zero");
    if (to > 1000) return no("too_big");
    const missing = m[1] === undefined ? "bottom" : "top";
    const from = missing === "top" ? d : n;
    // Only when one is the other one times, or shared by, a whole number, with a whole answer.
    const fits =
      to !== from &&
      (to % from === 0 || (from % to === 0 && (missing === "top" ? n : d) % (from / to) === 0));
    return fits ? { ok: true, sum: { kind: "equivalent", n, d, to, missing } } : no("not_yet");
  }
  m = /^(.+?) ?([+−×÷]) ?(.+)$/.exec(box);
  if (!m || /[+−×÷]/.test(m[1] + m[3])) return no(m ? "one_step_only" : "not_yet");
  const first = m[1].trim() === BOX;
  if (!first && m[3].trim() !== BOX) return no("not_yet"); // 3/□ + 1 and the like
  const op = m[2] as "+" | "−" | "×" | "÷";
  const [known, c] = [whole(first ? m[3] : m[1]), whole(other)];
  if (known === null || c === null) {
    const wrong = [part(first ? m[3] : m[1]), part(other)].find((p) => typeof p === "string");
    return no(typeof wrong === "string" ? wrong : "not_yet");
  }
  const sum = { kind: "missing", op, box: first ? 0 : 1, known, c } as const;
  if (op === "+" && c < known) return no("below_zero");
  if (op === "−" && !first && c > known) return no("below_zero");
  if (op === "×" && (known === 0 || c % known !== 0)) return no(known === 0 ? "zero" : "not_yet");
  if (op === "÷" && first && known === 0) return no("zero");
  if (op === "÷" && !first && (c === 0 || known === 0 || known % c !== 0)) return no("not_yet");
  if (known > 9_999_999 || c > 9_999_999 || (first && op === "÷" && c * known > 9_999_999))
    return no("too_big");
  return { ok: true, sum };
}

/** "5²", "2^5", "√49", "∛27" on their own. */
function readPower(t: string): Read {
  let m = /^(\d{1,3}) ?(?:([²³])|\^ ?(\d))$/.exec(t);
  if (m) {
    const base = Number(m[1]);
    const exp = m[2] === "²" ? 2 : m[2] === "³" ? 3 : Number(m[3]);
    if (base === 0 || exp < 2) return no("not_yet");
    if (base ** exp > 100_000 || exp > 5) return no("too_big");
    return { ok: true, sum: { kind: "power", base, exp } };
  }
  m = /^([√∛]) ?(\d+(?: \d{3})*)$/.exec(t);
  const n = m && whole(m[2]);
  if (!m || n === null) return no("not_yet");
  if (n > 10_000) return no("too_big");
  const cube = m[1] === "∛";
  const root = Math.round(cube ? Math.cbrt(n) : Math.sqrt(n));
  return n > 0 && root ** (cube ? 3 : 2) === n
    ? { ok: true, sum: { kind: "root", cube, n } }
    : no("not_yet");
}

/** "−5 + 3", "4 − (−9)", "4 + −9": whole numbers with a minus sign written before one of them. */
const SIGNED = /^(− ?)?(\d+) ?([+−]) ?(?:\( ?− ?(\d+) ?\)|(− ?)?(\d+))$/;
function readSigned(t: string): Read | null {
  const m = SIGNED.exec(t);
  if (!m || !(m[1] || m[4] || m[5])) return null;
  const a = Number(m[2]) * (m[1] ? -1 : 1);
  const b = Number(m[4] ?? m[6]) * (m[4] || m[5] ? -1 : 1);
  if (Math.max(Math.abs(a), Math.abs(b)) > 9999) return no("too_big");
  if (Object.is(a, -0) || Object.is(b, -0)) return no("not_maths"); // 0 has no minus sign
  return { ok: true, sum: { kind: "integer", op: m[3] as "+" | "−", a, b } };
}

/**
 * Read one question. `grade` is the child's: only from the grade that learns them are more steps
 * and numbers below 0 read as such; before that the child is asked to look again.
 */
export function readHomework(input: string, grade = 0): Read {
  const read = readTyped(input, grade);
  // Grade 7 works below 0, so there "look at your sum again" would be untrue: we just can't help
  // with it yet. A picked question (a story, a shape) still has to make sense.
  const typed = typeof input === "string" && !input.trim().startsWith("#");
  return grade >= BELOW_ZERO_FROM && typed && !read.ok && read.problem === "below_zero"
    ? no("not_yet")
    : read;
}
function readTyped(input: string, grade: number): Read {
  if (typeof input !== "string" || input.length > MAX_INPUT) return no("too_big");
  let t = input
    .toLowerCase()
    .replace(/[\s\u00a0\u202f]+/g, " ")
    .trim();
  if (!t) return no("empty");
  if (t.startsWith("#")) return readForm(t);
  // "= ?" or "=" at the end is part of the question; "= 632" is an answer.
  t = t.replace(/ ?= ?(\?|_+|□)?$/, "").trim();
  t = t.replace(/\?|_+/g, BOX);
  t = t.replace(/^□ ?= ?/, ""); // "□ = 7 + 5"
  if (t.includes(BOX)) {
    t = t.replace(/[x*]/g, "×").replace(/:/g, "÷").replace(/[-–—]/g, "−");
    return /[^\d +−×÷/%.,=□]/.test(t) ? no("not_maths") : readBox(t);
  }
  if (t.includes("=")) {
    // An x beside a sign or the = is an unknown number: no lesson in the app teaches that yet.
    const unknown = /^[\dx +−–—\-=]+$/.test(t) && /(^|[^\d ]) ?x|x ?([^\d ]|$)/.test(t);
    return no(unknown ? "not_yet" : "answer_typed");
  }
  if (/[²³^√∛]/.test(t)) return /^[\d ²³^√∛]+$/.test(t) ? readPower(t) : no("not_yet");
  t = t
    .replace(/\bof\b|\bvan\b/g, "@")
    .replace(/[-–—]/g, "−")
    .replace(/[x*]/g, "×")
    .replace(/:/g, "÷");
  if (/[^\d +−×÷@/%.,()]/.test(t)) return no("not_maths");

  const signedSum = readSigned(t);
  if (signedSum) return signedSum;
  const signs = t.match(/[+−×÷@]/g) ?? [];
  if (signs.length === 0) return no(/^\d+ ?\/ ?\d+$/.test(t) ? "slash" : "not_maths");
  const bits = t.split(/[+−×÷@]/);
  if (bits.some((b) => !b.trim())) return no("not_maths");
  if (signs.length > 1) {
    if (grade < STEPS_FROM || /[@/%.,]/.test(t)) return no("one_step_only");
    const toks = tokensOf(t);
    if (!toks) return no("not_maths");
    if (signs.length > 3) return no("too_many_steps");
    if (toks.some((x) => typeof x === "number" && x > 9999)) return no("too_big");
    const w = workOut(toks);
    if (!w.ok) return no(w.why === "part" ? "not_yet" : w.why);
    if (w.steps.some((s) => s.value > 9_999_999)) return no("too_big");
    return { ok: true, sum: { kind: "steps", toks } };
  }
  if (/[()]/.test(t)) return no("not_maths");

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
    if (op === "subtract" && b.n > a.n)
      return grade >= BELOW_ZERO_FROM && b.n <= 9999
        ? { ok: true, sum: { kind: "integer", op: "−", a: a.n, b: b.n } }
        : no("below_zero");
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
    if (op === "divide") {
      if (dd.places > 0) return no("not_yet"); // sharing by a decimal
      if (dd.units === 0) return no("zero");
      return { ok: true, sum: { kind: "decimal-divide", a: da, by: dd.units } };
    }
    const same = samePlaces(da, dd);
    if (op === "subtract" && same.b > same.a) return no("below_zero");
    return { ok: true, sum: { kind: `decimal-${op}`, a: da, b: dd } };
  }
  return no("not_yet"); // a fraction with a decimal
}
