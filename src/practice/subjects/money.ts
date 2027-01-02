/**
 * A small budget as data (DRAFT), Grade 7 EMS. All sums are worked out here, never written by hand.
 *
 * 2023/24 ATP Economic and Management Sciences Grade 7, page 2 (Term 2, weeks 7 and 8): "Definition of
 * a budget, income, expenditure" and "Definition of a business budget, income, and expenditure";
 * page 3 (Term 3): "Budget for Entrepreneur's Day". The plans, stalls and amounts are made up.
 */

/** One line of a plan, in rand. */
export type Entry = { id: string; name: string; amount: number };

/** Cards that still have to be sorted. */
export type CardsScene = { kind: "cards"; cards: Entry[] };
/** The plan: what comes in on the left, what goes out on the right. */
export type SheetScene = {
  kind: "sheet";
  heads: [string, string];
  income: Entry[];
  out: Entry[];
  /** Which totals are written down already; the others are a question mark. */
  totals: "none" | "in" | "both";
  /** This line is crossed out and no longer counts. */
  cut?: string;
};
/** One bar for the income, and the blocks that must fit under it. */
export type BarScene = {
  kind: "bar";
  head: string;
  income: number;
  blocks: Entry[];
  /** The empty piece at the end: asked about, or with its amount. */
  free?: "ask" | "shown";
};
export type MoneyScene = CardsScene | SheetScene | BarScene;

export const sum = (list: { amount: number }[]) => list.reduce((n, e) => n + e.amount, 0);
export const outOf = (s: SheetScene) => sum(s.out.filter((e) => e.id !== s.cut));
export const rand = (n: number) => `R${n}`;
/** Where each block starts and ends, in rand from the left. */
export const placesOf = (s: BarScene) =>
  s.blocks.map((b, i) => {
    const from = sum(s.blocks.slice(0, i));
    return { ...b, from, to: from + b.amount };
  });
