/**
 * Draft lessons for Grades 1 to 3: how many (things, and sticks in bundles), left and right, and
 * what comes next in a row of shapes. See index.ts: AI-written, AI-checked only.
 *
 * CAPS: "Count objects" and "group in tens" (Foundation Phase Mathematics, Numbers 1.1 and 1.4);
 * "position and views" (Space and shape 3.1); "geometric patterns" (Patterns 2.1).
 */
import { formatNumber as f, pick, randomInt, shuffle } from "../numbers";
import { THINGS } from "../visuals";
import type { DoStep } from "./act";
import { drawn, ringBox, text, upToLit, type Part, type P } from "./draw";
import { search, upTo, type HowTo, type Setting } from "./kit";
import {
  arrow,
  ask,
  askWhere,
  box,
  bundle,
  count,
  disc,
  hundred,
  open,
  show,
  stick,
  words3,
} from "./kit-3";

/** Things in rows of 5, as in the questions. */
const cell = (i: number): P => [40 + (i % 5) * 65, 36 + Math.floor(i / 5) * 56];
const things = (n: number, emoji: string, from: (i: number) => number = () => 0): Part[] =>
  upTo(0, n - 1).map((i) => text(cell(i), emoji, 40, { from: from(i) }));
const rowsHigh = (n: number) => Math.max(2, Math.ceil(n / 5)) * 56 + 16;
const beside = ([x, y]: P): P => [x + 20, y + 17];
const join = (nums: (number | string)[]) =>
  nums.map((x) => (typeof x === "number" ? f(x) : x)).join(", ");

export function howToCount(s: Setting): HowTo | null {
  const own = Number(s.own.answer.replace(/\D/g, ""));
  if (own > 20) return bundles(s, own);
  const { rng } = s;
  const w = words3(s).count;
  const [low, high] = own <= 5 ? [3, 5] : own <= 10 ? [6, 10] : [12, 19];
  const n = search(() => {
    const x = randomInt(rng, low, high);
    return x === own ? null : x;
  });
  if (n === null) return null;
  const emoji = s.m.mq.thingEmoji[pick(rng, THINGS)];
  const common = { prompt: w.prompt(emoji), answer: f(n) };
  if (n > 10) return { ...common, ...teens(s, n, emoji) };

  // A short row stands in the middle; the frame starts at the left, because its places are fixed.
  const at = (i: number): P => [cell(i)[0] + Math.max(0, 5 - n) * 32, cell(i)[1]];
  const loose = things(n, emoji).map((x, i) => (x.is === "text" ? { ...x, at: at(i) } : x));
  const plain = drawn(rowsHigh(n), w.alt(f(n)), loose);
  const counted = drawn(
    rowsHigh(n),
    w.alt(f(n)),
    [...loose, ...upTo(1, n).map((k) => count(beside(at(k - 1)), k, { from: k }))],
    { lit: n, taps: upTo(0, n - 1).map(at) },
  );
  const back = drawn(rowsHigh(n), w.alt(f(n)), [
    ...loose,
    ...upTo(1, n).map((k) => count(beside(at(n - k)), k)),
  ]);
  const empty = Math.max(0, 5 - n);
  const places = upTo(0, n > 5 ? 9 : 4).map((i) =>
    box("pale", cell(i)[0] - 29, cell(i)[1] - 25, 58, 50),
  );
  const frame = drawn(
    rowsHigh(10),
    w.frameAlt(f(n)),
    [...places, ...things(n, emoji, (i) => i + 1)],
    {
      taps: upTo(0, n - 1).map(cell),
    },
  );
  const onward = drawn(rowsHigh(10), w.frameAlt(f(n)), [
    ...places,
    ...things(n, emoji),
    ...(n >= 5 ? upTo(5, n) : upTo(1, n)).map((k) => count(beside(cell(k - 1)), k)),
  ]);
  return {
    ...common,
    steps: [
      show(w.one, plain),
      show(w.lastNumber(f(n)), counted, { tap: w.tapEach }),
      show(w.stillSame(f(n)), back, {
        before: plain,
        ...ask(rng, w.otherSide, f(n), [
          [f(n + 1), w.otherTip],
          [f(n - 1), w.otherTip],
        ]),
      }),
      show(w.yours),
    ],
    another: [
      show(w.frame, frame),
      show(
        n < 5 ? w.notFull(f(empty), f(n)) : n === 5 ? w.justFull : w.fullRow,
        upToLit(frame, n),
        { tap: w.fill },
      ),
      ...(n > 5 ? [show(w.pastFull(f(n - 5), f(n)), onward)] : []),
      show(own <= 5 ? w.yoursShort : w.yoursFrame),
    ],
  };
}

function teens(s: Setting, n: number, emoji: string): Pick<HowTo, "steps" | "another"> {
  const w = words3(s).count;
  const h = rowsHigh(n);
  const more = n - 10;
  const all = things(n, emoji);
  const ring = ringBox(6, 8, 328, 112, { from: 2 });
  const parts: Part[] = [
    ...all,
    ring,
    count([326, 36], 5, { from: 1 }),
    count([326, 92], 10, { from: 2 }),
    ...upTo(1, more).map((k) => count(beside(cell(9 + k)), 10 + k, { from: 2 + k })),
  ];
  const taps: P[] = [[170, 36], [170, 92], ...upTo(1, more).map((k) => cell(9 + k))];
  const pic = drawn(h, w.tenAlt(f(n)), parts, { taps });
  const pairs = Math.floor(n / 2);
  const start = 170 - ((Math.ceil(n / 2) - 1) * 32) / 2;
  const pairAt = (i: number): P => [start + Math.floor(i / 2) * 32, i % 2 ? 96 : 50];
  const twos = drawn(
    170,
    w.twosAlt(f(n)),
    [
      ...upTo(0, n - 1).map((i) => text(pairAt(i), emoji, 26)),
      ...upTo(1, pairs).flatMap((k) => [
        ringBox(start - 15 + (k - 1) * 32, 28, 30, 90, { from: k }),
        count([start + (k - 1) * 32, 140], 2 * k, { from: k }),
      ]),
    ],
    { taps: upTo(1, pairs).map((k): P => [start + (k - 1) * 32, 73]) },
  );
  const even = 2 * pairs;
  const last = { ...upToLit(twos, pairs) };
  if (even < n) last.parts = [...last.parts, count([start + pairs * 32, 140], n)];
  return {
    steps: [
      show(w.many, pic),
      show(w.fiveFive, upToLit(pic, 2), { tap: w.ringTen }),
      show(w.onFrom, upToLit(pic, n - 8), { tap: w.countOn }),
      show(w.isNumber(f(n), f(more)), upToLit(pic, n - 8), {
        before: upToLit(pic, 2),
        ...ask(s.rng, w.tenAnd(f(more)), f(n), [
          [f(more * 10 + 1), w.swapped(f(more), "1")],
          [f(more + 1), w.addedDigits(f(more))],
        ]),
      }),
      show(w.yoursTen),
    ],
    another: [
      show(w.twos, twos),
      show(w.saidTwos(join([2, 4, 6])), upToLit(twos, pairs), {
        tap: w.tapTwos,
      }),
      show(even < n ? w.oneLeft(f(even), f(n)) : w.noneLeft(f(n)), last),
      show(w.yoursTwos),
    ],
  };
}

function bundles(s: Setting, own: number): HowTo | null {
  const { rng } = s;
  const w = words3(s).bundles;
  const big = own >= 100;
  const ownZero = [Math.floor(own / 10) % 10 === 0, own % 10 === 0];
  const found = search(() => {
    const d = [
      big ? randomInt(rng, 1, 4) : 0,
      ownZero[0] ? 0 : randomInt(rng, 2, big ? 5 : 6),
      ownZero[1] ? 0 : randomInt(rng, 2, 6),
    ];
    const n = d[0] * 100 + d[1] * 10 + d[2];
    const used = d.filter((x) => x > 0);
    // Different digits, so that every number in the lesson can only mean one thing.
    return n < 20 || n === own || new Set(used).size < used.length || used.includes(own) ? null : d;
  });
  if (!found) return null;
  const [h, t, o] = found;
  const n = h * 100 + t * 10 + o;
  // Big bundles on their own row; then the tens; the loose sticks at the end.
  const top = big ? 70 : 24;
  const left3 = 170 - (h * 62 - 14) / 2;
  const wideTop = (t ? t * 38 : 0) + (o ? 12 + o * 15 : 0);
  const left2 = 170 - wideTop / 2;
  const hAt = (i: number): P => [left3 + i * 62, 6];
  const tAt = (i: number): P => [left2 + i * 38, top + 28];
  const oAt = (i: number): P => [left2 + t * 38 + 16 + i * 15, top + 28];
  const things: Part[] = [
    ...upTo(1, h).flatMap((i) => (h ? hundred(...hAt(i - 1)) : [])),
    ...(t ? upTo(1, t).flatMap((i) => bundle(...tAt(i - 1))) : []),
    ...(o ? upTo(1, o).map((i) => stick(...oAt(i - 1))) : []),
  ];
  const counts: Part[] = [
    ...(h
      ? upTo(1, h).map((i) =>
          text([hAt(i - 1)[0] + 24, 72], f(100 * i), 20, { from: i, ink: "lit" }),
        )
      : []),
    ...(t
      ? upTo(1, t).map((i) =>
          text([tAt(i - 1)[0] + 15, top + 88], f(h * 100 + 10 * i), 17, {
            from: h + i,
            ink: "lit",
          }),
        )
      : []),
    ...(o
      ? [
          ...upTo(1, o).map((i) =>
            open(
              "lit",
              [
                [oAt(i - 1)[0], top + 30],
                [oAt(i - 1)[0], top + 70],
              ],
              { from: h + t + i },
            ),
          ),
          text([oAt(0)[0] + (o - 1) * 7.5, top + 88], f(n), 22, { from: h + t + o, ink: "lit" }),
        ]
      : []),
  ];
  const taps: P[] = [
    ...(h ? upTo(1, h).map((i): P => [hAt(i - 1)[0] + 24, 30]) : []),
    ...(t ? upTo(1, t).map((i): P => [tAt(i - 1)[0] + 15, top + 50]) : []),
    ...(o ? upTo(1, o).map((i): P => [oAt(i - 1)[0], top + 50]) : []),
  ];
  // The numbers under the bundles are the counting itself; what the picture is stays the same.
  const pic = drawn(top + 104, w.alt(f(h), f(t), f(o)), [...things, ...counts], { taps });
  const parts = [h * 100, t * 10, o].filter((x) => x > 0);
  const steps: DoStep[] = [show(big ? w.whyBig : w.why, pic)];
  if (h)
    steps.push(
      show(w.hundreds(join(upTo(1, h).map((i) => 100 * i))), upToLit(pic, h), {
        tap: w.tapHundreds,
      }),
    );
  if (t) {
    const list = join(upTo(1, t).map((i) => h * 100 + 10 * i));
    steps.push(show(h ? w.tensOn(list) : w.tens(list), upToLit(pic, h + t), { tap: w.tapTens }));
  }
  if (o)
    steps.push(
      show(w.ones(join(upTo(1, o).map((i) => h * 100 + t * 10 + i))), upToLit(pic, h + t + o), {
        tap: w.tapOnes,
      }),
    );
  const glued = Number(parts.join(""));
  const sum = parts.map(f).join(" + ");
  if (parts.length > 1)
    steps.push(
      show(w.together(sum, f(n)), upToLit(pic, h + t + o), {
        before: pic,
        ...ask(rng, w.write(sum), f(n), [
          [f(glued), w.zeros(f(glued))],
          [f(h + t + o), w.eachOne],
        ]),
      }),
    );
  else steps.push(show(w.noOnes(f(n)), upToLit(pic, h + t + o)));
  steps.push(show(big ? w.yoursBig : w.yours));

  // The other way: a table with a place for each kind.
  const kinds = [
    ...(big ? [{ name: w.kinds.h, d: h, icon: hundred }] : []),
    { name: w.kinds.t, d: t, icon: bundle },
    { name: w.kinds.o, d: o, icon: (x: number, y: number) => [stick(x + 15, y)] },
  ];
  const wide = 100;
  const left = 170 - (kinds.length * wide) / 2;
  const table = drawn(
    190,
    w.placeAlt,
    kinds.flatMap(({ name, d, icon }, i) => {
      const x = left + i * wide;
      return [
        box("pale", x, 34, wide, 150),
        text([x + 50, 16], name, 20),
        ...icon(x + (icon === hundred ? 26 : 35), 46),
        text([x + 50, 142], f(d), 52, { from: i + 1, ink: "lit" }),
      ];
    }),
    { taps: kinds.map((_, i): P => [left + i * wide + 50, 142]) },
  );
  const digits = kinds.map((k) => w.under(f(k.d), k.name));
  return {
    prompt: words3(s).count.sticks,
    answer: f(n),
    steps,
    another: [
      show(w.place, table),
      show(w.placeSaid(join(digits)), upToLit(table, kinds.length), { tap: w.tapPlace }),
      show(
        kinds.some((k) => k.d === 0) ? w.zeroSaid : w.digitWorth(f(t), f(t * 10)),
        upToLit(pic, h + t + o),
      ),
      show(w.yoursPlace),
    ],
  };
}

export function howToPosition(s: Setting): HowTo | null {
  const { rng, own } = s;
  const mq = s.m.mq;
  const w = words3(s).position;
  const emojis = THINGS.map((t) => mq.thingEmoji[t]);
  const left = emojis.some((e) => own.prompt === mq.justLeftOf(e));
  const side = left ? "left" : "right";
  const n = Math.max(3, own.choices ? own.choices.length + 1 : 4);
  const row = shuffle(rng, emojis).slice(0, n);
  const i = left ? randomInt(rng, 1, n - 1) : randomInt(rng, 0, n - 2);
  const goal = left ? i - 1 : i + 1;
  if (row[goal] === own.answer) return null;
  const [x, y] = [row[i], row[goal]];
  const at = (k: number): P => [170 + (k - (n - 1) / 2) * Math.min(78, 320 / n), 74];
  const pics = row.map((e, k) => text(at(k), e, 44));
  const start = disc("ring", at(i), 34);
  const way = arrow([
    [170 + (left ? 60 : -60), 146],
    [170 + (left ? -60 : 60), 146],
  ]);
  const alt = w.alt(row.join(", "));
  const base = [...pics, start];
  const pic = drawn(180, alt, base);
  const pointed = drawn(180, alt, [...base, way, text([170, 168], w.side[side], 22)], {
    spots: row.map((_, k) => at(k)),
  });
  const landed = drawn(180, alt, [
    ...base,
    way,
    text([170, 168], w.side[side], 22),
    disc("good", at(goal), 36),
  ]);
  const read = drawn(
    180,
    alt,
    [...pics, ...row.map((_, k) => count([at(k)[0], 130], k + 1, { from: k + 1 }))],
    { taps: row.map((_, k) => at(k)) },
  );
  const before = drawn(180, alt, [
    ...pics,
    ...row.map((_, k) => count([at(k)[0], 130], k + 1)),
    start,
    disc("good", at(goal), 36),
  ]);
  return {
    prompt: w.prompt[side](x),
    answer: y,
    steps: [
      show(w.find(x), pic),
      show(w.which[side], pointed),
      show(w.found[side](y, x), landed, {
        before: pointed,
        ...askWhere(
          w.oneStep[side](x),
          row,
          row.map((_, k) =>
            k === goal ? null : k === i ? w.itself(x) : k < i === left ? w.tooFar(x) : w.wrongWay,
          ),
        ),
      }),
      show(w.yours[side]),
    ],
    another: [
      show(w.read, read),
      show(w.order(row.join(", ")), upToLit(read, n), { tap: w.tapRead }),
      show(w.before[side](y, x), before),
      show(w.yoursRead[side]),
    ],
  };
}

/** The shapes of the questions (maths/foundation.ts). */
const SHAPE_PICTURE = { circle: "🔴", square: "🟦", triangle: "🔺", star: "⭐" };

/** The shortest part that repeats in the child's own row. */
function partOf(row: string[]): number {
  for (let k = 2; k <= 4; k++) if (row.every((x, i) => x === row[i % k])) return k;
  return 2;
}

export function howToShapePattern(s: Setting): HowTo | null {
  const { rng, own } = s;
  const mq = s.m.mq;
  const w = words3(s).shapes;
  const kinds = Object.entries(SHAPE_PICTURE) as [string, string][];
  const known = kinds.map(([, e]) => e);
  const ownRow = own.prompt.split(/\s+/).filter((x) => known.includes(x));
  const k = partOf(ownRow);
  const double = new Set(ownRow.slice(0, k)).size < k;
  const mixed = shuffle(rng, known);
  const unit = double ? [mixed[0], ...Array<string>(k - 1).fill(mixed[1])] : mixed.slice(0, k);
  // Does the child's row stop in the middle of a part? Then this one does too.
  const full = ownRow.length % k === 0;
  const shown = full ? 2 * k : randomInt(rng, 2 * k + 1, 3 * k - 1);
  const row = upTo(0, shown - 1).map((i) => unit[i % k]);
  const next = unit[shown % k];
  const nameOf = (e: string) => `${e} ${mq.patternShape[kinds.find(([, x]) => x === e)![0]]}`;
  if (nameOf(next) === own.answer) return null;
  const step = Math.min(34, 322 / (shown + 1));
  const at = (i: number): P => [170 + (i - shown / 2) * step, 60];
  const pics = [
    ...row.map((e, i) => text(at(i), e, step * 0.72)),
    text(at(shown), "?", 26, { ink: "soft" }),
  ];
  const ringOf = (r: number, from = 0): Part =>
    ringBox(at(r * k)[0] - step / 2 + 1, 36, k * step - 2, 48, { from });
  const alt = w.alt(row.join(" "));
  const rings = Math.floor(shown / k);
  const ringed = drawn(130, alt, [...pics, ...upTo(1, rings).map((r) => ringOf(r - 1, r))], {
    taps: upTo(1, rings).map((r): P => [at((r - 1) * k)[0] + ((k - 1) * step) / 2, 60]),
  });
  const last = [
    ...pics.slice(0, -1),
    text(at(shown), next, step * 0.72),
    disc("good", at(shown), step * 0.62),
  ];
  const done = drawn(130, alt, [...last, ...upTo(1, rings).map((r) => ringOf(r - 1))]);
  const begun = row.slice(rings * k);
  const part = unit.join(" ");
  const beats = row.map((_, i) => (i % k) + 1);
  const beat = drawn(
    130,
    alt,
    [...pics, ...beats.map((b, i) => count([at(i)[0], 104], b, { from: i + 1 }))],
    { taps: row.map((_, i) => at(i)) },
  );
  const now = (shown % k) + 1;
  const beatNext = drawn(130, alt, [
    ...pics,
    ...beats.map((b, i) => count([at(i)[0], 104], b)),
    count([at(shown)[0], 104], now),
  ]);
  const beatDone = drawn(130, alt, [
    ...last,
    ...beats.map((b, i) => count([at(i)[0], 104], b)),
    count([at(shown)[0], 104], now),
    ...beats.flatMap((b, i) => (b === now ? [disc("ring", at(i), step * 0.6)] : [])),
  ]);
  return {
    prompt: w.prompt(`${row.join(" ")} ?`),
    answer: nameOf(next),
    steps: [
      show(w.say, drawn(130, alt, pics)),
      show(w.repeats(part), upToLit(ringed, rings), { tap: w.tapRing }),
      ...(begun.length ? [show(w.begun(begun.join(" ")), upToLit(ringed, rings))] : []),
      show(w.found(next), done, {
        ...ask(
          rng,
          begun.length ? w.ask : w.fresh,
          next,
          [...new Set(unit)]
            .filter((e) => e !== next)
            .slice(0, 2)
            .map((e) => [e, begun.length ? w.look(part) : w.start]),
        ),
      }),
      show(w.yours),
    ],
    another: [
      show(w.beat, beat),
      show(w.counted(join(beats)), upToLit(beat, shown), { tap: w.tapBeat }),
      show(w.nextBeat(f(now)), beatNext),
      show(w.find(f(now), next), beatDone),
      show(w.yoursBeat),
    ],
  };
}
