/**
 * LE8 (#67 gap 15): "How it is going", as the parent sees it. Display only: page.tsx reads the
 * data for the signed-in parent. The picture first, then short messages and each subject; the
 * detail opens only when the parent wants it (LE8.41, LE8.43).
 */
import Link from "next/link";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import type { ParentProgress } from "@/dashboard/parent-progress";
import {
  filterProgress,
  PERIODS,
  type Period,
  type ProgressFilter,
} from "@/dashboard/progress-filter";
import { LanguageLinks } from "../learning/LanguageLinks";
import { pageWords } from "../learning/page-words";
import {
  Answers,
  GroupPicture,
  Item,
  linkButton,
  Teaching,
  WhatNext,
  WhatYouCanDo,
  withLang,
} from "./ProgressParts";
import { filterWords } from "./filter-words";
import { ProgressOverview } from "./ProgressOverview";
import { periodWords } from "../week/period-words";
import { progressWords } from "./progress-words";

const EVERYTHING: ProgressFilter = { subject: null, period: "all" };

/** The page's own address with a choice in it: a plain link, nothing stored. */
function hrefOf(base: string, f: ProgressFilter) {
  const q = new URLSearchParams();
  if (f.subject) q.set("subject", f.subject);
  if (f.period !== "all") q.set("period", f.period);
  return q.size > 0 ? `${base}?${q}` : base;
}

/** One row of the choice (LE8.37): the chosen one in bold, the others as links. */
function Choice({
  label,
  options,
}: {
  label: string;
  options: { key: string; name: string; href: string; on: boolean }[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 text-base">
      <span>{label}:</span>
      {options.map((o) =>
        o.on ? (
          <strong key={o.key} aria-current="true" className="flex min-h-12 items-center">
            {o.name}
          </strong>
        ) : (
          <Link
            key={o.key}
            href={o.href}
            className="flex min-h-12 min-w-12 items-center text-blue-700 underline"
          >
            {o.name}
          </Link>
        ),
      )}
    </div>
  );
}

export function ProgressView({
  p: all,
  filter = EVERYTHING,
  today = "",
}: {
  p: ParentProgress;
  filter?: ProgressFilter;
  /** "YYYY-MM-DD" in South Africa: needed only for a period. */
  today?: string;
}) {
  const p = filterProgress(all, filter, today);
  const fw = filterWords(p.language);
  const filtered = filter.subject !== null || filter.period !== "all";
  const w = progressWords(p.language);
  const note = pageWords(p.language).wordingNote;
  const base = `/account/children/${p.child.id}`;
  const to = (f: ProgressFilter) => withLang(hrefOf(`${base}/progress`, f), p.language);
  return (
    <>
      {p.showsDraft && <PrototypeBanner language={p.language} />}
      <LanguageLinks language={p.language} href={hrefOf(`${base}/progress`, filter)} />
      {note && (
        <p className="rounded-lg bg-amber-50 p-3 text-base" data-testid="wording-note">
          {note}
        </p>
      )}
      <h2 className="text-2xl font-bold">{p.child.nickname}</h2>

      {all.subjects.length > 0 && (
        <nav aria-label={fw.show} data-testid="progress-filter" className="flex flex-col">
          {all.subjects.length > 1 && (
            <Choice
              label={fw.subject}
              options={[null, ...all.subjects].map((s) => ({
                key: s?.code ?? "all",
                name: s?.name ?? fw.allSubjects,
                href: to({ ...filter, subject: s?.code ?? null }),
                on: filter.subject === (s?.code ?? null),
              }))}
            />
          )}
          <Choice
            label={fw.period}
            options={PERIODS.map((period: Period) => ({
              key: period,
              name: fw.periods[period],
              href: to({ ...filter, period }),
              on: filter.period === period,
            }))}
          />
        </nav>
      )}
      <ProgressOverview p={p} none={filtered ? fw.improvedNone : w.improvedNone} />
      <WhatNext p={p} />
      <WhatYouCanDo p={p} />

      <section className="flex flex-col gap-4" aria-labelledby="subjects">
        <h2 id="subjects" className="text-xl font-bold">
          {w.subjects}
        </h2>
        {all.subjects.length === 0 && <p className="text-base">{w.nothingYet(p.child.nickname)}</p>}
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
                <p className="text-sm text-zinc-700">
                  {s.items.length} {w.counted}
                </p>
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

      <Link href={withLang(`${base}/week`, p.language)} className={linkButton}>
        {w.week.link}
      </Link>
      <Link href={withLang(`${base}/month`, p.language)} className={linkButton}>
        {periodWords(p.language).month.link}
      </Link>
      {(p.journeys.length > 0 || p.lessons.length > 0) && (
        <Link href={withLang(`${base}/learning`, p.language)} className={linkButton}>
          {w.whole}
        </Link>
      )}
    </>
  );
}
