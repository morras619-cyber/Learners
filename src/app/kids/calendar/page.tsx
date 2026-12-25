import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { getDb } from "@/db/client";
import { learnerOptions, subjectsForGrade } from "@/curriculum/browse";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { displayTitle } from "@/components/kids/title";
import { BackButton, BTN_QUIET, TopBar } from "@/components/kids/ui";
import { SketchBack, SketchPage } from "@/components/sketch/SketchPage";
import sk from "@/components/sketch/sketch.module.css";
import { messagesFor } from "@/i18n";
import { calendarPlanMessagesFor } from "@/i18n/calendar-plan";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { addDays, childCalendar, formatDay, mondayOf, todayInSA } from "@/lib/calendar";
import { requireChild } from "@/lib/child-session";
import { todaysSession } from "@/lib/study";
import { getConfig } from "@/lib/config";
import { activeDayKind, isHoliday } from "@/lib/day-kind";
import { canPracticeTest, checkOffer } from "@/exams/practice-test";
import { eventPracticeHeld } from "@/learning/planner/test-holds";
import { KidsPage } from "../KidsPage";
import { StudySession, studyOffers } from "../study/StudySession";
import { EventCard, whenWords } from "./EventCard";

export const metadata: Metadata = { title: "My calendar - Wraggies" };

/** How many weeks ahead the child can page. */
const WEEKS_AHEAD = 8;

async function ChildCalendar({ searchParams }: { searchParams: Promise<{ week?: string }> }) {
  const { learner } = await requireChild();
  const m = messagesFor(learner.language);
  const c = m.calendar;
  const db = getDb();
  const today = todayInSA();
  const thisMonday = mondayOf(today);
  // The week to show: this week, or a Monday up to 8 weeks ahead (or the week before).
  const { week } = await searchParams;
  const asked = week && /^\d{4}-\d{2}-\d{2}$/.test(week) ? mondayOf(week) : thisMonday;
  const monday =
    asked < addDays(thisMonday, -7) || asked > addDays(thisMonday, WEEKS_AHEAD * 7)
      ? thisMonday
      : asked;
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
  const practicable = new Set(
    (
      await Promise.all(
        testIds.map(async (id) =>
          (await canPracticeTest(db, learner, id, allowDraft)) ? id : null,
        ),
      )
    ).filter((x): x is string => x !== null),
  );
  // Stage 47: the "Where are we?" check, for tests added in good time.
  const checks = new Map(
    await Promise.all(
      [...practicable].map(
        async (id) =>
          [id, await checkOffer(db, learner, id, { allowDraftContent: allowDraft })] as const,
      ),
    ),
  );
  // Planner decision 1 (FD-0077, LE5 §4): with the intelligent homepage a test date never
  // bypasses a Brain hold, so no practice test is offered while a test topic is held. The
  // Stage 47 "Where are we?" check above keeps its own approved eligibility (OQ-SK4-1).
  const held = getConfig().intelligentHome
    ? await Promise.all(
        [...practicable].map(async (id) =>
          (await eventPracticeHeld(db, learner, id, { allowDraftContent: allowDraft })) ? id : null,
        ),
      )
    : [];
  const testable = new Set([...practicable].filter((id) => !held.includes(id)));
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
  const offers = study && monday === thisMonday ? await studyOffers(db, learner, session) : null;
  // Later study days only: a day that has gone by is never shown as missed or still to do.
  const suggested = (study?.plan ?? []).filter((d) => d.day > today && d.kind !== "test_day");
  const heading = (text: string) => (sketch ? <mark>{text}</mark> : text);
  const h2 = sketch ? sk.heading : "text-xl font-extrabold text-[#1b2540]";
  const quiet = sketch ? sk.other : BTN_QUIET;
  const frame = (children: ReactNode) =>
    sketch ? <SketchPage>{children}</SketchPage> : <KidsPage>{children}</KidsPage>;

  return frame(
    <div lang={htmlLang(learner.language)} className="contents">
      {sketch ? (
        <>
          <div className={sk.top}>
            <SketchBack href="/kids/home" label={m.kids.back} />
          </div>
          <h1 className={sk.title}>{c.title}</h1>
        </>
      ) : (
        <TopBar back={<BackButton href="/kids/home" label={m.kids.back} />}>
          <h1 className="flex-1 text-left text-3xl leading-tight font-black text-[#1b2540]">
            {c.title}
          </h1>
        </TopBar>
      )}

      {study?.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
      {study && offers && (session || suggested.length > 0) && (
        <section
          id="study"
          className="flex w-full flex-col gap-3 text-left"
          aria-labelledby="todays-study"
          data-testid="calendar-study"
        >
          <h2 id="todays-study" className={h2}>
            {heading(m.study.title)}
          </h2>
          <StudySession data={study} offers={offers} m={m} sketch />
          <p className={sk.free}>{cp.missedDay}</p>
        </section>
      )}

      {monday === thisMonday && (
        <section className="flex w-full flex-col gap-3 text-left" aria-labelledby="coming-up">
          <h2 id="coming-up" className={h2}>
            {heading(c.comingUp)}
          </h2>
          {soon.length === 0 ? (
            <p className={sketch ? sk.free : "text-xl font-semibold text-zinc-600"}>{c.nothing}</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {soon.slice(0, 6).map((e) => (
                <li key={`${e.id}-${e.day}`}>
                  <EventCard
                    event={e}
                    m={m}
                    subjectName={subjectName(e.subject?.code)}
                    when={whenWords(e.day, today, c)}
                    back={back}
                    canTest={testable.has(e.id) && e.day >= today}
                    check={checks.get(e.id) ?? null}
                    sketch={sketch}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="flex w-full flex-col gap-3 text-left" aria-labelledby="week">
        <h2 id="week" className={h2}>
          {heading(monday === thisMonday ? c.thisWeek : c.weekOf(formatDay(monday, lang)))}
        </h2>
        <ol className="flex flex-col gap-3">
          {Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((day) => {
            const onDay = days.filter((e) => e.day === day);
            const plannedHere = suggested.filter((d) => d.day === day);
            return (
              <li key={day} className="flex flex-col gap-2">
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
                {sketch && isHoliday(activeDayKind(day)) && (
                  <p className={sk.free} data-testid="holiday">
                    {cp.holiday}
                  </p>
                )}
                {plannedHere.map((d) => (
                  <p key={d.test.eventId} className={sk.suggested} data-testid="suggested-study">
                    <span>
                      {cp.suggested} · {d.test.subject.name}
                    </span>
                    {d.kind === "review"
                      ? cp.goOver
                      : d.topics.map((x) => displayTitle(x.title)).join(" · ")}
                  </p>
                ))}
                {onDay.length === 0 && plannedHere.length > 0 ? null : onDay.length === 0 ? (
                  <p className={sketch ? sk.free : "text-base font-semibold text-zinc-500"}>
                    {c.free}
                  </p>
                ) : (
                  onDay.map((e) => (
                    <EventCard
                      key={e.id}
                      event={e}
                      m={m}
                      subjectName={subjectName(e.subject?.code)}
                      back={back}
                      canTest={testable.has(e.id) && e.day >= today}
                      check={checks.get(e.id) ?? null}
                      sketch={sketch}
                    />
                  ))
                )}
              </li>
            );
          })}
        </ol>
        <nav className="grid w-full grid-cols-2 gap-3">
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
    </div>,
  );
}

export default function KidsCalendarPage({ searchParams }: PageProps<"/kids/calendar">) {
  // The frame (the Sketchbook look or the old one) is chosen per request, inside the streamed
  // part, so the prebuilt page shell never depends on the switch.
  return (
    <Suspense fallback={<p className="p-6 text-xl">...</p>}>
      <ChildCalendar searchParams={searchParams as Promise<{ week?: string }>} />
    </Suspense>
  );
}
