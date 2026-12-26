/** Draft lesson: did the shape slide, flip or turn (Grades 5 to 7)? AI-written, AI-checked only. */
import { under } from "./under";
import { pick } from "../numbers";
import type { DoStep } from "./act";
import { disc, drawn, open, poly, text, upToLit, type Part, type P } from "./draw";
import type { HowTo, Setting } from "./kit";
import { askEither, show } from "./kit-3";
import { words5 } from "./kit-5";

export const MOVES = ["translation", "reflection", "rotation"] as const;
type Move = (typeof MOVES)[number];

/** A shape with a foot: turned or turned over, it looks different. Middle at (0, 0). */
const BOOT: P[] = [
  [-30, -36],
  [-6, -36],
  [-6, 12],
  [30, 12],
  [30, 36],
  [-30, 36],
];
const [LEFT, RIGHT, MID]: P[] = [
  [95, 80],
  [245, 80],
  [170, 155],
];
const put = (pts: P[], [x, y]: P): P[] => pts.map(([a, b]) => [a + x, b + y]);
const round = (pts: P[]): P[] =>
  pts.map(([a, b]) => [Math.round(a * 10) / 10, Math.round(b * 10) / 10]);

/** The shape on its way: `t` from 0 (start) to 1 (there). */
export function moved(move: Move, t: number): P[] {
  const start = put(BOOT, LEFT);
  if (move === "translation") return round(start.map(([x, y]) => [x + 150 * t, y]));
  if (move === "reflection")
    return round(start.map(([x, y]) => [170 + (x - 170) * (1 - 2 * t), y]));
  const a = (Math.PI / 2) * t;
  return round(
    start.map(([x, y]) => {
      const [dx, dy] = [x - MID[0], y - MID[1]];
      return [
        MID[0] + dx * Math.cos(a) - dy * Math.sin(a),
        MID[1] + dx * Math.sin(a) + dy * Math.cos(a),
      ];
    }),
  );
}

export function howToMoves(s: Setting): HowTo | null {
  const { rng, own, m } = s;
  const w = words5(s).moves;
  const others = MOVES.filter((x) => m.mq.moveName[x] !== own.answer);
  if (others.length !== 2) return null;
  const move = pick(rng, others);
  const name = m.mq.moveName[move];
  const [start, end] = [moved(move, 0), moved(move, 1)];
  const stops = move === "reflection" ? [0.36, 0.7, 1] : [1 / 3, 2 / 3, 1];
  const extra: Part[] =
    move === "reflection"
      ? [
          open(
            "fold",
            [
              [170, 14],
              [170, 150],
            ],
            { from: 1 },
          ),
        ]
      : move === "rotation"
        ? [disc("spot", MID, 7, { from: 1 })]
        : [];
  const pic = drawn(
    174,
    w.alt,
    [
      poly("a", start),
      poly("b", end),
      ...extra,
      ...stops.map((t, i) => poly("ring", moved(move, t), { from: i + 1, to: i + 1 })),
    ],
    {
      taps: [
        [Math.round(LEFT[0]), LEFT[1]],
        [170, move === "rotation" ? 50 : 80],
        [Math.round(RIGHT[0]), RIGHT[1]],
      ],
    },
  );
  const way = move === "translation" ? w.sameWay : w.otherWay;
  const steps: DoStep[] = [
    show(w.three, pic),
    under(
      show(
        way,
        pic,
        askEither(
          w.askSame,
          [w.yes, w.no],
          move === "translation" ? 0 : 1,
          move === "translation" ? w.lookSame : w.lookOther,
        ),
      ),
      way.split(". ")[0],
    ),
    ...(move === "translation"
      ? []
      : [
          show(
            move === "rotation" ? w.byTurning : w.byFlipping,
            pic,
            askEither(
              w.askHow,
              [w.turning, w.flipping],
              move === "rotation" ? 0 : 1,
              move === "rotation" ? w.notFlip : w.notTurn,
            ),
          ),
        ]),
    show(w.watch[move](name), upToLit(pic, 3), { tap: w.tapMove }),
    show(w.yours),
  ];

  // Tracing paper: slide it across first; if that does not fit, turn it; then turn it over.
  const tries: { pts: P[]; label: string }[] = [
    { pts: put(BOOT, RIGHT), label: w.slid },
    ...(move === "translation"
      ? []
      : [
          {
            pts: put(
              BOOT.map(([x, y]): P => [-y, x]),
              RIGHT,
            ),
            label: w.turned,
          },
        ]),
    ...(move === "reflection"
      ? [
          {
            pts: put(
              BOOT.map(([x, y]): P => [-x, y]),
              RIGHT,
            ),
            label: w.flipped,
          },
        ]
      : []),
  ];
  const n = tries.length;
  const paper = drawn(
    168,
    w.altPaper,
    [
      poly("a", start),
      poly("b", end),
      poly("ring", start, { to: 0 }),
      ...tries.flatMap(({ pts, label }, i): Part[] => [
        poly("ring", pts, { from: i + 1, to: i + 1 }),
        text([170, 152], label, 19, { from: i + 1, to: i + 1, ink: i === n - 1 ? "good" : "word" }),
      ]),
    ],
    { taps: tries.map((): P => [245, 80]) },
  );
  return {
    prompt: w.prompt,
    answer: name,
    steps,
    another: [
      show(w.paper, paper),
      show(w.fits[move], upToLit(paper, n), { tap: w.tapPaper }),
      show(w.so(name), upToLit(paper, n)),
      show(w.yoursPaper),
    ],
  };
}
