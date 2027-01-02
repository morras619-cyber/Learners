/**
 * Draft lessons for Grade 7: exponents, a number in the place of x, and sums with powers and roots.
 * First way: what the signs mean (the small number counts, 3x is three bags of x, a power is worked
 * out before the rest). Second way: the short form grows line by line, friends who tell friends, a
 * line that is written again, or a sum that is cut in two parts. The choices are the usual mix-ups:
 * 2³ as 2 × 3, 3x as 3 + x or as 34, √16 as half of 16. AI-written, AI-checked only.
 *
 * CAPS Senior Phase Mathematics, Grade 7: exponents (Numbers 1.2) and algebraic expressions, where
 * a number is put in the place of x (Patterns 2.4).
 */
import { formatNumber as f, pick, randomInt } from "../numbers";
import { power } from "../maths/kit";
import { box, count, disc, drawn, open, path, ringBox, text, type P } from "./draw";
import { numbersIn, search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { ask, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words12 } from "./kit-12";

const plain = (t: string) => t.replace(/\u00a0/g, " ");
const upToN = (n: number) => upTo(0, n - 1);
const times = (n: number, k: number) => Array(k).fill(f(n)).join(" × ");
const DIGITS = "⁰¹²³⁴⁵⁶⁷⁸⁹";

// ---------- Exponents ----------

export function howToExponents(s: Setting): HowTo | null {
  const own = plain(s.own.prompt);
  const small = [...own].map((c) => DIGITS.indexOf(c)).find((i) => i >= 0);
  if (small !== undefined) return workOut(s, Number(/\d+/.exec(own)![0]), small);
  const factors = own.match(/\d+/g) ?? [];
  return factors.length > 1 ? writeShort(s, Number(factors[0]), factors.length) : null;
}

/** "Write 3 × 3 × 3 × 3 in exponent form." */
function writeShort(s: Setting, ownBase: number, ownExp: number): HowTo | null {
  const made = ownOr(
    s,
    () => ({ b: ownBase, e: ownExp }),
    () => {
      const e = Math.min(5, Math.max(3, ownExp + randomInt(s.rng, -1, 1)));
      const b = randomInt(s.rng, 3, 9);
      return b === e || b === ownBase ? null : { b, e };
    },
  );
  if (!made) return null;
  const { b, e } = made;
  const w = words12(s).exponent;
  const [B, E] = [f(b), f(e)];
  const answer = power(B, e);
  const gap = e > 5 ? 330 / e : 64;
  const x = (i: number) => 170 + (i - (e - 1) / 2) * gap;
  const row = stepOn(
    drawn(
      150,
      w.altRow(B),
      [
        ...upToN(e).flatMap((i) => [
          text([x(i), 62], B, 34),
          ...(i ? [text([x(i) - gap / 2, 62], "×", 26, { ink: "soft" as const })] : []),
          count([x(i), 22], i + 1, { from: i + 1 }),
        ]),
        text([170, 120], answer, 46, { from: e + 1, ink: "good" }),
      ],
      { taps: upToN(e).map((i): P => [x(i), 62]) },
    ),
  );
  const line = (n: number) => 20 + (n - 1) * 32;
  const grow = stepOn(
    drawn(
      e * 32 + 12,
      w.altGrow,
      upTo(1, e).flatMap((n) => {
        const when = n <= 2 ? {} : { from: n - 1 };
        return [
          text([126, line(n)], times(b, n), 22, when),
          text([288, line(n)], `= ${power(B, n)}`, 26, {
            ...when,
            ink: n === e ? "good" : "word",
          }),
        ];
      }),
      { taps: [[170, line(2)], ...upTo(3, e).map((n): P => [170, line(n)])] },
    ),
  );
  return {
    prompt: s.m.mq.exponentForm(times(b, e)),
    answer,
    steps: [
      row(w.start, 0),
      row(w.counted(B, E), e, { tap: w.tapCount }),
      row(w.short(B, E), e + 1, {
        ...ask(s.rng, w.askShort, answer, [
          [power(E, b), w.turned(B, E)],
          [`${B} × ${E}`, w.plusOnly(B, E)],
        ]),
      }),
      show(w.yours),
    ],
    another: [
      grow(w.grow(B), 0),
      grow(w.stays(B), 1, {
        ...ask(s.rng, w.askStays, B, [
          [f(1), w.grows],
          [f(2), w.grows],
        ]),
      }),
      grow(w.reached(B, E, answer), e - 1, { tap: w.tapLine }),
      show(w.yoursGrow),
    ],
  };
}

/** "2⁵ = ?" */
function workOut(s: Setting, ownBase: number, ownExp: number): HowTo | null {
  if (ownExp < 2) return null;
  const kind = Math.min(ownExp, 4);
  const [b, e] = s.exact
    ? [ownBase, ownExp]
    : kind === 2
      ? [
          pick(
            s.rng,
            [3, 4, 5, 6].filter((n) => n !== ownBase),
          ),
          2,
        ]
      : // The base and the exponent are never the same number: 3³ does not show which 3 counts.
        [
          pick(
            s.rng,
            (kind === 3 ? [2, 4] : [2, 3]).filter((n) => n !== ownBase),
          ),
          kind,
        ];
  const w = words12(s).exponent;
  const v = b ** e;
  const [B, E, V] = [b, e, v].map(f);
  const p = power(B, e);
  const y = (i: number) => 22 + i * 38;
  const work = stepOn(
    drawn(
      e * 38 + 12,
      w.altWork(p),
      [
        text([170, y(0)], p, 30, { to: 0 }),
        text([170, y(0)], times(b, e), 28, { from: 1 }),
        ...upTo(2, e).map((k) =>
          text([170, y(k - 1)], `${f(b ** (k - 1))} × ${B} = ${f(b ** k)}`, 28, {
            from: k,
            ink: k === e ? "good" : "word",
          }),
        ),
      ],
      { taps: [[170, y(0)], ...upTo(2, e).map((k): P => [170, y(k - 1)])] },
    ),
  );
  const steps = [
    work(w.means(B, E), 0),
    work(w.meansSum(p, times(b, e)), 1, {
      ...ask(s.rng, w.askMeans(p), times(b, e), [
        // 2 × 2 is 2 + 2: then that choice is not wrong, and it is left out.
        ...(b * e === v ? [] : [[`${B} × ${E}`, w.notThat(B, E, f(b * e))] as [string, string]]),
        ...(e > 3 || e ** b === v ? [] : [[times(e, b), w.turnedSum] as [string, string]]),
      ]),
    }),
    work(w.worked(p, V), e, { tap: w.tapWork }),
    show(w.yoursWork),
  ];
  return {
    prompt: `${p} = ?`,
    answer: V,
    steps,
    // More than 36 friends in one row cannot be told apart.
    another: e === 4 ? inPairs(s, b) : v > 36 ? [] : tree(s, b, e),
  };
}

/** 1 child tells 3 friends, and each of them tells 3 more. */
function tree(s: Setting, b: number, e: number) {
  const w = words12(s).exponent;
  const [B, E, V] = [b, e, b ** e].map(f);
  const p = power(B, e);
  const y = (r: number) => 16 + r * 50;
  const x = (r: number, i: number) => 14 + ((i + 0.5) * 262) / b ** r;
  const size = (r: number) => Math.min(10, 100 / b ** r + 1);
  const pic = stepOn(
    drawn(
      e * 50 + 34,
      w.altTree(B),
      [
        ...upTo(0, e).flatMap((r) => {
          const when = r <= 1 ? {} : { from: r - 1 };
          const dots = upToN(b ** r);
          return [
            ...(r
              ? [
                  path(
                    "thin",
                    dots
                      .map((i) => `M${x(r - 1, Math.floor(i / b))},${y(r - 1)} L${x(r, i)},${y(r)}`)
                      .join(" "),
                    when,
                  ),
                ]
              : []),
            ...dots.map((i) => disc(r % 2 ? "a" : "b", [x(r, i), y(r)], size(r), when)),
            ...(r
              ? [
                  text([310, y(r)], f(b ** r), 24, {
                    ...when,
                    ink: r === e ? "good" : "word",
                  }),
                ]
              : []),
          ];
        }),
        ringBox(2, y(e) - 16, 334, 32, { from: e }),
      ],
      { taps: upTo(2, e + 1).map((r): P => [150, y(Math.min(r, e))]) },
    ),
  );
  return [
    pic(w.tree(B), 0),
    pic(w.next(`${B} × ${B} = ${f(b * b)}`), 1, {
      ...ask(
        s.rng,
        w.askNext(B),
        f(b * b),
        // 2 + 2 is 2 × 2, and 4 + 4 is the child's own answer to 2³: then one friend more.
        b === 2 || f(2 * b) === plain(s.own.answer)
          ? [[f(b + 1), w.oneMore(B)]]
          : [[f(2 * b), w.addsOnly(B)]],
      ),
    }),
    ...(e > 2 ? [pic(w.rows(E, V), e - 1, { tap: w.tapRow })] : []),
    pic(w.lastRow(p, V), e),
    show(w.yoursTree),
  ];
}

/** 3⁴ is (3 × 3) × (3 × 3). */
function inPairs(s: Setting, b: number) {
  const w = words12(s).exponent;
  const [B, Q, V] = [b, b * b, b ** 4].map(f);
  const p = power(B, 4);
  const mid = [92, 248];
  const pic = stepOn(
    drawn(
      158,
      w.altPairs,
      [
        ...mid.map((x) => text([x, 27], times(b, 2), 28)),
        text([170, 27], "×", 28, { ink: "soft" }),
        ringBox(mid[0] - 54, 6, 108, 40),
        ringBox(mid[1] - 54, 6, 108, 40),
        ...mid.map((x) => text([x, 76], Q, 30, { from: 1 })),
        text([170, 76], "×", 28, { from: 2, ink: "lit" }),
        text([170, 128], `${p} = ${V}`, 32, { from: 2, ink: "good" }),
      ],
      {
        taps: [
          [92, 26],
          [170, 76],
        ],
      },
    ),
  );
  return [
    pic(w.pairs(p), 0),
    pic(w.pair(`${B} × ${B} = ${Q}`), 1, {
      ...ask(
        s.rng,
        w.askPair,
        Q,
        b === 2 ? [[f(8), w.threeOfThem(B)]] : [[f(2 * b), w.pairSum(`${B} + ${B}`)]],
      ),
    }),
    pic(w.both(`${Q} × ${Q} = ${V}`), 2, {
      ...ask(s.rng, w.askBoth, `${Q} × ${Q}`, [[`${Q} + ${Q}`, w.bothMultiply]]),
    }),
    show(w.yoursPairs),
  ];
}

// ---------- A number in the place of x ----------

export function howToSubstitute(s: Setting): HowTo | null {
  const own = plain(s.own.prompt);
  const square = own.includes("²");
  const [ownX, ...ownRest] = numbersIn(own);
  const ownThree = () => {
    const [a, b] = square ? [2, ownRest[0]] : ownRest;
    return a && b !== undefined ? { x: ownX, a, b } : null;
  };
  const made = ownOr(s, ownThree, () => {
    const x = randomInt(s.rng, 3, square ? 6 : 7);
    const a = randomInt(s.rng, 2, 5);
    const b = randomInt(s.rng, 2, 9);
    if (x === ownX || x === b || a === b || (!square && a === x)) return null;
    return { x, a, b };
  });
  if (!made) return null;
  const { x, a, b } = made;
  const w = words12(s).letter;
  const [X, A, N] = [x, a, b].map(f);
  const first = square ? x * x : a * x;
  const [F, T] = [first, first + b].map(f);
  const term = square ? power("x", 2) : `${A}x`;
  const product = square ? `${X} × ${X}` : `${A} × ${X}`;
  const loose = `${F} + ${N} = ${T}`;
  const y = [22, 62, 102, 142];
  const lines = stepOn(
    drawn(
      162,
      w.altLines,
      [
        text([170, y[0]], `${term} + ${N}`, 30),
        text([170, y[1]], `${product} + ${N}`, 30, { from: 1 }),
        text([170, y[2]], `${F} + ${N}`, 30, { from: 2 }),
        text([170, y[3]], T, 34, { from: 3, ink: "good" }),
      ],
      { taps: y.map((h): P => [170, h]) },
    ),
  );
  /** Nine loose ones and six bags fit in the picture. */
  const fits = b <= 9 && (square || a <= 6);
  const joined = square ? `${X}² + ${N}` : `${A}${X} + ${N}`;
  const another = [
    lines(w.swap(X), 0),
    lines(w.swapped(`${product} + ${N}`), 1, {
      ...ask(s.rng, w.askLine, `${product} + ${N}`, [
        square ? [`${X} × 2 + ${N}`, w.notDouble(X)] : [joined, w.notDigits(A, X)],
        [`${square ? X : A} + ${X} + ${N}`, square ? w.notDouble(X) : w.notPlus(term)],
      ]),
    }),
    lines(w.timesFirst(loose), 3, { tap: w.tapLines }),
    show(w.yoursLines),
  ];
  const prompt = s.m.mq.substitute(X, `${term} + ${N}`);
  if (square) {
    const u = Math.min(26, 150 / x);
    const left = 24;
    const pic = stepOn(
      drawn(
        x * u + 44,
        w.altSquare,
        [
          text([left + (x * u) / 2, x * u + 26], term, 26, { to: 0 }),
          text([left + (x * u) / 2, x * u + 26], F, 26, { from: 1 }),
          box("pale", left, 6, x * u, x * u, { to: 0 }),
          ...upToN(x * x).map((i) =>
            disc("a", [left + ((i % x) + 0.5) * u, 6 + (Math.floor(i / x) + 0.5) * u], u * 0.36, {
              from: 1,
            }),
          ),
          text([212, 6 + (x * u) / 2], "+", 28, { ink: "soft" }),
          ...upToN(b).map((i) => disc("b", [246 + (i % 3) * 28, 20 + Math.floor(i / 3) * 28], 10)),
          text([274, x * u + 26], `= ${T}`, 28, { from: 2, ink: "good" }),
        ],
        {
          taps: [
            [left + 40, 50],
            [274, 40],
          ],
        },
      ),
    );
    return {
      prompt,
      answer: T,
      steps: !fits
        ? []
        : [
            pic(w.square, 0),
            pic(w.squareIs(X, `${product} = ${F}`), 1, {
              ...ask(s.rng, w.askSquare(term, X), product, [
                [`${X} × 2`, w.notDouble(X)],
                [`${X} + 2`, w.notTwo],
              ]),
            }),
            pic(w.loose(N, loose), 2, { tap: w.tapLoose }),
            show(w.yoursSquare),
          ],
      another,
    };
  }
  const wide = 212 / a;
  const mid = (i: number) => 8 + (i + 0.5) * wide;
  const bags = stepOn(
    drawn(
      126,
      w.altBags(A),
      [
        ...upToN(a).flatMap((i) => [
          path(
            "b",
            `M${mid(i) - 9},12 h18 l-4,14 q18,8 18,30 q0,14 -14,14 h-18 q-14,0 -14,-14 q0,-22 18,-30 Z`,
          ),
          text([mid(i), 52], "x", 26, { to: 1 }),
          text([mid(i), 52], X, 26, { from: 2, ink: "lit" }),
        ]),
        text([112, 100], term, 26, { to: 0 }),
        text([112, 100], `${A} × x`, 26, { from: 1, to: 1 }),
        text([112, 100], `${product} = ${F}`, 24, { from: 2 }),
        text([228, 44], "+", 28, { ink: "soft" }),
        ...upToN(b).map((i) => disc("a", [256 + (i % 3) * 26, 18 + Math.floor(i / 3) * 26], 10)),
        text([282, 100], `= ${T}`, 28, { from: 3, ink: "good" }),
      ],
      {
        taps: [
          [112, 40],
          [112, 40],
          [282, 20],
        ],
      },
    ),
  );
  return {
    prompt,
    answer: T,
    steps: !fits
      ? []
      : [
          bags(w.bags(term, A), 0),
          bags(w.meansTimes(`${A}\u00a0×\u00a0x`), 1, {
            ...ask(s.rng, w.askTerm(term), `${A} × x`, [[`${A} + x`, w.notPlus(term)]]),
          }),
          bags(w.filled(X, `${product} = ${F}`), 2, { tap: w.tapFill(X) }),
          bags(w.loose(N, loose), 3, { tap: w.tapLoose }),
          show(w.yours),
        ],
    another,
  };
}

// ---------- Sums with powers and roots ----------

type Sum = {
  /** The sum, shorter on every line; the last line is the answer. */
  lines: string[];
  /** The part that comes first, its value, a part that does not, and why. */
  first: string;
  value: number;
  notFirst: [string, string];
  /** What the first of the two parts below is taken for, and the reply. */
  mixUp: [number, string];
  /** What is said when the first line has changed, with the reason. */
  why: string;
  /** Everything after the first line, sum by sum. */
  rest: string;
  /** Cut at the + or −: each part, how it is worked out, and what it is. */
  parts: [{ text: string; work: string; is: number }, { text: string; work: string; is: number }];
  sign: "+" | "−";
};

export function howToMixedPowers(s: Setting): HowTo | null {
  const own = plain(s.own.prompt);
  const w = words12(s).mixed;
  // The same small number as in the child's sum: 2, 3, or 4 and 5.
  const small = [...own.replace(/\)²/, ")")].map((c) => DIGITS.indexOf(c)).find((i) => i >= 0) ?? 2;
  const bracket = /\((\d+) \+ (\d+)\)/.exec(own);
  const ownTotal = bracket ? Number(bracket[1]) + Number(bracket[2]) : 0;
  const made = search((): Sum | null => {
    const e = small >= 4 ? randomInt(s.rng, 4, 5) : small;
    const a = e === 2 ? randomInt(s.rng, 3, 5) : e === 5 ? 2 : pick(s.rng, [2, 3]);
    const pow = a ** e;
    // Beside a big power only a small number: about as hard as the child's own sum.
    const [b, c] = [randomInt(s.rng, 2, pow > 30 ? 4 : 9), randomInt(s.rng, 2, 9)];
    const p = power(f(a), e);
    const powWork = `${times(a, e)} = ${f(pow)}`;
    const mix: [number, string] = [a * e, w.timesSmall(`${f(a)} × ${f(e)}`)];
    // Another power and another number beside it: never half of the child's own sum worked out.
    if (own.includes(p) || new RegExp(`(?<!\\d)${b}(?!\\d)`).test(own)) return null;
    if (b === c || a * e === pow) return null;
    if (own.startsWith("(")) {
      const n = a + b;
      if (n > 9 || a === b || n === ownTotal) return null;
      return {
        lines: [
          `(${f(a)} + ${f(b)})² − ${f(c)}`,
          `${f(n)}² − ${f(c)}`,
          `${f(n * n)} − ${f(c)}`,
          f(n * n - c),
        ],
        first: `${f(a)} + ${f(b)}`,
        value: n,
        notFirst: [`${f(b)}²`, w.bracketFirst],
        mixUp: [a * a + b * b, w.notEach],
        why: w.value(`${f(a)} + ${f(b)} = ${f(n)}`),
        rest: w.restPower(
          `${f(n)} × ${f(n)} = ${f(n * n)}`,
          `${f(n * n)} − ${f(c)} = ${f(n * n - c)}`,
        ),
        parts: [
          {
            text: `(${f(a)} + ${f(b)})²`,
            work: `${f(n)}² = ${f(n)} × ${f(n)} = ${f(n * n)}`,
            is: n * n,
          },
          { text: f(c), work: "", is: c },
        ],
        sign: "−",
      };
    }
    if (own.startsWith("√")) {
      const r = randomInt(s.rng, 3, 6);
      if (own.startsWith(`√${r * r} `)) return null;
      return {
        lines: [
          `√${f(r * r)} × ${f(b)} + ${p}`,
          `${f(r)} × ${f(b)} + ${f(pow)}`,
          `${f(r * b)} + ${f(pow)}`,
          f(r * b + pow),
        ],
        first: `√${f(r * r)}`,
        value: r,
        notFirst: [`${f(b)} + ${p}`, w.plusLast],
        mixUp: [r * r * b, w.rootGone(f(r * r))],
        why: w.andPower(w.because(`√${f(r * r)}`, f(r), times(r, 2) + ` = ${f(r * r)}`), p, f(pow)),
        rest: w.rest(
          `${f(r)} × ${f(b)} = ${f(r * b)}`,
          "+",
          `${f(r * b)} + ${f(pow)} = ${f(r * b + pow)}`,
        ),
        parts: [
          { text: `√${f(r * r)} × ${f(b)}`, work: `${f(r)} × ${f(b)} = ${f(r * b)}`, is: r * b },
          { text: p, work: powWork, is: pow },
        ],
        sign: "+",
      };
    }
    if (own.startsWith("∛")) {
      const r = randomInt(s.rng, 2, 4);
      const n = r ** 3;
      if (pow === r || own.startsWith(`∛${n} `)) return null;
      const because = w.because(`∛${f(n)}`, f(r), `${times(r, 3)} = ${f(n)}`);
      return {
        lines: [`∛${f(n)} + ${p}`, `${f(r)} + ${f(pow)}`, f(r + pow)],
        first: `∛${f(n)}`,
        value: r,
        notFirst: [`${f(n)} + ${p}`, w.rootOnly(f(n))],
        mixUp: [n, w.cubeGone(f(n))],
        why: w.andPower(because, p, f(pow)),
        rest: w.restShort(`${f(r)} + ${f(pow)} = ${f(r + pow)}`),
        parts: [
          { text: `∛${f(n)}`, work: because, is: r },
          { text: p, work: powWork, is: pow },
        ],
        sign: "+",
      };
    }
    if (own.includes("−")) {
      return {
        lines: [
          `${p} × ${f(b)} − ${f(c)}`,
          `${f(pow)} × ${f(b)} − ${f(c)}`,
          `${f(pow * b)} − ${f(c)}`,
          f(pow * b - c),
        ],
        first: p,
        value: pow,
        notFirst: [`${f(b)} − ${f(c)}`, w.minusLast],
        mixUp: [a * e * b, w.timesSmall(`${f(a)} × ${f(e)} × ${f(b)}`)],
        why: w.value(powWork),
        rest: w.rest(
          `${f(pow)} × ${f(b)} = ${f(pow * b)}`,
          "−",
          `${f(pow * b)} − ${f(c)} = ${f(pow * b - c)}`,
        ),
        parts: [
          { text: `${p} × ${f(b)}`, work: `${f(pow)} × ${f(b)} = ${f(pow * b)}`, is: pow * b },
          { text: f(c), work: "", is: c },
        ],
        sign: "−",
      };
    }
    return {
      lines: [
        `${p} + ${f(b)} × ${f(c)}`,
        `${f(pow)} + ${f(b)} × ${f(c)}`,
        `${f(pow)} + ${f(b * c)}`,
        f(pow + b * c),
      ],
      first: p,
      value: pow,
      notFirst: [`${p} + ${f(b)}`, w.plusLast],
      mixUp: mix,
      why: w.value(powWork),
      rest: w.rest(
        `${f(b)} × ${f(c)} = ${f(b * c)}`,
        "+",
        `${f(pow)} + ${f(b * c)} = ${f(pow + b * c)}`,
      ),
      parts: [
        { text: p, work: powWork, is: pow },
        { text: `${f(b)} × ${f(c)}`, work: `${f(b)} × ${f(c)} = ${f(b * c)}`, is: b * c },
      ],
      sign: "+",
    };
  });
  if (!made) return null;
  return mixed(s, made);
}

function mixed(s: Setting, x: Sum): HowTo {
  const w = words12(s).mixed;
  const [sum] = x.lines;
  const answer = x.lines.at(-1)!;
  const last = x.lines.length - 1;
  const y = (i: number) => 24 + i * 42;
  const pic = stepOn(
    drawn(
      last * 42 + 48,
      w.altLines(sum),
      x.lines.map((t, i) =>
        text([170, y(i)], t, i === last ? 34 : 30, {
          ...(i ? { from: i } : {}),
          ink: i === last ? "good" : "word",
        }),
      ),
      { taps: x.lines.slice(1).map((_, i): P => [170, y(i)]) },
    ),
  );
  const at: [number, number] = [98, 262];
  const wide: [number, number] = [172, 116];
  const [one, two] = x.parts;
  const cut = stepOn(
    drawn(
      168,
      w.altParts,
      [
        ...x.parts.flatMap((part, i) => [
          ringBox(at[i] - wide[i] / 2, 8, wide[i], 46),
          text([at[i], 31], part.text, part.text.length > 9 ? 22 : 26),
          text([at[i], 88], f(part.is), 30, { from: i + 1 }),
          open(
            "thin",
            [
              [at[i], 58],
              [at[i], 70],
            ],
            { from: i + 1 },
          ),
        ]),
        text([(at[0] + wide[0] / 2 + at[1] - wide[1] / 2) / 2, 31], x.sign, 30, { ink: "lit" }),
        text([194, 88], x.sign, 30, { from: 2, ink: "lit" }),
        text([170, 140], answer, 34, { from: 3, ink: "good" }),
      ],
      {
        taps: [
          [at[0], 31],
          [at[1], 31],
          [194, 88],
        ],
      },
    ),
  );
  const joined = `${f(one.is)} ${x.sign} ${f(two.is)} = ${answer}`;
  return {
    prompt: `${sum} = □`,
    answer,
    steps: [
      pic(w.start, 0),
      pic(x.why, 1, {
        ...ask(s.rng, w.askFirst, x.first, [x.notFirst]),
      }),
      pic(x.rest, last, { tap: w.tapRest }),
      show(w.yours),
    ],
    another: [
      cut(w.parts(x.sign), 0),
      cut(w.partIs(one.work), 1, {
        ...ask(s.rng, w.askPart(one.text), f(one.is), [[f(x.mixUp[0]), x.mixUp[1]]]),
      }),
      cut(two.work ? w.second(two.work) : w.secondIs(f(two.is)), 2, { tap: w.tapSecond }),
      cut(w.join(joined), 3, { tap: w.tapJoin }),
      show(w.yoursParts),
    ],
  };
}
