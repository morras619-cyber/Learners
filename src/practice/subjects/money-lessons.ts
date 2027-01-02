/**
 * EMS Grade 7: a small plan that must balance (DRAFT). The child sorts what comes in and what goes
 * out, adds, compares, and finds the one change that is enough; then a new plan alone. The second way
 * is without columns: blocks that must fit under a bar. One lesson about a learner's own month, one
 * about a stall, where too little is a loss and what is left is profit.
 */
import { rand, sum, type BarScene, type Entry, type SheetScene } from "./money";
import { pick } from "./pick";
import type { Lang, SubjectLesson } from "./types";
import { AF } from "./words-af";
import { EN } from "./words-en";

export type ItemName = keyof typeof EN.budget.items;
type Line = [ItemName, number];
export type BudgetOptions = {
  stall?: true;
  income: Line;
  /** What has to stay, two others, and the one that can be left out. */
  out: [Line, Line, Line, Line];
  /** Spending this much less on one of them (its place in `out`) is not enough. */
  less: [number, number];
  /** The order of the cards on the table, by place: 0 is the income. */
  table: number[];
  own: { income: [Line, Line]; out: [Line, Line, Line] };
  /** `extra` is a part of the income. */
  bar: { income: number; extra: Line; blocks: [Line, Line, Line]; instead: Line };
};

export function budgetLesson(lang: Lang, o: BudgetOptions): SubjectLesson {
  const w = (lang === "af" ? AF : EN).budget;
  const t = { ...w, ...(o.stall ? w.stall : w.month) };
  const entry = ([id, amount]: Line): Entry => ({ id, name: w.items[id], amount });

  const income = [entry(o.income)];
  const out = o.out.map(entry);
  const extra = out[3];
  const cards = o.table.map((i) => [...income, ...out][i]);
  const sheet = (totals: SheetScene["totals"], cut?: string): SheetScene => ({
    kind: "sheet",
    heads: w.heads,
    income,
    out,
    totals,
    ...(cut && { cut }),
  });
  const [comes, goes] = [sum(income), sum(out)];
  const short = goes - comes;
  const [where, saved] = o.less;

  const own: SheetScene = {
    kind: "sheet",
    heads: w.heads,
    income: o.own.income.map(entry),
    out: o.own.out.map(entry),
    totals: "none",
  };
  const [ownIn, ownOut] = [sum(own.income), sum(own.out)];
  const last = own.out[2];
  /** "R35 left over" or "R35 too little". */
  const result = (n: number) => (n > 0 ? t.left(rand(n)) : t.short(rand(-n)));

  const bar = (more: Partial<BarScene> = {}): BarScene => ({
    kind: "bar",
    head: w.heads[0],
    income: o.bar.income,
    blocks: o.bar.blocks.map(entry),
    ...more,
  });
  const blocks = bar().blocks;
  const mixed = o.table.filter((i) => i < 4).map((i) => [entry(o.bar.extra), ...blocks][i]);
  const smaller = [...blocks.slice(0, 2), entry(o.bar.instead)];
  const free = o.bar.income - sum(smaller);

  return {
    kind: "budget",
    prompt: t.prompt,
    answers: [],
    steps: [
      {
        ask: t.sort,
        scene: { kind: "cards", cards },
        do: {
          kind: "spots",
          right: income[0].id,
          spots: cards.map((c) => ({
            id: c.id,
            label: `${c.name}, ${rand(c.amount)}`,
            reply: c.id === income[0].id ? "" : t.goesOut(c.name),
          })),
        },
        say: t.sorted,
        after: sheet("none"),
        note: { always: t.madeUp },
      },
      {
        ask: t.add,
        scene: sheet("in"),
        do: pick(
          rand(goes),
          [
            { text: rand(goes - extra.amount), reply: t.addNo(extra.name) },
            { text: rand(comes), reply: t.addIn },
          ],
          o.table[1],
        ),
        say: t.added(out.map((e) => e.amount).join(" + "), rand(goes)),
        after: sheet("both"),
      },
      {
        ask: t.compare,
        scene: sheet("both"),
        do: pick(
          result(-short),
          [
            { text: result(short), reply: t.compareNo },
            { text: t.even, reply: t.evenNo(rand(comes), rand(goes)) },
          ],
          o.table[2],
        ),
        say: t.compared(`${goes} − ${comes} = ${short}`),
        after: sheet("both"),
      },
      {
        ask: t.change(out[0].name),
        scene: sheet("both"),
        do: pick(
          t.without(extra.name),
          [
            { text: t.less(rand(saved), out[where].name), reply: t.lessNo(rand(short - saved)) },
            { text: t.pretend(rand(short)), reply: t.pretendNo },
          ],
          o.table[3],
        ),
        say: t.changed(rand(extra.amount - short)),
        after: sheet("both", extra.id),
      },
      {
        ask: t.own,
        scene: own,
        do: pick(
          result(ownIn - ownOut),
          [
            { text: result(ownOut - ownIn), reply: t.ownTurned },
            { text: result(ownIn - ownOut + last.amount), reply: t.ownForgot(last.name) },
          ],
          o.table[4],
        ),
        say: t.ownYes(rand(ownIn), rand(ownOut)),
        after: { ...own, totals: "both" },
        note: { always: t.ownMadeUp },
        alone: true,
      },
      { ask: t.yours },
    ],
    another: [
      {
        ask: t.blocks,
        scene: { kind: "cards", cards: mixed },
        do: {
          kind: "spots",
          right: o.bar.extra[0],
          spots: mixed.map((c) => ({
            id: c.id,
            label: `${c.name}, ${rand(c.amount)}`,
            reply: c.id === o.bar.extra[0] ? "" : t.blocksNo(c.name),
          })),
        },
        say: t.blocksYes(rand(o.bar.income)),
        after: bar(),
        note: { always: t.madeUp },
      },
      {
        ask: t.bar,
        scene: bar(),
        do: {
          kind: "spots",
          right: blocks[2].id,
          spots: blocks.map((b) => ({
            id: b.id,
            label: `${b.name}, ${rand(b.amount)}`,
            reply: b === blocks[2] ? "" : t.barNo,
          })),
        },
        say: t.barYes(rand(o.bar.income), rand(sum(blocks))),
        after: bar(),
      },
      {
        ask: t.empty(blocks[2].name, smaller[2].name),
        scene: bar({ blocks: smaller, free: "ask" }),
        do: pick(
          t.spare,
          [
            { text: t.bill, reply: t.billNo },
            { text: t.grown, reply: t.grownNo },
          ],
          o.table[0],
        ),
        say: t.emptyYes(rand(free)),
        after: bar({ blocks: smaller, free: "shown" }),
      },
      { ask: t.yours },
    ],
  };
}
