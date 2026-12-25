/**
 * LE8 (#67 gap 15): "How it is going", as the parent sees it. Display only: page.tsx reads the
 * data for the signed-in parent. Short first (three messages and one picture a subject); the
 * detail opens only when the parent wants it (LE8.41, LE8.43).
 */
import Link from "next/link";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import type { ParentProgress } from "@/dashboard/parent-progress";
import { LanguageLinks } from "../learning/LanguageLinks";
import { pageWords } from "../learning/page-words";
import {
  Answers,
  GroupPicture,
  Item,
  linkButton,
  Teaching,
  WhatImproved,
  WhatNext,
  WhatYouCanDo,
  withLang,
} from "./ProgressParts";
import { progressWords } from "./progress-words";

export function ProgressView({ p }: { p: ParentProgress }) {
  const w = progressWords(p.language);
  const note = pageWords(p.language).wordingNote;
  const base = `/account/children/${p.child.id}`;
  return (
    <>
      {p.showsDraft && <PrototypeBanner language={p.language} />}
      <LanguageLinks language={p.language} href={`${base}/progress`} />
      {note && (
        <p className="rounded-lg bg-amber-50 p-3 text-base" data-testid="wording-note">
          {note}
        </p>
      )}
      <h2 className="text-2xl font-bold">{p.child.nickname}</h2>

      <WhatImproved improved={p.improved.slice(0, 3)} none={w.improvedNone} p={p} />
      <WhatNext p={p} />
      <WhatYouCanDo p={p} />

      <section className="flex flex-col gap-4" aria-labelledby="subjects">
        <h2 id="subjects" className="text-xl font-bold">
          {w.subjects}
        </h2>
        {p.subjects.length === 0 && <p className="text-base">{w.nothingYet(p.child.nickname)}</p>}
        {p.subjects.map((s) => (
          <div key={s.code} className="flex flex-col gap-2" data-subject={s.code}>
            <h3 className="text-lg font-bold">{s.name}</h3>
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

      <Teaching lessons={p.lessons.slice(0, 5)} journeys={p.journeys} none={w.taughtNone} p={p} />

      <Link href={withLang(`${base}/week`, p.language)} className={linkButton}>
        {w.week.link}
      </Link>
      {(p.journeys.length > 0 || p.lessons.length > 0) && (
        <Link href={withLang(`${base}/learning`, p.language)} className={linkButton}>
          {w.whole}
        </Link>
      )}
    </>
  );
}
