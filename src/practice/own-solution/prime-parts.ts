/**
 * "Which part is confusing?" after the worked solution of a prime factors question: one short
 * lesson for each part the child can choose. It teaches at once and concludes nothing about the
 * child. There is one thing to try, in the first way only and about the example: a wrong tap gets a
 * kind reply. Every lesson works with another number and ends with a bridge: the place in the
 * child's own solution where the idea was used. AI-written, AI-checked only.
 *
 * Division is the lesson of ../how-to, and so are the pictures of primes and factors; where a reason
 * was missing there, the step is said again here. Their last line is left out: it is about another
 * task. "When to stop" is new. "I'm not sure" is the other way through the same question, which the
 * child has already been sent.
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
export type PartKey = "prime" | "factors" | "divide" | "stop";
type Lesson = { prompt: string; steps: DoStep[]; another?: DoStep[] };
export type LessonPart = Lesson & {
  key: PartKey;
  label: string;
  /** One for each way of the solution: the child may have come from either. */
  back: { steps: Back; another: Back };
};
/** Not sure: open the way of the solution that is not on the screen, from its first step. */
export type OtherWay = { key: "unsure"; label: string; otherWay: true };
export type Parts = { title: string; backTo: string; items: (LessonPart | OtherWay)[] };

type Spoken = OwnSolutionPartsMessages["primes"];

/** A taller drawing does not fit on a small phone together with the words and the buttons. */
const HIGHEST = 215;
const TRIES = 120;
const plain = (t: string) => t.replace(/\u00a0/g, " ").replace(/(?<=\d) (?=\d{3}\b)/g, "");

/** Everything a child can read or hear in a lesson. */
const textsOf = ({ steps, another = [] }: Lesson) =>
  [...steps, ...another].flatMap((s) => {
    const pic = pictureOf(s);
    const asked = s.choose
      ? [s.choose.question, ...s.choose.options.flatMap((o) => [o.text, o.tip ?? ""])]
      : [];
    if (pic.kind !== "drawn") return [s.say, s.tap ?? "", ...asked];
    const under = pic.mark?.on === "sum" ? [pic.mark.text] : [];
    return [s.say, s.tap ?? "", pic.alt, ...printedOn(pic), ...under, ...asked];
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

/** A lesson of ../how-to without its last line, which is about another task. */
const cut = (x: HowTo): HowTo => ({
  ...x,
  steps: withSums(x.steps).slice(0, -1),
  another: withSums(x.another).slice(0, -1),
});
/** Only the question of step `at` stays; -1: none. */
const askingAt = (steps: DoStep[], at: number): DoStep[] =>
  steps.map((s, i) => {
    const y = { ...s };
    if (i !== at) delete y.choose;
    return y;
  });
const again = (step: DoStep, text: string): DoStep => ({ ...step, say: show(text).say });
const tooHigh = ({ steps, another = [] }: Lesson) =>
  [...steps, ...another].some((s) => {
    const pic = pictureOf(s);
    return pic.kind === "drawn" && pic.h > HIGHEST;
  });
const dividers = (n: number) => upTo(1, n).filter((x) => n % x === 0);

type Make = (s: Setting) => HowTo | null;
type Build = (x: HowTo) => Lesson;

/** What a prime number is: the groups of the shared lesson, then the reason for bigger groups. */
function primeLesson(x: HowTo, w: Said, v: Spoken, avoid: Set<number>): Lesson {
  const rows = (lines: string[], more = {}) => board(w.altRows, lines, more);
  const p = Number(plain(x.answer));
  const made = numbersIn(x.prompt).find((n) => n !== p)!;
  const P = f(p);
  /** "19 = 9 × 2 + 1" */
  const packed = (size: number) =>
    `${P} = ${f(Math.floor(p / size))} × ${f(size)} + ${f(p % size)}`;
  // 4 groups of 6 is more than every prime that the shared lesson has (23 at most).
  const sixes = avoid.has(6) || avoid.has(24);
  const isOne = show(v.one, rows(["1 = 1 × 1"], { foot: [w.notOne] }));
  const turned = rows([packed(2), packed(3), v.only(times(1, p))]);
  const has = dividers(made);
  return {
    prompt: x.prompt,
    steps: [
      ...askingAt(x.steps.slice(0, 3), -1),
      sixes
        ? show(v.biggerToo, rows([], { head: P, foot: [w.miss("2, 3, 4, 5")] }))
        : show(v.bigger, rows(["4 × 6 = 24", `24 > ${P}`])),
      show(v.turnedGroups(P), turned, {
        before: turned,
        choose: {
          question: v.howMany(P),
          options: [
            { text: "1", tip: v.itself(P) },
            { text: "2" },
            { text: "3", tip: v.noMore(P) },
          ],
          right: 1,
        },
      }),
      isOne,
    ],
    another: [
      show(
        v.allFactors(f(made), has.map(f)),
        rows(has.filter((a) => a * a <= made).map((a) => `${f(made)} = ${f(a)} × ${f(made / a)}`)),
      ),
      show(v.twoFactors(P), rows([`${P} = 1 × ${P}`])),
      isOne,
    ],
  };
}

/** Finding factors: the pairs, with the reason why these are all of them; then the full rows. */
function factorLesson(x: HowTo, v: Spoken): Lesson {
  const n = numbersIn(x.prompt)[0];
  const [first, pair, found] = askingAt(x.another, 1);
  const a = dividers(n)
    .filter((d) => d * d <= n)
    .at(-1)!;
  const missing = upTo(2, n / a - 1).filter((d) => d > 1 && n % d !== 0);
  const drawing = found.draw as Drawn;
  const all = drawing.lit - 1;
  // The child taps another number here (2 × 9 = 18), so the cards of the question wait.
  const sums = drawing.parts.filter((p) => p.is === "text" && p.t.includes("×"));
  const bare = (lit: number): Drawn => ({ ...drawing, parts: sums, lit });
  const open = text([170, 78], `${f(dividers(n)[1])} × □ = ${f(n)}`, 26);
  return {
    prompt: x.prompt,
    steps: [
      again(first, v.lookForPairs(f(n), times(1, n))),
      { ...pair, draw: bare(1), before: { ...bare(0), parts: [open] } },
      show(
        v.allPairs(missing.map(f), f(n / a), `${f(a)} × ${f(n / a)}`),
        bare(all),
        // With one pair only there is nothing new to tap for.
        all > 1 ? { tap: found.tap } : {},
      ),
      show(v.inPair(x.answer, f(n)), drawing),
    ],
    another: askingAt(x.steps, -1).map((s, i) => (i ? s : again(s, v.fullRows(f(n))))),
  };
}

/** Division: what is left over is asked. A small answer also shows that one more is too much. */
function divideLesson(x: HowTo, v: Spoken): Lesson {
  const [n, d] = numbersIn(x.prompt);
  const q = Math.floor(n / d);
  const lastAsked = x.steps.findLastIndex((s) => s.choose);
  const another = askingAt(x.another, -1);
  const [lo, hi] = [another[1], another[2]].map((s) => numbersIn(s.say)[0]);
  // Under 10 the shared lesson tries sums on a line: too little, too much, the one in between.
  if (q < 10 && hi > q + 1) {
    const more = times(q + 1, d);
    const say = v.between(f(lo), f(hi), more, times(q, d), f(n % d));
    another[3] = under(again(another[3], say), `${more} > ${f(n)}`);
  }
  return { prompt: x.prompt, steps: askingAt(x.steps, lastAsked), another };
}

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
  function* tries(make: Make, s: Setting, build: Build) {
    for (let i = 0; i < TRIES; i++) {
      const x = make({ ...s, rng: seededRng(n * TRIES + i) });
      const lesson = x && build(cut(x));
      yield lesson && !tooHigh(lesson) ? lesson : null;
    }
  }

  /** More than one pair first: "look for the rest" must find something. */
  function* factors() {
    const s = from(f(Math.max(n, 10)));
    const build: Build = (x) => factorLesson(x, v);
    const pairs = (x: Lesson) => dividers(numbersIn(x.prompt)[0]).length / 2 - 1;
    for (const x of tries(howToFactorOf, s, build)) if (x && pairs(x) > 1) yield x;
    yield* tries(howToFactorOf, s, build);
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
    const build: Build = (x) => divideLesson(x, v);
    yield* tries(howToDivide, sum(alike), build);
    // Other sizes, for a round where many numbers still come.
    for (const size of [
      [50, 3],
      [85, 4],
      [95, 7],
      [130, 9],
      [160, 9],
    ])
      yield* tries(howToDivide, sum(size), build);
  }

  const lessons = {
    prime: choose(
      tries(howToPrimeComposite, from(f(n)), (x) => primeLesson(x, w, v, avoid)),
      avoid,
    ),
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
  const isPrime = { steps: to(listed, v.backListed(f(n), f(last)), undefined, tree) };
  if (proved >= 0)
    isPrime.steps = to(
      proved,
      v.backPrime(f(n), f(last)),
      rows([], { head: f(last), foot: [w.miss(tested.map(f).join(", "))] }),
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
  const divided = (found: typeof inTree, exact: Back): Back =>
    found
      ? to(
          found.at,
          v.backLeft(f(n), `${f(found.x)} ÷ ${f(found.by)}`, found.line, f(found.by), f(found.x)),
          rows([found.line], { head: f(found.x) }),
        )
      : exact;
  const exactTree = to(split, v.backExact(f(n), shared(n, p), f(p)), rows([shared(n, p)]));
  const exactRows = v.backExactRows(f(n), f(p), f(n / p), shared(n, p));

  // Where the testing stopped, or else where the last number was finished.
  const square = times(next, next);
  const stopTree = saying(tree, w.stop(f(next), square, f(last)));
  const stopTiles = saying(tiles, w.longRows(f(next), f(next * next), f(last)));
  const end = saying(tree, w.read(answer), w.readAll(answer));
  const stopped = v.backStop(f(n), f(last), f(next), square);
  // Small last numbers: on the list (tree), or every shorter row was tried (tiles, up to 7).
  const tried = last === 2 ? v.backTwo(f(n)) : v.backTried(f(n), f(last), f(last - 1));

  return {
    division: inTree ? [inTree.x, inTree.by] : [n, p],
    prime: {
      ...isPrime,
      another: to(shown, v.backPrime(f(n), f(last)), undefined, tiles),
    },
    factors: {
      steps: to(split, factors, undefined, tree),
      another: to(ownRows, factors, undefined, tiles),
    },
    divide: {
      steps: divided(inTree, exactTree),
      another: divided(inTiles, to(ownRows, exactRows, undefined, tiles)),
    },
    stop: {
      steps:
        stopTree >= 0
          ? to(stopTree, stopped, undefined, tree)
          : to(end, v.backEnds(f(n), f(last)), undefined, tree),
      another:
        stopTiles >= 0
          ? to(stopTiles, stopped, undefined, tiles)
          : to(shown, tried, undefined, tiles),
    },
  };
}

/**
 * Three pairs each: with the pair that turns round there are four lines. Best ones first. The last
 * three have two pairs: for a round where all the others would use a number that is still to come.
 */
const STOP_NUMBERS = [20, 12, 18, 28, 32, 45, 50, 15, 8, 10];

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
  const before = firsts.at(-2)!;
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
      pairs(v.whyStop, end + 1, {
        choose: {
          question: v.mustWe(`${f(b)} × ${f(a)}`, f(n / before)),
          options: [
            {
              text: v.yes,
              tip: v.hadPair(`${f(n / before)} × ${f(before)}`, `${f(before)} × ${f(n / before)}`),
            },
            { text: v.no },
          ],
          right: 1,
        },
      }),
    ],
    another: [
      show(v.square(f(side), f(side * side), N), tiles(side, side, n, v.altSquare(f(side), N))),
      show(v.fewRows(f(side), f(b), f(a)), tiles(a, b, n, v.altTiles(f(a), f(b)))),
      show(v.turn(f(a), f(b)), turned),
      under(show(v.enough(f(side)), turned), `${f(side * side)} > ${N}`),
    ],
  };
}
