"use client";
/**
 * The Sketchbook home (founder approval, 24 December 2026: "This is definitely our new look";
 * docs/design/visual-direction.md). Shown only with the intelligent homepage switch
 * (INTELLIGENT_HOME, off by default and refused in production); with it off, the Horizon scene
 * is unchanged.
 *
 * The page is the child's own sketchbook: the Wraggies logo, the child's own buddy beside the
 * greeting, the one invitation on a taped note with an equally clear "Something else", and the
 * six destinations as pinned sticky notes. The words and links come from the same planner board
 * and destination list as before (A-PLN-2); only the look is new.
 */
import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import css from "./Sketchbook.module.css";

/**
 * The hand-drawn buddies (public/sketch/<animal>-idle.webp, 384px tall, at most 30 KB, see-through;
 * originals by Astra in docs/design/mascot/sketchbook). The width keeps each one's shape.
 */
export const SKETCH_WIDTH: Record<string, number> = {
  elephant: 263,
  fox: 235,
  giraffe: 180,
  lion: 245,
  owl: 255,
  panda: 239,
  penguin: 248,
  rabbit: 202,
  rhino: 242,
  zebra: 207,
};
const ART_HEIGHT = 384;

export type SketchbookProps = {
  avatar: string;
  buddyName: string;
  greeting: string;
  /** "Today's page is ready." and the grade, which gets the highlighter. */
  ready: string;
  grade: string;
  /** The planner's board: heading, line, button and where it goes. */
  title: string;
  mission: string;
  action: string;
  target: string;
  /** The calendar note's small line ("Coming up" or "Don't forget"). */
  calendar: string;
  account: ReactNode;
  warning: string | false;
  /** The short "Prototype" word shown beside the logo. */
  prototype: string;
  homeName: string;
  logoAlt: string;
  pinned: string;
  le2: {
    labels: string[];
    links: (string | null)[];
    /** One small line under each destination, in the same order. */
    notes: string[];
    somethingElse: { label: string; name: string };
    notReady: string;
    close: string;
  };
};

/** Stroke icons for the six notes, in board order. */
const ICONS = [
  "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  "M9 4h6v3H9zM7 5H5v16h14V5h-2M9 13l2 2 4-4",
  "M3 8h4l2-3h6l2 3h4v12H3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h3M8 17h6",
  "M4 20h16M7 20V12M12 20V6M17 20v-9",
];

const COLOURS = ["mint", "amber", "lavender", "coral", "paper", "yellow"] as const;

export function Sketchbook(p: SketchbookProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [notice, setNotice] = useState(0);
  const key = Object.hasOwn(SKETCH_WIDTH, p.avatar) ? p.avatar : "lion";
  const buddy = { src: `/sketch/${key}-idle.webp`, width: SKETCH_WIDTH[key] };
  // A same-page jump does not move keyboard focus by itself, so move it to the first note: a
  // screen reader then announces a real choice.
  const toDestinations = (href: string) =>
    href === "#destinations"
      ? () => requestAnimationFrame(() => document.getElementById("destinations")?.focus())
      : undefined;

  return (
    <section id="dashboard" className={css.page} aria-label={p.homeName}>
      <header className={css.top}>
        <Image
          className={css.logo}
          src="/sketch/wraggies-logo.webp"
          alt={p.logoAlt}
          width={320}
          height={154}
          priority
          unoptimized
        />
        {/* The short word here; the full prototype notice is its accessible name and is also
            shown in full just below the scene (PrototypeBanner). */}
        {p.warning && (
          <span className={css.warning} role="note" aria-label={p.warning} title={p.warning}>
            {p.prototype}
          </span>
        )}
        <div className={css.account}>{p.account}</div>
      </header>

      <div className={css.lead}>
        <div className={css.hello}>
          <figure className={css.buddy}>
            <Image
              src={buddy.src}
              alt=""
              width={buddy.width}
              height={ART_HEIGHT}
              priority
              unoptimized
            />
            <figcaption>{p.buddyName}</figcaption>
          </figure>
          <div>
            <h1>{p.greeting}</h1>
            <p>
              {p.ready} <mark>{p.grade}</mark>
            </p>
          </div>
        </div>

        <div className={css.invite} data-board>
          <p className={css.kicker}>{p.title}</p>
          <p className={css.line}>{p.mission}</p>
          <p className={css.choices} data-board-choices>
            <a href={p.target} className={css.go} onClick={toDestinations(p.target)}>
              {p.action} <span aria-hidden="true">→</span>
            </a>
            {p.target !== "#destinations" && (
              <a
                href="#destinations"
                className={css.other}
                onClick={toDestinations("#destinations")}
                aria-label={p.le2.somethingElse.name}
              >
                {p.le2.somethingElse.label}
              </a>
            )}
          </p>
        </div>
      </div>

      <h2 className={css.pinned}>{p.pinned}</h2>
      <ul className={css.notes}>
        {p.le2.labels.map((label, i) => {
          const href = p.le2.links[i];
          const isCalendar = href === "/kids/calendar";
          const small = isCalendar ? p.calendar : p.le2.notes[i];
          const contents = (
            <>
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d={ICONS[i]} />
              </svg>
              <strong>{label}</strong>
              <small aria-hidden="true">{small}</small>
            </>
          );
          const common = {
            className: `${css.note} ${css[COLOURS[i]]}`,
            ...(i === 0 ? { id: "destinations" } : {}),
            ...(isCalendar ? { "data-board-calendar": true } : {}),
          };
          return (
            <li key={label}>
              {href ? (
                <a href={href} {...common}>
                  {contents}
                </a>
              ) : (
                <button
                  type="button"
                  {...common}
                  onClick={() => {
                    setNotice(i);
                    dialog.current?.showModal();
                  }}
                >
                  {contents}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <dialog className={css.notice} ref={dialog} aria-labelledby="sketch-notice">
        <h2 id="sketch-notice">{p.le2.labels[notice]}</h2>
        <p>{p.le2.notReady}</p>
        <form method="dialog">
          <button>{p.le2.close}</button>
        </form>
      </dialog>
    </section>
  );
}
