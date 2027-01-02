/**
 * The look of the children's screens (docs/design/visual-direction.md): cream pages, big rounded
 * "3D" buttons and cards, a helper character in a speech bubble, a progress bar, and fractions
 * written stacked (3 above 4) as in a school book.
 *
 * Plain components with no state, usable on server and client screens.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { oneOrMore } from "@/i18n/one-or-more";
import { ArrowLeft, Close, Lock, Logo, StarIcon, SubjectIcon } from "./icons";
import { ReadToMe } from "./ReadToMe";

// ---- Buttons and cards (class names, so links, buttons and forms share them) --------------

const PRESS =
  "transition duration-150 active:translate-y-0.5 active:scale-[0.99] disabled:opacity-50 disabled:active:translate-y-0";
/** A soft, layered shadow, tinted teal, used on every raised surface. */
export const SOFT_SHADOW =
  "shadow-[0_1px_2px_rgba(16,91,86,0.08),0_10px_24px_-10px_rgba(16,91,86,0.30)]";

/** The main action: Next, Start, Continue. Deep teal. */
export const BTN_PRIMARY = `flex font-display min-h-16 w-full items-center justify-center gap-3 rounded-[22px] bg-gradient-to-b from-[#16756e] to-brand-teal px-5 text-2xl font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_6px_0_#0b3f3b,0_14px_24px_-10px_rgba(11,63,59,0.6)] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_0_#0b3f3b] ${PRESS}`;
/** "Check answer": green, with a tick. */
export const BTN_CHECK = `flex font-display min-h-16 w-full items-center justify-center gap-3 rounded-[22px] bg-gradient-to-b from-[#3cc152] to-[#21a03a] px-5 text-2xl font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_0_#16782a,0_14px_24px_-10px_rgba(22,120,42,0.6)] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_2px_0_#16782a] ${PRESS}`;
/** Finishing something well: "I've got it!". */
export const BTN_DONE = BTN_PRIMARY;
/** A quieter choice: log out, back to the list. */
export const BTN_QUIET = `flex font-display min-h-14 w-full items-center justify-center gap-2 rounded-[22px] bg-white px-4 text-xl font-bold text-brand-teal ring-1 ring-brand-teal/10 ${SOFT_SHADOW} ${PRESS}`;

const ACCENTS = {
  teal: "",
  lavender: "",
  yellow: "",
  coral: "",
  green: "ring-2 ring-green-500/70",
} as const;
export type Accent = keyof typeof ACCENTS;

/** A big tappable card (subjects, topics, next steps): white, softly raised. */
export function cardClass(accent: Accent = "teal") {
  return `flex min-h-16 w-full items-center gap-3 rounded-[24px] bg-white px-4 py-3 text-left text-xl font-bold text-zinc-900 ring-1 ring-black/5 ${SOFT_SHADOW} ${ACCENTS[accent]} ${PRESS}`;
}

/** An answer choice: a big white key. */
export const CHOICE = `min-h-16 w-full rounded-[20px] bg-white p-2 text-2xl font-extrabold text-[#1b2540] ring-1 ring-[#d9d4ec] shadow-[0_4px_0_#d9d4ec,0_10px_18px_-10px_rgba(27,37,64,0.35)] active:shadow-[0_1px_0_#d9d4ec] ${PRESS}`;

/** A coloured square behind an icon. */
export function IconTile({ children, tone = "mint" }: { children: ReactNode; tone?: Tone }) {
  return (
    <span
      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
const TONES = {
  mint: "bg-[#e3f6f3]",
  lavender: "bg-[#eeecfc]",
  yellow: "bg-[#fff1d6]",
  coral: "bg-[#fde8e4]",
  sky: "bg-[#e4f1fb]",
} as const;
export type Tone = keyof typeof TONES;
export const TONE_CYCLE: Tone[] = ["mint", "lavender", "yellow", "coral", "sky"];

// ---- The page frame ------------------------------------------------------------------------

/** The cream page behind every child screen, with soft hills at the bottom. */
export function KidsBackground({ children }: { children: ReactNode }) {
  return (
    <div className="bg-brand-cream relative isolate flex w-full flex-1 flex-col overflow-hidden">
      <svg
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 w-full"
        viewBox="0 0 400 160"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path d="M0 90 C 80 50, 160 60, 230 85 S 360 110, 400 70 V160 H0z" fill="#d8efe6" />
        <path d="M0 120 C 90 95, 170 110, 250 120 S 360 130, 400 110 V160 H0z" fill="#c4e6d8" />
      </svg>
      <div
        className="pointer-events-none absolute -top-24 -right-24 -z-10 h-72 w-72 rounded-full bg-[#ffe7bd] opacity-60 blur-3xl"
        aria-hidden
      />
      {children}
    </div>
  );
}

/** Back (top left): a round white button with an arrow. */
export function BackButton({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={`text-brand-teal flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-black/5 ${SOFT_SHADOW} active:translate-y-0.5`}
    >
      <ArrowLeft className="h-6 w-6" />
    </Link>
  );
}

/** How far through: one segment per question, with "4 of 7" above. */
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
  const segments = total > 0 && total <= 15;
  const share = total > 0 ? Math.min(1, done / total) : 0;
  return (
    <div className="flex w-full flex-1 flex-col items-center gap-1">
      <span className="text-base font-extrabold text-[#1b2540]">{text}</span>
      <div
        className="flex h-3 w-full gap-1"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label={label}
      >
        {segments ? (
          Array.from({ length: total }, (_, i) => (
            <span
              key={i}
              className={`h-full flex-1 rounded-full transition-colors duration-300 ${
                i < done ? "bg-brand-teal" : i === done ? "bg-brand-mint/70" : "bg-[#e6e0d2]"
              }`}
            />
          ))
        ) : (
          <span className="h-full flex-1 overflow-hidden rounded-full bg-[#e6e0d2]">
            <span
              className="bg-brand-teal block h-full rounded-full transition-all"
              style={{ width: `${share * 100}%` }}
            />
          </span>
        )}
      </div>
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

/**
 * The teal band at the top of an activity (question, lesson): logo, the subject in a pill, and
 * a close button back to the topic. Curved bottom edge.
 */
export function ActivityHeader({
  subject,
  subjectCode,
  closeHref,
  closeLabel,
  closeAction,
}: {
  subject?: string;
  subjectCode?: string;
  closeHref: string;
  closeLabel: string;
  /** A-B51-3 (G7): the close control posts this action instead of following the link (the
   * same button, the same label). Absent: the link, exactly as before. */
  closeAction?: () => Promise<void>;
}) {
  const closeClass =
    "flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/30 active:bg-white/20";
  return (
    <div className="relative -mx-4 -mt-4 mb-6 self-stretch">
      <div className="bg-brand-teal flex items-center gap-2 px-4 pt-4 pb-3">
        {/* The name stays whole: smaller beside a long subject, only the lion on a tiny phone. */}
        <Logo
          light
          className={`mr-auto shrink-0 whitespace-nowrap ${subject ? "max-[374px]:[&>span:last-child]:hidden max-sm:[&>span:last-child]:text-xl" : ""}`}
        />
        {subject && (
          <span className="flex min-h-11 min-w-0 items-center gap-1.5 rounded-full bg-white/10 px-3 text-base font-bold text-white ring-1 ring-white/25">
            {subjectCode && <SubjectIcon code={subjectCode} className="h-6 w-6" />}
            <span className="max-w-28 truncate">{subject}</span>
          </span>
        )}
        {closeAction ? (
          <form action={closeAction}>
            <button type="submit" aria-label={closeLabel} className={closeClass}>
              <Close className="h-6 w-6" />
            </button>
          </form>
        ) : (
          <Link href={closeHref} aria-label={closeLabel} className={closeClass}>
            <Close className="h-6 w-6" />
          </Link>
        )}
      </div>
      <svg
        viewBox="0 0 400 24"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-full -mt-px h-6 w-full"
        aria-hidden
      >
        <path d="M0 0 H400 V6 C 300 30, 120 -6, 0 18z" fill="#105b56" />
      </svg>
    </div>
  );
}

/** A small rounded label: "Grade 5", "30 XP". */
export function Chip({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`flex min-h-9 shrink-0 items-center gap-1 rounded-full px-3 text-base font-extrabold ${className}`}
    >
      {children}
    </span>
  );
}

/** The child's XP with a star. */
export function XpBadge({ xp, label }: { xp: number; label: string }) {
  return (
    <Chip className="text-[#1b2540]">
      <StarIcon className="h-7 w-7" />
      <span aria-label={label}>{xp}</span>
    </Chip>
  );
}

/** Under the top band: grade, the progress bar and the child's XP. */
export function StatusRow({
  grade,
  done,
  total,
  text,
  label,
  xp,
  right,
}: {
  grade: string;
  done: number;
  total: number;
  text: string;
  label: string;
  xp?: number;
  /** Shown on the right instead of the XP. */
  right?: ReactNode;
}) {
  return (
    <div className="flex w-full flex-wrap items-end gap-2">
      <Chip className="text-brand-teal bg-[#dcefe9]">{grade}</Chip>
      <ProgressBar done={done} total={total} text={text} label={label} />
      {right ?? (xp !== undefined && <XpBadge xp={xp} label={`${xp} XP`} />)}
    </div>
  );
}

/** "Your answers are saved as you go", with a small lock. */
export function SavedNote({ text }: { text: string }) {
  return (
    <p className="flex items-center gap-1.5 text-base font-semibold text-zinc-500">
      <Lock className="h-4 w-4" /> {text}
    </p>
  );
}

/** The end of a session: the buddy, "Great work!", the XP earned, then what to do next. */
export function FinishCard({
  title,
  heading,
  lines,
  earnedLabel,
  xpEarned,
  buddy,
  children,
  confetti = true,
}: {
  title: string;
  /** Off after a day that did not go well yet (no celebration then). */
  confetti?: boolean;
  /** The page's main heading, e.g. "You got 9 out of 10!". */
  heading?: string;
  lines: string[];
  earnedLabel: string;
  xpEarned: number;
  buddy: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className={`relative mt-14 flex w-full flex-col items-center gap-3 rounded-[32px] bg-white px-5 pt-16 pb-5 ring-1 ring-black/5 ${SOFT_SHADOW}`}
    >
      <div className="absolute -top-12 rounded-full bg-white p-1.5 shadow-md">{buddy}</div>
      {confetti && <Confetti />}
      <p className="text-brand-teal text-4xl font-black">{title}</p>
      {heading && <h1 className="text-2xl font-extrabold text-[#1b2540]">{heading}</h1>}
      {lines.map((l) => (
        <p key={l} className="text-xl font-semibold text-zinc-700">
          {l}
        </p>
      ))}
      {xpEarned > 0 && (
        <div className="flex flex-col items-center gap-1">
          <span className="text-lg font-semibold text-zinc-600">{earnedLabel}</span>
          <span className="flex items-center gap-2 rounded-full bg-[#fff1d6] px-5 py-2 text-3xl font-black text-[#1b2540]">
            <StarIcon className="h-9 w-9" />
            <span>+{xpEarned} XP</span>
          </span>
        </div>
      )}
      <div className="mt-2 flex w-full flex-col gap-3">{children}</div>
    </div>
  );
}

/** A few still pieces of confetti (decoration). */
function Confetti() {
  const bits = [
    ["8%", "18%", "#ffb84d", -30],
    ["18%", "8%", "#8b80e8", 20],
    ["84%", "12%", "#e98270", 35],
    ["92%", "26%", "#2ec4b6", -20],
    ["12%", "34%", "#2ec4b6", 50],
    ["78%", "4%", "#ffb84d", -50],
  ] as const;
  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden>
      {bits.map(([left, top, colour, rot], i) => (
        <span
          key={i}
          className="absolute h-2.5 w-5 rounded-full"
          style={{ left, top, background: colour, transform: `rotate(${rot}deg)` }}
        />
      ))}
    </span>
  );
}

// ---- The helper character ------------------------------------------------------------------

/**
 * The Wraggies lion (founder, 11 December 2026): the app's mascot and the guide in the speech
 * bubble. A small local picture file; decorative, because the words beside it carry the meaning.
 * "head" is the head-and-shoulders crop without the thumbs-up (safe after any answer);
 * "full" is the whole lion for welcome screens.
 */
export function Mascot({
  className = "h-14 w-14",
  crop = "head",
  wait = false,
}: {
  className?: string;
  crop?: "head" | "full";
  /** On a screen that every page carries along unseen (not found): fetched only when it shows. */
  wait?: boolean;
}) {
  const file =
    crop === "full"
      ? { src: "/mascot/lion-full-256.webp", w: 256, h: 237 }
      : { src: "/mascot/lion-head-192.webp", w: 192, h: 192 };
  return (
    // A small local picture file with a fixed size: next/image would add nothing here.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={file.src}
      alt=""
      width={file.w}
      height={file.h}
      aria-hidden
      draggable={false}
      loading={wait ? "lazy" : undefined}
      className={`object-contain ${className}`}
      data-testid="mascot"
    />
  );
}

/** The helper "says" something: the character beside a speech bubble with a tail. */
export function HelperBubble({
  children,
  testId,
  big = false,
  character,
  readIn,
}: {
  children: ReactNode;
  testId?: string;
  /** An instruction in plain words: read aloud in this language, once a recording exists (#109). */
  readIn?: string;
  /** The question itself: larger, bolder text. */
  big?: boolean;
  /** Who is speaking, if not the helper (e.g. the child's animal). */
  character?: ReactNode;
}) {
  return (
    <div className="flex w-full items-center gap-1">
      <div className="relative shrink-0 self-end">
        {character ?? (
          <>
            <div className="absolute inset-1 rounded-full bg-[#ffe1a8]" aria-hidden />
            <Mascot className="relative h-20 w-20" />
          </>
        )}
      </div>
      <div
        className={`relative flex-1 rounded-[26px] bg-white p-4 text-left ring-1 ring-black/5 ${SOFT_SHADOW}`}
      >
        <span
          className="absolute bottom-6 -left-2 h-5 w-5 rotate-45 rounded-sm bg-white ring-1 ring-black/5 [clip-path:polygon(0_0,0_100%,100%_100%)]"
          aria-hidden
        />
        <p
          className={`leading-snug whitespace-pre-line text-[#1b2540] ${
            big ? "text-[1.7rem] font-extrabold" : "text-xl font-semibold"
          }`}
          data-testid={testId}
        >
          {children}
        </p>
        {readIn && typeof children === "string" && (
          <ReadToMe text={children} language={readIn} part="mascot" />
        )}
      </div>
    </div>
  );
}

// ---- Fractions written as in a book --------------------------------------------------------

/** "3/4" or "2 3/4" (with a normal or non-breaking space) inside ordinary text. */
const FRACTION = /(\d+|□)(?:[  ](\d+)\/(\d+)|\/(\d+|□))/g;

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
export function FractionText({ text: written }: { text: string }) {
  const text = oneOrMore(written);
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
