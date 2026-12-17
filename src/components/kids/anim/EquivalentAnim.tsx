/**
 * "Show me how" for equivalent fractions, as a moving picture (Stage 24, founder request:
 * motion that shows exactly how the answer is worked out).
 *
 * Phase 1: the fraction as a bar, and an empty bar with the new number of parts.
 * Phase 2: every part of the first bar is cut into k smaller parts, the coloured parts are
 * counted one by one on the second bar, "× k" appears on the top and the bottom, and the
 * missing number pops into the box.
 *
 * Plain SVG and CSS animations (globals.css): nothing to download. Phones set to "reduce
 * motion" see the finished picture at once.
 */
import type { CSSProperties } from "react";

const MINT = "#2ec4b6";
const MINT_DARK = "#1a9b8f";
const EMPTY = "#f1ece0";
const INK = "#1b2540";

type Props = {
  n: number;
  d: number;
  k: number;
  missing: "top" | "bottom";
  phase: 1 | 2;
};

const pop = (delay: number): CSSProperties => ({
  animationDelay: `${delay}s`,
  transformBox: "fill-box",
  transformOrigin: "center",
});

function Fraction({
  top,
  bottom,
  className = "",
}: {
  top: React.ReactNode;
  bottom: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={`inline-flex flex-col items-center leading-none font-black ${className}`}>
      <span className="px-1 pb-1">{top}</span>
      <span className="w-full border-t-[5px] border-current" aria-hidden />
      <span className="px-1 pt-1">{bottom}</span>
    </span>
  );
}

export function EquivalentAnim({ n, d, k, missing, phase }: Props) {
  const W = 300;
  const X = 10;
  const partsB = d * k;
  const pw = W / d;
  const pwB = W / partsB;
  const moving = phase === 2;

  // Timing (seconds): cut the parts, then count the coloured ones, then fill the box.
  const cuts = d * (k - 1);
  const cutStep = Math.min(0.12, 1.2 / Math.max(1, cuts));
  const countStart = 0.4 + cuts * cutStep + 0.3;
  const countStep = Math.min(0.28, 2.6 / Math.max(1, n * k));
  const answerAt = countStart + n * k * countStep + 0.3;
  const showCount = partsB <= 24;

  const answer = missing === "top" ? n * k : d * k;
  // The empty box stays in place; in phase 2 the answer pops in on top of it.
  const box = (
    <span className="relative inline-flex min-w-[1.6em] items-center justify-center rounded-xl border-4 border-dashed border-[#c9bfa8] text-[#c9bfa8]">
      ?
      {moving && (
        <span
          className="tutor-pop absolute -inset-1 flex items-center justify-center rounded-xl bg-[#ffe1a8] text-[#8a4b00]"
          style={{ animationDelay: `${answerAt}s` }}
          data-testid="anim-answer"
        >
          {answer}
        </span>
      )}
    </span>
  );

  return (
    <div className="flex w-full flex-col items-center gap-4" data-testid="anim-equivalent">
      <svg viewBox="0 0 320 150" className="w-full max-w-sm" aria-hidden focusable="false">
        <defs>
          <clipPath id="eq-a">
            <rect x={X} y={10} width={W} height={46} rx={12} />
          </clipPath>
          <clipPath id="eq-b">
            <rect x={X} y={94} width={W} height={46} rx={12} />
          </clipPath>
        </defs>

        {/* The first bar: n of d parts coloured */}
        <g clipPath="url(#eq-a)">
          {Array.from({ length: d }, (_, i) => (
            <rect
              key={i}
              x={X + i * pw}
              y={10}
              width={pw}
              height={46}
              fill={i < n ? MINT : EMPTY}
            />
          ))}
          <rect x={X} y={50} width={(n / d) * W} height={6} fill={MINT_DARK} />
          {Array.from({ length: d - 1 }, (_, i) => (
            <line
              key={i}
              x1={X + (i + 1) * pw}
              x2={X + (i + 1) * pw}
              y1={10}
              y2={56}
              stroke="#fff"
              strokeWidth={4}
            />
          ))}
          {/* Phase 2: each part is cut into k smaller parts */}
          {moving &&
            Array.from({ length: d }, (_, i) =>
              Array.from({ length: k - 1 }, (_, j) => {
                const x = X + (i + (j + 1) / k) * pw;
                const order = i * (k - 1) + j;
                return (
                  <line
                    key={`${i}-${j}`}
                    x1={x}
                    x2={x}
                    y1={10}
                    y2={56}
                    stroke="#fff"
                    strokeWidth={2.5}
                    strokeDasharray="4 3"
                    pathLength={1}
                    className="tutor-draw"
                    style={{ animationDelay: `${0.4 + order * cutStep}s` }}
                  />
                );
              }),
            )}
        </g>
        <rect
          x={X}
          y={10}
          width={W}
          height={46}
          rx={12}
          fill="none"
          stroke={INK}
          strokeOpacity={0.15}
          strokeWidth={2}
        />

        {/* The arrow down: same amount, more parts */}
        <path
          d="M160 62 v22 m-7 -8 l7 8 l7 -8"
          stroke={INK}
          strokeOpacity={0.35}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* The second bar: d*k parts; in phase 2 the coloured ones are counted one by one */}
        <g clipPath="url(#eq-b)">
          <rect x={X} y={94} width={W} height={46} fill={EMPTY} />
          {moving &&
            Array.from({ length: n * k }, (_, i) => (
              <g key={`f${i}`} className="tutor-pop" style={pop(countStart + i * countStep)}>
                <rect x={X + i * pwB} y={94} width={pwB} height={46} fill={MINT} />
                <rect x={X + i * pwB} y={134} width={pwB} height={6} fill={MINT_DARK} />
                {showCount && (
                  <text
                    x={X + (i + 0.5) * pwB}
                    y={124}
                    textAnchor="middle"
                    fontSize={Math.min(20, pwB * 0.6)}
                    fontWeight={900}
                    fill="#fff"
                  >
                    {i + 1}
                  </text>
                )}
              </g>
            ))}
          {/* When the bottom number is the question, the parts are not shown until phase 2 */}
          {(moving || missing === "top") &&
            Array.from({ length: partsB - 1 }, (_, i) => (
              <line
                key={i}
                x1={X + (i + 1) * pwB}
                x2={X + (i + 1) * pwB}
                y1={94}
                y2={140}
                stroke="#fff"
                strokeWidth={partsB > 24 ? 1.5 : 2.5}
                pathLength={missing === "bottom" ? 1 : undefined}
                className={missing === "bottom" ? "tutor-draw" : undefined}
                style={
                  missing === "bottom" ? { animationDelay: `${0.4 + i * cutStep}s` } : undefined
                }
              />
            ))}
        </g>
        <rect
          x={X}
          y={94}
          width={W}
          height={46}
          rx={12}
          fill="none"
          stroke={INK}
          strokeOpacity={0.15}
          strokeWidth={2}
        />
      </svg>

      {/* The sum: n/d = ?/?, with "× k" on the top and the bottom */}
      <div className="flex items-center gap-2 text-4xl text-[#1b2540]">
        <Fraction top={n} bottom={d} />
        <span className="flex flex-col items-center gap-6 px-1">
          <Times k={k} show={moving} delay={0.5} />
          <span className="font-black">=</span>
          <Times k={k} show={moving} delay={0.5} />
        </span>
        <Fraction
          top={missing === "top" ? box : n * k}
          bottom={missing === "bottom" ? box : d * k}
        />
      </div>
    </div>
  );
}

/** "× k" in a small lavender pill with an arrow, appearing in phase 2. */
function Times({ k, show, delay }: { k: number; show: boolean; delay: number }) {
  return (
    <span
      className={`flex items-center gap-0.5 rounded-full bg-[#e4e0fb] px-2 py-0.5 text-lg font-black text-[#2d2670] ${
        show ? "tutor-pop" : "invisible"
      }`}
      style={show ? { animationDelay: `${delay}s` } : undefined}
    >
      × {k}
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
        <path
          d="M5 12h14M13 6l6 6-6 6"
          stroke="currentColor"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
