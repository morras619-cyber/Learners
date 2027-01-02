/**
 * The second way: what a prime number IS. Tiles in full rows show that 12 is not prime and that 7
 * is; then the child's own number in rows, down to the last number. It gives its own reasons and
 * needs nothing from the first way. Only the last number is proved; small primes are on the list.
 */
import type { DoStep } from "../how-to/act";
import { box, drawn, text, type Drawn, type Ink, type Part } from "../how-to/draw";
import { f } from "../how-to/kit";
import { show } from "../how-to/kit-3";
import { board, composites, halved, product, PRIMES, times, type Said } from "./prime-facts";

/** "69 × 2 = 138, and 1 left over": 69 rows of 2. */
const fullRows = (w: Said, x: number, each: number) =>
  w.over(times(Math.floor(x / each), each), f(x % each));

const TILE = 21;
/** Tiles in full rows; `loose` more in a row that is not full, in another colour. */
const tiles = (x: number, y: number, rows: number, wide: number, loose = 0): Part[] => {
  const one = (ink: Ink, row: number, i: number) =>
    box(ink, x + i * (TILE + 2), y + row * (TILE + 2), TILE, TILE);
  return [
    ...Array.from({ length: rows * wide }, (_, i) => one("a", Math.floor(i / wide), i % wide)),
    ...Array.from({ length: loose }, (_, i) => one("b", rows, i)),
  ];
};

const twelve = (w: Said): Drawn =>
  drawn(112, w.altTwelve, [
    ...tiles(14, 8, 2, 6),
    text([82, 92], "2 × 6 = 12", 22),
    ...tiles(214, 8, 3, 4),
    text([259, 96], "3 × 4 = 12", 22),
  ]);

/** With the list of primes that the child may take as known: as far as this number needs. */
function seven(w: Said, known: number[]): Drawn {
  const list = halved(w.primesLike(known.map(f).join(", ")));
  const end = 138 + list.length * 26;
  return drawn(end + 12, w.altSeven, [
    ...tiles(20, 8, 1, 7),
    text([262, 20], "1 × 7 = 7", 22),
    ...tiles(66, 50, 2, 3, 1),
    text([244, 74], times(2, 3), 22),
    text([244, 104], w.left("1"), 20),
    ...list.map((t, i) => text([170, 138 + i * 26], t, 17, { ink: "soft" })),
    text([170, end], w.rowsOfOne, 18, { ink: "soft" }),
  ]);
}

/** The same tiles, turned: every long row becomes a short one. */
const turnedTiles = (w: Said): Drawn =>
  drawn(118, w.altTurned, [
    ...tiles(50, 18, 2, 3),
    ...tiles(222, 8, 3, 2),
    text([170, 100], "2 × 3 = 3 × 2", 24),
  ]);

/** Long rows as bars, each with how many tiles are in it; at most three are drawn. */
function bars(n: number, rows: number, w: Said, foot?: string): Drawn {
  const some = Math.min(rows, 3);
  const parts: Part[] = [];
  for (let i = 0; i < some; i++) {
    parts.push(box("a", 30, 8 + i * 38, 280, 32));
    parts.push(text([170, 25 + i * 38], f(n / rows), 22));
  }
  let y = 8 + some * 38 + 12;
  if (rows > some) {
    parts.push(text([170, y], "...", 24));
    y += 26;
  }
  parts.push(text([170, y + 6], w.rowsOf(f(rows), f(n / rows)), 22));
  if (foot) {
    y += 30;
    parts.push(text([170, y + 6], foot, 18, { ink: "soft" }));
  }
  return drawn(y + 26, w.altBars(f(rows), f(n / rows)), parts);
}

export function tileSteps(n: number, primes: number[], w: Said): DoStep[] {
  const last = primes.at(-1)!;
  const rows = (lines: string[], more = {}) => board(w.altRows, lines, more);
  const answer = `${f(n)} = ${product(primes)}`;
  const p = primes[0];
  const before = primes.slice(0, -1);
  const fromList = w.fromList([...new Set(before)].map(f).join(", "));
  const two = primes.length === 2;
  const steps = [
    show(w.tiles12, twelve(w)),
    show(
      w.tiles7,
      seven(
        w,
        PRIMES.filter((x) => x <= Math.max(11, ...before)),
      ),
    ),
    show(
      w.ownRows(f(n), f(p), f(n / p), `${f(n)} = ${f(p)} × ${f(n / p)}`),
      bars(n, p, w, two ? fromList : undefined),
    ),
  ];
  if (!two) {
    const lines: string[] = [];
    let now = n / p;
    for (const q of primes.slice(1, -1)) {
      lines.push(`${f(now)} = ${f(q)} × ${f(now / q)}`);
      now /= q;
    }
    steps.push(show(w.rowsAgain(f(n / p), f(last)), rows(lines, { foot: [fromList] })));
  }

  const small = Array.from({ length: last - 2 }, (_, i) => i + 2);
  if (last === 2) steps.push(show(w.oneRow(f(2), answer), rows(["2 = 1 × 2", answer])));
  else if (last <= 7)
    steps.push(
      show(
        w.lastSmall(f(last), small.map(f), answer),
        rows(
          small.slice(0, 3).map((x) => fullRows(w, last, x)),
          { head: f(last) },
        ),
      ),
    );
  else {
    const tests = PRIMES.filter((x) => x * x <= last);
    const next = PRIMES[tests.length];
    // At most five in a step: more would be too small to read.
    for (let i = 0; i < tests.length; i += 5) {
      const some = tests.slice(i, i + 5);
      const say = i ? w.tryMore(some.map(f)) : w.tryRows(f(last), some.map(f));
      const lines = some.map((x) => fullRows(w, last, x));
      steps.push(show(say, rows(lines, { head: f(last), one: true })));
    }
    const made = composites(next);
    const foot = [...(made.more ? ["..."] : []), w.ifFour];
    if (made.lines.length > 1) foot.push(w.sameFor);
    steps.push(show(w.cut(next > 5 ? "6" : "4"), rows(made.lines, { foot })));
    steps.push(
      show(
        w.longRows(f(next), f(next * next), f(last)),
        rows([times(next, next), `${f(next * next)} > ${f(last)}`]),
      ),
      show(w.turned(f(next)), turnedTiles(w)),
    );
    steps.push(show(w.oneRow(f(last), answer), rows([`${f(last)} = 1 × ${f(last)}`, answer])));
  }
  steps.push(show(w.together, rows([`${product(primes)} = ${f(n)}`])));
  return steps;
}
