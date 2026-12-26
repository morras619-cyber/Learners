import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { SubjectIcon } from "@/components/kids/icons";
import { childTopicName } from "@/lib/topic-name";
import { SketchBack, SketchPage } from "@/components/sketch/SketchPage";
import sk from "@/components/sketch/sketch.module.css";
import { getDb } from "@/db/client";
import { canChooseTest, examTopics } from "@/exams/centre";
import { messagesFor } from "@/i18n";
import { examCentreMessagesFor } from "@/i18n/exam-centre";
import { practiceExamMessagesFor } from "@/i18n/practice-exam";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { requireChild } from "@/lib/child-session";
import { classTopicIds } from "@/lib/class-topics";
import { gradeGroup } from "@/lib/grade-group";
import { getConfig } from "@/lib/config";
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
  const db = getDb();
  const data = await examTopics(db, learner, code, { allowDraftContent });
  if (!data) notFound();
  if (!canChooseTest(learner)) redirect(`/kids/subjects/${data.subject.code}?from=exams`);
  const m = messagesFor(learner.language);
  const e = examCentreMessagesFor(learner.language);
  const x = practiceExamMessagesFor(learner.language);
  const inClass = (await classTopicIds(db, learner.id)).get(data.subject.code);
  const words = note === "pick" ? e.pickOne : note === "other" ? e.notNow : null;
  return (
    <SketchPage grades={gradeGroup(learner.gradeNumber)}>
      <div lang={htmlLang(learner.language)} className="contents">
        <PrototypeBanner language={toLanguage(learner.language)} />
        <div className={sk.top}>
          <SketchBack href="/kids/exams" label={m.kids.back} />
        </div>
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
        {/* LE4.02: a whole practice exam, only if the child wants one. Its page says how long. */}
        {data.exams.length > 0 && data.terms.length > 0 && (
          <section aria-labelledby="practice-exam" className="flex w-full flex-col gap-3 text-left">
            <h2 id="practice-exam" className={sk.heading}>
              <mark>{x.heading}</mark>
            </h2>
            <p className="text-lg font-bold">{x.onlyIfYouWant}</p>
            {data.exams.map((exam) => (
              <Link
                key={exam.term}
                href={`/kids/exams/${data.subject.code}/${exam.term}`}
                className={`${sk.other} w-full`}
              >
                {x.name(exam.term)} · {x.covers(exam.covers)}
              </Link>
            ))}
          </section>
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
            <p className="text-lg font-bold">{e.yourChoice}</p>
            {data.terms.map((term) => (
              <fieldset key={term.number} className="flex flex-col gap-2">
                <legend className={sk.heading}>
                  <mark>
                    {e.pickTopics} · {m.kids.term(term.number)}
                  </mark>
                </legend>
                {term.topics.map((t) => (
                  <div key={t.id} className={sk.pick}>
                    <label>
                      <input type="checkbox" name="topic" value={t.id} />
                      <span>
                        {topicName(t.title)}
                        {t.id === inClass && <small>{m.kids.inClassNow}</small>}
                      </span>
                    </label>
                    <Link
                      href={`/kids/topics/${t.id}`}
                      aria-label={`${e.practise}: ${topicName(t.title)}`}
                    >
                      {e.practise}
                    </Link>
                  </div>
                ))}
              </fieldset>
            ))}
            <button type="submit" className={`${sk.go} w-full`}>
              {e.startTest}
            </button>
          </form>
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
