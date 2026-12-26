/**
 * LE8.14 (#67 gap 15): the week (or the month: LE8.15), as the parent sees it. Learning first; how long and how often is
 * only context. What comes next and what the parent can do are about now, so an earlier week
 * leaves them out.
 */
import Link from "next/link";
import { WorkCard } from "@/components/parent/ParentCharts";
import { ParentBody, ParentHead } from "@/components/parent/ParentPage";
import { displayTitle } from "@/components/kids/title";
import type { ParentWeek } from "@/dashboard/parent-week";
import { besideRequest, highlights, saidToNeed, totalOf } from "@/dashboard/parent-story";
import { storyWords } from "@/i18n/parent/story";
import { avatarFor } from "@/lib/avatars";
import { helpLessons } from "@/i18n/help-lessons";
import { Fold } from "../progress/Fold";
import {
  Answers,
  asksParent,
  card,
  InThePlan,
  linkButton,
  Teaching,
  WhatImproved,
  WhatNext,
  WhatYouCanDo,
  withLang,
} from "../progress/ProgressParts";
import { overviewWords } from "../progress/overview-words";
import { DraftNote } from "../progress/ProgressFrame";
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
  const story = storyWords(p.language);
  const questions = totalOf(d.work).questions;
  const picked = highlights(p, { from: d.from, to: d.to, now });
  // What the request above asks about is not named again.
  const h = now ? besideRequest(picked, p) : picked;
  // A skill newly shown alone is named in the box above; the others stand in a list below.
  const named = new Set(h.well.items.map((x) => x.title));
  const more = d.improved.filter((x) => !named.has(x.title));
  const range = w.week.of(date(d.from), date(d.to));
  const step =
    "flex min-h-12 items-center rounded-xl border border-[#a9bdba] bg-white px-4 py-2 text-base font-semibold text-brand-teal";
  return (
    <>
      <ParentHead
        title={month ? periodWords(p.language).month.title : w.weekTitle}
        avatar={avatarFor(p.child.avatarKey).emoji}
        under={`${p.child.nickname} · ${overviewWords(p.language).grade(p.child.grade)}`}
        back={{ href: withLang(`${base}/progress`, p.language), text: w.title }}
        language={p.language}
        here={at(d.from)}
        draft={p.showsDraft}
        width="middle"
      />
      <ParentBody width="middle">
        {/* A real request comes first; an idea or "nothing to do" stands with what comes next. */}
        {urgent && <WhatYouCanDo p={p} level={2} />}
        {questions > 0 ? (
          <WorkCard title={range} work={d.work} h={h} none="" language={p.language} />
        ) : (
          <section className={card}>
            <h2 className="text-xl font-bold">{range}</h2>
            {!practised && <p className="text-base">{words.nothing(p.child.nickname)}</p>}
          </section>
        )}
        <nav className="flex flex-wrap justify-between gap-2">
          {d.before && (
            <Link href={to(d.before)} className={step}>
              <span aria-hidden="true">‹&nbsp;</span>
              {words.before}
            </Link>
          )}
          {d.after && (
            <Link href={to(d.after)} className={step}>
              {words.after}
              <span aria-hidden="true">&nbsp;›</span>
            </Link>
          )}
        </nav>
        {now && (
          <WhatNext
            p={p}
            said={saidToNeed(questions > 0 ? h : null, p)}
            withYou={!urgent}
            level={2}
          />
        )}
        {practised && (
          <>
            {more.length > 0 && <WhatImproved improved={more} none={words.improvedNone} p={p} />}
            {questions > 0 && (
              <Fold boxed title={story.answersFold} testId="answers-fold">
                <Answers counted={d.counted} language={p.language} />
              </Fold>
            )}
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
        <Link
          href={withLang(`${base}/${month ? "week" : "month"}`, p.language)}
          className={linkButton}
        >
          {month ? w.week.link : periodWords(p.language).month.link}
        </Link>
        <DraftNote language={p.language} />
      </ParentBody>
    </>
  );
}
