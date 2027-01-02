/**
 * How many minutes from one 24-hour time to another (Grades 4-6). CAPS Intermediate Phase p. 32,
 * 60 (time intervals). First way: on a line, through the full hours. Second way: follow the big
 * hand on a clock, full rounds first and then in fives. The example is in the morning, so that
 * the clock face shows the same hour as the 24-hour time.
 */
import { randomInt } from "../numbers";
import type { Scene } from "../tutor";
import { f, say, search, ownOr } from "./kit";
import type { HowTo, Setting } from "./kit";
import { drawn, openJumps, point, words2, yours } from "./kit-2";
import type { DoStep } from "./act";

const digital = (t: number) =>
  `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
const face = (t: number): Scene => ({
  kind: "visual",
  visual: { kind: "clock", hour: Math.floor(t / 60) % 12 || 12, minute: t % 60 },
});
/** The number on the clock where the long hand points. */
const mark = (t: number) => f((t % 60) / 5 || 12);

export function howToTimeInterval(s: Setting): HowTo | null {
  const w = words2(s).minutes;
  const mine = Number(s.own.answer);
  const times = [...s.own.prompt.matchAll(/(\d\d):(\d\d)/g)].map(
    (x) => Number(x[1]) * 60 + Number(x[2]),
  );
  if (times.length !== 2 || times[1] - times[0] !== mine || times.some((t) => t % 5)) return null;
  /** What makes the question easy or hard. */
  const shape = (a: number, b: number) =>
    [
      a % 60 === 0,
      b % 60 === 0,
      b % 60 >= a % 60,
      Math.floor(a / 60) === Math.floor(b / 60),
      Math.min(1, Math.floor((b - a) / 60)),
    ].join();
  const own = shape(times[0], times[1]);
  const found = ownOr(
    s,
    () => ({ a: times[0], b: times[1] }),
    () => {
      const a = 5 * randomInt(s.rng, 84, 120); // 07:00 to 10:00
      const b = a + 5 * randomInt(s.rng, 1, 35);
      const full = Math.ceil(a / 60) * 60;
      const said = [b - a, full - a, b % 60, a % 60, (b - a) % 60, ((b - a) % 60) / 5];
      const k = 60 * Math.max(0, Math.floor(b / 60) - full / 60);
      const stops = [k, k + full - a, 60 * Math.floor((b - a) / 60)];
      return b <= 12 * 60 + 55 &&
        b - a >= 10 &&
        // One full hour says 60 in every example with a full hour in it: shorter, past the hour.
        (mine === 60
          ? b - a < 60 && b % 60 > 0 && shape(a, b).startsWith("false,false,false,false")
          : shape(a, b) === own) &&
        ![...said, ...stops].includes(mine)
        ? { a, b }
        : null;
    },
  );
  if (!found) return null;
  const { a, b } = found;
  const long = b - a;
  const hoursText = (k: number) => s.m.mq.hoursLong(k, false);
  const minutes = (k: number) => `${f(k)} × 60 = ${f(k * 60)}`;
  const t = digital;

  /** The line counts minutes; the times stand under it. */
  const timed = (text: string, stops: number[], times: number[], shown = stops.length - 1) => {
    const scene = openJumps(stops, shown) as Extract<Scene, { kind: "jumps" }>;
    return drawn(say(text, scene), { ...scene, notes: times.map(t) });
  };
  const all = { on: "span" as const, text: f(long) };
  const line = (): HowTo["steps"] => {
    if (Math.floor(a / 60) === Math.floor(b / 60)) {
      const [x, y] = [a % 60, b % 60];
      return [
        say(w.sameHour, face(a)),
        timed(w.minuteJump(f(x), f(y), f(long)), [x, y], [a, b]),
        point(timed(w.soLong(f(long)), [x, y], [a, b]), all),
        yours(w.yoursSame),
      ];
    }
    const from = Math.ceil(a / 60) * 60;
    const to = Math.floor(b / 60) * 60;
    const k = (to - from) / 60;
    const pieces = [from - a, to - from, b - to];
    // The line shows the minutes that have passed.
    const stops = [0];
    for (const x of pieces) if (x) stops.push(stops.at(-1)! + x);
    const times = stops.map((x) => a + x);
    const steps: HowTo["steps"] = [];
    let shown = 0;
    if (pieces[0]) steps.push(timed(w.meet(t(a), t(from), f(pieces[0])), stops, times, ++shown));
    if (k)
      steps.push(
        timed(
          (pieces[0] ? w.hours : w.startFull)(t(from), t(to), hoursText(k), minutes(k)),
          stops,
          times,
          ++shown,
        ),
      );
    if (pieces[2]) steps.push(timed(w.rest(t(to), t(b), f(pieces[2])), stops, times, ++shown));
    const parts = pieces.filter((x) => x > 0);
    steps.push(
      point(
        timed(
          parts.length > 1 ? w.add(`${parts.map(f).join(" + ")} = ${f(long)}`) : w.justHours,
          stops,
          times,
        ),
        all,
      ),
      yours(pieces[0] ? w.yoursPieces : w.yoursFull),
    );
    return steps;
  };

  const rounds = Math.floor(long / 60);
  const rest = long % 60;
  const mid = a + rounds * 60;
  /** The numbers the hand passes, counted in fives from where the full rounds stopped. */
  const counted = Array.from({ length: rest / 5 }, (_, i) => ({
    at: (mid + 5 * (i + 1)) % 60,
    n: 5 * (i + 1),
  }));
  const at = (text: string, time: number, look: object = {}): DoStep =>
    drawn(say(text, face(time)), {
      kind: "clock",
      hour: Math.floor(time / 60) % 12 || 12,
      minute: time % 60,
      rim: [],
      ...look,
    });
  const hand = at(
    w.hand(mark(mid), mark(b), f(rest / 5), `${f(rest / 5)} × 5 = ${f(rest)}`),
    b,
    // Never the child's own answer on the way.
    {
      focus: "long",
      ...(counted.some((x) => x.n === mine) ? {} : { rim: counted, counting: true }),
    },
  );
  const another: HowTo["another"] = [
    rounds
      ? at(w.wholeFirst(t(a), t(mid), hoursText(rounds), minutes(rounds)), mid, { turns: rounds })
      : at(w.noRound(t(a)), a),
    ...(rest ? [hand] : []),
    at(
      rounds && rest
        ? w.together(`${f(rounds * 60)} + ${f(rest)} = ${f(long)}`)
        : w.soLong(f(long)),
      b,
      rest ? {} : { turns: rounds, tally: true },
    ),
    yours(rounds ? w.yoursHand : w.yoursTurn),
  ];
  return { prompt: s.m.mq.howLong(t(a), t(b)), answer: f(long), steps: line(), another };
}
