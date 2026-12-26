/**
 * Draft lessons for 3-D objects: their name, and how many faces, edges and vertices they have.
 * See index.ts: AI-written, AI-checked only.
 */
import { formatNumber as f, pick } from "../numbers";
import { SOLIDS, type SolidName } from "../visuals";
import type { DoStep } from "./act";
import { drawn, outward, path, upToLit, type Drawn, type Part, type P } from "./draw";
import {
  cornersOf,
  edgeMiddle,
  endParts,
  faceMiddle,
  isFlat,
  SOLID,
  SOLID_HIGH as H,
  movePart,
  solidParts,
  type Flat,
} from "./figures";
import { upTo, type HowTo, type Setting } from "./kit";
import { arrow, ask, askEither, count, disc, open, poly, show, words3 } from "./kit-3";
import { under } from "./under";

const solidsIn = (s: Setting): SolidName[] => {
  const list = (s.params as { solids?: SolidName[] } | null)?.solids;
  return list?.length ? list : [...SOLIDS];
};

// ---------- What is it called? ----------

/** Standing up these slide; on their side they roll. A ball always rolls. */
const ROLLS: SolidName[] = ["cylinder", "cone"];

/**
 * A push from the left: the object slides over the table. A cylinder and a cone are then laid down,
 * and roll. Where it was before stays as a dashed shape.
 */
function pushed(solid: SolidName, alt: string): Drawn {
  const floor = 172;
  const at = (x: number, when: { from?: number; to?: number }, gone = false) =>
    solidParts(solid).map((p) => ({
      ...movePart(p, 0.55, x, floor),
      ...when,
      ...(gone ? { ink: "hidden" as const } : {}),
    }));
  // A cylinder lies with its round end towards us, or it could not roll to the side. The line on
  // the end shows that it turns. A cone lies on its side, with its point in the middle.
  const lying = (side: -1 | 1): Part[] => {
    const ink = side < 0 ? ("hidden" as const) : ("solid" as const);
    const when = { from: 2 };
    if (solid === "cylinder") {
      const [x, y, r] = [side < 0 ? 78 : 236, floor - 37, 37];
      const turn = side < 0 ? 0 : (236 - 78) / r;
      return [
        path(ink, `M${x - 19},${y - 32} l30,-18 a${r},${r} 0 0 1 38,64 l-30,18 Z`, when),
        path(
          ink,
          `M${x - r},${y} a${r},${r} 0 0 1 ${2 * r},0 a${r},${r} 0 0 1 ${-2 * r},0 Z`,
          when,
        ),
        open(
          side < 0 ? "hidden" : "line",
          [
            [x, y],
            [x + Math.round(r * Math.sin(turn)), y - Math.round(r * Math.cos(turn))],
          ],
          when,
        ),
      ];
    }
    const [x, y] = [170 + side * 96, 96];
    return [
      path(ink, `M170,${y + 22} L${x},${y - 37} v74 Z`, when),
      path(ink, `M${x},${y - 37} a13,37 0 0 1 0,74 a13,37 0 0 1 0,-74 Z`, when),
    ];
  };
  const ball = solid === "sphere";
  const over = (when: { from?: number; to?: number }) =>
    arrow(
      [
        [120, 78],
        [146, 58],
        [172, 52],
        [198, 58],
        [222, 78],
      ],
      when,
    );
  const to = ROLLS.includes(solid) ? 1 : undefined;
  return drawn(
    196,
    alt,
    [
      open(
        "line",
        [
          [16, floor + 1],
          [324, floor + 1],
        ],
        // The rolling cone is seen from higher up: then the table is all round it.
        solid === "cone" ? { to: 1 } : {},
      ),
      ...at(85, { to: 0 }),
      ...at(85, { from: 1, to }, true),
      ...at(255, { from: 1, to }),
      ball
        ? over({ from: 1 })
        : arrow(
            [
              [152, 120],
              [190, 120],
            ],
            { from: 1, to },
          ),
      ...(to
        ? [
            ...lying(-1),
            ...lying(1),
            solid === "cylinder"
              ? over({ from: 2 })
              : // Round its point, in front of it.
                arrow(
                  [
                    [80, 146],
                    [120, 172],
                    [170, 180],
                    [220, 172],
                    [260, 146],
                  ],
                  { from: 2 },
                ),
          ]
        : []),
    ],
    {
      taps: [
        [85, 120],
        [255, 120],
      ],
    },
  );
}

export function howToNameSolid(s: Setting): HowTo | null {
  const name = s.m.mq.solidName;
  const others = solidsIn(s).filter((x) => name[x] !== s.own.answer);
  if (!others.length) return null;
  const solid = pick(s.rng, others);
  const w = words3(s).nameSolid;
  const { yes, no } = words3(s);
  const flat = isFlat(solid);
  const point = solid === "cone" || (flat && SOLID[solid].pyramid);
  const alt = w.look[solid];
  const object = solidParts(solid);
  const pic = drawn(H, alt, object);
  const ends = drawn(H, alt, [...object, ...endParts(solid)]);
  const table = open("line", [
    [40, 204],
    [300, 204],
  ]);
  const push = pushed(solid, alt);
  const steps: DoStep[] = [
    show(w.first, pic),
    under(
      show(solid === "sphere" ? w.allCurved : flat ? w.noCurve : w.curve, pic, {
        before: pic,
        ...askEither(w.curvedAsk, [yes, no], flat ? 1 : 0, flat ? w.tipFlat : w.tipCurved),
      }),
      flat ? w.isFlat : w.isCurved,
    ),
  ];
  if (solid !== "sphere")
    steps.push(
      show(point ? w.point : w.sameEnds, pic, {
        before: pic,
        ...askEither(
          w.pointAsk,
          [w.pointOption, w.endsOption],
          point ? 0 : 1,
          point ? w.tipPoint : w.tipEnds,
        ),
      }),
      show(w.end[solid], ends),
    );
  steps.push(show(w.found[solid], ends), show(w.yours));
  return {
    prompt: w.prompt,
    answer: name[solid],
    steps,
    another: [
      show(w.push, push),
      show(w.move[solid], upToLit(push, ROLLS.includes(solid) ? 2 : 1), { tap: w.tapPush }),
      show(
        w.top[solid],
        drawn(H, alt, [
          ...object,
          table,
          arrow([
            [170, 0],
            [170, 16],
          ]),
        ]),
      ),
      show(w.like[solid], pic),
      show(w.yoursPush),
    ],
  };
}

// ---------- Faces, edges, vertices ----------

type What = "faces" | "edges" | "vertices";
const WHAT: What[] = ["faces", "edges", "vertices"];
const flats = Object.keys(SOLID) as Flat[];
/** The square, rectangle or triangle that each face is, in the order ends, then sides. */
const facesOf = (x: Flat) => [...SOLID[x].ends, ...SOLID[x].sides];
const touches = (id: number) => (e: [number, number]) => e.includes(id);

/** What is counted, in groups, each thing with the picture part that lights up. */
function groupsOf(x: Flat, what: What): { light: (k: number) => Part; at: P }[][] {
  const { ends, sides, edges } = SOLID[x];
  const c = cornersOf(x);
  if (what === "faces")
    return [ends, sides].map((g) =>
      g.map((face) => ({
        at: faceMiddle(x, face),
        light: (k: number) =>
          poly(
            "glow",
            face.map((i) => c[i]),
            { from: k, to: k },
          ),
      })),
    );
  if (what === "edges")
    return [edges.first, edges.second, edges.between]
      .filter((g) => g.length)
      .map((g) =>
        g.map((e) => ({
          at: edgeMiddle(x, e),
          light: (k: number) =>
            open(
              "lit",
              e.map((i) => c[i]),
              { from: k },
            ),
        })),
      );
  const all = SOLID[x].pyramid ? [ends[0], [c.length - 1]] : ends;
  return all.map((g) =>
    g.map((i) => ({ at: c[i], light: (k: number) => disc("spot", c[i], 9, { from: k }) })),
  );
}
function seen(x: Flat, what: What): number {
  const { hiddenEdges, hiddenFaces, edges, points } = SOLID[x];
  const all = [...edges.first, ...edges.second, ...edges.between];
  if (what === "faces") return facesOf(x).length - hiddenFaces.length;
  if (what === "edges") return all.length - hiddenEdges.length;
  const at = (i: number) => all.filter(touches(i)).length;
  return points.filter((_, i) => hiddenEdges.filter(touches(i)).length < at(i)).length;
}

/** The object cut open and laid flat: a polygon for every face, ends first. */
function netOf(x: Flat): P[][] {
  const rect = (l: number, t: number, w: number, h: number): P[] => [
    [l, t],
    [l + w, t],
    [l + w, t + h],
    [l, t + h],
  ];
  switch (x) {
    case "cube":
      return [
        rect(118, 20, 56, 56),
        rect(118, 132, 56, 56),
        ...upTo(0, 3).map((i) => rect(62 + i * 56, 76, 56, 56)),
      ];
    case "rectangularPrism":
      return [
        rect(92, 30, 88, 44),
        rect(92, 134, 88, 44),
        rect(48, 74, 44, 60),
        rect(92, 74, 88, 60),
        rect(180, 74, 44, 60),
        rect(224, 74, 88, 60),
      ];
    case "triangularPrism":
      return [
        [
          [141, 66],
          [199, 66],
          [170, 16],
        ],
        [
          [141, 146],
          [199, 146],
          [170, 196],
        ],
        rect(83, 66, 58, 80),
        rect(141, 66, 58, 80),
        rect(199, 66, 58, 80),
      ];
    case "squarePyramid":
      return [
        rect(138, 74, 64, 64),
        [
          [138, 74],
          [202, 74],
          [170, 14],
        ],
        [
          [202, 74],
          [202, 138],
          [262, 106],
        ],
        [
          [202, 138],
          [138, 138],
          [170, 198],
        ],
        [
          [138, 138],
          [138, 74],
          [78, 106],
        ],
      ];
    case "tetrahedron":
      return [
        [
          [118, 104],
          [222, 104],
          [170, 194],
        ],
        [
          [118, 104],
          [222, 104],
          [170, 14],
        ],
        [
          [66, 194],
          [170, 194],
          [118, 104],
        ],
        [
          [170, 194],
          [274, 194],
          [222, 104],
        ],
      ];
  }
}
const centre = (pts: P[]): P => [
  Math.round(pts.reduce((a, p) => a + p[0], 0) / pts.length),
  Math.round(pts.reduce((a, p) => a + p[1], 0) / pts.length),
];

export function howToSolidParts(s: Setting): HowTo | null {
  const { rng, m, own } = s;
  const what =
    WHAT.find((x) =>
      solidsIn(s).some((o) => m.mq.howManyParts(x, m.mq.solidName[o]) === own.prompt),
    ) ?? "faces";
  const others = solidsIn(s).filter(
    (x): x is Flat => isFlat(x) && m.mq.howManyParts(what, m.mq.solidName[x]) !== own.prompt,
  );
  // The row may only have solids with the same answer: any other object with flat faces then.
  const x = pick(rng, rng() < 0.5 && others.length ? others : flats);
  const { pyramid, sides } = SOLID[x];
  const w = words3(s).solidParts;
  const kind = pyramid ? "pyramid" : "prism";
  const object = solidParts(x);
  const groups = groupsOf(x, what);
  const all = groups.flat();
  const total = all.length;
  const name = m.mq.solidName[x];
  const centreOf: P = [170, 108];
  const alt = w.alt(name, w.kinds[what]);
  const pic = drawn(
    H,
    alt,
    [
      ...object,
      ...all.map((g, i) => g.light(i + 1)),
      ...all.map((g, i) =>
        count(what === "vertices" ? outward(g.at, centreOf, 20) : g.at, i + 1, {
          from: i + 1,
          ...(what === "edges" ? { to: i + 1 } : {}),
        }),
      ),
    ],
    { taps: all.map((g) => g.at) },
  );
  const sizes = groups.map((g) => g.length);
  const upTos = sizes.map((_, i) => sizes.slice(0, i + 1).reduce((a, b) => a + b, 0));
  const sum = sizes.map(f).join(" + ");
  const said = w.groups[what][kind];
  const steps: DoStep[] = [
    show(w.mean[what], pic),
    ...sizes.map((n, i) => show(said[i](f(n)), upToLit(pic, upTos[i]), { tap: w.tap[what] })),
    show(
      w.found(sum, f(total)),
      upToLit(pic, total),
      ask(rng, w.total(sum, w.kinds[what]), f(total), [
        [f(seen(x, what)), w.onlySeen],
        [f(total - sizes[sizes.length - 1]), w.groupOut],
      ]),
    ),
    show(w.yours),
  ];

  let another: DoStep[];
  const net = netOf(x);
  const flat = net.map((p, i) => poly(i < SOLID[x].ends.length ? "b" : "solid", p));
  if (what === "faces") {
    const opened = drawn(
      210,
      w.netAlt(name),
      [...flat, ...net.map((p, i) => count(centre(p), i + 1, { from: i + 1 }))],
      { taps: net.map(centre) },
    );
    another = [
      show(w.net, opened),
      show(w.netSaid(f(total)), upToLit(opened, total), { tap: w.tapNet }),
      under(
        show(w.netCheck[kind](f(sides.length)), upToLit(opened, total)),
        `${total - sides.length} + ${sides.length} = ${total}`,
      ),
      show(w.yoursNet),
    ];
  } else if (what === "edges") {
    const sofar = net.map((_, i) => net.slice(0, i + 1).reduce((a, p) => a + p.length, 0));
    const twice = sofar[sofar.length - 1];
    const opened = drawn(
      210,
      w.netAlt(name),
      [...flat, ...net.map((p, i) => count(centre(p), sofar[i], { from: i + 1 }))],
      { taps: net.map(centre) },
    );
    another = [
      show(w.sidesFirst, opened),
      show(w.sidesSaid(f(twice)), upToLit(opened, net.length), { tap: w.tapSides }),
      show(
        w.twice,
        drawn(H, alt, [
          ...object,
          open(
            "lit",
            SOLID[x].edges.first[1].map((i) => cornersOf(x)[i]),
          ),
        ]),
      ),
      show(w.half(`${f(twice)} ÷ 2 = ${f(total)}`), pic),
      show(w.yoursHalf),
    ];
  } else {
    const c = cornersOf(x);
    const { between } = SOLID[x].edges;
    const n = between.length;
    const posts = drawn(
      H,
      alt,
      [
        ...object,
        ...between.map((e, i) =>
          open(
            "lit",
            e.map((k) => c[k]),
            { from: i + 1 },
          ),
        ),
        ...between.flatMap((e, i) => e.map((k) => disc("spot", c[k], 9, { from: i + 1 }))),
        ...between.map((e, i) =>
          count(outward(c[e[0]], centreOf, 20), pyramid ? i + 1 : 2 * (i + 1), { from: i + 1 }),
        ),
      ],
      { taps: between.map((e) => edgeMiddle(x, e)) },
    );
    another = [
      show(w.posts[kind], posts),
      show(w.postsSaid[kind](f(n), `${f(n)} × 2 = ${f(2 * n)}`), upToLit(posts, n), {
        tap: w.tapPosts,
      }),
      show(w.postsTotal[kind](f(n), f(total)), upToLit(posts, n)),
      show(w.yoursPosts),
    ];
  }
  return { prompt: m.mq.howManyParts(what, name), answer: f(total), steps, another };
}
