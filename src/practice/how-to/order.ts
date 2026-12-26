/**
 * Put numbers in order. Bigger numbers: count the digits; same length: compare from the left, and
 * the first digit that differs decides. Up to 20: the counting order. Second way: a number line
 * (or bars).
 */
import { randomInt, shuffle } from "../numbers";
import type { Scene, Step } from "../tutor";
import {
  EMPTY_DIGIT,
  biggest,
  cap,
  f,
  line,
  list,
  lines,
  placeNames,
  say,
  search,
  tok,
  upTo,
} from "./kit";
import type { HowTo, Setting, Words } from "./kit";

/** The child's own numbers, in an order that is neither up nor down. */
function ownNumbers(choices: string[] | undefined): number[] {
  const up = (choices?.[0] ?? "")
    .split(", ")
    .map((x) => Number(x.replace(/\D/g, "")))
    .sort((a, b) => a - b);
  return up.length < 3 ? [] : [up[1], ...up.slice(2), up[0]];
}

/** Lined up under each other, units under units (a chart, or spaces as wide as a digit). */
function ownScene(nums: number[], names: number): Scene {
  if (nums.length === 0) return lines();
  const longest = Math.max(...nums.map((n) => String(n).length));
  return longest <= Math.min(6, names)
    ? { kind: "chart", numbers: nums }
    : lines(...nums.map((n) => [tok(lined(n, f(Math.max(...nums))))]));
}
/** Units under units: every missing digit gets its own empty place. */
const lined = (n: number, widest: string) =>
  widest.slice(0, widest.length - f(n).length).replace(/\d/g, EMPTY_DIGIT) + f(n);

/**
 * `low` and `high` have the same number of digits. `at` = how many digits from the left are the
 * same; the digit after them decides. The digits after it point the other way where they can, so
 * a child sees that they do not matter.
 */
export type OrderNumbers = { short: number; low: number; high: number; at: number };

export function pickNumbers(
  digits: number,
  max: number,
  rng: () => number,
  taken: number[],
): OrderNumbers | null {
  return search(() => {
    const at = randomInt(rng, 1, Math.min(2, digits - 1));
    const same = Array.from({ length: at }, () => randomInt(rng, 1, 9));
    const lowDigit = randomInt(rng, 2, 5);
    const highDigit = randomInt(rng, lowDigit + 3, 8);
    const after = digits - at - 1;
    const build = (d: number, lo: number, hi: number) =>
      Number([...same, d, ...Array.from({ length: after }, () => randomInt(rng, lo, hi))].join(""));
    const low = build(lowDigit, 6, 9);
    const high = build(highDigit, 1, 4);
    const short = randomInt(rng, digits === 2 ? 4 : 8 * 10 ** (digits - 2), 10 ** (digits - 1) - 1);
    if (high > max || [short, low, high].some((n) => taken.includes(n))) return null;
    return { short, low, high, at };
  });
}

function byDigits(s: Setting, up: boolean, own: number[]): HowTo | null {
  const { rng } = s;
  const o = s.h.order;
  const digits = Math.min(4, String(Math.max(...own)).length);
  const picked = pickNumbers(digits, biggest(s.params, 9999), rng, own);
  if (!picked) return null;
  const { short, low, high, at } = picked;
  const names = placeNames(s);
  const chart = (numbers: number[], highlight?: number): Scene => ({
    kind: "chart",
    numbers,
    highlight,
  });
  const pair = shuffle(rng, [low, high]);
  const top = digits - 1;
  const place = top - at;
  const digit = (n: number) => String(n)[at];
  const sorted = up ? [short, low, high] : [high, low, short];
  const shown = [pair[0], short, pair[1]];

  const steps: Step[] = [
    say(o.count, chart(shown)),
    say(o.shorter(f(short), names[top]), chart(shown, top)),
    say(o.left(digits), chart(pair, top)),
    ...Array.from({ length: at }, (_, i) =>
      say(o.tie(cap(names[top - i]), String(low)[i]), chart(pair, top - i)),
    ),
    say(o.ask(cap(names[place]), digit(pair[0]), digit(pair[1]), up), chart(pair, place)),
    say(
      o.decide(digit(low), digit(high), names[place], f(up ? low : high), up),
      chart(pair, place),
    ),
    say(o.write(up), lines(...sorted.map((n) => [tok(n, "answer")]))),
    say(o.yoursFind(up), ownScene(own, names.length)),
  ];

  // The number line: from the shared beginning to the next round number.
  const span = 10 ** (place + 1);
  const from = Math.floor(low / span) * span;
  const roundOf = (n: number) => Math.floor(n / 10 ** place) * 10 ** place;
  /** A label close to an end of the line would touch the label there. */
  const clear = (n: number) => (n - from) / span >= 0.25 && (from + span - n) / span >= 0.25;
  const ruler = (at: number[], round?: number): Scene => ({
    kind: "ruler",
    from,
    to: from + span,
    marks: [
      { at: from, label: f(from), tone: "muted" },
      { at: from + span, label: f(from + span), tone: "muted" },
      ...(round === undefined || !clear(round)
        ? []
        : [{ at: round, label: f(round), tone: "muted" as const }]),
      ...at.map((n, i) => ({
        at: n,
        label: f(n),
        tone: i === at.length - 1 ? ("answer" as const) : ("units" as const),
      })),
    ],
  });
  const walk = (n: number) =>
    place === 0
      ? o.walkOnes(f(from), digit(n), f(n))
      : o.walk(f(from), digit(n), names[place], f(n));
  const another: Step[] = [
    say(o.lineBetween(f(from), f(from + span)), ruler([])),
    say(walk(low), ruler([low], place > 0 ? roundOf(low) : undefined)),
    say(walk(high), ruler([low, high], place > 0 ? roundOf(high) : undefined)),
    say(o.further(f(high)), ruler([low, high])),
    say(
      o.farLeft(f(short), f(from)),
      lines([tok(short, "answer"), tok("…", "muted"), tok(from, "muted")]),
    ),
    say(o.write(up), lines(...sorted.map((n) => [tok(n, "answer")]))),
    say(o.yoursLine(up), ownScene(own, 0)),
  ];
  return {
    prompt: `${s.own.prompt}\n${list(shown)}`,
    answer: list(sorted),
    steps,
    another,
  };
}

function byCounting(s: Setting, up: boolean, own: number[]): HowTo | null {
  const o = s.h.order;
  const max = Math.min(20, biggest(s.params, 10));
  const picked = search(() => {
    const three = shuffle(s.rng, upTo(1, max)).slice(0, 3);
    // At most one of the child's own numbers: two together would show which comes first.
    return three.length === 3 && three.filter((n) => own.includes(n)).length <= 1 ? three : null;
  });
  if (!picked) return null;
  const [a, b, c] = [...picked].sort((x, y) => x - y);
  const shown = [b, c, a];
  const all = upTo(0, Math.min(max, c + 1));
  const track = (upToHere: number, marked: number[]): Scene =>
    lines(
      all.map((n) => tok(n, marked.includes(n) ? "answer" : n <= upToHere ? "plain" : "muted")),
    );
  const sorted = up ? [a, b, c] : [c, b, a];
  const write = say(o.write(up), line(list(sorted)));
  const unit = c > 10 ? 2 : 1;
  const bars = (...nums: number[]): Scene => ({
    kind: "visual",
    visual: { kind: "bars", bars: nums.map((n) => ({ label: f(n), length: n / unit })) },
  });
  return {
    prompt: `${s.own.prompt}\n${list(shown)}`,
    answer: list(sorted),
    steps: [
      say(o.say(f(a), f(b), f(c)), track(0, [])),
      say(o.first(f(a)), track(a, [a])),
      say(o.then(f(b)), track(b, [a, b])),
      say(o.last(f(c)), track(c, [a, b, c])),
      write,
      say(o.yoursSay, lines(own.map((n) => tok(n)))),
    ],
    another: [
      say(o.bars, bars(...shown)),
      say(o.shortest(f(a)), bars(a, b, c)),
      say(o.longest(f(c)), bars(a, b, c)),
      write,
      say(o.yoursBars, lines(own.map((n) => tok(n)))),
    ],
  };
}

export function howToOrder(s: Setting): HowTo | null {
  const up = s.own.prompt === s.m.mq.orderUp;
  if (!up && s.own.prompt !== s.m.mq.orderDown) return null;
  const own = ownNumbers(s.own.choices);
  if (own.length === 0) return null;
  return Math.max(...own) <= 20 ? byCounting(s, up, own) : byDigits(s, up, own);
}

/**
 * After the second mistake (the answer is on the screen by then): the same method on the child's
 * OWN numbers. Neighbours in the right order are compared two at a time: digits first, then the
 * first place from the left that differs. Up to 20: the counting order.
 */
export function orderOwn(sorted: number[], s: Words): Step[] | null {
  if (sorted.length < 3 || new Set(sorted).size !== sorted.length) return null;
  const o = s.h.order;
  const up = sorted[0] < sorted[1];
  if (!sorted.every((n, i) => i === 0 || n > sorted[i - 1] === up)) return null;
  const write = say(o.write(up), lines(...sorted.map((n) => [tok(n, "answer")])));
  if (Math.max(...sorted) <= 20) {
    const rising = [...sorted].sort((a, b) => a - b);
    const top = rising[rising.length - 1];
    const all = upTo(0, top);
    return [
      say(o.sayAll, lines(all.map((n) => tok(n, "muted")))),
      ...rising.map((n, i) =>
        say(
          (i === 0 ? o.first : i === rising.length - 1 ? o.last : o.then)(f(n)),
          lines(
            all.map((x) =>
              tok(x, rising.slice(0, i + 1).includes(x) ? "answer" : x <= n ? "plain" : "muted"),
            ),
          ),
        ),
      ),
      write,
    ];
  }
  const names = [...placeNames(s), ...s.h.bigPlaces];
  const longest = String(Math.max(...sorted)).length;
  if (longest > names.length) return null;
  /** A table up to six digits; longer numbers do not fit a phone, so in groups of three. */
  const chart = (numbers: number[], highlight?: number): Scene =>
    longest <= 6
      ? { kind: "chart", numbers, highlight }
      : lines(
          ...numbers.map((n) => {
            const groups = f(n).split(/\D/);
            return groups.map((g, i) => {
              const lit =
                highlight !== undefined && groups.length - 1 - i === Math.floor(highlight / 3);
              return tok(g, lit ? "answer" : "plain");
            });
          }),
        );
  const pairs = sorted.slice(1).map((after, i) => {
    const first = sorted[i];
    const [x, y] = [String(first), String(after)];
    if (x.length !== y.length)
      return say(o.pairDigits(f(first), x.length, f(after), y.length, up), chart([first, after]));
    let at = 0;
    while (x[at] === y[at]) at++;
    const place = x.length - 1 - at;
    return say(
      o.pairPlace(cap(names[place]), x[at], y[at], f(first), at === 0, up),
      chart([first, after], place),
    );
  });
  return [say(o.count, chart([sorted[1], ...sorted.slice(2), sorted[0]])), ...pairs, write];
}
