/**
 * LE8 (#67 gap 15): "How it is going", the parent's dashboard. Display only: page.tsx reads the
 * data for the signed-in parent. One look tells where things stand; topic lists, answer counts and
 * the story of the teaching are on the details page (LE8.41, LE8.43).
 */
import Link from "next/link";
import type { ParentProgress } from "@/dashboard/parent-progress";
import { filterProgress, type ProgressFilter } from "@/dashboard/progress-filter";
import type { ReadyCard } from "@/exams/ready";
import type { Readiness } from "@/exams/readiness";
import { parentWords } from "@/i18n/parent";
import { pageWords } from "../learning/page-words";
import { periodWords } from "../week/period-words";
import { filterWords } from "./filter-words";
import { overviewWords } from "./overview-words";
import { DraftNote, EVERYTHING, type FamilyChild, hrefOf, ProgressTop } from "./ProgressFrame";
import { AboutNumbers, SeenChart, StatusNow, TestResults } from "./ProgressOverview";
import { asksParent, card, NextLine, WhatYouCanDo, withLang, YouLine } from "./ProgressParts";
import { progressWords } from "./progress-words";

type Test = Pick<ReadyCard, "eventId" | "title" | "kind" | "day" | "subjectName" | "ready"> & {
  topics: readonly { readiness: Readiness }[];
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
  const date = (day: string) => pageWords(p.language).date(new Date(`${day}T12:00:00Z`));
  // One topic says its own word: "0 of 1 topics ready" would sound worse than "Nearly there".
  const howReady = (t: Test) =>
    t.topics.length === 0
      ? o.noTopics
      : t.topics.length === 1
        ? parentWords(p.language).ready.words[t.topics[0].readiness]
        : o.ready(t.ready, t.topics.length);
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
                {(t.kind === "exam" ? o.exam : o.test)(date(t.day))} · {howReady(t)}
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
  family,
  tests = [],
}: {
  p: ParentProgress;
  filter?: ProgressFilter;
  /** "YYYY-MM-DD" in South Africa: needed only for a period. */
  today?: string;
  family?: FamilyChild[];
  tests?: Test[];
}) {
  const p = filterProgress(all, filter, today);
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
  // On a wide screen the two pictures stand side by side; the last box fills an uneven row.
  const boxes = [
    ...(p.tests.length > 0 ? [{ key: "tests", box: <TestResults p={p} /> }] : []),
    ...(tests.length > 0
      ? [{ key: "coming", box: <ComingUp tests={tests} p={p} allSubjects={allSubjects} /> }]
      : []),
  ];
  const place = (i: number) =>
    `grid ${i === boxes.length - 1 && boxes.length % 2 === 1 ? "md:col-span-2" : ""}`;
  return (
    <>
      <ProgressTop p={all} filter={filter} family={family} page="progress" />
      {/* A real request comes before the pictures; an idea or "nothing to do" after them. */}
      {urgent && <WhatYouCanDo p={p} level={2} allSubjects={allSubjects} />}
      <div className="grid gap-3 md:grid-cols-2">
        <StatusNow
          p={p}
          nothing={
            all.subjects.length > 0
              ? fw.nothing(p.child.nickname)
              : all.tests.length > 0
                ? w.noItems
                : w.nothingYet(p.child.nickname)
          }
          note={filter.period === "all" ? undefined : fw.now}
          soFar={filter.period === "all"}
          all={details}
        >
          {allSubjects && <p className="text-sm text-zinc-700">{allSubjects}</p>}
          <NextLine p={p} />
          {!urgent && <YouLine p={p} />}
        </StatusNow>
        <SeenChart
          p={p}
          before={all}
          period={filter.period !== "all"}
          none={filtered ? fw.improvedNone : w.improvedNone}
          all={details}
        />
        {boxes.map(({ key, box }, i) => (
          <div key={key} className={place(i)}>
            {box}
          </div>
        ))}
      </div>
      <nav className="grid grid-cols-2 gap-2 sm:grid-cols-3" data-testid="more">
        {links.map((l, i) => (
          <Link
            key={l.text}
            href={withLang(l.href, p.language)}
            className={`flex min-h-12 items-center justify-between rounded-lg border border-zinc-400 px-4 py-2 text-base font-semibold ${i === 0 ? "col-span-2 sm:col-span-1" : ""}`}
          >
            {l.text} <span aria-hidden="true">›</span>
          </Link>
        ))}
      </nav>
      <AboutNumbers p={p} before={all} />
      <DraftNote language={p.language} />
    </>
  );
}
