/** Decoration for the "Continue learning" card: two fraction circles, as in the founder's example. */
function Pie({
  cx,
  cy,
  r,
  parts,
  filled,
  fill,
  rest,
}: {
  cx: number;
  cy: number;
  r: number;
  parts: number;
  filled: number;
  fill: string;
  rest: string;
}) {
  const slices = Array.from({ length: parts }, (_, i) => {
    const a0 = (i / parts) * 2 * Math.PI - Math.PI / 2;
    const a1 = ((i + 1) / parts) * 2 * Math.PI - Math.PI / 2;
    const d = `M${cx} ${cy} L${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}Z`;
    return (
      <path
        key={i}
        d={d}
        fill={i < filled ? fill : rest}
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    );
  });
  return (
    <g>
      <circle cx={cx} cy={cy + 3} r={r} fill="#0b3f3b" opacity="0.25" />
      {slices}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#fff" strokeWidth="4" />
    </g>
  );
}

export function FractionPies({ className = "h-28 w-32" }: { className?: string }) {
  return (
    <svg viewBox="0 0 130 110" className={className} aria-hidden focusable="false">
      <Pie cx={48} cy={46} r={40} parts={8} filled={5} fill="#ffb84d" rest="#fff3dc" />
      <Pie cx={96} cy={74} r={30} parts={6} filled={4} fill="#8b80e8" rest="#ecebfb" />
    </svg>
  );
}
