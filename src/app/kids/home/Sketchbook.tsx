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
 *
 * Founder, 24 December 2026: this page is the whole home ("We have the main page and that's
 * it"), so the subject list lives behind the Learn & Practise note, and the page should feel
 * alive: notes wiggle when tapped, pin on as the page opens, and the buddy breathes and hops.
 * Every movement is off for children whose device asks for reduced motion.
 */
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, type MouseEvent, type ReactNode } from "react";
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
  /** The child's subjects, opened from the Learn & Practise note. */
  subjects: { code: string; name: string; icon: ReactNode }[];
  subjectsTitle: string;
  /** Shown in the subject list when the grade has none yet. */
  noSubjects: string;
  /** The full "Prototype - content not yet teacher-reviewed" banner, at the foot of the page. */
  banner?: ReactNode;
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

/** The Learn & Practise note opens the subject list instead of leaving the page. */
const SUBJECTS = "#subjects";
/** Tap ids for the subject notes, apart from the six home notes. */
const SUBJECT_TAP = 100;
/** How long a tapped note wiggles before the next page opens. */
const WIGGLE_MS = 280;

const calm = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Sketchbook(p: SketchbookProps) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const subjects = useRef<HTMLDialogElement>(null);
  const [notice, setNotice] = useState(0);
  const [tapped, setTapped] = useState<number | null>(null);
  const [hop, setHop] = useState(0);
  // A tapped note wiggles, then does its job. With reduced motion it acts at once.
  const wiggle = (i: number, then: () => void) => {
    if (calm()) return then();
    setTapped(null);
    requestAnimationFrame(() => setTapped(i));
    window.setTimeout(then, WIGGLE_MS);
  };
  const follow = (i: number, href: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    // A new tab or window opens as usual.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    wiggle(i, () => {
      // An open panel would stay open (and block the next page) while Next keeps this page
      // alive in the background, so close it first.
      subjects.current?.close();
      dialog.current?.close();
      router.push(href);
    });
  };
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
          {/* A tap on the buddy makes it hop: just for fun, so it is not a button. */}
          <figure
            className={css.buddy}
            data-hop={hop % 2 === 1 ? "a" : hop > 0 ? "b" : undefined}
            onClick={() => setHop((n) => n + 1)}
          >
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
          const link = p.le2.links[i];
          const href = link === SUBJECTS ? null : link;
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
            "data-tapped": tapped === i ? "" : undefined,
            ...(i === 0 ? { id: "destinations" } : {}),
            ...(isCalendar ? { "data-board-calendar": true } : {}),
          };
          return (
            <li key={label}>
              {href ? (
                <a href={href} {...common} onClick={follow(i, href)}>
                  {contents}
                </a>
              ) : (
                <button
                  type="button"
                  {...common}
                  {...(link === SUBJECTS ? { "aria-haspopup": "dialog" as const } : {})}
                  onClick={() =>
                    wiggle(i, () => {
                      if (link === SUBJECTS) return subjects.current?.showModal();
                      setNotice(i);
                      dialog.current?.showModal();
                    })
                  }
                >
                  {contents}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <dialog className={css.sheet} ref={subjects} aria-labelledby="sketch-subjects">
        <div className={css.sheetTop}>
          <h2 id="sketch-subjects">{p.subjectsTitle}</h2>
          <form method="dialog">
            <button aria-label={p.le2.close}>
              <span aria-hidden="true">✕</span>
            </button>
          </form>
        </div>
        {p.subjects.length === 0 ? (
          <p>{p.noSubjects}</p>
        ) : (
          <ul className={css.subjects}>
            {p.subjects.map((s, i) => {
              const href = `/kids/subjects/${s.code}`;
              const at = SUBJECT_TAP + i;
              return (
                <li key={s.code}>
                  {/* The same pinned sticky notes as the home page (founder: one platform,
                      one look). */}
                  <a
                    href={href}
                    className={`${css.note} ${css[COLOURS[i % COLOURS.length]]}`}
                    data-tapped={tapped === at ? "" : undefined}
                    onClick={follow(at, href)}
                  >
                    <span className={css.subjectIcon} aria-hidden="true">
                      {s.icon}
                    </span>
                    <strong>{s.name}</strong>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </dialog>

      {p.banner && <footer className={css.foot}>{p.banner}</footer>}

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
