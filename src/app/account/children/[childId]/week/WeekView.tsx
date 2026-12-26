/**
 * LE8.14 (#67 gap 15): the week (or the month: LE8.15), as the parent sees it. Learning first; how long and how often is
 * only context. What comes next and what the parent can do are about now, so an earlier week
 * leaves them out.
 */
import Link from "next/link";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { displayTitle } from "@/components/kids/title";
import type { ParentWeek } from "@/dashboard/parent-week";
import { helpLessons } from "@/i18n/help-lessons";
import { LanguageLinks } from "../learning/LanguageLinks";
import { Fold } from "../progress/Fold";
import {
  Answers,
  asksParent,
  InThePlan,
  linkButton,
  Teaching,
  WhatImproved,
  WhatNext,
  WhatYouCanDo,
  withLang,
} from "../progress/ProgressParts";
import { calmWords, shortDate } from "../progress/calm-words";
import { progressWords } from "../progress/progress-words";
import { toldElsewhere } from "@/lib/told-elsewhere";
import { periodWords } from "./period-words";

export function WeekView(d: ParentWeek) {
  const { p } = d;
  const c = calmWords(p.language);
  const w = progressWords(p.language);
  const base = `/account/children/${p.child.id}`;
  const date = (day: string) => shortDate(new Date(`${day}T12:00:00Z`), p.language);
  const month = d.kind === "month";
  const words = month
    ? periodWords(p.language).month
    : { ...w.week, improvedNone: w.improvedNoneWeek };
  const at = (day: string) =>
    month ? `${base}/month?month=${day.slice(0, 7)}` : `${base}/week?week=${day}`;
  const to = (day: string) => withLang(at(day), p.language);
  const now = d.after === null;
  const urgent = now && asksParent(p);
  const practised =
    d.sessions > 0 || d.answers.length > 0 || d.games > 0 || d.tests > 0 || d.taught > 0;
  const journeys = now ? p.journeys.filter((j) => j.open) : [];
  const helped = helpLessons(p.language, p.child.nickname, d.helpLessons, now ? d.kind : null);
  // Teaching that the list below leaves out: a journey is told as one story on the other page.
  const unlisted = d.taught > d.lessons.length;
  return (
    <>
      {p.showsDraft && <PrototypeBanner language={p.language} />}
      <LanguageLinks language={p.language} href={at(d.from)} />
      {c.draftAfrikaans && (
        <p className="text-sm text-zinc-700" data-testid="wording-note">
          {c.draftAfrikaans}
        </p>
      )}
      <div>
        <h2 className="text-2xl font-bold">{p.child.nickname}</h2>
        <p className="text-lg" data-testid="week-of">
          {w.week.of(date(d.from), date(d.to))}
        </p>
        <nav className="flex flex-wrap gap-x-6 text-base">
          {d.before && (
            <Link
              href={to(d.before)}
              className="flex min-h-12 items-center text-blue-700 underline"
            >
              {words.before}
            </Link>
          )}
          {d.after && (
            <Link href={to(d.after)} className="flex min-h-12 items-center text-blue-700 underline">
              {words.after}
            </Link>
          )}
        </nav>
      </div>

      {/* A real request comes first; an idea or "nothing to do" stands with what comes next. */}
      {urgent && <WhatYouCanDo p={p} />}
      {!practised ? (
        <p className="text-base">{words.nothing(p.child.nickname)}</p>
      ) : (
        <>
          <WhatImproved improved={d.improved} none={words.improvedNone} p={p} />
          <Answers answers={d.answers} language={p.language} />
          {d.topics.length > 0 && (
            <Fold boxed testId="did" title={c.topics(d.topics.length)}>
              <ul className="list-disc pl-6 text-base">
                {d.topics.map((t) => (
                  <li key={t.id}>
                    {t.subject}: {displayTitle(t.title)}
                    <InThePlan official={t.official} language={p.language} />
                  </li>
                ))}
              </ul>
              <p className="text-sm text-zinc-700">{w.week.context(d.sessions, d.minutes)}</p>
            </Fold>
          )}
          {d.tests > 0 && (
            <p className="text-base" data-testid="tests">
              {periodWords(p.language).tests(p.child.nickname, d.tests)}{" "}
              <Link
                href={`${base}/tests`}
                className="inline-flex min-h-12 items-center text-blue-700 underline"
              >
                {periodWords(p.language).testsLink}
              </Link>
            </p>
          )}
          {d.games > 0 && (
            <p className="text-base" data-testid="games">
              {periodWords(p.language).games(p.child.nickname, d.games)}
            </p>
          )}
          {d.taught > 0 || d.lessons.length + journeys.length > 0 ? (
            <Teaching lessons={d.lessons} journeys={journeys} none={null} p={p} />
          ) : (
            // "No lessons" is not true of a child who opened "Show me how" (walk of 26 December).
            !helped && <p className="text-base">{words.taughtNone}</p>
          )}
          {helped && (
            <p className="text-base" data-testid="help-lessons">
              {helped}
            </p>
          )}
          {unlisted && (
            <p className="text-sm text-zinc-700" data-testid="lessons-elsewhere">
              {periodWords(p.language).taught(d.taught)}
              {toldElsewhere({
                taught: d.taught,
                lessons: d.lessons,
                shown: journeys,
                all: p.journeys,
              }) && ` ${periodWords(p.language).taughtElsewhere}`}
            </p>
          )}
        </>
      )}
      {now && <WhatNext p={p} withYou={!urgent} />}
      <Link
        href={withLang(`${base}/${month ? "week" : "month"}`, p.language)}
        className={linkButton}
      >
        {month ? w.week.link : periodWords(p.language).month.link}
      </Link>
      <Link href={withLang(`${base}/progress`, p.language)} className={linkButton}>
        {w.week.all}
      </Link>
    </>
  );
}
