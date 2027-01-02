/**
 * Clocks (Grades 2-6): read the time, and how long a party lasts on a clock face. First way: the
 * hands. Second way: the hour as a bar in quarters, near places (15, 30, 45), or a line of hours.
 * CAPS Foundation Phase p. 34, 74, 91 and 306-307 (length of time always with a clock face);
 * Intermediate Phase p. 32, 60 (time in 5-minute and 1-minute steps).
 */
import { pick, randomInt } from "../numbers";
import type { Scene } from "../tutor";
import type { DoStep, Pic } from "./act";
import { f, line, say, search, upTo, ownOr } from "./kit";
import type { HowTo, Setting } from "./kit";
import { drawn, point, ruler, words2, yours } from "./kit-2";

export type Time = { h: number; min: number };
const hour12 = (h: number) => ((h - 1 + 1200) % 12) + 1;
const face = (t: Time): Scene => ({
  kind: "visual",
  visual: { kind: "clock", hour: hour12(t.h), minute: t.min },
});
type Clock = Extract<Pic, { kind: "clock" }>;
/** A step at a clock: one hand in focus, the other faded; numbers round the outside. */
const at = (text: string, t: Time, look: Partial<Clock> = {}): DoStep =>
  drawn(say(text, face(t)), {
    kind: "clock",
    hour: hour12(t.h),
    minute: t.min,
    rim: [],
    ...look,
  });
/** Numbers at their own minute marks. */
const rim = (minutes: number[]) => minutes.map((n) => ({ at: n % 60, n }));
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
    h: s.exact
      ? own.h
      : pick(
          s.rng,
          upTo(1, 11).filter((h) => h !== own.h),
        ),
    min: own.min,
  };
  const [h, next] = [f(t.h), f(hour12(t.h + 1))];
  const time = own.digits ? digital(t) : s.m.mq.clockWords(t.h, t.min);
  const quarter = { 0: 0, 15: 1, 30: 2, 45: 3 }[t.min]!;
  const long = [w.longTop, w.longQuarter, w.longHalf, w.longTo][quarter];
  const short = [w.shortAt(h), w.shortPast(h, next), w.shortHalf(h, next), w.shortNear(h, next)][
    quarter
  ];
  const filled = [w.barFull, w.barQuarter, w.barHalf, w.barTo][quarter];
  const strip = (n: number): Scene => ({
    kind: "visual",
    visual: { kind: "fractionStrips", strips: [{ n, d: 4 }] },
  });
  const hour = at(short, t, { focus: "short" });
  // Half past three is halfvier: each language names its own hour.
  const named = quarter === 2 ? w.soHalf(time) : w.soTime(time);
  const end = at(own.digits ? w.write(time) : named, t);
  return {
    prompt: w.prompt,
    answer: time,
    steps: [at(long, t, { focus: "long" }), hour, end, yours(w.yours)],
    // On the hour the bar is full or empty, and the child cannot tell which: only the first way.
    another:
      quarter === 0
        ? []
        : [say(w.bar, strip(0)), say(filled, strip(quarter)), hour, end, yours(w.yoursBar)],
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
  const t = ownOr(
    s,
    (): Time => own,
    () => {
      if (right) {
        const [h, min] = [randomInt(s.rng, 1, 11), pick(s.rng, [15, 30, 45])];
        return h !== own.h && min !== own.min ? { h, min } : null;
      }
      const five = 5 * (late ? randomInt(s.rng, 7, 11) : randomInt(s.rng, 1, 5));
      const min = five + (single ? randomInt(s.rng, 2, 4) : 0);
      const h = randomInt(s.rng, 1, 11);
      return h !== own.h && min !== own.min && min % 15 !== 0 ? { h, min } : null;
    },
  );
  if (!t) return null;
  const [h, next] = [f(t.h), f(hour12(t.h + 1))];
  const five = Math.floor(t.min / 5) * 5;
  const list = (xs: number[]) => xs.map(f).join(", ");
  const hour = at(t.min >= 35 ? w.hourLate(h, next) : w.hourFirst(h), t, { focus: "short" });
  const end = at(w.write(digital(t)), t);
  // From the nearest of 0, 15, 30, 45 and 60: on, or back.
  const below = Math.floor(t.min / 15) * 15;
  const on = t.min - below < 8;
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
  const fives = upTo(1, five / 5).map((x) => x * 5);
  const singles = upTo(five + 1, t.min);
  const near = mark === 60 ? w.nearHour : w.near(mark === 0 ? "12" : f(mark / 5), f(mark));
  return {
    prompt: w.prompt,
    answer: digital(t),
    steps: [
      hour,
      at(w.fives(list(fives)), t, { focus: "long", rim: rim(fives), counting: true }),
      ...(single
        ? [at(w.small(list(singles)), t, { focus: "long", rim: rim([...fives, ...singles]) })]
        : []),
      end,
      yours(w.yoursFives),
    ],
    another: [
      hour,
      at(w.landmarks, t, { focus: "long", rim: rim([0, 15, 30, 45]) }),
      ...(right
        ? [at(w.rightOn(f(mark / 5), f(mark)), t, { focus: "long", rim: rim([mark]) })]
        : [
            at(near, t, { focus: "long", rim: rim([mark]) }),
            at((on ? w.on : w.back)(list(run)), t, { focus: "long", rim: rim([mark, ...run]) }),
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
  const picked = ownOr(
    s,
    () => own,
    () => {
      const full = randomInt(s.rng, own.length % 2 ? 1 : 2, 3);
      const length = 2 * full + (own.length % 2);
      const start = 2 * randomInt(s.rng, 1, 12) + (own.start % 2);
      const ok =
        length !== own.length &&
        start !== own.start &&
        start + length >= 26 === crosses &&
        full > 0;
      return ok ? { start, length } : null;
    },
  );
  if (!picked) return null;
  const { start, length } = picked;
  const full = Math.floor(length / 2);
  const half = length % 2 === 1;
  const long = q.hoursLong(full, half);
  const rounds = upTo(1, full).map((k) =>
    at(
      k === 1 ? w.round(said(start + 2)) : w.again(f(k), said(start + 2 * k)),
      time(start + 2 * k),
      { turns: k },
    ),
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
  type Span = { from: number; to: number; text: string };
  const spans = (list: Span[]) => ({ on: "spans" as const, spans: list });
  const firstHalf = { from: start / 2, to: from + 1, text: "1/2" };
  const lastHalf = { from: to - 1, to: (start + length) / 2, text: "1/2" };
  const spaces = upTo(1, whole).map((k) => {
    const at = Math.ceil(start / 2) + k;
    return { from: at - 1, to: at, text: f(k) };
  });
  return {
    prompt: q.howLongParty(said(start), said(start + length)),
    answer: long,
    steps: [
      at(w.start(said(start)), time(start)),
      ...rounds,
      ...(half
        ? [at(w.halfMore(said(start + length)), time(start + length), { turns: full + 0.5 })]
        : []),
      at(w.total(full, half, long), time(start + length), { turns: length / 2, tally: true }),
      yours(w.yoursRounds),
    ],
    another: [
      say(w.line, party),
      ...(early ? [point(say(w.toHour(f(hour12(from + 1))), party), spans([firstHalf]))] : []),
      point(say(w.spaces(whole), party), spans(spaces)),
      ...(lateHalf ? [point(say(w.halfSpace, party), spans([lastHalf]))] : []),
      ...(early && lateHalf ? [point(say(w.twoHalves, party), spans([firstHalf, lastHalf]))] : []),
      say(w.soLong(long), line(long)),
      yours(w.yoursLine),
    ],
  };
}
