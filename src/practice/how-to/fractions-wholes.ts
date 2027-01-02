/**
 * Fractions with the same bottom number where the pieces make a new whole (3/5 + 4/5), or where a
 * whole must be opened first (4 1/5 − 1 3/5). First way: pieces and wholes apart. Second way: a
 * number line past the next whole.
 */
import { pick, randomInt } from "../numbers";
import type { Scene, Step } from "../tutor";
import { f, line, say, search, ticks, upTo } from "./kit";
import type { HowTo, Setting } from "./kit";

/** Whole number and pieces of one size: 2 3/5 is { w: 2, n: 3 } in fifths. */
export type Mixed = { w: number; n: number; d: number };
/** The parts with a word of their own: thirds, but no sevenths. */
export const HAS_WORD = [2, 3, 4, 5, 6, 8, 10];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
export const mix = ({ w, n, d }: Mixed) =>
  [w > 0 ? f(w) : "", n > 0 ? `${n}/${d}` : ""].filter(Boolean).join("\u00a0");

/** A line in wholes with a tick for every piece, and the numbers we stop at. */
function wholesRuler(from: number, to: number, d: number, stops: Mixed[]): Scene {
  return {
    kind: "ruler",
    from: from * d,
    to: to * d,
    marks: [
      ...ticks(from * d, to * d, d),
      ...upTo(from, to).map((w) => ({ at: w * d, label: f(w), tone: "muted" as const })),
      ...stops.map((x, i) => ({
        at: x.w * d + x.n,
        label: mix(x),
        tone: i === stops.length - 1 ? ("answer" as const) : ("units" as const),
      })),
    ],
  };
}

/** The child's own two numbers with their answer, not simplified. */
function ownMixed([a, b]: [Mixed, Mixed], add: boolean, over: boolean) {
  const d = a.d;
  const n = (add ? a.n + b.n : a.n - b.n) + (over ? (add ? -d : d) : 0);
  const w = (add ? a.w + b.w : a.w - b.w) + (over ? (add ? 1 : -1) : 0);
  return n < 1 || n >= d || w < 0 || !HAS_WORD.includes(d) ? null : { a, b, answer: { w, n, d } };
}

/** Mixed numbers where nothing is opened or swapped: 4 2/5 − 1 1/5. Wholes and pieces apart. */
export function mixedLesson(s: Setting, own: [Mixed, Mixed], add: boolean): HowTo | null {
  const { fraction: h, wholes: w } = s.h;
  const { fractionPlural: many, fractionPartName: one } = s.m.mq;
  const like = () => {
    const d = pick(s.rng, [3, 4, 5, 6, 8]);
    const [n1, n2] = [randomInt(s.rng, 1, d - 1), randomInt(s.rng, 1, d - 1)];
    const w2 = own[1].w > 0 ? randomInt(s.rng, 1, 2) : 0;
    const w1 = own[0].w > 0 ? randomInt(s.rng, 1, 2) + (add ? 0 : w2) : 0;
    const n = add ? n1 + n2 : n1 - n2;
    if (n < 1 || n >= d || gcd(n, d) !== 1) return null;
    const answer = { w: add ? w1 + w2 : w1 - w2, n, d };
    const shown = mix(answer);
    if ([s.own.answer, ...(s.own.choices ?? [])].some((c) => c.replace(/ /g, "\u00a0") === shown))
      return null;
    return { a: { w: w1, n: n1, d }, b: { w: w2, n: n2, d }, answer };
  };
  const picked = s.exact ? ownMixed(own, add, false) : search(like, 1500);
  if (!picked) return null;
  const { a, b, answer } = picked;
  const d = a.d;
  const pieces = (n: number) => `${f(n)} ${n === 1 ? one(d) : many(d)}`;
  const op = add ? "+" : "−";
  const sum = `${mix(a)} ${op} ${mix(b)}`;
  const wholeSum = `${f(a.w)} ${op} ${f(b.w)} = ${f(answer.w)}`;
  const on: Mixed = { ...a, w: answer.w };
  // The child's own wholes can be far from 0: then the line starts near them.
  const [from, to] = [s.exact ? Math.min(a.w, answer.w) : 0, Math.max(a.w, answer.w) + 1];
  const ruler = (...stops: Mixed[]) => wholesRuler(from, to, d, stops);
  const yours = (text: string) => say(text, line(s.own.prompt));
  return {
    prompt: `${sum} = ?`,
    answer: mix(answer),
    steps: [
      ...(a.w > 0 && b.w > 0 ? [say(w.addWholes(wholeSum), line(sum))] : []),
      say(h.colour(pieces(a.n)), { kind: "bar", d, a: a.n, b: 0 }),
      add
        ? say(h.moreSame(pieces(b.n)), { kind: "bar", d, a: a.n, b: b.n })
        : say(h.takeSame(pieces(b.n)), { kind: "bar", d, a: answer.n, b: 0 }),
      say(h.countPieces(pieces(answer.n)), {
        kind: "bar",
        d,
        a: add ? a.n : answer.n,
        b: add ? b.n : 0,
      }),
      say(w.answer(mix(answer)), line(`${sum} = ${mix(answer)}`)),
      yours(w.yoursApart),
    ],
    another: [
      say(w.line(f(from), f(to), f(d)), ruler()),
      say(w.start(mix(a)), ruler(a)),
      ...(b.w > 0
        ? [say((add ? w.onWholes : w.backWholes)(f(b.w), b.w === 1, mix(on)), ruler(a, on))]
        : []),
      say((add ? w.onPieces : w.backPieces)(pieces(b.n), mix(answer)), ruler(on, answer)),
      yours(w.yoursWalk),
    ],
  };
}

export function wholesLesson(s: Setting, own: [Mixed, Mixed], add: boolean): HowTo | null {
  const h = s.h.wholes;
  const mixed = own.some((x) => x.w > 0);
  const { fractionPlural: many, fractionPartName: one } = s.m.mq;
  const like = () => {
    const d = pick(s.rng, [3, 4, 5, 6, 8]);
    const [n1, n2] = [randomInt(s.rng, 1, d - 1), randomInt(s.rng, 1, d - 1)];
    const w2 = own[1].w > 0 ? randomInt(s.rng, 1, 2) : 0;
    const w1 = add ? (own[0].w > 0 ? randomInt(s.rng, 1, 2) : 0) : w2 + randomInt(s.rng, 2, 3);
    const n = add ? n1 + n2 - d : n1 + d - n2;
    // A new whole and some pieces (or a whole to open), and nothing left to simplify.
    if (n < 1 || n >= d || gcd(n, d) !== 1) return null;
    const answer = { w: add ? w1 + w2 + 1 : w1 - 1 - w2, n, d };
    const shown = mix(answer);
    if ([s.own.answer, ...(s.own.choices ?? [])].some((c) => c.replace(/ /g, "\u00a0") === shown))
      return null;
    return { a: { w: w1, n: n1, d }, b: { w: w2, n: n2, d }, answer };
  };
  const picked = s.exact ? ownMixed(own, add, true) : search(like, 1500);
  if (!picked) return null;
  const { a, b, answer } = picked;
  const d = a.d;
  const pieces = (n: number) => `${f(n)} ${n === 1 ? one(d) : many(d)}`;
  const strips = (...ns: number[]): Scene => ({
    kind: "visual",
    visual: { kind: "fractionStrips", strips: ns.map((n) => ({ n, d, label: `${n}/${d}` })) },
  });
  const op = add ? "+" : "−";
  const sum = `${mix(a)} ${op} ${mix(b)}`;
  const [from, to] = add ? [a.w, answer.w + 1] : [b.w, a.w + 1];
  const ruler = (...stops: Mixed[]) => wholesRuler(from, to, d, stops);
  const drawn = say(h.line(f(from), f(to), f(d)), ruler());
  const base = { prompt: `${sum} = ?`, answer: mix(answer) };
  const yours = (text: string) => say(text, line(s.own.prompt));

  if (add) {
    const tops = a.n + b.n;
    const wholes = a.w + b.w;
    const last = `${sum} = ${mix(answer)}`;
    const wholeSum = `${f(a.w)} + ${f(b.w)} = ${f(wholes)}`;
    const on: Mixed = { ...a, w: a.w + b.w };
    return {
      ...base,
      steps: [
        ...(a.w > 0 && b.w > 0 ? [say(h.addWholes(wholeSum), line(sum))] : []),
        say(h.addPieces(pieces(a.n), pieces(b.n), pieces(tops)), strips(a.n, b.n)),
        say(h.makeWhole(pieces(d), pieces(tops), pieces(answer.n)), strips(d, answer.n)),
        wholes > 0
          ? say(h.newWhole(`${f(wholes)} + 1 = ${f(answer.w)}`, mix(answer)), line(last))
          : say(h.answer(mix(answer)), line(last)),
        yours(h.yoursMake),
      ],
      another: [
        drawn,
        say(h.start(mix(a)), ruler(a)),
        ...(b.w > 0 ? [say(h.onWholes(f(b.w), b.w === 1, mix(on)), ruler(a, on))] : []),
        say(
          h.past(pieces(b.n), f(answer.w), mix(answer)),
          ruler(...(b.w > 0 ? [on] : [a]), answer),
        ),
        yours(h.yoursPast),
      ],
    };
  }

  const open = a.n + d;
  const wholeSum = `${f(a.w - 1)} − ${f(b.w)} = ${f(answer.w)}`;
  const gap = d - b.n;
  const first: Mixed = { w: b.w + 1, n: 0, d };
  const second: Mixed = { w: a.w, n: 0, d };
  const between = a.w - b.w - 1;
  const jumpSum = [`${gap}/${d}`, ...(between > 0 ? [f(between)] : []), `${a.n}/${d}`].join(" + ");
  const steps: Step[] = [
    say(h.notEnough(pieces(b.n), pieces(a.n), a.n === 1), line(sum)),
    say(h.openWhole(pieces(d), pieces(open)), strips(d, a.n)),
    say(
      h.takePieces(pieces(open), pieces(b.n), pieces(answer.n)),
      line(`${open}/${d} − ${b.n}/${d} = ${answer.n}/${d}`),
    ),
    ...(mixed && b.w > 0 ? [say(h.takeWholes(wholeSum), line(wholeSum))] : []),
    say(h.answer(mix(answer)), line(`${sum} = ${mix(answer)}`)),
    yours(h.yoursOpen),
  ];
  return {
    ...base,
    steps,
    another: [
      say(h.upFrom(mix(b), mix(a)), ruler(b)),
      say(h.toWhole(pieces(gap), f(first.w)), ruler(b, first)),
      ...(between > 0
        ? [say(h.onWholes(f(between), between === 1, f(second.w)), ruler(first, second))]
        : []),
      say(h.lastJump(pieces(a.n), mix(a)), ruler(second, a)),
      say(h.jumpsMake(`${jumpSum} = ${mix(answer)}`), line(`${jumpSum} = ${mix(answer)}`)),
      yours(h.yoursUp),
    ],
  };
}
