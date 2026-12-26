/**
 * Clocks (Grades 2-6): read the time, and how long a party lasts on a clock face. First way: the
 * hands. Second way: the hour as a bar in quarters, near places (15, 30, 45), or a line of hours.
 * CAPS Foundation Phase p. 34, 74, 91 and 306-307 (length of time always with a clock face);
 * Intermediate Phase p. 32, 60 (time in 5-minute and 1-minute steps).
 */
import { pick, randomInt } from "../numbers";
import type { Scene, Step } from "../tutor";
import { f, line, say, search, upTo } from "./kit";
import type { HowTo, Setting } from "./kit";
import { ruler, words2, yours } from "./kit-2";

export type Time = { h: number; min: number };
const hour12 = (h: number) => ((h - 1 + 1200) % 12) + 1;
const face = (t: Time): Scene => ({
  kind: "visual",
  visual: { kind: "clock", hour: hour12(t.h), minute: t.min },
});
const digital = (t: Time) => `${hour12(t.h)}:${String(t.min).padStart(2, "0")}`;

/** The time on the child's own clock, from the answer; and whether it is written "7:35". */
export function readTime(s: Setting): (Time & { digits: boolean }) | null {
  const hit = /^(\d{1,2}):(\d{2})$/.exec(s.own.answer);
  if (hit) return { h: Number(hit[1]), min: Number(hit[2]), digits: true };
  for (let h = 1; h <= 12; h++)
    for (const min of [0, 15, 30, 45])
      if (s.own.answer === s.m.mq.clockWords(h, min)) return { h, min, digits: false };
  return null;
}

/** On the hour, half past, quarter past and quarter to: what each hand says. */
function withWords(s: Setting, own: Time & { digits: boolean }): HowTo {
  const w = words2(s).clock;
  const t: Time = {
    h: pick(
      s.rng,
      upTo(1, 11).filter((h) => h !== own.h),
    ),
    min: own.min,
  };
  const [h, next] = [f(t.h), f(hour12(t.h + 1))];
  const time = own.digits ? digital(t) : s.m.mq.clockWords(t.h, t.min);
  const at = { 0: 0, 15: 1, 30: 2, 45: 3 }[t.min]!;
  const long = [w.longTop, w.longQuarter, w.longHalf, w.longTo][at];
  const short = [w.shortAt(h), w.shortPast(h, next), w.shortHalf(h, next), w.shortNear(h, next)][
    at
  ];
  const filled = [w.barFull, w.barQuarter, w.barHalf, w.barTo][at];
  const clock = face(t);
  const strip = (n: number): Scene => ({
    kind: "visual",
    visual: { kind: "fractionStrips", strips: [{ n, d: 4 }] },
  });
  const end = say(own.digits ? w.write(time) : w.soTime(time), clock);
  return {
    prompt: w.prompt,
    answer: time,
    steps: [say(long, clock), say(short, clock), end, yours(w.yours)],
    another: [
      say(w.bar, strip(0)),
      say(filled, strip(at === 0 ? 4 : at)),
      say(short, clock),
      end,
      yours(w.yoursBar),
    ],
  };
}

export function howToReadClock(s: Setting): HowTo | null {
  const own = readTime(s);
  if (!own) return null;
  if (!own.digits || own.min === 0) return withWords(s, own);
  const w = words2(s).clock;
  // A quarter, half or three quarters of the hour, written as minutes: the hand is right on 3, 6 or 9.
  const right = own.min % 15 === 0;
  const late = own.min >= 35;
  const single = own.min % 5 !== 0;
  const t = search(() => {
    if (right) {
      const [h, min] = [randomInt(s.rng, 1, 11), pick(s.rng, [15, 30, 45])];
      return h !== own.h && min !== own.min ? { h, min } : null;
    }
    const five = 5 * (late ? randomInt(s.rng, 7, 10) : randomInt(s.rng, 2, 5));
    const min = five + (single ? randomInt(s.rng, 2, 4) : 0);
    const h = randomInt(s.rng, 1, 11);
    return h !== own.h && min !== own.min && min % 15 !== 0 ? { h, min } : null;
  });
  if (!t) return null;
  const [h, next] = [f(t.h), f(hour12(t.h + 1))];
  const clock = face(t);
  /** The minutes round the clock as a straight line. */
  const hourLine = ruler(0, 60, [
    { at: 0, tone: "muted" },
    ...[15, 30, 45].map((at) => ({ at, tone: "tens" as const })),
    { at: 60, tone: "muted" },
  ]);
  const five = Math.floor(t.min / 5) * 5;
  const list = (xs: number[]) => xs.map(f).join(", ");
  const hour = say(t.min >= 35 ? w.hourLate(h, next) : w.hourFirst(h, next), clock);
  const end = say(w.write(digital(t)), clock);
  // From the nearest of 15, 30 and 45: on, or back.
  const below = Math.floor(t.min / 15) * 15;
  const on = below > 0 && t.min - below < 10;
  const mark = right ? t.min : on ? below : below + 15;
  const run = on
    ? [
        ...upTo(1, 3)
          .map((x) => mark + 5 * x)
          .filter((x) => x <= t.min),
        ...ones(t.min),
      ]
    : single
      ? [
          ...upTo(1, 3)
            .map((x) => mark - 5 * x)
            .filter((x) => x >= t.min),
          ...onesBack(t.min),
        ]
      : upTo(1, 3)
          .map((x) => mark - 5 * x)
          .filter((x) => x >= t.min);
  return {
    prompt: w.prompt,
    answer: digital(t),
    steps: [
      hour,
      say(w.fives(list(upTo(1, five / 5).map((x) => x * 5))), clock),
      ...(single ? [say(w.small(list(upTo(five + 1, t.min))), clock)] : []),
      end,
      yours(w.yoursFives),
    ],
    another: [
      hour,
      say(w.landmarks, hourLine),
      ...(right
        ? [say(w.rightOn(f(mark / 5), f(mark)), clock)]
        : [
            say(w.near(f(mark / 5), f(mark)), clock),
            say(on ? w.on(list(run)) : w.back(list(run)), clock),
          ]),
      end,
      yours(w.yoursLandmark),
    ],
  };
}
/** The single minutes after the last full five, and going back from the next five. */
const ones = (min: number) => (min % 5 === 0 ? [] : upTo(Math.floor(min / 5) * 5 + 1, min));
const onesBack = (min: number) => (min % 5 === 0 ? [] : upTo(Math.ceil(min / 5) * 5 - 1, min));

/** Start and end of the child's party, in half hours. */
export function readParty(s: Setting): { start: number; length: number } | null {
  const q = s.m.mq;
  const say2 = (x: number) => q.clockWords(hour12(Math.floor(x / 2)), x % 2 ? 30 : 0);
  for (let start = 2; start < 26; start++)
    for (let length = 1; length <= 24; length++)
      if (
        s.own.prompt === q.howLongParty(say2(start), say2(start + length)) &&
        s.own.answer === q.hoursLong(Math.floor(length / 2), length % 2 === 1)
      )
        return { start, length };
  return null;
}

export function howToTimePassed(s: Setting): HowTo | null {
  const own = readParty(s);
  if (!own) return null;
  const w = words2(s).clock;
  const q = s.m.mq;
  const time = (x: number): Time => ({ h: hour12(Math.floor(x / 2)), min: x % 2 ? 30 : 0 });
  const said = (x: number) => q.clockWords(time(x).h, time(x).min);
  const crosses = own.start < 26 && own.start + own.length >= 26;
  // The same halves as the child's party; 1 to 3 full rounds, more than half an hour.
  const picked = search(() => {
    const full = randomInt(s.rng, own.length % 2 ? 1 : 2, 3);
    const length = 2 * full + (own.length % 2);
    const start = 2 * randomInt(s.rng, 1, 12) + (own.start % 2);
    const ok =
      length !== own.length && start !== own.start && start + length >= 26 === crosses && full > 0;
    return ok ? { start, length } : null;
  });
  if (!picked) return null;
  const { start, length } = picked;
  const full = Math.floor(length / 2);
  const half = length % 2 === 1;
  const long = q.hoursLong(full, half);
  const at = (x: number) => face(time(x));
  const rounds: Step[] = upTo(1, full).map((k) =>
    say(k === 1 ? w.round(said(start + 2)) : w.again(f(k), said(start + 2 * k)), at(start + 2 * k)),
  );

  // A line with every full hour on it.
  const from = Math.floor(start / 2);
  const to = Math.ceil((start + length) / 2);
  const hours = upTo(from, to).map((h) => ({ at: h, label: f(hour12(h)), tone: "muted" as const }));
  const party = ruler(from, to, [
    ...hours,
    { at: start / 2, label: w.startMark, tone: "units" },
    { at: (start + length) / 2, label: w.endMark, tone: "answer" },
  ]);
  const early = start % 2 === 1;
  const lateHalf = (start + length) % 2 === 1;
  const whole = Math.floor((start + length) / 2) - Math.ceil(start / 2);
  return {
    prompt: q.howLongParty(said(start), said(start + length)),
    answer: long,
    steps: [
      say(w.start(said(start)), at(start)),
      ...rounds,
      ...(half ? [say(w.halfMore(said(start + length)), at(start + length))] : []),
      say(w.total(full, half, long), at(start + length)),
      yours(w.yoursRounds),
    ],
    another: [
      say(w.line, ruler(from, to, hours)),
      say(w.mark, party),
      ...(early ? [say(w.toHour(f(hour12(from + 1))), party)] : []),
      say(w.spaces(whole), party),
      ...(lateHalf ? [say(w.halfSpace, party)] : []),
      ...(early && lateHalf ? [say(w.twoHalves, party)] : []),
      say(w.soLong(long), line(long)),
      yours(w.yoursLine),
    ],
  };
}
