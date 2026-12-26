import { describe, expect, it } from "vitest";
import { cellEntries, LEVELS, makeCard, publicCard, type Card } from "./orders";

const SEEDS = 60;
const all: { grade: number; term: number; card: Card }[] = [];
for (let grade = 1; grade <= 7; grade++)
  for (let term = 1; term <= 4; term++)
    for (const entry of cellEntries(grade, term))
      for (let level = 0; level < LEVELS; level++)
        for (let seed = 1; seed <= SEEDS; seed++)
          all.push({ grade, term, card: makeCard(entry, grade, level, seed * 7919 + level) });

const rands = (s: string) => [...s.matchAll(/R(\d+)/g)].map((m) => Number(m[1]));
const ints = (s: string) => [...s.matchAll(/(\d+)/g)].map((m) => Number(m[1]));
const answerOf = (c: Card) => c.choices.find((x) => x.id === c.answerId)!.label.en;
const frac = (s: string) => {
  const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s) ?? /^(\d+)$/.exec(s);
  if (!m) return NaN;
  if (m.length === 2) return Number(m[1]);
  return (Number(m[1] ?? 0) * Number(m[3]) + Number(m[2])) / Number(m[3]);
};

describe("Pizza Shop orders: every grade and term", () => {
  it("has approved entries for all 28 grade and term cells", () => {
    for (let g = 1; g <= 7; g++)
      for (let t = 1; t <= 4; t++) expect(cellEntries(g, t).length).toBeGreaterThan(0);
  });

  it("each card has distinct choices and exactly one answer, in English and Afrikaans", () => {
    for (const { card } of all) {
      expect(card.choices.length).toBeGreaterThanOrEqual(2);
      expect(new Set(card.choices.map((c) => c.label.en)).size).toBe(card.choices.length);
      expect(new Set(card.choices.map((c) => c.label.af)).size).toBe(card.choices.length);
      expect(card.choices.filter((c) => c.id === card.answerId)).toHaveLength(1);
      for (const w of [card.prompt, card.solution, ...card.hints]) {
        expect(w.en.length).toBeGreaterThan(5);
        expect(w.af.length).toBeGreaterThan(5);
        expect(w.en).not.toMatch(/undefined|NaN|Infinity/);
        expect(w.af).not.toMatch(/undefined|NaN|Infinity/);
      }
    }
  });

  it("Grades 1-3 show no times, division or a/b symbols", () => {
    for (const { grade, card } of all) {
      if (grade > 3) continue;
      const text = [card.prompt, card.solution, ...card.hints, ...card.choices.map((c) => c.label)]
        .flatMap((w) => [w.en, w.af])
        .join(" ");
      expect(text).not.toMatch(/[×÷]|\d\/\d/);
    }
  });

  it("money stays within the game limits (R20 Grade 1, R99 Grades 2-3, R300 Grades 4-6)", () => {
    const limit = [0, 20, 99, 99, 300, 300, 300];
    for (const { grade, card } of all) {
      if (grade === 7) continue;
      const values = [...rands(card.prompt.en), ...card.choices.flatMap((c) => rands(c.label.en))];
      for (const v of values) expect(v).toBeLessThanOrEqual(limit[grade]);
    }
  });

  it("Grade 1 Term 2 uses coins only (R1, R2, R5), never the R10 note", () => {
    for (const { grade, term, card } of all) {
      if (grade !== 1 || term !== 2 || card.kind !== "price") continue;
      for (const v of rands(card.prompt.en)) expect([1, 2, 5]).toContain(v);
    }
  });

  it("Grade 7 rate: given total at most R720, answer at most R810", () => {
    for (const { card } of all.filter((x) => x.card.kind === "rate")) {
      const [given] = rands(card.prompt.en);
      expect(given).toBeLessThanOrEqual(720);
      expect(rands(answerOf(card))[0]).toBeLessThanOrEqual(810);
    }
  });

  it("answers recomputed independently from the English question", () => {
    for (const { card } of all) {
      const q = card.prompt.en;
      const a = answerOf(card);
      const n = ints(q);
      if (card.kind === "change") expect(rands(a)[0]).toBe(rands(q)[1] - rands(q)[0]);
      if (card.kind === "balance") expect(rands(a)[0]).toBe(rands(q)[0] + rands(q)[1]);
      if (card.kind === "price") expect(rands(a)[0]).toBe(rands(q)[0] + rands(q)[1]);
      if (card.kind === "count") expect(Number(a)).toBe(card.dots);
      if (card.kind === "share") expect(Number(a.replace("R", "")) * n[0]).toBe(n[1]);
      if (card.kind === "rate") expect(rands(a)[0]).toBe((rands(q)[0] / n[0]) * n[2]);
      if (card.kind === "discountAmount") expect(rands(a)[0]).toBe((rands(q)[0] * n[1]) / 100);
      if (card.kind === "discountFinal")
        expect(rands(a)[0]).toBe(rands(q)[0] - (rands(q)[0] * n[1]) / 100);
      if (card.kind === "toPercent")
        expect(Number(a.replace("%", ""))).toBeCloseTo((n[0] / n[1]) * 100, 9);
      if (card.kind === "portion" && /\d+\/\d+/.test(q))
        expect(Number(a)).toBe((n[0] * n[1]) / n[2]);
      if (card.kind === "slicePrice" && /One slice costs/.test(q))
        expect(rands(a)[0]).toBe(rands(q)[0] * n[1]);
      if (card.kind === "slicePrice" && /How much does one/.test(q))
        expect(rands(a)[0] * n[0]).toBe(rands(q)[0]);
      const sum = /\((\S+(?: \d+\/\d+)?) ([+−]) (\S+(?: \d+\/\d+)?)\)$/.exec(q);
      if (sum && /Add|Subtract|mixed/i.test(card.kind)) {
        const x = frac(sum[1]);
        const y = frac(sum[3]);
        expect(frac(a)).toBeCloseTo(sum[2] === "+" ? x + y : x - y, 9);
      }
      if (card.kind === "compare") {
        const [p, r] = [...q.matchAll(/(\d+)\/(\d+)/g)].map((m) => Number(m[1]) / Number(m[2]));
        expect(frac(a)).toBe(Math.max(p, r));
      }
      if (card.kind === "multiplyFraction") {
        const [b, x] = [...q.matchAll(/(\d+)\/(\d+)/g)].map((m) => Number(m[1]) / Number(m[2]));
        expect(frac(a)).toBeCloseTo(b * x, 9);
      }
      if (card.kind === "decimal") {
        const v = [...q.matchAll(/(\d+(?:\.\d+)?)/g)].map((m) => Number(m[1]));
        expect(Number(a.replace(" kg", ""))).toBeCloseTo(
          /left/.test(q) ? v[0] - v[1] : v[0] + v[1],
          9,
        );
      }
    }
  });

  it("the game's view of a card holds no answer, hint or solution", () => {
    const v = JSON.stringify(publicCard(all[0].card));
    expect(v).not.toMatch(/answerId|hints|solution/);
  });

  it("blocked forms never appear", () => {
    const codes = new Set(all.map((x) => x.card.objectiveCode));
    for (const blocked of ["G7-T1-03-08", "G5-T2-03-07", "G6-T2-05-05", "G6-T2-06-08"])
      expect(codes.has(blocked)).toBe(false);
    for (const { grade, card } of all)
      if (grade === 2) expect(card.prompt.en).not.toMatch(/quarter|4 equal slices/);
    for (const { card } of all)
      if (
        ["G7-T1-01-06", "G7-T1-03-06"].includes(card.objectiveCode) &&
        card.kind !== "discountFinal"
      )
        expect(card.evidence).toBe(false);
  });
});
