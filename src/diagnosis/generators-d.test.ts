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
  COMPARISONS,
  PLACE_VALUE_KINDS,
  said,
  UNKNOWN_IDEAS,
  WRONG_IDEAS,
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
  "dec-sign": { maxWhole: 5 },
  "dec-signs-line": { maxWhole: 5 },
  "dec-four-in-order": { maxWhole: 5 },
  "dec-right-less": { maxWhole: 5 },
  "dec-right-more": { maxWhole: 5 },
  "dec-right-two": { maxWhole: 5 },
  "dec-digit-place": {},
  "dec-pair-story": { maxWhole: 5, sameTenths: 0.3, zeroAtEnd: 0.2 },
  "dec-further-story": { maxWhole: 3 },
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
  if (q.type !== "multiple_choice") throw new Error("a tap question expected");
  const only = (ok: (c: { key: string; label: string }) => boolean) => {
    const right = q.choices.filter(ok);
    expect(right, q.prompt).toHaveLength(1);
    return right[0].label;
  };
  const isSo = (line: string) => {
    const n = decimalsIn(line);
    const signs = line.match(/[<=>]/g)!;
    expect(signs).toHaveLength(n.length - 1);
    return signs.every((x, i) =>
      x === "=" ? n[i] === n[i + 1] : x === "<" ? n[i] < n[i + 1] : n[i] > n[i + 1],
    );
  };
  switch (key) {
    case "dec-sign":
      return only((c) => isSo(q.prompt.split("\n")[0].replace("□", c.label)));
    case "dec-signs-line":
    case "dec-four-in-order":
      return only((c) => isSo(c.label));
    case "dec-right-less":
    case "dec-right-more":
    case "dec-right-two": {
      const two = said(q).map((x) => isSo(`${x.a} ${x.sign} ${x.b}`));
      const place = two[0] ? (two[1] ? 2 : 0) : two[1] ? 1 : 3;
      return q.choices[place].label;
    }
    case "dec-pair-story":
    case "dec-further-story": {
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
  "dec-sign",
  "dec-signs-line",
  "dec-four-in-order",
  "dec-right-less",
  "dec-right-more",
  "dec-right-two",
  "dec-pair-story",
  "dec-further-story",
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
    case "dec-digit-value":
    case "dec-digit-place": {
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
      // Enough different questions to be worth asking. dec-right-more is always "both": it looks
      // the same as dec-right-less, which never is.
      const least = /compare-story|dec-sign$|dec-right/.test(key) ? 1 : 5;
      expect(key === "dec-right-more" ? 2 : answers.size).toBeGreaterThan(least);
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

type Tap = Extract<DxQuestion, { type: "multiple_choice" }>;
const texts = (s: string): string[] => s.match(/\d+,\d+/g) ?? [];
const zero = (x: string) => /,\d0$/.test(x);
const long = (x: string) => x.split(",")[1].length === 2;
const tenth = (x: string) => Number(x.split(",")[1][0]);

/** What can be seen without comparing: signs, words, lengths, zeros at the end, places. */
function cues(key: string, q: Tap): Record<string, unknown> {
  switch (key) {
    case "dec-right-less":
    case "dec-right-more":
    case "dec-right-two": {
      const two = said(q);
      return {
        words: /\./.test(q.prompt),
        signs: two.map((x) => x.sign),
        zeroFirst: zero(two[0].a),
        sameWhole: two[0].a[0] === two[1].a[0],
        wholes: two.map((x) => x.a[0]),
        lastDigits: two.map((x) => [x.a, x.b].find((t) => !zero(t) && long(t))?.at(-1)),
      };
    }
    case "dec-sign":
      return { longFirst: long(texts(q.prompt)[0]), whole: q.prompt[0] };
    case "dec-pair-story":
      return {
        longFirst: long(texts(q.prompt)[0]),
        zeroAt: texts(q.prompt).findIndex(zero),
        story: /kg|litres|liter| m /.exec(q.prompt)![0],
      };
    case "dec-further-story":
      return { zeros: texts(q.prompt).filter(zero).length };
    default:
      return {};
  }
}
/** What is answered, without the names of a story. */
const answerShape = (key: string, q: Tap) =>
  key === "dec-pair-story" ? (q.prompt.startsWith(q.answer) ? "first" : "second") : q.answer;

/** The best a child can do with a cue: always the answer that goes with it most often. */
function best(seen: Map<string, Map<string, number>>): number {
  const all = [...seen.values()].map((m) => [...m.values()]);
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  return sum(all.map((xs) => Math.max(...xs))) / sum(all.map(sum));
}
/** How often the best use of each cue gives the right answer, over draws of these kinds. */
function measure(keys: string[], lang: typeof en) {
  const seen = new Map<string, Map<string, Map<string, number>>>();
  const note = (cue: string, v: unknown, a: string) => {
    const c = seen.get(cue) ?? seen.set(cue, new Map()).get(cue)!;
    const m = c.get(String(v)) ?? c.set(String(v), new Map()).get(String(v))!;
    m.set(a, (m.get(a) ?? 0) + 1);
  };
  for (const key of keys)
    for (const [q] of draws(key, lang)) {
      if (q.type !== "multiple_choice") throw new Error("a tap question expected");
      expect(label(q), q.prompt).toBe(comparing(key, q));
      const a = answerShape(key, q);
      note("none", "", a);
      for (const [cue, v] of Object.entries(cues(key, q))) note(cue, v, a);
      note("place", "", String(q.choices.findIndex((c) => c.key === q.answer)));
    }
  return new Map([...seen].map(([cue, m]) => [cue, best(m)]));
}
const LANGS = [
  ["en", en],
  ["af", af],
] as const;

describe("what the decimals check-up can notice (1 January 2027)", () => {
  // Half is the floor: of a pair that is not the same, one number is bigger.
  it.each(LANGS)("%s: later kinds: no cue does clearly better than one guess in two", (_, lang) => {
    // The two kinds with 0,5 and 0,50 look the same, so a child cannot know which one it has.
    for (const [cue, p] of measure(["dec-right-less", "dec-right-more"], lang))
      expect(p, cue).toBeLessThan(0.55);
    for (const [cue, p] of measure(["dec-right-two"], lang)) expect(p, cue).toBeLessThan(0.55);
  });

  it.each(LANGS)("%s: practice and stories: what a cue alone gives", (_, lang) => {
    const atMost: Record<string, number> = {
      "dec-sign": 0.4,
      "dec-pair-story": 0.55,
      "dec-further-story": 0.3,
    };
    for (const [key, bound] of Object.entries(atMost))
      for (const [cue, p] of measure([key], lang))
        expect(p, `${key}: ${cue}`).toBeLessThan(
          key === "dec-further-story" && cue === "zeros" ? 0.42 : bound,
        );
    for (const key of ["dec-signs-line", "dec-four-in-order"])
      expect(measure([key], lang).get("place"), key).toBeLessThan(0.3);
  });

  it("practice lines: no line stands out among the four", () => {
    // Strategies that hold the lines against each other, and the rule "a zero at the end is the
    // same number" with a guess for the rest.
    const parts = (l: string) => {
      const t = texts(l);
      const signs = l.match(/[<=>]/g)!;
      return signs.map((x, i) => `${t[i]} ${x} ${t[i + 1]}`);
    };
    for (const key of ["dec-signs-line", "dec-four-in-order"]) {
      let [shared, pattern] = [0, 0];
      for (const [q, s] of draws(key, en)) {
        if (q.type !== "multiple_choice") throw new Error("a tap question expected");
        const like = (l: string) =>
          q.choices.reduce(
            (n, c) => n + parts(c.label).filter((x) => parts(l).includes(x)).length,
            0,
          );
        const score = q.choices.map((c) => like(c.label));
        const top = q.choices.filter((_, i) => score[i] === Math.max(...score));
        if (top.some((c) => c.key === q.answer)) shared += 1 / top.length;
        if (patternAnswer(key, q, seededRng(s)) === q.answer) pattern++;
      }
      expect(shared / DRAWS, `${key}: most like the others`).toBeLessThan(0.55);
      expect(pattern / DRAWS, `${key}: twins known, then a guess`).toBeLessThan(0.55);
    }
  });

  /**
   * The three sorts of pair, and the two in each later kind. It is this, not a list of wrong ideas,
   * that makes the check hold: whoever is always wrong about one sort is wrong on two kinds of
   * three, so 2 of 3 and 4 of 5 (RULES.retention, RULES.recheck) are out of reach.
   */
  const LATER: Record<string, string[]> = {
    "dec-right-less": ["twins", "less"],
    "dec-right-more": ["twins", "more"],
    "dec-right-two": ["less", "more"],
  };
  const sortOf = (a: string, b: string) => {
    const [s, l] = long(a) ? [b, a] : [a, b];
    expect([long(s), long(l), s.split(",")[0] === l.split(",")[0]]).toEqual([false, true, true]);
    if (zero(l)) return tenth(l) === tenth(s) ? "twins" : "another";
    return tenth(l) === tenth(s) ? "more" : tenth(l) < tenth(s) ? "less" : "another";
  };

  it("the later kinds: no stories, two comparisons each, every sort of pair in two of three", () => {
    const later = FILE.filter((f) => f.use === "recheck");
    expect(later.map((f) => f.id).sort()).toEqual(Object.keys(LATER).sort());
    expect(later.some((f) => f.category === "application")).toBe(false);
    for (const [key, sorts] of Object.entries(LATER)) {
      expect(COMPARISONS[key]).toBe(2);
      for (const lang of [en, af])
        for (const [q] of draws(key, lang, 5000)) {
          const two = said(q as Tap);
          expect(two.map((x) => sortOf(x.a, x.b)).sort(), q.prompt).toEqual([...sorts].sort());
        }
    }
  });

  it("a wrong judgement of either pair, whichever way, makes the answer wrong", () => {
    // Every wrong judgement (less, same, more) of one pair, with the other judged rightly or
    // wrongly. Left out: "0,45 is the same as 0,5". It is not caught on its own.
    for (const key of Object.keys(LATER))
      for (const [q] of draws(key, en, 3000)) {
        const two = said(q as Tap).map((x) => {
          const [a, b] = [parseDecimal(x.a)!, parseDecimal(x.b)!];
          const so = a === b ? "=" : a < b ? "<" : ">";
          const wrong = ["<", "=", ">"].filter(
            (j) => j !== so && !(j === "=" && sortOf(x.a, x.b) === "less"),
          );
          // What the child would say of the sentence, for each way of being wrong about the pair.
          return { right: so === x.sign, wrong: wrong.map((j) => j === x.sign) };
        });
        for (const x of two)
          expect(
            x.wrong.every((w) => w !== x.right),
            `${key}: ${q.prompt}`,
          ).toBe(true);
      }
  });

  const ideas = [...WRONG_IDEAS, ...UNKNOWN_IDEAS];
  it.each(ideas)("%s: wrong every time on at least two of the three later kinds", (idea) => {
    const always = Object.keys(LATER).filter((key) => {
      for (const lang of [en, af])
        for (const [q, s] of draws(key, lang, 2000)) {
          expect(answerWith("compares rightly", key, q, seededRng(s)), q.prompt).toBe(q.answer);
          if (answerWith(idea, key, q, seededRng(s)) === q.answer) return false;
        }
      return true;
    });
    expect(always.length).toBeGreaterThanOrEqual(2);
  });

  it("practice has kinds without a story in two categories; each category also compares", () => {
    const practice = FILE.filter((f) => f.use === "practice" && f.category !== "application");
    for (const c of ["conceptual", "procedural"])
      expect(
        practice.some((f) => f.category === c && !PLACE_VALUE_KINDS.includes(f.id)),
        c,
      ).toBe(true);
  });

  it("dec-sign: the three sorts of pair in equal shares", () => {
    const n: Record<string, number> = {};
    for (const [q] of draws("dec-sign", en)) {
      const [a, b] = texts(q.prompt);
      const sort = sortOf(a, b);
      n[sort] = (n[sort] ?? 0) + 1;
    }
    expect(Object.keys(n).sort()).toEqual(["less", "more", "twins"]);
    for (const x of Object.values(n)) expect(Math.abs(x / DRAWS - 1 / 3)).toBeLessThan(0.02);
  });

  it("dec-four-in-order asks which line is right, not which goes from smallest to biggest", () => {
    // "3,38 < 3,60 < 3,6 < 3,65" also goes from smallest to biggest; only its sign is wrong.
    for (const [lang, words] of [
      [en, "Which line is right?"],
      [af, "Watter reël is reg?"],
    ] as const)
      for (const [q] of draws("dec-four-in-order", lang, 200)) expect(q.prompt).toBe(words);
    const old = generateAny("dec-order", PARAMS["dec-order"], seededRng(1), en);
    expect(old.prompt).toBe("Which list goes from smallest to biggest?");
  });

  it("KNOWN LIMIT: two ways to pass the later kinds without comparing rightly", () => {
    // 1. "It is right when both numbers start the same": nothing is compared.
    for (const key of Object.keys(LATER))
      for (const [q] of draws(key, en, 2000)) {
        const two = said(q as Tap);
        const [p, r] = two.map((x) => tenth(x.a) === tenth(x.b));
        expect(p ? (r ? "both" : "first") : r ? "second" : "neither").toBe(q.answer);
        // 2. "Other tenths: the shorter is bigger" (0,3 > 0,45): no later pair has that.
        for (const x of two) expect(sortOf(x.a, x.b), q.prompt).not.toBe("another");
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
