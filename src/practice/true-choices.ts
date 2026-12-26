/**
 * How many of the choices of a question made by code are true? A second opinion for the tests: it
 * works from what the child sees (the question, the picture, the choices), never from the answer
 * the template gave. Used only by checks, never while a child practises.
 *
 * Names are judged by the picture too: a square is also a rectangle, a rhombus and a kite, a
 * diameter is also a chord, a cube is also a rectangular prism.
 */
import type { Messages } from "@/i18n/en";
import { digitOfPrompt } from "./one-true";
import type { Visual } from "./visuals";

const SUP: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
};

const tidy = (t: string) =>
  t
    .replace(/[\u00a0\u202f]/g, " ")
    .replace(/(\d) (?=\d{3}(?![\d/]))/g, "$1")
    .replace(/−/g, "-")
    .trim();

/** The number a text stands for: "1 1/6", "0,05", "60%", "9 × (14 × 11)", "5⁴", "3,57 m". */
export function valueOf(text: string): number | null {
  let t = tidy(text)
    .replace(/%$/, "/100")
    .replace(/\s*(kℓ|mℓ|ℓ|km|cm|mm|kg|m|g)$/, "");
  t = t.replace(/(\d+)([⁰¹²³⁴⁵⁶]+)/g, (_, b, e: string) =>
    String(Number(b) ** Number([...e].map((c) => SUP[c]).join(""))),
  );
  t = t.replace(/(\d+) (\d+)\/(\d+)/g, "($1+$2/$3)").replace(/(\d),(\d)/g, "$1.$2");
  t = t.replace(/×/g, "*").replace(/÷/g, "/");
  if (!/^[\d.+\-*/() ]+$/.test(t)) return null;
  try {
    // Only digits, brackets and + − × ÷ are left (checked above), so this is a sum and no more.
    const v = Function(`"use strict";return (${t.replace(/--/g, "+")})`)() as number;
    return Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}
const near = (a: number | null, b: number | null) =>
  a !== null && b !== null && Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a));

const ints = (t: string) => (tidy(t).match(/\d+/g) ?? []).map(Number);
const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
};
const hcf = (a: number, b: number): number => (b ? hcf(b, a % b) : a);
/** "3 kg 450 g" and "3 599 g" in the small unit. */
const small = (t: string) => {
  const by: Record<string, number> = { km: 1e6, m: 1000, cm: 10, mm: 1, kg: 1000, g: 1 };
  by["kℓ"] = 1e6;
  by["ℓ"] = 1000;
  by["mℓ"] = 1;
  return [...tidy(t).matchAll(/(\d+) ?(kℓ|mℓ|ℓ|km|cm|mm|kg|m|g)/g)].reduce(
    (n, [, x, u]) => n + Number(x) * by[u],
    0,
  );
};

type Asked = { prompt: string; choices: readonly string[]; visual?: Visual | null };

/** The choices that are true, or null when this kind is not judged here. */
export function trueChoices(key: string, q: Asked, m: Messages): string[] | null {
  const { choices, visual: v } = q;
  const text = tidy(q.prompt);
  const last = text.split("\n").pop()!;
  const nums = ints(q.prompt);
  const some = (is: (c: string) => boolean) => choices.filter(is);
  /** "Which is smaller?", "Wie het die minste?": the low end is asked for. */
  const low = /smaller|fewer|least|shortest|kleiner|minder|minste|kortste/.test(last);
  const extreme = (of: (c: string) => number | null) => {
    const vs = choices.map(of);
    if (vs.some((x) => x === null)) return null;
    const end = (low ? Math.min : Math.max)(...(vs as number[]));
    return some((c) => of(c) === end);
  };
  const sum = () => {
    const want = valueOf(last.replace(/ = \?$/, ""));
    return want === null ? null : some((c) => near(valueOf(c), want));
  };
  switch (key) {
    case "decimal-place-value": {
      const { digit, number } = digitOfPrompt(q.prompt);
      const [w, d = ""] = number.split(",");
      const values = [
        ...[...w].map((x, i) => [x, 10 ** (w.length - 1 - i)] as const),
        ...[...d].map((x, i) => [x, 10 ** -(i + 1)] as const),
      ]
        .filter(([x]) => x === digit)
        .map(([x, p]) => Number(x) * p);
      return some((c) => values.some((x) => near(x, valueOf(c))));
    }
    case "add-fractions":
    case "add-subtract-fractions":
    case "multiply-fractions":
      return sum();
    case "exponents": {
      const product = last.match(/\d+( × \d+)+/)?.[0];
      if (!product) return sum();
      return some((c) => /[⁰¹²³⁴⁵⁶]/.test(c) && near(valueOf(c), valueOf(product)));
    }
    case "integers":
      return sum() ?? extreme(valueOf);
    case "decimal-calc":
      return sum() ?? sameValue(choices);
    case "number-properties": {
      const want = valueOf(last.match(/ as ([\d(].*)\?$/)?.[1] ?? "");
      return want === null ? sameValue(choices) : some((c) => near(valueOf(c), want));
    }
    case "simplify-fraction": {
      const [n, d] = nums;
      return some((c) => {
        const [a, b] = ints(c);
        return a * d === b * n && hcf(a, b) === 1;
      });
    }
    case "share-equally":
      return some((c) => near(valueOf(c), Math.max(0, nums[1] / nums[0])));
    case "fraction-decimal-percent":
    case "convert-decimal-units":
      return key === "convert-decimal-units"
        ? sameValue(choices)
        : some((c) => near(valueOf(c), valueOf(text.match(/\S+[/,%]\S*/)![0])));
    case "multiple-of":
      return some((c) => valueOf(c)! % nums[0] === 0);
    case "factor-of":
      return some((c) => nums[0] % valueOf(c)! === 0);
    case "name-fraction": {
      if (v?.kind !== "fractionStrips") return null;
      const { n, d } = v.strips[0];
      return choices.every((c) => /^\d+\/\d+$/.test(c)) ? some((c) => c === `${n}/${d}`) : null;
    }
    case "position":
      // One picture of each kind, or "next to the ball" could be two places.
      return v?.kind === "row" && new Set(v.things).size < v.things.length ? [...choices] : null;
    case "divide-remainder":
      return some((c) => {
        const [a, b, r] = [nums[0], nums[1], ints(c)[1] ?? 0];
        return ints(c)[0] * b + r === a && r < b;
      });
    case "prime-factors":
      return some((c) => {
        const fs = c.split("×").map((x) => valueOf(x)!);
        return fs.every(isPrime) && fs.reduce((a, b) => a * b, 1) === nums[0];
      });
    case "prime-composite":
      return choices.filter((_, i) => i === (isPrime(nums[0]) ? 0 : 1));
    case "odd-even":
      return choices.filter((_, i) => i === (nums[0] % 2 ? 0 : 1));
    case "compare-numbers":
    case "decimal-compare":
    case "compare-fractions":
      return extreme(valueOf);
    case "compare-measures":
      return extreme(small);
    case "order-numbers": {
      const sign = last === m.mq.orderUp ? 1 : -1;
      return some((c) => {
        const list = c.split(", ").map((x) => valueOf(x)! * sign);
        return list.every((x, i) => !i || x >= list[i - 1]);
      });
    }
    case "compare-collections":
      if (v?.kind !== "pictograph") return null;
      return extreme((c) => v.rows.find((r) => r.label === c)?.count ?? null);
    case "longest-shortest":
      if (v?.kind !== "bars") return null;
      return extreme((c) => v.bars.find((b) => b.label === c)?.length ?? null);
    case "ordinal":
      return v?.kind === "row" ? some((c) => ints(c)[0] === v.marked) : null;
    case "name-shape": {
      if (v?.kind !== "shape") return null;
      const also: Record<string, string[]> = {
        square: ["rectangle", "parallelogram", "rhombus", "kite", "irregularQuadrilateral"],
        rectangle: ["parallelogram", "irregularQuadrilateral"],
        rhombus: ["parallelogram", "kite", "irregularQuadrilateral"],
        parallelogram: ["irregularQuadrilateral"],
        kite: ["irregularQuadrilateral"],
        trapezium: ["irregularQuadrilateral"],
      };
      const names = m.mq.shapeName as Record<string, string>;
      const ok = [v.shape, ...(also[v.shape] ?? [])].map((s) => names[s]);
      return some((c) => ok.includes(c));
    }
    case "name-solid": {
      if (v?.kind !== "solid") return null;
      const names = m.mq.solidName as Record<string, string>;
      const ok = [names[v.solid], ...(v.solid === "cube" ? [names.rectangularPrism] : [])];
      return some((c) => ok.includes(c));
    }
    case "circle-part": {
      if (v?.kind !== "circle") return null;
      const names = m.mq.circlePart as Record<string, string>;
      const ok = [names[v.part], ...(v.part === "diameter" ? [names.chord] : [])];
      return some((c) => ok.includes(c));
    }
    case "triangle-type": {
      const name: Record<string, string> = m.mq.shapeName;
      const [a, b, c] = nums.slice(-3).sort((x, y) => x - y);
      // Angles of 60°, 60°, 60° ask for acute, right-angled or obtuse: one of the three is true.
      if (/°/.test(text)) {
        const { acute, right, obtuse } = m.mq.triangleByAngle;
        const is = c < 90 ? acute : c === 90 ? right : obtuse;
        return some((x) => x === is);
      }
      return some(
        (x) =>
          (x === name.equilateralTriangle && a === c) ||
          (x === name.isoscelesTriangle && (a === b || b === c)) ||
          (x === name.scaleneTriangle && a !== b && b !== c) ||
          (x === name.rightTriangle && a * a + b * b === c * c),
      );
    }
    default:
      return sameValue(choices);
  }
}

/** Two choices that say the same number: at most one of them can be marked right. */
function sameValue(choices: readonly string[]): string[] | null {
  const vs = choices.map(valueOf);
  const twins = choices.filter(
    (_, i) => vs[i] !== null && vs.some((x, j) => j !== i && near(x, vs[i])),
  );
  return twins.length ? twins : null;
}
