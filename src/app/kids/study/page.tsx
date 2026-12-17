import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { BookIcon, Check, Chevron, SubjectIcon } from "@/components/kids/icons";
import { displayTitle } from "@/components/kids/title";
import {
  BackButton,
  BTN_CHECK,
  BTN_PRIMARY,
  BTN_QUIET,
  cardClass,
  HelperBubble,
  IconTile,
  SOFT_SHADOW,
  TopBar,
} from "@/components/kids/ui";
import { getDb } from "@/db/client";
import { messagesFor } from "@/i18n";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { todaysSession } from "@/lib/study";
import { canPracticeTest, checkOffer } from "@/exams/practice-test";
import { startTestAction } from "../test/actions";
import type { PlanTopic } from "@/lib/study-plan";
import { CheckButton, whenWords } from "../calendar/EventCard";
import { KidsPage } from "../KidsPage";
import { bookDayDoneAction } from "./actions";

export const metadata: Metadata = { title: "Today's session - Learners" };

function TopicCard({
  topic,
  subjectCode,
  bookLabel,
}: {
  topic: PlanTopic;
  subjectCode: string;
  bookLabel: string;
}) {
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

async function Study() {
  const { learner } = await requireChild();
  const m = messagesFor(learner.language);
  const t = m.study;
  // Only the child's own calendar and progress.
  const { session, today, rounds, availability, showsDraft } = await todaysSession(
    getDb(),
    learner,
    {
      allowDraftContent: getConfig().allowDraftContent,
    },
  );
  // On the day to go over everything, offer a practice test like the real one (Stage 31d).
  const canTest =
    session?.kind === "review" &&
    (await canPracticeTest(getDb(), learner, session.test.eventId, getConfig().allowDraftContent));
  // Stage 47: on a study day, the "Where are we?" check comes first while it is offered.
  const check =
    session?.kind === "study"
      ? await checkOffer(getDb(), learner, session.test.eventId, {
          allowDraftContent: getConfig().allowDraftContent,
        })
      : null;

  return (
    <div lang={htmlLang(learner.language)} className="contents">
      {showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
      <TopBar back={<BackButton href="/kids/home" label={m.kids.back} />}>
        <h1 className="flex-1 text-left text-3xl leading-tight font-black text-[#1b2540]">
          {t.title}
        </h1>
      </TopBar>

      {!session ? (
        <>
          <HelperBubble>{t.none}</HelperBubble>
          <Link href="/kids/calendar" className={BTN_QUIET}>
            {m.calendar.open}
          </Link>
        </>
      ) : session.kind === "test_day" ? (
        <>
          <HelperBubble>{t.goodLuck}</HelperBubble>
          {session.topics.length > 0 && (
            <section className="flex w-full flex-col gap-3 text-left">
              <h2 className="text-xl font-extrabold text-[#1b2540]">{t.warmUp}</h2>
              <TopicCard
                topic={session.topics[0]}
                subjectCode={session.test.subject.code}
                bookLabel={t.book}
              />
            </section>
          )}
        </>
      ) : (
        <>
          <div
            className={`flex w-full flex-col gap-1 rounded-[24px] bg-white p-4 text-left ring-1 ring-black/5 ${SOFT_SHADOW}`}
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
              <HelperBubble>{m.test.checkIntro}</HelperBubble>
              <div className="w-full">
                <CheckButton eventId={session.test.eventId} check={check} m={m} />
              </div>
            </>
          )}
          {session.done && (
            <p className="text-brand-teal flex w-full items-center justify-center gap-2 rounded-[22px] bg-[#e3f6f3] p-4 text-xl font-extrabold">
              <Check className="h-7 w-7" /> {t.done}
            </p>
          )}
          {session.kind === "review" && (
            <HelperBubble>{canTest ? m.test.today : t.review}</HelperBubble>
          )}
          {canTest && (
            <form action={startTestAction.bind(null, session.test.eventId)} className="w-full">
              <button type="submit" className={BTN_PRIMARY}>
                {m.test.start}
              </button>
            </form>
          )}
          <ul className="flex w-full flex-col gap-3">
            {session.topics.map((x) => (
              <li key={x.id}>
                <TopicCard topic={x} subjectCode={session.test.subject.code} bookLabel={t.book} />
              </li>
            ))}
          </ul>
          {session.bookOnly && !session.done && (
            <form action={bookDayDoneAction} className="w-full">
              <button type="submit" className={BTN_CHECK}>
                <Check className="h-7 w-7" /> {t.didIt}
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}

export default function StudyPage() {
  return (
    <KidsPage>
      <Suspense fallback={<p className="text-xl">...</p>}>
        <Study />
      </Suspense>
    </KidsPage>
  );
}
