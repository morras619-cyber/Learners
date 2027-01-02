/**
 * Add and subtract fractions (Grades 5-7). The idea: only pieces of the same size can be counted
 * together. First way: a picture (colour, or cut the pieces until they match). Second way: a
 * number line, or counting in the bottom numbers.
 */
import { pick, randomInt } from "../numbers";
import type { Scene, Step } from "../tutor";
import { cap, f, line, lines, say, search, ticks, tok, ownOr } from "./kit";
import type { HowTo, Setting } from "./kit";
import { HAS_WORD, mix, mixedLesson, wholesLesson } from "./fractions-wholes";
import { howToMixedUnlike } from "./mixed-unlike";

type Fr = { n: number; d: number };
/** Only pieces both languages have a word for. */
const NAMED = [3, 4, 5, 6, 8, 10];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const wr = (x: Fr) => `${x.n}/${x.d}`;

export function howToFractions(s: Setting): HowTo | null {
  const { m, rng } = s;
  const h = s.h.fraction;
  const add = s.own.prompt.includes("+");
  const own = [...s.own.prompt.matchAll(/(?:(\d+)\s)?(\d+)\/(\d+)/g)].map((x) => ({
    w: Number(x[1] ?? 0),
    n: +x[2],
    d: +x[3],
  }));
  if (own.length !== 2) return null;
  const mixed = own.some((x) => x.w > 0);
  // Pieces that make a whole, or a whole that must be opened first.
  const [p, q] = own.map((x) => x.n / x.d);
  const crosses = add ? p + q > 1 - 1e-9 : p < q - 1e-9;
  if (crosses && own[0].d === own[1].d) return wholesLesson(s, [own[0], own[1]], add);
  // Different sizes: wholes in the child's sum are wholes in the example.
  if (mixed && own[0].d !== own[1].d) return howToMixedUnlike(s, [own[0], own[1]], add);
  if (mixed && own[0].d === own[1].d) return mixedLesson(s, [own[0], own[1]], add);
  const [d1, d2] = own.map((x) => x.d);
  const same = d1 === d2;
  const related = d1 % d2 === 0 || d2 % d1 === 0;
  const op = add ? "+" : "−";
  // Grade 4 adds thirds to eighths only: no tenths in the example.
  const known = (s.params as { denominators?: number[] } | null)?.denominators;
  const sizes = s.grade === 4 && known ? NAMED.filter((d) => known.includes(d)) : NAMED;
  const ownSum = () => {
    const [a, b] = own.map(({ n, d }): Fr => ({ n, d }));
    const d = (a.d * b.d) / gcd(a.d, b.d);
    const [x, y] = [(a.n * d) / a.d, (b.n * d) / b.d];
    const n = add ? x + y : x - y;
    // Pieces with a word of their own, and never exactly one whole.
    if (n <= 0 || n === d || ![a.d, b.d, d].every((x) => HAS_WORD.includes(x))) return null;
    return { a, b, x: { n: x, d }, y: { n: y, d }, answer: { n, d } };
  };
  const drawnSum = () => {
    let a: Fr, b: Fr;
    if (same) {
      const d = pick(rng, sizes);
      a = { n: randomInt(rng, 1, d - 1), d };
      b = { n: randomInt(rng, 1, d - 1), d };
    } else {
      const pairs = related
        ? [
            [2, 4],
            [2, 6],
            [2, 8],
            [2, 10],
            [3, 6],
            [4, 8],
            [5, 10],
          ]
        : [
            [2, 3],
            [2, 5],
          ];
      const [small, big] = pick(rng, pairs);
      a = { n: randomInt(rng, 1, small - 1), d: small };
      b = { n: randomInt(rng, 1, big - 1), d: big };
    }
    const d = (a.d * b.d) / gcd(a.d, b.d);
    const [x, y] = [(a.n * d) / a.d, (b.n * d) / b.d];
    const n = add ? x + y : x - y;
    // Past one whole only when the child's own sum is; and nothing left to simplify.
    if (n <= 0 || (crosses ? n <= d : n >= d) || gcd(n, d) !== 1) return null;
    const answer = { n, d };
    const shown = crosses ? mix({ w: 1, n: n - d, d }) : wr(answer);
    if ([s.own.answer, ...(s.own.choices ?? [])].some((c) => c.replace(/ /g, "\u00a0") === shown))
      return null;
    if (wr(a) === wr(own[0]) && wr(b) === wr(own[1])) return null;
    return { a, b, x: { n: x, d }, y: { n: y, d }, answer };
  };
  const picked = s.exact ? ownSum() : search(drawnSum, 2000);
  if (!picked) return null;
  const { a, b, x, y, answer } = picked;
  const d = answer.d;
  const many = m.mq.fractionPlural;
  const one = m.mq.fractionPartName;
  const pieces = (q: Fr) => `${f(q.n)} ${q.n === 1 ? one(q.d) : many(q.d)}`;
  const strips = (...qs: Fr[]): Scene => ({
    kind: "visual",
    visual: { kind: "fractionStrips", strips: qs.map((q) => ({ ...q, label: wr(q) })) },
  });
  const sum = `${wr(a)} ${op} ${wr(b)}`;
  const whole = mixed ? [say(h.yoursWhole, line(s.own.prompt))] : [];
  const keep = say(h.keep(many(d), f(d)), line(`${wr(x)} ${op} ${wr(y)} = ${wr(answer)}`));
  // More pieces than one whole has: swap a full set for 1.
  const over = { n: answer.n - d, d };
  const final = crosses ? mix({ w: 1, ...over }) : wr(answer);
  const swap = crosses
    ? [
        say(
          `${s.h.wholes.makeWhole(pieces({ n: d, d }), pieces(answer), pieces(over))} ${s.h.wholes.answer(final)}`,
          strips({ n: d, d }, over),
        ),
      ]
    : [];
  const base = { prompt: `${sum} = ?`, answer: final };

  if (same) {
    const end = Math.max(a.n, answer.n);
    const mark = (n: number, tone: "units" | "answer") => ({ at: n, label: `${n}/${d}`, tone });
    const ruler = (...marks: ReturnType<typeof mark>[]): Scene => ({
      kind: "ruler",
      from: 0,
      to: d,
      marks: [
        ...ticks(0, d, d),
        { at: 0, label: "0", tone: "muted" },
        { at: d, label: "1", tone: "muted" },
        ...marks,
      ],
    });
    return {
      ...base,
      steps: [
        say(h.sameSize(many(d)), { kind: "bar", d, a: 0, b: 0 }),
        say(h.colour(pieces(a)), { kind: "bar", d, a: a.n, b: 0 }),
        add
          ? say(h.moreSame(pieces(b)), { kind: "bar", d, a: a.n, b: b.n })
          : say(h.takeSame(pieces(b)), { kind: "bar", d, a: end - b.n, b: 0 }),
        say(h.countPieces(pieces(answer)), {
          kind: "bar",
          d,
          a: add ? a.n : answer.n,
          b: add ? b.n : 0,
        }),
        keep,
        say(h.yoursSame(add), line(s.own.prompt)),
        ...whole,
      ],
      another: [
        say(h.line(f(d)), ruler()),
        say(h.walk(pieces(a)), ruler(mark(a.n, "units"))),
        say(
          add ? h.walkMore(pieces(b), wr(answer)) : h.walkBack(pieces(b), wr(answer)),
          ruler(mark(a.n, "units"), mark(answer.n, "answer")),
        ),
        say(h.yoursLine, line(s.own.prompt)),
        ...whole,
      ],
    };
  }

  // Different pieces: cut until they match.
  const cuts: Step[] = [];
  const now: [Fr, Fr] = [a, b];
  (
    [
      [a, x],
      [b, y],
    ] as const
  ).forEach(([from, to], i) => {
    if (from.d === d) return;
    now[i] = to;
    cuts.push(
      say(
        `${h.cut(one(from.d), f(d / from.d), many(d))} ${h.sameAmount(pieces(from), pieces(to))}`,
        strips(...now),
      ),
    );
  });
  const listOf = (q: number) => Array.from({ length: d / q }, (_, i) => f(q * (i + 1))).join(", ");
  const changed = [
    { from: a, to: x },
    { from: b, to: y },
  ].filter((c) => c.from.d !== d);
  const topSum = `${f(x.n)} ${op} ${f(y.n)} = ${f(answer.n)}`;
  return {
    ...base,
    steps: [
      say(h.different(cap(many(a.d)), many(b.d), add), strips(a, b)),
      ...cuts,
      say(
        (add ? h.addPieces : h.takePieces)(pieces(x), pieces(y), pieces(answer)),
        crosses ? strips(x, y) : strips(x, y, answer),
      ),
      ...(crosses ? swap : [keep]),
      say(h.yoursCut, line(s.own.prompt)),
      ...whole,
    ],
    another: [
      say(
        h.lists(f(a.d), listOf(a.d), f(b.d), listOf(b.d), f(d)),
        lines(
          [tok(`${f(a.d)}:`, "muted"), tok(listOf(a.d))],
          [tok(`${f(b.d)}:`, "muted"), tok(listOf(b.d))],
        ),
      ),
      ...changed.map(({ from, to }) =>
        say(h.times(f(from.d), f(to.d), f(d / from.d)), line(`${wr(from)} = ${wr(to)}`)),
      ),
      say(h.tops(topSum, add), line(`${wr(x)} ${op} ${wr(y)} = ${wr(answer)}`)),
      ...swap,
      say(h.yoursLists, line(s.own.prompt)),
      ...whole,
    ],
  };
}
