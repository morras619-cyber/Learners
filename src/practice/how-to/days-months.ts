/**
 * Draft lessons for the days and the months (Grades 1 to 6): the one after, the one before, and the
 * day a few days later. The example asks the same about another day or month. First way: go along the
 * row. Second way: yesterday, today and tomorrow; the numbers of the months; or dates.
 * The usual mistake in "3 days later" is to count today as the first day.
 * AI-written, AI-checked only.
 */
import { formatNumber as f, randomInt } from "../numbers";
import { arrow, box, count, drawn, text, type P, type Part } from "./draw";
import { numbersIn, upTo, type HowTo, type Setting } from "./kit";
import { ask, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words14 } from "./kit-14";

const round = (list: readonly string[], i: number) =>
  list[((i % list.length) + list.length) % list.length];

export function howToCalendar(s: Setting): HowTo | null {
  const { mq } = s.m;
  const p = s.own.prompt;
  const is = (list: readonly string[], ask: (x: string) => string) =>
    list.some((x) => ask(x) === p);
  if (is(mq.days, mq.dayAfter)) return nextTo(s, "days", "after");
  if (is(mq.days, mq.dayBefore)) return nextTo(s, "days", "before");
  if (is(mq.months, mq.monthAfter)) return nextTo(s, "months", "after");
  if (is(mq.months, mq.monthBefore)) return nextTo(s, "months", "before");
  return numbersIn(p).length === 1 ? later(s) : null;
}

/** Names under each other, 26 high, with the top one at `y`. */
const H = 28;
const row = (names: string[], lit: number, more: (i: number) => Part[]): Part[] =>
  names.flatMap((name, i) => [
    box(i === lit ? "b" : "pale", 70, 4 + i * H, 200, H - 4),
    text([170, 4 + i * H + 12], name, 17),
    ...more(i),
  ]);

function nextTo(s: Setting, what: "days" | "months", way: "after" | "before"): HowTo {
  const { mq } = s.m;
  const w = words14(s).days;
  const list = mq[what];
  const go = way === "after" ? 1 : -1;
  // A month with a neighbour on both sides, so that its number has them too.
  const at = what === "days" ? randomInt(s.rng, 0, 6) : randomInt(s.rng, 1, 10);
  const [x, y] = [round(list, at), round(list, at + go)];
  const mid = (i: number) => 4 + i * H + 12;
  const names = [-2, -1, 0, 1, 2].map((d) => round(list, at + d));
  const found = (way === "after" ? w.isAfter : w.isBefore)(y, x);
  const down = stepOn(
    drawn(
      4 + 5 * H,
      w.altRow,
      [
        ...row(names, 2, () => []),
        arrow(
          [
            [282, mid(2)],
            [306, mid(2 + go / 2)],
            [282, mid(2 + go)],
          ],
          { from: 1 },
        ),
        box("glow", 70, 4 + (2 + go) * H, 200, H - 4, { from: 2 }),
        text([170, mid(2 + go)], y, 17, { from: 2 }),
      ],
      { taps: [[170, mid(2 + go)]] },
    ),
  );
  const cell = (i: number) => 4 + i * 112;
  const three = [-1, 0, 1].map((d) => round(list, at + d));
  const heads =
    what === "days" ? [w.names.before, w.names.now, w.names.after] : upTo(at, at + 2).map(f);
  const to = 1 + go;
  const across = stepOn(
    drawn(
      92,
      what === "days" ? w.altToday : w.altRow,
      [0, 1, 2].flatMap((i): Part[] => [
        text([cell(i) + 54, 16], heads[i], 18, i === 1 ? {} : { from: 1 }),
        box(i === 1 ? "b" : "pale", cell(i), 32, 108, 46),
        ...(i === to ? [box("glow", cell(i), 32, 108, 46, { from: 2 })] : []),
        text([cell(i) + 54, 55], three[i], 17, i === 1 ? {} : i === to ? { from: 2 } : { from: 3 }),
      ]),
      { taps: [[cell(to) + 54, 55]] },
    ),
  );
  const other = way === "after" ? 0 : 2;
  const second =
    what === "days"
      ? {
          say: w.today(x),
          q: (way === "after" ? w.askNext : w.askLast)(x),
          tip: way === "after" ? w.alreadyOver : w.stillToCome,
          end: found,
          then: way === "after" ? w.tomorrowIs : w.yesterdayWas,
          yours: w.yoursToday,
        }
      : {
          say: w.number(x, f(at + 1)),
          q: w.askNumber(f(at + 1), way),
          tip: w.otherWay,
          end: `${w.monthIs(heads[to], y)} ${found}`,
          then: (way === "after" ? w.isAfter : w.isBefore)(heads[to], heads[1]),
          yours: w.yoursNumber,
        };
  return {
    prompt: {
      days: { after: mq.dayAfter, before: mq.dayBefore },
      months: { after: mq.monthAfter, before: mq.monthBefore },
    }[what][way](x),
    answer: y,
    steps: [
      down((what === "days" ? w.lookDay : w.lookMonth)(x), 0),
      down(w[way], 1, {
        ...ask(s.rng, way === "after" ? w.askAfter : w.askBefore, way === "after" ? w.on : w.back, [
          [way === "after" ? w.back : w.on, w[way]],
        ]),
      }),
      down(found, 2, { tap: w.tapGo }),
      show(w.yours),
    ],
    another: [
      across(second.say, 0),
      across(second.then, 1, {
        ...ask(s.rng, second.q, heads[to], [[heads[other], second.tip]]),
      }),
      across(second.end, 2, { tap: w.tapGo }),
      show(second.yours),
    ],
  };
}

function later(s: Setting): HowTo {
  const { mq } = s.m;
  const w = words14(s).days;
  const at = randomInt(s.rng, 0, 6);
  const k = randomInt(s.rng, 2, 5);
  const [x, y] = [round(mq.days, at), round(mq.days, at + k)];
  const names = upTo(0, k + 1)
    .map((d) => round(mq.days, at + d))
    .slice(0, 7);
  const mid = (i: number) => 4 + i * H + 12;
  const down = stepOn(
    drawn(
      4 + names.length * H,
      w.altRow,
      [
        ...row(names, 0, (i) => (i && i <= k ? [count([296, mid(i)], i, { from: i })] : [])),
        box("glow", 70, 4 + k * H, 200, H - 4, { from: k }),
        text([170, mid(k)], y, 17, { from: k }),
      ],
      { taps: upTo(1, k).map((i): P => [170, mid(i)]) },
    ),
  );
  const date = randomInt(s.rng, 4, 9);
  const cells = k + 2;
  const wide = 332 / cells;
  const cx = (i: number) => 4 + wide * (i + 0.5);
  const inside = (i: number, name: string): P => [Math.max(cx(i), name.length * 4.8 + 2), 16];
  const sum = `${f(date)} + ${f(k)} = ${f(date + k)}`;
  const dates = stepOn(
    drawn(
      106,
      w.altRow,
      [
        ...upTo(0, cells - 1).flatMap((i): Part[] => [
          box(i ? "pale" : "b", 4 + wide * i, 32, wide, 40),
          text([cx(i), 52], f(date + i), 20, i ? { from: 1 } : {}),
        ]),
        text(inside(0, x), x, 16),
        box("glow", 4 + wide * k, 32, wide, 40, { from: 2 }),
        text([cx(k), 52], f(date + k), 20, { from: 2 }),
        text([cx(k), 92], y, 17, { from: 2, ink: "good" }),
      ],
      { taps: [[170, 52]] },
    ),
  );
  return {
    prompt: mq.daysLater(f(k), x),
    answer: y,
    steps: [
      down(w.start(x), 0),
      down(w.firstJump, 1, {
        ...ask(s.rng, w.askFirst, w.nextDay(names[1]), [[w.onToday(x), w.today0]]),
      }),
      down(w.landed(upTo(2, k).map(f).join(", "), y), k, { tap: w.tapJumps }),
      show(w.yoursLater),
    ],
    another: [
      dates(w.dates(x, w.nth(date)), 0),
      dates(w.dateIs(sum, w.nth(date + k), y), 2, {
        ...ask(s.rng, w.askDate(f(k)), w.nth(date + k), [
          [w.nth(date + k - 1), w.oneShort],
          [w.nth(date + k + 1), w.tooFar],
        ]),
      }),
      show(w.yoursDates),
    ],
  };
}
