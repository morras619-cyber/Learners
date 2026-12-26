/**
 * Founder, 18 December 2026: "Everything should align and actually make sense." Every card's
 * kitchen order is run through the real game's own pricing and pizza rules (from the immutable
 * game ZIP) with each grade's own profile, and checked against the numbers in the question.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { cellEntries, kitchenTarget, LEVELS, makeCard, mapEntries, type Card } from "./orders";

const require = createRequire(import.meta.url);
const { linkKitchen } = require("../../../scripts/pizza-preview/connected.js");
const ZIP = join(
  process.cwd(),
  "mobile/assets/games/pizza-shop/Wraggies-Pizza-Shop-V2-integration.zip",
);

type Game = {
  Rules: {
    compile: (b: unknown, g: unknown, t: number, n: number) => Profile;
    quote: (...a: number[]) => { gross: number; due: number };
  };
  F: {
    reduce: (n: number, d: number) => [number, number];
    target: (row: unknown, n: number) => number;
  };
  base: unknown;
  grades: unknown[];
};
type Profile = {
  slices: number[];
  prices: number[];
  fractions: string;
  ingredients: number[];
  timer: { seconds: number };
  payments: number[];
  change: boolean;
};
let game: Game;

beforeAll(() => {
  const dir = mkdtempSync(join(tmpdir(), "pizza-kitchen-"));
  execFileSync("python3", [
    "-I",
    "-c",
    "import sys,zipfile;zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])",
    ZIP,
    dir,
  ]);
  game = {
    Rules: require(join(dir, "src/rules.js")),
    F: require(join(dir, "src/fractions.js")),
    base: require(join(dir, "profiles/base.json")),
    grades: [1, 2, 3, 4, 5, 6, 7].map((g) => require(join(dir, `profiles/grade${g}.json`))),
  };
});

const SEEDS = 40;
function cards() {
  const out: { grade: number; term: number; card: Card }[] = [];
  for (let grade = 1; grade <= 7; grade++)
    for (let term = 1; term <= 4; term++)
      for (const entry of cellEntries(grade, term))
        for (let level = 0; level < LEVELS; level++)
          for (let seed = 1; seed <= SEEDS; seed++)
            out.push({ grade, term, card: makeCard(entry, grade, level, seed * 104729 + level) });
  return out;
}
const all = cards();
const rands = (s: string) => [...s.matchAll(/R(\d+)/g)].map((m) => Number(m[1]));
const ints = (s: string) => [...s.matchAll(/(\d+)/g)].map((m) => Number(m[1]));
const fracs = (s: string) =>
  [...s.matchAll(/(\d+)\/(\d+)/g)].map((m) => Number(m[1]) / Number(m[2]));
const answerOf = (c: Card) => c.choices.find((x) => x.id === c.answerId)!.label.en;
const asFrac = (s: string) => (s.includes("/") ? fracs(s)[0] : Number(s));

function made(grade: number, term: number, card: Card) {
  const c = game.Rules.compile(game.base, game.grades[grade - 1], term, grade);
  const before = { customer: 0, price: c.prices[0] };
  const { order, slices } = linkKitchen(card.kitchen, c, before, game.Rules.quote, game.F.reduce);
  return { c, order, slices };
}
/** How much of the pizza each topping row covers, as the game itself counts it. */
const covers = (order: { n: number; pizzas: { rows: unknown[] }[] }) =>
  order.pizzas[0].rows.map((row) => game.F.target(row, order.n) / order.n);

describe("Pizza Shop: the kitchen order matches the question", () => {
  it("kilograms, fractions of fractions, mixed numbers and odd slices stay out of the game", () => {
    for (let g = 1; g <= 7; g++)
      for (let t = 1; t <= 4; t++) {
        expect(cellEntries(g, t).length).toBeGreaterThan(0);
        for (const e of cellEntries(g, t))
          expect(["decimal", "multiplyFraction", "mixed"]).not.toContain(e.kind);
        expect(mapEntries(g, t).length).toBeGreaterThanOrEqual(cellEntries(g, t).length);
      }
  });

  it("every order is one the game can make: even slices up to 12, its own toppings, 1-3 pizzas", () => {
    for (const { grade, term, card } of all) {
      const { c, order } = made(grade, term, card);
      expect(order.n % 2, card.prompt.en).toBe(0);
      expect(order.n).toBeGreaterThanOrEqual(2);
      expect(order.n).toBeLessThanOrEqual(12);
      expect(order.quantity).toBeGreaterThanOrEqual(1);
      expect(order.quantity).toBeLessThanOrEqual(3);
      expect(order.pizzas).toHaveLength(order.quantity);
      for (const pie of order.pizzas)
        for (const row of pie.rows) {
          expect(c.ingredients).toContain(row.id);
          const on = game.F.target(row, order.n);
          expect(Number.isInteger(on)).toBe(true);
          expect(on).toBeGreaterThan(0);
        }
      for (const pie of order.pizzas)
        expect(
          pie.rows.reduce((a: number, row: unknown) => a + game.F.target(row, order.n), 0),
        ).toBeLessThanOrEqual(order.n);
      expect(Number.isSafeInteger(order.due)).toBe(true);
      expect(order.paid).toBeGreaterThanOrEqual(order.due);
    }
  });

  it("the till asks for the question's own money", () => {
    for (const { grade, term, card } of all) {
      const { c, order } = made(grade, term, card);
      const q = card.prompt.en;
      const a = rands(answerOf(card))[0];
      const R = rands(q);
      const n = ints(q);
      const due = order.due / 100;
      const back = (order.paid - order.due) / 100;
      switch (card.kind) {
        case "price":
          expect(due, q).toBe(a);
          break;
        case "change":
          expect(due, q).toBe(R[0]);
          expect(back, q).toBe(a);
          break;
        case "balance":
          expect(due, q).toBe(R[1]);
          break;
        case "slicePrice":
          // "k slices cost R total": the order is k slices; the till asks R total.
          expect(order.take, q).toBe(/One slice/.test(q) ? n[1] : n[0]);
          expect(due, q).toBe(/One slice/.test(q) ? a : R[0]);
          expect(order.price / 100 / order.n, q).toBe(/One slice/.test(q) ? R[0] : a);
          break;
        case "share":
          if (/R\d/.test(q)) expect(due, q).toBe(R[0]);
          break;
        case "discountAmount":
          expect(order.gross / 100, q).toBe(R[0]);
          expect(order.discount, q).toBe(n[1]);
          expect(due, q).toBe(R[0] - a);
          break;
        case "discountFinal":
          expect(order.gross / 100, q).toBe(R[0]);
          expect(due, q).toBe(a);
          break;
        case "rate":
          expect(order.quantity, q).toBe(n[2]);
          expect(due, q).toBe(a);
          break;
        default:
          // No money in the question: the grade's usual price.
          expect(rands(q)).toHaveLength(0);
      }
      // The customer pays with a note and the child gives change (grades with change only).
      if (card.kind !== "change") {
        if (c.change) {
          expect(back, q).toBeGreaterThan(0);
          expect(
            c.payments.includes(order.paid) || order.paid % 10000 === 0,
            `${q} paid ${order.paid}`,
          ).toBe(true);
          expect(c.payments.filter((x) => x > order.due && x < order.paid)).toHaveLength(0);
        } else expect(back, q).toBe(0);
      }
      if (grade <= 6)
        expect(order.price / 100).toBeLessThanOrEqual([0, 20, 99, 99, 300, 300, 300][grade]);
    }
  });

  it("the pizza shows the question's own fractions and slices", () => {
    for (const { grade, term, card } of all) {
      const { order } = made(grade, term, card);
      const q = card.prompt.en;
      const a = answerOf(card);
      const n = ints(q);
      const on = covers(order);
      switch (card.kind) {
        case "unit":
        case "nonunit":
          // "The pizza is cut into d equal slices. k slices have ..."
          expect(order.n, q).toBe(n[0]);
          expect(on[0] * order.n, q).toBe(n.length > 1 ? n[1] : 1);
          break;
        case "equivalent":
          expect(order.n, q).toBe(Number(q.match(/cut into (\d+)/)![1]));
          expect(Math.round(on[0] * order.n), q).toBe(Number(a));
          break;
        case "portion":
        case "toPercent": {
          const f = /\d+\/\d+/.test(q) ? fracs(q)[0] : null;
          if (f !== null) expect(on[0], q).toBeCloseTo(f, 9);
          break;
        }
        case "compare":
          expect(on[0], q).toBeCloseTo(asFrac(a), 9);
          break;
        case "likeAdd":
        case "relatedAdd":
        case "unrelatedAdd": {
          const [x, y] = fracs(q.replace(/\(.*\)$/, ""));
          expect(on[0], q).toBeCloseTo(x, 9);
          expect(on[1], q).toBeCloseTo(y, 9);
          expect(on[0] + on[1], q).toBeCloseTo(asFrac(a), 9);
          break;
        }
        case "fractionSubtract":
        case "relatedSubtract":
        case "unrelatedSubtract":
          expect(on[0], q).toBeCloseTo(asFrac(a), 9);
          break;
        case "shareFraction":
          // One friend's share: one slice from each pizza.
          expect(order.n, q).toBe(n[1]);
          expect(order.take / order.n, q).toBeCloseTo(asFrac(a), 9);
          break;
        default:
          expect(order.take).toBe(/slices cost/.test(q) ? order.take : order.n);
      }
    }
  });

  it("maths in the kitchen: the server expects exactly what the game itself checks", () => {
    const seen = new Set<string>();
    for (const { grade, term, card } of all) {
      const step = card.kitchen.step ?? null;
      const target = kitchenTarget(card.kitchen);
      if (!step) {
        expect(target).toBeNull();
        continue;
      }
      seen.add(step);
      const { order } = made(grade, term, card);
      const q = card.prompt.en;
      if (step === "topping") {
        // Grades 1-3 see pictures on the ticket, so their fraction orders keep the card.
        expect(grade, q).toBeGreaterThanOrEqual(4);
        expect(game.F.target(order.pizzas[0].rows[0], order.n), q).toBe(target);
        expect(order.pizzas[0].rows, q).toHaveLength(1);
        if (card.kind === "equivalent") expect(target, q).toBe(Number(answerOf(card)));
        else expect(target, q).toBe(ints(q).length > 1 ? ints(q)[1] : 1);
      } else if (step === "price") {
        expect(grade, q).toBeGreaterThanOrEqual(4);
        expect(target, q).toBe(order.due);
        expect(target! / 100, q).toBe(rands(answerOf(card))[0]);
      } else {
        expect(card.kind).toBe("change");
        expect(target, q).toBe(order.paid - order.due);
        expect(target! / 100, q).toBe(rands(answerOf(card))[0]);
      }
    }
    expect([...seen].sort()).toEqual(["change", "price", "topping"]);
  });

  it("the cutting board offers the order's own slices", () => {
    for (const { grade, term, card } of all) {
      const { order, slices } = made(grade, term, card);
      expect(slices).toContain(order.n);
    }
  });
});
