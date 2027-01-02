/**
 * Draft lessons about a box. Volume (Grades 4 to 7): layers from the bottom up, then flat slices
 * next to each other in which no cube is hidden. Surface area (Grade 7): three pairs of faces, then
 * a strip round the sides with the top and the bottom on their own. AI-written, AI-checked only.
 *
 * CAPS: "Capacity / Volume" (Intermediate Phase Mathematics, Measurement) and "Surface area and
 * volume of 3D objects" (Senior Phase Mathematics, Measurement 4.2).
 */
import { randomInt } from "../numbers";
import { W, box, drawn, path, poly, text, type Ink, type P, type Part } from "./draw";
import { f, numbersIn, search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { ask, askEither, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words10 } from "./kit-10";
import { under } from "./under";

type When = { from?: number; to?: number };
type Size = { l: number; w: number; h: number };

const times = (...ns: number[]) => ns.map(f).join(" × ");
const plus = (ns: number[]) => ns.map(f).join(" + ");

// ---------- The box as the questions draw it ----------

/** One face with the lines between its cubes: along `u` and along `v`. */
function face(ink: Ink, at: P, u: P, v: P, [nu, nv]: [number, number], when: When = {}): Part {
  const p = (a: number, b: number) =>
    [at[0] + (u[0] * a) / nu + (v[0] * b) / nv, at[1] + (u[1] * a) / nu + (v[1] * b) / nv]
      .map((x) => Math.round(x * 10) / 10)
      .join(",");
  const lines = [
    ...upTo(1, nu - 1).flatMap((a) => (nu > 1 ? [`M${p(a, 0)} L${p(a, nv)}`] : [])),
    ...upTo(1, nv - 1).flatMap((b) => (nv > 1 ? [`M${p(0, b)} L${p(nu, b)}`] : [])),
  ];
  return path(
    ink,
    [`M${p(0, 0)} L${p(nu, 0)} L${p(nu, nv)} L${p(0, nv)} Z`, ...lines].join(" "),
    when,
  );
}

/** Where the box stands: (x, y) is the bottom left corner of its front; `s` is one centimetre. */
function boxAt({ l, w, h }: Size, middleX: number, floor: number, wide: number, high: number) {
  const s = Math.min(34, wide / (l + w / 2), high / (h + w / 2));
  const [L, H, d] = [l * s, h * s, (w * s) / 2];
  const x = middleX - (L + d) / 2;
  /** The layers from `low` to `top`: front, right side and top, with or without cubes. */
  const block = (low: number, top: number, inks: [Ink, Ink, Ink], cubes: boolean, when: When) => {
    const n = (a: number, b: number): [number, number] => (cubes ? [a, b] : [1, 1]);
    const [y0, y1] = [floor - low * s, floor - top * s];
    return [
      face(inks[0], [x, y1], [L, 0], [0, y0 - y1], n(l, top - low), when),
      face(inks[1], [x + L, y1], [d, -d], [0, y0 - y1], n(w, top - low), when),
      face(inks[2], [x, y1], [L, 0], [d, -d], n(l, w), when),
    ];
  };
  const edges = (when: When = {}): Part[] => [
    poly("hidden", pts([x, floor - H], [L, 0], [0, H]), when),
    poly("hidden", pts([x + d, floor - H - d], [L, 0], [0, H]), when),
    ...[
      [x, floor],
      [x + L, floor],
      [x, floor - H],
      [x + L, floor - H],
    ].map(([a, b]) => path("hidden", `M${a},${b} l${d},${-d}`, when)),
  ];
  /** The faces that nobody sees from here: at the back, on the left and underneath. */
  const behind = (inks: [Ink, Ink, Ink], when: When = {}): Part[] => [
    face(inks[0], [x + d, floor - H - d], [L, 0], [0, H], [1, 1], when),
    face(inks[1], [x, floor - H], [d, -d], [0, H], [1, 1], when),
    face(inks[2], [x, floor], [L, 0], [d, -d], [1, 1], when),
  ];
  const labels = (when: When = {}): Part[] => [
    text([x + L / 2, floor + 14], `${f(l)} cm`, 17, when),
    text([x + L + d / 2 + 24, floor - d / 2 + 10], `${f(w)} cm`, 17, when),
    text([x + L + d + 28, floor - d - H / 2], `${f(h)} cm`, 17, when),
  ];
  return { s, x, L, H, d, block, behind, edges, labels };
}
const pts = ([x, y]: P, [a, b]: P, [c, e]: P): P[] => [
  [x, y],
  [x + a, y + b],
  [x + a + c, y + b + e],
  [x + c, y + e],
];
const FACE = ["c", "c", "c"] as [Ink, Ink, Ink];

// ---------- Volume ----------

export function howToVolume(s: Setting): HowTo | null {
  const w10 = words10(s).box;
  const { mq } = s.m;
  // Counting cubes, or three measurements in centimetres.
  const cubes = s.own.prompt === mq.volumeCubes;
  const own = cubes ? [] : numbersIn(s.own.prompt.replace(/cm³.*/, "")).slice(0, 3);
  const ownSize = () => {
    const box = s.own.visual?.kind === "cuboid" ? s.own.visual : null;
    return box && { l: box.l, w: box.w, h: box.h };
  };
  const size = ownOr(s, ownSize, (): Size | null => {
    const l = randomInt(s.rng, cubes ? 2 : 4, cubes ? 5 : 8);
    const w = randomInt(s.rng, 2, 4);
    const h = randomInt(s.rng, 2, cubes ? 4 : 5);
    // Three different measurements, so that every number in the lesson has its own place.
    return new Set([l, w, h]).size === 3 && ![l, w, h].every((x, i) => x === own[i])
      ? { l, w, h }
      : null;
  });
  if (!size) return null;
  const { l, w, h } = size;
  const [layer, slice, all] = [l * w, l * h, l * w * h];
  // The unit belongs to the sum under the picture too.
  const [filled, sliced] = [times(h, layer), times(w, slice)].map(
    (sum) => `${sum} = ${f(all)}${cubes ? "" : " cm³"}`,
  );

  const at = boxAt(size, cubes ? W / 2 : W / 2 - 22, 168, 230, 146);
  // Cubes that are too small to count.
  if (at.s < 8) return null;
  const labels = cubes ? [] : at.labels();
  const go = stepOn(
    drawn(
      188,
      w10.altLayers,
      [
        ...at.edges(),
        // The next layer covers the top of the one under it.
        ...upTo(1, h).flatMap((k) => at.block(k - 1, k, FACE, true, { from: k })),
        ...labels,
      ],
      {
        taps: upTo(0, h - 1).map((k): P => [
          at.x + (at.L + at.d) / 2,
          168 - (k + 0.5) * at.s - at.d / 2,
        ]),
      },
    ),
  );

  // The slices: one behind the other in the box, flat and next to each other on the table.
  const rows = w > 2 && l > 4 ? 2 : 1;
  const perRow = Math.ceil(w / rows);
  const c = Math.min(26, (W - 12 * perRow) / (l * perRow), (184 / rows - 12) / h);
  const place = (k: number): P => {
    const row = Math.floor(k / perRow);
    const inRow = row === rows - 1 ? w - perRow * (rows - 1) : perRow;
    const wide = inRow * l * c + (inRow - 1) * 12;
    return [
      (W - wide) / 2 + (k % perRow) * (l * c + 12),
      94 - (rows * h * c + (rows - 1) * 12) / 2 + row * (h * c + 12),
    ];
  };
  const cut = stepOn(
    drawn(
      188,
      w10.altSlices,
      [
        ...at.block(0, h, FACE, true, { to: 1 }),
        // The front slice, one cube thick.
        ...frontSlice(at, size),
        ...upTo(0, w - 1).map((k) =>
          face("c", place(k), [l * c, 0], [0, h * c], [l, h], { from: k + 2 }),
        ),
      ],
      {
        taps: [
          [at.x + at.L / 2, 168 - at.H / 2],
          [at.x + at.L / 2, 168 - at.H / 2],
          ...upTo(1, w - 1).map((k): P => [place(k)[0] + (l * c) / 2, place(k)[1] + (h * c) / 2]),
        ],
      },
    ),
  );
  return {
    prompt: cubes ? w10.promptCubes : mq.volumeBox(f(l), f(w), f(h)),
    answer: f(all),
    steps: [
      go(cubes ? w10.fill : w10.fillCm, 0),
      go(w10.bottom, 1, { tap: w10.tapBottom }),
      go(w10.rows(f(w), f(l), `${times(w, l)} = ${f(layer)}`), 1, {
        ...ask(s.rng, w10.askLayer, f(layer), [
          [f(l + w), w10.added(plus([l, w]), f(w), f(l))],
          [f(l), w10.oneRow],
        ]),
        before: go("", 1).draw,
      }),
      go(w10.layers(f(h), f(layer)), h, { tap: w10.tapLayer }),
      under(
        go(w10.total(filled), h, {
          ...ask(s.rng, w10.askAll, f(all), [
            [f(layer + h), w10.layersAdded(f(layer))],
            [f((h - 1) * layer), w10.fewLayers(f(h - 1))],
          ]),
          before: go("", h).draw,
        }),
        filled,
      ),
      show(w10.yoursLayers),
    ],
    another:
      w > 6
        ? []
        : [
            cut(w10.slices, 0),
            cut(w10.hidden, 1, {
              ...askEither(w10.askSee, [w10.yes, w10.no], 1, w10.lookBehind),
              before: cut("", 0).draw,
            }),
            cut(w10.flat(f(w), `${times(h, l)} = ${f(slice)}`), w + 1, { tap: w10.tapSlice }),
            under(
              cut(w10.same(sliced), w + 1, {
                ...ask(s.rng, w10.askSum, times(w, slice), [
                  [plus([w, slice]), w10.slicesAdded(f(slice))],
                  [times(w - 1, slice), w10.countSlices],
                ]),
                before: cut("", w + 1).draw,
              }),
              sliced,
            ),
            show(w10.yoursSlices),
          ],
  };
}

/** The part of the box that comes off first, lit up. */
function frontSlice(at: ReturnType<typeof boxAt>, { l, w, h }: Size): Part[] {
  const [x, y, thick] = [at.x, 168 - at.H, at.d / w];
  const only = { from: 1, to: 1 };
  return [
    face("glow", [x, y], [at.L, 0], [0, at.H], [l, h], only),
    face("glow", [x + at.L, y], [thick, -thick], [0, at.H], [1, h], only),
    face("glow", [x, y], [at.L, 0], [thick, -thick], [l, 1], only),
  ];
}

// ---------- Surface area ----------

export function howToSurface(s: Setting): HowTo | null {
  const w10 = words10(s).box;
  const { mq } = s.m;
  const own = numbersIn(s.own.prompt.replace(/cm².*/, "")).slice(0, 3);
  // A cube has six equal faces: then the example is a cube too.
  const cube = new Set(own).size === 1;
  const ownSize = () => (own.length === 3 ? { l: own[0], w: own[1], h: own[2] } : null);
  const size = ownOr(s, ownSize, (): Size | null => {
    const l = randomInt(s.rng, 2, 9);
    const w = cube ? l : randomInt(s.rng, 2, 5);
    const h = cube ? l : randomInt(s.rng, 2, 6);
    const half = l * w + l * h + w * h;
    const volume = l * w * h;
    if (own.join() === [l, w, h].join() || volume === half || volume === 2 * half) return null;
    return cube || new Set([l, w, h]).size === 3 ? { l, w, h } : null;
  });
  if (!size) return null;
  const { l, w, h } = size;
  const areas = [l * h, w * h, l * w];
  const half = areas.reduce((a, b) => a + b, 0);
  const all = 2 * half;
  const INKS: [Ink, Ink, Ink] = ["a", "b", "c"];

  // The box, then each kind of face twice: the second one half behind the first.
  const at = boxAt(size, W / 2 - 22, 150, 200, 124);
  const flat: [number, number][] = [
    [l, h],
    [w, h],
    [l, w],
  ];
  const c = Math.min(...flat.map(([a, b]) => Math.min(76 / a, 96 / b)));
  const pair = (i: number): Part[] => {
    const [a, b] = [flat[i][0] * c, flat[i][1] * c];
    const [x, y] = [W / 2 + (i - 1) * 112, 76];
    const when = { from: i + 2 };
    return [
      box(INKS[i], x - a / 2 + 9, y - b / 2 - 9, a, b, when),
      box(INKS[i], x - a / 2 - 9, y - b / 2 + 9, a, b, when),
      text([x, 146], `${times(...flat[i])} = ${f(areas[i])}`, 18, when),
      text([x, 166], [w10.frontBack, w10.leftRight, w10.topBottom][i], 13, {
        ...when,
        ink: "soft",
      }),
    ];
  };
  const go = stepOn(
    drawn(
      176,
      w10.altBox,
      [
        ...at.block(0, h, INKS, false, { to: 0 }),
        // Seen through: the three faces at the back, in the colours of the ones in front.
        ...at.behind(INKS, { from: 1, to: 1 }),
        ...at.edges({ from: 1, to: 1 }),
        ...at.labels({ to: 1 }),
        ...[0, 1, 2].flatMap(pair),
      ],
      {
        taps: [
          [W / 2, 90],
          [at.x + (at.L + at.d) / 2, 150 - (at.H + at.d) / 2],
          [W / 2, 76],
          [W / 2 + 112, 76],
        ],
      },
    ),
  );

  // The strip: front, side, back, side; the top and the bottom come later.
  const long = 2 * (l + w);
  const k = Math.min(20, 316 / long, 62 / h, 62 / w);
  const strip = [l, w, l, w];
  const left = (i: number) =>
    W / 2 - (long * k) / 2 + strip.slice(0, i).reduce((a, b) => a + b, 0) * k;
  const top = 26;
  const lids = (i: number): Part[] => {
    const x = W / 2 + (i ? 14 : -14 - l * k);
    return [
      box("c", x, 118, l * k, w * k, { from: 6 }),
      text([x + (l * k) / 2, 118 + (w * k) / 2], f(l * w), 17, { from: 6 }),
    ];
  };
  const round = stepOn(
    drawn(
      190,
      w10.altStrip,
      [
        ...at.block(0, h, ["a", "b", "pale"], false, { to: 0 }),
        ...at.labels({ to: 0 }),
        ...strip.flatMap((n, i) => [
          box(i % 2 ? "b" : "a", left(i), top, n * k, h * k, { from: i + 1 }),
          text([left(i) + (n * k) / 2, top - 13], f(n), 17, { from: i + 1 }),
        ]),
        text([W / 2, top + h * k + 16], `${times(long, h)} = ${f(long * h)}`, 18, { from: 5 }),
        ...lids(0),
        ...lids(1),
      ],
      {
        taps: [
          [at.x + at.L / 2, 150 - at.H / 2],
          ...strip.map((n, i): P => [left(i) + (n * k) / 2, top + (h * k) / 2]).slice(1),
        ],
      },
    ),
  );
  const one = `${plus(areas)} = ${f(half)}`;
  const stripArea = `${times(long, h)} = ${f(long * h)}`;
  return {
    prompt: mq.surfaceArea(f(l), f(w), f(h)),
    answer: f(all),
    steps: [
      go(w10.paper, 0),
      go(w10.behind, 1, {
        ...askEither(w10.askFaces, [w10.yes, w10.no], 1, w10.lookFaces),
        before: go("", 0).draw,
      }),
      go(cube ? w10.cubePairs(`${times(l, l)} = ${f(l * l)}`) : w10.pairs, 4, { tap: w10.tapPair }),
      go(
        cube
          ? w10.sixTimes(`${times(6, l * l)} = ${f(all)} cm²`)
          : w10.twice(`${times(2, half)} = ${f(all)} cm²`),
        4,
        {
          ...ask(s.rng, cube ? w10.askSix(f(l * l)) : w10.askTwice(one), f(all), [
            [f(half), w10.onlyThree],
            [f(l * w * h), w10.inside(times(l, w, h))],
          ]),
          before: go("", 4).draw,
        },
      ),
      show(cube ? w10.yoursCube : w10.yoursPairs),
    ],
    another: [
      round(w10.wrap, 0),
      round(w10.unrolled(`${plus(strip)} = ${f(long)}`), 4, { tap: w10.tapUnroll }),
      round(w10.stripArea(f(h), `${stripArea} cm²`), 5, {
        ...ask(s.rng, w10.askStrip(f(long)), times(long, h), [
          [plus([long, h]), w10.stripAdded],
          ...(cube
            ? [[times(4, h), w10.stripCount] as [string, string]]
            : [[times(long, l), w10.stripHigh(f(l))] as [string, string]]),
        ]),
        before: round("", 4).draw,
      }),
      round(w10.lids(f(l * w), `${plus([long * h, l * w, l * w])} = ${f(all)} cm²`), 6, {
        ...ask(s.rng, w10.askBare, w10.bothLids, [
          [w10.onlyTop, w10.lookUnder],
          [w10.nothing, w10.onlyRound],
        ]),
        before: round("", 5).draw,
      }),
      show(w10.yoursStrip),
    ],
  };
}
