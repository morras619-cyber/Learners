/**
 * Draft lesson: which is more, 2 kg 50 g or 1 980 g? (Grades 4 to 6.) First way: both in the small
 * unit, then the digits. Second way: both on a line with a mark at every big unit, so that the big
 * units decide first. What a child may think: 2 kg 50 g is 250 g, because the numbers are written
 * side by side. AI-written, AI-checked only.
 *
 * CAPS Intermediate Phase p. 79 and 169 (PDF pages): first lengths in the same unit; "once they know
 * how to convert between units, they can compare lengths ... specified in different units".
 */
import { UNITS } from "@/homework/kinds";
import { randomInt } from "../numbers";
import { arrow, box, disc, drawn, open, text, upToLit, type P, type Part } from "./draw";
import { f, numbersIn, placeNames, search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { ask, askEither, askWhere, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words9 } from "./kit-9";
import { under } from "./under";

const MIXED = /^([\d ]+) (\S+) ([\d ]+) (\S+)$/;

export function howToMoreMeasure(s: Setting): HowTo | null {
  const own = (s.own.choices ?? []).map((c) => c.replace(/\u00a0/g, " "));
  const [, , big, ownRest, small] = own.map((c) => MIXED.exec(c)).find(Boolean) ?? [];
  const unit = Object.values(UNITS).find((u) => u.big === big && u.small === small);
  if (!unit) return null;
  const per = 10 ** unit.tens;
  // 2 kg 50 g is 2 050 g: such a 0 comes in where the child has one.
  const zero = String(numbersIn(ownRest)[0]).length < unit.tens;
  const mine = own.map((c) => numbersIn(c)[0]);
  const grain = per === 1000 ? 10 : 1;
  const ownTwo = () => {
    const [mixed, other] = MIXED.test(own[0]) ? own : [own[1], own[0]];
    const [n, rest] = numbersIn(mixed);
    const b = numbersIn(other)[0];
    const a = n * per + rest;
    // The other one must be in the small unit.
    return MIXED.test(other) || !other.endsWith(` ${small}`) || a === b
      ? null
      : { n, rest, a, b, joined: Number(`${n}${rest}`) };
  };
  const made = ownOr(s, ownTwo, () => {
    const n = randomInt(s.rng, 1, 4);
    const rest =
      grain *
      (zero
        ? randomInt(s.rng, 1, per / 10 / grain - 1)
        : randomInt(s.rng, per / 10 / grain, per / grain - 1));
    const a = n * per + rest;
    const b = a + grain * randomInt(s.rng, -per / grain, per / grain);
    const away = Math.abs(a - b);
    const joined = Number(`${n}${rest}`);
    if (b <= per / 10 || b % per === 0 || away < Math.max(3, 0.15 * per) || b === joined)
      return null;
    if (mine.includes(n) || mine.includes(b) || rest === n) return null;
    return { n, rest, a, b, joined };
  });
  if (!made) return null;
  const { n, rest, a, b, joined } = made;
  const w = words9(s).measures;
  const kind = big === "kg" ? "mass" : small.endsWith("m") ? "length" : "capacity";
  const bigs = (x: number) => `${f(x)} ${big}`;
  const smalls = (x: number) => `${f(x)} ${small}`;
  const [A, B] = [`${bigs(n)} ${smalls(rest)}`, smalls(b)];
  const best = a > b ? A : B;
  const [low, high] = [Math.min(a, b), Math.max(a, b)];

  // ---------- The same small unit ----------
  const wide = 58;
  const at = (i: number) => 14 + i * (wide + 4);
  const long = (x: number) => (300 * x) / high;
  const boxes: Part[] = [
    ...upTo(0, n - 1).flatMap((i) => [
      box("a", at(i), 8, wide, 44),
      text([at(i) + wide / 2, 30], bigs(1), 18, { to: i }),
      text([at(i) + wide / 2, 30], f(per), 18, { from: i + 1 }),
    ]),
    box("b", at(n), 8, wide, 44),
    text([at(n) + wide / 2, 30], smalls(rest), 16),
    text([14 + ((n + 1) * (wide + 4)) / 2, 74], smalls(a), 21, { from: n + 1, ink: "good" }),
    box("pale", 14, 96, 120, 40, { to: n + 1 }),
    text([74, 116], B, 19, { to: n + 1 }),
    // Drawn as long as they are, only when the child has compared the numbers.
    box("a", 14, 98, long(a), 30, { from: n + 2 }),
    box("b", 14, 136, long(b), 30, { from: n + 2 }),
    text([14 + long(a) / 2, 113], smalls(a), 17, { from: n + 2 }),
    text([14 + long(b) / 2, 151], B, 17, { from: n + 2 }),
  ];
  const one = `${bigs(1)} = ${smalls(per)}`;
  const go = stepOn(
    drawn(172, w.altSame(A, B), boxes, {
      taps: upTo(0, n - 1).map((i): P => [at(i) + wide / 2, 30]),
    }),
  );
  const [x, y] = [String(low), String(high)];
  const first = [...x].findIndex((d, i) => d !== y[i]);
  const less =
    x.length < y.length
      ? w.fewerDigits(f(low), f(high))
      : w.differ(placeNames(s)[x.length - 1 - first], x[first], y[first]);
  const total = `${f(n * per)} + ${f(rest)} = ${f(a)}`;
  const wrong: [string, string][] = [
    ...(joined === a
      ? []
      : [
          [smalls(joined), w.sideBySide(f(n), f(rest), `${bigs(n)} = ${smalls(n * per)}`)] as [
            string,
            string,
          ],
        ]),
    [smalls(n * per), w.restLeftOut(bigs(n), smalls(rest))],
    [smalls(n + rest), w.added(`${f(n)} + ${f(rest)}`, f(n), big)],
  ];

  // ---------- A mark at every big unit ----------
  const whole = Math.floor(b / per);
  const left = b % per;
  const end = Math.max(n, whole) + 1;
  const px = (v: number) => 22 + (292 * v) / (end * per);
  const inside = (v: number) => Math.min(272, Math.max(68, v));
  const marks = upTo(0, end).map((i) => (i ? bigs(i) : "0"));
  const spots = upTo(0, end - 1).map((i): P => [px((i + 0.5) * per), 60]);
  const line = drawn(
    154,
    w.altLine(A, B),
    [
      open("line", [
        [14, 78],
        [326, 78],
      ]),
      ...marks.flatMap((t, i) => [
        open("line", [
          [px(i * per), 68],
          [px(i * per), 88],
        ]),
        text([px(i * per), 104], t, 15, { ink: "soft" }),
      ]),
      // In the colour of its dot; an arrow would run through the name of a mark.
      box("b", inside(px(b)) - 48, 122, 96, 28, { from: 1 }),
      text([inside(px(b)), 136], B, 17, { from: 1 }),
      disc("b", [px(b), 78], 7, { from: 1 }),
      box("a", inside(px(a)) - 64, 2, 128, 28, { from: 2 }),
      text([inside(px(a)), 16], A, 17, { from: 2 }),
      arrow(
        [
          [px(a), 32],
          [px(a), 68],
        ],
        { from: 2 },
      ),
      disc("a", [px(a), 78], 7, { from: 2 }),
    ],
    { taps: [spots[whole], [px(a), 78]], spots },
  );
  const on = stepOn(line);
  const mark = (i: number) => `${bigs(i)} = ${smalls(i * per)}`;
  const bigFirst = whole !== n;
  const [lessBig, moreBig] = [Math.min(whole, n), Math.max(whole, n)];
  const [lessRest, moreRest] = [Math.min(left, rest), Math.max(left, rest)];
  return {
    prompt: w.or(s.m.mq.whichMore(kind), A, B),
    answer: best,
    // Four big units and the rest fit next to each other.
    steps:
      n > 4
        ? []
        : [
            go(w.start(big, small), 0),
            go(w.opened(one, `${bigs(n)} = ${smalls(n * per)}`), n, {
              tap: w.tapOpen(big, small),
              taps: 2,
            }),
            go(w.all(`${total} ${small}`), n + 1, {
              before: upToLit(drawn(172, w.altSame(A, B), boxes), n),
              ...ask(s.rng, w.askAll(A, small), smalls(a), wrong.slice(0, 2)),
            }),
            go(w.more(smalls(high), smalls(low)), n + 2, {
              before: upToLit(drawn(172, w.altSame(A, B), boxes), n + 1),
              ...ask(s.rng, w.askMore(small), smalls(high), [[smalls(low), less]]),
            }),
            show(w.so(kind, best), upToLit(drawn(172, w.altSame(A, B), boxes), n + 2)),
            show(w.yours(small)),
          ],
    another: [
      on(w.line(big, one), 0),
      on(
        whole
          ? w.lies(B, `${bigs(whole)} ${smalls(left)}`, marks[whole], marks[whole + 1])
          : w.first(B, smalls(per), bigs(1)),
        1,
        {
          before: line,
          ...askWhere(
            w.askWhere(B),
            spots.map((_, i) => w.between(marks[i], marks[i + 1])),
            spots.map((_, i) =>
              i === whole ? null : i > whole ? w.tooFar(mark(i), B) : w.tooNear(mark(i + 1), B),
            ),
          ),
        },
      ),
      on(w.put(A, marks[n], marks[n + 1]), 2, { tap: w.tapPut(A) }),
      under(
        show(
          bigFirst
            ? w.bigDecides(kind, bigs(lessBig), bigs(moreBig), best)
            : w.smallDecides(kind, bigs(n), smalls(lessRest), smalls(moreRest), best),
          upToLit(line, 2),
          {
            before: upToLit(line, 2),
            ...askEither(
              w.askDecides(big, small),
              [w.the(big), w.the(small)],
              bigFirst ? 0 : 1,
              bigFirst ? w.smallLater(smalls(moreRest), big) : w.sameBig(bigs(n)),
            ),
          },
        ),
        w.wins(kind, best),
      ),
      show(w.yoursLine(big, small)),
    ],
  };
}
