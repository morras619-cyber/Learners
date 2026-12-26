import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { SubjectIcon } from "@/components/kids/icons";
import { childTopicName } from "@/lib/topic-name";
import { SketchBack, SketchPage } from "@/components/sketch/SketchPage";
import { StickyNote } from "@/components/sketch/StickyNote";
import sk from "@/components/sketch/sketch.module.css";
import Link from "next/link";
import { getDb } from "@/db/client";
import { messagesFor } from "@/i18n";
import { childProgressMessagesFor } from "@/i18n/child-progress";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { requireChild } from "@/lib/child-session";
import { gradeGroup } from "@/lib/grade-group";
import { getConfig } from "@/lib/config";
import { childProgress, type ProgressState } from "@/practice/child-progress";
import { restingInProgress } from "@/practice/progress-rests";

export const metadata: Metadata = { title: "My Progress - Wraggies" };

/** The sign beside the words is only a picture; the words always say it (never colour alone). */
const SIGN: Record<ProgressState, string> = { alone: "★", learning: "✎", unknown: "?" };

/** My Progress (LE7): only with the intelligent homepage switch. No scores, ever. */
async function Progress() {
  const { learner } = await requireChild();
  const topicName = childTopicName(learner);
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome) notFound();
  const p = childProgressMessagesFor(learner.language);
  const data = await childProgress(getDb(), learner, { allowDraftContent });
  const resting = await restingInProgress(getDb(), learner, data.subjects, { allowDraftContent });
  return (
    <SketchPage grades={gradeGroup(learner.gradeNumber)}>
      <div lang={htmlLang(learner.language)} className="contents">
        {data.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
        <div className={sk.top}>
          <SketchBack href="/kids/home" label={messagesFor(learner.language).kids.back} />
        </div>
        <h1 className={sk.title}>{p.title}</h1>
        {data.subjects.length === 0 && (
          <section className={sk.taped}>
            <p className={sk.tapedLine}>{p.none}</p>
            <p className={sk.choices}>
              <Link href="/kids/home#destinations" className={sk.go}>
                {p.choose}
              </Link>
            </p>
          </section>
        )}
        {data.subjects.map((s) => (
          <section key={s.code} aria-labelledby={`progress-${s.code}`}>
            <h2 id={`progress-${s.code}`} className={sk.heading}>
              <SubjectIcon code={s.code} className="mr-2 inline-block h-8 w-8" />
              <mark>{s.name}</mark>
            </h2>
            <ul className={`${sk.grid} ${sk.short}`}>
              {s.items.map((x, i) => (
                <li key={x.id} data-state={x.state}>
                  <StickyNote index={i} href={`/kids/topics/${x.topicId}`}>
                    <strong>{topicName(x.title)}</strong>
                    <small>
                      <span aria-hidden="true">{SIGN[x.state]} </span>
                      {p[x.state]}
                    </small>
                    {resting.has(x.topicId) && <small data-testid="resting">{p.resting}</small>}
                  </StickyNote>
                </li>
              ))}
            </ul>
            {s.items.some((x) => x.state === "unknown") && (
              <p className="mt-2 text-left text-lg font-bold">
                {p.unknown}: {p.unknownWhy}
              </p>
            )}
          </section>
        ))}
      </div>
    </SketchPage>
  );
}

export default function ProgressPage() {
  return (
    <Suspense fallback={<p className="p-6 text-xl">...</p>}>
      <Progress />
    </Suspense>
  );
}
