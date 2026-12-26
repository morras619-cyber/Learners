/**
 * Times tables, × and ÷ (Grades 2-5). First way: equal groups the child fills (or makes), then one
 * count for every group. Second way: the dots as an array turned a quarter turn, so 4 × 2 = 2 × 4,
 * and ÷ as the other side of ×. ATP 2023-24 Grade 2 p. 2 and 8 ("Multiply number 1 to 10 by 2 (link
 * to counting in 2s)"), Grade 3 p. 2 and 7; ATP 2026 Grade 4 and 5 p. 1 (inverse operations).
 */
import { pick, randomInt } from "../numbers";
import type { Scene } from "../tutor";
import type { DoStep, Pic } from "./act";
import { f, lines, numbersIn, say, search, tok } from "./kit";
import type { HowTo, Setting } from "./kit";
import { drawn, filledIn, fresh, point, words2, yours } from "./kit-2";

export function howToTimes(s: Setting): HowTo | null {
  const w = words2(s).times;
  const asked = /^([\d\u00a0 ]+) ([×÷]) ([\d\u00a0 ]+) = □$/.exec(s.own.prompt);
  if (!asked) return null;
  const divide = asked[2] === "÷";
  const table = numbersIn(asked[3])[0];
  const mine = numbersIn(s.own.answer)[0];
  const most = s.grade <= 3 ? 4 : 5;
  const free = (u: number, k: number) =>
    // Equal numbers would look the same after the turn; the child's answer is nowhere to be seen.
    u !== k &&
    ![...Array.from({ length: Math.max(u, k) }, (_, i) => [u * (i + 1), k * (i + 1)]).flat()]
      .filter((n) => n <= u * k)
      .includes(mine);
  const from = (sizes: number[]) =>
    search(() => {
      const [u, k] = [pick(s.rng, sizes), randomInt(s.rng, 3, most)];
      return free(u, k) ? { u, k } : null;
    });
  // The child's own table first; where that would show the answer, another easy one.
  const picked =
    (table >= 2 && table <= 10 ? from([table]) : null) ?? from([5, 10, 2]) ?? from([3, 4, 2]);
  if (!picked) return null;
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
      point(turn(w.countOther(groups, runOf(k))), { on: "rows", by: k }),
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
