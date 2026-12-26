/**
 * What happens in a word sum, drawn with counters, for Grades 1 to 3 (LE6.03). The words beside it
 * say the same, so screen readers skip the picture. The numbers of counters mean nothing.
 */
const DOTS: Record<string, { x: number; y: number; gone?: boolean }[]> = {
  "story-join": [8, 18, 42, 52].map((x) => ({ x, y: 16 })),
  "story-take": [5, 14, 45, 54].map((x) => ({ x, y: 16, gone: x > 40 })),
  "story-more": [
    ...[8, 20, 32, 44].map((x) => ({ x, y: 9 })),
    ...[8, 20].map((x) => ({ x, y: 23 })),
  ],
  "story-groups": [9, 30, 51].flatMap((x) => [
    { x, y: 11 },
    { x, y: 21 },
  ]),
  "story-share": [9, 30, 51].map((x) => ({ x, y: 25 })),
  "story-pack": [
    { x: 9, y: 16 },
    { x: 19, y: 16 },
    { x: 41, y: 16 },
    { x: 51, y: 16 },
  ],
};

export function StoryPicture({ kind }: { kind: string }) {
  const dots = DOTS[kind];
  if (!dots) return null;
  return (
    <svg
      viewBox="0 0 60 32"
      className="h-8 w-15 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
    >
      {kind === "story-join" && <path d="M27 16h7m-3.5-3.5v7" />}
      {kind === "story-take" && <path d="M23 16h13m-4-4 4 4-4 4" />}
      {kind === "story-groups" &&
        [9, 30, 51].map((x) => <rect key={x} x={x - 7} y={3} width={14} height={26} rx={6} />)}
      {kind === "story-share" && <path d="M30 4v14M26 6 11 18M34 6l15 12" />}
      {kind === "story-pack" &&
        [14, 46].map((x) => <rect key={x} x={x - 12} y={7} width={24} height={18} rx={4} />)}
      {dots.map((d, i) => (
        <circle
          key={i}
          cx={d.x}
          cy={d.y}
          r={3.6}
          fill={d.gone ? "none" : "currentColor"}
          strokeDasharray={d.gone ? "2 2.5" : undefined}
        />
      ))}
    </svg>
  );
}
