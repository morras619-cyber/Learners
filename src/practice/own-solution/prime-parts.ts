/**
 * "Which part is confusing?" after the worked solution of a prime factors question: one short
 * lesson for each part the child can choose. It teaches at once: nothing is asked and nothing is
 * concluded about the child. Every lesson works with another number and ends with a bridge: the
 * place in the child's own solution where the idea was used. AI-written, AI-checked only.
 *
 * The lessons about primes, factors and division are the ones of ../how-to, without their last
 * line (that one is about another task). "When to stop" is new. "I'm not sure" is the other way
 * through the same question, which the child has already been sent.
 *
 * Pure and always the same for the same question: nothing is stored, marked or drawn by lot.
 */
import "@/practice/fair-draw";
import { ownSolutionFor } from "@/i18n/own-solution";
import { ownSolutionPartsFor } from "@/i18n/own-solution-parts";
import type { OwnSolutionPartsMessages } from "@/i18n/own-solution-parts-en";
import { pictureOf, type DoStep } from "../how-to/act";
import { howToDivide } from "../how-to/divide";
import { box, drawn, printedOn, ringBox, text, type Drawn, type P } from "../how-to/draw";
import { howToFactorOf } from "../how-to/factors";
import { f, numbersIn, upTo, type HowTo, type Setting, type Words } from "../how-to/kit";
import { show } from "../how-to/kit-3";
import { stepOn } from "../how-to/kit-6";
import { primesOf } from "../how-to/prime-tree";
import { howToPrimeComposite } from "../how-to/primes";
import { under, withSums } from "../how-to/under";
import { seededRng } from "../numbers";
import { board, product, PRIMES, shared, times, type Said } from "./prime-facts";
import type { Finished, Solution } from "./index";

/** Where to go back to in one way of the worked solution (0 is its first step), and the last step
 * of the lesson when the child came from that way. */
export type Back = { at: number; bridge: DoStep };
type Lesson = { prompt: string; steps: DoStep[]; another?: DoStep[] };
export type LessonPart = Lesson & {
  key: "prime" | "factors" | "divide" | "stop";
  label: string;
  /** One for each way of the solution: the child may have come from either. */
  back: { steps: Back; another: Back };
};
/** Not sure: open the way of the solution that is not on the screen, from its first step. */
export type OtherWay = { key: "unsure"; label: string; otherWay: true };
export type Parts = { title: string; backTo: string; items: (LessonPart | OtherWay)[] };

/** A taller drawing does not fit on a small phone together with the words and the buttons. */
const HIGHEST = 215;
const TRIES = 120;
const plain = (t: string) => t.replace(/\u00a0/g, " ").replace(/(?<=\d) (?=\d{3}\b)/g, "");

/** Everything a child can read or hear in a lesson. */
const textsOf = ({ steps, another = [] }: Lesson) =>
  [...steps, ...another].flatMap((s) => {
    const pic = pictureOf(s);
    if (pic.kind !== "drawn") return [s.say, s.tap ?? ""];
    const under = pic.mark?.on === "sum" ? [pic.mark.text] : [];
    return [s.say, s.tap ?? "", pic.alt, ...printedOn(pic), ...under];
  });
/** 0: one of the numbers to avoid is what the lesson is about, or is made in a sum. 1: one is only
 * passed on the way ("rows of 6"). 2: none of them is there at all. */
function clear(x: Lesson, avoid: Set<number>): 0 | 1 | 2 {
  const all = textsOf(x).map(plain);
  const made = all.flatMap((t) =>
    [...t.matchAll(/(?<![×+−] \d*)\b\d+(?= [=÷])|(?<== )\d+\b(?! [×+−÷])/g)].map((y) => +y[0]),
  );
  if ([...numbersIn(x.prompt), ...made].some((n) => avoid.has(n))) return 0;
  return all.flatMap(numbersIn).some((n) => avoid.has(n)) ? 1 : 2;
}
/** The first lesson without any of the numbers; else the first that is not about one of them. */
function choose(make: Iterable<Lesson | null>, avoid: Set<number>): Lesson | null {
  let second: Lesson | null = null;
  for (const x of make) {
    const at = x ? clear(x, avoid) : 0;
    if (at === 2) return x;
    if (at === 1) second ??= x;
  }
  return second;
}

/** A lesson of ../how-to without its questions and without its last line, about another task. */
const reused = (x: HowTo | null): Lesson | null => {
  if (!x) return null;
  const way = (steps: DoStep[]) =>
    withSums(steps)
      .slice(0, -1)
      .map((s) => {
        const quiet = { ...s };
        delete quiet.choose;
        return quiet;
      });
  const made = { prompt: x.prompt, steps: way(x.steps), another: way(x.another) };
  const tall = [...made.steps, ...made.another].some((s) => {
    const pic = pictureOf(s);
    return pic.kind === "drawn" && pic.h > HIGHEST;
  });
  return tall ? null : made;
};

export function primeParts(
  q: Finished,
  words: Words,
  solved: Solution,
  /** The question that is waiting, and every number that still comes in this round. */
  waiting: number[] = [],
): Parts | null {
  const n = numbersIn(q.prompt)[0];
  const other = solved.another;
  if (!n || !other) return null;
  const w = ownSolutionFor(words.m).primes;
  const v = ownSolutionPartsFor(words.m).primes;
  const primes = primesOf(n);
  /** 278, then 139: what was left after every split. */
  const lefts = primes.map((_, i) => primes.slice(i).reduce((a, b) => a * b, 1));
  const avoid = new Set([...waiting, n, ...lefts.filter((x) => x > 10)]);
  const back = bridges(n, primes, lefts, solved.steps, other, w, v);

  const from = (prompt: string, answer = ""): Setting => ({
    ...words,
    own: { prompt, answer, says: [] },
    params: null,
    rng: seededRng(0),
  });
  /** The same lesson with other numbers, again and again, always in the same order. */
  function* tries(make: (s: Setting) => HowTo | null, s: Setting) {
    for (let i = 0; i < TRIES; i++) yield reused(make({ ...s, rng: seededRng(n * TRIES + i) }));
  }

  const isOne = show(v.one, board(w.altRows, ["1 = 1 × 1"], { foot: [w.notOne] }));
  const primeLesson = (s: Setting): HowTo | null => {
    const x = howToPrimeComposite(s);
    if (!x) return null;
    const other = (steps: DoStep[], at: number, text: string) =>
      steps.map((y, k) => (k === at ? { ...y, say: show(text).say } : y));
    return {
      ...x,
      // The reason of the fourth step stood in its question, and nothing is asked here.
      steps: other(x.steps, 3, v.isPrime(x.answer)),
      // Not "up to 100": the child's own number may be 100, or need more tests than these.
      another: other(x.another, 0, v.four),
    };
  };
  const withOne = (x: Lesson | null): Lesson | null =>
    x && { ...x, steps: [...x.steps, isOne], another: [...x.another!, isOne] };

  /** More than one pair first: "look for the rest" must find something. */
  function* factors() {
    const s = from(f(Math.max(n, 10)));
    const pairs = (x: Lesson) => {
      const pic = pictureOf(x.another!.at(-1)!);
      return pic.kind === "drawn" ? printedOn(pic).filter((t) => t.includes("×")).length : 0;
    };
    for (const x of tries(howToFactorOf, s)) if (x && pairs(x) > 1) yield x;
    yield* tries(howToFactorOf, s);
  }

  /**
   * As big as the first division of the child's own solution. Something must be left over, also
   * where nothing was there; and no 0 in the answer, which makes long division harder to follow.
   */
  const alike = [...back.division];
  if (alike[0] % alike[1] === 0) alike[0]++;
  while (String(Math.floor(alike[0] / alike[1])).includes("0")) alike[0] += alike[1];
  const sum = ([a, b]: number[]) => from(`${f(a)} ÷ ${f(b)} = □`, f(Math.floor(a / b)));
  function* divisions() {
    yield* tries(howToDivide, sum(alike));
    yield* tries(howToDivide, sum([50, 3]));
  }

  const lessons = {
    prime: withOne(choose(tries(primeLesson, from(f(n))), avoid)),
    factors: choose(factors(), avoid),
    divide: choose(divisions(), avoid),
    stop: choose(
      STOP_NUMBERS.map((x) => stopLesson(x, v)),
      avoid,
    ),
  };
  const keys = ["prime", "factors", "divide", "stop"] as const;
  return {
    title: v.title,
    backTo: v.back(f(n)),
    items: [
      // A part without a lesson that keeps clear of these numbers, or without a way back, is not
      // offered: nothing is made up.
      ...keys.flatMap((key): LessonPart[] => {
        const [lesson, to] = [lessons[key], back[key]];
        if (!lesson || to.steps.at < 0 || to.another.at < 0) return [];
        return [{ key, label: v.label[key], ...lesson, back: to }];
      }),
      { key: "unsure", label: v.label.unsure, otherWay: true },
    ],
  };
}

type Spoken = OwnSolutionPartsMessages["primes"];

/** The last step of each lesson, and where it goes back to, in the tree and in the tiles. */
function bridges(
  n: number,
  primes: number[],
  lefts: number[],
  tree: DoStep[],
  tiles: DoStep[],
  w: Said,
  v: Spoken,
) {
  const last = primes.at(-1)!;
  const p = primes[0];
  const answer = `${f(n)} = ${product(primes)}`;
  const rows = (lines: string[], more = {}) => board(w.altRows, lines, more);
  /** The step that says exactly this; `show` keeps short sums on one line. */
  const saying = (steps: DoStep[], ...says: string[]) =>
    steps.findIndex((s) => says.some((t) => show(t).say === s.say));
  const to = (at: number, say: string, draw?: Drawn, from?: DoStep[]): Back => ({
    at,
    bridge: show(say, draw ?? from?.[at]?.draw),
  });
  const next = PRIMES.find((x) => x * x > last)!;
  const tested = PRIMES.filter((x) => x < next);
  const small = upTo(2, last - 1).map(f);

  // Where the last number was called prime: proved, or from the list of first primes.
  const proved = saying(tree, w.covered(f(next - 1), f(last)));
  const listed = saying(tree, w.listed(f(last)));
  const shown = saying(tiles, w.oneRow(f(last), answer), w.lastSmall(f(last), small, answer));
  const isPrime = (at: number, tests: boolean) =>
    to(
      at,
      v.backPrime(f(n), f(last)),
      rows([`${f(last)} = 1 × ${f(last)}`], {
        foot: tests && tested.length ? [w.miss(tested.map(f).join(", "))] : [],
      }),
    );

  // The first split, and the first long rows.
  const split = tree.findIndex((s) => s.draw?.kind === "drawn" && s.draw.taps && s.draw.lit === 1);
  const ownRows = saying(tiles, w.ownRows(f(n), f(p), f(n / p), `${f(n)} = ${f(p)} × ${f(n / p)}`));
  /** Another pair to start a tree with (42 = 6 × 7): the one in the middle. */
  const pair = upTo(1, Math.floor(Math.sqrt(n)))
    .filter((a) => a > p && n % a === 0)
    .at(-1);
  const fits = `${f(n)} = ${f(p)} × ${f(n / p)}`;
  const factors = pair
    ? v.backFactorsToo(f(n), f(p), fits, `${f(pair)} × ${f(n / pair)}`)
    : v.backFactors(f(n), f(p), f(n / p), fits);

  // The first division with something left over (not by 2: there the last digit said it).
  const leftOver = (steps: DoStep[], xs: number[], line: (x: number, by: number) => string) => {
    for (const least of [3, 2])
      for (const [at, s] of steps.entries())
        for (const x of xs)
          for (const by of PRIMES.filter((y) => y >= least && y < x && x % y !== 0))
            if (s.draw?.kind === "drawn" && printedOn(s.draw).includes(line(x, by)))
              return { at, x, by, line: line(x, by) };
    return null;
  };
  const over = (x: number, by: number, sum: string) => w.over(sum, f(x % by));
  const inTree = leftOver(tree, lefts, (x, by) => over(x, by, times(by, Math.floor(x / by))));
  const inTiles = leftOver(tiles, [last], (x, by) => over(x, by, times(Math.floor(x / by), by)));
  const divided = (found: typeof inTree, exactAt: number): Back =>
    found
      ? to(
          found.at,
          v.backLeft(f(n), `${f(found.x)} ÷ ${f(found.by)}`, found.line, f(found.by), f(found.x)),
          rows([found.line], { head: f(found.x) }),
        )
      : to(exactAt, v.backExact(f(n), shared(n, p), f(p)), rows([shared(n, p)]));

  // Where the testing stopped, or else where the last number was finished.
  const square = times(next, next);
  const stopTree = saying(tree, w.stop(f(next), square, f(last)));
  const stopTiles = saying(tiles, w.longRows(f(next), f(next * next), f(last)));
  const end = saying(tree, w.read(answer), w.readAll(answer));
  const stopped = (steps: DoStep[], at: number, ends: number) =>
    at >= 0
      ? to(at, v.backStop(f(n), f(last), f(next), square), undefined, steps)
      : to(
          ends,
          v.backStopSmall(f(n), f(last), square),
          rows([square, `${f(next * next)} > ${f(last)}`]),
        );

  return {
    division: inTree ? [inTree.x, inTree.by] : [n, p],
    prime: {
      steps: isPrime(proved >= 0 ? proved : listed, proved >= 0),
      another: isPrime(shown, true),
    },
    factors: {
      steps: to(split, factors, undefined, tree),
      another: to(ownRows, factors, undefined, tiles),
    },
    divide: { steps: divided(inTree, split), another: divided(inTiles, ownRows) },
    stop: {
      steps: stopped(tree, stopTree, end),
      another: stopped(tiles, stopTiles, shown),
    },
  };
}

/** Three pairs each: with the pair that turns round there are four lines. Best ones first. */
const STOP_NUMBERS = [20, 12, 18, 28, 32, 45, 50];

/**
 * When to stop: the pairs of a small number until they turn round; or a square of tiles that is too
 * big for it. Why both are true: of two partners one is always smaller than the side of that square.
 */
function stopLesson(n: number, v: Spoken): Lesson {
  const N = f(n);
  const side = Math.floor(Math.sqrt(n)) + 1;
  const firsts = upTo(1, side - 1).filter((a) => n % a === 0);
  const a = firsts.at(-1)!;
  const b = n / a;
  const notIn = (from: number, to: number) =>
    from > to ? [] : upTo(from, to).flatMap((x) => (n % x ? [f(x)] : []));

  const y = (i: number) => 24 + i * 38;
  const end = firsts.length;
  const ring = (i: number) => ringBox(84, y(i) - 18, 172, 36, { from: end + 1 });
  const pairs = stepOn(
    drawn(
      y(end) + 24,
      v.altPairs(N),
      [
        ...firsts.map((x, i) => text([170, y(i)], times(x, n / x), 25, { from: i })),
        text([170, y(end)], times(b, a), 25, { from: end, ink: "lit" }),
        ring(end - 1),
        ring(end),
      ],
      { taps: upTo(1, end + 1).map((i): P => [170, y(Math.min(i, end))]) },
    ),
  );

  /** `filled` tiles in `rows` rows of `each`; the places that stay empty are pale. */
  const tiles = (rows: number, each: number, filled: number, alt: string) => {
    const size = Math.min(22, Math.floor(160 / rows));
    const left = 170 - (each * size) / 2;
    return drawn(rows * size + 44, alt, [
      ...upTo(0, rows * each - 1).map((i) =>
        box(
          i < filled ? "a" : "pale",
          left + (i % each) * size,
          6 + Math.floor(i / each) * size,
          size - 2,
          size - 2,
        ),
      ),
      text([170, rows * size + 26], times(rows, each), 24),
    ]);
  };
  const turned = tiles(b, a, n, v.altTiles(f(b), f(a)));
  return {
    prompt: v.allOf(N),
    steps: [
      pairs(v.pairs(N, times(1, n)), 0),
      pairs(
        v.more(
          firsts.slice(1).map((x) => times(x, n / x)),
          notIn(2, a),
        ),
        end - 1,
        {
          tap: v.tapPairs,
        },
      ),
      pairs(v.turnsRound(notIn(a + 1, b - 1), f(b), times(b, a), `${f(a)} × ${f(b)}`), end, {
        tap: v.tapTurned,
      }),
      pairs(v.whyStop, end + 1),
    ],
    another: [
      show(v.square(f(side), f(side * side), N), tiles(side, side, n, v.altSquare(f(side), N))),
      show(v.fewRows(f(side), f(b), f(a)), tiles(a, b, n, v.altTiles(f(a), f(b)))),
      show(v.turn(f(a), f(b)), turned),
      under(show(v.enough(f(side)), turned), `${f(side * side)} > ${N}`),
    ],
  };
}
