// Geometry for native question illustrations; no marking or answer inference.
const regular = (n) =>
  Array.from({ length: n }, (_, i) => [
    100 + 65 * Math.cos(-Math.PI / 2 + (2 * Math.PI * i) / n),
    80 + 65 * Math.sin(-Math.PI / 2 + (2 * Math.PI * i) / n),
  ]);
const shapes = {
  triangle: [
    [100, 20],
    [180, 145],
    [20, 145],
  ],
  equilateralTriangle: [
    [100, 145 - 75 * Math.sqrt(3)],
    [175, 145],
    [25, 145],
  ],
  isoscelesTriangle: [
    [100, 12],
    [145, 148],
    [55, 148],
  ],
  scaleneTriangle: [
    [79, 44],
    [190, 145],
    [15, 145],
  ],
  rightTriangle: [
    [40, 145],
    [180, 145],
    [40, 20],
  ],
  square: [
    [40, 20],
    [160, 20],
    [160, 140],
    [40, 140],
  ],
  rectangle: [
    [15, 35],
    [185, 35],
    [185, 125],
    [15, 125],
  ],
  parallelogram: [
    [55, 45],
    [195, 45],
    [145, 118],
    [5, 118],
  ],
  rhombus: [
    [100, 8],
    [145, 80],
    [100, 152],
    [55, 80],
  ],
  kite: [
    [100, 8],
    [150, 55],
    [100, 152],
    [50, 55],
  ],
  trapezium: [
    [60, 35],
    [140, 35],
    [188, 130],
    [12, 130],
  ],
  irregularQuadrilateral: [
    [30, 30],
    [170, 50],
    [150, 140],
    [50, 118],
  ],
  pentagon: regular(5),
  hexagon: regular(6),
  heptagon: regular(7),
  octagon: regular(8),
  irregularPentagon: [
    [40, 30],
    [150, 18],
    [188, 92],
    [110, 148],
    [18, 110],
  ],
  irregularHexagon: [
    [30, 40],
    [100, 12],
    [172, 45],
    [188, 112],
    [90, 150],
    [22, 122],
  ],
};
function anglePoint(degrees, radius = 65, cx = 100, cy = 80) {
  return [
    cx + radius * Math.cos((degrees * Math.PI) / 180),
    cy - radius * Math.sin((degrees * Math.PI) / 180),
  ];
}
function edges(points) {
  return points.map((p, i) => [p, points[(i + 1) % points.length]]);
}
function sideLabels(shape, labels) {
  const points = shapes[shape];
  if (!points || !Array.isArray(labels)) return [];
  const sides = edges(points);
  let order = shape === "rightTriangle" ? [0, 2] : points.map((_, i) => i);
  if (points.length === 3 && labels.length === 3 && shape !== "rightTriangle") {
    const len = (i) => Math.hypot(sides[i][0][0] - sides[i][1][0], sides[i][0][1] - sides[i][1][1]);
    const bySide = [0, 1, 2].sort((a, b) => len(a) - len(b));
    const byLabel = [0, 1, 2].sort(
      (a, b) => Number(labels[a].replace(/[^\d]/g, "")) - Number(labels[b].replace(/[^\d]/g, "")),
    );
    order = [];
    byLabel.forEach((i, k) => {
      order[i] = bySide[k];
    });
  }
  const cx = points.reduce((n, p) => n + p[0], 0) / points.length,
    cy = points.reduce((n, p) => n + p[1], 0) / points.length;
  return labels.flatMap((label, i) => {
    const side = sides[order[i]];
    if (!side) return [];
    const x = (side[0][0] + side[1][0]) / 2,
      y = (side[0][1] + side[1][1]) / 2,
      d = Math.hypot(x - cx, y - cy) || 1;
    return [{ label, x: x + (20 * (x - cx)) / d, y: y + (16 * (y - cy)) / d }];
  });
}
const fShape = [
  [0, 0],
  [30, 0],
  [30, 10],
  [10, 10],
  [10, 20],
  [25, 20],
  [25, 30],
  [10, 30],
  [10, 50],
  [0, 50],
];
const turned = ([x, y], degrees, [cx, cy]) => {
  const a = (degrees * Math.PI) / 180;
  return [
    cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
    cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a),
  ];
};

/**
 * The corners of a shape as it is drawn this time (turned, small, another triangle), always inside
 * the box of 200 by 160. The website draws the same (src/practice/shape-points.ts;
 * compared in shape-points.test.ts).
 */
function drawnPoints(shape, { turn = 0, small, like, thin } = {}) {
  let points = shapes[shape === "triangle" && like ? like : shape];
  if (!turn && !small && !like && !thin) return points;
  if (thin && shape === "rectangle") points = points.map(([x, y]) => [x, 80 + (y - 80) * 0.45]);
  points = points.map((p) => turned(p, turn, [100, 80]));
  const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  const scale = Math.min(1, 184 / (right - left), 144 / (bottom - top)) * (small ? 0.6 : 1);
  return points.map(([x, y]) => [
    100 + (x - (left + right) / 2) * scale,
    80 + (y - (top + bottom) / 2) * scale,
  ]);
}

/** The small square at the right angle (corner 0) of a right triangle, however it is turned. */
function rightAngleMark([c, a, b]) {
  const to = (q) => {
    const d = Math.hypot(q[0] - c[0], q[1] - c[1]);
    return [((q[0] - c[0]) / d) * 15, ((q[1] - c[1]) / d) * 15];
  };
  const [u, w] = [to(a), to(b)];
  return [
    [c[0] + u[0], c[1] + u[1]],
    [c[0] + u[0] + w[0], c[1] + u[1] + w[1]],
    [c[0] + w[0], c[1] + w[1]],
  ];
}

/** Before and after a move, in a box of 230 by 170, with what shows how it moved. */
function transformPoints(move, shown = 0) {
  const look = [1, 2].includes(shown) ? shown : 0;
  const from = {
    translation: [
      [30, 45],
      [30, 45],
      [30, 90],
    ],
    reflection: [
      [30, 45],
      [94, 8],
      [158, 45],
    ],
    rotation: [
      [30, 45],
      [30, 45],
      [150, 45],
    ],
  };
  const [x0, y0] = from[move][look] ?? from[move][0];
  const before = fShape.map(([x, y]) => [x0 + x * 1.4, y0 + y * 1.4]);
  if (move === "translation") {
    const [dx, dy] = [
      [105, 25],
      [110, 0],
      [105, -65],
    ][look];
    const arrow = [
      [
        [80, 60],
        [128, 80],
      ],
      [
        [82, 80],
        [132, 80],
      ],
      [
        [82, 105],
        [126, 78],
      ],
    ][look];
    return { before, after: before.map(([x, y]) => [x + dx, y + dy]), arrow };
  }
  if (move === "reflection") {
    const mirror =
      look === 1
        ? [
            [40, 85],
            [190, 85],
          ]
        : [
            [115, 20],
            [115, 150],
          ];
    return {
      before,
      after: before.map(([x, y]) => (look === 1 ? [x, 170 - y] : [230 - x, y])),
      mirror,
    };
  }
  // A quarter turn clockwise, a half turn, a quarter turn the other way.
  const centre = [[95, 120], [115, 85], [130, 120]][look];
  const degrees = [90, 180, -90][look];
  return { before, after: before.map((p) => turned(p, degrees, centre)), centre };
}
// A sector uses two clipped half-discs; no per-degree views or image requests.
function pieSectors(slices) {
  if (
    !Array.isArray(slices) ||
    !slices.length ||
    !slices.every(
      (s) => s && typeof s.label === "string" && Number.isInteger(s.parts) && s.parts > 0,
    )
  )
    return null;
  const total = slices.reduce((n, s) => n + s.parts, 0);
  if (total > 100) return null;
  let start = 0;
  return slices.map((s, i) => {
    const sector = {
      start: (start * 360) / total,
      sweep: (s.parts * 360) / total,
      label: s.label,
      parts: s.parts,
      index: i,
      unit: 360 / total,
    };
    start += s.parts;
    return sector;
  });
}
module.exports = {
  shapes,
  anglePoint,
  edges,
  sideLabels,
  turned,
  drawnPoints,
  rightAngleMark,
  transformPoints,
  pieSectors,
};
