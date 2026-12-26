/**
 * Add and subtract with counters in a place value table, the digits in columns under them (Grades 4
 * to 7). The child swaps ten counters for one in the next column, or opens one into ten, and sees
 * why a 1 moves. The digits are written in the same steps, so the columns are not a trick.
 */
import { placeShortOf } from "../place-names";
import type { DoStep } from "./act";
import { W, drawn, disc, open, text, type P, type Part } from "./draw";
import { cap, f, numbersIn, placeNames, type HowTo, type Setting } from "./kit";
import { ask, askEither, show } from "./kit-3";
import { digits, stepOn, words6 } from "./kit-6";

type Sum = { x: number; y: number; add: boolean; answer: number };
/** A counter: where it lies, and between which moments. */
type Counter = { place: number; slot: number; ink: Part["ink"]; from: number; to?: number };

const LEFT = 26;
const TOP = 34;
const ROWS_AT = 118;

export function withCounters(s: Setting, { x, y, add, answer }: Sum): DoStep[] {
  const w = words6(s).trade;
  const one = words6(s).one;
  const names = placeNames(s);
  const size = Math.max(...[x, y, answer].map((n) => String(n).length));
  const wide = (W - LEFT) / size;
  const middle = (i: number) => LEFT + wide * (size - 1 - i) + wide / 2;
  const gap = Math.min(18, (wide - 6) / 5);
  const at = (i: number, slot: number): P => [
    middle(i) + ((slot % 5) - 2) * gap,
    TOP + Math.floor(slot / 5) * 17 + (slot >= 10 ? 5 : 0),
  ];

  const [top, bottom] = [digits(x, size), digits(y, size)];
  const lies: Counter[] = [];
  const put = (place: number, slot: number, ink: Part["ink"], from = 0) =>
    lies.push({ place, slot, ink, from });
  top.forEach((d, i) => Array.from({ length: d }, (_, k) => put(i, k, "a")));
  if (add) bottom.forEach((d, i) => Array.from({ length: d }, (_, k) => put(i, 10 + k, "b")));
  const here = (place: number) =>
    lies.filter((c) => c.place === place && c.to === undefined).sort((a, b) => a.slot - b.slot);

  const parts: Part[] = [];
  const digitAt = (i: number, row: number): P => [middle(i), ROWS_AT + row * 25];
  /** The small number next to a digit: the new one, or what a place has after opening. */
  const small = (i: number, t: string, from: number) => {
    const old = parts.findLast(
      (p) => p.is === "text" && p.size === 17 && p.at[0] === middle(i) - 25,
    );
    if (old) old.to = from - 1;
    parts.push(text([middle(i) - 25, ROWS_AT - 2], t, 17, { ink: "lit", from }));
    // "8 9" reads as 89: the old digit is crossed out.
    if (!add && !old)
      parts.push(
        open(
          "lit",
          [
            [middle(i) - 9, ROWS_AT + 8],
            [middle(i) + 9, ROWS_AT - 10],
          ],
          { from },
        ),
      );
  };
  const write = (i: number, d: number, from: number) =>
    parts.push(text(digitAt(i, 2.15), String(d), 25, { ink: "good", from }));
  const pressed: P[] = [];

  let lit = 0;
  const next = (i: number) => {
    pressed[lit] = [middle(i), TOP + 26];
    lit += 1;
    return lit;
  };
  type Made = (go: ReturnType<typeof stepOn>) => DoStep;
  const steps: Made[] = [(go) => go(add ? w.addStart(f(x), f(y)) : w.takeStart(f(x), f(y)), 0)];
  const whole = w.so(`${f(x)} ${add ? "+" : "−"} ${f(y)} = ${f(answer)}`);
  const ending = (i: number, said: string) => (i === size - 1 ? `${said} ${whole}` : said);
  let asked = false;
  /** Nothing to swap or open: then the child decides just that, at the first place with work. */
  let plain: { at: number; question: Partial<DoStep> } | null = null;

  for (let i = 0; i < size; i++) {
    const place = cap(names[i]);
    if (add) {
      const fresh = lies.some((c) => c.place === i && c.ink === "c");
      const terms = [
        ...(i < String(x).length ? [top[i]] : []),
        ...(i < String(y).length ? [bottom[i]] : []),
        ...(fresh ? [1] : []),
      ];
      const sum = terms.reduce((a, b) => a + b, 0);
      const said = terms.length > 1 ? `${terms.join(" + ")} = ${sum}` : String(sum);
      const digit = sum % 10;
      if (sum < 10) {
        const now = next(i);
        write(i, digit, now);
        if (!plain && terms.length > 1)
          plain = {
            at: steps.length,
            question: askEither(w.askSwap(place, said), [w.yes, w.no], 1, w.onlyTen(String(sum))),
          };
        const words = ending(i, (fresh ? w.withNew : w.added)(place, said, String(digit)));
        steps.push((go) => go(words, now, { tap: w.tapAdd(names[i]) }));
        continue;
      }
      // Ten of them light up, go away, and are one in the next column.
      const before = lit;
      const shown = next(i);
      const ten = here(i).slice(0, 10);
      ten.forEach((c) => {
        c.to = shown - 1;
        lies.push({ ...c, ink: "spot", from: shown, to: shown });
      });
      const moved = next(i);
      put(i + 1, 19, "c", moved);
      small(i + 1, "1", moved);
      write(i, digit, moved);
      if (!asked) {
        asked = true;
        const question = ask(s.rng, w.askStay(said, names[i]), String(digit), [
          [String(sum), w.allStay(one[i], one[i + 1])],
          ["1", w.carryStays(one[i + 1])],
        ]);
        steps.push(
          (go) =>
            go(w.stay(String(digit), names[i], one[i + 1]), shown, {
              ...question,
              before: go("", before).draw,
            }),
          (go) =>
            go(w.swapped(names[i], one[i + 1], String(digit), names[i]), moved, {
              tap: w.tapSwap(names[i], one[i + 1]),
            }),
        );
      } else {
        const words = (fresh ? w.withNewSwap : w.addedSwap)(place, said, one[i + 1], String(digit));
        steps.push((go) => go(words, moved, { tap: w.tapSwap(names[i], one[i + 1]) }));
      }
      continue;
    }

    const need = bottom[i];
    let opening: ((sum: string) => string) | null = null;
    let tap = w.tapTake(String(need), need === 1 ? one[i] : names[i]);
    if (top[i] < need) {
      const have = top[i];
      const far = top.findIndex((d, k) => k > i && d > 0);
      if (!asked) {
        asked = true;
        const before = lit;
        const shown = next(i);
        // The one that will be opened lights up.
        const mark = here(far).at(-1)!;
        mark.to = shown - 1;
        lies.push({ ...mark, ink: "spot", from: shown, to: undefined });
        const question = askEither(
          w.askEnough(place, String(need)),
          [w.yes, w.no],
          1,
          w.count(names[i], String(have)),
        );
        steps.push((go) =>
          go(w.notEnough(String(have), String(need), one[far]), shown, {
            ...question,
            before: go("", before).draw,
          }),
        );
      }
      for (let k = far; k > i; k--) {
        const now = next(k);
        here(k).at(-1)!.to = now - 1;
        top[k] -= 1;
        top[k - 1] += 10;
        for (let n = 0; n < 10; n++) put(k - 1, 10 + n, "c", now);
        small(k, String(top[k]), now);
        small(k - 1, String(top[k - 1]), now);
      }
      tap = w.tapOpen(one[far]);
      opening = (sum) =>
        far === i + 1
          ? w.opened(one[far], names[i], sum)
          : far === i + 2
            ? w.openedZero(names[i + 1], one[far], one[i + 1], names[i], sum)
            : w.openedFar(one[far], sum);
    }
    if (!plain && !opening && need > 0)
      plain = {
        at: steps.length,
        question: askEither(
          w.askEnough(place, String(need)),
          [w.yes, w.no],
          0,
          w.seeEnough(names[i], String(top[i])),
        ),
      };
    const left = top[i] - need;
    const now = next(i);
    here(i)
      .slice(top[i] - need)
      .forEach((c) => {
        c.to = now - 1;
        lies.push({ ...c, ink: "pale", from: now, to: undefined });
      });
    // Nothing in front of the number: a first 0 is not written.
    if (left > 0 || i < String(answer).length) write(i, left, now);
    const sum = `${top[i]} − ${need} = ${left}`;
    const said = ending(
      i,
      opening
        ? opening(sum)
        : i < String(y).length
          ? w.took(place, sum)
          : w.nothing(place, String(left)),
    );
    steps.push((go) => go(said, now, need > 0 || opening ? { tap } : {}));
  }

  const short = placeShortOf(s.m);
  const numbers = (n: number, row: number): Part[] =>
    digits(n).map((d, i) => text(digitAt(i, row), String(d), 25));
  const frame: Part[] = [
    ...Array.from({ length: size }, (_, i) => text([middle(i), 11], short[i], 18, { ink: "soft" })),
    ...Array.from({ length: size + 1 }, (_, k) => {
      const across = LEFT + wide * k;
      return open("thin", [
        [across, 2],
        [across, ROWS_AT - 17],
      ]);
    }),
    open("thin", [
      [LEFT, 23],
      [W, 23],
    ]),
    ...numbers(x, 0),
    ...numbers(y, 1),
    text([13, ROWS_AT + 25], add ? "+" : "−", 25),
    open("line", [
      [LEFT - 6, ROWS_AT + 39],
      [W - 6, ROWS_AT + 39],
    ]),
  ];
  const d = drawn(
    188,
    w.alt(f(x), add ? "+" : "−", f(y)),
    [
      ...frame,
      ...lies.map((c) =>
        disc(c.ink, at(c.place, c.slot), Math.min(7, gap / 2 - 0.5), { from: c.from, to: c.to }),
      ),
      ...parts,
    ],
    { taps: pressed },
  );
  const go = stepOn(d);
  const made = steps.map((make) => make(go));
  if (!asked && plain) made[plain.at] = { ...made[plain.at], ...plain.question };
  return [...made, show(closing(s, add))];
}

/**
 * A way that jumps along a line, with one jump left to the child: where do we land? The wrong
 * answers are the jump the other way, and the same digit in another place.
 */
export function askLanding(s: Setting, steps: DoStep[]): DoStep[] {
  if (steps.some((x) => x.choose)) return steps;
  const v = words6(s).trade;
  const names = placeNames(s);
  const at = steps.findIndex((step, i) => {
    const [was, now] = [steps[i - 1]?.scene, step.scene];
    return (
      was?.kind === "jumps" &&
      now.kind === "jumps" &&
      now.shown === was.shown + 1 &&
      // The end of the line is known when we count up to it.
      !(now.shown === now.stops.length - 1 && !was.hideLast)
    );
  });
  if (at < 0) return steps;
  const now = steps[at].scene as Extract<DoStep["scene"], { kind: "jumps" }>;
  const [from, to] = [now.stops[now.shown - 1], now.stops[now.shown]];
  const far = Math.abs(to - from);
  const [sign, dir] = to > from ? ["+", 1] : ["−", -1];
  const p = String(far).length - 1;
  const d = far / 10 ** p;
  const other = from + dir * (p > 0 ? far / 10 : far * 10);
  const wrong: [string, string][] = [[f(from - dir * far), v.wrongWay]];
  if (other > 0 && Number.isInteger(d) && p < names.length)
    wrong.push([f(other), v.place(f(far), String(d), d === 1 ? words6(s).one[p] : names[p])]);
  const question = ask(s.rng, v.askLand(`${f(from)} ${sign} ${f(far)}`), f(to), wrong);
  return steps.map((x, i) => (i === at ? { ...x, ...question } : x));
}
/** The way with sticks: are there enough units to take away, or for a new ten? */
export function askSticks(s: Setting, steps: DoStep[], prompt: string): DoStep[] {
  const [x, y] = numbersIn(prompt);
  if (steps[0].scene.kind !== "visual" || steps.some((p) => p.choose)) return steps;
  if (Math.min(x, y) < 10 || y % 10 === 0) return steps;
  const v = words6(s).trade;
  const units = placeNames(s)[0];
  const [a, b] = [x % 10, y % 10];
  const question = prompt.includes("+")
    ? askEither(
        v.askTen(`${a} + ${b} = ${a + b}`, units),
        [v.yes, v.no],
        a + b >= 10 ? 0 : 1,
        v.tenNeeds(String(a + b)),
      )
    : askEither(
        v.askEnough(cap(units), String(b)),
        [v.yes, v.no],
        a >= b ? 0 : 1,
        a >= b ? v.seeEnough(units, String(a)) : v.count(units, String(a)),
      );
  return steps.map((p, i) => (i === 1 ? { ...p, ...question } : p));
}
/** Add and subtract from Grade 4: both ways leave something for the child to decide. */
export const deciding =
  (make: (s: Setting) => HowTo | null) =>
  (s: Setting): HowTo | null => {
    const x = make(s);
    if (!x || s.grade < 4) return x;
    const way = (steps: DoStep[]) => askSticks(s, askLanding(s, steps), x.prompt);
    return { ...x, steps: way(x.steps), another: way(x.another) };
  };

/** Back to the child's own sum: only what that sum needs. */
function closing(s: Setting, add: boolean): string {
  const w = words6(s).trade;
  const [a, b] = numbersIn(s.own.prompt);
  const size = String(Math.max(a, b)).length;
  const [p, q] = [digits(a, size), digits(b, size)];
  if (!p.some((d, i) => (add ? d + q[i] >= 10 : d < q[i]))) return w.yoursPlain;
  return add ? w.yoursAdd : w.yoursTake;
}
