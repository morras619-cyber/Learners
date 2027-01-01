/**
 * Draft lessons for "How many sticks (or dots) are in stage 7?" (Grades 4 to 7). The example is
 * another pattern than the child's: another shape in sticks, or rows of dots that are not square.
 * First way: see what each stage adds and go on. Second way: a rule from the parts (sticks), or the
 * steps between the stages (dots). AI-written, AI-checked only.
 */
import { formatNumber as f, pick, randomInt } from "../numbers";
import { box, disc, drawn, open, text, type P, type Part } from "./draw";
import { upTo, type HowTo, type Setting } from "./kit";
import { ask, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words14 } from "./kit-14";

type Shape = "squares" | "triangles" | "hexagons";
/** Sticks that come with every new shape: one side is there already. */
const NEW: Record<Shape, number> = { squares: 3, triangles: 2, hexagons: 5 };

export function howToGrowing(s: Setting): HowTo | null {
  const visual = s.own.visual;
  if (visual?.kind !== "stickPattern") return null;
  return visual.pattern === "dotSquares"
    ? dots(s)
    : sticks(
        s,
        pick(
          s.rng,
          (["squares", "triangles", "hexagons"] as const).filter((x) => x !== visual.pattern),
        ),
      );
}

type When = { from?: number; to?: number };
const HALF = Math.sqrt(3) / 2;
/** How far the next shape is, and how wide and high one shape is, for sides of `u`. */
const size = (shape: Shape, u: number) =>
  ({
    squares: { step: u, wide: u, high: u },
    triangles: { step: u / 2, wide: u, high: u * HALF },
    hexagons: { step: u * 2 * HALF, wide: u * 2 * HALF, high: u * 2 },
  })[shape];

/** Shape `i` of a row, without the side it shares; the first one starts with that side. */
function sidesOfOne(shape: Shape, u: number, [x0, y]: P, i: number): { first: P[]; more: P[] } {
  const x = x0 + i * size(shape, u).step;
  if (shape === "squares")
    return {
      first: [
        [x, y],
        [x, y + u],
      ],
      more: [
        [x, y],
        [x + u, y],
        [x + u, y + u],
        [x, y + u],
      ],
    };
  if (shape === "triangles") {
    const [near, far] = i % 2 ? [y, y + u * HALF] : [y + u * HALF, y];
    return {
      first: [
        [x, near],
        [x + u / 2, far],
      ],
      more: [
        [x + u / 2, far],
        [x + u, near],
        [x, near],
      ],
    };
  }
  const w = u * HALF;
  return {
    first: [
      [x, y + u / 2],
      [x, y + u * 1.5],
    ],
    more: [
      [x, y + u / 2],
      [x + w, y],
      [x + 2 * w, y + u / 2],
      [x + 2 * w, y + u * 1.5],
      [x + w, y + 2 * u],
      [x, y + u * 1.5],
    ],
  };
}

function sticks(s: Setting, shape: Shape): HowTo {
  const w = words14(s).growing;
  const { one, many } = w.shape[shape];
  const k = NEW[shape];
  const n = randomInt(s.rng, 5, 6);
  const at = (stage: number) => k * stage + 1;

  // Three stages on top; under them the numbers of sticks, stage by stage.
  const u = shape === "hexagons" ? 16 : shape === "triangles" ? 34 : 26;
  const { step, wide, high } = size(shape, u);
  const width = (stage: number) => (stage - 1) * step + wide;
  const gap = (340 - width(1) - width(2) - width(3)) / 4;
  const left = (stage: number) =>
    gap * stage + [1, 2].filter((x) => x < stage).reduce((sum, x) => sum + width(x), 0);
  const cell = 320 / n;
  const mid = (i: number) => 10 + cell * (i - 0.5);
  const stages = stepOn(
    drawn(
      146,
      w.altStages,
      [
        ...[1, 2, 3].flatMap((stage) =>
          upTo(0, stage - 1).flatMap((i): Part[] => {
            const { first, more } = sidesOfOne(shape, u, [left(stage), 24 - high / 2 + 8], i);
            return [...(i ? [] : [open("line", first)]), open("line", more)];
          }),
        ),
        ...[1, 2, 3].map((stage) =>
          text([left(stage) + width(stage) / 2, 58], f(stage), 16, { ink: "soft" }),
        ),
        // What is new in stage 3 lights up when it is asked.
        open("lit", sidesOfOne(shape, u, [left(3), 24 - high / 2 + 8], 2).more, { from: 4, to: 4 }),
        ...upTo(1, n).flatMap((i): Part[] => [
          text([mid(i), 92], f(i), 16, { ink: "soft" }),
          box("pale", mid(i) - cell / 2 + 3, 104, cell - 6, 36),
          text([mid(i), 122], f(at(i)), 20, {
            from: i <= 3 ? i : i + 1,
            ...(i === n ? { ink: "good" as const } : {}),
          }),
        ]),
      ],
      { taps: [1, 2, 3, 3, ...upTo(4, n)].map((i): P => [mid(i), 122]) },
    ),
  );

  // The whole stage in one row, with the first stick apart.
  const big = Math.min(
    shape === "hexagons" ? 24 : 46,
    320 / (size(shape, 1).step * (n - 1) + size(shape, 1).wide),
  );
  const start: P = [(340 - size(shape, big).step * (n - 1) - size(shape, big).wide) / 2, 12];
  const sum = `${f(n)} × ${f(k)} + 1`;
  const row = stepOn(
    drawn(
      132,
      w.altRow(f(n)),
      upTo(0, n - 1)
        .flatMap((i): Part[] => {
          const { first, more } = sidesOfOne(shape, big, start, i);
          return [
            open("line", more, { to: 0 }),
            open(i % 2 ? "ring" : "outline", more, { from: 1 }),
            ...(i ? [] : [open("line", first, { to: 0 }), open("band", first, { from: 1 })]),
          ];
        })
        .concat(
          text(
            [170, 84],
            `1 + ${upTo(1, n)
              .map(() => f(k))
              .join(" + ")}`,
            19,
            { from: 1 },
          ),
          text([170, 114], `${sum} = ${f(at(n))}`, 22, { from: 2, ink: "good" }),
        ),
      { taps: [[170, 34]] },
    ),
  );
  const list = upTo(4, n)
    .map((i) => `${f(at(i - 1))} + ${f(k)} = ${f(at(i))}`)
    .join(", ");
  return {
    prompt: w.prompt(many, f(n)),
    answer: f(at(n)),
    steps: [
      stages(w.look, 0),
      stages(w.counted([1, 2, 3].map((i) => f(at(i))).join(", ")), 3, { tap: w.tapCount }),
      stages(w.more(f(k)), 4, {
        ...ask(s.rng, w.askMore(one), f(k), [
          [f(k + 1), w.shared(one)],
          [f(k - 1), w.notClosed(one)],
        ]),
      }),
      stages(w.goOn(list, f(n), f(at(n))), n + 1, { tap: w.tapGrow }),
      show(w.yours),
    ],
    another: [
      row(w.rule, 0),
      row(w.parts(f(k), one), 1, { tap: w.tapRule }),
      row(w.total(`${sum} = ${f(at(n))}`, f(n)), 2, {
        ...ask(s.rng, w.askSum(f(n)), sum, [
          [`${f(n)} × ${f(k + 1)}`, w.twice],
          [`${f(n)} + ${f(k)} + 1`, w.once(one)],
        ]),
      }),
      show(w.yoursRule),
    ],
  };
}

function dots(s: Setting): HowTo {
  const w = words14(s).growing;
  const n = randomInt(s.rng, 4, 6);
  const at = (stage: number) => stage * (stage + 1);
  const u = 16;
  const field = (stage: number, [x, y]: P, when: When = {}, gap = u): Part[] =>
    upTo(0, stage - 1).flatMap((r) =>
      upTo(0, stage).map((c) => disc("a", [x + c * gap, y + r * gap], gap * 0.38, when)),
    );
  const stages = stepOn(
    drawn(
      150,
      w.altStages,
      [
        ...[30, 110, 222].flatMap((x, i) => [
          ...field(i + 1, [x, 20], { to: 1 }),
          text([x + ((i + 1) * u) / 2, 84], f(i + 1), 16, { ink: "soft", to: 1 }),
          text([x + ((i + 1) * u) / 2, 112], f(at(i + 1)), 20, { from: 1, to: 1 }),
        ]),
        ...field(n, [170 - (n * 18) / 2, 14], { from: 2 }, 18),
        text([170, 134], `${f(n)} × ${f(n + 1)} = ${f(at(n))}`, 22, { from: 2, ink: "good" }),
      ],
      { taps: [[170, 50]] },
    ),
  );
  const cell = 340 / n;
  const mid = (i: number) => cell * (i - 0.5);
  const steps = stepOn(
    drawn(
      112,
      w.altSteps,
      [
        ...upTo(1, n).flatMap((i): Part[] => [
          text([mid(i), 96], f(i), 16, { ink: "soft" }),
          text([mid(i), 66], f(at(i)), 22, {
            from: i <= 3 ? 0 : i,
            ...(i === n ? { ink: "good" as const } : {}),
          }),
        ]),
        ...upTo(1, n - 1).map((i) =>
          text([cell * i, 24], `+ ${f(2 * (i + 1))}`, 18, { from: i, ink: "lit" }),
        ),
        ...upTo(1, n - 1).map((i) =>
          open(
            "thin",
            [
              [mid(i) + 8, 50],
              [cell * i, 38],
              [mid(i + 1) - 8, 50],
            ],
            { from: i },
          ),
        ),
      ],
      { taps: upTo(1, n).map((i): P => [cell * Math.min(i, n - 1), 30]) },
    ),
  );
  const list = upTo(4, n)
    .map((i) => `${f(at(i - 1))} + ${f(2 * i)} = ${f(at(i))}`)
    .join(", ");
  return {
    prompt: w.dotsPrompt(f(n)),
    answer: f(at(n)),
    steps: [
      stages(w.dotsLook, 0),
      stages(w.dotsCounted(f(2), f(6), f(12)), 1, { tap: w.tapCount }),
      stages(w.dotsTotal(f(n), f(n), f(n + 1), `${f(n)} × ${f(n + 1)} = ${f(at(n))}`), 2, {
        ...ask(s.rng, w.askRows(f(n)), w.rows(f(n), f(n + 1)), [
          [w.rows(f(n), f(n)), w.oneLonger],
          [w.rows(f(3), f(4)), w.thatIsThree],
        ]),
      }),
      show(w.yoursDots),
    ],
    another: [
      steps(w.steps, 0),
      steps(w.added(f(4), f(6)), 2, { tap: w.tapSteps }),
      steps(w.stepsOn(list, f(n), f(at(n))), n, {
        ...ask(s.rng, w.askStep, f(8), [
          [f(6), w.stepBefore],
          [f(12), w.allDots],
        ]),
      }),
      show(w.yoursSteps),
    ],
  };
}
