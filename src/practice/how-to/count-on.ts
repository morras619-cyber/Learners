/**
 * Draft lesson: counting forwards and backwards in 1s, 2s, 5s, 10s ... (Grades 1 to 4). First way:
 * jumps on a line. Second way: towers of blocks (1s up to 10), the column that changes (1s, 10s
 * and 100s) or small steps inside one jump. AI-written, AI-checked only.
 *
 * CAPS: "Count forwards and backwards in" (Foundation Phase Mathematics, Numbers 1.2).
 */
import { randomInt } from "../numbers";
import type { DoStep } from "./act";
import { W, box, count, drawn, open, ringBox, text, type P, type Part } from "./draw";
import {
  biggest,
  f,
  jumps,
  list,
  numbersIn,
  placeNames,
  say,
  search,
  upTo,
  type HowTo,
  type Setting,
} from "./kit";
import { ask, askEither, show } from "./kit-3";
import { digits, stepOn, words6 } from "./kit-6";
import { words7 } from "./kit-7";

const digitAt = (n: number, place: number) => Math.floor(n / 10 ** place) % 10;
/** 1, 10, 100: the place that changes; null for other steps. */
const placeOf = (step: number) => (/^10*$/.test(String(step)) ? String(step).length - 1 : null);
/** Which jumps go into the next ten (or hundred). */
const newOnes = (row: number[], step: number) => {
  const place = placeOf(step);
  if (place === null) return "";
  return row
    .slice(1)
    .map((n, i) =>
      Math.floor(n / 10 ** (place + 1)) === Math.floor(row[i] / 10 ** (place + 1)) ? "" : i,
    )
    .join("");
};

export function howToCountOn(s: Setting): HowTo | null {
  const [asked, shown] = s.own.prompt.split("\n");
  const [step] = numbersIn(asked);
  const given = numbersIn(shown ?? "");
  if (given.length !== 3 || !step) return null;
  const up = given[1] > given[0];
  const by = up ? step : -step;
  const row = (from: number) => [0, 1, 2, 3].map((k) => from + k * by);
  const own = [...given, given[2] + by];
  const size = String(Math.max(...own)).length;
  const max = Math.max(biggest(s.params, 100), ...own);
  const small = step === 1 && Math.max(...own) <= 10;
  const crosses = newOnes(own, step);
  /** `loose`: too few numbers for all the rules; then only a little further than the child counts. */
  const find = (loose: boolean) => () => {
    const top = loose ? Math.max(max, own[3] + 5 * step) : max;
    const all = row(step * randomInt(s.rng, 0, Math.floor(top / step)));
    if (all.some((n) => n < 0 || n > (small ? 10 : top)) || all.includes(own[3])) return null;
    const ok =
      loose ||
      ((step >= 25 || Math.abs(String(Math.max(...all)).length - size) <= (size > 2 ? 0 : 1)) &&
        // Towers are only for small numbers; bigger ones have columns.
        (small || step !== 1 || Math.min(...all) > 10) &&
        newOnes(all, step) === crosses);
    return ok ? all : null;
  };
  const ownRow = own[3] < 0 ? null : own;
  const nums = s.exact ? ownRow : (search(find(false)) ?? search(find(true)));
  if (!nums) return null;
  const w = words7(s).countOn;
  const [, b, c, d] = nums;
  return {
    prompt: s.m.q.countOn(up, f(step), list(nums.slice(0, 3))),
    answer: f(d),
    steps: [
      say(w.every(f(step), up), jumps(nums, 0)),
      say(w.jumpTo(list([b, c])), jumps(nums, 2)),
      {
        ...say(w.land(f(d), f(c)), jumps(nums, 3)),
        ...ask(s.rng, w.ask, f(d), [
          ...(d + by >= 0 ? [[f(d + by), w.twoJumps] as [string, string]] : []),
          step > 1 ? [f(c + Math.sign(by)), w.onlyOne] : [f(b), w.otherWay(up)],
        ]),
      },
      show(w.yours),
    ],
    another:
      step === 1 && small
        ? towers(s, nums, up)
        : placeOf(step) !== null
          ? columns(s, nums, up, step)
          : smallSteps(s, nums, up, step),
  };
}

function towers(s: Setting, nums: number[], up: boolean): DoStep[] {
  const w = words7(s).countOn;
  const [, , c, d] = nums;
  const base = Math.max(...nums) * 15 + 12;
  const x = (i: number) => 58 + i * 75;
  /** The middle of block `k` (from 1) of tower `i`. */
  const at = (i: number, k: number): P => [x(i), base - (k - 0.5) * 15];
  const block = (i: number, k: number, ink: Part["ink"], when = {}) =>
    box(ink, x(i) - 20, base - k * 15, 40, 15, when);
  const low = Math.min(c, d);
  const go = stepOn(
    drawn(
      base + 34,
      w.altTowers(list(nums.slice(0, 3))),
      [
        ...nums
          .slice(0, 3)
          .flatMap((n, i) => [
            ...(n > 0 ? upTo(1, n).map((k) => block(i, k, "a")) : []),
            text([x(i), base + 18], f(n), 24),
          ]),
        // The block that came on top, or went away.
        ...[1, 2].map((i) => {
          const k = up ? nums[i] : nums[i] + 1;
          return ringBox(x(i) - 26, at(i, k)[1] - 14, 52, 28, { from: 1 });
        }),
        ...(low > 0 ? upTo(1, low).map((k) => block(3, k, "a", { from: 2 })) : []),
        block(3, low + 1, up ? "b" : "pale", up ? { from: 3 } : { from: 2, to: 2 }),
        text([x(3), base + 18], "?", 24, { to: 2 }),
        text([x(3), base + 18], f(d), 24, { from: 3, ink: "good" }),
      ],
      { taps: [[x(3), base - 20], [x(3), base - 20], at(3, low + 1)] },
    ),
  );
  return [
    go(w.towers, 0),
    go(w.more(up), 1, {
      ...askEither(w.askTowers, [w.oneMore, w.oneLess], up ? 0 : 1, w.lookTowers),
    }),
    go(w.next(f(c), f(d), up), 3, { tap: w.copy }),
    show(w.yoursTowers(up)),
  ];
}

function columns(s: Setting, nums: number[], up: boolean, step: number): DoStep[] {
  const w = words7(s).countOn;
  const one = words6(s).one;
  const names = placeNames(s);
  const place = placeOf(step)!;
  const [, , c, d] = nums;
  const size = Math.max(place + 1, ...nums.map((n) => String(n).length));
  const wide = 56;
  const middle = (p: number) => W / 2 + ((size - 1) / 2 - p) * wide;
  const y = (r: number) => 26 + r * 40;
  const parts: Part[] = [
    box("glow", middle(place) - 24, 4, 48, 164, { from: 1 }),
    ...nums.flatMap((n, r) =>
      digits(n).map((x, p) =>
        text([middle(p), y(r)], f(x), 32, {
          ...(r === 3 ? { from: 2, ink: "good" as const } : {}),
          ...(p === place && r < 3 ? { ink: "lit" as const } : {}),
        }),
      ),
    ),
    ...(d >= 0 ? [text([middle(place), y(3)], "?", 32, { from: 1, to: 1 })] : []),
  ];
  const go = stepOn(
    drawn(172, w.altColumns(list(nums.slice(0, 3))), parts, {
      taps: [
        [middle(place), y(1)],
        [middle(place), y(3)],
      ],
    }),
  );
  const seen = nums.slice(0, 3).map((n) => digitAt(n, place));
  const over = up ? digitAt(c, place) === 9 : digitAt(c, place) === 0;
  const wrong = names
    .slice(0, Math.max(size, 2))
    .filter((_, p) => p !== place)
    .slice(0, 2)
    .map((name): [string, string] => [name, w.sameThere]);
  const name = names[place];
  const nine = `${f(9)} ${name}`;
  return [
    go(w.columns, 0),
    go(w.changes(name, seen.map(f).join(", ")), 1, {
      ...ask(s.rng, w.askColumn, name, wrong),
      before: go("", 0).draw,
    }),
    go(
      over
        ? up
          ? w.full(nine, s.grade <= 3 && place === 0 ? one[1] : one[place + 1], f(d))
          : w.empty(one[place + 1], f(d))
        : w.goOn(name, f(digitAt(d, place)), f(d)),
      2,
      { tap: w.tapNext },
    ),
    show(w.yoursColumns),
  ];
}

function smallSteps(s: Setting, nums: number[], up: boolean, step: number): DoStep[] {
  const w = words7(s).countOn;
  const [, , c, d] = nums;
  const unit = step === 50 || step === 20 ? 10 : step === 25 ? 5 : 1;
  const k = step / unit;
  const row = upTo(0, k).map((i) => c + (up ? 1 : -1) * i * unit);
  const wide = Math.min(64, (W - 4) / row.length);
  const size = Math.min(26, (wide - 6) / (String(Math.max(...row)).length * 0.62));
  const x = (i: number) => W / 2 + (i - k / 2) * wide;
  const parts: Part[] = row.flatMap((n, i): Part[] => [
    box(i === 0 ? "b" : "pale", x(i) - wide / 2 + 2, 30, wide - 4, 52),
    text([x(i), 56], f(n), size, { from: i, ...(i === k ? { ink: "good" as const } : {}) }),
    ...(i > 0 ? [count([x(i), 106], i, { from: i })] : []),
  ]);
  // The small steps together are one jump, and it stops at the next number.
  const jump = open(
    "fold",
    [
      [x(0), 24],
      [x(0), 10],
      [x(k), 10],
      [x(k), 24],
    ],
    { from: k + 1 },
  );
  parts.push(jump, ringBox(x(k) - wide / 2, 28, wide, 56, { from: k + 2 }));
  const go = stepOn(
    drawn(128, w.altRow(f(c)), parts, { taps: upTo(1, k).map((i): P => [x(i), 56]) }),
  );
  return [
    go(w.row(f(c), up), 0),
    // The usual slip: the number we stand on is counted as the first step.
    go(w.first(f(c), f(row[1])), 1, {
      ...ask(s.rng, w.askFirst(f(c), f(unit), up), f(row[1]), [
        [f(c), w.standing(f(c))],
        ...(2 * c - row[1] >= 0 ? [[f(2 * c - row[1]), w.otherSide(up)] as [string, string]] : []),
      ]),
      before: go("", 0).draw,
    }),
    go(w.rowTo(row.slice(1).map(f).join(", ")), k, { tap: w.tapRow }),
    go(w.unit(k, f(unit), f(step)), k + 1),
    go(w.stop(f(d)), k + 2),
    show(up ? w.yoursRow : w.yoursRowBack),
  ].filter((_, i) => i !== 3 || unit > 1);
}
