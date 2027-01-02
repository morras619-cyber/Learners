/**
 * Draft lesson: between a.m./p.m. and 24-hour time (Grades 4 to 6). First way: a line for the whole
 * day with noon in the middle. Second way: a clock whose short hand goes round twice.
 * AI-written, AI-checked only.
 *
 * CAPS: "Read, tell and write time in 12-hour and 24-hour formats" (Intermediate Phase
 * Mathematics, Measurement 4.5).
 */
import { randomInt } from "../numbers";
import type { DoStep } from "./act";
import { W, arrow, disc, drawn, open, text, type P, type Part } from "./draw";
import { search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { ask, askEither, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words7 } from "./kit-7";

type Part24 = "midnight" | "morning" | "noon" | "later";
const partOf = (h: number): Part24 =>
  h === 0 ? "midnight" : h < 12 ? "morning" : h === 12 ? "noon" : "later";
const two = (n: number) => String(n).padStart(2, "0");

export function howToTime24(s: Setting): HowTo | null {
  const { mq } = s.m;
  const [, hh, mm] = /(\d{1,2}):(\d\d)/.exec(s.own.prompt) ?? [];
  if (!hh) return null;
  const twelve = (h: number, mi: number) => mq.ampm(`${h % 12 || 12}:${two(mi)}`, h < 12);
  const digital = (h: number, mi: number) => `${two(h)}:${two(mi)}`;
  const to24 = upTo(0, 23).some((h) => s.own.prompt === mq.to24(twelve(h, Number(mm))));
  const own = to24
    ? upTo(0, 23).find((h) => s.own.prompt === mq.to24(twelve(h, Number(mm))))!
    : Number(hh);
  const part = partOf(own);
  const t = ownOr(
    s,
    () => ({ h: own, mi: Number(mm) }),
    () => {
      const h =
        part === "midnight"
          ? 0
          : part === "noon"
            ? 12
            : part === "morning"
              ? randomInt(s.rng, own < 10 ? 2 : 10, own < 10 ? 9 : 11)
              : randomInt(s.rng, 13, 23);
      const mi = 5 * randomInt(s.rng, 1, 11);
      // At 10 and 11 in the morning there is no other hour with the same number of digits.
      return mi !== Number(mm) && (h !== own || part !== "later") ? { h, mi } : null;
    },
  );
  if (!t) return null;
  const { h, mi } = t;
  const w = words7(s).time24;
  const { units } = words7(s);
  const [short, long] = [twelve(h, mi), digital(h, mi)];
  const [given, answer] = to24 ? [short, long] : [long, short];
  const since = h - 12;

  const x = (hour: number) => 22 + (hour / 24) * (W - 44);
  const now = h + mi / 60;
  const y = 74;
  const at: P = [x(now), y];
  /** "9:20 p.m." at the end of a sentence has its full stop already. */
  const tidy =
    (d: ReturnType<typeof drawn>) =>
    (words: string, lit: number, more: Partial<DoStep> = {}): DoStep =>
      stepOn(d)(words.replace(/\.\.(?=\s|$)/g, "."), lit, more);
  const go = tidy(
    drawn(
      136,
      w.altLine,
      [
        open("line", [
          [x(0), y],
          [x(24), y],
        ]),
        ...upTo(0, 24).map((k) =>
          open("thin", [
            [x(k), y - (k % 6 ? 5 : 11)],
            [x(k), y + (k % 6 ? 5 : 11)],
          ]),
        ),
        ...[0, 6, 12, 18, 24].map((k) => text([x(k), y + 26], String(k), 20)),
        text([x(12), y + 50], w.noon, 16, { ink: "soft" }),
        text([x(0) + 26, y + 50], w.midnight, 16, { ink: "soft" }),
        text([x(24) - 26, y + 50], w.midnight, 16, { ink: "soft" }),
        ...(part === "later"
          ? [
              arrow(
                [
                  [x(12), y - 22],
                  [Math.max(x(now), x(12) + 14), y - 22],
                ],
                { from: 1 },
              ),
            ]
          : part === "morning"
            ? [
                arrow(
                  [
                    [x(0), y - 22],
                    [Math.max(x(now), x(0) + 14), y - 22],
                  ],
                  { from: 1 },
                ),
              ]
            : []),
        disc("spot", at, 8, { from: 1 }),
        text([Math.min(W - 50, Math.max(50, x(now))), 20], given, 23, { from: 1, ink: "lit" }),
        ...(part === "later" || part === "noon"
          ? [
              open(
                "fold",
                [
                  [x(12), y - 14],
                  [x(12), y + 14],
                ],
                { from: 1 },
              ),
            ]
          : []),
      ],
      { taps: [at] },
    ),
  );
  const zero = h < 10;
  /** The child's own time is noon or midnight itself: neither before nor after noon. */
  const exact = Number(mm) === 0 && (part === "noon" || part === "midnight") ? part : null;
  /** Where the answer is 12:00 or 00:00, the lesson may not print it. */
  const quiet = !!exact && to24;
  const closing = exact ? (to24 ? w.itself : w.itself12)[exact] : null;
  /** With 12 in it, the first thing to find out is on which side of noon the time lies. */
  const firstLook = (time: string, afterNoon: boolean): DoStep[] => [
    go(w.here(time), 1, { tap: w.tapJump }),
    go(
      afterNoon ? (quiet ? w.afterMiddle : w.afterTwelve) : w.startOfDay,
      1,
      askEither(
        w.askNoon,
        [w.before, w.after],
        afterNoon ? 1 : 0,
        afterNoon ? (quiet ? w.lookMiddle : w.lookNoon) : quiet ? w.lookBegin : w.lookStart,
      ),
    ),
  ];
  const steps: DoStep[] = [
    go(w.day, 0),
    ...(part === "later"
      ? to24
        ? [
            go(w.later(short, w.hours(since)), 1, { tap: w.tapJump }),
            go(w.add12(`12 + ${since} = ${h}`, long), 1, {
              ...ask(s.rng, w.askSince, String(h), [
                [String(since), w.fromNoon],
                [String(10 + since), w.notTen],
              ]),
            }),
          ]
        : [
            go(w.past12(long), 1, { tap: w.tapJump }),
            go(w.take12(`${h} − 12 = ${since}`, short), 1, {
              ...ask(s.rng, w.askAfter, String(since), [
                [String(h), w.fromMidnight],
                [String(h - 10), w.notTen],
              ]),
            }),
          ]
      : part === "morning"
        ? to24
          ? [
              go(w.morning(short, w.hours(h)), 1, { tap: w.tapJump }),
              go((zero ? w.keepZero : w.keep)(long), 1, {
                ...askEither(w.askAdd, [units.yes, units.no], 1, w.onlyAfter),
              }),
            ]
          : [
              go(w.before12(long), 1, { tap: w.tapJump }),
              go(w.dropZero(short), 1, {
                ...askEither(w.askNoon, [w.before, w.after], 0, w.notPast),
              }),
            ]
        : part === "noon"
          ? to24
            ? [...firstLook(short, true), go(w.noonAns(long), 1)]
            : [...firstLook(long, true), go(w.noonFrom(long, short), 1)]
          : to24
            ? [...firstLook(short, false), go(w.midAns(long), 1)]
            : [...firstLook(long, false), go(w.midFrom(long, short), 1)]),
    show(closing ?? w.yours),
  ];

  const c: P = [W / 2, 100];
  const spot = (k: number, r: number): P => {
    const a = (k / 12) * 2 * Math.PI - Math.PI / 2;
    return [Math.round(c[0] + r * Math.cos(a)), Math.round(c[1] + r * Math.sin(a))];
  };
  const inside = part === "later" || part === "midnight";
  const ringNo = h === 0 ? 12 : h > 12 ? h - 12 : h;
  const clockParts: Part[] = [
    disc("outline", c, 96),
    ...upTo(1, 12).flatMap((k): Part[] => [
      text(spot(k, 80), String(k), 21),
      text(spot(k, 54), k === 12 ? "24" : String(k + 12), 17, { from: 1, ink: "lit" }),
    ]),
    disc("ring", spot(ringNo, inside ? 54 : 80), 15, { from: 2 }),
    open("line", [c, spot(ringNo, 32)], { from: 2 }),
    disc("spot", c, 5),
  ];
  const clock = tidy(drawn(200, w.altClock, clockParts, { taps: [c] }));
  return {
    prompt: to24 ? mq.to24(short) : mq.to12(long),
    answer,
    steps,
    another: [
      clock(w.clock, 0),
      clock(w.rings, 1, { tap: w.tapRing }),
      ...(part === "midnight"
        ? [to24 ? clock(w.read24(long), 2) : clock(w.midFrom(long, short), 2)]
        : [
            clock(w.read(to24 ? String(h) : String(ringNo), answer), 2, {
              ...(part === "noon" ? {} : { before: clock("", 1).draw }),
              ...(part !== "noon" &&
                askEither(
                  w.askRound(given),
                  [w.first, w.second],
                  part === "later" ? 1 : 0,
                  w.noonEnds,
                )),
            }),
          ]),
      show(closing ?? w.yoursClock),
    ],
  };
}
