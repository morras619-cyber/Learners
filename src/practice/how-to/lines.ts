/**
 * Draft lesson: what are these lines called (Grade 7)? A line, a ray or a line segment: first the
 * two sides, then what a ruler can measure. Parallel or perpendicular: first whether they meet and
 * the corner of a sheet of paper, then a pencil that slides or turns. All the names are always
 * said, so the lesson does not point at the child's own. AI-written, AI-checked only.
 *
 * CAPS: "3.3 Geometry of straight lines" (Senior Phase Mathematics, p. 51), and the 2026 plan for
 * Grade 7, term 3.
 */
import { isSegment } from "@/i18n/kabv-terms";
import { pick } from "../numbers";
import type { DoStep } from "./act";
import { W, arrow, disc, drawn, open, poly, ringBox, text, type P, type Part } from "./draw";
import { upTo, type HowTo, type Setting } from "./kit";
import { ask, askEither, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words10 } from "./kit-10";

/** First, second, third: they stay in that order. */
const orderly = (question: string, right: string, wrong: [string, string][]) => ({
  choose: {
    question,
    options: [{ text: right }, ...wrong.map(([text, tip]) => ({ text, tip }))],
    right: 0,
  },
});
const ONE = ["segment", "ray", "line"] as const;
type One = (typeof ONE)[number];
type When = { from?: number; to?: number };

export function howToLines(s: Setting): HowTo | null {
  const names = s.m.mq.lineName;
  const one = isSegment(s.own.answer) ? "segment" : ONE.find((k) => names[k] === s.own.answer);
  if (one) return ofOne(s, one);
  return [names.parallel, names.perpendicular].includes(s.own.answer) ? ofPairs(s) : null;
}

// ---------- A line, a ray or a line segment ----------

/** From `a` to `b`. A segment stops at both, a ray only at `a`, a line at neither. */
const drawOne = (kind: One, a: P, b: P, when: When = {}): Part[] => {
  const mid: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const side = (end: P, stops: boolean): Part[] =>
    stops
      ? [open("line", [mid, end], when), disc("spot", end, 7, when)]
      : [arrow([mid, end], { ...when, ink: "line" })];
  return [...side(a, kind !== "line"), ...side(b, kind === "segment")];
};

function ofOne(s: Setting, own: One): HowTo {
  const w = words10(s).lines;
  const names = s.m.mq.lineName;
  const kind = pick(
    s.rng,
    ONE.filter((k) => k !== own),
  );
  // A slope, and a ray to either side: how it lies on the page does not matter.
  const [left, right]: [P, P] = pick(s.rng, [
    [
      [84, 64],
      [256, 40],
    ],
    [
      [84, 40],
      [256, 64],
    ],
  ]);
  const [a, b] = pick(s.rng, [
    [left, right],
    [right, left],
  ]);
  const past = (from: P, to: P): P => [
    to[0] + (to[0] - from[0]) * 0.36,
    to[1] + (to[1] - from[1]) * 0.36,
  ];
  const stops: P[] = kind === "segment" ? [a, b] : kind === "ray" ? [a] : [];
  const on: [P, P][] =
    kind === "line"
      ? [
          [b, a],
          [a, b],
        ]
      : kind === "ray"
        ? [[a, b]]
        : [];
  const row = (i: number) => 116 + i * 34;
  const go = stepOn(
    drawn(204, w.altOne, [
      ...drawOne(kind, a, b),
      ...stops.map((p) => disc("ring", p, 14, { from: 1 })),
      ...on.map(([p, q]) => open("fold", [q, past(p, q)], { from: 1 })),
      ...ONE.flatMap((k, i): Part[] => [
        ...drawOne(k, [30, row(i)], [140, row(i)], { from: 2 }),
        text([244, row(i) + 1], names[k], 20, { from: 2 }),
      ]),
      ringBox(10, row(ONE.indexOf(kind)) - 16, W - 20, 32, { from: 3 }),
    ]),
  );
  const sides = [w.neither, w.one, w.both];
  const count = on.length;
  const three = [names.segment, names.ray, names.line] as const;

  const line = (i: number) => 24 + i * 50;
  const draw = stepOn(
    drawn(
      172,
      w.altThree,
      [
        ...ONE.flatMap((k, i): Part[] => [
          ...drawOne(k, [30, line(i)], [180, line(i)], { from: i }),
          text([266, line(i) + 1], names[k], 20, { from: i }),
        ]),
        // The ruler under the only one that has two ends.
        open(
          "thin",
          [
            [30, 36],
            [180, 36],
            [180, 52],
            [30, 52],
            [30, 36],
          ],
          { from: 3 },
        ),
        ...upTo(1, 9).map((k) =>
          open(
            "thin",
            [
              [30 + k * 15, 36],
              [30 + k * 15, k % 5 ? 42 : 46],
            ],
            { from: 3 },
          ),
        ),
      ],
      {
        taps: [
          [180, line(1)],
          [105, line(2)],
        ],
      },
    ),
  );
  return {
    prompt: w.promptOne,
    answer: names[kind],
    steps: [
      go(w.look, 0),
      go(w.goesOn[kind], 1, {
        ...ask(
          s.rng,
          w.askSides,
          sides[count],
          sides.filter((_, i) => i !== count).map((x): [string, string] => [x, w.lookSides]),
        ),
        before: go("", 0).draw,
      }),
      go(w.names(...three), 2),
      go(w.so(names[kind]), 3, {
        ...ask(
          s.rng,
          w.askName,
          names[kind],
          ONE.filter((k) => k !== kind).map((k): [string, string] => [
            names[k],
            s.m.mq.lineRule[k],
          ]),
        ),
        before: go("", 2).draw,
      }),
      show(w.yoursOne),
    ],
    another: [
      draw(w.draw(names.segment), 0),
      draw(w.goOn(names.ray, names.line), 2, { tap: w.tapOn }),
      draw(w.measured(names.segment), 3, {
        ...orderly(w.askRuler, w.first, [
          [w.second, w.noEnd],
          [w.third, w.noEnd],
        ]),
        before: draw("", 2).draw,
      }),
      show(w.yoursRuler),
    ],
  };
}

// ---------- Parallel or perpendicular ----------

const r1 = (x: number) => Math.round(x * 10) / 10;
/** A point `by` from `c` in the direction `deg`. */
const from = ([x, y]: P, by: number, deg: number): P => [
  r1(x + by * Math.cos((deg * Math.PI) / 180)),
  r1(y - by * Math.sin((deg * Math.PI) / 180)),
];
const through = (c: P, half: number, deg: number): [P, P] => [
  from(c, -half, deg),
  from(c, half, deg),
];
const GAP = 22;

function ofPairs(s: Setting): HowTo {
  const w = words10(s).lines;
  const { parallel, perpendicular } = s.m.mq.lineName;
  const tilt = pick(s.rng, [15, 25, 35, -15, -25, -35]);
  const never = pick(s.rng, [0, 1] as const);
  const letters = ["A", "B"];
  const [p, q] = [letters[never], letters[1 - never]];
  const centre = (i: number): P => [85 + i * 170, 94];
  /** The two lines of a pair, as a middle and a direction. */
  const pair = (i: number): [P, number][] =>
    i === never
      ? [
          [from(centre(i), GAP, tilt + 90), tilt],
          [from(centre(i), -GAP, tilt + 90), tilt],
        ]
      : [
          [centre(i), tilt],
          [centre(i), tilt + 90],
        ];
  const base = [0, 1].flatMap((i): Part[] => [
    ...pair(i).map(([c, deg]) => open("line", through(c, 46, deg))),
    text([centre(i)[0], 13], w.pair(letters[i]), 18),
  ]);
  const longer = [0, 1].flatMap((i) =>
    pair(i).flatMap(([c, deg]): Part[] => [
      open("fold", [from(c, 46, deg), from(c, 62, deg)], { from: 1 }),
      open("fold", [from(c, -46, deg), from(c, -62, deg)], { from: 1 }),
    ]),
  );
  // Equally far apart, wherever we look.
  const gaps = [-30, 30].map((k) =>
    open("lit", through(from(centre(never), k, tilt), GAP - 5, tilt + 90), { from: 1 }),
  );
  const paperAt = (c: P, deg: number, when: When = {}) =>
    poly(
      "glow",
      [c, from(c, 34, deg), from(from(c, 34, deg), 34, deg + 90), from(c, 34, deg + 90)],
      when,
    );
  const cross = centre(1 - never);
  const go = stepOn(
    drawn(176, w.altPairs, [paperAt(cross, tilt, { from: 2 }), ...base, ...longer, ...gaps], {
      taps: [cross, from(from(cross, 17, tilt), 17, tilt + 90)],
    }),
  );
  const lean = 55;
  const mid: P = [W / 2, 84];
  const slanted = stepOn(
    drawn(168, w.altSlant, [
      paperAt(mid, tilt),
      open("line", through(mid, 76, tilt)),
      open("line", through(mid, 76, tilt + lean)),
    ]),
  );

  /** The pencil lies on the first line, and then on the second. */
  const pencil = (i: number, when: When, line: 0 | 1): Part => {
    const [c, deg] = pair(i)[line];
    return open("lit", through(c, 34, deg), when);
  };
  const names = [0, 1].map((i) => (i === never ? parallel : perpendicular));
  const move = stepOn(
    drawn(176, w.altPencil, [
      ...base,
      ...[0, 1].flatMap((i) => [pencil(i, { from: 0, to: i }, 0), pencil(i, { from: i + 1 }, 1)]),
    ]),
  );
  const moved = (i: number): DoStep =>
    move(i === never ? w.slid(parallel) : w.turned(perpendicular), i + 1, {
      ...askEither(w.askMove(letters[i]), [w.slide, w.turn], i === never ? 0 : 1, w.lookWay),
      before: move("", i).draw,
    });
  return {
    prompt: w.promptPairs,
    answer: w.answerPairs(names[0], names[1]),
    steps: [
      go(w.two, 0),
      go(w.never(p, parallel), 1, {
        ...askEither(w.askNever, [w.pair("A"), w.pair("B")], never, w.crosses(q)),
        before: go("", 0).draw,
      }),
      go(w.fits(q, perpendicular), 2, { tap: w.tapPaper }),
      slanted(w.slant, 0, {
        ...askEither(w.askSlant(perpendicular), [w.yes, w.no], 1, w.lookPaper),
        before: slanted("", 0).draw,
      }),
      show(w.yoursPairs),
    ],
    another: [move(w.pencil, 0), moved(0), moved(1), show(w.yoursPencil)],
  };
}
