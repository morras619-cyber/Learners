/** The colours of the subject pictures, and the buildings that the maps and the lines of time share. */
import type { PlaceKey } from "@/practice/subjects/town";

export const INK = "#1b2540";
export const TEAL = "#105b56";
export const WIRE = "#4a5573";
export const SUN = "#ffc83d";
export const LOOK = "#c2410c";
export const TEXT = { fontWeight: 800, fill: INK, textAnchor: "middle" as const };

export type Box = { x: number; y: number; w: number; h: number };

/** A building or place, about 40 wide, with its middle at 0,0. */
export function PlacePic({ place }: { place: PlaceKey | "well" }) {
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
    case "well":
      return (
        <g {...line}>
          <path d="M-13 2 V-14 M13 2 V-14" strokeWidth={3} />
          <path d="M-18 -11 L0 -21 L18 -11 Z" fill="#a9743f" />
          <path d="M0 -12 V-3" fill="none" />
          <path d="M-5 -3 H5 L4 4 H-4 Z" fill="#b9c3d3" />
          <path d="M-16 1 H16 V13 H-16 Z" fill="#c9cfda" />
          <path d="M-16 7 H16 M-6 1 V7 M6 1 V7 M0 7 V13" fill="none" strokeWidth={1.4} />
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
