/**
 * The look of the children's screens (docs/design/visual-direction.md): cream pages, big rounded
 * "3D" buttons and cards, a helper character in a speech bubble, a progress bar, and fractions
 * written stacked (3 above 4) as in a school book.
 *
 * Plain components with no state, usable on server and client screens.
 */
import Link from "next/link";
import type { ReactNode } from "react";

// ---- Buttons and cards (class names, so links, buttons and forms share them) --------------

const PRESS = "transition active:translate-y-1 active:border-b-2 disabled:opacity-50";

/** The main action: Next, Start, Check. */
export const BTN_PRIMARY = `flex min-h-16 w-full items-center justify-center gap-2 rounded-3xl border-b-[6px] border-blue-900 bg-blue-700 px-4 text-2xl font-extrabold text-white ${PRESS}`;
/** Finishing something well: "I've got it!". */
export const BTN_DONE = `flex min-h-16 w-full items-center justify-center gap-2 rounded-3xl border-b-[6px] border-brand-teal-dark bg-brand-teal px-4 text-2xl font-extrabold text-white ${PRESS}`;
/** A quieter choice: log out, back to the list. */
export const BTN_QUIET = `flex min-h-14 w-full items-center justify-center gap-2 rounded-3xl border-2 border-b-[6px] border-zinc-300 bg-white px-4 text-xl font-bold text-zinc-800 ${PRESS}`;

const ACCENTS = {
  teal: "border-brand-mint",
  lavender: "border-brand-lavender",
  yellow: "border-brand-yellow",
  coral: "border-brand-coral",
  green: "border-green-500",
} as const;
export type Accent = keyof typeof ACCENTS;

/** A big tappable card (subjects, topics, next steps), white with a coloured edge. */
export function cardClass(accent: Accent = "teal") {
  return `flex min-h-16 w-full items-center gap-3 rounded-3xl border-2 border-b-[6px] bg-white px-4 py-3 text-left text-xl font-bold text-zinc-900 shadow-sm ${ACCENTS[accent]} ${PRESS}`;
}

/** An answer choice. */
export const CHOICE = `min-h-16 w-full rounded-3xl border-2 border-b-[6px] border-blue-300 bg-white p-2 text-2xl font-bold text-zinc-900 ${PRESS}`;

// ---- The page frame ------------------------------------------------------------------------

/** The cream background behind every child screen. */
export function KidsBackground({ children }: { children: ReactNode }) {
  return <div className="bg-brand-cream flex w-full flex-1 flex-col">{children}</div>;
}

/** Back (top left): a rounded square with an arrow. */
export function BackButton({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-b-4 border-zinc-200 bg-white text-zinc-800 shadow-md active:translate-y-0.5"
    >
      <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden>
        <path
          d="M15 5l-7 7 7 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </Link>
  );
}

/** How far through: a teal bar over yellow, with "4 of 7". */
export function ProgressBar({
  done,
  total,
  text,
  label,
}: {
  done: number;
  total: number;
  /** "4 of 7", in the child's language. */
  text: string;
  /** For screen readers: "Progress". */
  label: string;
}) {
  const share = total > 0 ? Math.min(1, done / total) : 0;
  return (
    <div className="flex min-h-14 w-full flex-1 items-center gap-3 rounded-full bg-white px-3 shadow-md">
      <div
        className="bg-brand-yellow h-5 flex-1 overflow-hidden rounded-full"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label={label}
      >
        <div
          className="bg-brand-mint h-full rounded-full transition-all"
          style={{ width: `${share * 100}%` }}
        />
      </div>
      <span className="shrink-0 text-base font-bold text-zinc-600">{text}</span>
    </div>
  );
}

/** The top row of a step-by-step screen: back, then the progress bar. */
export function TopBar({ back, children }: { back?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex w-full items-center gap-3">
      {back}
      {children}
    </div>
  );
}

// ---- The helper character ------------------------------------------------------------------

/**
 * PLACEHOLDER helper character, drawn in code (no download), until the founder has final
 * artwork (open question 51). A round teal friend with a leaf.
 */
export function Mascot({ className = "h-14 w-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <path d="M50 22 C 44 6, 58 2, 64 8 C 60 14, 56 18, 50 22 Z" fill="#105b56" />
      <path d="M50 22 C 46 12, 36 10, 32 16 C 38 20, 44 22, 50 22 Z" fill="#2ec4b6" />
      <circle cx="50" cy="58" r="36" fill="#3fb9ab" />
      <ellipse cx="50" cy="64" rx="24" ry="20" fill="#5fcbbe" />
      <circle cx="37" cy="52" r="9" fill="#fff" />
      <circle cx="63" cy="52" r="9" fill="#fff" />
      <circle cx="39" cy="54" r="5" fill="#1f2937" />
      <circle cx="61" cy="54" r="5" fill="#1f2937" />
      <circle cx="41" cy="52" r="1.6" fill="#fff" />
      <circle cx="63" cy="52" r="1.6" fill="#fff" />
      <circle cx="28" cy="66" r="5" fill="#ffb84d" opacity="0.7" />
      <circle cx="72" cy="66" r="5" fill="#ffb84d" opacity="0.7" />
      <path d="M40 68 Q 50 80 60 68 Z" fill="#e98270" />
    </svg>
  );
}

/** The helper "says" something: one short sentence in a soft bubble. */
export function HelperBubble({ children, testId }: { children: ReactNode; testId?: string }) {
  return (
    <div className="flex w-full items-center gap-3 rounded-3xl bg-gradient-to-r from-sky-50 to-amber-50 p-3 text-left shadow-sm">
      <Mascot className="h-16 w-16 shrink-0" />
      <p
        className="flex-1 text-xl leading-snug font-semibold whitespace-pre-line text-zinc-900"
        data-testid={testId}
      >
        {children}
      </p>
    </div>
  );
}

// ---- Fractions written as in a book --------------------------------------------------------

/** "3/4" or "2 3/4" (with a normal or non-breaking space) inside ordinary text. */
const FRACTION = /(\d+)(?:[  ](\d+)\/(\d+)|\/(\d+))/g;

function Stacked({ top, bottom }: { top: string; bottom: string }) {
  // The text is still "3/4" (the slash is only hidden), so copying, searching and screen
  // readers get the same words as before.
  return (
    <span className="mx-0.5 inline-flex flex-col items-center align-middle text-[0.8em] leading-none">
      <span className="px-0.5">{top}</span>
      <span className="sr-only">/</span>
      <span className="w-full border-t-[3px] border-current px-0.5 pt-0.5 text-center">
        {bottom}
      </span>
    </span>
  );
}

/** Text with every fraction and mixed number stacked; a mixed number never breaks apart. */
export function FractionText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(FRACTION)) {
    const at = m.index;
    if (at > last) out.push(text.slice(last, at));
    if (m[2] !== undefined) {
      out.push(
        <span key={at} className="whitespace-nowrap">
          {m[1]}
          {" "}
          <Stacked top={m[2]} bottom={m[3]} />
        </span>,
      );
    } else {
      out.push(<Stacked key={at} top={m[1]} bottom={m[4]} />);
    }
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

/** "Learners" with the helper, on the screens before a child is chosen. */
export function BrandHeader() {
  return (
    <div className="flex items-center gap-2">
      <Mascot className="h-14 w-14" />
      <span className="text-brand-teal text-4xl font-extrabold tracking-tight">Learners</span>
    </div>
  );
}
