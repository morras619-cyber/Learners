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
import {
  answerWith,
  patternAnswer,
  PLACE_VALUE_KINDS,
  WRONG_IDEAS,
  type Idea,
} from "./decimals-test-kit";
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
  "dec-between": { maxWhole: 5 },
  "dec-count-right": { maxWhole: 5 },
  "dec-count-between": { maxWhole: 5 },
  "dec-count-bigger": { maxWhole: 5 },
  "dec-digit-fits": { maxWhole: 5 },
  "dec-same-as": {},
  "dec-pair-story": { maxWhole: 5, sameTenths: 0.3, zeroAtEnd: 0.2 },
  "dec-further-story": { maxWhole: 3 },
  "dec-parcel-story": { maxWhole: 3 },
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

/** The right answer of a kind that compares written decimals, from the words in either language. */
function comparing(key: string, q: DxQuestion): string {
  const lines = q.prompt.split("\n");
  const list = decimalsIn(lines[1] ?? "");
  const [a, b] = decimalsIn(lines[0]);
  const count = (xs: unknown[]) => String(xs.length);
  switch (key) {
    case "dec-count-right":
      expect(lines).toHaveLength(5);
      return count(
        lines.slice(1).filter((l) => {
          const [x, y] = decimalsIn(l);
          return l.includes("=") ? x === y : l.includes("<") ? x < y : x > y;
        }),
      );
    case "dec-count-between":
      expect(list).toHaveLength(6);
      return count(list.filter((x) => a < x && x < b));
    case "dec-count-bigger":
      expect(list).toHaveLength(6);
      return count(list.filter((x) => x > a));
    case "dec-parcel-story":
      expect(list).toHaveLength(6);
      return count(list.filter((x) => (/too heavy|te swaar/.test(lines[2]) ? x > a : x <= a)));
    case "dec-same-as":
      return count(
        lines[1].split("; ").filter((t) => {
          const words = /^(\d+) (tenths|tiendes|hundredths|honderdstes)$/.exec(t);
          const h = words ? Number(words[1]) * (/^t/.test(words[2]) ? 10 : 1) : decimalsIn(t)[0];
          return h === a;
        }),
      );
    case "dec-digit-fits": {
      const fits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => {
        const [x, y] = decimalsIn(lines[1].replace("□", String(d)));
        return lines[1].includes("<") ? x < y : x > y;
      });
      return String(/biggest|grootste/.test(lines[0]) ? Math.max(...fits) : Math.min(...fits));
    }
    case "dec-pair-story":
    case "dec-further-story": {
      if (q.type !== "multiple_choice") throw new Error("a tap question expected");
      const names = [...new Set(q.prompt.match(NAME))];
      const n = decimalsIn(q.prompt);
      expect([names.length, n.length], q.prompt).toEqual(
        key === "dec-pair-story" ? [2, 2] : [3, 3],
      );
      if (key === "dec-pair-story") return names[n[0] > n[1] ? 0 : 1];
      const further = [1, 2].filter((i) => n[i] > n[0]).map((i) => names[i]);
      const says = (l: string) => names.slice(1).filter((x) => l.includes(x));
      const right = q.choices.filter((c) => says(c.label).join() === further.join());
      expect(right, q.prompt).toHaveLength(1);
      return right[0].label;
    }
  }
  throw new Error(`no check for ${key}`);
}
const NAME = /Thandi|Sipho|Lerato|Pieter|Ayesha|Bongani|Nomsa|Ruan/g;
const COMPARING = [
  "dec-count-right",
  "dec-count-between",
  "dec-count-bigger",
  "dec-digit-fits",
  "dec-same-as",
  "dec-pair-story",
  "dec-further-story",
  "dec-parcel-story",
];

/** The right answer, worked out again from what the child sees. */
function recompute(key: string, q: DxQuestion): string {
  if (COMPARING.includes(key)) return comparing(key, q);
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
      expect(answers.size).toBeGreaterThan(
        /compare-story|dec-count|dec-same-as|dec-parcel/.test(key) ? 1 : 5,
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

/** The decimals check-up as the journey file sets it. */
const FILE = journeyByKey("grade6-decimals").file.forms.filter((f) => f.skill === "DEC6-COMPARE");
const DRAWS = 20_000;
function* draws(key: string, lang: typeof en, n = DRAWS) {
  const params = FILE.find((f) => f.id === key)!.params;
  for (let s = 1; s <= n; s++) yield [generateAny(key, params, seededRng(s), lang), s] as const;
}

/** What can be seen without comparing: signs, words, lengths, zeros at the end, places. */
function cues(key: string, q: DxQuestion): Record<string, unknown> {
  const lines = q.prompt.split("\n");
  const texts = (s: string): string[] => s.match(/\d+,\d+/g) ?? [];
  const zero = (x: string) => /,\d0$/.test(x);
  const long = (x: string) => x.split(",")[1].length === 2;
  const many = (xs: string[], ok: (x: string) => boolean) => xs.filter(ok).length;
  const list = texts(lines[1] ?? "");
  switch (key) {
    case "dec-count-right": {
      const says = lines.slice(1);
      return {
        equals: many(says, (l) => l.includes("=")),
        less: many(says, (l) => l.includes("<")),
        zeros: many(says, (l) => texts(l).some(zero)),
        longFirst: many(says, (l) => long(texts(l)[0])),
      };
    }
    case "dec-digit-fits":
      return { box: /□\d/.test(lines[1]), other: long(texts(lines[1])[0] ?? "0,0") };
    case "dec-same-as":
      return {
        first: /^\d+,/.test(lines[1]),
        tenths: many(lines[1].split("; "), (x) => /tenths|tiendes/.test(x)),
        zeros: many(list, zero),
      };
    case "dec-pair-story":
      return {
        longFirst: long(texts(q.prompt)[0]),
        zeroAt: texts(q.prompt).findIndex(zero),
        story: /kg|litres|liter| m /.exec(q.prompt)![0],
      };
    case "dec-further-story":
      return { zeros: many(texts(q.prompt), zero) };
    default:
      return {
        words: lines[2],
        long: many(list, long),
        zeros: many(list, zero),
        zeroAt: list.findIndex(zero),
        firstLong: long(list[0]),
        whole: lines[0].match(/\d+(?=,)/)![0],
        tenths: texts(lines[0])[0].split(",")[1],
      };
  }
}
/**
 * Part of the comparing done and the rest not: these do better than one fixed answer, as they
 * should, and still fail the 4 of 5 and the 2 of 3. Measured, with a bound a little above.
 */
const PART_WAY: Record<string, { cue: (q: DxQuestion) => unknown; atMost: number }[]> = (() => {
  const tenth = (x: string) => x.split(",")[1][0];
  const lists = (ok: (a: string, b: string) => boolean) => (q: DxQuestion) => {
    const [first, list, last] = q.prompt.split("\n");
    const ref = first.match(/\d+,\d+/)![0];
    return [(list.match(/\d+,\d+/g) ?? []).filter((x) => ok(tenth(x), tenth(ref))).length, last];
  };
  const both = [lists((a, b) => a > b), lists((a, b) => a === b)];
  return {
    // "=" beside a number with a zero at the end is right.
    "dec-count-right": [
      {
        cue: (q) =>
          q.prompt.split("\n").filter((l) => l.includes("=") && /,\d0(?!\d)/.test(l)).length,
        atMost: 0.5,
      },
    ],
    "dec-count-between": both.map((cue) => ({ cue, atMost: 0.66 })),
    "dec-count-bigger": both.map((cue) => ({ cue, atMost: 0.57 })),
    "dec-parcel-story": both.map((cue) => ({ cue, atMost: 0.57 })),
    // The sign and where the box stands: what is left is comparing two digits.
    "dec-digit-fits": [
      {
        cue: (q) => {
          const [box, sign, other] = q.prompt.split("\n")[1].split(" ");
          return [/□\d/.test(box), sign, other.length];
        },
        atMost: 0.8,
      },
    ],
  };
})();

/** What is answered, without the names of a story or the tenths digit a question is about. */
function answerShape(key: string, q: DxQuestion): string {
  if (key === "dec-pair-story") return q.prompt.startsWith(q.answer) ? "first" : "second";
  if (key !== "dec-digit-fits") return q.answer;
  const other = q.prompt.split(" ").at(-1)!;
  return String(Number(q.answer) - Number(other.split(",")[1][0]));
}
/** The best a child can do with a cue: always the answer that goes with it most often. */
function best(seen: Map<string, Map<string, number>>): number {
  const top = [...seen.values()].map((m) => Math.max(...m.values()));
  return top.reduce((a, b) => a + b, 0) / DRAWS;
}
/** The best a child can do with no cue at all, by kind: always the same answer. */
const SAME_ANSWER: Record<string, number> = {
  "dec-count-right": 0.25,
  "dec-count-between": 0.25,
  "dec-count-bigger": 0.25,
  // The digit on the other side, one less or one more.
  "dec-digit-fits": 0.45,
  "dec-same-as": 1 / 3,
  "dec-pair-story": 0.5,
  "dec-further-story": 0.25,
  "dec-parcel-story": 0.25,
};

describe("what the decimals check-up can notice (1 January 2027)", () => {
  describe.each(COMPARING)("%s", (key) => {
    it.each([
      ["en", en],
      ["af", af],
    ] as const)(
      "%s: answers worked out again, and no cue does clearly better than one fixed answer",
      (_, lang) => {
        const seen = new Map<string, Map<string, Map<string, number>>>();
        const note = (cue: string, v: unknown, a: string) => {
          const c = seen.get(cue) ?? seen.set(cue, new Map()).get(cue)!;
          const m = c.get(String(v)) ?? c.set(String(v), new Map()).get(String(v))!;
          m.set(a, (m.get(a) ?? 0) + 1);
        };
        for (const [q] of draws(key, lang)) {
          const right = comparing(key, q);
          expect(q.type === "multiple_choice" ? label(q) : q.answer, q.prompt).toBe(right);
          const a = answerShape(key, q);
          note("none", "", a);
          for (const [cue, v] of Object.entries(cues(key, q))) note(cue, v, a);
          (PART_WAY[key] ?? []).forEach((p, i) => note(`part ${i}`, p.cue(q), a));
          if (q.type === "multiple_choice")
            note("place", "", String(q.choices.findIndex((c) => c.key === q.answer)));
        }
        for (const [cue, m] of seen) {
          const part = /^part (\d)$/.exec(cue);
          const bound = part
            ? PART_WAY[key][Number(part[1])].atMost
            : SAME_ANSWER[key] + (key === "dec-further-story" && cue === "zeros" ? 0.15 : 0.08);
          expect(best(m), `${key}: ${cue}`).toBeLessThan(bound);
        }
      },
      60_000,
    );
  });

  // What each kind is for. A wrong idea never gives the right answer here, whatever the numbers.
  const ALWAYS = new Map<string, readonly Idea[]>([
    ["dec-count-right", WRONG_IDEAS.filter((i) => i !== "always picks the smaller")],
    ["dec-count-between", WRONG_IDEAS],
    ["dec-count-bigger", WRONG_IDEAS],
    ["dec-parcel-story", WRONG_IDEAS],
    ["dec-same-as", WRONG_IDEAS.filter((i) => i !== "always picks the smaller")],
    ["dec-digit-fits", ["always picks the smaller"]],
  ]);
  it.each([...ALWAYS])("%s: these wrong ideas are wrong every time", (key, ideas) => {
    for (const lang of [en, af])
      for (const [q, s] of draws(key, lang, 3000)) {
        for (const i of ideas)
          expect(answerWith(i, key, q, seededRng(s)), `${i}: ${q.prompt}`).not.toBe(q.answer);
        expect(answerWith("compares rightly", key, q, seededRng(s)), q.prompt).toBe(q.answer);
      }
  });

  it("of the later kinds without a story, two or more show every wrong idea", () => {
    // 3 later kinds are asked and 2 of 3 is a pass (RULES.retention); "show what you learnt" asks
    // 5 from them and wants 4 (RULES.recheck).
    const later = FILE.filter((f) => f.use === "recheck" && f.category !== "application");
    expect(later.map((f) => f.id).sort()).toEqual([
      "dec-count-bigger",
      "dec-digit-fits",
      "dec-same-as",
    ]);
    for (const i of WRONG_IDEAS)
      expect(later.filter((f) => ALWAYS.get(f.id)?.includes(i)).length, i).toBeGreaterThanOrEqual(
        2,
      );
    expect(later.some((f) => PLACE_VALUE_KINDS.includes(f.id))).toBe(false);
  });

  it("practice has kinds without a story in two categories, and the conceptual ones compare", () => {
    const practice = FILE.filter((f) => f.use === "practice" && f.category !== "application");
    expect(new Set(practice.map((f) => f.category))).toEqual(new Set(["conceptual", "procedural"]));
    for (const f of practice.filter((x) => x.category === "conceptual"))
      expect(ALWAYS.has(f.id), f.id).toBe(true);
  });

  it("learnt patterns are right about as often as guessing among the likely answers", () => {
    for (const key of COMPARING) {
      let right = 0;
      for (const [q, s] of draws(key, en, 5000))
        if (patternAnswer(key, q, seededRng(s)) === q.answer) right++;
      expect(right / 5000, key).toBeLessThan(SAME_ANSWER[key] + 0.06);
    }
  });

  it("story pairs: the sorts of pair in the shares asked", () => {
    const n = { sameTenths: 0, zeroAtEnd: 0, longerBigger: 0 };
    for (const [q] of draws("dec-pair-story", en)) {
      const [s, l] = q.prompt.match(/\d,\d+/g)!.sort((a, b) => a.length - b.length);
      expect([s.length, l.length], q.prompt).toEqual([3, 4]); // one place and two places
      const [a, b] = [decimalsIn(s)[0], decimalsIn(l)[0]];
      expect([a === b, s[0] === l[0], a >= 100, a < 600]).toEqual([false, true, true, true]);
      if (s[2] === l[2]) n.sameTenths++;
      if (l.endsWith("0")) n.zeroAtEnd++;
      if (b > a) n.longerBigger++;
    }
    expect(Math.abs(n.sameTenths / DRAWS - 0.3)).toBeLessThan(0.02);
    expect(Math.abs(n.zeroAtEnd / DRAWS - 0.2)).toBeLessThan(0.02);
    expect(Math.abs(n.longerBigger / DRAWS - 0.5)).toBeLessThan(0.02);
    expect(() =>
      generateAny(
        "dec-pair-story",
        { maxWhole: 5, sameTenths: 0.5, zeroAtEnd: 0.4 },
        seededRng(1),
        en,
      ),
    ).toThrow(/too often/);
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
