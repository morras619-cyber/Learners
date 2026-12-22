/**
 * The Grade 6 decimals question kinds (D2, DRAFT): for 200 seeds each, the right answer is
 * worked out AGAIN here from what the child sees (the prompt, the picture, the choices) and must
 * match; numbers stay within Grade 6 (two decimal places, below 10); decimals use the comma;
 * English and Afrikaans get the same numbers; no kind points to a mix-up.
 */
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { markDx, type DxQuestion } from "./generators";
import { D_GENERATORS } from "./generators-d";
import { dec, decFromThousandths, parseDecimal } from "./decimals";
import { generateAny, isAnyGeneratorKey, isDKey, revealsOf } from "./registry";

const en = messagesFor("en");
const af = messagesFor("af");
const PARAMS: Record<string, object> = {
  "dec-compare-pair": { maxWhole: 5 },
  "dec-order": { maxWhole: 5 },
  "dec-hundredths": { tenthsShare: 0.4 },
  "dec-grid-decimal": {},
  "dec-digit-value": {},
  "dec-compare-story": { maxWhole: 5 },
  "dec-between": { maxWhole: 5 },
  "tenths-to-hundredths": {},
  "hundredths-to-tenths": {},
  "tenths-compare": {},
  "tenths-order": {},
  "hundredths-shaded": {},
};

/** Decimals written with the comma in a text, in hundredths. */
const decimalsIn = (s: string) =>
  [...s.matchAll(/\d+,\d{1,2}(?!\d)/g)].map((m) => parseDecimal(m[0])! / 10);
/** Fractions "n/d" in a text, as hundredths. */
const fractionsIn = (s: string) =>
  [...s.matchAll(/(\d+)\/(10|100)\b/g)].map((m) => (Number(m[1]) * 100) / Number(m[2]));
const label = (q: Extract<DxQuestion, { type: "multiple_choice" }>) =>
  q.choices.find((c) => c.key === q.answer)!.label;

/** The right answer, worked out again from what the child sees. */
function recompute(key: string, q: DxQuestion): string {
  const mc = q.type === "multiple_choice" ? q : null;
  switch (key) {
    case "dec-compare-pair": {
      const vs = mc!.choices.map((c) => parseDecimal(c.label)!);
      return decFromThousandths(Math.max(...vs));
    }
    case "dec-order": {
      const all = mc!.choices.map((c) => c.label.split("; ").map((x) => parseDecimal(x)!));
      for (const xs of all)
        expect([...xs].sort((a, b) => a - b)).toEqual([...all[0]].sort((a, b) => a - b));
      return [...all[0]]
        .sort((a, b) => a - b)
        .map(decFromThousandths)
        .join("; ");
    }
    case "dec-hundredths":
      return String(decimalsIn(q.prompt)[0]);
    case "dec-grid-decimal":
    case "hundredths-shaded": {
      const v = q.visual as { kind: string; cells: [number, number][] };
      expect(v.kind).toBe("grid");
      // Coloured a column at a time: whole columns first, then the start of the next one.
      const n = v.cells.length;
      v.cells.forEach(([x, y], i) => expect([x, y]).toEqual([Math.floor(i / 10), i % 10]));
      return key === "dec-grid-decimal" ? dec(n) : `${n}/100`;
    }
    case "dec-digit-value": {
      const [, digit, num] = /digit (\d) in (\d,\d\d)/.exec(q.prompt)!;
      const [, tens] = num.split(",");
      const place = tens[0] === digit ? 10 : 1;
      expect(tens.split("").filter((d) => d === digit)).toHaveLength(1);
      return dec(Number(digit) * place);
    }
    case "dec-compare-story": {
      const [a, b] = decimalsIn(q.prompt);
      const names = mc!.choices.map((c) => c.label);
      // The first name in the story goes with the first amount.
      const first = names.sort((x, y) => q.prompt.indexOf(x) - q.prompt.indexOf(y))[0];
      const second = names[1];
      return a > b ? first : second;
    }
    case "dec-between": {
      const [lo, hi] = decimalsIn(q.prompt);
      const inside = mc!.choices.filter((c) => {
        const v = parseDecimal(c.label)! / 10;
        return v > lo && v < hi;
      });
      expect(inside).toHaveLength(1);
      return inside[0].label;
    }
    case "tenths-to-hundredths":
      return String(Number(/(\d+) tenths/.exec(q.prompt)![1]) * 10);
    case "hundredths-to-tenths":
      return String(Number(/(\d+) hundredths/.exec(q.prompt)![1]) / 10);
    case "tenths-compare": {
      const vs = mc!.choices.map((c) => fractionsIn(c.label)[0]);
      return mc!.choices[vs.indexOf(Math.max(...vs))].label;
    }
    case "tenths-order": {
      const all = mc!.choices.map((c) => fractionsIn(c.label));
      const up = [...all[0]].sort((a, b) => a - b);
      return mc!.choices.find((c) => JSON.stringify(fractionsIn(c.label)) === JSON.stringify(up))!
        .label;
    }
  }
  throw new Error(`no recompute for ${key}`);
}

describe("Grade 6 decimals question kinds (D2)", () => {
  it("are all registered, outside the frozen generators, and point to no mix-up", () => {
    expect(Object.keys(PARAMS).sort()).toEqual(Object.keys(D_GENERATORS).sort());
    for (const key of Object.keys(D_GENERATORS)) {
      expect(isDKey(key) && isAnyGeneratorKey(key)).toBe(true);
      expect(revealsOf(key)).toEqual([]);
    }
  });

  for (const key of Object.keys(PARAMS)) {
    it(`${key}: 200 seeds, answers recomputed, Grade 6 bounds, decimal comma`, () => {
      const answers = new Set<string>();
      for (let seed = 1; seed <= 200; seed++) {
        const q = generateAny(key, PARAMS[key], seededRng(seed), en);
        const a = generateAny(key, PARAMS[key], seededRng(seed), af);
        const shown = q.type === "multiple_choice" ? label(q) : q.answer;
        expect(shown, `${q.prompt}`).toBe(recompute(key, q));
        answers.add(shown);
        // Marked right; every other choice marked wrong, with no mix-up.
        const right = markDx(q, q.answer);
        expect(right.ok && right.correct).toBe(true);
        expect(q.wrong).toEqual({});
        if (q.type === "multiple_choice") {
          expect(new Set(q.choices.map((c) => c.key)).size).toBe(q.choices.length);
          expect(q.choices.length).toBeGreaterThanOrEqual(2);
          // Options that are numbers all differ in VALUE (0,4 and 0,40 would both be right).
          const values = q.choices.map((c) => parseDecimal(c.label)).filter((v) => v !== null);
          expect(new Set(values).size, q.choices.map((c) => c.label).join(" ")).toBe(values.length);
          for (const c of q.choices.filter((c) => c.key !== q.answer)) {
            const r = markDx(q, c.key);
            expect(r.ok && !r.correct && r.misconception === null).toBe(true);
          }
        }
        // Grade 6 bounds: every decimal shown has at most two places and is below 10.
        const text = [
          q.prompt,
          ...(q.type === "multiple_choice" ? q.choices.map((c) => c.label) : []),
        ];
        for (const t of text) {
          expect(t).not.toMatch(/\d\.\d/); // never a decimal point
          for (const m of t.matchAll(/\d+,\d+/g)) {
            const [w, p] = m[0].split(",");
            expect(Number(w)).toBeLessThan(10);
            expect(p.length).toBeLessThanOrEqual(2);
          }
        }
        // The language never changes the numbers or the answer.
        expect(a.answer).toBe(q.answer);
        expect(a.type).toBe(q.type);
        expect(a.prompt).not.toBe(q.prompt);
        expect(a.prompt).not.toMatch(/\b(which|what|bigger|how many|whose)\b/i);
      }
      // Fractions are compared in hundredths, never as "decimal places".
      if (key.startsWith("tenths") || key.startsWith("hundredths")) {
        const q = generateAny(key, PARAMS[key], seededRng(1), en);
        expect(q.workedStep).not.toMatch(/decimal place/);
      }
      // Enough different questions to be worth asking.
      expect(answers.size).toBeGreaterThan(key.includes("compare-story") ? 1 : 5);
    });
  }
});

describe("Grade 6 bounds at the largest settings", () => {
  it("dec-between never reaches 10, even with 8 ones; 9 ones is refused", () => {
    for (let seed = 1; seed <= 500; seed++) {
      const q = generateAny("dec-between", { maxWhole: 8 }, seededRng(seed), en);
      if (q.type !== "multiple_choice") throw new Error("tap question expected");
      for (const c of q.choices) expect(parseDecimal(c.label)!).toBeLessThan(10_000);
    }
    expect(() => generateAny("dec-between", { maxWhole: 9 }, seededRng(1), en)).toThrow();
  });
});

describe("decimal comma (decision K4.1)", () => {
  it("reads a comma or a point, and writes the comma", () => {
    expect(parseDecimal("0,45")).toBe(450);
    expect(parseDecimal("0.45")).toBe(450);
    expect(parseDecimal(",45")).toBe(450);
    expect(parseDecimal(" 1,30 ")).toBe(1300);
    expect(parseDecimal("1.3")).toBe(1300);
    expect(parseDecimal("4")).toBe(4000);
    expect(parseDecimal("0,034")).toBe(34);
    expect(parseDecimal("abc")).toBeNull();
    expect(parseDecimal("1,2,3")).toBeNull();
    expect(parseDecimal("")).toBeNull();
    expect(decFromThousandths(450)).toBe("0,45");
    expect(dec(50)).toBe("0,5");
    expect(dec(50, 2)).toBe("0,50");
    expect(dec(463)).toBe("4,63");
    expect(dec(400)).toBe("4");
  });

  it("writes decimals exactly as the MIF3 decimal script does", () => {
    // Cross-check (test only; the app never reads the teaching library).
    const lib = createRequire(import.meta.url)(
      "../../docs/specs/master-teaching-library/mif3/decimal-script.cjs",
    ) as { dec: (h: number) => string; parseDec: (t: string) => number | null };
    for (let h = 1; h < 1000; h++) {
      if (h % 100 === 0) continue;
      expect(dec(h)).toBe(lib.dec(h));
      // The library reads the comma only; the app also reads a point (K4.1).
      expect(parseDecimal(dec(h))).toBe(lib.parseDec(dec(h))! * 10);
      expect(parseDecimal(dec(h).replace(",", "."))).toBe(lib.parseDec(dec(h))! * 10);
    }
  });
});
