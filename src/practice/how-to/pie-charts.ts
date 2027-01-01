/**
 * Draft lessons for a pie chart (Grades 4 to 7): "40 learners chose their favourite sport. How many
 * chose soccer?" The example is about coming to school. First way: what is one part worth, and how
 * many parts are there? Second way: the parts in one row, counted on, and a check that all the
 * colours together give the total. AI-written, AI-checked only.
 */
import { formatNumber as f, pick, randomInt } from "../numbers";
import { box, count, drawn, slice, text, type Ink, type P, type Part } from "./draw";
import { upTo, type HowTo, type Setting } from "./kit";
import { ask, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words14 } from "./kit-14";

/** How many parts every colour has: never all the same, and no colour with one child's answer. */
const SPLITS: Record<number, number[][]> = {
  4: [
    [2, 1, 1],
    [3, 1],
  ],
  5: [
    [2, 1, 2],
    [3, 2],
  ],
  6: [
    [3, 1, 2],
    [2, 4],
  ],
  8: [
    [3, 4, 1],
    [5, 1, 2],
  ],
  10: [
    [5, 3, 2],
    [3, 1, 6],
  ],
};
const INKS: Ink[] = ["a", "b", "c"];

export function howToPieChart(s: Setting): HowTo | null {
  const { parts = [], maxTotal = 40 } = s.params as { parts?: number[]; maxTotal?: number };
  // In quarters an answer of 2, 3 or 4 is always in the picture: then six parts instead.
  const small = Number(s.own.answer) < 5;
  const n = pick(s.rng, [small ? 6 : 4, ...parts.filter((x) => x > 4 && x in SPLITS)]);
  const split = pick(s.rng, SPLITS[n]);
  const u = randomInt(s.rng, 2, Math.min(9, Math.floor(maxTotal / n)));
  const asked = pick(
    s.rng,
    split.map((_, i) => i).filter((i) => split[i] > 1),
  );
  const k = split[asked];
  const w = words14(s).pie;
  const total = n * u;
  const label = w.labels[asked];
  const colour = split.flatMap((many, i) => upTo(1, many).map(() => i));
  const from = colour.indexOf(asked);
  const one = `${f(total)} ÷ ${f(n)} = ${f(u)}`;
  const found = `${f(k)} × ${f(u)} = ${f(k * u)}`;

  const c: P = [92, 92];
  const inPart = (i: number): P => {
    const a = (2 * Math.PI * (i + 0.5)) / n - Math.PI / 2;
    return [Math.round(c[0] + 58 * Math.cos(a)), Math.round(c[1] + 58 * Math.sin(a))];
  };
  /** A whole colour as one path, so that no cuts are seen yet. */
  const sector = (i: number): Part => {
    const start = colour.indexOf(i);
    const p = (q: number): P => {
      const a = (2 * Math.PI * q) / n - Math.PI / 2;
      return [
        Math.round((c[0] + 84 * Math.cos(a)) * 10) / 10,
        Math.round((c[1] + 84 * Math.sin(a)) * 10) / 10,
      ];
    };
    const [[x1, y1], [x2, y2]] = [p(start), p(start + split[i])];
    return {
      is: "path",
      ink: INKS[i],
      d: `M${c[0]},${c[1]} L${x1},${y1} A84,84 0 ${split[i] > n / 2 ? 1 : 0} 1 ${x2},${y2} Z`,
      to: 0,
    };
  };
  const pie = stepOn(
    drawn(
      184,
      w.alt(f(n)),
      [
        ...split.map((_, i) => sector(i)),
        ...colour.map((i, at) => slice(INKS[i], c, 84, at, n, { from: 1 })),
        ...colour.flatMap((_, at): Part[] => [
          count(inPart(at), at + 1, { from: 1, to: 1 }),
          text(inPart(at), f(u), 20, { from: 2 }),
        ]),
        ...split.flatMap((_, i): Part[] => [
          box(INKS[i], 194, 20 + i * 34, 22, 22),
          text([268, 31 + i * 34], w.labels[i], 18),
        ]),
        text([262, 138], one, 18, { from: 2 }),
        ...upTo(from, from + k - 1).map((at) => slice("glow", c, 84, at, n, { from: 3 })),
        ...upTo(from, from + k - 1).map((at) => text(inPart(at), f(u), 20, { from: 3 })),
        text([262, 166], found, 20, { from: 3, ink: "good" }),
      ],
      { taps: [c, c, inPart(from)] },
    ),
  );

  const cell = 324 / n;
  const x = (at: number) => 8 + at * cell;
  const jumps = upTo(1, k).map((i) => i * u);
  const sums = split.map((many) => f(many * u)).join(" + ") + ` = ${f(total)}`;
  const bar = stepOn(
    drawn(
      136,
      w.altBar(f(n)),
      [
        ...colour.flatMap((i, at): Part[] => [
          box(INKS[i], x(at), 34, cell, 40),
          text([x(at) + cell / 2, 54], f(u), 18),
        ]),
        ...split.map((many, i) =>
          text([x(colour.indexOf(i) + many / 2), 18], w.labels[i], cell * many < 60 ? 13 : 16),
        ),
        ...jumps.map((sum, i) =>
          text([x(from + i + 1) - cell / 2, 90], f(sum), 18, {
            from: i + 1,
            ...(i === k - 1 ? { ink: "good" as const } : {}),
          }),
        ),
        text([170, 120], sums, 20, { from: k + 1 }),
      ],
      { taps: upTo(0, k).map((i): P => [x(from + Math.min(i, k - 1) + 0.5), 54]) },
    ),
  );
  return {
    prompt: w.prompt(f(total), label),
    answer: f(k * u),
    steps: [
      pie(w.whole(f(total)), 0),
      pie(w.parts(f(n)), 1, { tap: w.tapCut }),
      pie(w.one(one, f(u)), 2, {
        ...ask(s.rng, w.askOne, `${f(total)} ÷ ${f(n)}`, [
          [`${f(total)} ÷ ${f(split.length)}`, w.colours(f(split.length))],
          [`${f(total)} × ${f(n)}`, w.notTimes],
        ]),
      }),
      pie(w.some(label, f(k), found), 3, { tap: w.tapPart(label) }),
      show(w.yours),
    ],
    another: [
      bar(w.bar(one, f(u)), 0),
      bar(w.jumps(label, jumps.map(f).join(", ")), k, { tap: w.tapJump }),
      bar(w.check(sums), k + 1, {
        ...ask(s.rng, w.askAll, f(total), [[f(n), w.thoseParts]]),
      }),
      show(w.yoursBar),
    ],
  };
}
