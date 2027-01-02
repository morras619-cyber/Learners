/**
 * Draft lesson: what is a digit worth (Grades 2 to 4)? First way: blocks (or counters from 1 000)
 * above every digit, counted in tens or hundreds. Second way: number cards pulled apart.
 * AI-written, AI-checked only.
 *
 * CAPS: "Place value ... decompose two-digit numbers into multiples of 10 and ones/units" and
 * "flard cards" (Foundation Phase Mathematics, Numbers 1.5).
 */
import { randomInt, shuffle } from "../numbers";
import { W, box, count, drawn, text, type P, type Part } from "./draw";
import { f, numbersIn, placeNames, ownOr, upTo, type HowTo, type Setting } from "./kit";
import { ask, show } from "./kit-3";
import { digits, stepOn } from "./kit-6";
import { words7 } from "./kit-7";
import { concluded } from "./under";

export function howToPlaceValue(s: Setting): HowTo | null {
  const own = numbersIn(s.own.prompt).at(-1) ?? 0;
  const worth = numbersIn(s.own.answer)[0];
  const place = String(worth).length - 1;
  const size = String(own).length;
  if (!worth || size < 2 || size > 4) return null;
  /** The child's own number; "the 4 in 44" could be either of them. */
  const ownNumber = () => {
    const d = Math.floor(own / 10 ** place) % 10;
    return d * 10 ** place === worth && digits(own).filter((x) => x === d).length === 1
      ? own
      : null;
  };
  const n = ownOr(s, ownNumber, () => {
    // Every digit once, no zeros; few enough to count.
    const all = shuffle(s.rng, upTo(1, 9)).slice(0, size);
    all[place] = randomInt(s.rng, 2, 5);
    const x = all.reduce((sum, d, i) => sum + d * 10 ** i, 0);
    // In Grade 2 the numbers stay small: at most a few tens.
    const small = own < 100 && own >= 10 ? x < Math.max(60, own + 20) : true;
    return new Set(all).size === size && small && x !== own && all[place] * 10 ** place !== worth
      ? x
      : null;
  });
  if (n === null) return null;
  const w = words7(s).place;
  const names = placeNames(s);
  const all = digits(n);
  const d = all[place];
  const unit = 10 ** place;
  const value = d * unit;
  const wide = (W - 10) / size;
  const middle = (p: number) => W / 2 + ((size - 1) / 2 - p) * wide;
  const big = size === 4;
  /** Where the k-th thing of a place lies. */
  const at = (p: number, k: number): P => {
    const [across, dx, dy] = big
      ? [2, 37, 22]
      : p === 1
        ? [9, 11, 0]
        : p === 0
          ? [3, 17, 17]
          : [3, 31, 31];
    const inRow = Math.min(across, all[p]);
    return [
      middle(p) + ((k % across) - (inRow - 1) / 2) * dx,
      (big ? 39 : p === 1 ? 74 : p === 0 ? 46 : 52) + Math.floor(k / across) * dy,
    ];
  };
  const thing = (p: number, k: number): Part[] => {
    const [x, y] = at(p, k);
    if (big)
      return [
        box(p % 2 ? "b" : "a", x - 17.5, y - 10, 35, 20),
        text([x, y], f(10 ** p).replace(/\D/g, ""), 13),
      ];
    if (p === 0) return [box("c", x - 7, y - 7, 14, 14)];
    if (p === 1) return [box("a", x - 4, y - 38, 8, 76)];
    return [box("b", x - 14, y - 14, 28, 28)];
  };
  const base = 164;
  const parts: Part[] = [
    ...all.flatMap((digit, p) => [
      box("pale", middle(p) - wide / 2 + 2, 26, wide - 4, 114),
      text([middle(p), 12], names[p], size > 3 ? 14 : 17, { ink: "soft" }),
      ...upTo(0, digit - 1).flatMap((k) => thing(p, k)),
      text([middle(p), base], f(digit), 32),
    ]),
    box("ring", middle(place) - wide / 2 + 2, 26, wide - 4, 158, { from: 1 }),
    ...upTo(1, d).map((k) => {
      const [x, y] = at(place, k - 1);
      return count([x, big || place !== 1 ? y : y + (k % 2 ? -24 : 24)], k, { from: k + 1 });
    }),
  ];
  const go = stepOn(
    drawn(188, w.alt(f(n)), parts, {
      taps: [[middle(place), base], ...upTo(1, d).map((k): P => at(place, k - 1))],
    }),
  );
  const steps = [
    go(w.build(f(n)), 0),
    go(w.stands(f(d), names[place]), 1, {
      ...ask(
        s.rng,
        w.askColumn(f(d)),
        names[place],
        shuffle(
          s.rng,
          names.slice(0, size).filter((_, p) => p !== place),
        )
          .slice(0, 2)
          .map((name): [string, string] => [name, w.look]),
      ),
      before: go("", 0).draw,
    }),
    go(
      w.counted(
        upTo(1, d)
          .map((k) => f(k * unit))
          .join(", "),
      ),
      d + 1,
      { tap: w.tapCount },
    ),
    concluded(go(w.worth(f(d), f(n), f(value)), d + 1)),
    show(w.yours),
  ];

  // The cards: 40 and 7 lie on top of each other as 47, then under each other.
  const cw = 34;
  const cards = [...all.keys()].reverse();
  const right = W / 2 + (size * cw) / 2;
  const card = (p: number, x: number, y: number, when: { from?: number; to?: number }): Part[] => [
    box(p % 2 ? "a" : "b", x - (p + 1) * cw, y - 21, (p + 1) * cw, 42, when),
    ...digits(all[p] * 10 ** p).map((digit, i) =>
      text([x - (i + 0.5) * cw, y], f(digit), 30, when),
    ),
  ];
  const pulled = drawn(
    size * 50 + 12,
    w.altCards(f(n)),
    [
      ...cards.flatMap((p) => card(p, right, (size * 50 + 12) / 2, { to: 0 })),
      ...cards.flatMap((p, i) => card(p, right, 30 + i * 50, { from: 1 })),
      box(
        "ring",
        right - (place + 1) * cw - 5,
        30 + cards.indexOf(place) * 50 - 25,
        (place + 1) * cw + 10,
        50,
        { from: 2 },
      ),
    ],
    { taps: [[W / 2, (size * 50 + 12) / 2]] },
  );
  const pull = stepOn(pulled);
  const sum = `${f(n)} = ${cards.map((p) => f(all[p] * 10 ** p)).join(" + ")}`;
  const others = cards
    .filter((p) => p !== place)
    .slice(0, 1)
    .map((p): [string, string] => [f(all[p] * 10 ** p), w.otherCard]);
  return {
    prompt: s.m.q.placeValue(f(d), f(n)),
    answer: f(value),
    steps,
    another: [
      pull(w.cards(f(n)), 0),
      pull(w.pulled(sum), 1, { tap: w.tapPull }),
      pull(w.card(f(d), f(value)), 2, {
        ...ask(s.rng, w.askCard(f(d)), f(value), [
          ...others,
          ...(place > 0 ? [[f(d), w.onlyDigit] as [string, string]] : []),
        ]),
        before: pull("", 1).draw,
      }),
      concluded(pull(w.worth(f(d), f(n), f(value)), 2)),
      show(w.yoursCards),
    ],
  };
}
