/**
 * Mixed numbers with different bottom numbers (Grades 6 and 7): 3 1/4 − 1 2/3. First way: cut the
 * pieces to the same size, open a whole where there are too few (or make a new one), and keep
 * wholes and pieces apart. Second way: count up on a number line where a whole must be opened;
 * else change everything into pieces. The bottom numbers are small, so that the idea stays in view.
 */
import { pick, randomInt } from "../numbers";
import type { DoStep } from "./act";
import { W, arrow, box, disc, drawn, open, path, text, type P, type Part } from "./draw";
import { mix, type Mixed } from "./fractions-wholes";
import { cap, f, search, type HowTo, type Setting, ownOr } from "./kit";
import { ask, askEither, show } from "./kit-3";
import { stepOn, words6 } from "./kit-6";
import { under } from "./under";

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const fr = (n: number, d: number) => `${n}/${d}`;
const RELATED = [
  [2, 4],
  [2, 6],
  [3, 6],
  [2, 8],
  [4, 8],
  [2, 10],
  [5, 10],
  [3, 12],
  [4, 12],
  [6, 12],
];
const OTHER = [
  [2, 3],
  [3, 4],
  [2, 5],
  [4, 6],
  [3, 5],
];
type Sum = { a: Mixed; b: Mixed; d: number; x: number; y: number; crosses: boolean; out: Mixed };

type Word = string | { n: number; d: number };
/** A line of numbers with fractions between them, in the middle of the drawing. */
function written(words: Word[], y: number, size: number, when: object = {}): Part[] {
  const wide = (w: Word) =>
    (typeof w === "string" ? w.length : Math.max(fr(w.n, 1).length, fr(w.d, 1).length) - 2) *
      size *
      0.62 +
    8;
  let at = W / 2 - words.reduce((sum, w) => sum + wide(w), 0) / 2;
  return words.map((w) => {
    const x = at + wide(w) / 2;
    at += wide(w);
    return text([x, y], typeof w === "string" ? w : fr(w.n, w.d), size, when);
  });
}
const parted = (w: number, n: number, d: number): Word[] => [...(w ? [f(w)] : []), { n, d }];

export function howToMixedUnlike(s: Setting, own: [Mixed, Mixed], add: boolean): HowTo | null {
  const [p, q] = own;
  const related = p.d % q.d === 0 || q.d % p.d === 0;
  const parts = p.n / p.d + (add ? 1 : -1) * (q.n / q.d);
  const crosses = add ? parts > 1 - 1e-9 : parts < 1e-9;
  const wholeLeft = p.w - q.w - (crosses ? 1 : 0) > 0;
  const ownSum = (): Sum | null => {
    const d = (p.d * q.d) / gcd(p.d, q.d);
    const [x, y] = [(p.n * d) / p.d, (q.n * d) / q.d];
    const n = (add ? x + y : x - y) + (crosses ? (add ? -d : d) : 0);
    const w = p.w + (add ? q.w : -q.w) + (crosses ? (add ? 1 : -1) : 0);
    // Nothing left to simplify, and pieces that have a name.
    if (n <= 0 || n >= d || w < 0 || gcd(n, d) > 1 || !words6(s).unlike.piece[d]) return null;
    return { a: p, b: q, d, x, y, crosses, out: { w, n, d } };
  };
  const drawnSum = (): Sum | null => {
    const pair = pick(s.rng, related ? RELATED : OTHER);
    const [d1, d2] = randomInt(s.rng, 0, 1) ? pair : [pair[1], pair[0]];
    const d = (d1 * d2) / gcd(d1, d2);
    const [n1, n2] = [randomInt(s.rng, 1, d1 - 1), randomInt(s.rng, 1, d2 - 1)];
    // 2/4 is not a number to begin with.
    if (gcd(n1, d1) > 1 || gcd(n2, d2) > 1) return null;
    const [t1, t2] = [(n1 * d) / d1, (n2 * d) / d2];
    const n = add ? t1 + t2 : t1 - t2;
    if ((add ? n > d : n < 0) !== crosses || n === d || n === 0) return null;
    const left = crosses ? n + (add ? -d : d) : n;
    if (gcd(left, d) > 1) return null;
    const w2 = q.w ? 1 : 0;
    const w1 = add ? Math.min(p.w, 2) : w2 + (crosses ? 1 : 0) + (wholeLeft ? 1 : 0);
    const out = { w: w1 + (add ? w2 : -w2) + (crosses ? (add ? 1 : -1) : 0), n: left, d };
    const [a, b] = [
      { w: w1, n: n1, d: d1 },
      { w: w2, n: n2, d: d2 },
    ];
    const same = (u: Mixed, v: Mixed) => u.n * v.d === v.n * u.d;
    if (same(a, p) && same(b, q)) return null;
    if (
      [s.own.answer, ...(s.own.choices ?? [])].some((c) => c.replace(/ /g, "\u00a0") === mix(out))
    )
      return null;
    return { a, b, d, x: t1, y: t2, crosses, out };
  };
  const x = s.exact ? ownSum() : search(drawnSum, 3000);
  if (!x) return null;
  // Five whole bars fit next to each other.
  const fits = (add ? Math.max(x.out.w, x.a.w + x.b.w) : x.a.w) <= 5;
  return {
    prompt: `${mix(x.a)} ${add ? "+" : "−"} ${mix(x.b)} = ?`,
    answer: mix(x.out),
    steps: fits ? apart(s, x, add) : [],
    another: crosses && !add ? countUp(s, x) : inPieces(s, x, add),
  };
}

/** Whole bars above, and two places for a bar of pieces below. */
function apart(s: Setting, { a, b, d, x, y, crosses, out }: Sum, add: boolean): DoStep[] {
  const w = words6(s).unlike;
  const many = (k: number) => w.piece[k][1];
  const op = add ? "+" : "−";
  const wide = 158;
  const lane = [6, W - 6 - wide];
  const [barY, high] = [104, 40];
  const parts: Part[] = [];
  /** `n` pieces of size `by` from piece `k` on, in one of the two places. */
  const pieces = (
    side: number,
    by: number,
    k: number,
    n: number,
    ink: Part["ink"],
    from: number,
    to?: number,
  ) => {
    for (let i = 0; i < n; i++)
      parts.push(box(ink, lane[side] + ((k + i) * wide) / by, barY, wide / by, high, { from, to }));
  };
  const bars = (k: number, ink: Part["ink"], from: number, to?: number) => {
    const at = 6 + k * 68;
    parts.push(box(ink, at, 58, 60, 32, { from, to }), text([at + 30, 74], "1", 20, { from, to }));
  };
  const sum = (l: Word[], from: number, to?: number) =>
    parts.push(...written(l, 25, 21, { from, to }));
  const total = f(out.w);
  const changes = [
    ...(a.d === d ? [] : [`${fr(a.n, a.d)} = ${fr(x, d)}`]),
    ...(b.d === d ? [] : [`${fr(b.n, b.d)} = ${fr(y, d)}`]),
  ].join(", ");
  const [small, large] = [a.d, b.d].sort((p, q) => p - q);
  const tooMany = w.piece[small + large] ? small + large : null;
  const question = ask(s.rng, w.askCut(many(a.d), many(b.d)), many(d), [
    ...(tooMany && tooMany !== d
      ? [
          [many(tooMany), w.noCut(many(tooMany % small ? small : large), many(tooMany))] as [
            string,
            string,
          ],
        ]
      : []),
    [many(d === large ? small : large), w.noGlue(many(d === large ? small : large))],
  ]);
  const whole = `${mix(a)} ${op} ${mix(b)} = ${mix(out)}`;
  sum([...parted(a.w, a.n, a.d), op, ...parted(b.w, b.n, b.d)], 0, 0);
  const steps: ((go: ReturnType<typeof stepOn>) => DoStep)[] = [
    (go) => go(w.start(cap(many(a.d)), many(b.d)), 0),
    (go) => go(w.cut(changes), 1, question),
  ];
  const tapPieces: P = [W / 2, barY + high / 2];
  const taps: P[] = [];

  if (add) {
    for (let k = 0; k < a.w; k++) bars(k, "a", 0);
    for (let k = 0; k < b.w; k++) bars(a.w + k, "b", 0);
    pieces(0, a.d, a.n, a.d - a.n, "pale", 0, 0);
    pieces(0, a.d, 0, a.n, "a", 0, 0);
    pieces(1, b.d, b.n, b.d - b.n, "pale", 0, 0);
    pieces(1, b.d, 0, b.n, "b", 0, 0);
    sum([...parted(a.w, x, d), op, ...parted(b.w, y, d)], 1);
    pieces(0, d, x, d - x, "pale", 1, 1);
    pieces(0, d, 0, x, "a", 1, crosses ? 2 : undefined);
    pieces(1, d, y, d - y, "pale", 1, 1);
    pieces(1, d, 0, y, "b", 1, 1);
    // Pushed together: the first bar fills up, the rest lies in the second one.
    const fill = Math.min(d - x, y);
    pieces(0, d, x, fill, "b", 2, crosses ? 2 : undefined);
    if (!crosses) pieces(0, d, x + y, d - x - y, "pale", 2);
    if (crosses) {
      pieces(1, d, out.n, d - out.n, "pale", 2);
      pieces(1, d, 0, out.n, "b", 2);
      bars(a.w + b.w, "c", 3);
    }
    taps[1] = [lane[1] + wide / 2, barY + high / 2];
    taps[2] = [lane[0] + wide / 2, barY + high / 2];
    steps.push((go) => go(w.add(`${x} + ${y} = ${x + y}`, many(d)), 2, { tap: w.tapAdd }));
    if (crosses)
      steps.push((go) => go(w.swap(String(d), many(d), String(out.n)), 3, { tap: w.tapSwap }));
    const list = [a.w, b.w, crosses ? 1 : 0].filter(Boolean).map(f);
    steps.push((go) =>
      under(
        go(
          list.length > 1 ? w.wholes(`${list.join(" + ")} = ${total}`, mix(out)) : w.so(whole),
          crosses ? 3 : 2,
        ),
        whole,
      ),
    );
  } else {
    const gone = crosses ? 4 : 2;
    // The whole that is opened stands last.
    for (let k = 0; k < a.w; k++) {
      const opens = crosses && k === a.w - 1;
      const taken = !opens && k < b.w;
      bars(k, "a", 0, opens ? 2 : taken && b.w ? gone : undefined);
      if (taken) bars(k, "pale", gone + 1);
    }
    pieces(1, a.d, a.n, a.d - a.n, "pale", 0, 0);
    pieces(1, a.d, 0, a.n, "a", 0, 0);
    sum([...parted(a.w, x, d), op, ...parted(b.w, y, d)], 1, crosses ? 2 : undefined);
    pieces(1, d, x, d - x, "pale", 1);
    if (crosses) {
      sum([...parted(a.w - 1, x + d, d), op, ...parted(b.w, y, d)], 3);
      steps.push(
        (go) =>
          under(
            go(
              w.short(String(x), String(y)),
              2,
              askEither(
                w.askEnough(`${y} ${w.piece[d][y === 1 ? 0 : 1]}`, String(x)),
                [w.yes, w.no],
                1,
                w.lookEnough(String(x), String(y)),
              ),
            ),
            w.short(String(x), String(y)).split(". ")[0],
          ),
        (go) => go(w.opened(`${d} + ${x} = ${d + x}`, many(d)), 3, { tap: w.tapOpen(many(d)) }),
      );
      // Taken from the bar that was opened: it always has enough.
      pieces(0, d, 0, y, "c", 3, 3);
      pieces(0, d, y, d - y, "c", 3);
      pieces(0, d, 0, y, "pale", 4);
      pieces(1, d, 0, x, "a", 1);
      taps[2] = [6 + (a.w - 1) * 68 + 30, 74];
      taps[3] = [lane[0] + wide / 4, barY + high / 2];
      taps[4] = [36, 74];
    } else {
      pieces(1, d, 0, x, "a", 1, 1);
      pieces(1, d, 0, x - y, "a", 2);
      pieces(1, d, x - y, y, "pale", 2);
      taps[1] = [lane[1] + wide / 4, barY + high / 2];
      taps[2] = [36, 74];
    }
    const have = crosses ? x + d : x;
    const now = a.w - (crosses ? 1 : 0);
    const end = b.w ? gone + 1 : gone;
    steps.push(
      (go) =>
        go(
          w.take(`${have} − ${y} = ${out.n}`, b.w ? `${f(now)} − ${f(b.w)} = ${total}` : null),
          end,
          { tap: w.tapTake },
        ),
      (go) => under(go(w.so(whole), end), whole),
    );
  }
  for (let i = 0; i < 5; i++) taps[i] ??= tapPieces;
  const go = stepOn(drawn(barY + high + 4, w.alt(`${mix(a)} ${op} ${mix(b)}`), parts, { taps }));
  return [...steps.map((make) => make(go)), show(add ? w.yoursAdd : w.yoursTake)];
}

/** 1 2/3 to 2, to 3, to 3 1/4: no whole has to be opened. */
function countUp(s: Setting, { a, b, d, x, y, out }: Sum): DoStep[] {
  const w = words6(s).unlike;
  const [from, to] = [b.w, a.w + 1];
  const left = 24;
  const at = (v: number) => left + ((W - 2 * left) * (v - from)) / (to - from);
  const line = 98;
  const stops = [b.w + b.n / b.d, b.w + 1, ...(a.w > b.w + 1 ? [a.w] : []), a.w + a.n / a.d];
  const names = [fr(b.d - b.n, b.d), ...(stops.length > 3 ? [f(a.w - b.w - 1)] : []), fr(a.n, a.d)];
  const mixedAt = (v: Mixed, x0: number, ink?: Part["ink"]): Part[] =>
    v.w
      ? [
          text([x0 - 9, line + 38], f(v.w), 20, { ink }),
          text([x0 + 9, line + 38], fr(v.n, v.d), 15, { ink }),
        ]
      : [text([x0, line + 38], fr(v.n, v.d), 15, { ink })];
  const parts: Part[] = [
    open("line", [
      [6, line],
      [W - 6, line],
    ]),
    ...Array.from({ length: to - from + 1 }, (_, i): Part[] => [
      open("thin", [
        [at(from + i), line - 9],
        [at(from + i), line + 9],
      ]),
      text([at(from + i), line + 24], f(from + i), 19, { ink: "soft" }),
    ]).flat(),
    disc("spot", [at(stops[0]), line], 6),
    disc("spot", [at(stops.at(-1)!), line], 6),
    ...mixedAt(b, at(stops[0])),
    ...mixedAt(a, at(stops.at(-1)!)),
  ];
  const jumps = names.length;
  names.forEach((name, i) => {
    const [p, q] = [at(stops[i]), at(stops[i + 1])];
    const top = line - 14 - Math.min(26, (q - p) / 2.4);
    parts.push(
      path("ring", `M${p},${line - 8} Q${(p + q) / 2},${top - 14} ${q},${line - 8}`, {
        from: i + 1,
      }),
      arrow(
        [
          [q - 2, line - 14],
          [q, line - 7],
        ],
        { from: i + 1, ink: "ring" },
      ),
      text([(p + q) / 2, top - 22], name, 18, { ink: "lit", from: i + 1 }),
    );
  });
  const go = stepOn(
    drawn(154, w.altLine(mix(b), mix(a)), parts, {
      taps: names.map((_, i): P => [(at(stops[i]) + at(stops[i + 1])) / 2, line - 10]),
    }),
  );
  const [p, q] = [names[0], names.at(-1)!];
  const sum = `${fr(d - y, d)} + ${fr(x, d)} = ${fr(out.n, d)}`;
  return [
    go(w.up(mix(b), mix(a)), 0),
    go(w.jumped(names), jumps, { tap: w.tapJump }),
    under(go(w.match(p, q, sum), jumps), sum),
    under(go(w.together(mix(out)), jumps), `${mix(a)} − ${mix(b)} = ${mix(out)}`),
    show(w.yoursUp),
  ];
}

/** Everything in twelfths: 21 twelfths + 20 twelfths. */
function inPieces(s: Setting, { a, b, d, x, y, out }: Sum, add: boolean): DoStep[] {
  const w = words6(s).unlike;
  const many = w.piece[d][1];
  const [p, q] = [a.w * d + x, b.w * d + y];
  const n = add ? p + q : p - q;
  const op = add ? "+" : "−";
  const row = (words: Word[], i: number, from: number, ink?: Part["ink"]) =>
    written(words, 26 + i * 50, 22, { from, ink });
  const parts: Part[] = [
    ...row([...parted(a.w, a.n, a.d), "=", ...parted(a.w, x, d)], 0, 0).map((t) => ({
      ...t,
      to: 0,
    })),
    ...row([...parted(b.w, b.n, b.d), "=", ...parted(b.w, y, d)], 1, 0).map((t) => ({
      ...t,
      to: 1,
    })),
    ...row([...parted(a.w, x, d), "=", { n: p, d }], 0, 1),
    ...row([...parted(b.w, y, d), "=", { n: q, d }], 1, 2),
    ...row([{ n: p, d }, op, { n: q, d }, "=", { n, d }], 2, 3),
  ];
  const go = stepOn(
    drawn(154, w.altCount(many), parts, {
      taps: [
        [W / 2, 26],
        [W / 2, 76],
        [W / 2, 126],
      ],
    }),
  );
  const whole = `${mix(a)} ${op} ${mix(b)} = ${mix(out)}`;
  return [
    go(w.count(many, String(d)), 0),
    go(w.changed(f(p), f(q), many), 2, { tap: w.tapChange }),
    go(w.tops(`${f(p)} ${op} ${f(q)} = ${f(n)}`, w.piece[d][n === 1 ? 0 : 1]), 3, {
      tap: words6(s).multiply.tapNext,
    }),
    under(
      go(out.w ? w.back(String(d), w.wholesOf(f(out.w)), String(out.n)) : w.less(fr(n, d)), 3),
      whole,
    ),
    show(w.yoursCount),
  ];
}
