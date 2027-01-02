/**
 * Divide whole numbers, also with a remainder (Grades 4 to 7). First: take groups out of the
 * number, the biggest easy lot first; what is too little for a group stays over. Then another way:
 * share counters place by place (small divisors), long division (from Grade 6, as CAPS and the ATP
 * list it), or try times sums on a line. Times tables go to times.ts.
 */
import { randomInt } from "../numbers";
import type { DoStep } from "./act";
import { W, arrow, box, disc, drawn, open, text, type P, type Part } from "./draw";
import { cap, f, numbersIn, placeNames, search, type HowTo, type Setting } from "./kit";
import { ask, askEither, show } from "./kit-3";
import { digits, stepOn, words6, worths } from "./kit-6";
import { movingDigits, zerosOfPower } from "./moving";
import { howToTimes } from "./times";

type Sum = { n: number; d: number; q: number; r: number };
/** "1 250" as "1250"; of an answer with a remainder only what stands in front. */
const plainNumber = (t: string) => /^\d+/.exec(t.replace(/[ \u00a0](?=\d{3})/g, ""))?.[0] ?? "";
const plusOf = (ns: number[]) => ns.map(f).join(" + ");
const times = (k: number, d: number) => `${f(k)} × ${f(d)} = ${f(k * d)}`;

export function howToDivide(s: Setting): HowTo | null {
  const own = numbersIn(s.own.prompt);
  if (!s.own.prompt.includes("÷") || own.length !== 2) return null;
  const [n, d] = own;
  const mine: Sum = { n, d, q: Math.floor(n / d), r: n % d };
  if (mine.r === 0 && d <= 10 && mine.q <= 10) return howToTimes(s);
  const list = (s.params as { divisors?: number[] } | null)?.divisors;
  const size = 10 ** (String(d).length - 1);
  // As many groups as the child's sum, so that taking them out goes in as many goes.
  const long = 10 ** (String(mine.q).length - 1);
  const most = Math.min(Math.max(mine.n * 1.5, 40), 10 ** Math.max(2, String(n).length) - 1);
  const zeros = (k: number) => String(k).slice(1).includes("0");
  const power = zerosOfPower(d) > 0;
  // ÷ 20 is like ÷ 30, not like ÷ 43; if the level has such a number.
  const tens = (k: number) => k % 10 === 0;
  const canBeAlike = !list || list.some((k) => k !== d && k !== 10 && tens(k) === tens(d));
  const x = s.exact
    ? mine
    : search<Sum>(() => {
        const by = power
          ? d
          : list
            ? list[randomInt(s.rng, 0, list.length - 1)]
            : randomInt(s.rng, Math.max(2, size), size * 10 - 1);
        const q = randomInt(s.rng, long === 1 ? 2 : long + 1, long * 10 - 1);
        const r = mine.r ? randomInt(s.rng, 1, by - 1) : 0;
        const total = by * q + r;
        if (
          (by === d && !power) ||
          (zerosOfPower(by) > 0 && !power) ||
          q === mine.q ||
          total > most ||
          total === n
        )
          return null;
        if (zeros(q) !== zeros(mine.q) || (r && r === mine.r)) return null;
        if (canBeAlike && tens(by) !== tens(d)) return null;
        // Digits that move must be told apart: 1 100 ÷ 100 has two the same.
        const seen = String(q);
        if (power && new Set(seen).size < seen.length) return null;
        // 36 ÷ 4 is a times table: not harder, so not an example for 72 ÷ 4.
        if (!r && by <= 10 && q <= 10) return null;
        return { n: total, d: by, q, r };
      }, 3000);
  if (!x) return null;
  const answer = x.r ? s.m.mq.remainder(f(x.q), f(x.r)) : f(x.q);
  const second = sharing(s, x) ?? (s.grade >= 6 && x.q >= 10 ? longWay(s, x) : trying(s, x));
  return {
    prompt: s.own.prompt.endsWith("?") ? `${f(x.n)} ÷ ${f(x.d)} = ?` : `${f(x.n)} ÷ ${f(x.d)} = □`,
    answer,
    ...(power && !x.r
      ? { steps: movingDigits(s, x.n, d, false), another: inLots(s, x) }
      : { steps: inLots(s, x), another: second }),
  };
}

const wholeOf = (s: Setting, { n, d, q, r }: Sum) =>
  `${f(n)} ÷ ${f(d)} = ${r ? s.m.mq.remainder(f(q), f(r)) : f(q)}`;

/** Take groups out: 30 groups, then 4 more, and see what is left. */
function inLots(s: Setting, x: Sum): DoStep[] {
  const w = words6(s).divide;
  const { n, d, q, r } = x;
  const lots = worths(q);
  const [bar, left] = [W - 20, 10];
  const wide = (k: number) => (bar * k) / n;
  const inks = ["a", "b", "c"] as const;
  /** Four digits: a little smaller, so that the two sums on one line do not touch. */
  const long = n >= 1000;
  const parts: Part[] = [text([W / 2, 14], f(n), 24), box("pale", left, 30, bar, 44)];
  let from = left;
  let over = n;
  const y = (i: number) => 98 + i * 32;
  lots.forEach((k, i) => {
    const lit = i + 1;
    parts.push(box(inks[i], from, 30, wide(k * d), 44, { from: lit }));
    if (wide(k * d) > 64)
      parts.push(text([from + wide(k * d) / 2, 52], `${f(k)} × ${f(d)}`, 19, { from: lit }));
    from += wide(k * d);
    parts.push(
      disc(inks[i], [14, y(i)], 8, { from: lit }),
      text([long ? 98 : 100, y(i)], times(k, d), long ? 18 : 20, { from: lit }),
      text(
        [long ? 254 : 258, y(i)],
        `${f(over)} − ${f(k * d)} = ${f(over - k * d)}`,
        long ? 16 : 18,
        {
          ink: "soft",
          from: lit,
        },
      ),
    );
    over -= k * d;
  });
  const end = lots.length;
  if (r)
    parts.push(
      box("glow", from, 30, wide(r), 44, { from: end + 1 }),
      disc("spot", [14, y(end)], 8, { from: end + 1 }),
      text([100, y(end)], f(r), 22, { ink: "lit", from: end + 1 }),
    );
  const taps: P[] = lots.map((_, i) => [W / 2, y(i)]);
  const drawing = drawn(y(end - (r ? 0 : 1)) + 18, w.altBar(f(n), f(d)), parts, { taps });
  const go = stepOn(drawing);
  const first = lots[0];
  // A little less and a little more than the most that fits.
  const less =
    first >= 10
      ? first % 100 === 0
        ? first > 100
          ? first - 100
          : 50
        : first > 10
          ? first - 10
          : 5
      : first - 1;
  const more = first >= 100 ? first + 100 : first >= 10 ? first + 10 : first + 1;
  const show1 = (k: number) => `${f(k)} × ${f(d)}`;
  const question = ask(s.rng, w.askFirst(f(n)), show1(first), [
    [show1(less), w.tooFew(times(less, d))],
    [show1(more), w.tooMany(times(more, d), f(n))],
  ]);
  const rest = lots.slice(1);
  const left0 = n - first * d;
  let now = left0;
  const said = rest.map((k) => {
    now -= k * d;
    return now ? w.next(times(k, d), f(now)) : w.none(times(k, d));
  });
  const whole = wholeOf(s, x);
  const own = numbersIn(s.own.prompt);
  return [
    go(w.asks(f(n), f(d)), 0),
    go(left0 ? w.first(times(first, d), f(left0)) : w.none(times(first, d)), 1, question),
    ...said.map((t, i) => go(t, i + 2, { tap: w.tapGroups(f(d)) })),
    ...(r
      ? [
          go(
            w.rest(f(r), f(d)),
            end + 1,
            askEither(w.askMore(f(r), f(d)), [w.yes, w.no], 1, w.lookLeft(f(r), f(d))),
          ),
        ]
      : []),
    go(
      lots.length > 1 ? w.groups(`${plusOf(lots)} = ${f(q)}`, whole) : w.oneChunk(whole),
      end + (r ? 1 : 0),
    ),
    show(r ? w.yoursRest : own[0] / own[1] >= 10 ? w.yours : w.yoursSmall),
  ];
}

/** Share counters: hundreds, then tens, then units. Only where all of them fit in the picture. */
function sharing(s: Setting, x: Sum): DoStep[] | null {
  const { n, d, q, r } = x;
  if (s.grade > 5 || d > 6 || n > 999 || q < 10) return null;
  const w = words6(s).divide;
  const names = placeNames(s);
  const one = words6(s).one;
  const size = String(n).length;
  const ds = digits(n, size);
  const label = 54;
  const wide = (W - label) / size;
  const x0 = (i: number) => label + wide * (size - 1 - i);
  // A pile of up to three rows of ten on top; one row for every part.
  const perRow = size === 2 ? 10 : 10;
  const gap = Math.min(13, (wide - 8) / perRow);
  const small = Math.min(5.6, gap / 2 - 0.4);
  const pile = (i: number, k: number): P => [
    x0(i) + 4 + gap * ((k % perRow) + 0.5),
    34 + Math.floor(k / perRow) * 12,
  ];
  const top = 76;
  const high = Math.min(20, 118 / d);
  const share = (i: number, part: number, k: number): P => [
    x0(i) + 4 + gap * (k + 0.5),
    top + high * (part + 0.5),
  ];
  const lies: Part[] = [];
  const put = (i: number, k: number, ink: Part["ink"], from: number, to?: number) =>
    lies.push(disc(ink, pile(i, k), small, { from, to }));
  const steps: ((go: ReturnType<typeof stepOn>) => DoStep)[] = [(go) => go(w.share(f(n), f(d)), 0)];
  const taps: P[] = [];
  let lit = 0;
  let carried = 0;
  let asked = false;
  for (let i = size - 1; i >= 0; i--) {
    const own = ds[i];
    const all = own + carried * 10;
    if (all > 30) return null;
    const each = Math.floor(all / d);
    const left = all % d;
    const arrived = lit;
    const shared = each > 0 ? lit + 1 : lit;
    for (let k = 0; k < all; k++) {
      const from = k < own ? 0 : arrived;
      if (k >= each * d) put(i, k, i === 0 ? "spot" : "a", from, i === 0 ? undefined : shared);
      else put(i, k, k < own ? "a" : "c", from, shared - 1);
    }
    if (each > 0) {
      taps[lit] = [x0(i) + wide / 2, 46];
      for (let part = 0; part < d; part++)
        for (let k = 0; k < each; k++)
          lies.push(disc("b", share(i, part, k), small, { from: shared }));
      lit = shared;
    }
    if (i > 0 && left > 0) {
      taps[lit] = [x0(i) + wide / 2, 40];
      lit += 1;
    }
    const at = lit;
    const said =
      i > 0 && left > 0
        ? each > 0
          ? w.sharedOpen(
              f(all),
              names[i],
              String(each),
              String(left),
              `${left * 10} ${names[i - 1]}`,
            )
          : w.tooFewOpen(String(all), names[i], String(d), `${left * 10} ${names[i - 1]}`)
        : i === 0 && left > 0
          ? w.sharedRest(String(all), names[0], String(each), String(left))
          : w.shared(String(all), names[i], String(each));
    const words = said.replace(new RegExp(`^1 ${names[i]}`), `1 ${one[i]}`);
    if (each > 0 && !asked && (i > 0 || steps.length > 1)) {
      asked = true;
      const over = all - (each - 1) * d;
      const question = ask(s.rng, w.askEach(f(all), names[i], String(d)), String(each), [
        [String(each + 1), w.eachMuch(times(each + 1, d), f(all))],
        ...(each > 1
          ? [[String(each - 1), w.eachFew(f(over), String(d))] as [string, string]]
          : []),
      ]);
      steps.push((go) => go(cap(words), at, question));
    } else if (at > arrived) steps.push((go) => go(cap(words), at, { tap: w.tapShare(names[i]) }));
    else steps.push((go) => go(cap(words), at));
    carried = left;
  }
  const lineOf = (yy: number): Part =>
    open("thin", [
      [2, yy],
      [W - 2, yy],
    ]);
  const parts: Part[] = [
    ...Array.from({ length: size }, (_, i) =>
      text([x0(i) + wide / 2, 12], cap(names[i]), 15, { ink: "soft" }),
    ),
    text([label / 2, 46], f(n), 20),
    lineOf(24),
    ...Array.from({ length: d + 1 }, (_, i) => lineOf(top + high * i)),
    ...Array.from({ length: d }, (_, i) =>
      text([label / 2, top + high * (i + 0.5)], `${i + 1}`, 14, { ink: "soft" }),
    ),
    ...Array.from({ length: size }, (_, i) =>
      open("thin", [
        [x0(i), 2],
        [x0(i), top + high * d],
      ]),
    ),
    ...lies,
  ];
  const go = stepOn(drawn(top + high * d + 4, w.altShare(f(n), f(d)), parts, { taps }));
  const made = steps.map((make) => make(go));
  const last = made.pop()!;
  const whole = w.oneChunk(wholeOf(s, x));
  return [
    ...made,
    ...(made.length + 3 > 7 || r === 0
      ? [{ ...last, say: `${last.say} ${whole}` }]
      : [last, show(whole, last.draw)]),
    show(w.yoursShare),
  ];
}

/** Try easy times sums on a line: too little, too much, then the one in between. */
function trying(s: Setting, x: Sum): DoStep[] {
  const w = words6(s).divide;
  const { n, d, q, r } = x;
  const ten = 10 ** (String(q).length - 1);
  // Easy numbers to try; never the child's own answer.
  const mine = s.exact ? 0 : Number(plainNumber(s.own.answer));
  const easy = [5, 2, 1].filter((k) => k !== mine);
  const low = q < 10 ? (easy.find((k) => k < q) ?? 1) : Math.floor(q / ten) * ten;
  const lo = low === q ? (q < 10 ? 1 : low - ten || ten / 2) : low;
  const hi = q < 10 ? (q < 5 && mine !== 5 ? 5 : 10) : lo + (lo + ten > q ? ten : 2 * ten);
  const most = hi * d;
  const at = (v: number): number => 24 + (v / most) * (W - 58);
  const y = 78;
  // Too little ends left of its arrow and too much hangs low, so that no arrow crosses a sum.
  const jump = (k: number, lit: number, up: number, ink: "lit" | "good", left = 0): Part[] => {
    const [from, sign] = [at(k * d), Math.sign(up)];
    return [
      arrow(
        [
          [from, y - up + 16 * sign],
          [from, y - 7 * sign],
        ],
        { from: lit, ink },
      ),
      disc("spot", [from, y], 6, { from: lit }),
      text([Math.min(W - 66, Math.max(66, from - left)), y - up], times(k, d), 19, {
        from: lit,
        ink,
      }),
    ];
  };
  // The number itself hangs under the line.
  const parts: Part[] = [
    open("line", [
      [14, y],
      [W - 6, y],
    ]),
    text([at(0), y + 22], "0", 18, { ink: "soft" }),
    open("line", [
      [at(n), y - 9],
      [at(n), y + 9],
    ]),
    text([at(n), y + 26], f(n), 24),
    ...jump(lo, 1, 30, "lit", 48),
    ...jump(hi, 2, -60, "lit"),
    ...jump(q, 3, 62, "good"),
  ];
  const go = stepOn(
    drawn(y + 74, w.altTry(f(d), f(n)), parts, {
      taps: [
        [at(lo * d), y],
        [at(hi * d), y],
        [at(q * d), y],
      ],
    }),
  );
  const show1 = (k: number) => `${f(k)} × ${f(d)}`;
  // Never the child's own answer as one of the tries.
  const free = (ks: number[]) =>
    ks.filter((k) => k > 0 && ![k, k * d].map(String).includes(plainNumber(s.own.answer)));
  const step = q < 10 ? 1 : ten;
  const wrong = [
    ...free([hi + step, hi + 2 * step, hi + 3 * step])
      .slice(0, 1)
      .map((k): [string, string] => [show1(k), w.stillMore(show1(hi))]),
    ...free(q < 10 ? [lo - 1, lo - 2] : [lo / 2, lo - 1])
      .slice(0, 1)
      .map((k): [string, string] => [show1(k), w.stillLess(show1(lo))]),
  ];
  return [
    go((r ? w.turnRest : w.turn)(f(d), f(n)), 0),
    go(w.little(times(lo, d)), 1, { tap: w.tapTry(f(lo)) }),
    go(w.much(times(hi, d)), 2, { tap: w.tapTry(f(hi)) }),
    go(r ? w.fitsRest(f(lo), f(hi), times(q, d), f(r)) : w.fits(f(lo), f(hi), times(q, d)), 3, {
      ...ask(s.rng, w.askBetween(show1(lo), show1(hi)), show1(q), wrong),
    }),
    go(w.oneChunk(wholeOf(s, x)), 3),
    show(w.yoursTry),
  ];
}

/** Long division: how often does it fit, multiply, take away, bring down the next digit. */
function longWay(s: Setting, x: Sum): DoStep[] {
  const w = words6(s).divide;
  const { n, d, q, r } = x;
  const names = placeNames(s);
  const ns = String(n);
  const qs = String(q);
  const step = 26;
  const x0 = 150;
  const col = (i: number) => x0 + i * step;
  const rows = 2 + qs.length * 2;
  const high = Math.min(28, 200 / rows);
  const y = (row: number) => 14 + row * high;
  const size = Math.min(24, high - 1);
  const word = (t: string, endAt: number, row: number, from: number, ink?: Part["ink"]): Part[] =>
    [...t].map((c, k) => text([col(endAt - t.length + 1 + k), y(row)], c, size, { from, ink }));
  const parts: Part[] = [
    text([x0 - 26 - String(d).length * 7, y(1)], String(d), size),
    open("line", [
      [x0 - 16, y(1) + high / 2],
      [x0 - 16, y(0) + high / 2],
      [col(ns.length - 1) + 14, y(0) + high / 2],
    ]),
    ...word(ns, ns.length - 1, 1, 0),
  ];
  const start = ns.length - qs.length;
  let have = Number(ns.slice(0, start + 1));
  const first = have;
  const told: string[] = [];
  const taps: P[] = [];
  [...qs].forEach((c, k) => {
    const lit = k + 1;
    const end = start + k;
    const k1 = Number(c);
    const all = have;
    const left = all - k1 * d;
    const next = k < qs.length - 1 ? ns[end + 1] : "";
    taps.push([col(end), y(0)]);
    parts.push(
      ...word(c, end, 0, lit, "good"),
      ...word(f(k1 * d).replace(/\D/g, ""), end, 2 + 2 * k, lit),
      text([col(end - String(k1 * d).length) - 2, y(2 + 2 * k)], "−", size, { from: lit }),
      open(
        "thin",
        [
          [col(end - String(k1 * d).length) + 6, y(2 + 2 * k) + high / 2],
          [col(end) + 12, y(2 + 2 * k) + high / 2],
        ],
        { from: lit },
      ),
      ...word(String(left), end, 3 + 2 * k, lit),
      ...(next ? word(next, end + 1, 3 + 2 * k, lit + 1, "lit") : []),
    );
    told.push(
      k === 0
        ? w.longFirst(f(all), names[qs.length - 1], f(d), c, f(left))
        : w.bringDown(ns[end], f(all), f(d), c, f(left)),
    );
    have = Number(`${left}${next}`);
  });
  const go = stepOn(drawn(y(rows - 1) + 14, w.altLong(f(n), f(d)), parts, { taps }));
  const k = Number(qs[0]);
  const question = ask(s.rng, w.askFits(f(d), f(first)), String(k), [
    [String(k + 1), w.tooMany(times(k + 1, d), f(first))],
    ...(k > 1 ? [[String(k - 1), w.tooFew(times(k - 1, d))] as [string, string]] : []),
  ]);
  if (r) told[told.length - 1] += ` ${w.rest(f(r), f(d)).split(". ").slice(-1)[0]}`;
  return [
    go(w.long(f(d)), 0),
    go(told[0], 1, question),
    ...told.slice(1).map((t, i) => go(t, i + 2, { tap: w.tapDigit })),
    go(w.oneChunk(wholeOf(s, x)), qs.length),
    show(w.yoursLong),
  ];
}
