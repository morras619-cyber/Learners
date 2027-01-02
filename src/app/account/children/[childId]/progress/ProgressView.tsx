/**
 * LE8 (#67 gap 15): "How it is going", the parent's dashboard. Display only: page.tsx reads the
 * data for the signed-in parent. One look tells where things stand; topic lists, answer counts and
 * the story of the teaching are on the details page (LE8.41, LE8.43).
 */
import Link from "next/link";
import { WorkCard } from "@/components/parent/ParentCharts";
import { ParentBody } from "@/components/parent/ParentPage";
import type { ParentProgress } from "@/dashboard/parent-progress";
import { dashboardStory, judgedTitles, saidOnDashboard } from "@/dashboard/parent-story";
import { countedIn, filterProgress, type ProgressFilter } from "@/dashboard/progress-filter";
import type { ReadyCard } from "@/exams/ready";
import type { Readiness } from "@/exams/readiness";
import { stillToDo } from "@/i18n/parent/still-to-do";
import { storyWords } from "@/i18n/parent/story";
import { todayInSA } from "@/lib/calendar";
import { periodWords } from "../week/period-words";
import { shortDate } from "./calm-words";
import { filterWords } from "./filter-words";
import { overviewWords } from "./overview-words";
import type { ReportTerm } from "@/lib/school-calendar";
import {
  DraftNote,
  EVERYTHING,
  type FamilyChild,
  hrefOf,
  ProgressChoice,
  ProgressHead,
} from "./ProgressFrame";
import { AboutNumbers, SeenChart, StatusNow, TestResults } from "./ProgressOverview";
import {
  asksParent,
  card,
  CountedChange,
  NextLine,
  PlainAnswer,
  WhatYouCanDo,
  withLang,
  YouLine,
} from "./ProgressParts";
import { progressWords } from "./progress-words";

type Test = Pick<
  ReadyCard,
  "eventId" | "title" | "kind" | "day" | "subjectName" | "about" | "sentence"
> & {
  topics: readonly { title: string; readiness: Readiness }[];
};

/** The nearest tests of this child, each leading to its own "Ready for Friday?" page. */
function ComingUp({
  tests,
  p,
  allSubjects,
}: {
  tests: Test[];
  p: ParentProgress;
  allSubjects?: string;
}) {
  const o = overviewWords(p.language);
  const date = (day: string) => shortDate(new Date(`${day}T12:00:00Z`), p.language);
  return (
    <section aria-labelledby="coming" data-testid="coming-up" className={card}>
      <div>
        <h2 id="coming" className="text-xl font-bold">
          {o.coming}
        </h2>
        {allSubjects && <p className="text-sm text-zinc-700">{allSubjects}</p>}
      </div>
      <ul className="flex flex-col divide-y divide-zinc-200">
        {tests.slice(0, 2).map((t) => (
          <li key={t.eventId}>
            <Link
              href={`/account/calendar/event/${t.eventId}/ready`}
              className="flex min-h-12 flex-col justify-center py-2 text-base"
            >
              <span>
                <strong className="text-blue-700 underline">{t.title}</strong> · {t.subjectName}
              </span>
              <span className="text-zinc-700">
                {(t.kind === "exam" ? o.exam : o.test)(date(t.day))}
                {stillToDo(t.topics, p.language, t) && ` · ${stillToDo(t.topics, p.language, t)}`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ProgressView({
  p: all,
  filter = EVERYTHING,
  today = "",
  term = null,
  family,
  tests = [],
}: {
  p: ParentProgress;
  filter?: ProgressFilter;
  /** "YYYY-MM-DD" in South Africa: needed only for a period. */
  today?: string;
  term?: ReportTerm | null;
  family?: FamilyChild[];
  tests?: Test[];
}) {
  const p = filterProgress(all, filter, today, term);
  const fw = filterWords(p.language);
  const w = progressWords(p.language);
  const o = overviewWords(p.language);
  const filtered = filter.subject !== null || filter.period !== "all";
  const base = `/account/children/${p.child.id}`;
  const urgent = asksParent(p);
  const details = hrefOf(`${base}/progress/details`, filter);
  const links = [
    { href: details, text: o.detail },
    { href: `${base}/week`, text: w.week.link },
    { href: `${base}/month`, text: periodWords(p.language).month.link },
  ];
  const allSubjects = filter.subject === null ? undefined : o.allSubjects;
  const boxes = [
    ...(p.tests.length > 0 ? [{ key: "tests", box: <TestResults p={p} /> }] : []),
    ...(tests.length > 0
      ? [{ key: "coming", box: <ComingUp tests={tests} p={p} allSubjects={allSubjects} /> }]
      : []),
  ];
  const month = filter.period === "month";
  const now = today || todayInSA();
  const { work, h, last } = dashboardStory(p, now, month ? "month" : "week");
  const said = saidOnDashboard(p, h, all);
  // Before the first work there is no week to show.
  const started = [all.subjects, all.tests, all.work, all.improved].some((x) => x.length > 0);
  const story = storyWords(p.language);
  return (
    <>
      <ProgressHead
        p={{ ...all, showsDraft: p.showsDraft }}
        title={w.title}
        filter={filter}
        family={family}
        page="progress"
        back={{ href: base, text: p.child.nickname }}
      />
      <ParentBody>
        {/* The plain answer first: how is my child, must I do anything, what comes next. It is about
          everything, so no choice of subject or period below ever changes it. */}
        <section className={card} data-testid="plain-answer">
          <PlainAnswer p={all} counts={false} />
          {allSubjects && <p className="text-sm text-zinc-700">{allSubjects}</p>}
          {urgent ? <WhatYouCanDo p={p} level={2} /> : <YouLine p={p} />}
          <NextLine p={p} said={said} />
        </section>
        <ProgressChoice p={all} filter={filter} term={term} page="progress" />
        <div className="grid items-start gap-4 md:grid-cols-2">
          {started && (
            <div className="min-w-0 md:row-span-2">
              <WorkCard
                title={month ? story.thisMonth : story.thisWeek}
                work={work}
                h={h}
                none={month ? story.noneMonth : story.noneWeek}
                last={last}
                language={p.language}
              />
            </div>
          )}
          <StatusNow
            p={p}
            named={judgedTitles(h)}
            nothing={
              all.subjects.length > 0
                ? fw.nothing(p.child.nickname)
                : started
                  ? w.noItems
                  : w.improvedNone
            }
            note={filter.period === "all" ? undefined : fw.now}
            soFar={filter.period === "all"}
            all={details}
          />
          {/* Before the first work one line says so, above. */}
          {started && (
            <SeenChart
              p={p}
              counted={countedIn(p, filter.period, now, term)}
              before={all}
              period={filter.period !== "all"}
              none={filtered ? fw.improvedNone : w.improvedNone}
              all={details}
            />
          )}
          {boxes.map(({ key, box }) => (
            <div key={key} className="grid min-w-0">
              {box}
            </div>
          ))}
        </div>
        <nav className="grid grid-cols-2 gap-2 sm:grid-cols-3" data-testid="more">
          {links.map((l, i) => (
            <Link
              key={l.text}
              href={withLang(l.href, p.language)}
              className={`flex min-h-12 items-center justify-between rounded-xl border border-[#a9bdba] bg-white px-4 py-2 text-base font-semibold ${i === 0 ? "col-span-2 sm:col-span-1" : ""}`}
            >
              {l.text} <span aria-hidden="true">›</span>
            </Link>
          ))}
        </nav>
        <CountedChange on={all.recounted} language={p.language} />
        <AboutNumbers p={p} before={all} />
        <DraftNote language={p.language} />
      </ParentBody>
    </>
  );
}
