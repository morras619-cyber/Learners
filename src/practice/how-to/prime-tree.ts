/** Draft lesson: a number as a product of primes (Grades 6 and 7). AI-written, AI-checked only. */
import { under } from "./under";
import { formatNumber as f, randomInt } from "../numbers";
import type { DoStep } from "./act";
import { disc, drawn, open, text, upToLit, type Part, type P } from "./draw";
import { numbersIn, search, type HowTo, type Setting } from "./kit";
import { askEither, show } from "./kit-3";
import { words5 } from "./kit-5";

export function primesOf(n: number): number[] {
  const out: number[] = [];
  for (let p = 2; n > 1; p++) for (; n % p === 0; n /= p) out.push(p);
  return out;
}

export function howToPrimeFactors(s: Setting): HowTo | null {
  const { rng, own, m } = s;
  const w = words5(s).primes;
  const mine = numbersIn(own.prompt)[0];
  if (!mine) return null;
  const many = Math.max(2, Math.min(5, primesOf(mine).length));
  const max = mine > 100 ? 400 : 100;
  const n = search(() => {
    const x = randomInt(rng, mine > 100 ? 101 : 12, max);
    const ps = primesOf(x);
    if (x === mine || ps.length !== many || Math.max(...ps) > 13) return null;
    return ps.length > 2 && new Set(ps).size < 2 ? null : x;
  });
  if (!n) return null;
  const primes = primesOf(n);
  const all = primes.map(f).join(" × ");
  const N = f(n);

  // The tree: start with the two factors that are nearest to each other.
  const parts: Part[] = [];
  const taps: P[] = [];
  let lit = 0;
  const splits: [number, number, number][] = [];
  const halve = (x: number): [number, number] => {
    let a = Math.floor(Math.sqrt(x));
    while (x % a) a--;
    return [a, x / a];
  };
  const depthOf = (x: number): number =>
    primesOf(x).length < 2 ? 0 : 1 + Math.max(...halve(x).map(depthOf));
  const depth = depthOf(n);
  const drop = depth > 2 ? 50 : 60;
  let wave: { x: number; at: P; wide: number; from: number }[] = [
    { x: n, at: [170, 22], wide: 84, from: 0 },
  ];
  while (wave.length) {
    const next: typeof wave = [];
    for (const node of wave) {
      const prime = primesOf(node.x).length === 1;
      if (prime) parts.push(disc("b", node.at, 17, { from: node.from }));
      parts.push(text(node.at, f(node.x), 23, { from: node.from }));
      if (prime) continue;
      const [a, b] = halve(node.x);
      lit++;
      splits.push([node.x, a, b]);
      const y = node.at[1] + drop;
      for (const [x, side] of [
        [a, -1],
        [b, 1],
      ] as const) {
        const at: P = [node.at[0] + side * node.wide, y];
        parts.push(
          open(
            "line",
            [
              [node.at[0] + side * 12, node.at[1] + 14],
              [at[0] - side * 8, y - 18],
            ],
            { from: lit },
          ),
        );
        next.push({ x, at, wide: node.wide * 0.52, from: lit });
      }
      taps.push([node.at[0], node.at[1]]);
    }
    wave = next;
  }
  const tree = drawn(44 + depth * drop, w.altTree(N), parts, { taps });
  const [, a, b] = splits[0];
  const open_ = [a, b].filter((x) => primesOf(x).length > 1);
  const now = open_.length ? w.notDone(open_.map(f)) : w.isDone(f(a), f(b));
  const steps: DoStep[] = [
    show(w.split(N), tree),
    show(w.first(`${N} = ${f(a)} × ${f(b)}`), upToLit(tree, 1), { tap: w.tapSplit }),
    // The fact is written under the tree: "9 is not prime".
    under(
      show(
        now,
        upToLit(tree, 1),
        askEither(
          w.askDone,
          [w.yes, w.no],
          open_.length ? 1 : 0,
          open_.length ? w.canSplit(f(open_[0])) : w.cannot,
        ),
      ),
      now.split(". ")[0],
    ),
    ...(splits.length > 1
      ? [show(w.allPrime(primes.map(f)), upToLit(tree, lit), { tap: w.tapSplit })]
      : []),
    show(w.product(`${all} = ${N}`), upToLit(tree, lit)),
    show(w.yours),
  ];

  // The ladder: always the smallest prime that fits.
  let left = n;
  const rungs = primes.map((p) => {
    const t = `${f(left)} ÷ ${f(p)} = ${f(left / p)}`;
    left /= p;
    return t;
  });
  const gap = rungs.length > 4 ? 32 : 36;
  const y = (i: number) => 20 + i * gap;
  const ladder = drawn(
    rungs.length * gap + 8,
    w.altLadder(N),
    [
      text([170, (rungs.length * gap) / 2], N, 38, { to: 0 }),
      ...rungs.map((t, i) => text([170, y(i)], t, 25, { from: i + 1 })),
    ],
    { taps: rungs.map((_, i): P => [170, y(i)]) },
  );
  return {
    prompt: m.mq.primeFactorsOf(N),
    answer: all,
    steps,
    another: [
      show(w.ladder, ladder),
      show(w.divided(f(primes[0])), upToLit(ladder, rungs.length), { tap: w.tapDivide }),
      show(w.collected(`${all} = ${N}`), upToLit(ladder, rungs.length)),
      show(w.yoursLadder),
    ],
  };
}
