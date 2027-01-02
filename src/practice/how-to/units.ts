/**
 * Draft lesson: from one unit to another (Grades 4 to 6): kg and g, ℓ and mℓ, km, m, cm and mm, with
 * whole numbers and with fractions of a unit. First way: both units on one line, or a bar that is
 * cut. Second way: the digits move, or a list. AI-written, AI-checked only.
 *
 * CAPS: "Conversions include converting between ..." (Intermediate Phase Mathematics, Measurement
 * 4.1 to 4.3).
 */
import { UNITS } from "@/homework/kinds";
import { pick, randomInt } from "../numbers";
import type { DoStep } from "./act";
import { W, box, drawn, text, type P, type Part } from "./draw";
import {
  f,
  jumps,
  line,
  numbersIn,
  say,
  search,
  upTo,
  type HowTo,
  type Setting,
  ownOr,
} from "./kit";
import { ask, askEither, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words7 } from "./kit-7";
import { movingDigits } from "./moving";

type Amount = { whole: number; n: number; d: number };
const read = (t: string): Amount => {
  const [, n, d] = /(\d+)\/(\d+)/.exec(t) ?? [];
  const whole = numbersIn(t.replace(/\d+\/\d+/, ""))[0] ?? 0;
  return { whole, n: Number(n ?? 0), d: Number(d ?? 1) };
};
const write = ({ whole, n, d }: Amount) =>
  [...(whole || !n ? [f(whole)] : []), ...(n ? [`${n}/${d}`] : [])].join(" ");

export function howToUnits(s: Setting): HowTo | null {
  const sentence = s.own.prompt
    .split("\n")
    .at(-1)!
    .replace(/\u00a0/g, " ");
  const [, amount, from, to] = /^([\d /]+) (\S+) = □ (\S+)$/.exec(sentence) ?? [];
  const unit = Object.values(UNITS).find(
    (u) => (u.big === from && u.small === to) || (u.small === from && u.big === to),
  );
  if (!unit) return null;
  const per = 10 ** unit.tens;
  const down = unit.big === from;
  const own = read(amount);
  if (own.n) return down ? withPart(s, unit, per, own) : null;
  const k = down ? own.whole : own.whole / per;
  if (!Number.isInteger(k)) return null;
  const { big, small } = unit;
  const made = ownOr(
    s,
    () => k,
    () => {
      const x =
        k < 10
          ? randomInt(s.rng, 2, 6)
          : k % 10 === 0
            ? 10 * randomInt(s.rng, 2, 9)
            : randomInt(s.rng, 11, k > 20 ? 99 : 19);
      return x === k || (k >= 10 && k % 10 !== 0 && x % 10 === 0) ? null : x;
    },
  );
  if (made === null) return null;
  const w = words7(s).units;
  const bigs = (n: number) => `${f(n)} ${big}`;
  const smalls = (n: number) => `${f(n)} ${small}`;
  const few = made <= 10;
  const stops = made <= 6 ? upTo(0, made) : few ? [0, 1, made] : [0, 10, made];
  const both = (shown: number): DoStep["draw"] => ({
    ...(jumps(stops, shown, true) as Extract<ReturnType<typeof jumps>, { kind: "jumps" }>),
    notes: stops.map((n, i) => (i <= shown ? f(n * per) : "")),
  });
  const picture = (words: string, shown: number, more: Partial<DoStep> = {}): DoStep => ({
    ...say(words, jumps(stops, shown, true)),
    draw: both(shown),
    ...more,
  });
  const [a, b] = down ? [bigs(made), smalls(made * per)] : [smalls(made * per), bigs(made)];
  const last = stops.length - 1;
  const one = `${bigs(1)} = ${smalls(per)}`;
  const sum = down ? `${f(made)} × ${f(per)}` : `${f(made * per)} ÷ ${f(per)}`;
  const moving = movingDigits(s, down ? made : made * per, per, down);
  return {
    prompt: s.m.mq.fillBox(`${a} = □ ${down ? small : big}`),
    answer: f(down ? made * per : made),
    steps: [
      // Ten jumps at once: then the first one is only written down.
      few ? picture(w.one(bigs(1), smalls(per)), 1) : say(w.one(bigs(1), smalls(per)), line(one)),
      picture(
        few
          ? w.onTo(bigs(made), smalls(made * per))
          : w.tenFirst(bigs(10), smalls(10 * per), bigs(made), smalls(made * per)),
        last,
      ),
      {
        ...say(w.smallMany(small), line(one)),
        ...askEither(w.askMore(big, small), [w.yes, w.no], 0, w.smallMany(small)),
      },
      say(w.so(a, b), line(`${a} = ${b}`)),
      show(w.yours(big, small)),
    ],
    another: [say(w.times(one, sum), line(one)), ...moving.slice(0, -1), show(w.yoursTimes)],
  };
}

function withPart(
  s: Setting,
  { big, small }: { big: string; small: string },
  per: number,
  own: Amount,
): HowTo | null {
  const w = words7(s).units;
  const allowed = (s.params as { fractions?: number[] } | null)?.fractions ?? [2, 4, 5, 10];
  const simple = (n: number, d: number) => [2, 3, 5, 7].every((q) => n % q > 0 || d % q > 0);
  const total = (x: Amount) => x.whole * per + (per / x.d) * x.n;
  // A quarter is found by halving, so its example halves too (not tenths).
  const fits = allowed.filter((q) => per % q === 0);
  const halving = fits.filter((q) => q % 5 > 0 && (own.n > 1 || q !== own.d));
  const from = own.d % 4 === 0 && halving.length ? halving : fits;
  const x = ownOr(
    s,
    () => own,
    () => {
      const d = pick(s.rng, from);
      const n = own.n === 1 ? 1 : randomInt(s.rng, 2, Math.max(2, d - 1));
      const whole = own.whole
        ? randomInt(s.rng, own.whole < 10 ? 2 : 10, own.whole < 10 ? 9 : 19)
        : 0;
      const y = { whole, n, d };
      return n < d && simple(n, d) && !(n === own.n && d === own.d) && total(y) !== total(own)
        ? y
        : null;
    },
  );
  if (!x) return null;
  const { whole, n, d } = x;
  const each = per / d;
  const part = each * n;
  const all = total(x);
  const frac = `${n}/${d}`;
  const one = `1 ${big}`;
  const [left, wide] = [20, W - 40];
  const piece = wide / d;
  const parts: Part[] = [
    text([W / 2, 16], `${one} = ${f(per)} ${small}`, 21),
    box("pale", left, 36, wide, 54),
    ...upTo(0, d - 1).map((i) => box("pale", left + i * piece, 36, piece, 54, { from: 1 })),
    ...upTo(0, n - 1).map((i) => box("b", left + i * piece, 36, piece, 54, { from: 2 + i })),
    ...(d > 1
      ? upTo(0, d - 1).map((i) =>
          text([left + (i + 0.5) * piece, 63], f(each), d > 5 ? 13 : 20, { from: 1 }),
        )
      : []),
    text([left + (n * piece) / 2, 112], `${f(part)} ${small}`, 21, { from: n + 1, ink: "good" }),
  ];
  const go = stepOn(
    drawn(130, w.altBar(`${one} = ${f(per)} ${small}`, f(d)), parts, {
      taps: [[W / 2, 63], ...upTo(0, n - 1).map((i): P => [left + (i + 0.5) * piece, 63])],
    }),
  );
  /** A number that is wrong, with what it would be; never the child's own answer. */
  const amounts = (
    question: string,
    right: number,
    wrong: [number, string][],
  ): Pick<DoStep, "choose"> =>
    ask(
      s.rng,
      question,
      `${f(right)} ${small}`,
      wrong
        .filter(([v]) => Number.isInteger(v) && v > 0 && v !== right && v !== total(own))
        .filter(([v], i, all) => all.findIndex(([u]) => u === v) === i)
        .slice(0, 2)
        .map(([v, tip]): [string, string] => [`${f(v)} ${small}`, tip]),
    );
  const oneIs = `${one} = ${f(per)} ${small}`;
  const wholeSum = `${f(whole)} × ${f(per)} = ${f(whole * per)}`;
  const sum = `${f(whole * per)} + ${f(part)} = ${f(all)}`;
  const steps: DoStep[] = [
    go(
      whole
        ? w.apart(`${write(x)} ${big}`, `${f(whole)} ${big}`, `${frac} ${big}`)
        : w.onlyPart(frac, one),
      0,
    ),
    go(w.cut(f(d), `${f(per)} ÷ ${d} = ${f(each)}`, small), 1, {
      ...amounts(w.askPart(f(d), `${f(per)} ${small}`), each, [
        // 1/4 kg is not 400 g.
        ...(d < 10 ? [[(d * per) / 10, w.partsNotSize(f(d))] as [number, string]] : []),
        ...(d > 2 ? [[per / 2, w.onlyHalf] as [number, string]] : []),
        [per, w.theWhole],
      ]),
      before: go("", 0).draw,
    }),
    go(
      n > 1 ? w.take(f(n), `${n} × ${f(each)} = ${f(part)}`, small) : w.takeOne(f(each), small),
      n + 1,
      { tap: w.tapTake },
    ),
    ...(whole
      ? [say(w.whole(wholeSum, small), line(wholeSum)), say(w.together(sum, small), line(sum))]
      : []),
    show(w.yoursPart),
  ];

  /** From 1 unit to the part: halves for 2, 4 and 8; first a tenth for 5 and 10. */
  const list: [string, number][] = [[one, per]];
  if (d % 5 === 0) {
    list.push([`1/10 ${big}`, per / 10]);
    if (d === 5) list.push([`1/5 ${big}`, per / 5]);
  } else for (let q = 2; q <= d; q *= 2) list.push([`1/${q} ${big}`, per / q]);
  const unitLines = list.length - 1;
  if (n > 1) list.push([`${frac} ${big}`, part]);
  if (whole) list.push([`${write(x)} ${big}`, all]);
  const row = (i: number) => 24 + i * 39;
  const lines = stepOn(
    drawn(
      row(list.length - 1) + 24,
      w.altList(`${one} = ${f(per)} ${small}`),
      list.flatMap(([name, v], i): Part[] => {
        const ink = i === list.length - 1 ? ("good" as const) : ("word" as const);
        const [num, unitName] = [
          name.slice(0, name.lastIndexOf(" ")),
          name.slice(name.lastIndexOf(" ") + 1),
        ];
        const mixedNumber = num.split(" ");
        return [
          ...(mixedNumber.length > 1
            ? [text([62, row(i)], mixedNumber[0], 21, { from: i, ink })]
            : []),
          text([92, row(i)], mixedNumber.at(-1)!, num.includes("/") ? 17 : 21, { from: i, ink }),
          text([124, row(i)], unitName, 21, { from: i, ink }),
          text([158, row(i)], "=", 21, { from: i, ink }),
          text([232, row(i)], `${f(v)} ${small}`, 21, { from: i, ink }),
        ];
      }),
      { taps: upTo(1, list.length - 1).map((i): P => [W / 2, row(i)]) },
    ),
  );
  let at = unitLines;
  const before = list[unitLines - 1][1];
  /** Down to the leading digit, or one less of it: 200 for 250, 400 for 500. */
  const lead = 10 ** (String(each).length - 1);
  const near = each % lead ? each - (each % lead) : each - lead;
  const last: Partial<DoStep> = {
    ...(d % 5
      ? amounts(w.askHalf(`${f(before)} ${small}`), each, [
          [near, w.checkHalf(`${f(near)} + ${f(near)} = ${f(2 * near)}`, f(before))],
          [before * 2, w.twice],
        ])
      : d === 5
        ? amounts(w.askFifth(`1/10 ${big} = ${f(before)} ${small}`), each, [
            [before / 2, w.fifthMore],
            [per / 2, w.partsNotSize(f(d))],
          ])
        : amounts(w.askTenth(oneIs), each, [
            [per / 100, w.checkHalf(`10 × ${f(per / 100)} = ${f(per / 10)}`, f(per))],
            [per / 2, w.onlyHalf],
            [per / 5, w.checkHalf(`10 × ${f(per / 5)} = ${f(per * 2)}`, f(per))],
          ])),
    before: lines("", unitLines - 1).draw,
  };
  return {
    prompt: s.m.mq.fillBox(`${write(x)} ${big} = □ ${small}`),
    answer: f(all),
    steps,
    another: [
      lines(w.list(`${one} = ${f(per)} ${small}`), 0),
      ...(unitLines > 1
        ? [lines(d % 5 ? w.halves : w.tenth, unitLines - 1, { tap: w.tapList })]
        : []),
      lines(
        d % 5 ? w.halfIs(`${f(before)} ÷ 2 = ${f(each)}`) : d === 5 ? w.double : w.tenth,
        at,
        last,
      ),
      ...(n > 1
        ? [lines(w.fromList(f(n), `${n} × ${f(each)} = ${f(part)}`), ++at, { tap: w.tapList })]
        : []),
      ...(whole ? [lines(w.lastLine(sum), ++at, { tap: w.tapList })] : []),
      show(own.d === 4 ? w.yoursQuarter : w.yoursList),
    ],
  };
}
