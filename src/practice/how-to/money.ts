/**
 * Money (Grades 1-3 and 7): what two things cost together, and the change. First way: put the
 * prices together, then count up to the money given, as in a shop. Second way: a number line, or
 * pay for one thing at a time. CAPS Foundation Phase p. 48, 63 (totals and change).
 */
import { randomInt } from "../numbers";
import type { Scene } from "../tutor";
import { countUpJumps } from "../tutor";
import { f, jumps, lines, numbersIn, say, search, tok, upTo, ownOr } from "./kit";
import type { HowTo, Setting } from "./kit";
import {
  bar,
  bothKnown,
  forward,
  gaps,
  hopsOf,
  openJumps,
  passesTen,
  plus,
  point,
  takeInParts,
  words2,
  yours,
} from "./kit-2";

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
  // As much money as in the child's story, at most R200.
  // R5 leaves no room for another story: two prices, and change. So R10.
  const near = s.exact ? ownPaid : Math.min(200, Math.max(10, ownPaid));
  const paid = change ? near : null;
  const ownPrices = () => (change && ownPaid <= cost ? null : { a: ownA, b: ownB, t: cost });
  const picked = ownOr(s, ownPrices, () => {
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
    if (cost >= 10 && passesTen(a, b) !== passesTen(ownA, ownB)) return null;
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
  const ones = little <= 6 && !passesTen(a, b);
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
      steps: [...pay, bothKnown(say(w.total(f(t)), bar(t, a))), yours(w.yoursTotal)],
      another: [
        point(say(w.start(f(largest)), jumps(stops, 0)), { on: "start" }),
        point(
          say(
            ones
              ? w.onwardOnes(f(little))
              : w.onward(f(little), stops.length > 2 ? plus(gaps(stops)) : undefined),
            jumps(stops, 0),
          ),
          { on: "far", text: `+${f(little)}` },
        ),
        ...(ones
          ? [say(box.jumps(little, stops.slice(1).map(f).join(", ")), jumps(stops))]
          : stops
              .slice(1)
              .map((x, i) => say(box.jump(f(x - stops[i]), f(x)), jumps(stops, i + 1)))),
        point(say(w.landed(f(t)), jumps(stops)), { on: "land" }),
        yours(w.yoursLine),
      ],
    };

  const c = paid - t;
  const up = countUpJumps(t, paid);
  const hops = gaps(up);
  const left = paid - a;
  /** Pay in parts: nobody takes 43 from 100 in one leap. */
  const payFor = (all: string, inParts: string, price: number, from: number) => {
    const sums = takeInParts(from, price);
    return bothKnown(
      say(
        sums.length > 1
          ? w.payParts(inParts, sums.slice(0, -1).join(", "), sums.at(-1)!)
          : w.payAll(all, sums[0]),
        bar(from, price),
      ),
    );
  };
  return {
    prompt: q.change(one, f(a), two, f(b), f(paid)),
    answer: f(c),
    steps: [
      ...pay,
      say(w.change(f(paid), f(t)), bar(paid, t)),
      say(w.count(f(t), f(paid)), openJumps(up, 0)),
      ...(hops.length > 1
        ? [
            say(box.more(hopsOf(up)), openJumps(up)),
            point(say(w.changeIs(`${plus(hops)} = ${f(c)}`, f(c)), openJumps(up)), {
              on: "span",
              text: f(c),
            }),
          ]
        : [say(w.changeOne(f(c)), openJumps(up))]),
      yours(w.yoursChange),
    ],
    another: [
      say(w.note(f(paid)), lines([tok(`R${f(paid)}`, "tens")])),
      payFor(w.first(f(a)), w.firstParts(f(a)), a, paid),
      payFor(w.second(f(b)), w.secondParts(f(b)), b, left),
      say(w.check(`${f(a)} + ${f(b)} + ${f(c)} = ${f(paid)}`, f(paid)), openJumps([0, a, t, paid])),
      yours(w.yoursNote),
    ],
  };
}
