/**
 * How many minutes from one 24-hour time to another (Grades 4-6). CAPS Intermediate Phase p. 32,
 * 60 (time intervals). First way: on a line, through the full hours. Second way: follow the big
 * hand on a clock, full rounds first and then in fives. The example is in the morning, so that
 * the clock face shows the same hour as the 24-hour time.
 */
import { randomInt } from "../numbers";
import type { Scene } from "../tutor";
import { f, say, search } from "./kit";
import type { HowTo, Setting } from "./kit";
import { openJumps, words2, yours } from "./kit-2";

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
  const found = search(() => {
    const a = 5 * randomInt(s.rng, 84, 120); // 07:00 to 10:00
    const b = a + 5 * randomInt(s.rng, 1, 35);
    const full = Math.ceil(a / 60) * 60;
    const said = [b - a, full - a, b % 60, a % 60, (b - a) % 60, ((b - a) % 60) / 5];
    const k = 60 * Math.max(0, Math.floor(b / 60) - full / 60);
    const stops = [k, k + full - a, 60 * Math.floor((b - a) / 60)];
    return b <= 12 * 60 + 55 &&
      b - a >= 10 &&
      shape(a, b) === own &&
      ![...said, ...stops].includes(mine)
      ? { a, b }
      : null;
  });
  if (!found) return null;
  const { a, b } = found;
  const long = b - a;
  const hoursText = (k: number) => s.m.mq.hoursLong(k, false);
  const minutes = (k: number) => `${f(k)} × 60 = ${f(k * 60)}`;
  const t = digital;

  const line = (): HowTo["steps"] => {
    if (Math.floor(a / 60) === Math.floor(b / 60)) {
      const [x, y] = [a % 60, b % 60];
      return [
        say(w.sameHour, face(a)),
        say(w.minuteJump(f(x), f(y), f(long)), openJumps([x, y])),
        say(w.soLong(f(long)), openJumps([x, y])),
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
    const steps: HowTo["steps"] = [];
    let shown = 0;
    if (pieces[0]) steps.push(say(w.meet(t(a), t(from), f(pieces[0])), openJumps(stops, ++shown)));
    if (k)
      steps.push(
        say(
          (pieces[0] ? w.hours : w.startFull)(t(from), t(to), hoursText(k), minutes(k)),
          openJumps(stops, ++shown),
        ),
      );
    if (pieces[2]) steps.push(say(w.rest(t(to), t(b), f(pieces[2])), openJumps(stops, ++shown)));
    const parts = pieces.filter((x) => x > 0);
    steps.push(
      say(
        parts.length > 1 ? w.add(`${parts.map(f).join(" + ")} = ${f(long)}`) : w.justHours,
        openJumps(stops),
      ),
      yours(pieces[0] ? w.yoursPieces : w.yoursFull),
    );
    return steps;
  };

  const rounds = Math.floor(long / 60);
  const rest = long % 60;
  const mid = a + rounds * 60;
  const hand = say(
    w.hand(mark(mid), mark(b), f(rest / 5), `${f(rest / 5)} × 5 = ${f(rest)}`),
    face(b),
  );
  const another: HowTo["another"] = [
    rounds
      ? say(w.wholeFirst(t(a), t(mid), hoursText(rounds), minutes(rounds)), face(mid))
      : say(w.noRound(t(a)), face(a)),
    ...(rest ? [hand] : []),
    say(
      rounds && rest
        ? w.together(`${f(rounds * 60)} + ${f(rest)} = ${f(long)}`)
        : w.soLong(f(long)),
      face(b),
    ),
    yours(rounds ? w.yoursHand : w.yoursTurn),
  ];
  return { prompt: s.m.mq.howLong(t(a), t(b)), answer: f(long), steps: line(), another };
}
