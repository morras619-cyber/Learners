/**
 * Our own icon set for the children's screens (docs/design/visual-direction.md), drawn in code:
 * one style (rounded, two-tone, brand colours), the same on every phone, nothing downloaded.
 * Replaces emoji, which every phone draws differently.
 */
import type { ReactNode } from "react";

const TEAL = "#105b56";
const MINT = "#2ec4b6";
const CREAM = "#fff7e6";
const YELLOW = "#ffb84d";
const LAVENDER = "#8b80e8";
const CORAL = "#e98270";
const LEAF = "#4caf50";
const SKY = "#5aa9e6";

function Svg({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className ?? "h-8 w-8"} aria-hidden focusable="false">
      {children}
    </svg>
  );
}

type P = { className?: string };

export const CalculatorIcon = ({ className }: P) => (
  <Svg className={className}>
    <rect x="9" y="4" width="30" height="40" rx="7" fill={TEAL} />
    <rect x="14" y="9" width="20" height="9" rx="3" fill="#bdeee8" />
    {[0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => (
        <rect
          key={`${r}${c}`}
          x={14 + c * 7.5}
          y={22 + r * 6.8}
          width="5"
          height="4.6"
          rx="1.6"
          fill={r === 2 && c === 2 ? YELLOW : "#e8f6f4"}
        />
      )),
    )}
  </Svg>
);

export const BookIcon = ({ className }: P) => (
  <Svg className={className}>
    <path d="M24 12c-5-4-12-5-19-4v29c7-1 14 0 19 4z" fill={SKY} />
    <path d="M24 12c5-4 12-5 19-4v29c-7-1-14 0-19 4z" fill="#3b8fd0" />
    <path d="M24 12v29" stroke="#2b6fa6" strokeWidth="2" />
    <path
      d="M9 16c4-.5 8 0 11 2M9 22c4-.5 8 0 11 2M28 18c3-2 7-2.5 11-2M28 24c3-2 7-2.5 11-2"
      stroke="#fff"
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
    />
  </Svg>
);

export const SpeechIcon = ({ className }: P) => (
  <Svg className={className}>
    <path
      d="M8 8h32a5 5 0 0 1 5 5v17a5 5 0 0 1-5 5H22l-9 8v-8H8a5 5 0 0 1-5-5V13a5 5 0 0 1 5-5z"
      fill={LAVENDER}
    />
    <text
      x="24"
      y="28"
      textAnchor="middle"
      fontSize="15"
      fontWeight="900"
      fill="#fff"
      fontFamily="inherit"
    >
      Aa
    </text>
  </Svg>
);

export const LeafIcon = ({ className }: P) => (
  <Svg className={className}>
    <path d="M40 6C18 6 6 18 8 38c20 2 32-10 32-32z" fill={LEAF} />
    <path d="M40 6C26 10 16 22 8 38c20 2 32-10 32-32z" fill="#7ccf63" />
    <path
      d="M36 11C26 18 17 28 11 40"
      stroke="#2e7d32"
      strokeWidth="2.5"
      strokeLinecap="round"
      fill="none"
    />
  </Svg>
);

export const FlaskIcon = ({ className }: P) => (
  <Svg className={className}>
    <path
      d="M18 5h12v4h-2v10l11 18a5 5 0 0 1-4 8H13a5 5 0 0 1-4-8l11-18V9h-2z"
      fill="#e8f6f4"
      stroke={TEAL}
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path d="M14 30h20l5 7a5 5 0 0 1-4 8H13a5 5 0 0 1-4-8z" fill={LAVENDER} />
    <circle cx="21" cy="37" r="2" fill="#fff" />
    <circle cx="28" cy="40" r="1.4" fill="#fff" />
  </Svg>
);

export const GlobeIcon = ({ className }: P) => (
  <Svg className={className}>
    <circle cx="24" cy="24" r="19" fill={SKY} />
    <path
      d="M13 12c4 1 6 4 5 7s-5 3-5 7 3 5 2 9c-4-3-7-8-7-14 0-3 2-7 5-9zM28 7c4 1 9 4 11 9-3 0-5 2-4 5s4 4 2 8c-2 3-5 2-6-1s-4-4-5-7 2-5 2-8c0-2-1-4 0-6z"
      fill={LEAF}
    />
    <ellipse cx="18" cy="16" rx="5" ry="3" fill="#fff" opacity=".25" />
  </Svg>
);

export const ScrollIcon = ({ className }: P) => (
  <Svg className={className}>
    <rect x="10" y="8" width="28" height="32" rx="4" fill="#ffe2a8" />
    <rect x="6" y="6" width="36" height="7" rx="3.5" fill={YELLOW} />
    <rect x="6" y="36" width="36" height="7" rx="3.5" fill={YELLOW} />
    <path
      d="M16 19h16M16 24h16M16 29h10"
      stroke="#b7791f"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </Svg>
);

export const CoinsIcon = ({ className }: P) => (
  <Svg className={className}>
    <ellipse cx="18" cy="36" rx="12" ry="5" fill="#d98e1e" />
    <rect x="6" y="26" width="24" height="10" fill="#d98e1e" />
    <ellipse cx="18" cy="26" rx="12" ry="5" fill={YELLOW} />
    <circle cx="33" cy="18" r="11" fill={YELLOW} stroke="#d98e1e" strokeWidth="2.5" />
    <text
      x="33"
      y="23"
      textAnchor="middle"
      fontSize="13"
      fontWeight="900"
      fill="#b7791f"
      fontFamily="inherit"
    >
      R
    </text>
  </Svg>
);

export const CompassIcon = ({ className }: P) => (
  <Svg className={className}>
    <circle cx="24" cy="24" r="19" fill={CREAM} stroke={TEAL} strokeWidth="3" />
    <path d="M24 10l5 14h-10z" fill={CORAL} />
    <path d="M24 38l-5-14h10z" fill={TEAL} />
    <circle cx="24" cy="24" r="2.5" fill="#fff" />
  </Svg>
);

export const GearIcon = ({ className }: P) => (
  <Svg className={className}>
    <path
      d="M21 4h6l1 6 4 2 5-4 4 4-4 5 2 4 6 1v6l-6 1-2 4 4 5-4 4-5-4-4 2-1 6h-6l-1-6-4-2-5 4-4-4 4-5-2-4-6-1v-6l6-1 2-4-4-5 4-4 5 4 4-2z"
      fill="#7a8794"
    />
    <circle cx="24" cy="24" r="7" fill={CREAM} />
  </Svg>
);

export const PaletteIcon = ({ className }: P) => (
  <Svg className={className}>
    <path
      d="M24 5C12 5 4 13 4 23c0 11 9 20 19 20 4 0 5-3 3-6s0-6 4-6h6c5 0 8-3 8-8C44 12 35 5 24 5z"
      fill="#f3d9b1"
    />
    <circle cx="14" cy="21" r="3.5" fill={CORAL} />
    <circle cx="20" cy="13" r="3.5" fill={YELLOW} />
    <circle cx="30" cy="13" r="3.5" fill={MINT} />
    <circle cx="36" cy="21" r="3.5" fill={LAVENDER} />
  </Svg>
);

export const MusicIcon = ({ className }: P) => (
  <Svg className={className}>
    <path
      d="M18 34V10l22-5v24"
      stroke={LAVENDER}
      strokeWidth="4"
      fill="none"
      strokeLinejoin="round"
    />
    <ellipse cx="13" cy="35" rx="7" ry="5.5" fill={LAVENDER} />
    <ellipse cx="35" cy="30" rx="7" ry="5.5" fill={LAVENDER} />
  </Svg>
);

export const MaskIcon = ({ className }: P) => (
  <Svg className={className}>
    <path d="M6 8c12 4 24 4 36 0 0 18-6 32-18 32S6 26 6 8z" fill={CORAL} />
    <ellipse cx="17" cy="19" rx="4" ry="3" fill="#fff" />
    <ellipse cx="31" cy="19" rx="4" ry="3" fill="#fff" />
    <path
      d="M15 28c5 5 13 5 18 0"
      stroke="#fff"
      strokeWidth="3"
      strokeLinecap="round"
      fill="none"
    />
  </Svg>
);

export const StarIcon = ({ className }: P) => (
  <Svg className={className}>
    <path
      d="M24 4l6 12.5 13.5 2-9.8 9.6 2.3 13.5L24 35.2 12 41.6l2.3-13.5-9.8-9.6 13.5-2z"
      fill="#ffc83d"
      stroke="#f0a21a"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M17 18l5-1 2-5" stroke="#fff3c4" strokeWidth="2.5" strokeLinecap="round" fill="none" />
  </Svg>
);

export const BulbIcon = ({ className }: P) => (
  <Svg className={className}>
    <path
      d="M24 4a14 14 0 0 0-8 25.5V34h16v-4.5A14 14 0 0 0 24 4z"
      fill="#ffd75e"
      stroke="#e0a100"
      strokeWidth="2"
    />
    <rect x="17" y="35" width="14" height="4" rx="2" fill="#8b80e8" />
    <rect x="19" y="40" width="10" height="4" rx="2" fill="#6c62c9" />
    <path
      d="M19 15a6 6 0 0 1 5-4"
      stroke="#fff"
      strokeWidth="2.5"
      strokeLinecap="round"
      fill="none"
    />
  </Svg>
);

export const ShirtIcon = ({ className }: P) => (
  <Svg className={className}>
    <path d="M17 6l-12 7 5 9 5-3v23h18V19l5 3 5-9-12-7c-1 4-4 6-7 6s-6-2-7-6z" fill={LAVENDER} />
    <path d="M17 6c1 4 4 6 7 6s6-2 7-6" stroke="#fff" strokeWidth="2.5" fill="none" />
  </Svg>
);

export const PinIcon = ({ className }: P) => (
  <Svg className={className}>
    <path d="M30 4l14 14-6 2-8 8 2 10-4 4-8-10-10 10-2-2 10-10-10-8 4-4 10 2 8-8z" fill={CORAL} />
  </Svg>
);

export const TargetIcon = ({ className }: P) => (
  <Svg className={className}>
    <circle cx="24" cy="24" r="19" fill={CORAL} />
    <circle cx="24" cy="24" r="13" fill="#fff" />
    <circle cx="24" cy="24" r="7" fill={CORAL} />
    <circle cx="24" cy="24" r="2.5" fill="#fff" />
  </Svg>
);

export const ClipboardIcon = ({ className }: P) => (
  <Svg className={className}>
    <rect x="9" y="7" width="30" height="37" rx="5" fill={MINT} />
    <rect x="13" y="12" width="22" height="28" rx="3" fill="#fff" />
    <rect x="17" y="4" width="14" height="7" rx="3" fill={TEAL} />
    <path
      d="M17 21l3 3 5-6M17 31l3 3 5-6"
      stroke={TEAL}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path d="M28 22h4M28 32h4" stroke="#b6c7c5" strokeWidth="2.5" strokeLinecap="round" />
  </Svg>
);

export const PencilIcon = ({ className }: P) => (
  <Svg className={className}>
    <path d="M33 5l10 10-24 24-12 3 3-12z" fill={YELLOW} />
    <path d="M33 5l10 10-4 4-10-10z" fill={CORAL} />
    <path d="M10 30l8 8-11 4z" fill="#f3d9b1" />
    <path d="M7 38l2 2-3 1z" fill="#1b2540" />
    <path d="M14 30l20-20" stroke="#e0a100" strokeWidth="2" />
  </Svg>
);

export const FlagIcon = ({ className }: P) => (
  <Svg className={className}>
    <rect x="9" y="5" width="4" height="39" rx="2" fill="#7a8794" />
    <path d="M13 7h26l-6 9 6 9H13z" fill={MINT} />
    <path d="M13 7h9v9h-9zM22 16h9v9h-9z" fill={TEAL} opacity=".35" />
  </Svg>
);

// ---- Line icons for controls (currentColor) ------------------------------------------------

function Line({ d, className, width = 3.5 }: { d: string; className?: string; width?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className ?? "h-6 w-6"} aria-hidden focusable="false">
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth={width / 1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export const ArrowLeft = ({ className }: P) => <Line d="M15 5l-7 7 7 7" className={className} />;
export const ArrowRight = ({ className }: P) => (
  <Line d="M5 12h14M13 6l6 6-6 6" className={className} />
);
export const ArrowDown = ({ className }: P) => (
  <Line d="M12 5v14M6 13l6 6 6-6" className={className} />
);
export const Chevron = ({ className }: P) => <Line d="M9 5l7 7-7 7" className={className} />;
export const Close = ({ className }: P) => <Line d="M6 6l12 12M18 6L6 18" className={className} />;
export const Check = ({ className }: P) => (
  <Line d="M5 12.5l4.5 4.5L19 7.5" className={className} />
);
export const Backspace = ({ className }: P) => (
  <Line
    d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7zM12 9.5l5 5M17 9.5l-5 5"
    className={className}
    width={3}
  />
);
export const Lock = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className ?? "h-5 w-5"} aria-hidden focusable="false">
    <rect x="4.5" y="10" width="15" height="11" rx="3" fill="currentColor" />
    <path d="M8 10V7.5a4 4 0 0 1 8 0V10" stroke="currentColor" strokeWidth="2.4" fill="none" />
  </svg>
);

/** The subject's picture (display only). */
export function SubjectIcon({ code, className }: { code: string; className?: string }) {
  const Icon =
    {
      MATH: CalculatorIcon,
      NST: FlaskIcon,
      NS: FlaskIcon,
      SSG: GlobeIcon,
      SSH: ScrollIcon,
      LS: LeafIcon,
      ENGHL: BookIcon,
      ENGFAL: BookIcon,
      AFRHL: SpeechIcon,
      AFRFAL: SpeechIcon,
      EMS: CoinsIcon,
      LO: CompassIcon,
      TECH: GearIcon,
      CADANCE: StarIcon,
      CADRAMA: MaskIcon,
      CAMUSIC: MusicIcon,
      CAVISUAL: PaletteIcon,
    }[code] ?? BookIcon;
  return <Icon className={className} />;
}

/** The Learners lion's head on a small cream circle (founder, 11 December 2026). */
export function LogoMark({ className = "h-9 w-9", light = false }: P & { light?: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${
        light ? "bg-brand-cream ring-2 ring-white/60" : "bg-brand-cream ring-1 ring-black/5"
      } ${className}`}
      aria-hidden
    >
      {/* A small local picture file with a fixed size: next/image would add nothing here. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/mascot/lion-head-192.webp"
        alt=""
        width={192}
        height={192}
        draggable={false}
        className="h-full w-full object-contain"
      />
    </span>
  );
}

export function Logo({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <LogoMark light={light} />
      <span
        className={`text-2xl font-black tracking-tight ${light ? "text-white" : "text-brand-teal"}`}
      >
        Learners
      </span>
    </span>
  );
}
