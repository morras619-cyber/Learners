"use client";
/**
 * The child's home, in the Soft Mint look (founder approval, 2 January 2027; it replaced the
 * Sketchbook look of 24 December 2026). Shown only with the intelligent homepage switch
 * (INTELLIGENT_HOME, off by default and refused in production); with it off, the Horizon scene
 * is unchanged.
 *
 * The Wraggies logo, the greeting with the child's own buddy waving over the card, the one
 * invitation on a taped white card with an equally clear "Something else", and the six
 * destinations as pinned notes. The words and links come from the same planner board and
 * destination list as before (A-PLN-2); only the look is new.
 *
 * Founder, 24 December 2026: this page is the whole home ("We have the main page and that's
 * it"), so the subject list lives behind the Learn & Practise note. Notes pin on as the page opens
 * and wiggle when tapped, and the buddy bounces when tapped; the page is still otherwise. Every
 * movement is off for children whose device asks for reduced motion.
 *
 * LE1.08: one home for every grade, in three presentations (`grades`): Grades 1-3 bigger with
 * fewer words, Grade 7 calmer. The destinations and the invitation are the same for all.
 */
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { buddyArt } from "@/components/sketch/buddy-art";
import { NOTE_ICONS } from "@/components/sketch/note-icons";
import { StickyNote } from "@/components/sketch/StickyNote";
import sk from "@/components/sketch/sketch.module.css";
import type { GradeGroup } from "@/lib/grade-group";
import css from "./Sketchbook.module.css";

export type SketchbookProps = {
  grades: GradeGroup;
  avatar: string;
  buddyName: string;
  greeting: string;
  /** The grade, under the greeting. */
  grade: string;
  /** The planner's board: heading (the mascot's hook, when it has one), line, button and where it
   *  goes. */
  title: string;
  mission: string;
  /** Grades 1-3: the subject's picture and name, shown instead of the plan's topic line. */
  subject?: { name: string; icon: ReactNode };
  action: string;
  target: string;
  /** Opens the invited activity itself (#67 gap 11). Absent: the button follows `target`. */
  open?: () => Promise<void>;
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
    /** One small line under each destination, in the same order; null: only its name. */
    notes: (string | null)[];
    somethingElse: { label: string; name: string };
    /** What a note says whose screen is not there yet. */
    later: { world: string; other: string };
    close: string;
  };
};

/** How many letters the longest word has: a long name gets smaller letters, in the style sheet. */
const longestWord = (words: string) => Math.max(...words.split(/\s+/).map((w) => w.length));

/** Wraggies World is the fourth note: its games may not be there yet. */
const WORLD = 3;

/** The Learn & Practise note opens the subject list instead of leaving the page. */
const SUBJECTS = "#subjects";

/** One tap starts one activity: a second tap while it opens does nothing. */
function OpenButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={css.go} disabled={pending}>
      {label} <span aria-hidden="true">→</span>
    </button>
  );
}

export function Sketchbook(p: SketchbookProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const subjects = useRef<HTMLDialogElement>(null);
  const [notice, setNotice] = useState(0);
  const [hop, setHop] = useState(0);
  const buddy = buddyArt(p.avatar);
  // Other pages' "Learn" buttons come to /kids/home#subjects: the subject list then opens at once.
  // The address is cleaned, so going back does not open it again.
  useEffect(() => {
    const open = () => {
      if (window.location.hash !== SUBJECTS) return;
      window.history.replaceState(window.history.state, "", window.location.pathname);
      if (!subjects.current?.open) subjects.current?.showModal();
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  // A same-page jump does not move keyboard focus by itself, so move it to the first note: a
  // screen reader then announces a real choice.
  const toDestinations = (href: string) =>
    href === "#destinations"
      ? () => requestAnimationFrame(() => document.getElementById("destinations")?.focus())
      : undefined;

  return (
    <section
      id="dashboard"
      data-grades={p.grades}
      className={`${sk.paper} ${css.page}`}
      aria-label={p.homeName}
    >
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
          <div>
            <h1 style={{ "--letters": longestWord(p.greeting) } as CSSProperties}>{p.greeting}</h1>
            <p>
              <span>{p.grade}</span>
              {p.grades !== "senior" && p.buddyName && <> · {p.buddyName}</>}
            </p>
          </div>
          {/* A tap on the buddy makes it bounce: just for fun, so it is not a button. */}
          <div
            className={css.buddy}
            data-hop={hop % 2 === 1 ? "a" : hop > 0 ? "b" : undefined}
            onClick={() => setHop((n) => n + 1)}
          >
            <Image
              src={buddy.src}
              alt=""
              width={buddy.width}
              height={buddy.height}
              priority
              unoptimized
            />
          </div>
        </div>

        <div className={css.invite} data-board>
          <div>
            {/* The mascot's hook or the plan's heading, then what it is about. */}
            <p className={css.kicker}>{p.title}</p>
            {p.subject ? (
              <p className={css.line} data-testid="invited-subject">
                <span aria-hidden="true">{p.subject.icon}</span>
                {p.subject.name}
              </p>
            ) : (
              <p className={css.line}>{p.mission}</p>
            )}
          </div>
          <div className={css.choices} data-board-choices>
            {p.open ? (
              <form action={p.open}>
                <OpenButton label={p.action} />
              </form>
            ) : (
              <a href={p.target} className={css.go} onClick={toDestinations(p.target)}>
                {p.action} <span aria-hidden="true">→</span>
              </a>
            )}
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
          </div>
        </div>
      </div>

      <h2 className={css.pinned}>{p.pinned}</h2>
      <ul className={`${sk.grid} ${css.notes}`}>
        {p.le2.labels.map((label, i) => {
          const link = p.le2.links[i];
          const isCalendar = link === "/kids/calendar";
          const small = p.le2.notes[i];
          const common = {
            index: i,
            ...(i === 0 ? { id: "destinations" } : {}),
            ...(isCalendar ? { data: { "board-calendar": "" } } : {}),
          };
          const contents = (
            <>
              <svg aria-hidden="true" viewBox="0 0 40 40">
                <path d={NOTE_ICONS[i]} />
              </svg>
              <strong>{label}</strong>
              {small && <small aria-hidden="true">{small}</small>}
            </>
          );
          return (
            <li key={label}>
              {link === SUBJECTS ? (
                <StickyNote
                  {...common}
                  aria-haspopup="dialog"
                  onPress={() => subjects.current?.showModal()}
                >
                  {contents}
                </StickyNote>
              ) : link ? (
                <StickyNote {...common} href={link}>
                  {contents}
                </StickyNote>
              ) : (
                <StickyNote
                  {...common}
                  onPress={() => {
                    setNotice(i);
                    dialog.current?.showModal();
                  }}
                >
                  {contents}
                </StickyNote>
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
          <ul className={sk.grid}>
            {/* The same pinned sticky notes as the home page (founder: one platform, one
                look). */}
            {p.subjects.map((s, i) => (
              <li key={s.code}>
                <StickyNote index={i} href={`/kids/subjects/${s.code}`}>
                  <span className={sk.noteIcon} aria-hidden="true">
                    {s.icon}
                  </span>
                  <strong>{s.name}</strong>
                </StickyNote>
              </li>
            ))}
          </ul>
        )}
      </dialog>

      {p.banner && <footer className={`${css.foot} ${sk.quietNotice}`}>{p.banner}</footer>}

      <dialog className={css.notice} ref={dialog} aria-labelledby="sketch-notice">
        <h2 id="sketch-notice">{p.le2.labels[notice]}</h2>
        <p>{notice === WORLD ? p.le2.later.world : p.le2.later.other}</p>
        {/* Never a dead end: the first note always works. */}
        <form method="dialog">
          <button onClick={() => requestAnimationFrame(() => subjects.current?.showModal())}>
            {p.le2.labels[0]}
          </button>
        </form>
        <form method="dialog">
          <button className={css.quiet}>{p.le2.close}</button>
        </form>
      </dialog>
    </section>
  );
}
