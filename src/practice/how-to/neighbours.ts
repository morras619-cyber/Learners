/**
 * Just before, just after, between, more and less (Grades 1-3): count on or back; then a gap in
 * the number line (or sticks).
 */
import { randomInt } from "../numbers";
import type { Scene, Step } from "../tutor";
import { biggest, f, jumps, line, list, say, search, sticks, track, upTo, ownOr } from "./kit";
import type { HowTo, Setting } from "./kit";

type Ask = "after" | "before" | "between" | "more" | "less";

/** What the child's question asks, read back by writing every possible question again. */
function readAsk(s: Setting, max: number): { ask: Ask; n: number; k: number } | null {
  const q = s.m.mq;
  const by = (s.params as { by?: number[] } | null)?.by ?? [1, 2];
  for (let n = 0; n <= max; n++) {
    if (s.own.prompt === q.after(f(n))) return { ask: "after", n, k: 1 };
    if (s.own.prompt === q.before(f(n))) return { ask: "before", n, k: 1 };
    if (s.own.prompt === q.between(f(n - 1), f(n + 1))) return { ask: "between", n, k: 1 };
    for (const k of by) {
      if (s.own.prompt === q.more(f(k), f(n))) return { ask: "more", n, k };
      if (s.own.prompt === q.less(f(k), f(n))) return { ask: "less", n, k };
    }
  }
  return null;
}

/** The same thing with sticks: put some with it, or take some away. */
function withSticks(s: Setting, n: number, k: number, answer: number): Step[] {
  // Nobody makes 360 out of 36 bundles.
  if (Math.max(n, answer) > 99) return [];
  const h = s.h.near;
  const parts = (x: number) => h.tensOnes(Math.floor(x / 10), x % 10);
  const start = say(h.make(f(n), parts(n)), sticks(n));
  const end = say(h.now(parts(answer), f(answer)), sticks(answer));
  const more = answer > n;
  if (k % 10 === 0)
    return [
      start,
      say(more ? h.addTens(f(k), k / 10) : h.takeTens(f(k), k / 10), sticks(answer)),
      end,
    ];
  const ones = n % 10;
  if (more)
    return [
      start,
      say(h.addOnes(k), sticks(n + k, ones + k >= 10 ? 10 : 0)),
      ...(ones + k >= 10 ? [say(h.newTen, sticks(answer))] : []),
      end,
    ];
  return [
    start,
    ...(ones < k ? [say(h.openTen, sticks(n, 10))] : []),
    say(h.takeOnes(k), sticks(answer)),
    end,
  ];
}

export function howToNeighbours(s: Setting): HowTo | null {
  const max = biggest(s.params, 10);
  const own = readAsk(s, max);
  if (!own) return null;
  const h = s.h.near;
  const q = s.m.mq;
  const { ask, k } = own;
  // Stay near the child's own size of number; never more than the objective allows.
  // Sticks stop at 99: nobody makes 360 out of 36 bundles.
  const ownAnswer = Number(s.own.answer);
  const tensOnly = k % 10 === 0;
  /** 96 + 10 and 903 − 10: the tens run past a hundred. */
  const pastHundred = tensOnly && Math.floor(own.n / 100) !== Math.floor(ownAnswer / 100);
  const usesSticks = (ask === "more" || ask === "less") && !pastHundred;
  const top = Math.min(max, usesSticks ? 99 : max, Math.max(10, own.n + 10));
  // Past a ten (or a hundred) exactly when the child's own question goes past one.
  const unit = tensOnly ? 100 : 10;
  /** 0: stays inside the ten, 1: reaches it (9 to 10), 2: goes past it (9 to 11). */
  const passes = (from: number, to: number) => {
    if (Math.floor(from / unit) === Math.floor(to / unit)) return 0;
    return Math.max(from, to) % unit === 0 ? 1 : 2;
  };
  const find = (like: boolean) => () => {
    const n = randomInt(s.rng, ask === "less" ? Math.min(k, max) : 1, top);
    const a = ask === "between" ? n : ask === "after" || ask === "more" ? n + k : n - k;
    const ok =
      n !== own.n &&
      a >= 0 &&
      a <= max &&
      (ask !== "between" || n + 1 <= max) &&
      a !== Number(s.own.answer) &&
      n !== Number(s.own.answer) &&
      // The jumps on the way may not land on the child's answer either.
      !(
        ownAnswer > Math.min(n, a) &&
        ownAnswer < Math.max(n, a) &&
        (!tensOnly || Math.abs(ownAnswer - n) % 10 === 0)
      ) &&
      (!usesSticks || a <= 99) &&
      // 96 + 10 needs ones in the example too.
      (!pastHundred || own.n % 10 === 0 || n % 10 > 0) &&
      (!like || passes(ask === "between" ? n - 1 : n, a) === ownPasses);
    return ok ? { n, a } : null;
  };
  const ownPasses = passes(ask === "between" ? own.n - 1 : own.n, ownAnswer);
  const other = () => search(find(true)) ?? (pastHundred ? null : search(find(false)));
  const picked = s.exact ? { n: own.n, a: ownAnswer } : other();
  if (!picked) return null;
  const { n, a } = picked;
  const mine = s.exact ? -1 : Number(s.own.answer);
  /** Numbers next to each other around n, stopping before the child's own answer. */
  const around = (down: number, up: number): number[] => {
    let [from, to] = [n, n];
    while (from > Math.max(0, n - down) && from - 1 !== mine) from--;
    while (to < Math.min(max, n + up) && to + 1 !== mine) to++;
    return upTo(from, to);
  };
  const near = around(2, 2);
  /** A piece of the number line; the number we look for is a gap until it is found. */
  const gapLine = (found: boolean): Scene => ({
    kind: "ruler",
    from: near[0],
    to: near[near.length - 1],
    marks: near.map((x) => ({
      at: x,
      label: x === a ? (found ? f(x) : "□") : f(x),
      tone: x === a ? ("answer" as const) : ("muted" as const),
    })),
  });
  const yoursSticks = say(own.n > 99 ? h.yoursParts : n < 10 ? h.yoursFingers : h.yoursSticks);

  if (ask === "between") {
    const run = [n - 1, n, n + 1];
    return {
      prompt: q.between(f(n - 1), f(n + 1)),
      answer: f(n),
      steps: [
        say(h.between, track(run, [n - 1, n + 1])),
        say(h.runBetween(list(run)), track(run)),
        say(h.isBetween(f(n - 1), f(n), f(n + 1)), track(run, [n])),
        say(h.yoursBetween),
      ],
      another: [
        say(h.gapBetween(f(n - 1), f(n + 1)), gapLine(false)),
        say(h.stepRight(f(n - 1), f(n)), gapLine(true)),
        say(h.stepCheck(f(n), f(n + 1)), gapLine(true)),
        say(h.yoursGapBetween),
      ],
    };
  }
  if (ask === "after" || ask === "before") {
    const run = around(3, 0);
    if (run.length < 2) return null; // no room to count: try other numbers
    const after = ask === "after";
    return {
      prompt: after ? q.after(f(n)) : q.before(f(n)),
      answer: f(a),
      steps: [
        say(after ? h.after : h.before, track(run, [n])),
        say(after ? h.runAfter(list(run), f(n)) : h.runBefore(list(run), f(n)), track(run, [n])),
        after
          ? say(h.isAfter(f(n), f(a)), track([...run, a], [a]))
          : say(h.isBefore(f(n), f(a)), track(run, [a])),
        say(after ? h.yoursAfter : h.yoursBefore),
      ],
      another: after
        ? [
            say(h.gapAfter(f(n)), gapLine(false)),
            say(h.stepRight(f(n), f(a)), gapLine(true)),
            say(h.checkBack(f(a), f(n)), gapLine(true)),
            say(h.yoursGap),
          ]
        : [
            say(h.gapBefore(f(n)), gapLine(false)),
            say(h.stepLeft(f(n), f(a)), gapLine(true)),
            say(h.stepCheck(f(a), f(n)), gapLine(true)),
            say(h.yoursGap),
          ],
    };
  }
  const more = ask === "more";
  const dir = more ? 1 : -1;
  const is = more ? h.isMore(f(k), f(n), f(a)) : h.isLess(f(k), f(n), f(a));
  if (k % 10 === 0) {
    const t = k / 10;
    const stops = Array.from({ length: t + 1 }, (_, i) => n + dir * 10 * i);
    if (pastHundred) {
      const tens = (x: number) => h.tensOnes(Math.floor(x / 10), x % 10);
      return {
        prompt: more ? q.more(f(k), f(n)) : q.less(f(k), f(n)),
        answer: f(a),
        steps: [
          say(h.lineTens(f(n)), jumps(stops, 0)),
          say(h.runTens(f(k), t, list(stops.slice(1))), jumps(stops)),
          say(is, jumps(stops)),
          say(h.yoursJump),
        ],
        another: [
          say(h.tensIn(f(n), tens(n)), { kind: "chart", numbers: [n], highlight: 1 }),
          say(h.tensChange(more, t, tens(a)), line(tens(a))),
          say(h.tensAre(f(a)), { kind: "chart", numbers: [n, a], highlight: 1 }),
          say(h.yoursAllTens),
        ],
      };
    }
    return {
      prompt: more ? q.more(f(k), f(n)) : q.less(f(k), f(n)),
      answer: f(a),
      steps: [...withSticks(s, n, k, a), yoursSticks],
      another: [
        say(h.lineTens(f(n)), jumps(stops, 0)),
        say(h.runTens(f(k), t, list(stops.slice(1))), jumps(stops)),
        say(is, jumps(stops)),
        say(h.yoursJump),
      ],
    };
  }
  const stops = upTo(n, a);
  return {
    prompt: more ? q.more(f(k), f(n)) : q.less(f(k), f(n)),
    answer: f(a),
    steps: [
      say(more ? h.more(f(n)) : h.less(f(n)), jumps(stops, 0)),
      say(h.firstJump(f(n), f(stops[1])), jumps(stops, 1)),
      ...(k > 1 ? [say(h.jumps(k, list(stops.slice(1))), jumps(stops))] : []),
      say(is, jumps(stops)),
      say(h.yoursJump),
    ],
    another: [...withSticks(s, n, k, a), yoursSticks],
  };
}
