/**
 * Homework Helper (LE6.03): reads a question the child picked in parts (forms.ts), sent as
 * "#kind:number:number". Every part is checked as strictly as typed text: numbers only, and a
 * choice only from the fixed list. Nothing is guessed or filled in.
 */
import { improper, type Fraction } from "@/diagnosis/fractions";
import {
  FINDS,
  STORIES,
  STORY,
  TIMES,
  UNITS,
  type Amount,
  type Decimal,
  type Find,
  type Shape,
  type Story,
  type TimePair,
  type UnitPair,
} from "./kinds";
import type { Read } from "./read";

const no = (problem: Extract<Read, { ok: false }>["problem"]): Read => ({ ok: false, problem });

const wholeOf = (t: string): number | null =>
  /^(\d{1,7}|\d{1,3}( \d{3}){1,2})$/.test(t) ? Number(t.replace(/ /g, "")) : null;
/** Here a comma or point is always a decimal comma: the form asked for it. */
function decimalOf(t: string): Decimal | null {
  const m = /^(\d{1,3}(?: \d{3}){0,2}|\d{1,9})(?:[.,](\d{1,4}))?$/.exec(t);
  if (!m) return null;
  const places = m[2]?.length ?? 0;
  return { units: Number(m[1].replace(/ /g, "") + (m[2] ?? "")), places };
}
function fractionOf(t: string): Fraction | null {
  const m = /^(?:(\d{1,3}) )?(\d{1,3}) ?\/ ?(\d{1,3})$/.exec(t);
  return m && { w: Number(m[1] ?? 0), n: Number(m[2]), d: Number(m[3]) };
}
function amountOf(t: string): Amount | null {
  const n = wholeOf(t);
  if (n !== null) return { t: "whole", n };
  const f = fractionOf(t);
  if (f) return f.d === 0 || (f.w > 0 && f.n >= f.d) ? null : { t: "fraction", f };
  // "1,250": thousands or a decimal? Never guess.
  const d = /[.,]\d{3}$/.test(t) ? null : decimalOf(t);
  return d && { t: "decimal", d };
}

export function readForm(text: string): Read {
  const [kind, ...parts] = text
    .slice(1)
    .split(":")
    .map((p) => p.trim());
  if (parts.length === 0 || parts.some((p) => !p)) return no("part_missing");
  const need = (n: number) => parts.length === n;

  if (kind.startsWith("story-")) {
    const story = STORIES.find((s): s is Story => kind === `story-${s}`);
    const find = FINDS.find((x): x is Find => x === parts[2]);
    const [a, b] = [wholeOf(parts[0]), wholeOf(parts[1] ?? "")];
    if (!story || !need(3) || !find || a === null || b === null) return no("part_missing");
    if (STORY[story].find !== find) return no("find_mismatch");
    if ((story === "share" || story === "pack") && b === 0) return no("zero");
    if ((story === "take" || story === "more") && b > a) return no("below_zero");
    if (story === "groups" && a * b > 9_999_999) return no("too_big");
    return { ok: true, sum: { kind: "story", story, a, b } };
  }

  const shape = /^(perimeter|area)-(square|rectangle|triangle)$/.exec(kind);
  if (shape || kind === "volume") {
    const sides = parts.map(wholeOf);
    if (sides.some((s) => s === null)) return no("part_missing");
    const s = sides as number[];
    if (s.some((x) => x === 0)) return no("no_shape");
    if (s.some((x) => x > 9999)) return no("too_big");
    if (kind === "volume") {
      if (!need(3)) return no("part_missing");
      return s[0] * s[1] * s[2] > 9_999_999
        ? no("too_big")
        : { ok: true, sum: { kind: "volume", sides: s } };
    }
    const [what, name] = [shape![1] as "perimeter" | "area", shape![2] as Shape];
    const many = name === "square" ? 1 : name === "rectangle" || what === "area" ? 2 : 3;
    if (!need(many)) return no("part_missing");
    if (what === "area" && s[0] * (s[1] ?? s[0]) > 9_999_999) return no("too_big");
    // Three sides only meet when any two together are longer than the third.
    if (many === 3 && 2 * Math.max(...s) >= s[0] + s[1] + s[2]) return no("no_shape");
    return { ok: true, sum: { kind: what, shape: name, sides: s } };
  }

  switch (kind) {
    case "round": {
      const n = wholeOf(parts[0]);
      const unit = ([10, 100, 1000] as const).find((u) => String(u) === parts[1]);
      if (!need(2) || n === null || !unit) return no("part_missing");
      return { ok: true, sum: { kind: "round", n, unit } };
    }
    case "round-decimal": {
      const a = decimalOf(parts[0]);
      const places = ([1, 2] as const).find((p) => String(p) === parts[1]);
      if (!need(2) || !a || !places) return no("part_missing");
      // It already has that few places: nothing to round.
      if (a.places <= places) return no("not_yet");
      return { ok: true, sum: { kind: "round-decimal", a, places } };
    }
    case "compare": {
      const [a, b] = [amountOf(parts[0]), amountOf(parts[1] ?? "")];
      if (!need(2) || !a || !b) return no("part_missing");
      // A fraction beside a decimal needs changing one into the other first.
      if ([a, b].some((x) => x.t === "fraction") && [a, b].some((x) => x.t === "decimal"))
        return no("not_yet");
      return { ok: true, sum: { kind: "compare", a, b } };
    }
    case "simplify": {
      const f = fractionOf(parts[0]);
      if (!need(1) || !f) return no("part_missing");
      if (f.d === 0) return no("zero");
      const { n, d } = improper(f);
      if (f.w > 0 || n === 0 || n >= d) return no("not_yet");
      return { ok: true, sum: { kind: "simplify", n, d } };
    }
    case "units": {
      const a = decimalOf(parts[0]);
      const pairs = Object.keys(UNITS) as UnitPair[];
      const back = parts[1]?.split("-").reverse().join("-");
      const pair = pairs.find((p) => p === parts[1] || p === back);
      if (!need(2) || !a || !pair) return no("part_missing");
      if (a.units > 9_999_999) return no("too_big");
      return { ok: true, sum: { kind: "units", a, pair, down: pair === parts[1] } };
    }
    case "time": {
      const n = wholeOf(parts[0]);
      const pair = (Object.keys(TIMES) as TimePair[]).find((p) => p === parts[1]);
      if (!need(2) || n === null || !pair) return no("part_missing");
      if (n === 0) return no("not_yet");
      if (n > 9999) return no("too_big");
      return { ok: true, sum: { kind: "time", n, pair } };
    }
    case "hcf":
    case "lcm": {
      const [a, b] = [wholeOf(parts[0]), wholeOf(parts[1] ?? "")];
      if (!need(2) || a === null || b === null) return no("part_missing");
      if (a === 0 || b === 0) return no("not_yet");
      if (a > 999 || b > 999) return no("too_big");
      return { ok: true, sum: { kind, a, b } };
    }
  }
  return no("part_missing");
}
