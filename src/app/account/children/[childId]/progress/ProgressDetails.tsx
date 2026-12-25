/**
 * LE8.39, LE8.41: what is behind the dashboard "How it is going": every practised topic by subject,
 * the answers alone and with help, and what was taught. The parent opens it when they want it.
 */
import Link from "next/link";
import type { ParentProgress } from "@/dashboard/parent-progress";
import { filterProgress, type ProgressFilter } from "@/dashboard/progress-filter";
import { periodWords } from "../week/period-words";
import { filterWords } from "./filter-words";
import { overviewWords } from "./overview-words";
import { EVERYTHING, type FamilyChild, hrefOf, ProgressTop } from "./ProgressFrame";
import {
  Answers,
  GroupPicture,
  Item,
  linkButton,
  Teaching,
  WhatImproved,
  withLang,
} from "./ProgressParts";
import { progressWords } from "./progress-words";

export function ProgressDetails({
  p: all,
  filter = EVERYTHING,
  today = "",
  family,
}: {
  p: ParentProgress;
  filter?: ProgressFilter;
  /** "YYYY-MM-DD" in South Africa: needed only for a period. */
  today?: string;
  family?: FamilyChild[];
}) {
  const p = filterProgress(all, filter, today);
  const fw = filterWords(p.language);
  const w = progressWords(p.language);
  const filtered = filter.subject !== null || filter.period !== "all";
  const base = `/account/children/${p.child.id}`;
  return (
    <>
      <ProgressTop p={all} filter={filter} family={family} page="progress/details" />
      <section className="flex flex-col gap-4" aria-labelledby="subjects">
        <h2 id="subjects" className="text-xl font-bold">
          {w.subjects}
        </h2>
        {all.subjects.length === 0 && (
          <p className="text-base">
            {all.tests.length > 0 ? w.noItems : w.nothingYet(p.child.nickname)}
          </p>
        )}
        {filter.period !== "all" && (
          <p className="text-sm text-zinc-700">
            {p.subjects.length > 0 ? fw.now : fw.nothing(p.child.nickname)}
          </p>
        )}
        {p.subjects.map((s) => (
          <div key={s.code} className="flex flex-col gap-2" data-subject={s.code}>
            <h3 className="text-lg font-bold">{s.name}</h3>
            {filter.period === "all" && (
              <p className="text-sm text-zinc-700" data-testid="so-far">
                {periodWords(p.language).soFar(s.practised.done, s.practised.of, p.child.grade)}
              </p>
            )}
            {s.items.length === 0 ? (
              <p className="text-base">{w.noItems}</p>
            ) : (
              <>
                <GroupPicture items={s.items} language={p.language} />
                <ul className="flex flex-col gap-1">
                  {s.items.map((x) => (
                    <Item key={x.id} x={x} nickname={p.child.nickname} language={p.language} />
                  ))}
                </ul>
              </>
            )}
          </div>
        ))}
        {p.subjects.length > 0 && <p className="text-sm text-zinc-700">{w.practisedOnly}</p>}
      </section>

      {p.subjects.length > 0 && (
        <Answers answers={p.subjects.flatMap((s) => s.answers)} language={p.language} />
      )}
      {p.improved.length > 0 && <WhatImproved improved={p.improved} none="" p={p} />}
      <Teaching
        lessons={p.lessons.slice(0, 5)}
        journeys={p.journeys}
        none={filtered ? fw.taughtNone : w.taughtNone}
        p={p}
      />
      {filter.period !== "all" && all.journeys.length > p.journeys.length && (
        <p className="text-sm text-zinc-700" data-testid="lessons-elsewhere">
          {fw.taughtElsewhere}
        </p>
      )}
      {(p.journeys.length > 0 || p.lessons.length > 0) && (
        <Link href={withLang(`${base}/learning`, p.language)} className={linkButton}>
          {w.whole}
        </Link>
      )}
      <Link href={withLang(hrefOf(`${base}/progress`, filter), p.language)} className={linkButton}>
        {overviewWords(p.language).back}
      </Link>
    </>
  );
}
