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
import { answerWith, PLACE_VALUE_KINDS, WRONG_IDEAS } from "./decimals-test-kit";
import { journeyByKey } from "@/learning/journeys/load";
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
  "dec-compare-signs": { maxWhole: 5 },
  "dec-who-is-right": { maxWhole: 5 },
  "dec-same-story": { maxWhole: 3 },
  "dec-exact-story": { maxWhole: 3 },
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

/** Words for less, the same and more, in both languages. */
const LESS = /too short|too little|te kort|te min/;
const SAME = /just right|exactly enough|net reg|net genoeg/;
const MORE = /too long|too much|te lank|te veel/;
/** Every choice that is TRUE, worked out again from the words the child sees (never the keys). */
function trueChoices(key: string, q: DxQuestion): string[] {
  if (q.type !== "multiple_choice") throw new Error("a tap question expected");
  const n = decimalsIn(q.prompt);
  const names = [...q.prompt.matchAll(/[A-Z][a-z]+(?= (?:jumps|spring|says|sê))/g)].map(
    (x) => x[0],
  );
  const isTrue = (l: string): boolean => {
    switch (key) {
      case "dec-compare-signs": {
        const v = decimalsIn(l);
        const signs = l.match(/[<=>]/g)!;
        expect([v.length, signs.length], l).toEqual([3, 2]);
        return signs.every((s, i) =>
          s === "=" ? v[i] === v[i + 1] : s === "<" ? v[i] < v[i + 1] : v[i] > v[i + 1],
        );
      }
      case "dec-who-is-right": {
        const lines = q.prompt.split("\n");
        const right = lines.slice(0, 2).filter((s) => {
          const [a, b] = decimalsIn(s);
          return /is the same as|is dieselfde as/.test(s) ? a === b : a > b;
        });
        const who = right.map((s) => /^[A-Z][a-z]+/.exec(s)![0]);
        if (who.length === 2) return /^(Both|Albei) /.test(l);
        if (who.length === 0) return /^(Neither|Nie een) /.test(l);
        return l === `Only ${who[0]}` || l === `Net ${who[0]}`;
      }
      case "dec-same-story": {
        const list = (ok: (x: number) => boolean, none: string, and: string) =>
          [1, 2]
            .filter((i) => ok(n[i]))
            .map((i) => names[i])
            .join(and) || none;
        const af = l.startsWith("Net so ver");
        const [none, and] = af ? ["niemand", " en "] : ["nobody", " and "];
        const [same, more] = [list((x) => x === n[0], none, and), list((x) => x > n[0], none, and)];
        return (
          l ===
          (af ? `Net so ver: ${same}. Verder: ${more}.` : `The same: ${same}. Further: ${more}.`)
        );
      }
      case "dec-exact-story": {
        const parts = l.split(". ");
        expect(parts).toHaveLength(2);
        return parts.every((t, i) =>
          (n[i + 1] < n[0] ? LESS : n[i + 1] > n[0] ? MORE : SAME).test(t),
        );
      }
    }
    throw new Error(key);
  };
  return q.choices.map((c) => c.label).filter(isTrue);
}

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
    case "dec-compare-signs":
    case "dec-who-is-right":
    case "dec-same-story":
    case "dec-exact-story": {
      const t = trueChoices(key, q);
      expect(t, q.prompt).toHaveLength(1);
      return t[0];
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
      expect(answers.size).toBeGreaterThan(
        key.includes("compare-story") ? 1 : key === "dec-exact-story" ? 3 : 5,
      );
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

/** The kinds where two of the numbers have the same value and "the same" can be chosen. */
const THREE = ["dec-compare-signs", "dec-who-is-right", "dec-same-story", "dec-exact-story"];
/** The decimals check-up as the journey file sets it. */
const FILE = journeyByKey("grade6-decimals").file.forms.filter((f) => f.skill === "DEC6-COMPARE");
const DRAWS = 3000;
const draws = (key: string, lang = en) =>
  Array.from({ length: DRAWS }, (_, s) =>
    generateAny(key, FILE.find((f) => f.id === key)!.params, seededRng(s + 1), lang),
  );

describe("what the decimals check-up can notice (1 January 2027)", () => {
  it.each(THREE)("%s: one true choice of four, both languages, numbers in range", (key) => {
    const shown = new Map<string, number>();
    for (const lang of [en, af])
      for (const q of draws(key, lang)) {
        if (q.type !== "multiple_choice") throw new Error("a tap question expected");
        expect(q.choices).toHaveLength(4);
        expect(new Set(q.choices.map((c) => c.label)).size, q.prompt).toBe(4);
        expect(trueChoices(key, q), q.prompt).toEqual([label(q)]);
        // Two writings of one number, and one 1 to 9 hundredths more: never the same tenths twice.
        const text = key === "dec-compare-signs" ? q.choices[0].label : q.prompt;
        const sets =
          key === "dec-who-is-right"
            ? [0, 1].map((i) => decimalsIn(text.split("\n")[i]))
            : [decimalsIn(text)];
        for (const v of sets) {
          const [least, most] = [Math.min(...v), Math.max(...v)];
          expect(Math.floor(least / 10), text).toBe(Math.floor(most / 10));
          expect([least % 10, least % 100 > 0, most < 600], text).toEqual([0, true, true]);
        }
        expect(text, text).toMatch(/,\d0(?!\d)/);
        expect(q.workedStep).toContain(label(q).replace(/\.$/, ""));
        if (lang === en) shown.set(q.answer, (shown.get(q.answer) ?? 0) + 1);
      }
    // The right choice is not always the same one.
    if (key !== "dec-compare-signs") expect(shown.size).toBeGreaterThanOrEqual(2);
    for (const [k, c] of shown) expect(c / DRAWS, k).toBeLessThan(0.55);
  });

  it.each(THREE)("%s: each made-up child with one wrong idea is wrong every time", (key) => {
    for (const lang of [en, af])
      for (const q of draws(key, lang)) {
        for (const i of WRONG_IDEAS)
          expect(answerWith(i, key, q), `${i}: ${q.prompt}`).not.toBe(q.answer);
        expect(answerWith("compares rightly", key, q)).toBe(q.answer);
      }
  });

  it("story pairs: the sorts of pair in the shares asked, and length says nothing", () => {
    const n = { sameTenths: 0, zeroAtEnd: 0, longerBigger: 0 };
    for (const q of draws("dec-compare-story")) {
      const [s, l] = q.prompt.match(/\d,\d+/g)!.sort((a, b) => a.length - b.length);
      expect([s.length, l.length], q.prompt).toEqual([3, 4]); // one place and two places
      const [a, b] = [decimalsIn(s)[0], decimalsIn(l)[0]];
      expect([a === b, Math.floor(a / 100), a >= 100, a < 600]).toEqual([
        false,
        Math.floor(b / 100),
        true,
        true,
      ]);
      if (s[2] === l[2]) n.sameTenths++;
      if (l.endsWith("0")) n.zeroAtEnd++;
      if (b > a) n.longerBigger++;
    }
    expect(n.sameTenths / DRAWS).toBeCloseTo(0.3, 1);
    expect(n.zeroAtEnd / DRAWS).toBeCloseTo(0.2, 1);
    expect(n.longerBigger / DRAWS).toBeGreaterThan(0.42);
    expect(n.longerBigger / DRAWS).toBeLessThan(0.55);
  });

  it("shares that add up to more than 1 are refused", () => {
    const pairs = { sameTenths: 0.7, zeroAtEnd: 0.4, longerSmaller: 0.5 };
    expect(() =>
      generateAny("dec-compare-story", { maxWhole: 5, pairs }, seededRng(1), en),
    ).toThrow(/more than 1/);
  });

  it("the later check: one kind on place value, and every other kind needs comparing", () => {
    // The check-up asks 3 different later kinds and 2 of 3 is a pass (RULES.retention), so with a
    // second kind on place value a child who cannot compare could pass.
    const later = FILE.filter((f) => f.use === "recheck");
    expect(later.filter((f) => PLACE_VALUE_KINDS.includes(f.id)).map((f) => f.id)).toEqual([
      "dec-digit-value",
    ]);
    expect(
      later.filter((f) => !PLACE_VALUE_KINDS.includes(f.id)).every((f) => THREE.includes(f.id)),
    ).toBe(true);
    expect(later).toHaveLength(3);
    // The one conceptual kind of a check-up must show every idea: categories are drawn in turn.
    expect(
      FILE.filter((f) => f.use === "practice" && f.category === "conceptual").map((f) => f.id),
    ).toEqual(["dec-compare-signs"]);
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
