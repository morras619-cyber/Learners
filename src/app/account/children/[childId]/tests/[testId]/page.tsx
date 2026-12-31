import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { InLanguage, ParentText, parentTitle } from "@/components/ParentLanguage";
import { Alert, Page, SecondaryButton } from "@/components/ui";
import { getDb } from "@/db/client";
import { correctedLater } from "@/i18n/parent/evidence";
import type { Language } from "@/i18n/languages";
import { parentWords } from "@/i18n/parent";
import { practiceExamMessagesFor } from "@/i18n/practice-exam";
import { checkedMarks, waitingWords } from "@/i18n/waiting-answers";
import { formatDay, formatTime } from "@/dashboard/format";
import { checkedTestReport } from "@/exams/checked-answers";
import { draftThinkingMix } from "@/exams/thinking-mix";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { checkAnswerAction, deleteTestAction } from "../actions";

type Answer = NonNullable<Awaited<ReturnType<typeof checkedTestReport>>>["answers"][number];

/**
 * A written answer (Stage 46): the child's answer, the marking guide (model answer and the
 * points, one mark each, in English; the Afrikaans under it where there is one) and tick boxes. Ticking the points and
 * saving gives the marks; a mark the app gave can be changed the same way.
 */
function WrittenCheck({
  a,
  name,
  childId,
  testId,
  language,
}: {
  a: Answer;
  language: Language;
  name: string;
  childId: string;
  testId: string;
}) {
  const t = parentWords(language).report;
  const memo = a.written!;
  const ticked = new Set(
    a.pointsTicked ?? (a.markedBy === "app" && a.correct ? memo.points.map((_, i) => i) : []),
  );
  const ownPoints = memo.points.join("|") !== memo.pointsEn.join("|");
  return (
    <div className="flex flex-col gap-2">
      <p className="whitespace-pre-line">
        {memo.format === "on_paper" ? (
          t.wroteOnPaper(name)
        ) : (
          <>
            {t.answer(name)} <strong>{a.given}</strong>
          </>
        )}
      </p>
      <p>
        {a.markedBy === "waiting" ? (
          <strong>{t.waitingFor(memo.marks)}</strong>
        ) : (
          <>
            <strong>{t.outOf(a.marksAwarded, a.marks)}</strong>{" "}
            {a.markedBy === "parent" ? t.byYou : t.byApp}
          </>
        )}
      </p>
      {a.nearMiss && (
        <p className="rounded bg-amber-50 p-2 text-sm">
          {t.slip} <strong>{a.nearMiss}</strong>. {memo.spellingCounts ? t.slipCounts : t.slipFine}
        </p>
      )}
      <div className="rounded-lg bg-zinc-50 p-3 text-base">
        <p className="font-semibold">{t.memo}</p>
        <p className="whitespace-pre-line">
          {t.good} {a.right}
        </p>
        {memo.accept.length > 1 && (
          <p className="text-sm text-zinc-700">
            {t.also} {memo.accept.slice(1).join("; ")}
          </p>
        )}
        {memo.reasonNeedsFirst && <p className="text-sm text-zinc-700">{t.reason}</p>}
      </div>
      <form
        action={checkAnswerAction.bind(null, childId, testId, a.index)}
        className="flex flex-col gap-1"
      >
        <fieldset className="flex flex-col gap-1">
          <legend className="font-semibold">{t.tick(name)}</legend>
          {memo.pointsEn.map((point, i) => (
            <label key={i} className="flex min-h-12 items-center gap-3 text-base">
              <input
                type="checkbox"
                name="point"
                value={i}
                defaultChecked={ticked.has(i)}
                className="h-6 w-6 shrink-0"
              />
              <span>
                {ownPoints && language === "af" ? <span lang="en-ZA">{point}</span> : point}
                {ownPoints && (
                  <span lang="af" className="block text-sm text-zinc-600">
                    {memo.points[i]}
                  </span>
                )}
              </span>
            </label>
          ))}
        </fieldset>
        <SecondaryButton type="submit">
          {a.markedBy === "waiting" ? t.saveMarks : t.changeMarks}
        </SecondaryButton>
      </form>
    </div>
  );
}

export const generateMetadata = () => parentTitle((w) => w.report.title);

async function Report({
  params,
  searchParams,
}: {
  params: Promise<{ childId: string; testId: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const parent = await requireParent();
  const { childId, testId } = await params;
  const language = await parentLanguage();
  const t = parentWords(language).report;
  const marks = parentWords(language).tests.marks;
  const ww = waitingWords(language);
  const { notice } = await searchParams;
  // Only this parent's own children and their tests; anything else is "not found".
  const r = await checkedTestReport(getDb(), parent.userId, childId, testId, {
    language,
    allowDraftContent: getConfig().allowDraftContent,
  }).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  if (!r) notFound();
  const { child, test, exam } = r;
  const x = practiceExamMessagesFor(language);
  const { intelligentHome, allowDraftContent } = getConfig();
  const paperMarks = r.asked.reduce((s, a) => s + a.marks, 0);
  // LE4.07: draft thinking levels, only for a practice exam and only where drafts may be shown.
  const thinking =
    exam && intelligentHome && allowDraftContent
      ? await draftThinkingMix(getDb(), r.blueprintId, r.asked)
      : null;
  const name = child.nickname;
  const waiting = r.answers.filter((a) => a.markedBy === "waiting");
  return (
    <InLanguage language={language}>
      <PrototypeBanner language={language} />
      {notice === "checked" && <Alert kind="info">{t.checked}</Alert>}
      {notice === "bad" && <Alert kind="error">{t.bad}</Alert>}
      <section className="flex flex-col gap-1" aria-labelledby="mark">
        <h2 id="mark" className="text-xl font-bold">
          {exam ? x.name(exam.term) : (test.eventTitle ?? test.subjectName)} ·{" "}
          {formatDay(test.startedAt, new Date(), language)} {formatTime(test.startedAt)}
        </h2>
        <p className="text-base">
          {test.subjectName}
          {test.blueprintTitle && t.shaped(test.blueprintTitle)}
        </p>
        <p className="text-2xl font-bold">
          {test.completed
            ? checkedMarks(language, marks, test.marksAwarded, test.marksChecked, waiting.length)
            : t.notFinished(r.answers.length, test.total)}
        </p>
        {test.completed && waiting.length > 0 && (
          <p className="text-base font-semibold">
            {t.waiting(
              waiting.length,
              waiting.reduce((s, a) => s + a.marks, 0),
            )}
          </p>
        )}
        <p className="text-base">
          {test.minutesTaken !== null
            ? t.taken(test.minutesTaken, test.minutes)
            : t.suggested(test.minutes)}
        </p>
        <p className="text-sm text-zinc-700">{t.guide}</p>
        {/* LE4.09, LE4.17: an honest word when the bank had too few new questions left. */}
        {getConfig().intelligentHome && r.metBefore > 0 && (
          <p className="text-sm text-zinc-700" data-testid="met-before">
            {t.metBefore(r.metBefore, name)}
          </p>
        )}
        {r.corrected.length > 0 && (
          <p className="text-sm text-zinc-700" data-testid="corrected-later">
            {correctedLater(r.corrected.length, language)}
          </p>
        )}
      </section>

      {exam && (
        <section
          className="flex flex-col gap-2 text-base"
          aria-labelledby="this-exam"
          data-testid="exam-report"
        >
          <h2 id="this-exam" className="text-xl font-bold">
            {x.parent.about}
          </h2>
          <p>
            {x.covers(exam.covers)}.{" "}
            {exam.notAsked.length + r.missingTopics.length > 0 && x.notEveryTopic}{" "}
            {exam.schoolMarks > paperMarks && x.parent.shorter(paperMarks, exam.schoolMarks)}
          </p>
          <p>
            {x.parent.notTheSchools} {x.parent.notCompared}
          </p>
          {exam.notAsked.length > 0 && (
            <div data-testid="not-asked">
              <p>{x.parent.notAsked}</p>
              <ul className="list-disc pl-5">
                {exam.notAsked.map((title) => (
                  <li key={title}>{title}</li>
                ))}
              </ul>
            </div>
          )}
          {exam.leftOut && <p>{x.parent.leftOut}</p>}
          {exam.otherTermSections.length > 0 && (
            <p>
              {x.parent.otherTerms} {exam.otherTermSections.join("; ")}.
            </p>
          )}
          {exam.missingSections.length > 0 && (
            <p>
              {x.parent.missing} {exam.missingSections.join("; ")}.
            </p>
          )}
          {exam.sections.length > 1 && (
            <>
              <h3 className="font-bold">{x.parent.sections}</h3>
              <ul className="list-disc pl-5">
                {exam.sections.map((s) => (
                  <li key={s.title}>
                    {s.title} {x.parent.ofSchool(s.schoolMarks)}:{" "}
                    <strong>
                      {checkedMarks(language, marks, s.marksAwarded, s.marksChecked, s.waiting)}
                    </strong>
                    {test.completed && s.waiting > 0 && ` · ${ww.waiting(s.waiting)}`}
                  </li>
                ))}
              </ul>
            </>
          )}
          {thinking && (
            <div data-testid="thinking-mix" className="flex flex-col gap-1">
              <h3 className="font-bold">{x.parent.thinking}</h3>
              <ul className="list-disc pl-5">
                {thinking.levels.map((l) => (
                  <li key={l.label.en}>
                    {l.label[language]}: {x.parent.wanted(l.marks, thinking.total, l.wantedMarks)}
                  </li>
                ))}
                {thinking.notPlaced > 0 && (
                  <li>{x.parent.notPlaced(thinking.notPlaced, thinking.total)}</li>
                )}
              </ul>
              <p className="text-sm text-zinc-700">{x.parent.thinkingNote}</p>
            </div>
          )}
        </section>
      )}

      <section className="flex flex-col gap-2" aria-labelledby="per-topic">
        <h2 id="per-topic" className="text-xl font-bold">
          {t.perTopic}
        </h2>
        <ul className="flex flex-col gap-2">
          {r.perTopic.map((p) => (
            <li key={p.id} className="rounded-lg border-2 border-zinc-300 p-3 text-base">
              {p.title}:{" "}
              <strong>
                {checkedMarks(language, marks, p.marksAwarded, p.marksChecked, p.waiting)}
              </strong>
              {test.completed && p.waiting > 0 && ` · ${ww.waiting(p.waiting)}`}
              {p.answered < p.questions && t.notAnswered(p.questions - p.answered)}
            </li>
          ))}
        </ul>
      </section>

      {test.completed && waiting.length > 0 && (
        <section className="flex flex-col gap-2" aria-labelledby="to-check">
          <h2 id="to-check" className="text-xl font-bold">
            {t.toCheck}
          </h2>
          <ul className="list-disc pl-5 text-base">
            {waiting.map((a) => (
              <li key={a.index}>
                <a href={`#answer-${a.index + 1}`} className="text-blue-700 underline">
                  {t.question(a.index + 1)}
                </a>
                : {a.prompt}
              </li>
            ))}
          </ul>
        </section>
      )}

      {test.completed && r.workOnNext.length + r.notKnownYet.length > 0 && (
        <section className="flex flex-col gap-2" aria-labelledby="work-on">
          <h2 id="work-on" className="text-xl font-bold">
            {t.next}
          </h2>
          {r.workOnNext.length > 0 && (
            <>
              <ul className="list-disc pl-5 text-base">
                {r.workOnNext.map((p) => (
                  <li key={p.id}>{p.title}</li>
                ))}
              </ul>
              <p className="text-sm text-zinc-700">
                {t.nextNote(name)} {ww.restsOn}
              </p>
            </>
          )}
          {r.notKnownYet.length > 0 && (
            <p className="text-base" data-testid="not-known-yet">
              {ww.notKnown(r.notKnownYet.map((p) => p.title).join("; "))}
            </p>
          )}
        </section>
      )}

      {r.mixUps.length > 0 && (
        <section className="flex flex-col gap-2" aria-labelledby="mix-ups">
          <h2 id="mix-ups" className="text-xl font-bold">
            {t.mistakes}
          </h2>
          <ul className="list-disc pl-5 text-base">
            {r.mixUps.map((x) => (
              <li key={x.text}>
                {x.text}
                {x.count > 1 && t.times(x.count)}
              </li>
            ))}
          </ul>
        </section>
      )}

      {r.onPaper.length + r.missingTopics.length + r.partsNotAsked.length > 0 && (
        <section className="flex flex-col gap-2" aria-labelledby="not-in-test">
          <h2 id="not-in-test" className="text-xl font-bold">
            {t.notIn}
          </h2>
          {r.onPaper.length > 0 && (
            <>
              <p className="text-base">{r.exam ? x.parent.onPaper : t.onPaper}</p>
              <ul className="list-disc pl-5 text-base">
                {r.onPaper.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </>
          )}
          {r.missingTopics.length > 0 && (
            <>
              <p className="text-base">{exam ? x.parent.missingTopics : t.noQuestions}</p>
              <ul className="list-disc pl-5 text-base">
                {r.missingTopics.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </>
          )}
          {r.partsNotAsked.length > 0 && (
            <>
              <p className="text-base">{t.partsNotAsked}</p>
              <ul className="list-disc pl-5 text-base">
                {r.partsNotAsked.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      <section className="flex flex-col gap-2" aria-labelledby="answers">
        <h2 id="answers" className="text-xl font-bold">
          {t.every}
        </h2>
        <ol className="flex flex-col gap-2">
          {r.answers.map((a) => (
            <li
              key={a.index}
              id={`answer-${a.index + 1}`}
              data-result={a.markedBy === "waiting" ? "waiting" : a.correct ? "right" : "wrong"}
              className="rounded-lg border-2 border-zinc-300 p-3 text-base"
            >
              <p className="font-semibold">
                {a.index + 1}. {a.prompt}
              </p>
              {a.written && test.completed ? (
                <WrittenCheck
                  a={a}
                  name={name}
                  childId={child.id}
                  testId={test.id}
                  language={language}
                />
              ) : (
                <>
                  <p className="whitespace-pre-line">
                    {t.answer(name)} {a.given} · {a.correct ? t.right : t.rightAnswer(a.right)}
                  </p>
                  <p className="text-sm text-zinc-700">{a.workedStep}</p>
                </>
              )}
            </li>
          ))}
        </ol>
      </section>

      <form action={deleteTestAction.bind(null, child.id, test.id)}>
        <SecondaryButton type="submit">{t.delete}</SecondaryButton>
      </form>
      <Link
        href={`/account/children/${child.id}/tests`}
        className="min-h-12 text-blue-700 underline"
      >
        {t.all(name)}
      </Link>
    </InLanguage>
  );
}

export default function TestReportPage({
  params,
  searchParams,
}: PageProps<"/account/children/[childId]/tests/[testId]">) {
  return (
    <Page title={<ParentText of={(w) => w.report.title} />}>
      <Suspense fallback={<p>Loading...</p>}>
        <Report params={params} searchParams={searchParams} />
      </Suspense>
    </Page>
  );
}
