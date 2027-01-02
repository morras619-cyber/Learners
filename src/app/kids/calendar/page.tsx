import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { getLearnerDb } from "@/db/learner-db";
import { learnerOptions, subjectsForGrade } from "@/curriculum/browse";
import { planTopicName } from "@/lib/topic-name";
import { PushButton } from "@/components/PushButton";
import { BackButton, BTN_QUIET, TopBar } from "@/components/kids/ui";
import { SketchHead, SketchPage, SketchTop } from "@/components/sketch/SketchPage";
import sk from "@/components/sketch/sketch.module.css";
import { wayToLearn } from "@/exams/centre";
import { messagesFor } from "@/i18n";
import { examCentreMessagesFor } from "@/i18n/exam-centre";
import { homeMessagesFor } from "@/i18n/home";
import { childPageWordsFor } from "@/i18n/child-pages";
import { calendarPlanMessagesFor } from "@/i18n/calendar-plan";
import { htmlLang, toLanguage } from "@/i18n/languages";
import {
  addDays,
  childCalendar,
  formatDay,
  mondayOf,
  weekToShow,
  WEEKS_AHEAD,
  todayInSA,
} from "@/lib/calendar";
import { requireChild } from "@/lib/child-session";
import { deviceMayNotify } from "@/lib/push";
import { sessionTopics, todaysSession } from "@/lib/study";
import { isOptional } from "@/lib/study-plan";
import { studyStepsFor } from "@/learning/planner/study-round";
import { studyOffers, testOffer } from "@/lib/test-offers";
import { gradeGroup } from "@/lib/grade-group";
import { getConfig } from "@/lib/config";
import { isHoliday } from "@/lib/day-kind";
import { schoolPeriodLine, shownDayKind, shownSchoolPeriod } from "@/lib/school-days";
import { addDevicePhoneAction } from "../../account/notifications/actions";
import { KidsPage } from "../KidsPage";
import { KidsWaiting } from "../KidsWaiting";
import { StudySession } from "../study/StudySession";
import { EventCard, whenWords } from "./EventCard";

export const metadata: Metadata = { title: "My calendar - Wraggies" };

async function ChildCalendar({ searchParams }: { searchParams: Promise<{ week?: string }> }) {
  const { learner, deviceId } = await requireChild();
  const m = messagesFor(learner.language);
  const c = m.calendar;
  const db = getLearnerDb();
  const today = todayInSA();
  const thisMonday = mondayOf(today);
  // The week to show: this week, or a Monday up to 8 weeks ahead (or the week before).
  const { week } = await searchParams;
  const monday = weekToShow(week, today);
  const sunday = addDays(monday, 6);
  // Subject names in the child's language. Only the child's own events.
  const { subjects } = await subjectsForGrade(
    db,
    learnerOptions(learner, getConfig().allowDraftContent),
  );
  const subjectName = (code?: string) => subjects.find((s) => s.code === code)?.name;
  const [soon, days] = await Promise.all([
    childCalendar(db, learner.id, today, addDays(today, 13)),
    childCalendar(db, learner.id, monday, sunday),
  ]);
  // Tests and exams from today on, with questions in the app, offer a practice test.
  const testIds = [
    ...new Set(
      [...soon, ...days]
        .filter((e) => (e.kind === "test" || e.kind === "exam") && e.day >= today)
        .map((e) => e.id),
    ),
  ];
  const allowDraft = getConfig().allowDraftContent;
  // A practice test and the Stage 47 "Where are we?" check, by the shared rules (Brain holds
  // included, planner decision 1).
  const offers = new Map(
    await Promise.all(
      testIds.map(
        async (id) =>
          [id, await testOffer(db, learner, id, { allowDraftContent: allowDraft })] as const,
      ),
    ),
  );
  const lang = learner.language === "af" ? "af" : "en";
  const back = monday === thisMonday ? "/kids/calendar" : `/kids/calendar?week=${monday}`;
  // The Sketchbook look with the intelligent homepage switch (founder, 24 December 2026). The
  // same events and actions; recorded school dates are paper cards, suggested study a taped
  // note or a dashed line, so the two stay distinct (LE5 section 2). LE2.04 / LE5.02 (Q7-b):
  // the whole study plan is here: today's session with every choice it offers, and the coming
  // study days beside the school dates.
  const sketch = getConfig().intelligentHome;
  const cp = calendarPlanMessagesFor(learner.language);
  const study = sketch ? await todaysSession(db, learner, { allowDraftContent: allowDraft }) : null;
  const session = study?.session ?? null;
  const sessionOffers =
    study && monday === thisMonday
      ? await studyOffers(db, learner, session, { allowDraftContent: allowDraft })
      : null;
  // #176: each topic of today opens what is right for it now (a lesson, a fresh check, the Brain's
  // step), not always the same round again.
  const steps =
    session && sessionOffers
      ? await studyStepsFor(db, deviceId, learner, sessionTopics(session), {
          allowDraftContent: allowDraft,
        })
      : undefined;
  // Later study days only: a day that has gone by is never shown as missed or still to do.
  const suggested = (study?.plan ?? []).filter((d) => d.day > today && !isOptional(d));
  // LE5.20: the only place a child can say yes to the reminder the parent switched on for this
  // phone (it was on the old home page). Gone once the phone has said yes.
  const pushKey = sketch ? getConfig().push?.publicKey : undefined;
  const mayNotify = pushKey ? await deviceMayNotify(db, deviceId) : null;
  const period = sketch ? shownSchoolPeriod(monday === thisMonday ? today : monday) : null;
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  // Seven lines of "Nothing on" say no more than one.
  const emptyWeek =
    sketch &&
    !weekDays.some(
      (day) =>
        days.some((e) => e.day === day) ||
        suggested.some((d) => d.day === day) ||
        isHoliday(shownDayKind(day)),
    );
  // What the page lists. In the Sketchbook look (night review, 26 December 2026): only what is on.
  // An event shown under "Coming up" is not shown again in the week, and a day with nothing on is
  // left out, except today. With the switch off: every day, as before.
  const comingUp = soon.slice(0, 6);
  const above = new Set(
    sketch && monday === thisMonday ? comingUp.map((e) => `${e.id}-${e.day}`) : [],
  );
  const listed = weekDays
    .map((day) => {
      const all = days.filter((e) => e.day === day);
      const onDay = all.filter((e) => !above.has(`${e.id}-${e.day}`));
      return {
        day,
        onDay,
        /** Everything on this day is already shown above, so it is never called an empty day. */
        shownAbove: all.length > onDay.length,
        planned: suggested.filter((d) => d.day === day),
        holiday: sketch && isHoliday(shownDayKind(day)),
      };
    })
    .filter(
      (d) =>
        !sketch ||
        d.onDay.length > 0 ||
        d.planned.length > 0 ||
        // In a school holiday the line above the days has said it for every day.
        (d.holiday && period?.kind !== "holiday") ||
        (d.day === today && !d.shownAbove),
    );
  const grades = gradeGroup(learner.gradeNumber);
  const w = childPageWordsFor(learner.language);
  const draft = !!study?.showsDraft && toLanguage(learner.language);
  // Nothing recorded, planned or known: say who can add something, and offer a way on.
  const nothingAtAll =
    sketch && monday === thisMonday && soon.length === 0 && suggested.length === 0 && emptyWeek;
  const heading = (text: string) => (sketch ? <mark>{text}</mark> : text);
  const h2 = sketch ? sk.heading : "text-xl font-extrabold text-[#1b2540]";
  const quiet = sketch ? sk.other : BTN_QUIET;
  // #105: a young child's coming test always has something to do.
  const toLearn = (e: { id: string; day: string }) => {
    const offer = e.day >= today && offers.get(e.id);
    return offer && wayToLearn(learner, offer)
      ? examCentreMessagesFor(learner.language).toSubject
      : undefined;
  };
  const frame = (children: ReactNode) =>
    sketch ? (
      <SketchPage grades={grades} draft={draft}>
        {children}
      </SketchPage>
    ) : (
      <KidsPage>{children}</KidsPage>
    );

  // Grades 1 to 3 see what is coming; their week opens with a tap (and in any other week, where
  // it is all there is, it is simply shown).
  const behindTap = sketch && grades === "young" && monday === thisMonday;
  // In the new look the heading of the first section stands in the page's head, beside the buddy,
  // so that the buddy stands on that section's first card.
  const weekOnly = sketch && monday !== thisMonday;
  const weekHead = (
    <>
      <h2 id="week" className={behindTap || nothingAtAll ? "sr-only" : h2}>
        {heading(monday === thisMonday ? c.thisWeek : c.weekOf(formatDay(monday, lang)))}
      </h2>
      {period && (
        <p className={sk.free} data-testid="school-period">
          {schoolPeriodLine(period, learner.language)}
        </p>
      )}
    </>
  );
  const studyHead = (
    <h2 id="todays-study" className={h2}>
      {heading(m.study.title)}
    </h2>
  );
  const soonHead = (
    <h2 id="coming-up" className={h2}>
      {heading(c.comingUp)}
    </h2>
  );
  const studyFirst = !!(study && sessionOffers && session);
  const weekBody = (
    <section className="flex w-full flex-col gap-3 text-left" aria-labelledby="week">
      {!weekOnly && weekHead}
      {emptyWeek && !nothingAtAll && (
        <p className={weekOnly ? sk.card : sk.free} data-testid="empty-week">
          {cp.emptyWeek}
        </p>
      )}
      <ol className="flex flex-col gap-3">
        {(emptyWeek ? [] : listed).map(({ day, onDay, planned, holiday }) => (
          <li key={day} className={sketch ? sk.day : "flex flex-col gap-2"}>
            <h3
              className={
                sketch
                  ? sk.dayHead
                  : `text-lg font-extrabold ${day === today ? "text-brand-teal" : "text-zinc-600"}`
              }
              data-today={sketch && day === today ? "" : undefined}
            >
              {day === today ? `${c.today} · ` : ""}
              {formatDay(day, lang)}
            </h3>
            {holiday && (
              <p className={sk.free} data-testid="holiday">
                {cp.holiday}
              </p>
            )}
            {planned.map((d) => (
              <p key={d.test.eventId} className={sk.suggested} data-testid="suggested-study">
                <span>
                  {cp.suggested} · {d.test.subject.name}
                </span>
                {d.kind === "review" ? cp.goOver : d.topics.map(planTopicName(learner)).join(" · ")}
              </p>
            ))}
            {onDay.length === 0 && planned.length === 0 && !holiday && (
              <p className={sketch ? sk.free : "text-base font-semibold text-zinc-500"}>{c.free}</p>
            )}
            {onDay.map((e) => (
              <EventCard
                key={e.id}
                event={e}
                m={m}
                language={lang}
                subjectName={subjectName(e.subject?.code)}
                back={back}
                canTest={!!offers.get(e.id)?.canTest && e.day >= today}
                check={offers.get(e.id)?.check ?? null}
                toLearn={toLearn(e)}
                sketch={sketch}
              />
            ))}
          </li>
        ))}
      </ol>
      {/* With a session today its own card says this; else it stands below the suggested days. */}
      {!session && listed.some((d) => d.planned.length > 0) && (
        <p className={sk.free}>{cp.missedDay}</p>
      )}
      <nav className={sketch ? sk.weeks : "grid w-full grid-cols-2 gap-3"}>
        {monday > addDays(thisMonday, -7) ? (
          <Link href={`/kids/calendar?week=${addDays(monday, -7)}`} className={quiet}>
            {c.prevWeek}
          </Link>
        ) : (
          <span />
        )}
        {monday < addDays(thisMonday, WEEKS_AHEAD * 7) && (
          <Link href={`/kids/calendar?week=${addDays(monday, 7)}`} className={quiet}>
            {c.nextWeek}
          </Link>
        )}
      </nav>
    </section>
  );
  const weekSection = behindTap ? (
    <details className={sk.term} data-testid="my-week">
      <summary>{w.seeWeek}</summary>
      {weekBody}
    </details>
  ) : (
    weekBody
  );

  return frame(
    <div lang={htmlLang(learner.language)} className="contents">
      {sketch ? (
        <>
          <SketchTop href="/kids/home" label={m.kids.back} draft={draft} />
          {/* A week with nothing to list has no card for the buddy to stand on. */}
          <SketchHead
            title={c.title}
            avatar={weekOnly && !emptyWeek && listed.length === 0 ? undefined : learner.avatarKey}
          >
            {weekOnly ? weekHead : studyFirst ? studyHead : soonHead}
          </SketchHead>
        </>
      ) : (
        <TopBar back={<BackButton href="/kids/home" label={m.kids.back} />}>
          <h1 className="flex-1 text-left text-3xl leading-tight font-black text-[#1b2540]">
            {c.title}
          </h1>
        </TopBar>
      )}

      {/* Only a day with a session has a study section: later study days are in the week below. */}
      {study && sessionOffers && session && (
        <section
          id="study"
          className="flex w-full flex-col gap-3 text-left"
          aria-labelledby="todays-study"
          data-testid="calendar-study"
        >
          <StudySession
            data={study}
            offers={sessionOffers}
            m={m}
            language={lang}
            sketch
            steps={steps}
            words={cp}
            name={planTopicName(learner)}
          />
          <p className={sk.free}>{cp.missedDay}</p>
        </section>
      )}

      {monday === thisMonday && (
        <section className="flex w-full flex-col gap-3 text-left" aria-labelledby="coming-up">
          {(!sketch || studyFirst) && soonHead}
          {soon.length === 0 ? (
            sketch ? (
              <div className={sk.taped}>
                <p className={sk.tapedLine}>{c.nothing}</p>
                {nothingAtAll && (
                  <>
                    <p className={sk.about}>{w.grownUpAdds}</p>
                    <p className={sk.choices}>
                      <Link href="/kids/home#subjects" className={sk.go}>
                        {homeMessagesFor(learner.language).destinations.learn}
                      </Link>
                    </p>
                  </>
                )}
              </div>
            ) : (
              <p className="text-xl font-semibold text-zinc-600">{c.nothing}</p>
            )
          ) : (
            <ul className="flex flex-col gap-3">
              {comingUp.map((e) => (
                <li key={`${e.id}-${e.day}`}>
                  <EventCard
                    event={e}
                    m={m}
                    language={lang}
                    subjectName={subjectName(e.subject?.code)}
                    when={whenWords(e.day, today, c)}
                    back={back}
                    canTest={!!offers.get(e.id)?.canTest && e.day >= today}
                    check={offers.get(e.id)?.check ?? null}
                    toLearn={toLearn(e)}
                    sketch={sketch}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {weekSection}

      {pushKey && mayNotify && !mayNotify.subscribed && (
        <section
          className={`${sk.card} flex w-full flex-col gap-3 text-left`}
          aria-labelledby="reminder"
          data-testid="calendar-reminder"
        >
          <h2 id="reminder" className={sk.cardTitle}>
            {m.kids.notify.title}
          </h2>
          <PushButton
            publicKey={pushKey}
            save={addDevicePhoneAction}
            className={sk.go}
            labels={{ ...m.kids.notify, turnOn: m.kids.notify.allow }}
          />
        </section>
      )}
    </div>,
  );
}

export default function KidsCalendarPage({ searchParams }: PageProps<"/kids/calendar">) {
  // The frame (the Sketchbook look or the old one) is chosen per request, inside the streamed
  // part, so the prebuilt page shell never depends on the switch.
  return (
    <Suspense fallback={<KidsWaiting />}>
      <ChildCalendar searchParams={searchParams as Promise<{ week?: string }>} />
    </Suspense>
  );
}
