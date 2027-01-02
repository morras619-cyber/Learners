/**
 * Today's study session (Stage 31c): what to do, for which test, and the choices the child has.
 * One component for both places it is shown: inside My Calendar with the intelligent homepage
 * switch (LE5.02, Q7-b of #67) and on the separate study page with the switch off. The plan
 * itself comes from src/lib/study.ts; nothing is decided here.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import type { Language } from "@/i18n/languages";
import { eventTitle } from "@/i18n/event-title";
import { BookIcon, Check, Chevron, SubjectIcon } from "@/components/kids/icons";
import {
  BTN_CHECK,
  BTN_PRIMARY,
  BTN_QUIET,
  cardClass,
  HelperBubble,
  IconTile,
  SOFT_SHADOW,
} from "@/components/kids/ui";
import { StickyNote } from "@/components/sketch/StickyNote";
import sk from "@/components/sketch/sketch.module.css";
import type { Messages } from "@/i18n";
import type { CalendarPlanMessages } from "@/i18n/calendar-plan";
import { cardKey } from "@/learning/planner/study-round";
import type { todaysSession } from "@/lib/study";
import { minutesOf, type PlanDay, type PlanTopic } from "@/lib/study-plan";
import type { TestOffer } from "@/lib/test-offers";
import { CheckButton, whenWords } from "../calendar/EventCard";
import { openStudyTopicAction } from "../home/actions";
import { startTestAction } from "../test/actions";
import { bookDayDoneAction } from "./actions";

type Today = Awaited<ReturnType<typeof todaysSession>>;

function TopicCard({
  topic,
  subjectCode,
  bookLabel,
  sketch = false,
  index = 0,
  step,
  words,
  eventId,
  name,
}: {
  topic: PlanTopic;
  subjectCode: string;
  bookLabel: string;
  sketch?: boolean;
  index?: number;
  /** What the planner has for this topic now, when that is more than an ordinary round (#176). */
  step?: { title: string };
  /** My Calendar's own words for a book, ticked parts and general revision (#176). */
  words?: Pick<CalendarPlanMessages, "read" | "onlyParts" | "general">;
  /** The paper it is for: a topic of which only some parts are asked opens those. */
  eventId?: string;
  name: (topic: PlanTopic) => string;
}) {
  const parts = topic.practise && topic.parts ? eventId : undefined;
  const note = topic.parts ? words?.onlyParts : topic.general ? words?.general : undefined;
  if (sketch) {
    // A topic to practise is a pinned sticky note; school-book revision is a plain card.
    return topic.practise && (step || parts) ? (
      <form action={openStudyTopicAction.bind(null, topic.id, parts)}>
        <StickyNote index={index} submit data={{ step: "" }}>
          <strong>{name(topic)}</strong>
          {step && <span className="block text-base font-bold">{step.title}</span>}
          {note && <span className="block text-base">{note}</span>}
        </StickyNote>
      </form>
    ) : topic.practise ? (
      <StickyNote index={index} href={`/kids/topics/${topic.id}`}>
        <strong>{name(topic)}</strong>
        {note && <span className="block text-base">{note}</span>}
      </StickyNote>
    ) : (
      <div className={`${sk.card} flex items-center gap-3 text-left`}>
        <BookIcon className="h-8 w-8 shrink-0" />
        <span>
          <span className={`${sk.kicker} block`}>{(topic.work && words?.read) ?? bookLabel}</span>
          <strong>{name(topic)}</strong>
        </span>
      </div>
    );
  }
  if (!topic.practise) {
    return (
      <div className={cardClass("yellow")}>
        <IconTile tone="yellow">
          <BookIcon className="h-9 w-9" />
        </IconTile>
        <span className="flex-1">
          <span className="block text-base font-semibold text-zinc-500">{bookLabel}</span>
          {name(topic)}
        </span>
      </div>
    );
  }
  return (
    <Link href={`/kids/topics/${topic.id}`} className={cardClass()}>
      <IconTile>
        <SubjectIcon code={subjectCode} className="h-9 w-9" />
      </IconTile>
      <span className="flex-1">{name(topic)}</span>
      <Chevron className="h-6 w-6 text-zinc-400" />
    </Link>
  );
}

/** The buddy's words, or (Sketchbook look) a plain paper note. */
function Say({ sketch, children }: { sketch: boolean; children: ReactNode }) {
  return sketch ? (
    <p className={`${sk.card} w-full text-left text-lg font-bold`}>{children}</p>
  ) : (
    <HelperBubble>{children}</HelperBubble>
  );
}

export function StudySession({
  data: { session, today, rounds, availability },
  offers: { canTest, check },
  m,
  language,
  sketch,
  steps,
  words,
  name,
}: {
  data: Today;
  offers: TestOffer;
  m: Messages;
  language: Language;
  sketch: boolean;
  /** By card (topic and paper): what the planner has for it now (planner/study-round.ts). */
  steps?: ReadonlyMap<string, { title: string }>;
  /** My Calendar's own words, for papers close together. */
  words: Pick<CalendarPlanMessages, "andThis" | "ifYouWant" | "read" | "onlyParts" | "general">;
  /** A topic's name as this child reads it. */
  name: (topic: PlanTopic) => string;
}) {
  const t = m.study;
  const primary = sketch ? sk.go : BTN_PRIMARY;
  const topics = (list: PlanTopic[], { eventId, subject: { code } }: PlanDay["test"]) =>
    sketch ? (
      <ul className={`${sk.grid} ${sk.short} w-full`}>
        {list.map((x, i) => (
          <li key={x.id}>
            <TopicCard
              topic={x}
              subjectCode={code}
              bookLabel={t.book}
              sketch
              index={i}
              step={steps?.get(cardKey(x.id, eventId))}
              words={words}
              eventId={eventId}
              name={name}
            />
          </li>
        ))}
      </ul>
    ) : (
      <ul className="flex w-full flex-col gap-3">
        {list.map((x) => (
          <li key={x.id}>
            <TopicCard topic={x} subjectCode={code} bookLabel={t.book} name={name} />
          </li>
        ))}
      </ul>
    );

  const panel = sketch
    ? `${sk.taped} flex w-full flex-col gap-1 text-left`
    : `flex w-full flex-col gap-1 rounded-[24px] bg-white p-4 text-left ring-1 ring-black/5 ${SOFT_SHADOW}`;
  const about = sketch ? sk.tapedLine : "text-xl font-extrabold text-[#1b2540]";
  const paper = (d: PlanDay) => (
    <span className={sketch ? sk.kicker : "text-base font-semibold text-zinc-500"}>
      {t.forTest(eventTitle(d.test.title, language), whenWords(d.test.day, today, m.calendar))}
    </span>
  );
  const also = session?.also;
  const count = session && !session.bookOnly && (
    <span className={sketch ? sk.about : "text-lg font-bold text-zinc-600"}>
      {t.rounds(Math.min(session.roundsDone, rounds), rounds)}
    </span>
  );
  /** The other paper: half of a shared session, or one round for the next paper, if wanted. */
  const other = also && (
    <section
      className="flex w-full flex-col gap-3 text-left"
      data-testid={also.kind === "next_paper" ? "next-paper" : "also-today"}
    >
      <div className={panel}>
        <span className="text-lg font-bold">
          {also.kind === "next_paper" ? words.ifYouWant : words.andThis}
        </span>
        {paper(also)}
        <span className={about}>
          {also.test.subject.name} · {t.minutes(minutesOf(also, availability.minutes))}
        </span>
      </div>
      {topics(also.topics, also.test)}
      {/* Two papers, one count: it stands after both. */}
      {also.kind !== "next_paper" && count}
    </section>
  );

  return (
    <>
      {!session ? (
        <>
          <Say sketch={sketch}>{t.none}</Say>
          {!sketch && (
            <Link href="/kids/calendar" className={BTN_QUIET}>
              {m.calendar.open}
            </Link>
          )}
        </>
      ) : session.kind === "test_day" ? (
        <>
          <Say sketch={sketch}>{t.goodLuck}</Say>
          {session.topics.length > 0 && (
            <section className="flex w-full flex-col gap-3 text-left">
              <h2 className={sketch ? sk.heading : "text-xl font-extrabold text-[#1b2540]"}>
                {sketch ? <mark>{t.warmUp}</mark> : t.warmUp}
              </h2>
              {topics([session.topics[0]], session.test)}
            </section>
          )}
          {other}
        </>
      ) : (
        <>
          <div
            className={panel}
            data-testid={session.kind === "next_paper" ? "next-paper" : undefined}
          >
            {session.kind === "next_paper" && (
              <span className="text-lg font-bold">{words.ifYouWant}</span>
            )}
            {paper(session)}
            <span className={about}>
              {session.test.subject.name} · {t.minutes(minutesOf(session, availability.minutes))}
            </span>
            {!also && session.kind !== "next_paper" && count}
          </div>
          {check && (
            <>
              <Say sketch={sketch}>{m.test.checkIntro}</Say>
              <div className="w-full">
                <CheckButton eventId={session.test.eventId} check={check} m={m} sketch={sketch} />
              </div>
            </>
          )}
          {session.done && (
            <p
              className={
                sketch
                  ? sk.doneLine
                  : "text-brand-teal flex w-full items-center justify-center gap-2 rounded-[22px] bg-[#e3f6f3] p-4 text-xl font-extrabold"
              }
            >
              <Check className="h-7 w-7" /> {t.done}
            </p>
          )}
          {session.kind === "review" && (
            <Say sketch={sketch}>{canTest ? m.test.today : t.review}</Say>
          )}
          {canTest && (
            <form action={startTestAction.bind(null, session.test.eventId)} className="w-full">
              <button type="submit" className={primary}>
                {m.test.start}
              </button>
            </form>
          )}
          {/* A finished look at the next paper is finished: nothing more is asked today. */}
          {!(session.kind === "next_paper" && session.done) && topics(session.topics, session.test)}
          {other}
          {session.bookOnly && !session.done && (
            <form action={bookDayDoneAction} className="w-full">
              <button type="submit" className={sketch ? sk.check : BTN_CHECK}>
                <Check className="h-7 w-7" /> {t.didIt}
              </button>
            </form>
          )}
        </>
      )}
    </>
  );
}
