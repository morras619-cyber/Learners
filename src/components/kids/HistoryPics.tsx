/**
 * The pictures of the history lessons (DRAFT, src/practice/subjects/history.ts): a line of time, three
 * pictures of one street, an old drawing, a pot and a sign with two sides. A year stands exactly where
 * it belongs on the line. Letters and diary pages are words, not drawings: see Board in SubjectTutor.
 */
import type { ReactNode } from "react";
import {
  endOf,
  marksOf,
  type Building,
  type DrawingScene,
  type HistoryScene,
  type PotScene,
  type SignScene,
  type StreetScene,
  type TimeScene,
} from "@/practice/subjects/history";
import { INK, LOOK, PlacePic, SUN, TEAL, TEXT, WIRE, type Box } from "./PlacePic";

const W = 344;
const LEFT = 26;
const LONG = W - 2 * LEFT;
const LINE = 134;
const TRAY = 178;
const CARD = { w: 108, h: 74 };

export const xOf = (s: Pick<TimeScene, "from" | "step">, year: number) =>
  LEFT + ((year - s.from) / (endOf(s) - s.from)) * LONG;
const cardX = (i: number, all: number) => (W - all * 114) / 2 + 3 + i * 114;

const Name = ({
  x,
  y,
  size = 14,
  children,
}: {
  x: number;
  y: number;
  size?: number;
  children: ReactNode;
}) => (
  <text
    x={x}
    y={y}
    fontSize={size}
    {...TEXT}
    stroke="#fff"
    strokeWidth={4}
    strokeLinejoin="round"
    style={{ paintOrder: "stroke" }}
  >
    {children}
  </text>
);

function TimePic({ scene }: { scene: TimeScene }) {
  const x = (year: number) => xOf(scene, year);
  const events = [...scene.events].sort((a, b) => a.year - b.year);
  return (
    <g>
      {scene.lit && (
        <line
          x1={x(scene.lit[0])}
          x2={x(scene.lit[1])}
          y1={LINE}
          y2={LINE}
          stroke={SUN}
          strokeWidth={18}
        />
      )}
      <line
        x1={8}
        x2={W - 14}
        y1={LINE}
        y2={LINE}
        stroke={INK}
        strokeWidth={5}
        strokeLinecap="round"
      />
      <path d={`M${W - 18} ${LINE - 9} L${W - 4} ${LINE} L${W - 18} ${LINE + 9} Z`} fill={INK} />
      {!scene.bare &&
        marksOf(scene).map((y) => (
          <g key={y}>
            <line x1={x(y)} x2={x(y)} y1={LINE - 9} y2={LINE + 9} stroke={INK} strokeWidth={3} />
            <text x={x(y)} y={LINE + 28} fontSize={15} {...TEXT} fill={WIRE}>
              {y}
            </text>
          </g>
        ))}
      {/* High and low in turn, so that near years do not cover each other. */}
      {events.map((e, i) => {
        const top = i % 2 ? 80 : 24;
        return (
          <g key={e.key}>
            <line
              x1={x(e.year)}
              x2={x(e.year)}
              y1={top + 16}
              y2={LINE}
              stroke={LOOK}
              strokeWidth={2.5}
            />
            <circle cx={x(e.year)} cy={LINE} r={6} fill={LOOK} stroke="#fff" strokeWidth={2} />
            <g transform={`translate(${x(e.year)} ${top})`}>
              <PlacePic place={e.key} />
            </g>
            <Name x={x(e.year)} y={top + 30} size={15}>
              {e.year}
            </Name>
          </g>
        );
      })}
      {scene.lit && scene.years && (
        <Name x={(x(scene.lit[0]) + x(scene.lit[1])) / 2} y={LINE - 14} size={20}>
          {scene.lit[1] - scene.lit[0]}
        </Name>
      )}
      {scene.cards?.map((e, i) => (
        <g key={e.key} transform={`translate(${cardX(i, scene.cards!.length)} ${TRAY})`}>
          {/* A card that is on the line leaves its place empty: the others do not move. */}
          {events.some((x) => x.key === e.key) ? (
            <rect
              width={CARD.w}
              height={CARD.h}
              rx={12}
              fill="none"
              stroke="#c5ccda"
              strokeWidth={2}
              strokeDasharray="6 6"
            />
          ) : (
            <g>
              <rect
                width={CARD.w}
                height={CARD.h}
                rx={12}
                fill="#fff8e1"
                stroke={WIRE}
                strokeWidth={2}
              />
              <g transform="translate(30 38)">
                <PlacePic place={e.key} />
              </g>
              <text x={78} y={30} fontSize={14} {...TEXT}>
                {scene.names[e.key]}
              </text>
              <text x={78} y={54} fontSize={18} {...TEXT}>
                {e.year}
              </text>
            </g>
          )}
        </g>
      ))}
      {scene.loose && (
        <g transform={`translate(22 ${TRAY + 8})`}>
          <rect width={300} height={46} rx={12} fill="#fff8e1" stroke={WIRE} strokeWidth={2} />
          <text x={150} y={29} fontSize={17} {...TEXT}>
            {scene.loose}
          </text>
        </g>
      )}
    </g>
  );
}

const PANEL = { w: 108, h: 150 };
const panelX = (i: number) => 4 + i * 114;
/** Where each building stands. No lesson has two of the last three in one street. */
export const STAND: Record<Building, [number, number]> = {
  school: [30, 74],
  church: [78, 74],
  clinic: [54, 122],
  shop: [54, 122],
  dam: [54, 122],
  well: [54, 122],
};
function StreetPic({ scene }: { scene: StreetScene }) {
  return (
    <g>
      {scene.items.map((p, i) => {
        const n = scene.placed.indexOf(p.letter);
        return (
          <g key={p.letter} transform={`translate(${panelX(i)} 0)`}>
            <rect
              x={1.5}
              y={1.5}
              width={PANEL.w - 3}
              height={PANEL.h - 3}
              rx={12}
              fill={n >= 0 ? "#fff8e1" : "#eef6e6"}
              stroke={n >= 0 ? TEAL : "#9fb38c"}
              strokeWidth={n >= 0 ? 4 : 2}
            />
            <path d="M8 96 H100" stroke="#b9b29f" strokeWidth={9} strokeLinecap="round" />
            {p.has.map((k) => {
              const [x, y] = STAND[k];
              return (
                <g key={k} transform={`translate(${x} ${y})`}>
                  <PlacePic place={k} />
                </g>
              );
            })}
            <text x={20} y={27} fontSize={20} {...TEXT}>
              {p.letter}
            </text>
            {n >= 0 && (
              <g>
                <circle cx={88} cy={20} r={13} fill={TEAL} />
                <text x={88} y={26} fontSize={17} {...TEXT} fill="#fff">
                  {n + 1}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** Somebody, 60 high, feet at 0,0. */
const Person = ({
  coat,
  flip,
  skin = "#8a5a3c",
  hair = INK,
}: {
  coat: string;
  flip?: boolean;
  skin?: string;
  hair?: string;
}) => (
  <g
    transform={flip ? "scale(-1 1)" : undefined}
    stroke={INK}
    strokeWidth={2}
    strokeLinejoin="round"
  >
    <path d="M-5 -20 V-2 H-9 M5 -20 V-2 H1" fill="none" strokeWidth={5} strokeLinecap="round" />
    <path d="M-10 -18 L-7 -40 H7 L10 -18 Z" fill={coat} />
    <path d="M6 -37 L17 -26" fill="none" strokeWidth={5} strokeLinecap="round" />
    <circle cy={-49} r={9} fill={skin} />
    <path d="M-9 -50 A9 9 0 0 1 9 -50 Z" fill={hair} />
  </g>
);

const DRAW = { w: W, h: 226 };
const DRAW_SPOTS: Record<string, Box> = {
  shop: { x: 6, y: 34, w: 104, h: 116 },
  cart: { x: 116, y: 66, w: 122, h: 84 },
  pump: { x: 244, y: 50, w: 98, h: 102 },
  date: { x: 92, y: 164, w: 160, h: 58 },
};
function Drawing({ scene }: { scene: DrawingScene }) {
  const line = { stroke: "#4b3a28", strokeWidth: 2.4, strokeLinejoin: "round" as const };
  const lit = scene.lit && DRAW_SPOTS[scene.lit];
  return (
    <g>
      <rect x={1.5} y={1.5} width={W - 3} height={DRAW.h - 3} rx={6} fill="#f3e7cd" {...line} />
      <rect
        x={6}
        y={6}
        width={W - 12}
        height={152}
        fill="#fbf4e2"
        stroke="#c9b48c"
        strokeWidth={1.5}
      />
      <path d="M6 128 H338 V158 H6 Z" fill="#e3d2ab" />
      <path
        d="M150 60 C170 34 200 40 214 56 C236 40 262 44 280 62"
        fill="none"
        stroke="#c9b48c"
        strokeWidth={2.5}
      />
      {/* The shop */}
      <g {...line} fill="#eadcbc">
        <rect x={14} y={72} width={88} height={70} />
        <path d="M8 74 L20 46 H96 L108 74 Z" fill="#c9a26b" />
        <rect x={64} y={96} width={26} height={46} fill="#8c6a45" />
        <rect x={24} y={94} width={30} height={24} fill="#fff" />
        <path d="M30 118 V108 H36 V118 M42 118 V104 H48 V118" fill="#c2553d" strokeWidth={1.6} />
      </g>
      {/* The horse and cart */}
      <g {...line}>
        <path d="M122 104 H166 L162 124 H126 Z" fill="#b98955" />
        <path d="M130 104 V92 H144 V104 M144 104 V96 H158 V104" fill="#e0c48e" />
        <circle cx={144} cy={134} r={14} fill="#fbf4e2" strokeWidth={3} />
        <path d="M144 120 V148 M130 134 H158" strokeWidth={2} />
        <path d="M164 114 H190" fill="none" />
        <path
          d="M182 126 C180 108 188 104 200 106 H212 L222 84 L228 78 L230 86 L236 94 L232 99 L225 97 L220 118 L218 146 H213 L212 126 H194 L192 146 H187 Z"
          fill="#a87c50"
        />
        <path
          d="M221 86 C214 92 212 100 211 106 M183 112 C178 118 178 126 180 132"
          fill="none"
          strokeWidth={3.4}
        />
      </g>
      {/* The pump, with two people at work: one lifts the handle, one holds the bucket. */}
      <g {...line}>
        <path d="M300 144 V82 H312 V144 Z" fill="#8d97a8" />
        <path d="M306 82 V74 L314 106" fill="none" strokeWidth={4} strokeLinecap="round" />
        <path d="M300 96 H288 V104" fill="none" strokeWidth={5} />
        <path d="M288 108 V122" stroke="#5aa9dc" strokeWidth={4} strokeLinecap="round" />
        <path d="M279 124 H297 L294 144 H282 Z" fill="#b9c3d3" />
      </g>
      <g transform="translate(262 146)">
        <Person coat="#c98a5a" skin="#6b4329" />
      </g>
      <g transform="translate(327 147)">
        <Person coat="#8aa07a" skin="#efc9a4" hair="#9a6a3a" flip />
      </g>
      {/* The shopkeeper at the door */}
      <g transform="translate(77 143) scale(0.8)">
        <Person coat="#b7793f" skin="#b98058" />
      </g>
      <text x={172} y={201} fontSize={26} {...TEXT} fill="#4b3a28" fontStyle="italic">
        {scene.year}
      </text>
      {lit && (
        <rect
          x={lit.x}
          y={lit.y}
          width={lit.w}
          height={lit.h}
          rx={12}
          fill="none"
          stroke={LOOK}
          strokeWidth={4}
        />
      )}
    </g>
  );
}

const POT_SPOTS: Record<string, Box> = {
  rim: { x: 96, y: 4, w: 124, h: 56 },
  handle: { x: 226, y: 48, w: 70, h: 74 },
  bottom: { x: 92, y: 132, w: 132, h: 62 },
};
function Pot({ scene }: { scene: PotScene }) {
  const lit = scene.lit && POT_SPOTS[scene.lit];
  const shape = "M112 40 C70 70 66 128 104 168 C120 186 196 186 212 168 C250 128 246 70 204 40 Z";
  return (
    <g>
      <ellipse cx={158} cy={186} rx={84} ry={8} fill="#e4e0d4" />
      <path
        d="M222 62 C286 48 286 120 238 116"
        fill="none"
        stroke={INK}
        strokeWidth={17}
        strokeLinecap="round"
      />
      <path
        d="M222 62 C286 48 286 120 238 116"
        fill="none"
        stroke="#c27a4c"
        strokeWidth={12}
        strokeLinecap="round"
      />
      <path d={shape} fill="#c27a4c" stroke={INK} strokeWidth={3} />
      <clipPath id="subject-pot">
        <path d={shape} />
      </clipPath>
      <path
        d="M60 150 C84 138 100 156 122 142 C146 130 166 154 190 140 C214 132 236 150 260 140 V200 H60 Z"
        fill="#1d1a18"
        clipPath="url(#subject-pot)"
      />
      <path
        d="M88 96 C128 108 188 108 228 96"
        fill="none"
        stroke="#8d4f2b"
        strokeWidth={3}
        strokeDasharray="9 7"
      />
      <path
        d="M104 26 H134 L142 38 L152 30 L160 40 L168 26 H212 L206 46 H110 Z"
        fill="#d79266"
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {lit && (
        <rect
          x={lit.x}
          y={lit.y}
          width={lit.w}
          height={lit.h}
          rx={14}
          fill="none"
          stroke={LOOK}
          strokeWidth={4}
        />
      )}
    </g>
  );
}

function Sign({ scene }: { scene: SignScene }) {
  const board = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const };
  return (
    <g>
      <path d="M10 176 H334" stroke="#b9b29f" strokeWidth={8} strokeLinecap="round" />
      <path d="M134 172 V150 M210 172 V150" {...board} strokeWidth={6} />
      <path d="M172 26 L104 52 V150 L172 156 Z" fill="#dff0fb" {...board} />
      <path d="M172 26 L240 52 V150 L172 156 Z" fill="#39406b" {...board} />
      <g transform="translate(138 96)">
        <circle r={14} fill={SUN} stroke="#e59a1c" strokeWidth={2} />
        {Array.from({ length: 8 }, (_, i) => (
          <line
            key={i}
            transform={`rotate(${i * 45})`}
            x1={19}
            x2={26}
            stroke="#e59a1c"
            strokeWidth={4}
            strokeLinecap="round"
          />
        ))}
      </g>
      <path d="M212 76 A22 22 0 1 0 212 118 A17 17 0 1 1 212 76 Z" fill="#fff3cf" />
      <g transform="translate(48 172) scale(1.35)">
        <Person coat="#e98270" />
      </g>
      <g transform="translate(296 172) scale(1.35)">
        <Person coat="#5aa9dc" flip />
      </g>
      {scene.names.map((n, i) => (
        <Name key={n} x={i ? 296 : 48} y={82} size={18}>
          {n}
        </Name>
      ))}
    </g>
  );
}

export function historySize(scene: HistoryScene): { w: number; h: number } {
  switch (scene.kind) {
    case "time":
      return { w: W, h: scene.cards ? TRAY + CARD.h + 2 : scene.loose ? TRAY + 56 : 168 };
    case "street":
      return { w: W, h: PANEL.h };
    case "drawing":
      return DRAW;
    case "pot":
      return { w: 320, h: 198 };
    case "sign":
      return { w: W, h: 182 };
    case "pages":
      return { w: W, h: 200 };
  }
}

export function historySpot(
  scene: TimeScene | StreetScene | DrawingScene | PotScene,
  id: string,
): Box & { quiet?: true } {
  switch (scene.kind) {
    case "time": {
      const card = scene.cards?.findIndex((c) => c.key === id) ?? -1;
      if (card >= 0) return { x: cardX(card, scene.cards!.length), y: TRAY, ...CARD, quiet: true };
      const marks = marksOf(scene);
      const [a, b] = [xOf(scene, marks[Number(id)]), xOf(scene, marks[Number(id) + 1])];
      // Without years under the line the box hangs lower, clear of the years above it.
      return { x: a, y: LINE - (scene.bare ? 18 : 29), w: b - a, h: 58 };
    }
    case "street":
      return { x: panelX("ABC".indexOf(id)), y: 0, w: PANEL.w, h: PANEL.h, quiet: true };
    case "drawing":
      return DRAW_SPOTS[id];
    case "pot":
      return POT_SPOTS[id];
  }
}

export function HistoryPic({ scene }: { scene: HistoryScene }): ReactNode {
  switch (scene.kind) {
    case "time":
      return <TimePic scene={scene} />;
    case "street":
      return <StreetPic scene={scene} />;
    case "drawing":
      return <Drawing scene={scene} />;
    case "pot":
      return <Pot scene={scene} />;
    case "sign":
      return <Sign scene={scene} />;
    case "pages":
      return null;
  }
}
