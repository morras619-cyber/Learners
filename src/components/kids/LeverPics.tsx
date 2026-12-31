/**
 * The pictures of the lever lessons (DRAFT, src/practice/subjects/lever.ts). The plank turns by the
 * real angle for its pivot, so the two ends move exactly as far as they would.
 */
import type { ReactNode } from "react";
import {
  PLANK,
  tiltOf,
  type BuildScene,
  type LeverPart,
  type LeverScene,
  type LeverScenes,
  type LeversScene,
  type ToolName,
  type ToolScene,
} from "@/practice/subjects/lever";
import { INK, SUN, TEAL, TEXT, WIRE, type Box } from "./PlacePic";

const W = 344;
const U = 36;
/** Room beside the plank for the arrows. */
const WIDE = 390;
const X0 = (WIDE - PLANK * U) / 2;
const GROUND = 136;
/** Half the plank. The pivot is as high as this lifts the middle of the plank. */
const HALF = 5;
const HIGH = 22;
const WOOD = "#c99a5b";
const BRICK = "#c2572f";
const PUSH = "#1d5fbf";
const COLOR: Record<LeverPart, string> = { pivot: TEAL, load: BRICK, effort: PUSH };

const outline = {
  stroke: "#fff",
  strokeWidth: 5,
  strokeLinejoin: "round" as const,
  style: { paintOrder: "stroke" as const },
};
const Name = ({
  x,
  y,
  part,
  children,
}: {
  x: number;
  y: number;
  part: LeverPart;
  children: ReactNode;
}) => (
  <text x={x} y={y} fontSize={17} {...TEXT} {...outline} fill={COLOR[part]}>
    {children}
  </text>
);
/** The number of rows is what the bricks need; the middle is at x = 0, the bottom at y = 0. */
const wide = (n: number) => Math.min(3, Math.max(1, Math.ceil(n / 3)));
const tall = (n: number) => Math.ceil(n / wide(n)) * 11;
const Bricks = ({ n, color = BRICK }: { n: number; color?: string }) => {
  const cols = wide(n);
  return Array.from({ length: n }, (_, i) => (
    <rect
      key={i}
      x={-cols * 9 + (i % cols) * 18}
      y={-11 * (Math.floor(i / cols) + 1)}
      width={18}
      height={11}
      fill={color}
      stroke="#fff"
      strokeWidth={1.5}
    />
  ));
};
const Pivot = ({ x, y, h }: { x: number; y: number; h: number }) => (
  <path
    d={`M${x} ${y} L${x + h * 0.8} ${y + h} H${x - h * 0.8} Z`}
    fill={TEAL}
    stroke={INK}
    strokeWidth={2}
    strokeLinejoin="round"
  />
);
/** An arrow from one height to another. */
const Arrow = ({ x, from, to, color }: { x: number; from: number; to: number; color: string }) => {
  const d = Math.sign(to - from) * 8;
  return (
    <path
      d={`M${x} ${from} V${to} M${x - 7} ${to - d} L${x} ${to} L${x + 7} ${to - d}`}
      fill="none"
      stroke={color}
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
};

/** Where the two ends of the plank are. */
export function endsOf(s: LeverScene) {
  const flat = GROUND - HALF;
  if (s.pivot === undefined) return { angle: 0, load: flat, effort: flat };
  const tilt = tiltOf(s);
  if (tilt === "level") return { angle: 0, load: flat - HIGH, effort: flat - HIGH };
  const up = tilt === "up";
  // The end that is down rests on the ground.
  const arm = (up ? PLANK - s.pivot : s.pivot) * U;
  const angle = Math.asin(HIGH / arm) * (up ? 1 : -1);
  const y = (marks: number) => flat - HIGH + Math.sin(angle) * marks * U;
  return { angle, load: y(-s.pivot), effort: y(PLANK - s.pivot) };
}

function Lever({ scene }: { scene: LeverScene }) {
  const { angle, load, effort } = endsOf(scene);
  const at = scene.pivot ?? PLANK / 2;
  const px = X0 + at * U;
  const py = scene.pivot === undefined ? GROUND - HALF : GROUND - HALF - HIGH;
  const half = PLANK * U + U;
  const place = (marks: number) => px + Math.cos(angle) * (marks - at) * U;
  const [lx, ex] = [place(0), place(PLANK)];
  const top = (y: number, n: number) => y - HALF - tall(n) - 7;
  const named = (name: string, more?: string) => (more ? `${name}: ${more}` : name);
  const before = scene.moved && endsOf({ ...scene, tried: undefined });
  return (
    <g>
      <rect x={0} y={GROUND} width={WIDE} height={8} rx={4} fill="#cfe5b6" />
      {before && (
        <rect
          transform={`translate(${px} ${py}) rotate(${(before.angle * 180) / Math.PI})`}
          x={-at * U - U / 2}
          y={-HALF}
          width={half}
          height={HALF * 2}
          rx={3}
          fill="none"
          stroke={WIRE}
          strokeWidth={2}
          strokeDasharray="5 6"
        />
      )}
      {scene.pivot !== undefined && <Pivot x={px} y={py + HALF} h={HIGH} />}
      <g transform={`translate(${px} ${py}) rotate(${(angle * 180) / Math.PI})`}>
        <rect
          x={-at * U - U / 2}
          y={-HALF}
          width={half}
          height={HALF * 2}
          rx={3}
          fill={WOOD}
          stroke={INK}
          strokeWidth={2}
        />
        {Array.from({ length: PLANK + 1 }, (_, i) => (
          <line
            key={i}
            x1={(i - at) * U}
            x2={(i - at) * U}
            y1={-HALF}
            y2={HALF}
            stroke={INK}
            strokeWidth={2}
          />
        ))}
        <g transform={`translate(${-at * U} ${-HALF})`}>
          <Bricks n={scene.load} />
        </g>
        <g transform={`translate(${(PLANK - at) * U} ${-HALF})`}>
          <Bricks n={scene.effort} color={PUSH} />
        </g>
      </g>
      {scene.pivot === undefined &&
        [2, 4, 6].map((p) => (
          <text key={p} x={X0 + p * U} y={GROUND - 28} fontSize={24} {...TEXT} fill={TEAL}>
            ▲
          </text>
        ))}
      {before && (
        <g>
          <Arrow x={lx - 41} from={before.load} to={load} color={BRICK} />
          <Arrow x={ex + 41} from={before.effort} to={effort} color={PUSH} />
        </g>
      )}
      {/* A load high up leaves no room above it: then its name goes beside it. */}
      <Name
        x={before ? lx + (top(load, scene.load) < 20 ? 72 : 14) : Math.max(lx, 44)}
        y={Math.max(20, top(load, scene.load))}
        part="load"
      >
        {named(scene.names.load, scene.moved?.load)}
      </Name>
      <Name
        x={before ? ex - 30 : Math.min(ex, WIDE - 52)}
        y={top(effort, scene.effort)}
        part="effort"
      >
        {named(scene.names.effort, scene.effort ? scene.moved?.effort : "?")}
      </Name>
    </g>
  );
}

/* ---- Three levers to compare ---- */

const ROW = 60;
const LX = 52;
const LU = (W - LX - 24) / PLANK;
function Levers({ scene }: { scene: LeversScene }) {
  return scene.items.map((item, i) => {
    const x = (marks: number) => LX + (item.mirrored ? PLANK - marks : marks) * LU;
    return (
      <g key={i} transform={`translate(0 ${i * ROW})`}>
        <rect
          x={1.5}
          y={2}
          width={W - 3}
          height={ROW - 4}
          rx={12}
          fill="#fff"
          stroke="#c5ccda"
          strokeWidth={2}
        />
        <circle cx={18} cy={ROW / 2} r={12} fill={INK} />
        <text x={18} y={ROW / 2 + 6} fontSize={16} {...TEXT} fill="#fff">
          {i + 1}
        </text>
        <Pivot x={x(item.pivot)} y={41} h={13} />
        <rect
          x={LX - 14}
          y={34}
          width={PLANK * LU + 28}
          height={7}
          rx={2}
          fill={WOOD}
          stroke={INK}
          strokeWidth={1.5}
        />
        <g transform={`translate(${x(0)} 34) scale(0.6)`}>
          <Bricks n={scene.load} />
        </g>
        <Arrow x={x(PLANK)} from={9} to={31} color={PUSH} />
        <Name x={x(PLANK) + (item.mirrored ? 34 : -34)} y={24} part="effort">
          {scene.names.effort}
        </Name>
      </g>
    );
  });
}

/* ---- Real tools ---- */

type P = { x: number; y: number };
/** Where the three parts are in each drawing. */
export const PLACES: Record<ToolName, Record<LeverPart, P>> = {
  crowbar: { load: { x: 74, y: 128 }, pivot: { x: 146, y: 101 }, effort: { x: 300, y: 44 } },
  press: { pivot: { x: 40, y: 88 }, load: { x: 112, y: 92 }, effort: { x: 290, y: 90 } },
  tongs: { pivot: { x: 36, y: 78 }, effort: { x: 160, y: 78 }, load: { x: 306, y: 78 } },
  broom: { pivot: { x: 48, y: 26 }, effort: { x: 158, y: 70 }, load: { x: 290, y: 123 } },
  suitcase: { pivot: { x: 60, y: 130 }, load: { x: 150, y: 88 }, effort: { x: 300, y: 30 } },
};
/** Where the name goes, away from the drawing. */
const NAMES: Record<ToolName, Record<LeverPart, P>> = {
  crowbar: { load: { x: 84, y: 158 }, pivot: { x: 176, y: 158 }, effort: { x: 262, y: 32 } },
  press: { pivot: { x: 40, y: 126 }, load: { x: 112, y: 144 }, effort: { x: 238, y: 96 } },
  tongs: { pivot: { x: 36, y: 116 }, effort: { x: 160, y: 20 }, load: { x: 306, y: 126 } },
  broom: { pivot: { x: 98, y: 20 }, effort: { x: 212, y: 58 }, load: { x: 222, y: 140 } },
  suitcase: { pivot: { x: 60, y: 162 }, load: { x: 104, y: 56 }, effort: { x: 290, y: 66 } },
};
const metal = { fill: "none", stroke: "#7d889c", strokeWidth: 9, strokeLinecap: "round" as const };
/** Fingers, seen from the side. */
const Hand = ({ x, y }: P) => (
  <g transform={`translate(${x} ${y})`} fill="#a8703f" stroke={INK} strokeWidth={1.5}>
    {[-12, -4, 4, 12].map((d) => (
      <rect key={d} x={d - 4} y={-9} width={8} height={18} rx={4} />
    ))}
  </g>
);
const DRAWN: Record<ToolName, () => ReactNode> = {
  crowbar: () => (
    <g>
      <rect y={138} width={W} height={6} rx={3} fill="#cfe5b6" />
      <rect x={126} y={106} width={40} height={32} fill={BRICK} stroke={INK} strokeWidth={2} />
      <path d="M70 130 L306 42" {...metal} />
      <g transform="rotate(-3 14 138)">
        <rect
          x={10}
          y={62}
          width={84}
          height={64}
          rx={3}
          fill={WOOD}
          stroke={INK}
          strokeWidth={2.5}
        />
        <path d="M10 83 H94 M10 105 H94" stroke={INK} strokeWidth={1.5} />
      </g>
      <Hand x={300} y={44} />
      <Arrow x={330} from={36} to={74} color={PUSH} />
    </g>
  ),
  press: () => (
    <g>
      <path d="M40 88 L318 116" {...metal} />
      <path d="M86 78 H138 V112 Q112 124 86 112 Z" fill="#dfe4ec" stroke={INK} strokeWidth={2} />
      <ellipse cx={112} cy={92} rx={19} ry={12} fill="#fff8e1" stroke={INK} strokeWidth={1.5} />
      <path d="M40 88 L318 60" {...metal} />
      <path d="M112 78 V84" stroke={INK} strokeWidth={12} />
      <path
        d="M96 120 V130 M106 122 V134 M118 122 V134 M128 120 V130"
        stroke="#d9c79a"
        strokeWidth={4}
      />
      <circle cx={40} cy={88} r={9} fill={SUN} stroke={INK} strokeWidth={2} />
      <Hand x={290} y={62} />
      <Hand x={290} y={114} />
      <Arrow x={290} from={16} to={46} color={PUSH} />
      <Arrow x={290} from={158} to={130} color={PUSH} />
    </g>
  ),
  tongs: () => (
    <g>
      <path d="M36 78 Q150 34 322 62" {...metal} />
      <path d="M36 78 Q150 122 322 94" {...metal} />
      <ellipse cx={306} cy={78} rx={26} ry={13} fill="#9c4a33" stroke={INK} strokeWidth={2} />
      <circle cx={36} cy={78} r={9} fill={SUN} stroke={INK} strokeWidth={2} />
      <Hand x={160} y={54} />
      <Hand x={160} y={102} />
      <Arrow x={196} from={22} to={46} color={PUSH} />
      <Arrow x={196} from={136} to={110} color={PUSH} />
    </g>
  ),
  broom: () => (
    <g>
      <rect y={148} width={W} height={6} rx={3} fill="#cfe5b6" />
      <path d="M30 19 L284 120" stroke={WOOD} strokeWidth={9} strokeLinecap="round" />
      <path
        d="M270 112 L304 124 L322 146 H250 Z"
        fill="#e0b03c"
        stroke={INK}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <path d="M270 144 L278 122 M288 144 V126 M306 144 L296 126" stroke={INK} strokeWidth={1.5} />
      <Hand x={48} y={26} />
      <Hand x={158} y={70} />
      <path
        d="M150 98 H190 M182 90 L191 98 L182 106"
        fill="none"
        stroke={PUSH}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  ),
  suitcase: () => (
    <g>
      <rect y={144} width={W} height={6} rx={3} fill="#cfe5b6" />
      <g transform="translate(60 130) rotate(-22.6)">
        <path d="M140 -10 H262 M140 10 H262 M262 -16 V16" {...metal} strokeWidth={5} />
        <rect
          x={8}
          y={-28}
          width={166}
          height={52}
          rx={9}
          fill="#5b7fb8"
          stroke={INK}
          strokeWidth={2.5}
        />
        <path d="M44 -28 V24 M136 -28 V24" stroke={INK} strokeWidth={2} />
      </g>
      <circle cx={60} cy={130} r={14} fill={INK} />
      <circle cx={60} cy={130} r={5} fill="#fff" />
      <Hand x={300} y={30} />
      <Arrow x={332} from={62} to={24} color={PUSH} />
    </g>
  ),
};
function Tool({ scene }: { scene: ToolScene }) {
  const Draw = DRAWN[scene.tool];
  return (
    <g>
      <Draw />
      {(["load", "pivot", "effort"] as const).map((p) => {
        const { x, y } = PLACES[scene.tool][p];
        const known = scene.named.includes(p);
        return (
          <g key={p}>
            <circle
              cx={x}
              cy={y}
              r={10}
              fill={known ? COLOR[p] : "#fff"}
              stroke={known ? "#fff" : INK}
              strokeWidth={3}
            />
            {known && (
              <Name x={NAMES[scene.tool][p].x} y={NAMES[scene.tool][p].y} part={p}>
                {scene.names[p]}
              </Name>
            )}
          </g>
        );
      })}
    </g>
  );
}

/* ---- Build one ---- */

const buildX = (i: number) => 54 + i * 118;
const STICK = 76;
function Build({ scene }: { scene: BuildScene }) {
  return (
    <g>
      <rect
        x={20}
        y={STICK - 5}
        width={304}
        height={10}
        rx={4}
        fill={WOOD}
        stroke={INK}
        strokeWidth={2}
      />
      {scene.places.map((p, i) => {
        const x = buildX(i);
        if (!p)
          return (
            <g key={i}>
              <circle
                cx={x}
                cy={STICK}
                r={22}
                fill="#fff"
                stroke={WIRE}
                strokeWidth={3}
                strokeDasharray="7 6"
              />
              <text x={x} y={STICK + 8} fontSize={22} {...TEXT}>
                {i + 1}
              </text>
            </g>
          );
        return (
          <g key={i}>
            {p === "pivot" && <Pivot x={x} y={STICK + 5} h={28} />}
            {p === "load" && (
              <g transform={`translate(${x} ${STICK - 5})`}>
                <Bricks n={scene.load ?? 4} />
              </g>
            )}
            {p === "effort" && <Arrow x={x} from={STICK + 36} to={STICK + 10} color={PUSH} />}
            <Name x={x} y={p === "load" ? STICK - 34 : STICK + 56} part={p}>
              {scene.names[p]}
              {p === "effort" && scene.load ? `: ${scene.effort ?? "?"}` : ""}
              {p === "load" && scene.load ? `: ${scene.load}` : ""}
            </Name>
          </g>
        );
      })}
    </g>
  );
}

export function leverSize(scene: LeverScenes) {
  switch (scene.kind) {
    case "lever":
      return { w: WIDE, h: 146 };
    case "levers":
      return { w: W, h: scene.items.length * ROW };
    case "tool":
      return { w: W, h: 164 };
    case "build":
      return { w: W, h: 142 };
  }
}
export function leverSpot(scene: LeverScenes, id: string): Box & { quiet?: true } {
  switch (scene.kind) {
    case "lever":
      return { x: X0 + Number(id) * U - 33, y: GROUND - 58, w: 66, h: 66 };
    case "levers":
      return { x: 2, y: Number(id) * ROW + 2, w: W - 4, h: ROW - 4, quiet: true };
    case "tool": {
      const { x, y } = PLACES[scene.tool][id as LeverPart];
      return { x: x - 30, y: Math.min(y - 30, 104), w: 60, h: 60 };
    }
    case "build":
      return { x: buildX(Number(id)) - 30, y: STICK - 30, w: 60, h: 60, quiet: true };
  }
}
export function LeverPic({ scene }: { scene: LeverScenes }): ReactNode {
  switch (scene.kind) {
    case "lever":
      return <Lever scene={scene} />;
    case "levers":
      return <Levers scene={scene} />;
    case "tool":
      return <Tool scene={scene} />;
    case "build":
      return <Build scene={scene} />;
  }
}
