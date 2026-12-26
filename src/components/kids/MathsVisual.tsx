/**
 * Pictures for the Stage 23 maths questions: clocks, shapes, solids, graphs and more. Drawn
 * with inline SVG and HTML only (no images to download), each with a spoken description.
 * The answer is never written in a picture.
 */
import type { Messages } from "@/i18n";
import { formatNumber as f } from "@/practice/numbers";
import type { ShapeName, SolidName, Thing, Visual } from "@/practice/visuals";

const OLD_KINDS = [
  "dots",
  "pairs",
  "numberLine",
  "roundLine",
  "placeValue",
  "columns",
  "fractionBars",
  "fractionStrips",
  "barModel",
] as const;
type OldKind = (typeof OLD_KINDS)[number];
export type MathsVisual = Exclude<Visual, { kind: OldKind }>;

export function isMathsVisual(v: Visual): v is MathsVisual {
  return !(OLD_KINDS as readonly string[]).includes(v.kind);
}

const EMOJI: Record<Thing, string> = {
  apple: "🍎",
  star: "⭐",
  fish: "🐟",
  ball: "⚽",
  flower: "🌸",
  car: "🚗",
  bird: "🐦",
  orange: "🍊",
};

/** A short spoken description, in the child's language. */
export function describeMaths(v: MathsVisual, m: Messages): string {
  const p = m.mq.pic;
  switch (v.kind) {
    case "objects":
      return p.objects(f(v.count));
    case "bundles":
      return p.bundles(f(v.hundreds ?? 0), f(v.tens), f(v.ones));
    case "row":
      return p.row(f(v.things.length), v.marked ? m.mq.ordinal(v.marked) : null);
    case "bars":
      return p.bars(v.bars.map((b) => b.label).join(", "));
    case "clock":
      return p.clock;
    case "shape":
      return p.shape(v.sideLabels?.join(", ") ?? null);
    case "solid":
      return p.solid;
    case "angle":
      return p.angle;
    case "lines":
      return p.lines;
    case "circle":
      return p.circle;
    case "transform":
      return p.transform;
    case "grid":
      return p.grid(f(v.width), f(v.height));
    case "stickPattern":
      return p.stickPattern(v.stages.map(f).join(", "));
    case "flow":
      return p.flow(v.input ?? "?", v.ops.join(", "), v.output ?? "?");
    case "table":
      return p.table(v.columns.map(([a, b]) => `${a ?? "?"} → ${b ?? "?"}`).join("; "));
    case "barGraph":
      return p.barGraph(
        v.bars
          .map(
            (b) => `${b.label} ${f(b.value)}${b.value2 === undefined ? "" : ` / ${f(b.value2)}`}`,
          )
          .join(", "),
      );
    case "pictograph":
      return p.pictograph(
        f(v.per),
        v.rows.map((r) => `${r.label} ${f(r.count / v.per)}`).join(", "),
      );
    case "tally":
      return p.tally(v.rows.map((r) => `${r.label} ${f(r.count)}`).join(", "));
    case "pie":
      return p.pie(
        v.slices.map((s) => `${s.label} ${f(s.parts)}`).join(", "),
        f(v.slices.reduce((s, x) => s + x.parts, 0)),
      );
    case "cuboid":
      return v.cubes ? p.cubes : p.cuboid(f(v.l), f(v.w), f(v.h));
  }
}

const SVG = ({
  children,
  w = 200,
  h = 160,
  className = "max-w-xs",
}: {
  children: React.ReactNode;
  w?: number;
  h?: number;
  className?: string;
}) => (
  <svg viewBox={`0 0 ${w} ${h}`} className={`h-auto w-full ${className}`}>
    {children}
  </svg>
);

const line = "stroke-zinc-800";
const shapeFill = "fill-sky-200 stroke-sky-800";

// ---------- Flat shapes ----------

function regular(n: number, cx = 100, cy = 82, r = 68): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a))];
  });
}

const POINTS: Record<Exclude<ShapeName, "circle">, [number, number][]> = {
  triangle: [
    [100, 20],
    [180, 145],
    [20, 145],
  ],
  equilateralTriangle: [
    [100, 15],
    [175, 145],
    [25, 145],
  ],
  isoscelesTriangle: [
    [100, 12],
    [145, 148],
    [55, 148],
  ],
  scaleneTriangle: [
    [65, 20],
    [190, 145],
    [15, 145],
  ],
  // Side 0 is the base, side 2 the height (labels for area questions).
  rightTriangle: [
    [40, 145],
    [180, 145],
    [40, 20],
  ],
  // Side 0 is the top (length), side 1 the right side (breadth).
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
    [55, 35],
    [190, 35],
    [145, 130],
    [10, 130],
  ],
  rhombus: [
    [100, 8],
    [165, 80],
    [100, 152],
    [35, 80],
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

/** Which side each label goes on (when not simply side 0, 1, 2...). */
const LABEL_SIDES: Partial<Record<ShapeName, number[]>> = { rightTriangle: [0, 2] };

function ShapePicture({ shape, labels }: { shape: ShapeName; labels?: string[] }) {
  if (shape === "circle") {
    return (
      <SVG>
        <circle cx={100} cy={80} r={65} className={shapeFill} strokeWidth={3} />
      </SVG>
    );
  }
  const pts = POINTS[shape];
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  let sides = LABEL_SIDES[shape] ?? pts.map((_, i) => i);
  // Triangles: the longest number goes on the longest side, so the drawing matches.
  const nums = labels?.map((l) => Number(l.replace(/[^\d]/g, "")));
  if (labels && nums && labels.length === 3 && pts.length === 3 && !LABEL_SIDES[shape]) {
    const len = (k: number) =>
      Math.hypot(pts[k][0] - pts[(k + 1) % 3][0], pts[k][1] - pts[(k + 1) % 3][1]);
    const bySide = [0, 1, 2].sort((a, b) => len(a) - len(b));
    const byLabel = [0, 1, 2].sort((a, b) => nums[a] - nums[b]);
    sides = [0, 0, 0];
    byLabel.forEach((labelIndex, rank) => (sides[labelIndex] = bySide[rank]));
  }
  return (
    <SVG w={240} h={190} className="max-w-sm">
      <g transform="translate(20 15)">
        <polygon
          points={pts.map((p) => p.join(",")).join(" ")}
          className={shapeFill}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        {shape === "rightTriangle" && (
          <path d="M40 130 h15 v15" className={line} fill="none" strokeWidth={2} />
        )}
        {labels?.map((label, i) => {
          const s = sides[i];
          if (s === undefined) return null;
          const [a, b] = [pts[s], pts[(s + 1) % pts.length]];
          const mx = (a[0] + b[0]) / 2;
          const my = (a[1] + b[1]) / 2;
          const d = Math.hypot(mx - cx, my - cy) || 1;
          return (
            <text
              key={i}
              x={mx + ((mx - cx) / d) * 26}
              y={my + ((my - cy) / d) * 18 + 5}
              textAnchor="middle"
              className="fill-zinc-900 text-[13px] font-bold"
            >
              {label}
            </text>
          );
        })}
      </g>
    </SVG>
  );
}

// ---------- Solids ----------

function SolidPicture({ solid }: { solid: SolidName }) {
  const s = {
    className: "fill-amber-100 stroke-amber-900",
    strokeWidth: 2.5,
    strokeLinejoin: "round" as const,
  };
  const hidden = {
    className: "stroke-amber-900",
    strokeWidth: 1.5,
    strokeDasharray: "5 4",
    fill: "none",
  };
  const box = (x: number, y: number, w: number, h: number, dx: number, dy: number) => (
    <>
      <polygon
        points={`${x},${y} ${x + dx},${y - dy} ${x + w + dx},${y - dy} ${x + w},${y}`}
        {...s}
      />
      <polygon
        points={`${x + w},${y} ${x + w + dx},${y - dy} ${x + w + dx},${y + h - dy} ${x + w},${y + h}`}
        {...s}
      />
      <rect x={x} y={y} width={w} height={h} {...s} />
      <path
        d={`M${x},${y + h} l${dx},${-dy} M${x + dx},${y - dy + h} h${w} M${x + dx},${y - dy} v${h}`}
        {...hidden}
      />
    </>
  );
  switch (solid) {
    case "cube":
      return <SVG>{box(45, 55, 85, 85, 35, 35)}</SVG>;
    case "rectangularPrism":
      return <SVG>{box(20, 70, 120, 70, 40, 35)}</SVG>;
    case "triangularPrism":
      return (
        <SVG>
          <polygon points="80,140 50,80 150,40 180,100" {...s} />
          <polygon points="20,140 80,140 50,80" {...s} />
          <path d="M20,140 L120,100 L180,100 M120,100 L150,40" {...hidden} />
        </SVG>
      );
    case "cylinder":
      return (
        <SVG>
          <path d="M45,35 v95 a55,15 0 0 0 110,0 v-95" {...s} />
          <ellipse cx={100} cy={35} rx={55} ry={15} {...s} />
          <path d="M45,130 a55,15 0 0 1 110,0" {...hidden} />
        </SVG>
      );
    case "cone":
      return (
        <SVG>
          <path d="M100,15 L40,130 a60,15 0 0 0 120,0 Z" {...s} />
          <path d="M40,130 a60,15 0 0 1 120,0" {...hidden} />
        </SVG>
      );
    case "sphere":
      return (
        <SVG>
          <circle cx={100} cy={80} r={65} {...s} />
          <path
            d="M35,80 a65,18 0 0 0 130,0"
            fill="none"
            className="stroke-amber-900"
            strokeWidth={1.5}
          />
          <path d="M35,80 a65,18 0 0 1 130,0" {...hidden} />
        </SVG>
      );
    case "squarePyramid":
      return (
        <SVG>
          <polygon points="100,15 30,135 130,135" {...s} />
          <polygon points="100,15 130,135 170,108" {...s} />
          <path d="M30,135 L70,108 L170,108 M70,108 L100,15" {...hidden} />
        </SVG>
      );
    case "tetrahedron":
      return (
        <SVG>
          <polygon points="95,15 25,135 150,140" {...s} />
          <polygon points="95,15 150,140 175,100" {...s} />
          <path d="M25,135 L175,100" {...hidden} />
        </SVG>
      );
  }
}

// ---------- Angles, lines, circles, moves ----------

function AnglePicture({ degrees }: { degrees: number }) {
  const [vx, vy, r] = [120, 105, 90];
  const rad = (degrees * Math.PI) / 180;
  const ex = vx + r * Math.cos(rad);
  const ey = vy - r * Math.sin(rad);
  const ar = 28;
  const big = degrees > 180 ? 1 : 0;
  const arc =
    degrees >= 360 ? (
      <circle cx={vx} cy={vy} r={ar} fill="none" className="stroke-rose-600" strokeWidth={3} />
    ) : degrees === 90 ? (
      <path
        d={`M${vx + 18},${vy} v-18 h-18`}
        fill="none"
        className="stroke-rose-600"
        strokeWidth={3}
      />
    ) : (
      <path
        d={`M${vx + ar},${vy} A${ar},${ar} 0 ${big} 0 ${vx + ar * Math.cos(rad)},${vy - ar * Math.sin(rad)}`}
        fill="none"
        className="stroke-rose-600"
        strokeWidth={3}
      />
    );
  return (
    <SVG w={240} h={210}>
      {arc}
      <path
        d={`M${vx},${vy} H${vx + r} M${vx},${vy} L${ex},${ey}`}
        className={line}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <circle cx={vx} cy={vy} r={4} className="fill-zinc-800" />
    </SVG>
  );
}

function LinesPicture({
  lines,
}: {
  lines: "parallel" | "perpendicular" | "segment" | "ray" | "line";
}) {
  const arrow = (x: number, y: number, dir: 1 | -1) => (
    <path
      d={`M${x},${y} l${-12 * dir},-7 M${x},${y} l${-12 * dir},7`}
      className={line}
      strokeWidth={3}
    />
  );
  const dot = (x: number, y: number) => <circle cx={x} cy={y} r={6} className="fill-zinc-800" />;
  switch (lines) {
    case "parallel":
      return (
        <SVG h={120}>
          <path d="M20,35 H180 M20,90 H180" className={line} strokeWidth={3} />
          {arrow(180, 35, 1)}
          {arrow(20, 35, -1)}
          {arrow(180, 90, 1)}
          {arrow(20, 90, -1)}
        </SVG>
      );
    case "perpendicular":
      return (
        <SVG>
          <path d="M20,120 H180 M100,15 V120" className={line} strokeWidth={3} />
          <path d="M100,104 h16 v16" fill="none" className="stroke-rose-600" strokeWidth={2.5} />
        </SVG>
      );
    case "segment":
      return (
        <SVG h={80}>
          <path d="M30,40 H170" className={line} strokeWidth={3} />
          {dot(30, 40)}
          {dot(170, 40)}
        </SVG>
      );
    case "ray":
      return (
        <SVG h={80}>
          <path d="M30,40 H180" className={line} strokeWidth={3} />
          {dot(30, 40)}
          {arrow(180, 40, 1)}
        </SVG>
      );
    case "line":
      return (
        <SVG h={80}>
          <path d="M20,40 H180" className={line} strokeWidth={3} />
          {arrow(180, 40, 1)}
          {arrow(20, 40, -1)}
        </SVG>
      );
  }
}

function CirclePicture({
  part,
}: {
  part: "centre" | "radius" | "diameter" | "circumference" | "chord";
}) {
  const mark = "stroke-rose-600";
  return (
    <SVG>
      <circle
        cx={100}
        cy={80}
        r={65}
        fill="none"
        className={part === "circumference" ? mark : line}
        strokeWidth={part === "circumference" ? 6 : 3}
      />
      {part === "radius" && <path d="M100,80 L146,34" className={mark} strokeWidth={5} />}
      {part === "diameter" && <path d="M35,80 H165" className={mark} strokeWidth={5} />}
      {part === "chord" && <path d="M44,112 L156,112" className={mark} strokeWidth={5} />}
      <circle
        cx={100}
        cy={80}
        r={part === "centre" ? 8 : 4}
        className={part === "centre" ? "fill-rose-600" : "fill-zinc-800"}
      />
    </SVG>
  );
}

/** A letter-F shape: it looks different after every kind of move. */
const F_SHAPE: [number, number][] = [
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

function TransformPicture({ move }: { move: "translation" | "reflection" | "rotation" }) {
  const scale = 1.4;
  const place = (pts: [number, number][], dx: number, dy: number) =>
    pts.map(([x, y]) => `${x * scale + dx},${y * scale + dy}`).join(" ");
  const before = place(F_SHAPE, 30, 45);
  let after: string;
  let extra: React.ReactNode = null;
  if (move === "translation") {
    after = place(F_SHAPE, 135, 70);
    extra = (
      <path
        d="M80,60 L128,80"
        className="stroke-rose-600"
        strokeWidth={2.5}
        markerEnd="url(#arrow)"
      />
    );
  } else if (move === "reflection") {
    after = F_SHAPE.map(([x, y]) => `${230 - (x * scale + 30)},${y * scale + 45}`).join(" ");
    extra = (
      <path d="M115,20 V150" className="stroke-rose-600" strokeWidth={2} strokeDasharray="6 5" />
    );
  } else {
    // A quarter turn clockwise about the red point.
    const [px, py] = [95, 120];
    after = F_SHAPE.map(([x, y]) => {
      const [ax, ay] = [x * scale + 30, y * scale + 45];
      return `${px - (ay - py)},${py + (ax - px)}`;
    }).join(" ");
    extra = <circle cx={px} cy={py} r={4} className="fill-rose-600" />;
  }
  return (
    <SVG w={230} h={170}>
      <defs>
        <marker
          id="arrow"
          viewBox="0 0 10 10"
          refX={8}
          refY={5}
          markerWidth={6}
          markerHeight={6}
          orient="auto"
        >
          <path d="M0,0 L10,5 L0,10 z" className="fill-rose-600" />
        </marker>
      </defs>
      <polygon points={before} className="fill-sky-300 stroke-sky-800" strokeWidth={2} />
      <polygon points={after} className="fill-amber-200 stroke-amber-800" strokeWidth={2} />
      {extra}
    </SVG>
  );
}

// ---------- Counting pictures ----------

/**
 * Bundles of ten and loose sticks. Every stick drawn is one stick (data-stick, counted by
 * MathsVisual.test.tsx); loose sticks stand in groups of five so a child can count them, and a
 * picture of 10 loose sticks is easy to check by eye (review B1).
 */
function Bundles({ hundreds = 0, tens, ones }: { hundreds?: number; tens: number; ones: number }) {
  const stick = <span data-stick className="inline-block h-10 w-1 rounded-sm bg-amber-700" />;
  const fives = Array.from({ length: Math.ceil(ones / 5) }, (_, g) => Math.min(5, ones - g * 5));
  return (
    <div className="flex flex-wrap items-end justify-center gap-3" data-picture="bundles">
      {Array.from({ length: hundreds }, (_, i) => (
        <span
          key={`h${i}`}
          className="grid h-12 w-12 grid-cols-5 gap-px rounded border-2 border-amber-800 bg-amber-200 p-0.5"
        >
          {Array.from({ length: 10 }, (_, k) => (
            <span key={k} className="bg-amber-600" />
          ))}
        </span>
      ))}
      {Array.from({ length: tens }, (_, i) => (
        <span key={`t${i}`} className="relative flex gap-px">
          {Array.from({ length: 10 }, (_, k) => (
            <span key={k}>{stick}</span>
          ))}
          <span className="absolute top-4 right-0 left-0 h-1.5 bg-rose-500" />
        </span>
      ))}
      {fives.map((n, g) => (
        <span key={`o${g}`} className="flex gap-1.5" data-loose-group>
          {Array.from({ length: n }, (_, k) => (
            <span key={k}>{stick}</span>
          ))}
        </span>
      ))}
    </div>
  );
}

function StickPattern({
  pattern,
  stages,
}: {
  pattern: "squares" | "triangles" | "dotSquares";
  stages: number[];
}) {
  const u = 22;
  return (
    <div className="flex flex-wrap items-end justify-center gap-6">
      {stages.map((n) => (
        <div key={n} className="flex flex-col items-center gap-1">
          <svg
            width={pattern === "dotSquares" ? n * u + 10 : (n + 1) * u + 10}
            height={pattern === "dotSquares" ? n * u + 10 : u + 12}
          >
            <g
              transform="translate(5 5)"
              className="stroke-amber-800"
              strokeWidth={3}
              strokeLinecap="round"
            >
              {pattern === "squares" &&
                Array.from({ length: n }, (_, i) => (
                  <rect key={i} x={i * u} y={0} width={u} height={u} fill="none" />
                ))}
              {pattern === "triangles" &&
                Array.from({ length: n }, (_, i) => {
                  const x = (i * u) / 2 + (i % 2 ? 0 : 0);
                  return i % 2 === 0 ? (
                    <path key={i} d={`M${x},${u} L${x + u / 2},0 L${x + u},${u} Z`} fill="none" />
                  ) : (
                    <path key={i} d={`M${x},0 L${x + u},0 L${x + u / 2},${u}`} fill="none" />
                  );
                })}
              {pattern === "dotSquares" &&
                Array.from({ length: n * n }, (_, i) => (
                  <circle
                    key={i}
                    cx={(i % n) * u + u / 2}
                    cy={Math.floor(i / n) * u + u / 2}
                    r={5}
                    className="fill-sky-600 stroke-none"
                  />
                ))}
            </g>
          </svg>
          <span className="text-lg font-bold">{n}</span>
        </div>
      ))}
    </div>
  );
}

// ---------- Data pictures ----------

type GraphBar = { label: string; value: number; value2?: number };
/** Where everything stands in a bar graph; the lessons draw on top of it (LessonPics.tsx). */
export function barGraphPlot(bars: GraphBar[], step: number) {
  const top = Math.max(step, ...bars.map((b) => Math.max(b.value, b.value2 ?? 0)));
  const steps = Math.ceil(top / step);
  const [W, H, left, bottom, topPad] = [300, 210, 40, 34, 10];
  const plotH = H - bottom - topPad;
  const slot = (W - left - 10) / bars.length;
  const y = (v: number) => H - bottom - (v / (steps * step)) * plotH;
  const box = (i: number, second = false) => {
    const w = bars[i].value2 === undefined ? slot * 0.6 : slot * 0.35;
    return { x: left + i * slot + slot * 0.2 + (second ? w : 0), w };
  };
  return { W, H, left, bottom, topPad, slot, steps, y, box };
}

export function BarGraph({
  bars,
  step,
  legend,
}: {
  bars: GraphBar[];
  step: number;
  legend?: [string, string];
}) {
  const { W, H, left, bottom, topPad, slot, steps, y, box } = barGraphPlot(bars, step);
  const every = steps > 10 ? 2 : 1;
  return (
    <SVG w={W} h={H} className="max-w-md">
      {Array.from({ length: steps + 1 }, (_, i) => i)
        .filter((i) => i % every === 0)
        .map((i) => (
          <g key={i}>
            <line
              x1={left}
              x2={W - 5}
              y1={y(i * step)}
              y2={y(i * step)}
              className="stroke-zinc-300"
              strokeWidth={1}
            />
            <text
              x={left - 5}
              y={y(i * step) + 4}
              textAnchor="end"
              className="fill-zinc-800 text-[11px]"
            >
              {f(i * step)}
            </text>
          </g>
        ))}
      {bars.map((b, i) => {
        const { x, w } = box(i);
        return (
          <g key={b.label}>
            <rect
              x={x}
              y={y(b.value)}
              width={w}
              height={H - bottom - y(b.value)}
              className="fill-sky-500"
            />
            {b.value2 !== undefined && (
              <rect
                x={x + w}
                y={y(b.value2)}
                width={w}
                height={H - bottom - y(b.value2)}
                className="fill-amber-400"
              />
            )}
            <text
              x={left + i * slot + slot / 2}
              y={H - bottom + 16}
              textAnchor="middle"
              className="fill-zinc-900 text-[11px]"
            >
              {b.label}
            </text>
          </g>
        );
      })}
      <path
        d={`M${left},${topPad} V${H - bottom} H${W - 5}`}
        fill="none"
        className={line}
        strokeWidth={2}
      />
      {legend && (
        <text x={W - 5} y={H - 4} textAnchor="end" className="text-[11px]">
          <tspan className="fill-sky-600">■ {legend[0]}</tspan>{" "}
          <tspan className="fill-amber-500">■ {legend[1]}</tspan>
        </text>
      )}
    </SVG>
  );
}

function TallyMarks({ count }: { count: number }) {
  const groups = Math.ceil(count / 5);
  return (
    <svg
      width={groups * 34}
      height={30}
      className="stroke-zinc-800"
      strokeWidth={2.5}
      strokeLinecap="round"
    >
      {Array.from({ length: groups }, (_, g) => {
        const n = Math.min(5, count - g * 5);
        const x0 = g * 34 + 4;
        return (
          <g key={g}>
            {Array.from({ length: Math.min(4, n) }, (_, k) => (
              <line key={k} x1={x0 + k * 6} x2={x0 + k * 6} y1={4} y2={26} />
            ))}
            {n === 5 && <line x1={x0 - 3} x2={x0 + 21} y1={22} y2={8} />}
          </g>
        );
      })}
    </svg>
  );
}

const PIE_COLOURS = ["fill-sky-400", "fill-amber-300", "fill-emerald-400", "fill-rose-300"];

function Pie({ slices }: { slices: { label: string; parts: number }[] }) {
  const total = slices.reduce((s, x) => s + x.parts, 0);
  const [cx, cy, r] = [100, 100, 85];
  const pt = (k: number) => [
    cx + r * Math.sin((2 * Math.PI * k) / total),
    cy - r * Math.cos((2 * Math.PI * k) / total),
  ];
  // Where each slice starts, counted in parts.
  const starts = slices.map((_, i) => slices.slice(0, i).reduce((s, x) => s + x.parts, 0));
  const wedges = slices.flatMap((s, i) =>
    Array.from({ length: s.parts }, (_, j) => {
      const k = starts[i] + j;
      const [x1, y1] = pt(k);
      const [x2, y2] = pt(k + 1);
      return { d: `M${cx},${cy} L${x1},${y1} A${r},${r} 0 0 1 ${x2},${y2} Z`, i };
    }),
  );
  return (
    <SVG w={200} h={200}>
      {wedges.map((w, j) => (
        <path key={j} d={w.d} className={`${PIE_COLOURS[w.i % 4]} stroke-white`} strokeWidth={2} />
      ))}
      {slices.map((s, i) => {
        const a = (2 * Math.PI * (starts[i] + s.parts / 2)) / total;
        return (
          <text
            // By position: two slices can have the same label (1/2 and 1/2).
            key={i}
            x={cx + r * 0.55 * Math.sin(a)}
            y={cy - r * 0.55 * Math.cos(a) + 4}
            textAnchor="middle"
            className="fill-zinc-900 text-[12px] font-bold"
          >
            {s.label}
          </text>
        );
      })}
    </SVG>
  );
}

function Cuboid({ l, w, h, cubes }: { l: number; w: number; h: number; cubes?: boolean }) {
  const s = Math.min(130 / (l + w * 0.5), 100 / (h + w * 0.5), 30);
  const [L, H, dx, dy] = [l * s, h * s, w * s * 0.5, w * s * 0.5];
  const [x, y] = [25, 15 + dy];
  const face = "fill-emerald-100 stroke-emerald-900";
  const grid: React.ReactNode[] = [];
  if (cubes) {
    for (let i = 1; i < l; i++)
      grid.push(
        <path key={`a${i}`} d={`M${x + i * s},${y + H} V${y} l${dx},${-dy}`} fill="none" />,
      );
    for (let j = 1; j < h; j++)
      grid.push(
        <path key={`b${j}`} d={`M${x},${y + j * s} H${x + L} l${dx},${-dy}`} fill="none" />,
      );
    for (let k = 1; k < w; k++) {
      const [ox, oy] = [(k * dx) / w, (k * dy) / w];
      grid.push(
        <path key={`c${k}`} d={`M${x + ox},${y - oy} H${x + L + ox} V${y + H - oy}`} fill="none" />,
      );
    }
  }
  return (
    <SVG w={200} h={160}>
      <polygon
        points={`${x},${y} ${x + dx},${y - dy} ${x + L + dx},${y - dy} ${x + L},${y}`}
        className={face}
        strokeWidth={2}
      />
      <polygon
        points={`${x + L},${y} ${x + L + dx},${y - dy} ${x + L + dx},${y + H - dy} ${x + L},${y + H}`}
        className={face}
        strokeWidth={2}
      />
      <rect x={x} y={y} width={L} height={H} className={face} strokeWidth={2} />
      <g className="stroke-emerald-900" strokeWidth={1}>
        {grid}
      </g>
      {!cubes && (
        <g className="fill-zinc-900 text-[12px] font-bold">
          <text x={x + L / 2} y={y + H + 15} textAnchor="middle">
            {f(l)} cm
          </text>
          <text x={x + L + dx + 4} y={y + H / 2 - dy / 2} textAnchor="start">
            {f(h)} cm
          </text>
          <text x={x + L + dx / 2 + 6} y={y + H - dy / 2 + 14} textAnchor="start">
            {f(w)} cm
          </text>
        </g>
      )}
    </SVG>
  );
}

function Clock({ hour, minute }: { hour: number; minute: number }) {
  const [cx, cy, r] = [100, 100, 88];
  const hand = (turns: number, len: number) => [
    cx + len * Math.sin(2 * Math.PI * turns),
    cy - len * Math.cos(2 * Math.PI * turns),
  ];
  const [hx, hy] = hand(((hour % 12) + minute / 60) / 12, 48);
  const [mx, my] = hand(minute / 60, 72);
  return (
    <SVG w={200} h={200} className="max-w-[14rem]">
      <circle cx={cx} cy={cy} r={r} className="fill-white stroke-zinc-800" strokeWidth={4} />
      {Array.from({ length: 60 }, (_, i) => {
        const [x1, y1] = hand(i / 60, r - 3);
        const [x2, y2] = hand(i / 60, i % 5 === 0 ? r - 12 : r - 7);
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            className="stroke-zinc-700"
            strokeWidth={i % 5 === 0 ? 2.5 : 1}
          />
        );
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const [x, y] = hand((i + 1) / 12, r - 26);
        return (
          <text
            key={i}
            x={x}
            y={y + 6}
            textAnchor="middle"
            className="fill-zinc-900 text-[17px] font-bold"
          >
            {i + 1}
          </text>
        );
      })}
      <line
        x1={cx}
        y1={cy}
        x2={hx}
        y2={hy}
        className="stroke-zinc-900"
        strokeWidth={7}
        strokeLinecap="round"
      />
      <line
        x1={cx}
        y1={cy}
        x2={mx}
        y2={my}
        className="stroke-rose-600"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r={5} className="fill-zinc-900" />
    </SVG>
  );
}

export function MathsPicture({ v }: { v: MathsVisual; m: Messages }) {
  switch (v.kind) {
    case "objects":
      return (
        <div className="grid grid-cols-5 gap-1 text-3xl leading-none">
          {Array.from({ length: v.count }, (_, i) => (
            <span key={i}>{EMOJI[v.thing]}</span>
          ))}
        </div>
      );
    case "bundles":
      return <Bundles hundreds={v.hundreds} tens={v.tens} ones={v.ones} />;
    case "row":
      return (
        <div className="flex flex-wrap justify-center gap-1 text-3xl">
          {v.things.map((t, i) => (
            <span
              key={i}
              className={`rounded-full p-1 ${v.marked === i + 1 ? "ring-4 ring-rose-500" : ""}`}
            >
              {EMOJI[t]}
            </span>
          ))}
        </div>
      );
    case "bars":
      return (
        <div className="flex w-full max-w-sm flex-col gap-2 border-l-4 border-zinc-800">
          {v.bars.map((b) => (
            <div key={b.label} className="flex items-center gap-2">
              <span className="h-6 rounded-r bg-sky-500" style={{ width: `${b.length * 9}%` }} />
              <span className="text-xl font-bold">{b.label}</span>
            </div>
          ))}
        </div>
      );
    case "clock":
      return <Clock hour={v.hour} minute={v.minute} />;
    case "shape":
      return <ShapePicture shape={v.shape} labels={v.sideLabels} />;
    case "solid":
      return <SolidPicture solid={v.solid} />;
    case "angle":
      return <AnglePicture degrees={v.degrees} />;
    case "lines":
      return <LinesPicture lines={v.lines} />;
    case "circle":
      return <CirclePicture part={v.part} />;
    case "transform":
      return <TransformPicture move={v.move} />;
    case "grid": {
      const u = Math.min(28, 260 / Math.max(v.width, v.height));
      const on = new Set(v.cells.map(([x, y]) => `${x},${y}`));
      return (
        <svg width={v.width * u + 4} height={v.height * u + 4}>
          {Array.from({ length: v.width * v.height }, (_, i) => {
            const [x, y] = [i % v.width, Math.floor(i / v.width)];
            return (
              <rect
                key={i}
                x={2 + x * u}
                y={2 + y * u}
                width={u}
                height={u}
                className={`${on.has(`${x},${y}`) ? "fill-brand-mint" : "fill-white"} stroke-zinc-500`}
                strokeWidth={1}
              />
            );
          })}
        </svg>
      );
    }
    case "stickPattern":
      return <StickPattern pattern={v.pattern} stages={v.stages} />;
    case "flow":
      return (
        <div className="flex flex-wrap items-center justify-center gap-2 text-xl font-bold">
          <span className="rounded-xl border-4 border-sky-600 px-3 py-2">{v.input ?? "?"}</span>
          {v.ops.map((op, i) => (
            <span key={i} className="flex items-center gap-2">
              <span aria-hidden>→</span>
              <span className="rounded-full bg-amber-200 px-3 py-2">{op}</span>
            </span>
          ))}
          <span aria-hidden>→</span>
          <span className="rounded-xl border-4 border-dashed border-rose-500 px-3 py-2">
            {v.output ?? "?"}
          </span>
        </div>
      );
    case "table":
      return (
        <div className="max-w-full overflow-x-auto">
          <table className="border-collapse text-lg">
            <tbody>
              {[v.top, v.bottom].map((head, row) => (
                <tr key={row}>
                  <th className="border-2 border-zinc-700 bg-zinc-100 px-2 py-1 text-left whitespace-nowrap">
                    {head}
                  </th>
                  {v.columns.map((c, i) => (
                    <td
                      key={i}
                      className={`border-2 border-zinc-700 px-2 py-1 text-center font-bold whitespace-nowrap ${c[row] === null ? "bg-rose-50" : ""}`}
                    >
                      {c[row] ?? "?"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "barGraph":
      return <BarGraph bars={v.bars} step={v.step} legend={v.legend} />;
    case "pictograph":
      return (
        <div className="flex flex-col gap-1">
          {v.rows.map((r) => (
            <div key={r.label} className="flex items-center gap-2">
              <span className="w-24 text-right text-base font-semibold">{r.label}</span>
              <span className="text-2xl leading-none">
                {EMOJI[v.thing].repeat(Math.round(r.count / v.per))}
              </span>
            </div>
          ))}
        </div>
      );
    case "tally":
      return (
        <div className="max-w-full overflow-x-auto">
          <table className="border-collapse text-base">
            <tbody>
              {v.rows.map((r) => (
                <tr key={r.label}>
                  <th className="border-2 border-zinc-600 px-2 py-1 text-left font-semibold">
                    {r.label}
                  </th>
                  <td className="border-2 border-zinc-600 px-2 py-1">
                    <TallyMarks count={r.count} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "pie":
      return <Pie slices={v.slices} />;
    case "cuboid":
      return <Cuboid l={v.l} w={v.w} h={v.h} cubes={v.cubes} />;
  }
}
