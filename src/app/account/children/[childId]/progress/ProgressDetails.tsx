/**
 * LE8.39, LE8.41: what is behind the dashboard "How it is going": every practised topic by subject,
 * the answers alone and with help, and what was taught. The parent opens it when they want it.
 */
import Link from "next/link";
import { ParentBody } from "@/components/parent/ParentPage";
import { GROUPS, type ParentProgress } from "@/dashboard/parent-progress";
import { countedIn, filterProgress, type ProgressFilter } from "@/dashboard/progress-filter";
import { helpLessons } from "@/i18n/help-lessons";
import { todayInSA } from "@/lib/calendar";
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
import {
  Answers,
  Bar,
  card,
  CountedChange,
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
  term = null,
  family,
}: {
  p: ParentProgress;
  filter?: ProgressFilter;
  /** "YYYY-MM-DD" in South Africa: needed only for a period. */
  today?: string;
  term?: ReportTerm | null;
  family?: FamilyChild[];
}) {
  const p = filterProgress(all, filter, today, term);
  const items = p.subjects.flatMap((s) => s.items);
  const fw = filterWords(p.language);
  const w = progressWords(p.language);
  const filtered = filter.subject !== null || filter.period !== "all";
  const helped = helpLessons(p.language, p.child.nickname, all.helpLessons, "soFar");
  const base = `/account/children/${p.child.id}`;
  return (
    <>
      <ProgressHead
        p={{ ...all, showsDraft: p.showsDraft }}
        title={overviewWords(p.language).detail}
        filter={filter}
        family={family}
        page="progress/details"
        back={{ href: withLang(hrefOf(`${base}/progress`, filter), p.language), text: w.title }}
      />
      <ParentBody>
        <ProgressChoice p={all} filter={filter} term={term} page="progress/details" />
        <section className={card} aria-labelledby="subjects">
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
          {/* The key to the signs, once, with the counts of every subject shown. */}
          {items.length > 0 && <GroupPicture items={items} language={p.language} />}
          {p.subjects.map((s) => (
            <details
              key={s.code}
              open={p.subjects.length === 1}
              className="rounded-xl border border-zinc-300 p-3"
              data-subject={s.code}
            >
              <summary className="flex min-h-12 cursor-pointer flex-col justify-center gap-1">
                <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h3 className="text-lg font-bold">{s.name}</h3>
                  {filter.period === "all" && (
                    <span className="text-sm text-zinc-700" data-testid="so-far">
                      {overviewWords(p.language).practised(s.practised.done, s.practised.of)} ▾
                    </span>
                  )}
                </span>
                {p.subjects.length > 1 && s.items.length > 0 && <Bar items={s.items} />}
              </summary>
              {s.items.length === 0 ? (
                <p className="text-base">{w.noItems}</p>
              ) : (
                GROUPS.map((g) => ({ g, xs: s.items.filter((x) => x.group === g) }))
                  .filter(({ xs }) => xs.length > 0)
                  .map(({ g, xs }) => (
                    <div key={g} className="pt-3">
                      <h4 className="pb-1 text-base font-semibold">{w.group[g]}</h4>
                      <ul className="flex flex-col gap-1">
                        {xs.map((x) => (
                          <Item
                            key={x.id}
                            x={x}
                            nickname={p.child.nickname}
                            language={p.language}
                          />
                        ))}
                      </ul>
                    </div>
                  ))
              )}
            </details>
          ))}
          {p.subjects.length > 0 && <p className="text-sm text-zinc-700">{w.practisedOnly}</p>}
        </section>

        {p.subjects.length > 0 && (
          <Answers
            counted={countedIn(p, filter.period, today || todayInSA(), term)}
            language={p.language}
          />
        )}
        <CountedChange on={all.recounted} language={p.language} />
        {p.improved.length > 0 && <WhatImproved improved={p.improved} none="" p={p} />}
        <Teaching
          lessons={p.lessons.slice(0, 5)}
          journeys={p.journeys}
          none={helped ?? (filtered ? fw.taughtNone : w.taughtNone)}
          p={p}
        />
        {/* Counted over all the work so far, whatever is chosen above, and it says so. */}
        {helped && p.lessons.length + p.journeys.length > 0 && (
          <p className="text-base" data-testid="help-lessons">
            {helped}
          </p>
        )}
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
        <DraftNote language={p.language} />
      </ParentBody>
    </>
  );
}
