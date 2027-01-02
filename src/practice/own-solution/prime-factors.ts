/**
 * "Which one shows 278 as a product of prime factors?" solved with the child's own number (Grades 6
 * and 7). First way: a factor tree, with every prime tested in order by what is left over. A number
 * is only called prime after the proof, or because it is on the list of first primes that the lesson
 * starts with. Second way (prime-tiles.ts): what a prime IS, with rows of tiles.
 * AI-written, AI-checked only.
 */
import { ownSolutionFor } from "@/i18n/own-solution";
import type { DoStep } from "../how-to/act";
import { disc, drawn, open, text, upToLit, type Drawn, type P, type Part } from "../how-to/draw";
import { f, numbersIn, type Words } from "../how-to/kit";
import { show } from "../how-to/kit-3";
import { primesOf } from "../how-to/prime-tree";
import { under } from "../how-to/under";
import { board, composites, over, product, PRIMES, shared, times, type Said } from "./prime-facts";
import { tileSteps } from "./prime-tiles";
import type { Finished, Solution } from "./index";

/** The questions go up to 999 (Grade 7); above that this is not checked. */
const BIGGEST = 999;
/** The tables a child of this age knows: 12 × 12. */
const TABLE = 12;
/** Below this a number is tested in one step: only 2, 3 and 5 can matter. */
const ONE_STEP = 49;

const digitsOf = (n: number) => [...String(n)].map(Number);
const lastOf = (n: number) => f(n % 10);

/**
 * The tree: each split puts the prime on the left and what is left on the right. The prime is in a
 * circle at once; the last number only when it is proved (one further than the last split).
 */
function treeOf(primes: number[], alt: string): Drawn {
  const splits = primes.length - 1;
  const drop = splits > 5 ? 28 : splits > 3 ? 36 : 54;
  const side = Math.min(56, 290 / (splits + 1));
  const size = splits > 5 ? 19 : 23;
  const at = (i: number): P => [170 + (i - (splits - 1) / 2) * side, 22 + i * drop];
  const leaf = (i: number): P => [at(i)[0] - side, at(i + 1)[1]];
  const ring = (place: P, n: number, from: number) =>
    disc("b", place, f(n).length > 2 ? 24 : splits > 5 ? 15 : 18, { from });
  const branch = (a: P, b: P, from: number) => {
    const way = Math.sign(b[0] - a[0]);
    return open(
      "line",
      [
        [a[0] + way * (drop < 40 ? 12 : 8), a[1] + Math.min(13, drop / 3)],
        [b[0] - way * (drop < 40 ? 11 : 6), b[1] - Math.min(16, drop / 2.6)],
      ],
      { from },
    );
  };
  const parts: Part[] = [];
  let left = primes.reduce((a, b) => a * b, 1);
  for (let i = 0; i <= splits; i++) {
    if (i === splits) parts.push(ring(at(i), left, splits + 1));
    parts.push(text(at(i), f(left), size, { from: i }));
    if (i === splits) break;
    parts.push(branch(at(i), leaf(i), i + 1), branch(at(i), at(i + 1), i + 1));
    parts.push(ring(leaf(i), primes[i], i + 1), text(leaf(i), f(primes[i]), size, { from: i + 1 }));
    left /= primes[i];
  }
  return drawn(48 + splits * drop, alt, parts, { taps: primes.map((_, i) => at(i)) });
}

export function primeFactorsSolved(q: Finished, { m }: Words): Solution | null {
  const n = numbersIn(q.prompt)[0];
  if (!n || n > BIGGEST) return null;
  const primes = primesOf(n);
  // The steps must end in the answer that the child sees.
  if (primes.length < 2 || q.answer.replace(/\u00a0/g, " ") !== product(primes)) return null;
  const w = ownSolutionFor(m).primes;
  return { steps: treeSteps(n, primes, w), another: tileSteps(n, primes, w), wayFrom: 2 };
}

function treeSteps(n: number, primes: number[], w: Said): DoStep[] {
  const last = primes.at(-1)!;
  const tree = treeOf(primes, w.altTree(f(n)));
  const proved = upToLit(tree, primes.length);
  const steps: DoStep[] = [];
  const add = (say: string, pic: Drawn) => void steps.push(show(say, pic));
  const rows = (lines: string[], more = {}) => board(w.altRows, lines, more);
  /** The primes that the child may take as known: written on the board in the second step. */
  const list = PRIMES.filter((p) => p <= Math.max(13, ...primes.slice(0, -1)) || p * p <= last);

  /** What is left to split, how many splits are drawn, and what did not fit into it. */
  let now = n;
  let lit = 0;
  let missed: number[] = [];

  const test = (say: string, lines: string[], foot: string[] = []) =>
    add(
      say,
      rows(lines, {
        head: f(now),
        foot: [...foot, ...(missed.length ? [w.miss(missed.map(f).join(", "))] : [])],
      }),
    );
  /** The first test says what "fits" means. */
  const meaning = () => (now === n ? [w.fitsMeans] : []);
  /** One more split in the tree (or a run of them); `line` is written under it. */
  const split = (say: string, p: number, line: string | null, run = 1) => {
    const pic = upToLit(tree, lit + run);
    // A tap only where the tree is on the board: after a test it would grow from the start again.
    const tap = lit === 0 ? w.tapSplit(f(now)) : w.tapDivide(f(p));
    const onTree = lit === 0 || (steps.at(-1)!.draw as Drawn).taps !== undefined;
    const step = show(say, pic, onTree ? { tap } : {});
    steps.push(line ? under(step, line) : step);
    lit += run;
    now /= p ** run;
  };
  /** 278 in two quick parts: 260 and 18, each shared by 2 (or made with 2 ×). */
  const inParts = (p: number, sum: typeof shared = shared): [string, string] => {
    const part = now / p;
    return sum === shared
      ? [shared((part - (part % 10)) * p, p), shared((part % 10) * p, p)]
      : [times(p, part - (part % 10)), times(p, part % 10)];
  };

  /** Every prime from `from` up to `end` that does not fit, each with its own reason. */
  const misses = (from: number, end: number) => {
    const tests = PRIMES.filter((x) => x >= from && x < end);
    for (let i = 0; i < tests.length; i++) {
      const [x, y] = [tests[i], tests[i + 1]];
      missed.push(x);
      const digit = lastOf(now);
      if (x === 2)
        test(
          now === n
            ? w.firstOdd(f(n))
            : lit === 1
              ? w.nowOdd(f(2), f(now), digit)
              : w.odd(f(now), digit),
          [w.isOdd(digit), ...meaning()],
        );
      else if (x === 3) {
        const total = digitsOf(now).reduce((a, b) => a + b, 0);
        const quick = w.quick(`${digitsOf(now).map(f).join(" + ")} = ${f(total)}`, f(total));
        test(w.oneNot(f(x), over(w, now, x)), [over(w, now, x)], quick);
      } else if (x === 5) test(w.fiveNot(f(now), digit), [w.endsIn(digit)]);
      else if (!y) test(w.oneNot(f(x), over(w, now, x)), [over(w, now, x)]);
      else {
        missed.push(y);
        i++;
        const [a, b] = [over(w, now, x), over(w, now, y)];
        test(w.twoNot(f(x), a, f(y), b), [a, b]);
      }
    }
  };
  /** `p` fits into `now` for the first time: how we see that, and the division. */
  const fits = (p: number) => {
    const part = now / p;
    const sum = shared(now, p);
    const known = part <= TABLE;
    if (p === 2 && known) return split(w.firstSmall(f(n), sum), p, sum);
    if (known) return split(w.tableFits(f(p), times(p, part)), p, sum);
    if (p === 3 || p >= 7)
      return split(w.partsFit(f(p), ...inParts(p, times), f(now), sum), p, sum);
    if (p === 2) test(w.firstEven(f(n), lastOf(now)), [w.isEven(lastOf(now)), ...meaning()]);
    else test(w.fiveFits(f(now), lastOf(now)), [w.endsIn(lastOf(now))]);
    const tens = part - (part % 10);
    if (part % 10 === 0) split(w.divideTens(sum, f(now / 10), f(part / 10), f(p)), p, sum);
    else split(w.divide(sum, ...inParts(p)), p, `${f(tens)} + ${f(part - tens)} = ${f(part)}`);
  };
  /** The same prime again, as long as it fits and something is left after it. */
  const repeats = (p: number) => {
    while (now % p === 0 && now !== p) {
      let run = 0;
      const after: number[] = [];
      for (let x = now; x % p === 0 && x !== p; x /= p) {
        // Only what a child can see at a glance goes together in one step.
        if (run && p !== 2 && x / p > TABLE) break;
        after.push(x / p);
        run++;
        if (p !== 2 && x / p > TABLE) break;
      }
      const sums = after.map((x) => shared(x * p, p)).join(", ");
      const hard = p !== 2 && after[0] > TABLE;
      const line = hard ? inParts(p).join(", ") : run > 3 ? null : sums;
      const say =
        run > 3 && p === 2
          ? w.evenMany(f(now), after.map(f).join(", "))
          : lit === 1
            ? w.notYet(`${f(p)} × ${f(now)}`, f(n), f(now), sums)
            : p === 2
              ? w.evenAgain(f(now), sums)
              : w.again(f(p), sums);
      split(say, p, line, run);
    }
  };
  /** Nothing else can fit into `x`, now that every prime below `next` is tested. Conclusion last. */
  const proof = (x: number, next: number) => {
    const square = times(next, next);
    add(
      w.stop(f(next), square, f(x)),
      rows([`□ × □ = ${f(x)}`, square, `${f(next * next)} > ${f(x)}`], {
        foot: [w.partners(f(x))],
      }),
    );
    const made = composites(next);
    add(
      w.covered(f(next - 1), f(x)),
      rows(made.lines, { foot: [...(made.more ? ["..."] : []), w.ifFour] }),
    );
  };

  add(w.asked(f(n)), rows([`${f(n)} = □ × □ ...`]));
  add(
    w.meaning,
    rows(["7 = 1 × 7", "6 = 1 × 6", "6 = 2 × 3"], {
      foot: [w.firstOnes(list.map(f).join(", ")), w.notOne],
    }),
  );

  let p = primes[0];
  misses(2, p);
  fits(p);
  for (;;) {
    const before = now * p;
    repeats(p);
    const lastOne = now === last && lit === primes.length - 1;
    if (lastOne && (now < ONE_STEP || list.includes(now))) break;
    const next = lastOne ? PRIMES.find((x) => x * x > now)! : primes[lit];
    // What did not fit into the bigger number cannot fit into a factor of it.
    missed = PRIMES.filter((x) => x < p && x < next);
    if (missed.length) {
      const sum = `${f(before / now)} × ${f(now)} = ${f(before)}`;
      test(w.still(missed.map(f), f(now), sum), [sum]);
    }
    const first = lit === 1;
    if (p === 2 && next === 3 && !lastOne && now / 3 <= TABLE)
      split(w.oddThenThree(f(now), times(3, now / 3)), 3, shared(now, 3));
    else {
      misses(p, next);
      if (lastOne) {
        proof(now, next);
        break;
      }
      fits(next);
    }
    // The first split was not the end yet; only said where nothing else says so.
    if (first) {
      const whole = n / primes[0];
      const parts = `${f(next)} × ${f(whole / next)}`;
      add(w.splitToo(`${f(primes[0])} × ${f(whole)}`, f(n), f(whole), parts), upToLit(tree, lit));
    }
    p = next;
  }
  if (list.includes(last)) add(w.listed(f(last)), proved);
  else if (last < ONE_STEP) {
    const tests = PRIMES.filter((x) => x * x <= last);
    add(
      w.isItPrime(f(last), tests.map(f)),
      rows(
        tests.map((x) => over(w, last, x)),
        { head: f(last) },
      ),
    );
    proof(last, PRIMES[tests.length]);
  }

  const answer = `${f(n)} = ${product(primes)}`;
  add(new Set(primes).size < primes.length ? w.readAll(answer) : w.read(answer), proved);
  const back = `${product(primes)} = ${f(n)}`;
  add(primes.length > 2 ? w.checkOrder(back) : w.check(back), rows(multipliedBack(primes)));
  return steps;
}

/** From the bottom of the tree back up to the number: every division the other way round. */
function multipliedBack(primes: number[]): string[] {
  const [a, b] = primes;
  if (primes.length === 2 && b > TABLE)
    return [
      times(a, b - (b % 10)),
      times(a, b % 10),
      `${f(a * (b - (b % 10)))} + ${f(a * (b % 10))} = ${f(a * b)}`,
    ];
  let made = primes.at(-1)!;
  return primes
    .slice(0, -1)
    .reverse()
    .map((p) => {
      made *= p;
      return times(p, made / p);
    });
}
