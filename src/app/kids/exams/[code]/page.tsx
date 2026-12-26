import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { SubjectIcon } from "@/components/kids/icons";
import { distinctTitles } from "@/components/kids/title";
import { childTopicName } from "@/lib/topic-name";
import { SketchPage, SketchTop } from "@/components/sketch/SketchPage";
import sk from "@/components/sketch/sketch.module.css";
import { getLearnerDb } from "@/db/learner-db";
import { canChooseTest, examTopics } from "@/exams/centre";
import { messagesFor } from "@/i18n";
import { examCentreMessagesFor } from "@/i18n/exam-centre";
import { practiceExamMessagesFor } from "@/i18n/practice-exam";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { todayInSA } from "@/lib/calendar";
import { requireChild } from "@/lib/child-session";
import { classTopicIds } from "@/lib/class-topics";
import { gradeGroup } from "@/lib/grade-group";
import { getConfig } from "@/lib/config";
import { termOf } from "@/missions/mission";
import { startChosenTestAction } from "../actions";

export const metadata: Metadata = { title: "Exam Centre - Wraggies" };

type Props = { params: Promise<{ code: string }>; searchParams: Promise<{ note?: string }> };

/** Choose topics of one subject: practise any of them, or start a practice test on them. */
async function Subject({ params, searchParams }: Props) {
  const { learner } = await requireChild();
  const topicName = childTopicName(learner);
  const { code } = await params;
  const { note } = await searchParams;
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome) notFound();
  const db = getLearnerDb();
  const data = await examTopics(db, learner, code, { allowDraftContent });
  if (!data) notFound();
  if (!canChooseTest(learner)) redirect(`/kids/subjects/${data.subject.code}?from=exams`);
  const m = messagesFor(learner.language);
  const e = examCentreMessagesFor(learner.language);
  const x = practiceExamMessagesFor(learner.language);
  const inClass = (await classTopicIds(db, learner.id)).get(data.subject.code);
  const language = toLanguage(learner.language);
  // The class topic's term, else the calendar's term, else the first with something to test.
  const openTerm =
    data.terms.find((term) => term.topics.some((t) => t.id === inClass)) ??
    data.terms.find((term) => term.number === termOf(todayInSA())) ??
    data.terms[0];
  const words = note === "pick" ? e.pickOne : note === "other" ? e.notNow : null;
  return (
    <SketchPage grades={gradeGroup(learner.gradeNumber)} draft={language}>
      <div lang={htmlLang(learner.language)} className="contents">
        <SketchTop href="/kids/exams" label={m.kids.back} draft={language} />
        <h1 className={sk.title}>
          <span className={sk.titleIcon} aria-hidden="true">
            <SubjectIcon code={data.subject.code} className="h-full w-full" />
          </span>
          {data.subject.name}
        </h1>
        {words && (
          <p role="status" className={`${sk.card} text-lg font-bold`}>
            {words}
          </p>
        )}
        {data.terms.length === 0 ? (
          <>
            <p className={`${sk.card} text-lg font-bold`}>{e.nothingHere}</p>
            <Link href={`/kids/subjects/${data.subject.code}`} className={sk.go}>
              {e.toSubject}
            </Link>
          </>
        ) : (
          <form
            action={startChosenTestAction.bind(null, data.subject.code)}
            className="flex w-full flex-col gap-5 text-left"
          >
            <h2 className={sk.heading}>
              <mark>{e.pickTopics}</mark>
            </h2>
            {/* One term open; ticks in a closed term still count. */}
            {data.terms.map((term) => {
              const names = distinctTitles(term.topics, topicName);
              return (
                <details key={term.number} open={term === openTerm} className={sk.term}>
                  <summary>
                    <h3>{m.kids.term(term.number)}</h3>
                  </summary>
                  <fieldset className="flex flex-col gap-2 pb-4">
                    <legend className="sr-only">
                      {e.pickTopics} · {m.kids.term(term.number)}
                    </legend>
                    {term.topics.map((t) => (
                      <label key={t.id} className={sk.pick}>
                        <input type="checkbox" name="topic" value={t.id} />
                        <span>
                          {names.get(t.id)}
                          {t.id === inClass && <small>{m.kids.inClassNow}</small>}
                        </span>
                      </label>
                    ))}
                  </fieldset>
                </details>
              );
            })}
            <p className={sk.free}>{e.yourChoice}</p>
            <div className={sk.stay}>
              <button type="submit" className={`${sk.go} w-full`}>
                {e.startTest}
              </button>
            </div>
          </form>
        )}
        {/* LE4.02: a whole practice exam, only if the child wants one. Its own page says how long
            it is and what it covers, and has "Not now". */}
        {data.exams.length > 0 && data.terms.length > 0 && (
          <section aria-labelledby="practice-exam" className="flex w-full flex-col gap-3 text-left">
            <h2 id="practice-exam" className={sk.heading}>
              <mark>{x.heading}</mark>
            </h2>
            {data.exams.map((exam) => (
              <Link
                key={exam.term}
                href={`/kids/exams/${data.subject.code}/${exam.term}`}
                className={`${sk.other} w-full`}
              >
                {x.name(exam.term)}
              </Link>
            ))}
          </section>
        )}
      </div>
    </SketchPage>
  );
}

export default function ExamSubjectPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<p className="p-6 text-xl">...</p>}>
      <Subject params={params} searchParams={searchParams} />
    </Suspense>
  );
}
