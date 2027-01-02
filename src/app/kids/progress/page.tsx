import "@/practice/fair-draw";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SubjectIcon } from "@/components/kids/icons";
import { distinctTitles } from "@/components/kids/title";
import { childTopicName } from "@/lib/topic-name";
import { SketchHead, SketchPage, SketchTop } from "@/components/sketch/SketchPage";
import { StickyNote } from "@/components/sketch/StickyNote";
import sk from "@/components/sketch/sketch.module.css";
import Link from "next/link";
import { getLearnerDb } from "@/db/learner-db";
import { messagesFor } from "@/i18n";
import { childProgressMessagesFor } from "@/i18n/child-progress";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { requireChild } from "@/lib/child-session";
import { gradeGroup } from "@/lib/grade-group";
import { getConfig } from "@/lib/config";
import { childProgress, type ProgressState } from "@/practice/child-progress";
import { topicsWithWork } from "@/practice/topics-with-work";
import { restingInProgress } from "@/practice/progress-rests";
import { whatIDid } from "@/practice/what-i-did";
import { KidsWaiting } from "../KidsWaiting";

export const metadata: Metadata = { title: "My Progress - Wraggies" };

/** The sign beside the words is only a picture; the words always say it (never colour alone). */
const SIGN: Record<ProgressState, string> = { alone: "★", learning: "✎", unknown: "?" };

const STATES: ProgressState[] = ["alone", "learning", "unknown"];

/** My Progress (LE7): only with the intelligent homepage switch. No scores, ever. */
async function Progress() {
  const { learner } = await requireChild();
  const topicName = childTopicName(learner);
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome) notFound();
  const p = childProgressMessagesFor(learner.language);
  const data = await childProgress(getLearnerDb(), learner, { allowDraftContent });
  const did = await whatIDid(getLearnerDb(), learner, topicName, { allowDraftContent });
  const grades = gradeGroup(learner.gradeNumber);
  const draft = data.showsDraft && toLanguage(learner.language);
  // A topic whose questions are no longer there keeps its place, but is not a way to an empty page.
  const work = await topicsWithWork(
    getLearnerDb(),
    learner,
    data.subjects.flatMap((s) => s.items.map((x) => x.topicId)),
    allowDraftContent,
  );
  const resting = await restingInProgress(getLearnerDb(), learner, data.subjects, {
    allowDraftContent,
  });
  return (
    <SketchPage grades={grades} draft={draft}>
      <div lang={htmlLang(learner.language)} className="contents">
        <SketchTop
          href="/kids/home"
          label={messagesFor(learner.language).kids.back}
          draft={draft}
        />
        {/* The buddy stands on the first card; without one this page begins with a heading. */}
        <SketchHead
          title={p.title}
          avatar={did || data.subjects.length === 0 ? learner.avatarKey : undefined}
        />
        {did && (
          <section className={sk.taped} aria-labelledby="progress-did" data-testid="what-i-did">
            <h2 id="progress-did" className={sk.tapedLine}>
              {did.title}
            </h2>
            {did.lines.map((line) => (
              <p key={line} className={sk.about}>
                {line}
              </p>
            ))}
          </section>
        )}
        {data.subjects.length === 0 && (
          <section className={sk.taped}>
            <p className={sk.tapedLine}>{p.none}</p>
            <p className={sk.choices}>
              <Link href="/kids/home#subjects" className={sk.go}>
                {p.choose}
              </Link>
            </p>
          </section>
        )}
        {/* Each state is said once, as a heading; its notes carry only the subject and the name. */}
        {STATES.map((state) => {
          const items = data.subjects.flatMap((s) =>
            s.items.filter((x) => x.state === state).map((x) => ({ ...x, subject: s })),
          );
          if (items.length === 0) return null;
          const names = distinctTitles(items, topicName);
          // A resting topic says so in place of an invitation; why is never said.
          const rests = (x: { topicId: string }) =>
            resting.has(x.topicId) && <small data-testid="resting">{p.resting}</small>;
          const name = (x: { id: string; topicId: string }) => (
            <span>
              {names.get(x.id)} {rests(x)}
            </span>
          );
          return (
            <section key={state} aria-labelledby={`progress-${state}`}>
              <h2 id={`progress-${state}`} className={sk.heading}>
                <span aria-hidden="true">{SIGN[state]}</span>
                <mark>{p[state]}</mark>
              </h2>
              {grades === "senior" ? (
                <ul className={sk.rows}>
                  {items.map((x) => (
                    <li key={x.id} data-state={x.state}>
                      {work.has(x.topicId) ? (
                        <Link href={`/kids/topics/${x.topicId}`}>
                          {name(x)}
                          <small>{x.subject.name}</small>
                        </Link>
                      ) : (
                        <p className={sk.row}>
                          {name(x)}
                          <small>{x.subject.name}</small>
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className={`${sk.grid} ${sk.short}`}>
                  {items.map((x, i) => {
                    const says = (
                      <>
                        <span className={sk.noteIcon} role="img" aria-label={x.subject.name}>
                          <SubjectIcon code={x.subject.code} />
                        </span>
                        <strong>{names.get(x.id)}</strong>
                        {rests(x)}
                      </>
                    );
                    return (
                      <li key={x.id} data-state={x.state}>
                        {work.has(x.topicId) ? (
                          <StickyNote index={i} href={`/kids/topics/${x.topicId}`}>
                            {says}
                          </StickyNote>
                        ) : (
                          <div className={sk.plainNote}>{says}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </SketchPage>
  );
}

export default function ProgressPage() {
  return (
    <Suspense fallback={<KidsWaiting />}>
      <Progress />
    </Suspense>
  );
}
