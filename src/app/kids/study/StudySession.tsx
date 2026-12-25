/**
 * Today's study session (Stage 31c): what to do, for which test, and the choices the child has.
 * One component for both places it is shown: inside My Calendar with the intelligent homepage
 * switch (LE5.02, Q7-b of #67) and on the separate study page with the switch off. The plan
 * itself comes from src/lib/study.ts; nothing is decided here.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { BookIcon, Check, Chevron, SubjectIcon } from "@/components/kids/icons";
import { displayTitle } from "@/components/kids/title";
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
import type { Db } from "@/db/client";
import { canPracticeTest, checkOffer } from "@/exams/practice-test";
import type { Messages } from "@/i18n";
import { eventPracticeHeld } from "@/learning/planner/test-holds";
import { getConfig } from "@/lib/config";
import { todaysSession } from "@/lib/study";
import type { PlanTopic } from "@/lib/study-plan";
import { CheckButton, whenWords } from "../calendar/EventCard";
import { startTestAction } from "../test/actions";
import { bookDayDoneAction } from "./actions";

type Learner = Parameters<typeof todaysSession>[1];
type Today = Awaited<ReturnType<typeof todaysSession>>;

/** What today's session offers besides its topics: a practice test, or the "Where are we?" check. */
export async function studyOffers(db: Db, learner: Learner, session: Today["session"]) {
  const { allowDraftContent } = getConfig();
  // On the day to go over everything, offer a practice test like the real one (Stage 31d).
  // Planner decision 1 (FD-0077, LE5 §4): with the intelligent homepage, a test date never
  // bypasses a Brain hold, so no practice test while a test topic is held. The Stage 47
  // "Where are we?" check keeps its own approved eligibility (LE5 §4); open question OQ-SK4-1.
  const held =
    !!session &&
    getConfig().intelligentHome &&
    (await eventPracticeHeld(db, learner, session.test.eventId, {
      allowDraftContent: allowDraftContent,
    }));
  const canTest =
    session?.kind === "review" &&
    !held &&
    (await canPracticeTest(db, learner, session.test.eventId, allowDraftContent));
  // Stage 47: on a study day, the "Where are we?" check comes first while it is offered.
  const check =
    session?.kind === "study"
      ? await checkOffer(db, learner, session.test.eventId, {
          allowDraftContent: allowDraftContent,
        })
      : null;

  return { canTest, check };
}

function TopicCard({
  topic,
  subjectCode,
  bookLabel,
  sketch = false,
  index = 0,
}: {
  topic: PlanTopic;
  subjectCode: string;
  bookLabel: string;
  sketch?: boolean;
  index?: number;
}) {
  if (sketch) {
    // A topic to practise is a pinned sticky note; school-book revision is a plain card.
    return topic.practise ? (
      <StickyNote index={index} href={`/kids/topics/${topic.id}`}>
        <strong>{displayTitle(topic.title)}</strong>
      </StickyNote>
    ) : (
      <div className={`${sk.card} flex items-center gap-3 text-left`}>
        <BookIcon className="h-8 w-8 shrink-0" />
        <span>
          <span className="block text-sm font-bold opacity-70">{bookLabel}</span>
          <strong>{displayTitle(topic.title)}</strong>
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
          {displayTitle(topic.title)}
        </span>
      </div>
    );
  }
  return (
    <Link href={`/kids/topics/${topic.id}`} className={cardClass()}>
      <IconTile>
        <SubjectIcon code={subjectCode} className="h-9 w-9" />
      </IconTile>
      <span className="flex-1">{displayTitle(topic.title)}</span>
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
  sketch,
}: {
  data: Today;
  offers: Awaited<ReturnType<typeof studyOffers>>;
  m: Messages;
  sketch: boolean;
}) {
  const t = m.study;
  const primary = sketch ? sk.go : BTN_PRIMARY;
  const topics = (list: PlanTopic[], code: string) =>
    sketch ? (
      <ul className={`${sk.grid} ${sk.short} w-full`}>
        {list.map((x, i) => (
          <li key={x.id}>
            <TopicCard topic={x} subjectCode={code} bookLabel={t.book} sketch index={i} />
          </li>
        ))}
      </ul>
    ) : (
      <ul className="flex w-full flex-col gap-3">
        {list.map((x) => (
          <li key={x.id}>
            <TopicCard topic={x} subjectCode={code} bookLabel={t.book} />
          </li>
        ))}
      </ul>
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
              {topics([session.topics[0]], session.test.subject.code)}
            </section>
          )}
        </>
      ) : (
        <>
          <div
            className={
              sketch
                ? `${sk.taped} flex w-full flex-col gap-1 text-left`
                : `flex w-full flex-col gap-1 rounded-[24px] bg-white p-4 text-left ring-1 ring-black/5 ${SOFT_SHADOW}`
            }
          >
            <span className="text-base font-semibold text-zinc-500">
              {t.forTest(session.test.title, whenWords(session.test.day, today, m.calendar))}
            </span>
            <span className="text-xl font-extrabold text-[#1b2540]">
              {session.test.subject.name} · {t.minutes(availability.minutes)}
            </span>
            {!session.bookOnly && (
              <span className="text-lg font-bold text-zinc-600">
                {t.rounds(Math.min(session.roundsDone, rounds), rounds)}
              </span>
            )}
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
            <p className="text-brand-teal flex w-full items-center justify-center gap-2 rounded-[22px] bg-[#e3f6f3] p-4 text-xl font-extrabold">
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
          {topics(session.topics, session.test.subject.code)}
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
