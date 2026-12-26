/**
 * The pictures of the subject lessons (DRAFT, src/practice/subjects): light SVG drawings made from
 * data. Whether a bulb is on, where a place is and how long a line is, is worked out by the same
 * code as the words. Every picture has a box (`W` × `H`) and places that can be tapped inside it.
 */
import type { ReactNode } from "react";
import { formatNumber } from "@/practice/numbers";
import {
  breakAt,
  conducts,
  works,
  type ChainScene,
  type CircuitScene,
  type Device,
  type ItemKey,
  type Part,
} from "@/practice/subjects/circuit";
import { cmOf, type ScaleScene } from "@/practice/subjects/scale";
import {
  at,
  COLS,
  DIRS,
  LETTERS,
  NUMBERS,
  ROWS,
  STEP,
  type Dir,
  type PlaceKey,
  type RoseScene,
  type TownScene,
} from "@/practice/subjects/town";
import type { Lang, Scene } from "@/practice/subjects/types";
import { AF } from "@/practice/subjects/words-af";
import { EN } from "@/practice/subjects/words-en";

const INK = "#1b2540";
const TEAL = "#105b56";
const WIRE = "#4a5573";
const SUN = "#ffc83d";
const LOOK = "#c2410c";
const TEXT = { fontWeight: 800, fill: INK, textAnchor: "middle" as const };

type Box = { x: number; y: number; w: number; h: number };

/* ---- Circuits ---- */

const CIRCUIT = { w: 320, h: 216 };
const SPOTS: Record<Part, Box> = {
  left: { x: 6, y: 66, w: 72, h: 84 },
  device: { x: 118, y: 0, w: 84, h: 84 },
  right: { x: 242, y: 66, w: 72, h: 84 },
  cell: { x: 104, y: 146, w: 112, h: 66 },
};
/** From the + of the cell to the device, and from the device back to the other end. */
const LEFT = "M112 180 H42 V56 H142";
const RIGHT = "M178 56 H278 V180 H208";

function Rays({ r }: { r: number }) {
  return (
    <g stroke="#f59e2b" strokeWidth={4} strokeLinecap="round">
      {[-150, -120, -90, -60, -30].map((d) => {
        const [x, y] = [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)];
        return <line key={d} x1={x * r} y1={y * r} x2={x * (r + 9)} y2={y * (r + 9)} />;
      })}
    </g>
  );
}
/** A bulb with its glass at 0,0. */
function Bulb({ on }: { on: boolean }) {
  return (
    <g>
      {on && <Rays r={23} />}
      {on && <circle r={24} fill={SUN} opacity={0.35} />}
      <path
        d="M-8 16 C-8 10 -16 6 -16 -3 A16 16 0 1 1 16 -3 C16 6 8 10 8 16 Z"
        fill={on ? SUN : "#eef1f6"}
        stroke={INK}
        strokeWidth={2.5}
      />
      <path
        d="M-5 14 L-5 0 L0 5 L5 0 L5 14"
        fill="none"
        stroke={on ? "#b45309" : "#9aa3b5"}
        strokeWidth={2}
      />
      <rect
        x={-8}
        y={16}
        width={16}
        height={9}
        rx={2}
        fill="#9aa3b5"
        stroke={INK}
        strokeWidth={2}
      />
    </g>
  );
}
function DevicePic({ device, on, loose }: { device: Device; on: boolean; loose?: boolean }) {
  if (device === "bulb")
    return (
      <g>
        <g transform={loose ? "translate(10 -10) rotate(22)" : "translate(0 0)"}>
          <Bulb on={on} />
        </g>
        <path
          d="M-19 26 V38 H19 V26"
          fill="none"
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      </g>
    );
  if (device === "motor")
    return (
      <g>
        <rect
          x={-19}
          y={14}
          width={38}
          height={26}
          rx={6}
          fill="#5b8fd6"
          stroke={INK}
          strokeWidth={2.5}
        />
        <g className={on ? "subject-spin" : undefined}>
          {[0, 120, 240].map((d) => (
            <ellipse
              key={d}
              cx={0}
              cy={-15}
              rx={7.5}
              ry={14}
              transform={`rotate(${d})`}
              fill="#e98270"
              stroke={INK}
              strokeWidth={2}
            />
          ))}
        </g>
        <circle r={5} fill={INK} />
        {on && (
          <g fill="none" stroke="#5b8fd6" strokeWidth={3} strokeLinecap="round">
            <path d="M-33 -14 A36 36 0 0 1 -14 -33" />
            <path d="M33 -14 A36 36 0 0 0 14 -33" />
          </g>
        )}
      </g>
    );
  return (
    <g>
      <rect
        x={-21}
        y={0}
        width={42}
        height={39}
        rx={7}
        fill="#8b80e8"
        stroke={INK}
        strokeWidth={2.5}
      />
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => (
          <circle key={`${r}${c}`} cx={-10 + c * 10} cy={10 + r * 9} r={2.4} fill={INK} />
        )),
      )}
      {on && (
        <g fill="none" stroke="#5b4fcf" strokeWidth={3.5} strokeLinecap="round">
          <path d="M-13 -9 A19 19 0 0 1 13 -9" />
          <path d="M-21 -17 A30 30 0 0 1 21 -17" />
        </g>
      )}
    </g>
  );
}

/** The cell lies on its side, + on the left. A flat one has an empty gauge. */
function Cell({ flat }: { flat: boolean }) {
  return (
    <g>
      <rect
        x={108}
        y={172}
        width={8}
        height={16}
        rx={2}
        fill="#9aa3b5"
        stroke={INK}
        strokeWidth={2}
      />
      <rect
        x={116}
        y={161}
        width={92}
        height={38}
        rx={8}
        fill="#fff"
        stroke={INK}
        strokeWidth={2.5}
      />
      <path
        d="M124 161 H150 V199 H124 A8 8 0 0 1 116 191 V169 A8 8 0 0 1 124 161 Z"
        fill="#e98270"
        stroke={INK}
        strokeWidth={2.5}
      />
      <path d="M126 180 H140 M133 173 V187" stroke="#fff" strokeWidth={3.5} />
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={156 + i * 13}
          y={170}
          width={10}
          height={20}
          rx={2}
          fill={flat ? "#eef1f6" : "#2ea043"}
          stroke={INK}
          strokeWidth={1.5}
        />
      ))}
      <path d="M196 180 H203" stroke={INK} strokeWidth={3} />
    </g>
  );
}

const STEEL = "#aab4c5";
const LOOKS: Record<ItemKey, string> = {
  nail: STEEL,
  coin: STEEL,
  key: STEEL,
  spoon: STEEL,
  ruler: STEEL,
  marble: "#9ad0e8",
  cup: "#f4efe4",
  chalk: "#ffffff",
  eraser: "#f3a6b4",
  card: "#c79a63",
  plasticSpoon: STEEL,
  woodKey: STEEL,
  cardCoin: STEEL,
};
/** A thing to test, lying down, about 56 wide, in the middle at 0,0. */
function Item({ item }: { item: ItemKey }) {
  const p = { fill: LOOKS[item], stroke: INK, strokeWidth: 2 };
  switch (item) {
    case "nail":
      return <path d="M-28 -8 H-23 V-3 H20 L28 0 L20 3 H-23 V8 H-28 Z" {...p} />;
    case "coin":
    case "cardCoin":
      return (
        <g>
          <circle r={24} {...p} />
          <circle r={17} fill="none" stroke={INK} strokeWidth={1.5} opacity={0.6} />
        </g>
      );
    case "key":
    case "woodKey":
      return (
        <g>
          <path d="M-6 -4 H28 V9 H22 V4 H17 V9 H11 V4 H-6 Z" {...p} />
          <circle cx={-15} r={12} {...p} />
          <circle cx={-17} r={4.5} fill="#fff" stroke={INK} strokeWidth={1.5} />
        </g>
      );
    case "spoon":
    case "plasticSpoon":
      return (
        <g>
          <rect x={-8} y={-3} width={37} height={6} rx={3} {...p} />
          <ellipse cx={-16} rx={13} ry={9.5} {...p} />
        </g>
      );
    case "ruler":
      return (
        <g>
          <rect x={-29} y={-9} width={58} height={18} rx={2} {...p} />
          <path
            d="M-20 -9 V-1 M-10 -9 V-4 M0 -9 V-1 M10 -9 V-4 M20 -9 V-1"
            stroke={INK}
            strokeWidth={1.5}
          />
        </g>
      );
    case "marble":
      return (
        <g>
          <circle r={22} {...p} />
          <path
            d="M-9 -12 A15 15 0 0 1 4 -15"
            fill="none"
            stroke="#fff"
            strokeWidth={5}
            strokeLinecap="round"
          />
          <path d="M-12 8 C-4 -2 6 14 14 2" fill="none" stroke="#3b82c4" strokeWidth={4} />
        </g>
      );
    case "cup":
      return (
        <g>
          <path d="M14 -8 A11 11 0 0 1 14 12" fill="none" stroke={INK} strokeWidth={5} />
          <path d="M-24 -17 H16 L12 17 H-19 Z" {...p} />
          <path d="M-16 -9 L-13 8" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
        </g>
      );
    case "chalk":
      return <rect x={-28} y={-7} width={56} height={14} rx={5} {...p} />;
    case "eraser":
      return (
        <g>
          <rect x={-26} y={-12} width={52} height={24} rx={6} {...p} />
          <path
            d="M2 -12 V12 H20 A6 6 0 0 0 26 6 V-6 A6 6 0 0 0 20 -12 Z"
            fill="#7fa8d8"
            stroke={INK}
            strokeWidth={2}
          />
        </g>
      );
    case "card":
      return (
        <g>
          <path d="M-28 -13 L26 -16 L28 13 L-25 16 Z" {...p} />
          <path d="M-22 -4 L22 -6 M-21 6 L23 4" stroke="#a5773f" strokeWidth={2} />
        </g>
      );
  }
}

/** Two wire ends with nothing between them, upright at x. */
const Gap = ({ x }: { x: number }) => (
  <g>
    <rect x={x - 9} y={88} width={18} height={44} fill="#fff" />
    <circle cx={x} cy={88} r={6} fill="#d8a53a" stroke={INK} strokeWidth={2} />
    <circle cx={x} cy={132} r={6} fill="#d8a53a" stroke={INK} strokeWidth={2} />
  </g>
);

/** `dark`: a small one to compare. The child reads the path, so nothing is on yet. */
function Circuit({ scene, lang, dark }: { scene: CircuitScene; lang: Lang; dark?: boolean }) {
  const on = works(scene) && !dark;
  const stop = breakAt(scene);
  const back = scene.sameEnd ? "M178 56 H278 V208 H94 V184" : RIGHT;
  const trace = (p: Part) => scene.traced?.includes(p);
  // The yellow path never crosses a gap.
  const [traceLeft, traceRight] = [LEFT, stop === "right" ? "M178 56 H278 V86" : RIGHT];
  const wire = { fill: "none", stroke: WIRE, strokeWidth: 7, strokeLinejoin: "round" as const };
  return (
    <g>
      {trace("left") && (
        <path d={traceLeft} fill="none" stroke={SUN} strokeWidth={18} strokeLinejoin="round" />
      )}
      {trace("right") && (
        <path d={traceRight} fill="none" stroke={SUN} strokeWidth={18} strokeLinejoin="round" />
      )}
      {trace("device") && <circle cx={160} cy={34} r={42} fill={SUN} opacity={0.6} />}
      {trace("cell") && <rect x={100} y={152} width={118} height={56} rx={14} fill={SUN} />}
      <path d={LEFT} {...wire} />
      <path d={back} {...wire} />
      {on && (
        <path
          d={`${LEFT} ${RIGHT}`}
          className="subject-flow"
          fill="none"
          stroke={SUN}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray="0.1 21"
        />
      )}
      {scene.traced && !trace("left") && (
        <g transform="translate(76 206)">
          <path
            d="M28 0 H4 M12 -8 L3 0 L12 8"
            fill="none"
            stroke={LOOK}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
      <Cell flat={scene.cell === "flat"} />
      <g transform="translate(160 34)">
        <DevicePic device={scene.device} on={on} loose={scene.broken === "device"} />
      </g>
      {scene.broken === "left" && <Gap x={42} />}
      {scene.broken === "right" && <Gap x={278} />}
      {scene.switch && (
        <g>
          <rect
            x={28}
            y={80}
            width={28}
            height={60}
            rx={8}
            fill="#fff"
            stroke={INK}
            strokeWidth={2}
          />
          <line
            x1={42}
            y1={130}
            x2={scene.switch === "open" ? 74 : 42}
            y2={scene.switch === "open" ? 98 : 90}
            stroke={LOOK}
            strokeWidth={7}
            strokeLinecap="round"
          />
          <circle cx={42} cy={130} r={5.5} fill="#d8a53a" stroke={INK} strokeWidth={2} />
          <circle cx={42} cy={90} r={5.5} fill="#d8a53a" stroke={INK} strokeWidth={2} />
        </g>
      )}
      {scene.test && (
        <g>
          <rect x={268} y={82} width={20} height={56} fill="#fff" />
          {scene.test === "air" ? (
            <rect
              x={256}
              y={88}
              width={44}
              height={44}
              rx={10}
              fill="#fff"
              stroke={INK}
              strokeWidth={2}
              strokeDasharray="5 5"
            />
          ) : (
            <g transform="translate(278 110) rotate(90)" className="tutor-pop">
              <Item item={scene.test} />
            </g>
          )}
          <circle cx={278} cy={82} r={6} fill="#d8a53a" stroke={INK} strokeWidth={2} />
          <circle cx={278} cy={138} r={6} fill="#d8a53a" stroke={INK} strokeWidth={2} />
          {scene.ready && (
            <g transform="translate(160 118)">
              <Item item={scene.ready} />
            </g>
          )}
          {scene.test !== "air" && (
            <text x={160} y={122} fontSize={19} {...TEXT}>
              {(lang === "af" ? AF : EN).item[scene.test]}
            </text>
          )}
        </g>
      )}
      {scene.point && stop && (
        <circle
          cx={{ left: 46, right: 278, device: 162, cell: 160 }[stop]}
          cy={stop === "device" ? 40 : 110}
          r={36}
          fill="none"
          stroke={LOOK}
          strokeWidth={5}
          strokeDasharray="9 7"
        />
      )}
    </g>
  );
}

const TRIO = { w: 344, h: 254 };
const trioBox = (i: number): Box =>
  i < 2 ? { x: i * 174, y: 0, w: 170, h: 125 } : { x: 87, y: 129, w: 170, h: 125 };

const Tag = ({ x, y, text }: { x: number; y: number; text: string }) => (
  <g>
    <circle cx={x} cy={y} r={13} fill={TEAL} />
    <text x={x} y={y + 6} fontSize={17} {...TEXT} fill="#fff">
      {text}
    </text>
  </g>
);

function Chain({ scene }: { scene: ChainScene }) {
  return (
    <g>
      {scene.boxes.map((b, i) => (
        <g key={i} transform={`translate(${i * 118} 0)`}>
          <rect
            x={3}
            y={3}
            width={98}
            height={96}
            rx={16}
            fill={b.part ? "#fff8e1" : "#fff"}
            stroke={b.part ? TEAL : WIRE}
            strokeWidth={3}
            strokeDasharray={b.part ? undefined : "8 7"}
          />
          {b.part === "cell" && (
            <g transform="translate(-60 -80) scale(0.7)" style={{ transformOrigin: "0 0" }}>
              <g transform="translate(0 0)">
                <Cell flat={false} />
              </g>
            </g>
          )}
          {b.part === "wires" && (
            <g fill="none" strokeWidth={6} strokeLinecap="round">
              <path d="M16 34 C34 14 48 56 88 30" stroke={LOOK} />
              <path d="M16 54 C40 36 56 74 88 52" stroke={WIRE} />
            </g>
          )}
          {b.part && b.part !== "cell" && b.part !== "wires" && (
            <g transform="translate(52 34) scale(0.85)">
              <DevicePic device={b.part} on />
            </g>
          )}
          <text
            x={52}
            y={b.part ? 91 : 62}
            fontSize={!b.part ? 34 : (b.text ?? "").length > 11 ? 13 : 15}
            {...TEXT}
          >
            {b.text ?? "?"}
          </text>
          <text x={52} y={122} fontSize={15} {...TEXT} fill={TEAL}>
            {b.role}
          </text>
          {i < scene.boxes.length - 1 && (
            <path
              d="M104 50 H117 M111 43 L118 50 L111 57"
              fill="none"
              stroke={INK}
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </g>
      ))}
    </g>
  );
}

/* ---- Maps ---- */

const CELL = 58;
const EDGE = 56;
const TOWN_W = EDGE + COLS * CELL;
const originOf = (s: TownScene) => (s.refs ? { x: EDGE, y: EDGE } : { x: 0, y: 0 });

function PlacePic({ place }: { place: PlaceKey }) {
  const line = { stroke: INK, strokeWidth: 1.8, strokeLinejoin: "round" as const };
  switch (place) {
    case "school":
      return (
        <g {...line}>
          <rect x={-16} y={-4} width={32} height={17} fill="#f7d9a8" />
          <path d="M-19 -4 L0 -15 L19 -4 Z" fill="#c2553d" />
          <rect x={-4} y={3} width={8} height={10} fill="#7a4a2b" />
          <path d="M-11 1 H-8 M8 1 H11" strokeWidth={4} />
          <path d="M0 -15 V-22 L9 -19 L0 -17" fill="#2ea043" />
        </g>
      );
    case "clinic":
      return (
        <g {...line}>
          <rect x={-17} y={-15} width={34} height={28} rx={2} fill="#fff" />
          <path d="M0 -11 V3 M-7 -4 H7" stroke="#2ea043" strokeWidth={5.5} />
          <path d="M-11 13 V7 H-5 V13" fill="#9ad0e8" />
        </g>
      );
    case "shop":
      return (
        <g {...line}>
          <rect x={-16} y={-6} width={32} height={19} fill="#fff" />
          <path d="M-19 -5 L-15 -16 H15 L19 -5 Z" fill="#e98270" />
          <path d="M-7 -16 L-8 -5 M7 -16 L8 -5" stroke="#fff" strokeWidth={3} />
          <rect x={4} y={0} width={8} height={13} fill="#7a4a2b" />
          <rect x={-12} y={0} width={11} height={7} fill="#9ad0e8" />
        </g>
      );
    case "dam":
      return (
        <g>
          <path
            d="M-20 2 C-22 -12 -6 -17 4 -13 C16 -16 24 -4 18 6 C10 16 -14 14 -20 2 Z"
            fill="#5aa9dc"
            {...line}
          />
          <path
            d="M-12 -2 C-8 -6 -5 2 -1 -2 M2 5 C6 1 9 9 13 5"
            fill="none"
            stroke="#fff"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        </g>
      );
    case "church":
      return (
        <g {...line}>
          <rect x={-15} y={-3} width={30} height={16} fill="#efe9dc" />
          <path d="M-18 -3 L0 -14 L18 -3 Z" fill="#8a6bbd" />
          <path d="M0 -14 V-24 M-4 -20 H4" strokeWidth={2.6} />
          <path d="M-4 13 V6 A4 4 0 0 1 4 6 V13 Z" fill="#7a4a2b" />
        </g>
      );
    case "farm":
      return (
        <g {...line}>
          <path d="M-18 13 V-3 L-8 -13 L2 -3 V13 Z" fill="#c2553d" />
          <path d="M-12 13 V3 H-4 V13 M-12 3 L-4 13" fill="#fff" />
          <path
            d="M8 13 V0 M14 13 V-3 M20 13 V0"
            stroke="#7a9b2e"
            strokeWidth={3.4}
            strokeLinecap="round"
          />
          <path
            d="M8 -2 V-6 M14 -5 V-9 M20 -2 V-6"
            stroke="#e5a823"
            strokeWidth={4.4}
            strokeLinecap="round"
          />
        </g>
      );
  }
}

function Town({ scene }: { scene: TownScene }) {
  const o = originOf(scene);
  const mid = (b: string) => {
    const { c, r } = at(b);
    return { x: o.x + c * CELL + CELL / 2, y: o.y + r * CELL + CELL / 2 };
  };
  const litCol = scene.col ? LETTERS.indexOf(scene.col) : -1;
  const litRow = scene.row ? NUMBERS.indexOf(scene.row) : -1;
  const head = (lit: boolean) => ({ fill: lit ? SUN : "#fff", stroke: INK, strokeWidth: 2 });
  const from = scene.stand ? mid(scene.stand) : null;
  return (
    <g>
      <rect x={o.x} y={o.y} width={COLS * CELL} height={ROWS * CELL} rx={6} fill="#e3f0d3" />
      {litCol >= 0 && (
        <rect
          x={o.x + litCol * CELL}
          y={o.y}
          width={CELL}
          height={ROWS * CELL}
          fill={SUN}
          opacity={0.5}
        />
      )}
      {litRow >= 0 && (
        <rect
          x={o.x}
          y={o.y + litRow * CELL}
          width={COLS * CELL}
          height={CELL}
          fill={SUN}
          opacity={0.5}
        />
      )}
      <g stroke="#7d8f6b" strokeWidth={1.5}>
        {Array.from({ length: COLS + 1 }, (_, i) => (
          <line
            key={`c${i}`}
            x1={o.x + i * CELL}
            x2={o.x + i * CELL}
            y1={o.y}
            y2={o.y + ROWS * CELL}
          />
        ))}
        {Array.from({ length: ROWS + 1 }, (_, i) => (
          <line
            key={`r${i}`}
            y1={o.y + i * CELL}
            y2={o.y + i * CELL}
            x1={o.x}
            x2={o.x + COLS * CELL}
          />
        ))}
      </g>
      {scene.refs && (
        <g>
          {LETTERS.map((l, i) => (
            <g key={l}>
              <rect
                x={o.x + i * CELL + 3}
                y={2}
                width={CELL - 6}
                height={EDGE - 6}
                rx={10}
                {...head(i === litCol)}
              />
              <text x={o.x + i * CELL + CELL / 2} y={35} fontSize={26} {...TEXT}>
                {l}
              </text>
            </g>
          ))}
          {NUMBERS.map((n, i) => (
            <g key={n}>
              <rect
                x={2}
                y={o.y + i * CELL + 3}
                width={EDGE - 6}
                height={CELL - 6}
                rx={10}
                {...head(i === litRow)}
              />
              <text x={EDGE / 2 - 1} y={o.y + i * CELL + CELL / 2 + 9} fontSize={26} {...TEXT}>
                {n}
              </text>
            </g>
          ))}
        </g>
      )}
      {from && (
        <g stroke={INK} strokeWidth={2.5} strokeDasharray="2 7" strokeLinecap="round">
          {DIRS.filter((d) => scene.eight || d.length === 1).map((d) => {
            // As far as the edge of the map, on the squares.
            const s = at(scene.stand!);
            const [x, y] = STEP[d];
            const n = Math.min(
              x > 0 ? COLS - 1 - s.c : x < 0 ? s.c : 9,
              y > 0 ? ROWS - 1 - s.r : y < 0 ? s.r : 9,
            );
            return (
              <line
                key={d}
                x1={from.x}
                y1={from.y}
                x2={from.x + x * CELL * (n + 0.5)}
                y2={from.y + y * CELL * (n + 0.5)}
              />
            );
          })}
        </g>
      )}
      {scene.trail && scene.trail.length > 1 && (
        <polyline
          points={scene.trail.map((b) => `${mid(b).x},${mid(b).y + 8}`).join(" ")}
          fill="none"
          stroke={LOOK}
          strokeWidth={6}
          strokeDasharray="1 11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {scene.block && (
        <rect
          x={mid(scene.block).x - CELL / 2}
          y={mid(scene.block).y - CELL / 2}
          width={CELL}
          height={CELL}
          rx={6}
          fill="none"
          stroke={LOOK}
          strokeWidth={5}
        />
      )}
      {scene.places.map((p) => (
        <g key={p.key} transform={`translate(${mid(p.block).x} ${mid(p.block).y - 6})`}>
          <PlacePic place={p.key} />
          <text
            y={28}
            fontSize={14}
            {...TEXT}
            stroke="#f4f9ec"
            strokeWidth={4}
            strokeLinejoin="round"
            style={{ paintOrder: "stroke" }}
          >
            {p.name}
          </text>
        </g>
      ))}
      {scene.walker && (
        <g transform={`translate(${mid(scene.walker).x + 16} ${mid(scene.walker).y - 14})`}>
          <path
            d="M0 14 C-13 0 -11 -13 0 -13 C11 -13 13 0 0 14 Z"
            fill={LOOK}
            stroke="#fff"
            strokeWidth={2.5}
          />
          <circle cy={-2.5} r={4.5} fill="#fff" />
        </g>
      )}
      {scene.compass && (
        <g transform={`translate(${COLS * CELL + EDGE / 2 + 1} 66)`}>
          <circle r={13} fill="#fff" stroke={INK} strokeWidth={2} />
          <path d="M0 -11 L4 0 H-4 Z" fill={LOOK} />
          <path d="M0 11 L4 0 H-4 Z" fill="#9aa3b5" />
          <text y={-18} fontSize={19} {...TEXT}>
            {scene.compass.N}
          </text>
          <text y={30} fontSize={15} {...TEXT}>
            {scene.compass.S}
          </text>
          <text x={20} y={5} fontSize={12} {...TEXT}>
            {scene.compass.E}
          </text>
          <text x={-20} y={5} fontSize={12} {...TEXT}>
            {scene.compass.W}
          </text>
        </g>
      )}
    </g>
  );
}

const ROSE = { w: 300, h: 300 };
function spotOnRose(d: Dir) {
  const a = ((DIRS.indexOf(d) * 45 - 90) * Math.PI) / 180;
  return { x: 150 + Math.cos(a) * 118, y: 150 + Math.sin(a) * 118 };
}
function Rose({ scene }: { scene: RoseScene }) {
  const all = DIRS.filter((d) => scene.eight || d.length === 1);
  return (
    <g>
      <circle cx={150} cy={150} r={76} fill="#fff" stroke={INK} strokeWidth={3} />
      {all.map((d) => (
        <path
          key={d}
          transform={`translate(150 150) rotate(${DIRS.indexOf(d) * 45})`}
          d={d.length === 1 ? "M0 -72 L11 0 H-11 Z" : "M0 -50 L8 0 H-8 Z"}
          fill={d === "N" ? LOOK : scene.lit === d ? SUN : "#c5ccda"}
          stroke={INK}
          strokeWidth={1.5}
        />
      ))}
      <circle cx={150} cy={150} r={7} fill={INK} />
      {all.map((d) => {
        const p = spotOnRose(d);
        const here = scene.placed.includes(d);
        return (
          <g key={d}>
            <circle
              cx={p.x}
              cy={p.y}
              r={27}
              fill={here ? (scene.lit === d ? SUN : "#fff8e1") : "#fff"}
              stroke={here ? TEAL : WIRE}
              strokeWidth={3}
              strokeDasharray={here ? undefined : "7 6"}
            />
            {here && (
              <text x={p.x} y={p.y + 9} fontSize={d.length === 1 ? 26 : 21} {...TEXT}>
                {scene.letters[d]}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

const SCALE_W = 344;
const CM = 292 / 5;
/**
 * The points of the line and of every whole centimetre on it. A centimetre is as long on every map, so
 * that 4 cm looks longer than 3 cm: five of them fill the picture. A road bends less when it would
 * leave the map; its pieces keep their length.
 */
function lineOf(s: ScaleScene) {
  const px = CM;
  const road = s.stretches.length > 1;
  const draw = (bend: number) => {
    const points = [{ x: 26, y: 0 }];
    s.stretches.forEach((n, i) => {
      const a = road ? ([-16, 16, -15, 16][i % 4] * bend * Math.PI) / 180 : 0;
      for (let k = 0; k < n; k++) {
        const p = points[points.length - 1];
        points.push({ x: p.x + Math.cos(a) * px, y: p.y + Math.sin(a) * px });
      }
    });
    const ys = points.map((p) => p.y);
    return { points, top: Math.min(...ys), tall: Math.max(...ys) - Math.min(...ys) };
  };
  let bend = 1;
  while (draw(bend).tall > 54) bend -= 0.05;
  const { points, top, tall } = draw(bend);
  const down = (road ? 86 - tall / 2 : 74) - top;
  return { points: points.map((p) => ({ x: p.x, y: p.y + down })), px };
}
const heightOf = (s: ScaleScene) => (s.bar !== undefined ? 214 : 150);

function ScalePic({ scene, lang }: { scene: ScaleScene; lang: Lang }) {
  // The number of centimetres is what the child must find, so the picture may not show it.
  const hidden = scene.real !== undefined && scene.counted === undefined;
  const drawn = lineOf(scene);
  const { px } = drawn;
  const points = hidden
    ? [
        { x: 26, y: 74 },
        { x: SCALE_W - 26, y: 74 },
      ]
    : drawn.points;
  const last = points[points.length - 1];
  const road = scene.stretches.length > 1;
  const counted = scene.counted ?? 0;
  const path = (list: typeof points) => list.map((p) => `${p.x},${p.y}`).join(" ");
  const strip = scene.strip;
  const barY = 172;
  return (
    <g>
      <rect width={SCALE_W} height={144} y={2} rx={14} fill="#e3f0d3" />
      <path
        d="M0 120 C70 100 120 146 200 128 S310 128 344 112 V132 A14 14 0 0 1 330 146 H14 A14 14 0 0 1 0 132 Z"
        fill="#cfe5b6"
      />
      <g transform="translate(10 10)">
        <rect width={208} height={27} rx={8} fill="#fff" stroke={INK} strokeWidth={1.5} />
        <text x={104} y={19} fontSize={16} {...TEXT}>
          1 cm {lang === "af" ? "staan vir" : "stands for"} {formatNumber(scene.per)} km
        </text>
      </g>
      <polyline
        points={path(points)}
        fill="none"
        stroke={road ? "#8a6b4f" : WIRE}
        strokeWidth={road ? 10 : 6}
        strokeDasharray={hidden ? "2 13" : undefined}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {counted > 0 && (
        <polyline
          points={path(points.slice(0, counted + 1))}
          fill="none"
          stroke={SUN}
          strokeWidth={12}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {strip?.on === "map" && (
        <polyline
          points={path(points)}
          fill="none"
          stroke="#fff"
          strokeWidth={road ? 5 : 20}
          strokeLinecap="butt"
          strokeLinejoin="round"
          opacity={0.95}
        />
      )}
      {!hidden &&
        !strip &&
        points.map((p, i) => (
          <g key={i}>
            <line x1={p.x} x2={p.x} y1={p.y - 11} y2={p.y + 11} stroke={INK} strokeWidth={2.5} />
            {i > 0 && i <= counted && (
              <text x={p.x} y={p.y + 31} fontSize={px < 60 ? 14 : 16} {...TEXT}>
                {formatNumber(i * scene.per)}
              </text>
            )}
          </g>
        ))}
      {scene.cm && !counted && (
        <text x={(points[0].x + last.x) / 2} y={last.y + 38} fontSize={18} {...TEXT}>
          {cmOf(scene)} cm
        </text>
      )}
      {hidden && (
        <g>
          <text x={172} y={104} fontSize={22} {...TEXT}>
            {formatNumber(scene.real!)} km
          </text>
          <text x={172} y={62} fontSize={18} {...TEXT} fill={LOOK}>
            ? cm
          </text>
          <text x={172} y={126} fontSize={14} {...TEXT} fontWeight={600}>
            {lang === "af" ? "nie op skaal geteken nie" : "not drawn to scale"}
          </text>
        </g>
      )}
      {[points[0], last].map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={10} fill={LOOK} stroke="#fff" strokeWidth={3} />
          <text x={p.x} y={p.y - 17} fontSize={18} {...TEXT}>
            {"AB"[i]}
          </text>
        </g>
      ))}
      {strip?.on === "map" &&
        [points[0], last]
          .slice(0, strip.marks)
          .map((p, i) => (
            <line
              key={i}
              x1={p.x}
              x2={p.x}
              y1={p.y - 14}
              y2={p.y + 14}
              stroke={TEAL}
              strokeWidth={6}
              strokeLinecap="round"
            />
          ))}
      {scene.bar !== undefined && (
        <g>
          {strip?.on === "bar" && (
            <g>
              <rect
                x={20}
                y={barY - 22}
                width={cmOf(scene) * px + 12}
                height={road ? 7 : 18}
                rx={3}
                fill="#fff"
                stroke={WIRE}
                strokeWidth={1.5}
              />
              {[0, cmOf(scene)].map((n) => (
                <line
                  key={n}
                  x1={26 + n * px}
                  x2={26 + n * px}
                  y1={barY - 25}
                  y2={barY - 1}
                  stroke={TEAL}
                  strokeWidth={6}
                  strokeLinecap="round"
                />
              ))}
            </g>
          )}
          {Array.from({ length: scene.bar }, (_, i) => (
            <rect
              key={i}
              x={26 + i * px}
              y={barY}
              width={px}
              height={10}
              fill={i % 2 ? "#fff" : INK}
              stroke={INK}
              strokeWidth={2}
            />
          ))}
          {Array.from({ length: scene.bar + 1 }, (_, i) => (
            <text key={i} x={26 + i * px} y={barY + 31} fontSize={15} {...TEXT}>
              {formatNumber(i * scene.per)}
            </text>
          ))}
          <text x={SCALE_W} y={barY - 6} fontSize={14} {...TEXT} textAnchor="end">
            km
          </text>
        </g>
      )}
    </g>
  );
}

/* ---- Every scene: its size, its drawing, and where its places are ---- */

export function sizeOf(scene: Scene): { w: number; h: number } {
  switch (scene.kind) {
    case "circuit":
      return CIRCUIT;
    case "trio":
      return TRIO;
    case "results":
      return { w: 340, h: scene.items.length * 50 };
    case "pair":
      return { w: 344, h: 170 };
    case "chain":
      return { w: 342, h: 130 };
    case "town":
      return { w: TOWN_W, h: ROWS * CELL + (scene.refs ? EDGE : 0) + 2 };
    case "rose":
      return ROSE;
    case "scale":
      return { w: SCALE_W, h: heightOf(scene) };
  }
}

/** Where a place to tap is. `quiet`: the drawing itself already shows a box there. */
export function spotOf(scene: Scene, id: string): Box & { quiet?: true } {
  switch (scene.kind) {
    case "circuit":
      return SPOTS[id as Part];
    case "trio":
      return trioBox(Number(id));
    case "pair":
      return { x: Number(id) * 176, y: 0, w: 168, h: 170, quiet: true };
    case "rose": {
      const p = spotOnRose(id as Dir);
      return { x: p.x - 29, y: p.y - 29, w: 58, h: 58, quiet: true };
    }
    case "town": {
      const o = originOf(scene);
      const quiet = true as const;
      if (LETTERS.includes(id))
        return { x: o.x + LETTERS.indexOf(id) * CELL, y: 0, w: CELL, h: EDGE, quiet };
      if (NUMBERS.includes(id))
        return { x: 0, y: o.y + NUMBERS.indexOf(id) * CELL, w: EDGE, h: CELL, quiet };
      const { c, r } = at(id);
      return { x: o.x + c * CELL, y: o.y + r * CELL, w: CELL, h: CELL, quiet };
    }
    case "scale": {
      const { points, px } = lineOf(scene);
      if (scene.bar !== undefined)
        return {
          x: Math.min(SCALE_W - px, Math.max(0, 26 + Number(id) * px - px / 2)),
          y: 158,
          w: px,
          h: 56,
          quiet: true,
        };
      const tall = 60;
      if (id === "A" || id === "B") {
        const p = points[id === "A" ? 0 : points.length - 1];
        return {
          x: Math.min(SCALE_W - 56, Math.max(0, p.x - 28)),
          y: p.y - 36,
          w: 56,
          h: tall,
          quiet: true,
        };
      }
      const [a, b] = [points[Number(id) - 1], points[Number(id)]];
      return { x: a.x, y: (a.y + b.y) / 2 - tall / 2, w: b.x - a.x, h: tall, quiet: true };
    }
    default:
      return { x: 0, y: 0, w: 0, h: 0 };
  }
}

export function ScenePic({ scene, lang }: { scene: Scene; lang: Lang }): ReactNode {
  switch (scene.kind) {
    case "circuit":
      return <Circuit scene={scene} lang={lang} />;
    case "trio":
      return scene.items.map((c, i) => {
        const b = trioBox(i);
        const lit = scene.shown && works(c);
        return (
          <g key={i} transform={`translate(${b.x} ${b.y})`}>
            <rect
              x={1.5}
              y={1.5}
              width={b.w - 3}
              height={b.h - 3}
              rx={14}
              fill={lit ? "#fff8e1" : "#fff"}
              stroke={lit ? TEAL : "#c5ccda"}
              strokeWidth={lit ? 4 : 2}
            />
            <g transform="translate(12 12) scale(0.47)">
              {/* Before the tap every bulb is off: the child reads the path, not the light. */}
              <Circuit scene={c} lang={lang} dark={!scene.shown} />
            </g>
            <Tag x={18} y={18} text={String(i + 1)} />
          </g>
        );
      });
    case "results":
      return scene.items.map((x, i) => (
        <g key={x.item} transform={`translate(0 ${i * 50})`}>
          <rect
            x={2}
            y={2}
            width={336}
            height={46}
            rx={12}
            fill={conducts(x.item) ? "#fff3cf" : "#f3f4f8"}
          />
          <g transform="translate(46 25) scale(0.82)">
            <Item item={x.item} />
          </g>
          <text x={92} y={32} fontSize={19} {...TEXT} textAnchor="start">
            {x.text}
          </text>
          <g transform="translate(300 22) scale(0.72)">
            <Bulb on={conducts(x.item)} />
          </g>
        </g>
      ));
    case "pair":
      return scene.items.map((x, i) => (
        <g key={x.item} transform={`translate(${i * 176} 0)`}>
          <rect
            x={2}
            y={2}
            width={164}
            height={166}
            rx={18}
            fill="#fff"
            stroke={scene.shown && conducts(x.item) ? TEAL : "#c5ccda"}
            strokeWidth={3}
          />
          {scene.shown && (
            <g transform="translate(84 38) scale(0.85)">
              <Bulb on={conducts(x.item)} />
            </g>
          )}
          <g
            transform={`translate(84 ${scene.shown ? 100 : 76}) scale(${scene.shown ? 1.25 : 1.9})`}
          >
            <Item item={x.item} />
          </g>
          <text x={84} y={153} fontSize={17} {...TEXT}>
            {x.text}
          </text>
        </g>
      ));
    case "chain":
      return <Chain scene={scene} />;
    case "town":
      return <Town scene={scene} />;
    case "rose":
      return <Rose scene={scene} />;
    case "scale":
      return <ScalePic scene={scene} lang={lang} />;
  }
}
