import Link from "next/link";
import type { ReactNode } from "react";
import {
  BookIcon,
  Check,
  ClipboardIcon,
  FlagIcon,
  PencilIcon,
  PinIcon,
  StarIcon,
  TargetIcon,
} from "@/components/kids/icons";
import type { Language } from "@/i18n/languages";
import { eventTitle } from "@/i18n/event-title";
import { BTN_QUIET, IconTile, SOFT_SHADOW } from "@/components/kids/ui";
import sk from "@/components/sketch/sketch.module.css";
import type { Messages } from "@/i18n";
import { DONE_KINDS, daysBetween, type EventKind, type Occurrence } from "@/lib/calendar";
import { startCheckAction, startTestAction } from "../test/actions";
import { childDoneAction } from "./actions";

const ICONS: Record<EventKind, (p: { className?: string }) => ReactNode> = {
  test: PencilIcon,
  exam: ClipboardIcon,
  project: FlagIcon,
  homework: BookIcon,
  sport: TargetIcon,
  school_event: PinIcon,
  other: StarIcon,
};
const TONES: Record<EventKind, "mint" | "lavender" | "yellow" | "coral"> = {
  test: "yellow",
  exam: "yellow",
  project: "lavender",
  homework: "lavender",
  sport: "mint",
  school_event: "coral",
  other: "mint",
};

/** When, in words: "Today", "Tomorrow", "In 3 days". */
export function whenWords(day: string, today: string, c: Messages["calendar"]) {
  const n = daysBetween(today, day);
  return n === 0 ? c.today : n === 1 ? c.tomorrow : c.inDays(n);
}

/** One event on a child's screen: a picture, the title, and "I'm done" for school work. */
export function EventCard({
  event,
  m,
  language,
  subjectName,
  when,
  back,
  canTest = false,
  check = null,
  toLearn,
  toCalendar,
  sketch = false,
}: {
  event: Occurrence;
  m: Messages;
  /** The child's language, for a title the app itself knows ("Maths test"). */
  language: Language;
  subjectName?: string;
  when?: string;
  back: string;
  /** A test or exam with questions in the app: offer a practice test (Stage 31d). */
  canTest?: boolean;
  /** Stage 47: the "Where are we?" check is offered (continueId: one already started). */
  check?: { continueId: string | null } | null;
  /** Grades 1 to 3 with no check to offer now (#105): the words of the way to Learn instead. */
  toLearn?: string;
  /** On the home page: the words of the way to My Calendar, where a test's buttons are (#105). */
  toCalendar?: string;
  /** The Sketchbook look (intelligent homepage switch): looks only, the same actions. */
  sketch?: boolean;
}) {
  const c = m.calendar;
  const Icon = ICONS[event.kind];
  const canTick = DONE_KINDS.includes(event.kind);
  const time = [event.startTime, event.endTime].filter(Boolean).join(" - ");
  return (
    <div
      className={
        sketch
          ? `${sk.event} w-full text-left`
          : `flex w-full flex-col gap-2 rounded-[24px] bg-white px-4 py-3 text-left ring-1 ring-black/5 ${SOFT_SHADOW} ${event.done ? "opacity-70" : ""}`
      }
      data-tone={sketch ? TONES[event.kind] : undefined}
      data-done={sketch && event.done ? "" : undefined}
    >
      <div className="flex items-center gap-3">
        <IconTile tone={TONES[event.kind]}>
          <Icon className="h-9 w-9" />
        </IconTile>
        <span className={sketch ? "flex min-w-0 flex-1 flex-col" : "flex flex-1 flex-col"}>
          <span className={sketch ? sk.kicker : "text-base font-semibold text-zinc-500"}>
            {[c.kinds[event.kind], subjectName].filter(Boolean).join(" · ")}
          </span>
          <span
            className={
              sketch
                ? sk.eventTitle
                : `text-xl font-extrabold text-[#1b2540] ${event.done ? "line-through" : ""}`
            }
          >
            {eventTitle(event.title, language)}
          </span>
          {(when || time) && (
            <span className={sketch ? sk.kicker : "text-base font-bold text-zinc-600"}>
              {[when, time].filter(Boolean).join(" · ")}
            </span>
          )}
        </span>
      </div>
      {canTick && (
        <form action={childDoneAction.bind(null, event.id, !event.done, back)}>
          <button
            type="submit"
            aria-pressed={event.done}
            className={
              sketch
                ? `${event.done ? sk.other : sk.go} w-full`
                : `flex min-h-14 w-full items-center justify-center gap-2 rounded-[18px] text-xl font-extrabold transition active:scale-[0.99] ${
                    event.done
                      ? "text-brand-teal bg-[#e3f6f3]"
                      : "bg-gradient-to-b from-[#3cc152] to-[#21a03a] text-white"
                  }`
            }
          >
            {event.done ? (
              <>
                <Check className="h-6 w-6" /> {c.done}
              </>
            ) : (
              c.tapDone
            )}
          </button>
          {event.done && <span className="sr-only">{c.notDone}</span>}
        </form>
      )}
      {check && <CheckButton eventId={event.id} check={check} m={m} sketch={sketch} />}
      {toLearn && (
        <Link href="/kids/home#subjects" className={sketch ? `${sk.go} w-full` : BTN_QUIET}>
          <BookIcon className="h-6 w-6" /> {toLearn}
        </Link>
      )}
      {toCalendar && (event.kind === "test" || event.kind === "exam") && (
        <Link href="/kids/calendar" className={BTN_QUIET}>
          <ClipboardIcon className="h-6 w-6" /> {toCalendar}
        </Link>
      )}
      {/* One thing to do at a time in the Sketchbook look: the quick check, then the practice
          test (which the Exam Centre always offers too). */}
      {canTest && !(sketch && check) && (
        <form action={startTestAction.bind(null, event.id)}>
          <button
            type="submit"
            className={
              sketch
                ? `${sk.other} w-full`
                : "flex min-h-14 w-full items-center justify-center gap-2 rounded-[18px] bg-[#efedfd] text-xl font-extrabold text-[#2d2670] ring-2 ring-[#8b80e8]/50 transition active:scale-[0.99]"
            }
          >
            <PencilIcon className="h-6 w-6" /> {m.test.start}
          </button>
        </form>
      )}
    </div>
  );
}

/** "Quick check: where are we?" (Stage 47): the first thing to do for a test just added. */
export function CheckButton({
  eventId,
  check,
  m,
  sketch = false,
}: {
  eventId: string;
  check: { continueId: string | null };
  m: Messages;
  sketch?: boolean;
}) {
  return (
    <form action={startCheckAction.bind(null, eventId)}>
      <button
        type="submit"
        className={
          sketch
            ? `${sk.go} w-full`
            : "flex min-h-14 w-full items-center justify-center gap-2 rounded-[18px] bg-gradient-to-b from-[#3cc152] to-[#21a03a] px-3 text-xl font-extrabold text-white transition active:scale-[0.99]"
        }
      >
        <TargetIcon className="h-6 w-6" />{" "}
        {check.continueId ? m.test.checkContinue : m.test.checkStart}
      </button>
    </form>
  );
}
