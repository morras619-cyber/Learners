/**
 * Draft lessons for "A triangle has sides of 5 cm, 5 cm, 3 cm. What kind of triangle is it?" and the
 * same for angles (Grade 7). First way: compare the sides, or look at the biggest angle. Second way:
 * what the names say, or why only one angle can be 90° or bigger. All three names are always shown,
 * so the example does not point at the child's own one. AI-written, AI-checked only.
 *
 * CAPS Senior Phase Mathematics, Geometry 3.1 (Grade 7): equilateral, isosceles and right-angled
 * triangles, sorted by their sides and angles. The ATP row of the question gives its own page.
 */
import { formatNumber as f, pick, randomInt, shuffle } from "../numbers";
import { along, arrow, drawn, middle, open, outward, poly, text, type P, type Part } from "./draw";
import { cap, upTo, type HowTo, type Setting } from "./kit";
import { ask, askEither, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words13 } from "./kit-13";

const r1 = (x: number) => Math.round(x * 10) / 10;
/** The name without the word "triangle": "Isosceles", "Gelykbenig" (alone it loses its -e). */
const short = (name: string) => cap(name.split(" ")[0].replace(/(sydig|benig|hoekig)e$/, "$1"));
/** On a button: a long Afrikaans name may break only where the word itself is joined. */
const onButton = (name: string) => short(name).replace(/(gelyk)(?=sydig)/i, "$1\u00AD");

/** A triangle from its three sides, as wide and high as the box round `mid` lets it be. */
function fromSides([a, b, c]: number[], mid: P, w: number, h: number): P[] {
  const x = (a * a + c * c - b * b) / (2 * a);
  const tall = Math.sqrt(c * c - x * x);
  const by = Math.min(w / a, h / tall);
  const at = (px: number, py: number): P => [
    r1(mid[0] + (px - a / 2) * by),
    r1(mid[1] + (tall / 2 - py) * by),
  ];
  return [at(0, 0), at(a, 0), at(x, tall)];
}
/** From its angles: the sides are as long as the sines of the angles across. */
const fromAngles = ([left, right, top]: number[], mid: P, w: number, h: number) =>
  fromSides(
    [top, left, right].map((deg) => Math.sin((deg * Math.PI) / 180)),
    mid,
    w,
    h,
  );
/** A small line across the middle of a side: sides with it are the same length. */
function tick(a: P, b: P, when: { from?: number }): Part {
  const [x, y] = along(a, b, 0.5);
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, ny] = [((a[1] - b[1]) / long) * 9, ((b[0] - a[0]) / long) * 9];
  return open(
    "ring",
    [
      [r1(x - nx), r1(y - ny)],
      [r1(x + nx), r1(y + ny)],
    ],
    when,
  );
}
const sidesOf = ([a, b, c]: P[]): [P, P][] => [
  [a, b],
  [b, c],
  [c, a],
];

export function howToTriangleType(s: Setting): HowTo | null {
  return /°/.test(s.own.prompt) ? byAngles(s) : bySides(s);
}

function bySides(s: Setting): HowTo | null {
  const { mq } = s.m;
  const names = [
    mq.shapeName.equilateralTriangle,
    mq.shapeName.isoscelesTriangle,
    mq.shapeName.scaleneTriangle,
  ];
  const kind = pick(
    s.rng,
    [0, 1, 2].filter((k) => names[k] !== s.own.answer),
  );
  const w = words13(s).triangle;
  const a = randomInt(s.rng, 4, 8);
  const b = a + randomInt(s.rng, 1, 3);
  const sides = [
    [a, a, a],
    [a, b, b],
    [a, b, b + 1],
  ][kind];
  const said = shuffle(s.rng, sides).map((n) => `${f(n)} cm`);
  const sizes = `${said[0]}, ${said[1]}, ${said[2]}`;
  const pts = fromSides(sides, [170, 78], 200, 104);
  const c = middle(pts);
  const same = [[0, 1, 2], [1, 2], []][kind];
  const one = stepOn(
    drawn(
      166,
      w.alt,
      [
        poly("shape", pts),
        ...sidesOf(pts).flatMap(([p, q], i): Part[] => [
          text(outward(along(p, q, 0.5), c, i ? 36 : 22), `${f(sides[i])} cm`, 18),
          ...(same.includes(i) ? [tick(p, q, { from: 1 })] : []),
        ]),
      ],
      { taps: [c] },
    ),
  );
  const three = stepOn(
    drawn(
      136,
      w.altNames,
      [
        [5, 5, 5],
        [4, 6, 6],
        [7, 5, 4],
      ].flatMap((xs, i): Part[] => {
        const at: P = [58 + i * 112, 54];
        const mini = fromSides(xs, at, 84, 74);
        const when = i ? { from: i } : {};
        return [
          poly("shape", mini, when),
          ...sidesOf(mini).flatMap(([p, q], j) =>
            [[0, 1, 2], [1, 2], []][i].includes(j) ? [tick(p, q, when)] : [],
          ),
          text([at[0], 122], short(names[i]), 15, when),
        ];
      }),
      { taps: upTo(0, 2).map((i): P => [58 + Math.min(i + 1, 2) * 112, 54]) },
    ),
  );
  const rule = mq.triangleSideRule[kind].split(":")[0] + ".";
  const words = [w.three, w.two, w.none];
  return {
    prompt: mq.triangleSides(sizes),
    answer: names[kind],
    steps: [
      one(w.look, 0),
      one(w.called(rule, names[kind]), 0, {
        ...ask(
          s.rng,
          w.askSame,
          words[kind],
          words.filter((_, i) => i !== kind).map((x): [string, string] => [x, w.compare]),
        ),
      }),
      ...(kind < 2 ? [one(w.marked, 1, { tap: w.tapSame })] : [one(w.noMarks, 0)]),
      show(w.yours),
    ],
    another: [
      three(w.names, 0),
      three(w.meaning(short(names[0]), short(names[1]), short(names[2])), 2, { tap: w.tapNext }),
      three(w.called(rule, names[kind]), 2, {
        ...ask(
          s.rng,
          w.askName(sizes),
          onButton(names[kind]),
          [0, 1, 2]
            // Three equal sides are also "at least two": then "isosceles" is not a wrong choice.
            .filter((i) => i !== kind && !(kind === 0 && i === 1))
            .map((i): [string, string] => [onButton(names[i]), w.thatSays(w.says[i])]),
        ),
      }),
      show(w.yoursNames),
    ],
  };
}

function byAngles(s: Setting): HowTo | null {
  const { mq } = s.m;
  const kinds = ["acute", "right", "obtuse"] as const;
  const names = kinds.map((k) => mq.triangleByAngle[k]);
  const kind = pick(
    s.rng,
    [0, 1, 2].filter((k) => names[k] !== s.own.answer),
  );
  const w = words13(s).triangle;
  const big = [10 * randomInt(s.rng, 7, 8), 90, 10 * randomInt(s.rng, 10, 13)][kind];
  const rest = 180 - big;
  const other =
    5 * randomInt(s.rng, Math.max(4, Math.ceil((rest - big + 5) / 5)), Math.floor(rest / 10));
  const third = rest - other;
  // One biggest angle, and three different ones: "which one do we look at?" has one answer.
  if (other === third || Math.max(other, third) >= big) return null;
  const angles = shuffle(s.rng, [big, other, third]);
  const deg = (n: number) => `${f(n)}°`;
  const pts = fromAngles(angles, [170, 80], 220, 100);
  const c = middle(pts);
  const spots = pts.map((p): P => {
    const [x, y] = outward(p, c, 20);
    return [Math.min(312, Math.max(28, x)), y];
  });
  const one = stepOn(
    drawn(
      166,
      w.altAngles,
      [
        poly("shape", pts),
        ...angles.map((n, i) => text(spots[i], deg(n), 19)),
        ...angles.flatMap((n, i) =>
          n === big ? [text(spots[i], deg(n), 19, { from: 1, ink: "lit" })] : [],
        ),
      ],
      { taps: [c] },
    ),
  );
  const three = stepOn(
    drawn(
      146,
      w.altNames,
      [
        [60, 50, 70],
        [90, 40, 50],
        [120, 35, 25],
      ].flatMap((xs, i): Part[] => {
        const at: P = [58 + i * 112, 46];
        const when = { from: i + 1 };
        return [
          poly("shape", fromAngles(xs, at, 88, 66), when),
          text([at[0], 104], ["< 90°", "90°", "> 90°"][i], 19, { ...when, ink: "lit" }),
          text([at[0], 132], short(names[i]), 15, when),
        ];
      }),
      { taps: upTo(0, 2).map((i): P => [58 + i * 112, 46]) },
    ),
  );
  const square = stepOn(
    drawn(
      120,
      w.altAngles,
      [
        open("line", [
          [100, 14],
          [100, 100],
          [240, 100],
          [240, 14],
        ]),
        text([124, 80], "90°", 18),
        text([216, 80], "90°", 18),
        // The two sides go on and on next to each other: no third corner.
        ...[100, 240].map((x) =>
          arrow(
            [
              [x, 60],
              [x, 6],
            ],
            { from: 1 },
          ),
        ),
      ],
      {},
    ),
  );
  const rule = mq.triangleAngleRule[kinds[kind]].split(":")[0] + ".";
  const biggest = deg(big);
  const small = angles.filter((n) => n !== big).map(deg);
  return {
    prompt: mq.triangleAngles(angles.map(deg).join(", ")),
    answer: names[kind],
    steps: [
      one(w.biggest, 1, {
        before: one("", 0).draw,
        ...ask(
          s.rng,
          w.askBiggest,
          biggest,
          small.map((x): [string, string] => [x, w.notBiggest]),
        ),
      }),
      one(w.called(rule, names[kind]), 1, {
        ...ask(
          s.rng,
          w.askSize(biggest),
          w.sizes[kind],
          w.sizes.filter((_, i) => i !== kind).map((x): [string, string] => [x, w.corner]),
        ),
      }),
      show(w.yoursAngles),
    ],
    another: [
      square(w.sum, 0),
      square(w.only, 1, { ...askEither(w.askTwo, [w.yes, w.no], 1, w.full) }),
      three(w.kinds(short(names[0]), short(names[1]), short(names[2])), 3, { tap: w.tapNext }),
      three(w.called(rule, names[kind]), 3, {
        ...ask(
          s.rng,
          w.askName(angles.map(deg).join(", ")),
          short(names[kind]),
          [0, 1, 2]
            .filter((i) => i !== kind)
            .map((i): [string, string] => [short(names[i]), w.thatSays(w.saysAngle[i])]),
        ),
      }),
      show(w.yoursKinds),
    ],
  };
}
