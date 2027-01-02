/**
 * The marks of the parent's result pages: a tick, a cross, a half, a clock or a dash, and always
 * the word beside it. Each has its own shape, and "right" is the only filled one, so they can be
 * told apart in greyscale and without seeing red or green. Plain drawings: no script, no package.
 */
import { ANSWER_STATES, type AnswerState, type Tally } from "@/exams/answer-state";
import type { Language } from "@/i18n/languages";
import { resultWords } from "@/i18n/parent/test-results";

/** `ink`: the drawing and the word (at least 4.5:1 on white and on `tint`). */
export const LOOK: Record<AnswerState, { ink: string; tint: string; line: string }> = {
  right: { ink: "#11614f", tint: "#e6f4ee", line: "#a9d5c5" },
  wrong: { ink: "#a8321f", tint: "#fdefeb", line: "#eebfb4" },
  partly: { ink: "#7a4d00", tint: "#fff5df", line: "#ecd29a" },
  waiting: { ink: "#38517e", tint: "#ecf1fa", line: "#bccbe5" },
  none: { ink: "#56625f", tint: "#f2f4f3", line: "#cfd7d4" },
};

const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
const DRAWN: Record<AnswerState, React.ReactNode> = {
  right: (
    <>
      <circle cx="12" cy="12" r="11" fill="currentColor" />
      <path d="m7 12.6 3.3 3.3L17 9" {...line} stroke="#fff" strokeWidth="2.8" />
    </>
  ),
  wrong: (
    <>
      <circle cx="12" cy="12" r="10" fill="#fff" stroke="currentColor" strokeWidth="2" />
      <path d="m8.3 8.3 7.4 7.4m0-7.4-7.4 7.4" {...line} stroke="currentColor" strokeWidth="2.8" />
    </>
  ),
  partly: (
    <>
      <circle cx="12" cy="12" r="10" fill="#fff" stroke="currentColor" strokeWidth="2" />
      <path d="M12 2a10 10 0 0 0 0 20Z" fill="currentColor" />
    </>
  ),
  waiting: (
    <>
      <circle
        cx="12"
        cy="12"
        r="10"
        fill="#fff"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="4.2 2.1"
      />
      <path d="M12 7v5.4l3.4 2" {...line} stroke="currentColor" strokeWidth="2.2" />
    </>
  ),
  none: (
    <>
      <circle cx="12" cy="12" r="10" fill="#fff" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 12h8" {...line} stroke="currentColor" strokeWidth="2.2" />
    </>
  ),
};

/** Only the drawing: put the word beside it, or in the link's name. */
export const ResultIcon = ({ state, size = 24 }: { state: AnswerState; size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    aria-hidden="true"
    style={{ color: LOOK[state].ink, flex: "none", display: "block" }}
    data-mark={state}
  >
    {DRAWN[state]}
  </svg>
);

/** The drawing and its word, as one badge. */
export function ResultBadge({ state, language }: { state: AnswerState; language: Language }) {
  const look = LOOK[state];
  return (
    <span
      data-testid="result-badge"
      className="inline-flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-base leading-tight font-bold"
      style={{ color: look.ink, background: look.tint, borderColor: look.line }}
    >
      <ResultIcon state={state} size={26} />
      {resultWords(language).state[state]}
    </span>
  );
}

/** "✓ 15 right  ✗ 3 wrong": only what there is. `size` null: the words alone. */
export function ResultCounts({
  tally,
  language,
  size = 20,
}: {
  tally: Tally;
  language: Language;
  size?: number | null;
}) {
  const w = resultWords(language).count;
  return (
    <span data-testid="result-counts" className="flex flex-wrap items-center gap-x-4 gap-y-1">
      {ANSWER_STATES.filter((s) => tally[s] > 0).map((s) => (
        <span
          key={s}
          className="inline-flex items-center gap-1.5 font-semibold"
          style={{ color: LOOK[s].ink }}
        >
          {size !== null && <ResultIcon state={s} size={size} />}
          {w[s](tally[s])}
        </span>
      ))}
    </span>
  );
}
