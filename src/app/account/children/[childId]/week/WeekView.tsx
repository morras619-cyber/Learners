/**
 * LE8.14 (#67 gap 15): the week (or the month: LE8.15), as the parent sees it. Learning first; how long and how often is
 * only context. What comes next and what the parent can do are about now, so an earlier week
 * leaves them out.
 */
import Link from "next/link";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { displayTitle } from "@/components/kids/title";
import type { ParentWeek } from "@/dashboard/parent-week";
import { LanguageLinks } from "../learning/LanguageLinks";
import { pageWords } from "../learning/page-words";
import {
  Answers,
  linkButton,
  Teaching,
  WhatImproved,
  WhatNext,
  WhatYouCanDo,
  withLang,
} from "../progress/ProgressParts";
import { progressWords } from "../progress/progress-words";
import { toldElsewhere } from "@/lib/told-elsewhere";
import { periodWords } from "./period-words";

export function WeekView(d: ParentWeek) {
  const { p } = d;
  const w = progressWords(p.language);
  const pw = pageWords(p.language);
  const base = `/account/children/${p.child.id}`;
  const date = (day: string) => pw.date(new Date(`${day}T12:00:00Z`));
  const month = d.kind === "month";
  const words = month
    ? periodWords(p.language).month
    : { ...w.week, improvedNone: w.improvedNoneWeek };
  const at = (day: string) =>
    month ? `${base}/month?month=${day.slice(0, 7)}` : `${base}/week?week=${day}`;
  const to = (day: string) => withLang(at(day), p.language);
  const now = d.after === null;
  const practised =
    d.sessions > 0 || d.answers.length > 0 || d.games > 0 || d.tests > 0 || d.taught > 0;
  const journeys = now ? p.journeys.filter((j) => j.open) : [];
  // Teaching that the list below leaves out: a journey is told as one story on the other page.
  const unlisted = d.taught > d.lessons.length;
  return (
    <>
      {p.showsDraft && <PrototypeBanner language={p.language} />}
      <LanguageLinks language={p.language} href={at(d.from)} />
      {pw.wordingNote && (
        <p className="rounded-lg bg-amber-50 p-3 text-base" data-testid="wording-note">
          {pw.wordingNote}
        </p>
      )}
      <h2 className="text-2xl font-bold">{p.child.nickname}</h2>
      <p className="text-lg" data-testid="week-of">
        {w.week.of(date(d.from), date(d.to))}
      </p>
      <nav className="flex flex-wrap gap-x-6 text-base">
        {d.before && (
          <Link href={to(d.before)} className="flex min-h-12 items-center text-blue-700 underline">
            {words.before}
          </Link>
        )}
        {d.after && (
          <Link href={to(d.after)} className="flex min-h-12 items-center text-blue-700 underline">
            {words.after}
          </Link>
        )}
      </nav>

      {!practised ? (
        <p className="text-base">{words.nothing(p.child.nickname)}</p>
      ) : (
        <>
          <WhatImproved improved={d.improved} none={words.improvedNone} p={p} />
          <Answers answers={d.answers} language={p.language} />
          {d.topics.length > 0 && (
            <section className="flex flex-col gap-1" aria-labelledby="did">
              <h2 id="did" className="text-xl font-bold">
                {w.week.did}
              </h2>
              <ul className="list-disc pl-6 text-base">
                {d.topics.map((t) => (
                  <li key={t.id}>
                    {t.subject}: {displayTitle(t.title)}
                  </li>
                ))}
              </ul>
              <p className="text-sm text-zinc-700">{w.week.context(d.sessions, d.minutes)}</p>
            </section>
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
          <Teaching
            lessons={d.lessons}
            journeys={journeys}
            none={d.taught > 0 ? null : words.taughtNone}
            p={p}
          />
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
      {now && (
        <>
          <WhatNext p={p} />
          <WhatYouCanDo p={p} />
        </>
      )}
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
