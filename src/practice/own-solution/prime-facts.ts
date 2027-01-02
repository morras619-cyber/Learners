/** What both ways of the prime factors solution use: the primes, the sums and the board. */
import type { OwnSolutionMessages } from "@/i18n/own-solution-en";
import { drawn, text, type Drawn, type Part } from "../how-to/draw";
import { f } from "../how-to/kit";
import { primesOf } from "../how-to/prime-tree";

export type Said = OwnSolutionMessages["primes"];
/** Enough to test every number up to 1 368: 37 × 37 = 1 369. */
export const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37];
export const times = (a: number, b: number) => `${f(a)} × ${f(b)} = ${f(a * b)}`;
export const shared = (a: number, b: number) => `${f(a)} ÷ ${f(b)} = ${f(a / b)}`;
export const product = (ps: number[]) => ps.map(f).join(" × ");
/** The size at which a line of text stays inside the drawing. */
const fitting = (t: string, most: number) => Math.min(most, Math.floor(310 / (t.length * 0.56)));

/** A long list goes over two lines: 10 primes on one would be too small to read. */
export function halved(t: string): string[] {
  if (t.length <= 32) return [t];
  const cut = t.indexOf(", ", t.length / 2) + 1;
  if (!cut) return [t];
  return [t.slice(0, cut), t.slice(cut + 1)];
}

/** Lines of text under each other: a heading, the lines that matter now, and a softer last one. */
export function board(
  alt: (rows: string) => string,
  rows: string[],
  more: { head?: string; foot?: string[]; one?: boolean } = {},
): Drawn {
  const { head, foot = [], one } = more;
  const all = [head, ...rows, ...foot].filter((t): t is string => !!t);
  const two = rows.length > 4 && !one;
  const parts: Part[] = [];
  let y = 22;
  if (head) {
    parts.push(text([170, y], head, 32));
    y += 44;
  }
  rows.forEach((t, i) => {
    const size = two ? 21 : fitting(t, 25);
    parts.push(text([two ? (i % 2 ? 255 : 85) : 170, y], t, size));
    if (!two || i % 2 || i === rows.length - 1) y += 38;
  });
  for (const t of foot.flatMap(halved)) {
    parts.push(text([170, y], t, fitting(t, 19), { ink: "soft" }));
    y += 28;
  }
  return drawn(y - 12, alt(all.join("; ")), parts);
}

/** "7 × 19 = 133, and 6 left over". */
export const over = (w: Said, x: number, p: number) =>
  w.over(times(p, Math.floor(x / p)), f(x % p));

/**
 * The numbers below `next` that are not prime, each made from smaller primes: why nobody has to test
 * them. As many as the board can hold.
 */
export function composites(next: number) {
  const all = Array.from({ length: next - 2 }, (_, i) => i + 2)
    .map((x) => ({ x, ps: primesOf(x) }))
    .filter(({ ps }) => ps.length > 1);
  const lines = all.slice(0, 6).map(({ x, ps }) => `${f(x)} = ${product(ps)}`);
  return { lines, more: all.length > lines.length };
}
