/**
 * Times tables, × and ÷ (Grades 2-5). First way: equal groups the child fills (or makes), then one
 * count for every group. Second way: the dots as an array turned a quarter turn, so 4 × 2 = 2 × 4,
 * and ÷ as the other side of ×. ATP 2023-24 Grade 2 p. 2 and 8 ("Multiply number 1 to 10 by 2 (link
 * to counting in 2s)"), Grade 3 p. 2 and 7; ATP 2026 Grade 4 and 5 p. 1 (inverse operations).
 */
import { pick } from "../numbers";
import type { Scene } from "../tutor";
import type { DoStep, Pic } from "./act";
import { f, lines, numbersIn, say, tok } from "./kit";
import type { HowTo, Setting } from "./kit";
import { drawn, filledIn, fresh, point, words2, yours } from "./kit-2";

export function howToTimes(s: Setting): HowTo | null {
  const w = words2(s).times;
  const asked = /^([\d\u00a0 ]+) ([×÷]) ([\d\u00a0 ]+) = □$/.exec(s.own.prompt);
  if (!asked) return null;
  const divide = asked[2] === "÷";
  const table = numbersIn(asked[3])[0];
  const mine = numbersIn(s.own.answer)[0];
  // The child's own two factors, and how big the sum is: 3 × 2 is 6 dots, 12 ÷ 4 is 12.
  const [first, second] = [numbersIn(asked[1])[0], table];
  const ownSize = divide ? first : first * second;
  const known = (s.params as { tables?: number[] } | null)?.tables ?? [];
  const tables = [...new Set([...known, 2, 5, 10])].filter((n) => n >= 2 && n <= 10);
  const multiples = (n: number, k: number) => Array.from({ length: k }, (_, i) => n * (i + 1));
  const every = tables
    .flatMap((u) => [2, 3, 4, ...(s.grade > 3 ? [5] : [])].map((k) => ({ u, k })))
    // Equal numbers look the same after the turn; the child's answer is not counted out loud.
    .filter(({ u, k }) => u !== k && !multiples(u, k).includes(mine) && k !== mine);
  // About as big as the child's own: up to twice as many dots, and never tiny.
  const near = every.filter(
    ({ u, k }) => u * k >= ownSize / 2 && u * k <= Math.max(10, ownSize * 2),
  );
  const same = near.filter((x) => x.u === table && x.k > 2);
  const closest = [...every].sort(
    (a, b) => Math.abs(a.u * a.k - ownSize) - Math.abs(b.u * b.k - ownSize),
  );
  // The child's own sum, once it is finished. Nothing times 0 can be put in groups.
  const ownSum = { u: table, k: divide ? mine : first };
  if (s.exact && (ownSum.u < 1 || ownSum.k < 1)) return null;
  const options = s.exact
    ? [ownSum]
    : same.length
      ? same
      : near.length
        ? near
        : closest.slice(0, 1);
  if (!options.length) return null;
  const picked = pick(s.rng, options);
  const { u, k } = picked;
  const all = u * k;
  const [groups, size, total] = [f(k), f(u), f(all)];
  const prompt = divide ? `${total} ÷ ${size} = □` : `${groups} × ${size} = □`;
  const answer = divide ? k : all;
  const runOf = (n: number) => Array.from({ length: all / n }, (_, i) => f(n * (i + 1))).join(", ");
  const rows = (r: number, c: number, first: "row" | "col"): Pic => ({
    kind: "dots",
    rows: r,
    cols: c,
    first,
  });
  const dots: Scene = { kind: "dots", rows: k, cols: u };
  const turned: Scene = { kind: "dots", rows: u, cols: k };
  const plates = (text: string, filled: number, more: { said?: number; total?: string } = {}) =>
    drawn(say(text, dots), { kind: "plates", count: k, size: u, filled, ...more });
  const array = (text: string): DoStep => drawn(say(text, dots), rows(k, u, "row"));
  const turn = (text: string): DoStep => drawn(say(text, turned), rows(u, k, "col"));

  if (divide) {
    const grouping = (text: string, made: number) =>
      drawn(say(text, { kind: "groups", total: all, size: u }), {
        kind: "grouping",
        total: all,
        size: u,
        made,
      });
    return {
      prompt,
      answer: f(answer),
      steps: [
        grouping(w.asks(total, size), 0),
        grouping(w.makeGroups(size), k),
        plates(w.howMany(groups, size), k, { total: groups }),
        filledIn(w.soDivide(groups, size, total), prompt, answer),
        yours(w.yoursDivide),
      ],
      another: [
        array(w.inRows(total, size)),
        point(turn(w.turnShare(size)), { on: "row", text: "?" }),
        point(fresh(turn(w.inOneRow(groups, size, total))), { on: "row", text: groups }),
        filledIn((s.grade <= 3 ? w.undo : w.inverse)(groups, size, total), prompt, answer),
        yours(w.yoursUndo),
      ],
    };
  }
  return {
    prompt,
    answer: f(answer),
    steps: [
      plates(w.means(groups, size), 0),
      plates(w.fill(groups, size), k),
      plates(w.count(size, runOf(u)), k, { said: k }),
      filledIn(w.last(groups, size, total), prompt, answer),
      yours(w.yoursGroups),
    ],
    another: [
      array(w.putRows(groups, size)),
      turn(w.turn(size, groups)),
      // Counted the other way too, unless the child's own answer would be said there.
      ...(!s.exact && multiples(k, u).includes(mine)
        ? []
        : [point(turn(w.countOther(groups, runOf(k))), { on: "rows", by: k })]),
      fresh(
        say(
          w.sameBoth(groups, size, total),
          lines(
            [tok(`${groups} × ${size} =`), tok(total, "answer")],
            [tok(`${size} × ${groups} =`), tok(total, "answer")],
          ),
        ),
      ),
      yours(w.yoursTurn),
    ],
  };
}
