import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { SubjectIcon } from "@/components/kids/icons";
import { displayTitle } from "@/components/kids/title";
import { SketchBack, SketchPage } from "@/components/sketch/SketchPage";
import sk from "@/components/sketch/sketch.module.css";
import { learnerOptions, subjectsForGrade } from "@/curriculum/browse";
import { getDb } from "@/db/client";
import { canChooseTest } from "@/exams/centre";
import { examStart } from "@/exams/practice-exam";
import { messagesFor } from "@/i18n";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { practiceExamMessagesFor } from "@/i18n/practice-exam";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { startExamAction } from "../../actions";

export const metadata: Metadata = { title: "Practice exam - Wraggies" };

type Props = { params: Promise<{ code: string; term: string }> };

/**
 * The calm start page of a practice exam (LE4.02): how long, how many marks and what is in it,
 * before anything starts. Looking stores nothing, and "Not now" is always there.
 */
async function Start({ params }: Props) {
  const { learner } = await requireChild();
  const { code, term } = await params;
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome || !allowDraftContent || !/^[1-4]$/.test(term)) notFound();
  const db = getDb();
  const { subjects } = await subjectsForGrade(db, learnerOptions(learner, allowDraftContent));
  const subject = subjects.find((s) => s.code === code);
  if (!subject) notFound();
  if (!canChooseTest(learner)) redirect(`/kids/subjects/${subject.code}`);
  const exam = await examStart(db, learner, subject.code, Number(term), { allowDraftContent });
  const m = messagesFor(learner.language);
  const x = practiceExamMessagesFor(learner.language);
  const paper = exam?.paper;
  const topics = `/kids/exams/${subject.code}`;
  return (
    <SketchPage calm>
      <div lang={htmlLang(learner.language)} className="contents">
        {/* The pattern, the length and the questions are drafts. */}
        <PrototypeBanner language={toLanguage(learner.language)} />
        <div className={sk.top}>
          <SketchBack href={topics} label={m.kids.back} />
        </div>
        <p className={sk.eyebrow}>{subject.name}</p>
        <h1 className={sk.title}>
          <span className={sk.titleIcon} aria-hidden="true">
            <SubjectIcon code={subject.code} className="h-full w-full" />
          </span>
          {x.name(Number(term))}
        </h1>
        {!exam && (
          <>
            <p className={`${sk.card} text-lg font-bold`}>{x.none}</p>
            <Link href={topics} className={sk.go}>
              {x.chooseTopics}
            </Link>
          </>
        )}
        {exam?.carryOn && (
          <Link href={`/kids/test/${exam.carryOn.testId}`} className={`${sk.go} w-full`}>
            {x.carryOn(exam.carryOn.answered, exam.carryOn.total)}
          </Link>
        )}
        {exam && paper && (
          <>
            {exam.carryOn && <p className="text-lg font-bold">{x.startNew}</p>}
            <section
              className={`${sk.card} flex w-full flex-col gap-2 text-left text-lg`}
              data-testid="exam-facts"
            >
              <p className="text-xl font-extrabold">
                {[
                  x.questions(paper.questions),
                  x.marks(paper.marks),
                  x.minutes(paper.minutes),
                ].join(" · ")}
              </p>
              <p>
                {x.covers(exam.covers)}. {paper.notEveryTopic && x.notEveryTopic}
              </p>
              {paper.sections.length > 1 && (
                <>
                  <h2 className="font-bold">{x.parts}</h2>
                  <ul className="list-disc pl-6">
                    {paper.sections.map((s) => (
                      <li key={s.title}>
                        {s.title}: {x.questions(s.questions)}, {x.marks(s.marks)}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {paper.metBefore > 0 && (
                <p data-testid="met-before">{x.metBefore(paper.metBefore)}</p>
              )}
              {paper.missingSections.length > 0 && (
                <p>
                  {x.missing} {paper.missingSections.join("; ")}.
                </p>
              )}
              {paper.missingTopics.length > 0 && (
                <p data-testid="missing-topics">
                  {x.missingTopics} {paper.missingTopics.map(displayTitle).join("; ")}.
                </p>
              )}
              {paper.otherTermSections.length > 0 && (
                <p>
                  {x.otherTerms} {paper.otherTermSections.join("; ")}.
                </p>
              )}
              {paper.leftOut && <p>{x.leftOut}</p>}
              {paper.onPaper.length > 0 && (
                <p>
                  {m.test.onPaper} {paper.onPaper.join("; ")}.
                </p>
              )}
              {paper.schoolMarks > paper.marks && <p>{x.shorter(paper.schoolMarks)}</p>}
              <p>{x.onlyPractice}</p>
              <p>{x.notTheRealOne}</p>
            </section>
            <ul className="flex w-full list-disc flex-col gap-1 pl-6 text-left text-lg font-bold">
              <li>{x.takeYourTime}</li>
              <li>{x.saved}</li>
              <li>{x.noHints}</li>
            </ul>
            <form
              action={startExamAction.bind(null, subject.code, Number(term))}
              className="w-full"
            >
              <button type="submit" className={`${exam.carryOn ? sk.other : sk.go} w-full`}>
                {x.open}
              </button>
            </form>
          </>
        )}
        {exam && (
          <Link href={topics} className={`${sk.other} w-full`}>
            {x.notNow}
          </Link>
        )}
      </div>
    </SketchPage>
  );
}

export default function ExamStartPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="p-6 text-xl">...</p>}>
      <Start params={params} />
    </Suspense>
  );
}
