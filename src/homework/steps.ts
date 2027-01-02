/**
 * Homework Helper (LE6.03): a whole-number sum with two or three steps, with or without brackets
 * (Grade 6 "Multiple operations on whole numbers with or without brackets", CAPS IP p14).
 * Worked out the way a child does it: brackets, then × and ÷, then + and −, each from left to
 * right. Pure and exact; a sum that does not come out in whole numbers of 0 or more is not helped.
 */
import { formatNumber as f } from "@/practice/numbers";

export type StepSign = "+" | "−" | "×" | "÷";
export type Tok = number | StepSign | "(" | ")";
export const MAX_STEPS = 3;

const isSign = (t: Tok | undefined): t is StepSign =>
  t === "+" || t === "−" || t === "×" || t === "÷";
const strong = (t: Tok | undefined) => t === "×" || t === "÷";
export const signsIn = (toks: readonly Tok[]) => toks.filter(isSign).length;

/**
 * The tokens of a typed sum, or null when it is not written properly. One pair of brackets never
 * sits inside another; brackets around one number, or around everything, say nothing: look again.
 */
export function tokensOf(text: string): Tok[] | null {
  if (!/^[\d +−×÷()]+$/.test(text)) return null;
  // 4 732 is one number; "3 4" is not.
  const numbers = text.split(/[^\d ]/).map((n) => n.trim());
  if (numbers.some((n) => n && !/^(\d+|\d{1,3}( \d{3})+)$/.test(n))) return null;
  const t = text.replace(/ /g, "");
  const toks = (t.match(/\d+|[+−×÷()]/g) ?? []).map((x) => (/\d/.test(x) ? Number(x) : (x as Tok)));
  let open = -1;
  let number = true; // what must come next: a number (or a bracket), or a sign
  for (const [i, x] of toks.entries()) {
    if (x === "(") {
      if (!number || open >= 0) return null;
      open = i;
    } else if (x === ")") {
      if (number || open < 0 || i - open === 2) return null;
      if (open === 0 && i === toks.length - 1) return null;
      open = -1;
    } else if (typeof x === "number") {
      if (!number) return null;
      number = false;
    } else {
      if (number) return null;
      number = true;
    }
  }
  return number || open >= 0 ? null : toks;
}

export type OneStep = { a: number; sign: StepSign; b: number; value: number; rest: Tok[] };
export type Worked =
  | { ok: true; value: number; steps: OneStep[] }
  | { ok: false; why: "below_zero" | "zero" | "part" };

/** Which sign is worked out next. */
function nextSign(toks: readonly Tok[]): number {
  const open = toks.indexOf("(");
  const [from, to] = open < 0 ? [0, toks.length] : [open, toks.indexOf(")")];
  let first = -1;
  for (let i = from; i < to; i++) {
    if (strong(toks[i])) return i;
    if (isSign(toks[i]) && first < 0) first = i;
  }
  return first;
}

const apply = (a: number, sign: StepSign, b: number) =>
  sign === "+" ? a + b : sign === "−" ? a - b : sign === "×" ? a * b : a / b;

export function workOut(start: readonly Tok[]): Worked {
  let toks = [...start];
  const steps: OneStep[] = [];
  while (toks.length > 1) {
    const i = nextSign(toks);
    const [a, sign, b] = [toks[i - 1] as number, toks[i] as StepSign, toks[i + 1] as number];
    if (sign === "÷" && b === 0) return { ok: false, why: "zero" };
    const value = apply(a, sign, b);
    if (value < 0) return { ok: false, why: "below_zero" };
    if (!Number.isSafeInteger(value)) return { ok: false, why: "part" };
    // Brackets around one number are finished.
    const done = toks[i - 2] === "(" && toks[i + 2] === ")";
    toks = done
      ? [...toks.slice(0, i - 2), value, ...toks.slice(i + 3)]
      : [...toks.slice(0, i - 1), value, ...toks.slice(i + 2)];
    steps.push({ a, sign, b, value, rest: toks });
  }
  return { ok: true, value: toks[0] as number, steps };
}

/** What you get by working from left to right without looking at the signs or brackets. */
export function leftToRight(toks: readonly Tok[]): number {
  const flat = toks.filter((t) => t !== "(" && t !== ")");
  let v = flat[0] as number;
  for (let i = 1; i < flat.length; i += 2) v = apply(v, flat[i] as StepSign, flat[i + 1] as number);
  return v;
}

/** Are there two signs of the same strength beside each other (8 − 3 + 2)? Then left to right. */
export function sameStrength(toks: readonly Tok[]): boolean {
  let last: boolean | null = null;
  for (const t of toks) {
    if (t === "(" || t === ")") last = null;
    else if (isSign(t)) {
      if (last === strong(t)) return true;
      last = strong(t);
    }
  }
  return false;
}

export const showSteps = (toks: readonly Tok[]) =>
  toks.map((t) => (typeof t === "number" ? f(t) : isSign(t) ? ` ${t} ` : t)).join("");
