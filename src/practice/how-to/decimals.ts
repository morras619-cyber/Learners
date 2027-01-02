/**
 * Draft lessons: sums with decimal numbers (Grades 6 and 7). See index.ts: AI-written, AI-checked
 * only. Always first "about how big?", because a comma in the wrong place makes the answer ten
 * times too big or too small. Then the sum, with the reason for the place of the comma.
 */
import { formatNumber as f, pick, randomInt } from "../numbers";
import { ownSolutionFor } from "@/i18n/own-solution";
import { decimal, shortDecimal } from "../maths/kit";
import type { DoStep } from "./act";
import { arrow, drawn, open, text, upToLit, type Drawn, type Part, type P } from "./draw";
import { search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { howToDivide } from "./divide";
import { howToMultiply } from "./multiply";
import { ask, askEither, box, disc, show } from "./kit-3";
import { under } from "./under";
import { words4 } from "./kit-4";

type Op = "+" | "−" | "×" | "÷";
/** A decimal number as whole parts: 3,47 is 347 with 2 places. */
type Dec = { n: number; places: number };
const val = (d: Dec) => d.n / 10 ** d.places;
const say = (d: Dec) => shortDecimal(d.n, d.places);

/** "19,34 + 7,8 = ?" as two numbers and a sign; null for a rounding question. */
export function readDecimals(prompt: string): { a: Dec; op: Op; b: Dec } | null {
  const x = /^([\d,\s]+) ([+−×÷]) ([\d,\s]+) = \?$/.exec(prompt.replace(/\u00a0/g, " "));
  if (!x) return null;
  const dec = (t: string): Dec => {
    const [whole, rest = ""] = t.replace(/ /g, "").split(",");
    return { n: Number(whole + rest), places: rest.length };
  };
  return { a: dec(x[1]), op: x[2] as Op, b: dec(x[3]) };
}

// ---------- Pictures ----------

/** Where a digit stands: 0 is ones, 1 tens, −1 tenths; every comma under the other. */
const CX = 176;
const xOf = (place: number) => (place >= 0 ? CX - 19 - place * 30 : CX + 19 + (-place - 1) * 30);
type Look = { size?: number; ink?: Part["ink"]; from?: number; fromAt?: (place: number) => number };

/** A number written in columns. `n` has `places` digits after the comma; zeros stay. */
function inColumns({ n, places }: Dec, y: number, look: Look = {}): Part[] {
  const { size = 32, ink = "word", from = 0, fromAt } = look;
  const digits = String(n).padStart(places + 1, "0");
  const at = (i: number) => digits.length - 1 - i - places;
  return [
    ...[...digits].map((d, i) =>
      text([xOf(at(i)), y], d, size, { ink, from: fromAt ? fromAt(at(i)) : from }),
    ),
    ...(places > 0 ? [text([CX, y + 3], ",", size, { ink, from })] : []),
  ];
}
/**
 * Lines of writing under each other; every tap fills in one more answer. `next`: a line only comes
 * when the one before it is done (sharing goes on with what is left over).
 */
function written(alt: string, lines: string[], size = 24, next = false): Drawn {
  const y = (i: number) => 36 + i * 46;
  return drawn(
    Math.max(130, 26 + lines.length * 46),
    alt,
    lines.flatMap((t, i) => [
      text([170, y(i)], `${t.split(" = ")[0]} = □`, size, { from: next ? i : 0, to: i }),
      text([170, y(i)], t, size, { from: i + 1 }),
    ]),
    {
      // On the empty box, so that the sum can still be read.
      taps: lines.map((t, i): P => [
        Math.round(170 + (t.split(" = ")[0].length + 4) * size * 0.22),
        y(i),
      ]),
    },
  );
}
/** The same lines with nothing left to do. */
const lined = (alt: string, lines: string[], size = 24): Drawn =>
  drawn(
    Math.max(130, 26 + lines.length * 46),
    alt,
    lines.map((t, i) => text([170, 36 + i * 46], t, size)),
  );
/** "19,34 -> 19": every number and the easy number close to it. */
const rounded = (alt: string, pairs: [string, string][]): Drawn =>
  drawn(
    40 + pairs.length * 56,
    alt,
    pairs.flatMap(([from, to], i): Part[] => {
      const y = 44 + i * 58;
      return [
        text([88, y], from, 30),
        arrow([
          [150, y],
          [206, y],
        ]),
        text([262, y], to, 34, { ink: "lit" }),
      ];
    }),
  );

const oneDigit = (x: number) => {
  const size = 10 ** Math.floor(Math.log10(x));
  return Math.round(x / size) * size;
};
/** Three sizes to choose from: right, ten times too big and ten times too small. */
const sizes = (n: number, places: number): [string, string, string] => [
  shortDecimal(n, places),
  shortDecimal(n * 10, places),
  shortDecimal(n, places + 1),
];
const digitsAt = (n: number, count: number) =>
  String(n).padStart(count, "0").split("").reverse().map(Number);

export function howToDecimals(s: Setting): HowTo | null {
  const own = readDecimals(s.own.prompt);
  if (!own) return round(s);
  const { a, op, b } = own;
  // 54 ÷ 9 and 12 × 7 among the decimals have no comma: the lesson for whole numbers.
  if (a.places + b.places === 0 && op === "÷" && a.n % b.n === 0) return howToDivide(s);
  if (a.places + b.places === 0 && op === "×") return howToMultiply(s);
  const power = /^10+$/.test(String(b.n)) && b.places === 0;
  if (op === "+" || op === "−") return addOrTake(s, op, a, b);
  if (power) return shift(s, op, a, String(b.n).length - 1);
  if (op === "÷") return share(s, a, b.n);
  return b.places > 0 ? timesDecimal(s, a, b) : timesWhole(s, a, b.n);
}

// ---------- + and − ----------

function addOrTake(s: Setting, op: "+" | "−", ownA: Dec, ownB: Dec): HowTo | null {
  const { rng } = s;
  const w = words4(s).decimals;
  const places = Math.max(ownA.places, ownB.places, 1);
  // The zeros the child must fill in, and in which number: 12 − 7,8 is 12,0 − 7,8.
  const fill = 10 ** Math.abs(ownA.places - ownB.places);
  const short = fill === 1 ? null : ownA.places < ownB.places ? "a" : "b";
  // Is there something to carry or to open, over all the columns?
  const changes = (a: number, b: number) =>
    digitsAt(a, 9).some((d, i) => (op === "+" ? d + digitsAt(b, 9)[i] > 9 : d < digitsAt(b, 9)[i]));
  const same = (d: Dec) => d.n * 10 ** (places - d.places);
  const ownChange = changes(same(ownA), same(ownB));
  const max = Math.min(60, (s.params as { maxWhole?: number }).maxWhole ?? 60);
  const unit = 10 ** places;
  const ownSum = () => {
    const [a, b] = [same(ownA), same(ownB)];
    const c = op === "+" ? a + b : a - b;
    return c > 0 ? { a, b, c, ra: Math.round(a / unit), rb: Math.round(b / unit) } : null;
  };
  const got = ownOr(s, ownSum, () => {
    let a = randomInt(rng, 3 * unit, max * unit);
    let b = randomInt(rng, 2 * unit, max * unit);
    if (op === "−" && b > a) [a, b] = [b, a];
    // The same number is shorter as in the child's sum, by just as many digits.
    if (short === "a") a -= a % fill;
    if (short === "b") b -= b % fill;
    const [shorter, longer] = short === "a" ? [a, b] : [b, a];
    if (longer % 10 === 0 || (short ? fill < unit && shorter % (fill * 10) === 0 : b % 10 === 0))
      return null;
    const c = op === "+" ? a + b : a - b;
    const [wholeA, wholeB] = [Math.floor(a / unit), Math.floor(b / unit)];
    // Something to change over only if the child has it too, a real answer, and room to count on in
    // whole numbers.
    const change = digitsAt(a, places).some((d, i) =>
      op === "+" ? d + digitsAt(b, places)[i] > 9 : d < digitsAt(b, places)[i],
    );
    const fits = ownChange ? change : !changes(a, b);
    const [ra, rb] = [Math.round(a / unit), Math.round(b / unit)];
    return fits &&
      c % 10 !== 0 &&
      wholeA - wholeB >= 2 &&
      (fill === unit || (b % unit) * (a % unit) > 0) &&
      ra > rb
      ? { a, b, c, ra, rb }
      : null;
  });
  if (!got) return null;
  const { a, b, c, ra, rb } = got;
  const [da, db, dc]: Dec[] = [a, b, c].map((n) => ({ n, places }));
  const [ta, tb, tc] = [da, db, dc].map(say);
  const about = op === "+" ? ra + rb : ra - rb;
  const [right, big, small] = sizes(about, 0);
  const sum = `${f(ra)} ${op} ${f(rb)}`;

  // The sum in columns; every tap works out one column, from the right.
  const cols = Math.max(places + 1, String(op === "+" ? c : a).length);
  const left = Math.max(places + 1, String(a).length, String(b).length);
  const [x, y] = [digitsAt(a, cols + 1), digitsAt(b, cols + 1)];
  const small2: Part[] = [];
  let over = 0;
  for (let i = 0; i < cols; i++) {
    const place = i - places;
    if (op === "+") {
      over = x[i] + y[i] + over > 9 ? 1 : 0;
      if (over && i + 1 < cols)
        small2.push(text([xOf(place + 1), 14], "1", 18, { ink: "lit", from: i + 1 }));
    } else {
      const have = x[i] - over;
      const borrow = have < y[i] ? 1 : 0;
      if (over || borrow)
        small2.push(
          text([xOf(place), 14], String(have + 10 * borrow), 18, { ink: "lit", from: i + 1 }),
        );
      over = borrow;
    }
  }
  // The 0 that was filled in has the colour of the thing to look at.
  const filled = (parts: Part[], number: "a" | "b") =>
    parts.map((p) =>
      short === number &&
      p.is === "text" &&
      upTo(1, places).some((i) => 10 ** (places - i) < fill && p.at[0] === xOf(-i))
        ? { ...p, ink: "lit" as const }
        : p,
    );
  const sheet = drawn(
    190,
    w.altColumns(ta, op, tb),
    [
      ...small2,
      ...filled(inColumns(da, 48), "a"),
      ...filled(inColumns(db, 92), "b"),
      text([xOf(left - places) - 8, 92], op, 30),
      open("line", [
        [xOf(left - places) - 20, 116],
        [xOf(-places) + 18, 116],
      ]),
      ...inColumns(dc, 146, { fromAt: (p) => p + places + 1, ink: "lit" }).map((p) =>
        p.is === "text" && p.t === "," ? { ...p, from: 0 } : p,
      ),
    ],
    { taps: upTo(0, cols - 1).map((i): P => [xOf(i - places), 146]) },
  );

  const steps: DoStep[] = [
    show(
      w.sizeFirst,
      rounded(w.altRounded, [
        [ta, f(ra)],
        [tb, f(rb)],
      ]),
    ),
    show(
      w.near(`${sum} = ${right}`, right),
      rounded(w.altRounded, [
        [ta, f(ra)],
        [tb, f(rb)],
      ]),
      ask(rng, w.about(sum), right, [
        [big, w.tenTooBig],
        [small, w.tenTooSmall],
      ]),
    ),
    show(
      `${w.under} ${
        short
          ? (fill > 10 ? w.fillNoughts : w.fillNought)(
              short === "a" ? ta : tb,
              decimal(short === "a" ? a : b, places),
            )
          : w.sameKind
      }`,
      sheet,
    ),
    show(!ownChange ? w.noChange : op === "+" ? w.carry : w.borrow, upToLit(sheet, cols), {
      tap: w.tapColumns,
    }),
    under(show(w.fits(tc, right), upToLit(sheet, cols)), w.close(tc, right)),
    show(w.yoursColumns),
  ];

  const kind = w.kinds[places - 1];
  if (op === "+") {
    const units = drawn(
      180,
      w.altUnits(kind),
      [
        text([170, 34], `${ta} = □ ${kind}`, 24, { to: 0 }),
        text([170, 80], `${tb} = □ ${kind}`, 24, { to: 1 }),
        text([170, 34], `${ta} = ${f(a)} ${kind}`, 24, { from: 1 }),
        text([170, 80], `${tb} = ${f(b)} ${kind}`, 24, { from: 2 }),
      ],
      {
        taps: [
          [170, 34],
          [170, 80],
        ],
      },
    );
    const total = (more: Part[]) =>
      drawn(180, w.altUnits(kind), [
        ...units.parts.slice(2).map((p) => ({ ...p, from: 0 })),
        text([170, 132], `${f(a)} + ${f(b)} = ${f(c)}`, 26, { ink: "lit" }),
        ...more,
      ]);
    return {
      prompt: `${ta} + ${tb} = ?`,
      answer: tc,
      steps,
      another: [
        show(w.countSmall(kind), units),
        show(w.wholeNow(kind), upToLit(units, 2), { tap: w.tapUnits(kind) }),
        show(w.addWhole(`${f(a)} + ${f(b)} = ${f(c)}`), total([])),
        show(
          w.backAgain(f(unit), kind, f(c), tc),
          lined(w.altUnits(kind), [`${f(c)} ${kind}`, `= ${tc}`], 28),
        ),
        show(w.yoursUnits),
      ],
    };
  }

  // Counting on: to the next whole number, over the whole numbers, and the last bit.
  const up = Math.ceil(b / unit) * unit;
  const top = Math.floor(a / unit) * unit;
  // A whole number needs no jump to get to one, or from one.
  const stops = [...new Set([b, up, top, a])];
  const at = stops.length === 4 ? [40, 118, 226, 304] : up === b ? [40, 220, 304] : [40, 124, 304];
  const jumps = stops.slice(1).map((v, i) => shortDecimal(v - stops[i], places));
  const line = drawn(
    160,
    w.altLine(tb, ta),
    [
      open("line", [
        [16, 112],
        [326, 112],
      ]),
      ...stops.map((v, i) =>
        text([at[i], 136], shortDecimal(v, places), 19, { from: i === stops.length - 1 ? 0 : i }),
      ),
      ...jumps.flatMap((t, i): Part[] => [
        arrow(
          [
            [at[i], 104],
            [at[i] + (at[i + 1] - at[i]) * 0.2, 72],
            [at[i] + (at[i + 1] - at[i]) * 0.5, 60],
            [at[i] + (at[i + 1] - at[i]) * 0.8, 72],
            [at[i + 1], 104],
          ],
          { from: i + 1 },
        ),
        text([(at[i] + at[i + 1]) / 2, 36], `+ ${t}`, 20, { ink: "lit", from: i + 1 }),
      ]),
    ],
    { taps: jumps.map((_, i): P => [(at[i] + at[i + 1]) / 2, 78]) },
  );
  return {
    prompt: `${ta} − ${tb} = ?`,
    answer: tc,
    steps,
    // Within one whole there is nothing to jump over.
    another:
      up > top || stops.length < 3
        ? []
        : [
            show(w.gap(tb, ta), line),
            show(w.jumped(shortDecimal(stops[1], places)), upToLit(line, jumps.length), {
              tap: w.tapJump,
            }),
            // The wholes first: they are easy to add the bits to.
            show(
              w.addJumps(
                `${[...jumps].sort((x, y) => Number(x.includes(",")) - Number(y.includes(","))).join(" + ")} = ${tc}`,
              ),
              upToLit(line, jumps.length),
            ),
            show(w.yoursGap),
          ],
  };
}

// ---------- × and ÷ by 10, 100, 1 000 ----------

function shift(s: Setting, op: Op, ownA: Dec, noughts: number): HowTo | null {
  const { rng } = s;
  const w = words4(s).decimals;
  const times = op === "×";
  const places = Math.min(3, Math.max(1, ownA.places));
  const K = 10 ** noughts;
  // Never more than four places on either side of the comma.
  const ownWhole = String(Math.floor(val(ownA))).length;
  const wholeDigits = s.exact ? ownWhole : Math.max(1, Math.min(times ? 4 - noughts : 3, ownWhole));
  const after = s.exact ? ownA.places : times ? places : Math.min(places, Math.max(1, 4 - noughts));
  // The table goes from thousands to ten-thousandths.
  const inTable = wholeDigits + (times ? noughts : 0) <= 4 && after + (times ? 0 : noughts) <= 4;
  // A 0 at the end would not be read.
  const ownDigits = () => (ownA.n % 10 !== 0 ? ownA.n : null);
  const got = ownOr(s, ownDigits, () => {
    const ds = upTo(1, wholeDigits + after).map(() => randomInt(rng, 1, 9));
    return new Set(ds).size === ds.length ? Number(ds.join("")) : null;
  });
  if (!got) return null;
  const a: Dec = { n: got, places: after };
  const c: Dec = times ? { n: got * K, places: after } : { n: got, places: after + noughts };
  const [ta, tc] = [say(a), say(c)];
  const by = `${op} ${f(K)}`;

  // A table of places. The comma stands still; the digits move.
  const lo = Math.min(-after, times ? -after : -(after + noughts));
  const hi = Math.max(wholeDigits - 1 + (times ? noughts : 0), 0);
  const list = upTo(0, hi - lo).map((i) => hi - i);
  const wide = Math.min(48, 324 / list.length);
  const left = 170 - (wide * list.length) / 2;
  const colX = (p: number) => left + (hi - p + 0.5) * wide;
  const comma = left + (hi + 1) * wide;
  const digits = [...String(got).padStart(wholeDigits + after, "0")].map(Number); // first digit stands at wholeDigits − 1
  const row = (move: number, y: number, when: { from?: number; to?: number }, ink: Part["ink"]) =>
    digits.map((d, i) =>
      text([colX(wholeDigits - 1 - i + move), y], String(d), 30, { ...when, ink }),
    );
  const dir = times ? 1 : -1;
  const filled = times
    ? upTo(0, hi).filter((p) => p < noughts - after)
    : upTo(0, -lo)
        .map((p) => -p)
        .filter((p) => p > wholeDigits - 1 - noughts);
  const table = (zeros: boolean): Drawn =>
    drawn(
      176,
      w.altTable(ta),
      [
        ...list.flatMap((p) => [
          box("pale", colX(p) - wide / 2, 30, wide, 138),
          text([colX(p), 14], w.heads[p + 4], 18, { ink: "soft" }),
        ]),
        open("line", [
          [left, 98],
          [left + wide * list.length, 98],
        ]),
        ...row(0, 62, {}, "word"),
        text([comma, 68], ",", 34),
        text([comma, 138], ",", 34),
        ...upTo(0, noughts).flatMap((k) =>
          row(dir * k, 132, { from: k, to: k }, k ? "lit" : "soft"),
        ),
        ...(zeros ? filled.map((p) => text([colX(p), 132], "0", 30, { ink: "good" })) : []),
      ],
      { taps: [[colX(wholeDigits - 1), 132]] },
    );
  const moved = upToLit(table(false), noughts);
  const [least, most] = times
    ? [Math.floor(val(a)), Math.floor(val(a)) + 1]
    : [Math.floor(val(a) / K) * K, (Math.floor(val(a) / K) + 1) * K];
  const calc = (x: number) => `${f(x)} ${by} = ${f(times ? x * K : x / K)}`;
  const between = [least, most].map((x) => f(times ? x * K : x / K));

  const parts = digits.flatMap((d, i) => {
    const p = wholeDigits - 1 - i;
    const one = (q: number) => shortDecimal(d * 10 ** (q + 6), 6);
    return d ? [{ from: one(p), to: one(p + dir * noughts) }] : [];
  });
  const lines = parts.map((p) => `${p.from} ${by} = ${p.to}`);
  return {
    prompt: `${ta} ${by} = ?`,
    answer: tc,
    steps: !inTable
      ? []
      : [
          show(w.places, table(false)),
          show(times ? w.moveLeft(f(noughts), f(K)) : w.moveRight(f(noughts), f(K)), moved, {
            tap: times ? w.tapLeft : w.tapRight,
          }),
          show(filled.length ? w.filled(tc) : w.readNow(tc), upToLit(table(true), noughts), {
            before: moved,
            ...ask(rng, w.whichNow, tc, [
              times
                ? [`${decimal(a.n, a.places)}${"0".repeat(noughts)}`, w.noughtsBehind(ta)]
                : [say({ n: a.n * K, places: a.places }), w.wrongWayBig],
              times
                ? [say({ n: a.n, places: a.places + noughts }), w.wrongWaySmall]
                : [say({ n: a.n, places: a.places + noughts + 1 }), w.onePlaceMore],
            ]),
          }),
          show(
            w.lies(tc, between[0], between[1]),
            lined(w.altBetween, [calc(least), `${ta} ${by} = ${tc}`, calc(most)], 25),
          ),
          show(times ? w.yoursLeft : w.yoursRight),
        ],
    another:
      parts.length < 2
        ? []
        : [
            show(
              w.breakUp(ta, parts.map((p) => p.from).join(" + ")),
              written(w.altParts(ta), lines, 25),
            ),
            show(
              times ? w.eachTimes(f(K)) : w.eachShared(f(K)),
              upToLit(written(w.altParts(ta), lines, 25), lines.length),
              {
                tap: w.tapParts,
              },
            ),
            show(
              w.together(`${parts.map((p) => p.to).join(" + ")} = ${tc}`),
              upToLit(written(w.altParts(ta), lines, 25), lines.length),
            ),
            show(times ? w.yoursPartsTimes : w.yoursPartsShare),
          ],
  };
}

// ---------- × ----------

/** The answer without the comma, and then the comma where the size is right. */
const comma = (alt: string, top: string, bottom: string): Drawn =>
  drawn(150, alt, [text([170, 44], top, 28), text([170, 106], bottom, 36, { ink: "lit" })]);

function timesWhole(s: Setting, ownA: Dec, ownK: number): HowTo | null {
  const { rng } = s;
  const w = words4(s).decimals;
  const places = Math.min(3, Math.max(1, ownA.places));
  const unit = 10 ** places;
  const ownTwo = () => (ownA.places === places ? { n: ownA.n, k: ownK } : null);
  const got = ownOr(s, ownTwo, () => {
    const n = randomInt(rng, 3 * unit, 19 * unit);
    const k = randomInt(rng, 3, 8);
    const ds = digitsAt(n, places).slice(0, places);
    return ds.some((d) => d === 0) || (n * k) % 10 === 0 ? null : { n, k };
  });
  if (!got) return null;
  const { n, k } = got;
  const a: Dec = { n, places };
  const c: Dec = { n: n * k, places };
  const near = Math.round(val(a));
  const [right, big, small] = sizes(near * k, 0);
  const [ta, tc] = [say(a), say(c)];
  const kind = w.kinds[places - 1];
  const whole = `${f(n)} × ${f(k)} = ${f(n * k)}`;
  const easy = rounded(w.altRounded, [[ta, f(near)]]);
  const ds = [Math.floor(n / unit), ...digitsAt(n, places).slice(0, places).reverse()];
  const parts = ds.flatMap((d, i) =>
    d
      ? [
          {
            from: shortDecimal(d * 10 ** (places - i), places),
            to: shortDecimal(d * k * 10 ** (places - i), places),
          },
        ]
      : [],
  );
  const lines = parts.map((p) => `${p.from} × ${f(k)} = ${p.to}`);
  const list = written(w.altParts(ta), lines, 26);
  return {
    prompt: `${ta} × ${f(k)} = ?`,
    answer: tc,
    // Less than a half is about 0: that says nothing about the size.
    steps:
      near === 0
        ? []
        : [
            show(w.sizeFirst, easy),
            show(
              w.near(`${f(near)} × ${f(k)} = ${right}`, right),
              easy,
              ask(rng, w.about(`${f(near)} × ${f(k)}`), right, [
                [big, w.tenTooBig],
                [small, w.tenTooSmall],
              ]),
            ),
            show(w.without(ta, f(n), kind, whole), comma(w.altWhole, `${ta} × ${f(k)}`, whole)),
            show(
              w.stillKind(f(n * k), kind, tc, right),
              comma(w.altWhole, whole, `${ta} × ${f(k)} = ${tc}`),
              {
                before: comma(w.altWhole, whole, `${ta} × ${f(k)} = ?`),
                ...ask(rng, w.whereComma(right), tc, [
                  [say({ n: c.n * 10, places }), w.tooFarFrom(right)],
                  [say({ n: c.n, places: places + 1 }), w.tooFarFrom(right)],
                ]),
              },
            ),
            show(
              ownA.places === 0
                ? w.yoursNoComma
                : val(ownA) < 1
                  ? w.yoursLessThanOne
                  : w.yoursTimes,
            ),
          ],
    another:
      parts.length < 2
        ? []
        : [
            show(w.breakUp(ta, parts.map((p) => p.from).join(" + ")), list),
            show(w.eachTimes(f(k)), upToLit(list, lines.length), { tap: w.tapParts }),
            show(
              w.together(`${parts.map((p) => p.to).join(" + ")} = ${tc}`),
              upToLit(list, lines.length),
            ),
            show(w.yoursPartsTimes),
          ],
  };
}

function timesDecimal(s: Setting, ownA: Dec, ownB: Dec): HowTo | null {
  const { rng } = s;
  const w = words4(s).decimals;
  const places = Math.min(2, Math.max(1, ownA.places));
  // The second number less than 1: the answer gets smaller. That is a different thought.
  const part = val(ownB) < 1 || (!s.exact && val(ownA) < 1);
  const ownTwo = () => {
    const [an, bn] = [ownA.n, ownB.n];
    if (ownA.places !== places || ownB.places !== 1) return null;
    return { an, bn, cn: an * bn, ra: oneDigit(val(ownA)), rb: oneDigit(val(ownB)) };
  };
  const got = ownOr(s, ownTwo, () => {
    const an = randomInt(rng, 2 * 10 ** places + 1, 20 * 10 ** places - 1);
    const bn = part ? randomInt(rng, 6, 9) : randomInt(rng, 21, 98);
    const cn = an * bn;
    if (an % 10 === 0 || bn % 10 === 0 || cn % 10 === 0) return null;
    const [ra, rb] = [oneDigit(an / 10 ** places), oneDigit(bn / 10)];
    const c = cn / 10 ** (places + 1);
    // The easy sum must really be close.
    return !part && Math.abs(ra * rb - c) > c * 0.12 ? null : { an, bn, cn, ra, rb };
  });
  if (!got) return null;
  const { an, bn, cn, ra, rb } = got;
  const a: Dec = { n: an, places };
  const b: Dec = { n: bn, places: 1 };
  const c: Dec = { n: cn, places: places + 1 };
  const [ta, tb, tc] = [a, b, c].map(say);
  const [right, big, small] = sizes(ra * rb, 0);
  const whole = `${f(an)} × ${f(bn)} = ${f(cn)}`;
  const easy = rounded(w.altRounded, [
    [ta, f(ra)],
    [tb, f(rb)],
  ]);
  const piece = drawn(120, w.altPart(tb), [
    box("pale", 20, 40, 300, 44),
    box("a", 20, 40, 30 * bn, 44),
    ...upTo(1, 9).map((i) =>
      open("thin", [
        [20 + i * 30, 40],
        [20 + i * 30, 84],
      ]),
    ),
    text([170, 18], ta, 24),
    text([20 + 15 * bn, 104], `${tb} × ${ta}`, 20, { ink: "lit" }),
  ]);
  const up = 10 ** places;
  const back = 10 ** (places + 1);
  // The sum with rounded numbers must be one in whole numbers, and really be close.
  const close = ra >= 1 && Math.abs(ra * rb - val(c)) <= val(c) * 0.2;
  const chain = written(
    w.altChain,
    [`${ta} × ${f(up)} = ${f(an)}`, `${tb} × 10 = ${f(bn)}`, whole],
    25,
  );
  return {
    prompt: `${ta} × ${tb} = ?`,
    answer: tc,
    steps:
      !part && !close
        ? []
        : [
            show(part ? w.lessThanOne(tb) : w.sizeFirst, part ? piece : easy),
            part
              ? show(
                  w.lessNow(ta),
                  piece,
                  askEither(w.moreOrLess(tb, ta), [w.more(ta), w.less(ta)], 1, w.onlyPart(tb)),
                )
              : show(
                  w.near(`${f(ra)} × ${f(rb)} = ${right}`, right),
                  easy,
                  ask(rng, w.about(`${f(ra)} × ${f(rb)}`), right, [
                    [big, w.tenTooBig],
                    [small, w.tenTooSmall],
                  ]),
                ),
            show(w.noCommas(whole), comma(w.altWhole, `${ta} × ${tb}`, whole)),
            show(
              part ? w.goodSize(tc, ta) : w.fits(tc, right),
              comma(w.altWhole, whole, `${ta} × ${tb} = ${tc}`),
              {
                before: comma(w.altWhole, whole, `${ta} × ${tb} = ?`),
                ...ask(rng, part ? w.whereCommaLess(ta) : w.whereComma(right), tc, [
                  [
                    say({ n: cn * 10, places: c.places }),
                    part ? w.moreThan(ta) : w.tooFarFrom(right),
                  ],
                  [
                    say({ n: cn, places: c.places + 1 }),
                    part ? w.muchLess(tb) : w.tooFarFrom(right),
                  ],
                ]),
              },
            ),
            under(
              show(
                w.countPlaces(f(places + 1), w.kinds[places - 1], w.kinds[places]),
                comma(w.altWhole, whole, `${ta} × ${tb} = ${tc}`),
              ),
              `${w.kinds[places - 1]} × ${w.kinds[0]} = ${w.kinds[places]}`,
            ),
            show(val(ownA) < 1 || val(ownB) < 1 ? w.yoursLessDecimal : w.yoursTimes),
          ],
    another: [
      show(w.makeWhole, chain),
      show(w.tooBigNow(f(up), "10", f(back)), upToLit(chain, 3), { tap: w.tapLines }),
      show(
        w.divideBack(`${f(cn)} ÷ ${f(back)} = ${tc}`),
        lined(w.altChain, [whole, `${f(cn)} ÷ ${f(back)} = ${tc}`], 26),
      ),
      show(w.yoursChain),
    ],
  };
}

// ---------- ÷ ----------

function share(s: Setting, ownA: Dec, ownK: number): HowTo | null {
  const { rng } = s;
  const w = words4(s).decimals;
  const digits = s.own.answer.split(",")[1]?.length ?? 0;
  const places = Math.min(3, Math.max(1, ownA.places, digits));
  const unit = 10 ** places;
  // 93 ÷ 6: the child must go on after the last digit, 93,0. Then the example must too.
  const more = ownA.places < digits;
  const fill = more ? 10 ** (places - ownA.places) : 1;
  const ownShare = () => {
    const a = ownA.n * 10 ** (places - ownA.places);
    return Number.isInteger(a / ownK) ? { k: ownK, q: a / ownK, a } : null;
  };
  const got = ownOr(s, ownShare, () => {
    const k = randomInt(rng, 3, 8);
    const q = (randomInt(rng, (2 * unit * k) / fill, (9 * unit * k) / fill) * fill) / k;
    if (!Number.isInteger(q)) return null;
    const ds = digitsAt(q, places).slice(0, places);
    if (k === ownK || ds.some((d) => d === 0)) return null;
    const a = q * k;
    // Every place must have something to change over: that is the hard part.
    let left = Math.floor(a / unit) % k;
    for (let i = places - 1; i > 0; i--) {
      if (left === 0) return null;
      left = (left * 10 + (Math.floor(a / 10 ** i) % 10)) % k;
    }
    return left === 0 || a % (fill * 10) === 0 ? null : { k, q, a };
  });
  if (!got) return null;
  const { k, q, a } = got;
  // 36 ÷ 3 = 12 has no comma at all; 10 ÷ 8 gets one on the way.
  const noComma = ownA.places === 0 && digits === 0;
  const [ta, tq] = [shortDecimal(a, places), shortDecimal(q, places)];
  const near = Math.round(a / unit / k);
  const [right, big, small] = sizes(near, 0);
  const lines: string[] = [];
  let left = 0;
  for (let i = places; i >= 0; i--) {
    const have = i === places ? Math.floor(a / unit) : left * 10 + (Math.floor(a / 10 ** i) % 10);
    left = have % k;
    const name = i === places ? w.wholes : w.kinds[places - i - 1];
    lines.push(w.shareLine(f(have), name, f(k), f(Math.floor(have / k)), left ? f(left) : null));
  }
  const table = written(w.altShare(ta, f(k)), lines, 19, true);
  const kind = w.kinds[places - 1];
  const units = written(
    w.altUnits(kind),
    [`${ta} = ${f(a)} ${kind}`, `${f(a)} ÷ ${f(k)} = ${f(q)}`, `${f(q)} ${kind} = ${tq}`],
    23,
  );
  const easy = rounded(w.altRounded, [[ta, f(near * k)]]);
  return {
    prompt: `${ta} ÷ ${f(k)} = ?`,
    answer: tq,
    steps:
      near === 0
        ? []
        : [
            show(w.easyToShare(f(near * k), f(k)), easy),
            show(
              w.near(`${f(near * k)} ÷ ${f(k)} = ${right}`, right),
              easy,
              ask(rng, w.about(`${f(near * k)} ÷ ${f(k)}`), right, [
                [big, w.tenTooBig],
                [small, w.tenTooSmall],
              ]),
            ),
            show(
              more ? w.shareMore(ta, decimal(a, places)) : w.shareOn,
              upToLit(table, lines.length),
              {
                tap: w.tapShare,
              },
            ),
            under(show(w.commaAfter(tq, right), upToLit(table, lines.length)), w.close(tq, right)),
            show(noComma ? w.yoursNoComma : w.yoursShare),
          ],
    another: [
      show(w.countSmall(kind), units),
      show(w.shareWhole(kind), upToLit(units, 3), { tap: w.tapLines }),
      show(
        w.backShare(f(unit), kind, tq),
        lined(w.altUnits(kind), [`${f(q)} ${kind}`, `= ${tq}`], 28),
      ),
      show(noComma ? w.yoursNoComma : more ? w.yoursShareMore : w.yoursShareUnits),
    ],
  };
}

// ---------- Rounding ----------

function round(s: Setting): HowTo | null {
  const { rng, own, m } = s;
  const w = words4(s).decimals;
  const x = /\d[\d\s]*,(\d+)/.exec(own.prompt.replace(/\u00a0/g, " "));
  if (!x) return null;
  const places = Math.min(3, x[1].length - 1);
  if (places < 1) return null;
  const draw = () => {
    const last = pick(rng, [2, 3, 4, 6, 7, 8]);
    const kept = randomInt(rng, 1, 40) * 10 ** places + randomInt(rng, 1, 10 ** places - 2);
    return kept % 10 > 8 || kept % 10 === 0 ? null : { last, kept };
  };
  const mine = Number(x[0].replace(/\D/g, ""));
  const made = s.exact ? { last: mine % 10, kept: Math.floor(mine / 10) } : draw();
  if (!made) return null;
  const { last, kept } = made;
  const n = kept * 10 + last;
  const up = last >= 5;
  const [lo, hi] = [decimal(kept, places), decimal(kept + 1, places)];
  const [number, right, other] = [decimal(n, places + 1), up ? hi : lo, up ? lo : hi];
  const X = (i: number) => 40 + i * 26;
  const line = drawn(
    150,
    w.altRound(lo, hi),
    [
      open("line", [
        [X(0), 84],
        [X(10), 84],
      ]),
      ...upTo(0, 10).map((i) =>
        open(i % 5 ? "thin" : "line", [
          [X(i), i % 5 ? 76 : 70],
          [X(i), i % 5 ? 92 : 98],
        ]),
      ),
      text([X(0), 118], lo, 20),
      text([X(10), 118], hi, 20),
      text([X(5), 118], w.half, 16, { ink: "soft" }),
      ...upTo(1, last).map((i) => disc("spot", [X(i), 84], 9, { from: i, to: i })),
      text([X(last), 48], number, 22, { ink: "lit", from: last }),
    ],
    { taps: upTo(1, last).map((i): P => [X(i), 84]) },
  );
  const cut = drawn(
    150,
    w.altCut(number),
    [
      ...inColumns({ n: kept, places }, 60, { size: 40 }),
      text([xOf(-places - 1), 60], String(last), 40, { ink: "lit" }),
      open(
        "fold",
        [
          [xOf(-places) + 15, 20],
          [xOf(-places) + 15, 100],
        ],
        { from: 1 },
      ),
      ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) =>
        text([46 + d * 27 + (d > 4 ? 6 : 0), 128], String(d), 22, {
          ink: d === last ? "lit" : "soft",
          from: 2,
        }),
      ),
      open(
        "line",
        [
          [172, 112],
          [172, 146],
        ],
        { from: 2 },
      ),
    ],
    {
      taps: [
        [xOf(-places) + 15, 60],
        [170, 128],
      ],
    },
  );
  const ownDigits = [...x[1]].map(Number);
  const passes = ownDigits.at(-1)! >= 5 && ownDigits.at(-2) === 9;
  return {
    prompt: m.mq.roundDecimal(number, m.mq.decimalPlaces(places)),
    answer: right,
    // Exactly halfway no end is closer: then the rule of the next digit says what we do.
    steps:
      last === 5
        ? []
        : [
            show(w.twoEnds(number, lo, hi), line),
            show(w.stepsPast(f(last), lo), upToLit(line, last), { tap: w.tapSteps }),
            show(
              w.closer(number, right),
              upToLit(line, last),
              ask(rng, w.whichEnd(number), right, [[other, w.lookHalf]]),
            ),
            show(w.yoursRound),
          ],
    another: [
      show(
        s.exact
          ? `${ownSolutionFor(m).lesson.lookAt(number)} ${w.nextDigit(f(places)).replace(/^.*?: (\p{Ll})/u, (_, c: string) => c.toUpperCase())}`
          : w.nextDigit(f(places)),
        cut,
      ),
      show(up ? w.pastHalf(f(last)) : w.beforeHalf(f(last)), upToLit(cut, 2), { tap: w.tapCut }),
      show(
        w.cutOff(right),
        drawn(120, w.altCut(right), [
          ...inColumns({ n: up ? kept + 1 : kept, places }, 60, { size: 44, ink: "lit" }),
        ]),
      ),
      show(passes ? w.yoursPasses : w.yoursDigit),
    ],
  };
}
