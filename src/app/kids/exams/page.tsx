import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { eventTitle } from "@/i18n/event-title";
import { BookIcon, SubjectIcon } from "@/components/kids/icons";
import { SketchPage, SketchTop } from "@/components/sketch/SketchPage";
import { StickyNote } from "@/components/sketch/StickyNote";
import sk from "@/components/sketch/sketch.module.css";
import { getLearnerDb } from "@/db/learner-db";
import { canChooseTest, examCentre } from "@/exams/centre";
import { messagesFor } from "@/i18n";
import { childPageWordsFor } from "@/i18n/child-pages";
import { examCentreMessagesFor } from "@/i18n/exam-centre";
import { practiceExamMessagesFor, type PaperNamed } from "@/i18n/practice-exam";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { formatDay } from "@/lib/calendar";
import { requireChild } from "@/lib/child-session";
import { gradeGroup } from "@/lib/grade-group";
import { getConfig } from "@/lib/config";
import { CheckButton, whenWords } from "../calendar/EventCard";
import { startTestAction } from "../test/actions";

export const metadata: Metadata = { title: "Exam Centre - Wraggies" };

/** The Exam Centre (LE4.12, #67 Q6-a): only with the intelligent homepage switch. */
async function Centre() {
  const { learner } = await requireChild();
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome) notFound();
  const m = messagesFor(learner.language);
  const e = examCentreMessagesFor(learner.language);
  const lang = toLanguage(learner.language);
  const data = await examCentre(getLearnerDb(), learner, { allowDraftContent });
  const nameOf = (code: string | null) => data.subjects.find((s) => s.code === code)?.name;
  /** A recorded test's own name, a practice exam's name, or the subject. */
  const titleOf = (t: { title: string | null; subjectCode: string; exam: PaperNamed | null }) =>
    t.exam
      ? `${nameOf(t.subjectCode) ?? ""} · ${practiceExamMessagesFor(learner.language).name(t.exam)}`
      : ((t.title && eventTitle(t.title, lang)) ?? nameOf(t.subjectCode) ?? m.test.title);
  return (
    <SketchPage grades={gradeGroup(learner.gradeNumber)} draft={lang}>
      <div lang={htmlLang(learner.language)} className="contents">
        {/* The school-test patterns are drafts, so the centre always says it is a prototype. */}
        <SketchTop href="/kids/home" label={m.kids.back} draft={lang} />
        <h1 className={sk.title}>{e.title}</h1>

        {data.carryOn.length > 0 && (
          <section aria-labelledby="carry-on">
            <h2 id="carry-on" className={sk.heading}>
              <mark>{e.carryOn}</mark>
            </h2>
            <ul className={`${sk.grid} ${sk.short}`}>
              {data.carryOn.map((t, i) => (
                <li key={t.id}>
                  <StickyNote index={i + 1} href={`/kids/test/${t.id}`}>
                    <strong>{titleOf(t)}</strong>
                    <small>{e.answered(t.answered, t.total)}</small>
                  </StickyNote>
                </li>
              ))}
            </ul>
          </section>
        )}

        {data.coming.length > 0 && (
          <section aria-labelledby="coming" className="flex flex-col gap-3">
            <h2 id="coming" className={sk.heading}>
              <mark>{e.comingUp}</mark>
            </h2>
            {data.coming.map((t) => (
              <div key={t.id} className={`${sk.card} flex flex-col gap-3 text-left`}>
                <p className="text-lg font-bold">
                  {t.title && eventTitle(t.title, lang)}
                  <span className="block text-base font-semibold">
                    {[nameOf(t.subjectCode), whenWords(t.day, data.today, m.calendar)]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </p>
                {t.canTest && (
                  <form action={startTestAction.bind(null, t.id)}>
                    <button type="submit" className={`${sk.go} w-full`}>
                      {m.test.start}
                    </button>
                  </form>
                )}
                {t.check && <CheckButton eventId={t.id} check={t.check} m={m} sketch />}
                {t.toLearn && (
                  <Link href="/kids/home#subjects" className={`${sk.go} w-full`}>
                    <BookIcon className="h-6 w-6" /> {e.toSubject}
                  </Link>
                )}
              </div>
            ))}
          </section>
        )}

        {canChooseTest(learner) ? (
          <section aria-labelledby="choose">
            <h2 id="choose" className={sk.heading}>
              <mark>{e.choose}</mark>
            </h2>
            <ul className={sk.grid}>
              {data.subjects.map((s, i) => (
                <li key={s.code}>
                  <StickyNote index={i} href={`/kids/exams/${s.code}`}>
                    <span className={sk.noteIcon} aria-hidden="true">
                      <SubjectIcon code={s.code} className="h-full w-full" />
                    </span>
                    <strong>{s.name}</strong>
                  </StickyNote>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          // Grades 1 to 3 cannot make their own test: only what a grown-up recorded is here, else
          // one sentence and the way to Learn. The subjects are never repeated (they do nothing
          // new here).
          data.coming.length + data.carryOn.length === 0 && (
            <section className={sk.taped} data-testid="no-test">
              <p className={sk.tapedLine}>{childPageWordsFor(learner.language).noTest}</p>
              <p className={sk.choices}>
                <Link href="/kids/home#subjects" className={sk.go}>
                  {e.toSubject}
                </Link>
              </p>
            </section>
          )
        )}

        {data.done.length > 0 && (
          <section aria-labelledby="done" className="flex flex-col gap-3">
            <h2 id="done" className={sk.heading}>
              <mark>{e.done}</mark>
            </h2>
            <ul className="flex flex-col gap-3">
              {data.done.map((t) => (
                <li key={t.id}>
                  <Link href={`/kids/test/${t.id}`} className={`${sk.other} w-full`}>
                    {titleOf(t)} · {formatDay(t.day, lang)}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </SketchPage>
  );
}

export default function ExamCentrePage() {
  return (
    <Suspense fallback={<p className="p-6 text-xl">...</p>}>
      <Centre />
    </Suspense>
  );
}
