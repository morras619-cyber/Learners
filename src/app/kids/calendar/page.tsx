import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getDb } from "@/db/client";
import { learnerOptions, subjectsForGrade } from "@/curriculum/browse";
import { BackButton, BTN_QUIET, TopBar } from "@/components/kids/ui";
import { messagesFor } from "@/i18n";
import { htmlLang } from "@/i18n/languages";
import { addDays, childCalendar, formatDay, mondayOf, todayInSA } from "@/lib/calendar";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { canPracticeTest, checkOffer } from "@/exams/practice-test";
import { KidsPage } from "../KidsPage";
import { EventCard, whenWords } from "./EventCard";

export const metadata: Metadata = { title: "My calendar - Learners" };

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
  const testable = new Set(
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
      [...testable].map(
        async (id) =>
          [id, await checkOffer(db, learner, id, { allowDraftContent: allowDraft })] as const,
      ),
    ),
  );
  const lang = learner.language === "af" ? "af" : "en";
  const back = monday === thisMonday ? "/kids/calendar" : `/kids/calendar?week=${monday}`;

  return (
    <div lang={htmlLang(learner.language)} className="contents">
      <TopBar back={<BackButton href="/kids/home" label={m.kids.back} />}>
        <h1 className="flex-1 text-left text-3xl leading-tight font-black text-[#1b2540]">
          {c.title}
        </h1>
      </TopBar>

      {monday === thisMonday && (
        <section className="flex w-full flex-col gap-3 text-left" aria-labelledby="coming-up">
          <h2 id="coming-up" className="text-xl font-extrabold text-[#1b2540]">
            {c.comingUp}
          </h2>
          {soon.length === 0 ? (
            <p className="text-xl font-semibold text-zinc-600">{c.nothing}</p>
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
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="flex w-full flex-col gap-3 text-left" aria-labelledby="week">
        <h2 id="week" className="text-xl font-extrabold text-[#1b2540]">
          {monday === thisMonday ? c.thisWeek : c.weekOf(formatDay(monday, lang))}
        </h2>
        <ol className="flex flex-col gap-3">
          {Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((day) => {
            const onDay = days.filter((e) => e.day === day);
            return (
              <li key={day} className="flex flex-col gap-2">
                <h3
                  className={`text-lg font-extrabold ${day === today ? "text-brand-teal" : "text-zinc-600"}`}
                >
                  {day === today ? `${c.today} · ` : ""}
                  {formatDay(day, lang)}
                </h3>
                {onDay.length === 0 ? (
                  <p className="text-base font-semibold text-zinc-500">{c.free}</p>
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
                    />
                  ))
                )}
              </li>
            );
          })}
        </ol>
        <nav className="grid w-full grid-cols-2 gap-3">
          {monday > addDays(thisMonday, -7) ? (
            <Link href={`/kids/calendar?week=${addDays(monday, -7)}`} className={BTN_QUIET}>
              {c.prevWeek}
            </Link>
          ) : (
            <span />
          )}
          {monday < addDays(thisMonday, WEEKS_AHEAD * 7) && (
            <Link href={`/kids/calendar?week=${addDays(monday, 7)}`} className={BTN_QUIET}>
              {c.nextWeek}
            </Link>
          )}
        </nav>
      </section>
    </div>
  );
}

export default function KidsCalendarPage({ searchParams }: PageProps<"/kids/calendar">) {
  return (
    <KidsPage>
      <Suspense fallback={<p className="text-xl">...</p>}>
        <ChildCalendar searchParams={searchParams as Promise<{ week?: string }>} />
      </Suspense>
    </KidsPage>
  );
}
