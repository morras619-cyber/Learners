/**
 * LE8.14 (#67 gap 15): the week, as the parent sees it. Learning first; how long and how often is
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

export function WeekView(d: ParentWeek) {
  const { p } = d;
  const w = progressWords(p.language);
  const pw = pageWords(p.language);
  const base = `/account/children/${p.child.id}`;
  const date = (day: string) => pw.date(new Date(`${day}T12:00:00Z`));
  const to = (day: string) => withLang(`${base}/week?week=${day}`, p.language);
  const thisWeek = d.after === null;
  const practised = d.sessions > 0 || d.answers.length > 0;
  return (
    <>
      {p.showsDraft && <PrototypeBanner language={p.language} />}
      <LanguageLinks language={p.language} href={`${base}/week?week=${d.from}`} />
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
            {w.week.before}
          </Link>
        )}
        {d.after && (
          <Link href={to(d.after)} className="flex min-h-12 items-center text-blue-700 underline">
            {w.week.after}
          </Link>
        )}
      </nav>

      {!practised ? (
        <p className="text-base">{w.week.nothing(p.child.nickname)}</p>
      ) : (
        <>
          <WhatImproved improved={d.improved} none={w.improvedNoneWeek} p={p} />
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
          <Teaching
            lessons={d.lessons}
            journeys={thisWeek ? p.journeys.filter((j) => j.open) : []}
            none={w.week.taughtNone}
            p={p}
          />
        </>
      )}
      {thisWeek && (
        <>
          <WhatNext p={p} />
          <WhatYouCanDo p={p} />
        </>
      )}
      <Link href={withLang(`${base}/progress`, p.language)} className={linkButton}>
        {w.week.all}
      </Link>
    </>
  );
}
