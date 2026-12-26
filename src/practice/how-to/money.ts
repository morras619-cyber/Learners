/**
 * Money (Grades 1-3 and 7): what two things cost together, and the change. First way: put the
 * prices together, then count up to the money given, as in a shop. Second way: a number line, or
 * pay for one thing at a time. CAPS Foundation Phase p. 48, 63 (totals and change).
 */
import { randomInt } from "../numbers";
import type { Scene } from "../tutor";
import { countUpJumps } from "../tutor";
import { f, jumps, lines, numbersIn, say, search, tok, upTo } from "./kit";
import type { HowTo, Setting } from "./kit";
import { bar, forward, gaps, openJumps, plus, words2, yours } from "./kit-2";

const NOTES = [5, 10, 20, 50, 100, 200, 500, 1000];

export function howToMoney(s: Setting): HowTo | null {
  const q = s.m.mq;
  const nums = numbersIn(s.own.prompt);
  const change = nums.length === 3;
  if (nums.length < 2 || nums.length > 3) return null;
  const [ownA, ownB, ownPaid] = nums;
  const mine = Number(s.own.answer);
  const w = words2(s).money;
  const box = words2(s).box;
  const cost = ownA + ownB;
  const crossing = (a: number, b: number) => (a % 10) + (b % 10) > 9;
  // As much money as in the child's story, at most R200.
  const paid = change ? Math.min(200, ownPaid) : null;
  const picked = search(() => {
    const top = paid ? paid - 2 : cost <= 20 ? 18 : Math.min(99, cost + 10);
    const least = cost <= 20 ? 2 : 11;
    const a = randomInt(s.rng, least, top - least);
    const b = randomInt(s.rng, least, top - least);
    const t = a + b;
    const used = [a, b, t, ...(paid ? [paid - t, paid - a] : [])];
    if (
      t > top ||
      a === b ||
      a > b !== ownA > ownB ||
      used.includes(mine) ||
      a === ownA ||
      b === ownB
    )
      return null;
    if (cost > 10 && crossing(a, b) !== crossing(ownA, ownB)) return null;
    // The note must be the one that is really needed, and the change not too long to count.
    if (paid && (NOTES.find((n) => n > t) !== paid || countUpJumps(t, paid).length > 4))
      return null;
    return { a, b, t };
  });
  if (!picked) return null;
  const { a, b, t } = picked;
  const [one, two] = q.shopThings;
  // Start on the bigger price: the order does not change the total.
  const [largest, little] = [Math.max(a, b), Math.min(a, b)];
  const path = forward(largest, little);
  const ones = little <= 6 && !crossing(a, b);
  const stops = ones ? upTo(largest, t) : path;
  const prices: Scene = {
    kind: "visual",
    visual: {
      kind: "bars",
      bars: [a, b].map((n) => ({ label: `R${f(n)}`, length: Math.max(1, (6 * n) / largest) })),
    },
  };
  const sums = path.slice(1).map((x, i) => `${f(path[i])} + ${f(x - path[i])} = ${f(x)}`);
  const together =
    sums.length > 1
      ? w.parts(sums.slice(0, -1).join(", "), sums.at(-1)!)
      : w.pay(`${f(largest)} + ${f(little)} = ${f(t)}`);
  const pay = [say(w.two(f(a), f(b)), prices), say(together, lines(...sums.map((x) => [tok(x)])))];
  if (!paid)
    return {
      prompt: q.totalCost(one, f(a), two, f(b)),
      answer: f(t),
      steps: [...pay, say(w.total(f(t)), bar(t, a)), yours(w.yoursTotal)],
      another: [
        say(w.start(f(largest)), jumps(stops, 0)),
        say(
          ones ? w.onwardOnes(f(little)) : w.onward(f(little), plus(gaps(stops))),
          jumps(stops, 0),
        ),
        ...(ones
          ? [say(box.jumps(little, stops.slice(1).map(f).join(", ")), jumps(stops))]
          : stops
              .slice(1)
              .map((x, i) => say(box.jump(f(x - stops[i]), f(x)), jumps(stops, i + 1)))),
        say(w.landed(f(t)), jumps(stops)),
        yours(w.yoursLine),
      ],
    };

  const c = paid - t;
  const up = countUpJumps(t, paid);
  const hops = gaps(up);
  const left = paid - a;
  return {
    prompt: q.change(one, f(a), two, f(b), f(paid)),
    answer: f(c),
    steps: [
      ...pay,
      say(w.change(f(paid), f(t)), bar(paid, t)),
      say(w.count(f(t), f(paid)), openJumps(up, 0)),
      ...(hops.length > 1
        ? [
            ...hops.map((h, i) => say(box.jump(f(h), f(up[i + 1])), openJumps(up, i + 1))),
            say(w.changeIs(`${plus(hops)} = ${f(c)}`, f(c)), openJumps(up)),
          ]
        : [say(w.changeOne(f(c)), openJumps(up))]),
      yours(w.yoursChange),
    ],
    another: [
      say(w.note(f(paid)), lines([tok(`R${f(paid)}`, "tens")])),
      say(w.first(f(a), `${f(paid)} − ${f(a)} = ${f(left)}`), bar(paid, a)),
      say(w.second(f(b), `${f(left)} − ${f(b)} = ${f(c)}`), bar(left, b)),
      say(w.check(`${f(a)} + ${f(b)} + ${f(c)} = ${f(paid)}`, f(paid)), openJumps([0, a, t, paid])),
      yours(w.yoursNote),
    ],
  };
}
