import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/app/account/dashboard/[childId]/Icon";
import { InLanguage, parentTitle } from "@/components/ParentLanguage";
import { ParentBody, ParentHead, ParentLoading, ParentPage } from "@/components/parent/ParentPage";
import { LOOK, ResultBadge, ResultCounts, ResultIcon } from "@/components/parent/ResultMark";
import { subjectLook } from "@/components/parent/subject-look";
import { Alert, SecondaryButton } from "@/components/ui";
import { getDb } from "@/db/client";
import { correctedLater } from "@/i18n/parent/evidence";
import { eventTitle } from "@/i18n/event-title";
import { htmlLang, type Language } from "@/i18n/languages";
import { parentWords } from "@/i18n/parent";
import { resultWords } from "@/i18n/parent/test-results";
import { practiceExamMessagesFor } from "@/i18n/practice-exam";
import { checkedMarks, waitingWords } from "@/i18n/waiting-answers";
import { displayTitle } from "@/components/kids/title";
import { formatDay, formatTime } from "@/dashboard/format";
import { type AnswerState, answerState, tallyOf } from "@/exams/answer-state";
import { checkedTestReport } from "@/exams/checked-answers";
import { draftThinkingMix } from "@/exams/thinking-mix";
import { avatarFor } from "@/lib/avatars";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { checkAnswerAction, deleteTestAction } from "../actions";

type Answer = NonNullable<Awaited<ReturnType<typeof checkedTestReport>>>["answers"][number];

const card = "rounded-2xl border border-[#d5e0de] bg-white shadow-xs";

/** One answer in its own box: whose it is, in small letters, and the answer itself. */
function AnswerBox({
  label,
  state,
  lang,
  children,
}: {
  label: string;
  state: AnswerState;
  lang: string | undefined;
  children: string;
}) {
  const look = LOOK[state];
  return (
    <div
      className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-xl border px-3 py-2"
      style={{ background: look.tint, borderColor: look.line }}
    >
      <span className="flex items-center gap-1.5 text-sm font-semibold text-zinc-700">
        <ResultIcon state={state} size={16} />
        {label}
      </span>
      <strong lang={lang} className="text-lg leading-snug wrap-break-word whitespace-pre-line">
        {children}
      </strong>
    </div>
  );
}

/** The child's answer and, where it was not right, the right answer beside it. */
function TappedAnswer({
  a,
  state,
  name,
  language,
  lang,
}: {
  a: Answer;
  state: AnswerState;
  name: string;
  language: Language;
  lang: string | undefined;
}) {
  const t = parentWords(language).report;
  const r = resultWords(language);
  const how = (
    <p lang={lang} className="text-base leading-relaxed text-zinc-700">
      {a.workedStep}
    </p>
  );
  return (
    <>
      <div className="flex flex-col gap-2 sm:flex-row">
        <AnswerBox label={t.answer(name)} state={state} lang={lang}>
          {a.given}
        </AnswerBox>
        {state !== "right" && (
          <AnswerBox label={r.correct} state="right" lang={lang}>
            {a.right}
          </AnswerBox>
        )}
      </div>
      {a.workedStep &&
        (state === "right" ? (
          <details>
            <summary className="flex min-h-12 cursor-pointer items-center gap-2 text-base text-zinc-700">
              <span className="underline underline-offset-4">{r.how}</span>
              <span aria-hidden="true">▾</span>
            </summary>
            {how}
          </details>
        ) : (
          <div className="flex flex-col gap-0.5 border-l-4 border-[#d5e0de] pl-3">
            <h4 className="text-sm font-semibold text-zinc-700">{r.how}</h4>
            {how}
          </div>
        ))}
    </>
  );
}

/**
 * A written answer (Stage 46): the child's answer, the marking guide (model answer and the
 * points, one mark each, in the language of the paper; an English page also has them in English)
 * and tick boxes. Ticking the points and saving gives the marks; a mark the app gave can
 * be changed the same way. The guide is open while the answer waits; else it is one tap away.
 */
function WrittenCheck({
  a,
  state,
  name,
  childId,
  testId,
  language,
  lang,
}: {
  a: Answer;
  state: AnswerState;
  language: Language;
  name: string;
  childId: string;
  testId: string;
  lang: string | undefined;
}) {
  const t = parentWords(language).report;
  const r = resultWords(language);
  const memo = a.written!;
  const ticked = new Set(
    a.pointsTicked ?? (a.markedBy === "app" && a.correct ? memo.points.map((_, i) => i) : []),
  );
  const ownPoints = memo.points.join("|") !== memo.pointsEn.join("|");
  const waiting = a.markedBy === "waiting";
  return (
    <div className="flex flex-col gap-3">
      {memo.format === "on_paper" ? (
        <p className="text-base">{t.wroteOnPaper(name)}</p>
      ) : (
        <AnswerBox label={t.answer(name)} state={state} lang={lang}>
          {a.given}
        </AnswerBox>
      )}
      <p className="text-base">
        {waiting ? (
          <strong>{t.waitingFor(memo.marks)}</strong>
        ) : (
          <>
            <strong className="text-lg">{r.marks(a.marksAwarded ?? 0, a.marks)}</strong>{" "}
            <span className="text-zinc-700">{a.markedBy === "parent" ? t.byYou : t.byApp}</span>
          </>
        )}
      </p>
      {a.nearMiss && (
        <p className="rounded-lg bg-amber-50 p-2 text-sm">
          {t.slip} <strong>{a.nearMiss}</strong>. {memo.spellingCounts ? t.slipCounts : t.slipFine}
        </p>
      )}
      <details open={waiting} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3">
        <summary className="flex min-h-12 cursor-pointer items-center gap-2 py-2 text-base font-semibold">
          <span className="min-w-0 flex-1">{r.memo}</span>
          <span aria-hidden="true">▾</span>
        </summary>
        <div className="flex flex-col gap-2 pb-3 text-base">
          <p className="whitespace-pre-line">
            {t.good} <span lang={lang}>{a.right}</span>
          </p>
          {memo.accept.length > 1 && (
            <p className="text-sm text-zinc-700">
              {t.also} <span lang={lang}>{memo.accept.slice(1).join("; ")}</span>
            </p>
          )}
          {memo.reasonNeedsFirst && <p className="text-sm text-zinc-700">{t.reason}</p>}
          <form
            action={checkAnswerAction.bind(null, childId, testId, a.index)}
            className="flex flex-col gap-2 border-t border-zinc-300 pt-3"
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
                    {/* An English page says the point in English too, where the paper is in Afrikaans. */}
                    {language === "af" ? <span lang={lang}>{memo.points[i]}</span> : point}
                    {language === "en" && ownPoints && (
                      <span lang="af" className="block text-sm text-zinc-600">
                        {memo.points[i]}
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </fieldset>
            <SecondaryButton type="submit">{waiting ? t.saveMarks : t.changeMarks}</SecondaryButton>
          </form>
        </div>
      </details>
    </div>
  );
}

export const generateMetadata = () => parentTitle((w) => w.report.title);

async function Report({
  params,
  searchParams,
}: {
  params: Promise<{ childId: string; testId: string }>;
  searchParams: Promise<{ notice?: string; show?: string }>;
}) {
  const parent = await requireParent();
  const { childId, testId } = await params;
  const language = await parentLanguage();
  const t = parentWords(language).report;
  const marks = parentWords(language).tests.marks;
  const ww = waitingWords(language);
  const rw = resultWords(language);
  const { notice, show } = await searchParams;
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
  const states = new Map(r.answers.map((a) => [a.index, answerState(a)]));
  const all = Array.from({ length: test.total }, (_, i) => states.get(i) ?? "none");
  const missed = r.answers.filter((a) => ["wrong", "partly"].includes(answerState(a)));
  const someMissed = missed.length > 0 && missed.length < r.answers.length;
  const filtered = show === "missed" && missed.length > 0;
  const shownAnswers = filtered ? missed : r.answers;
  const here = `/account/children/${child.id}/tests/${test.id}`;
  const look = subjectLook(r.subjectCode);
  // Questions in the other language than the page are read out in their own, and it says why.
  const other = r.questionLanguage !== language;
  const lang = other ? htmlLang(r.questionLanguage) : undefined;
  return (
    <InLanguage language={language}>
      <ParentHead
        title={t.title}
        avatar={avatarFor(child.avatarKey).emoji}
        under={`${name} · ${parentWords(language).grade(child.gradeNumber)}`}
        back={{ href: `/account/children/${child.id}/tests`, text: t.all(name) }}
        language={language}
        here={intelligentHome ? here : undefined}
        draft
      />
      <ParentBody>
        {notice === "checked" && <Alert kind="info">{t.checked}</Alert>}
        {notice === "bad" && <Alert kind="error">{t.bad}</Alert>}
        <section className={`${card} flex flex-col gap-4 p-4 sm:p-6`} aria-labelledby="mark">
          <div className="flex items-center gap-3">
            <span
              className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl"
              style={look.colours}
            >
              <Icon name={look.icon} size={30} />
            </span>
            <div className="min-w-0">
              <h2 id="mark" className="text-xl leading-tight font-bold sm:text-2xl">
                {exam
                  ? x.name(exam)
                  : test.eventTitle
                    ? eventTitle(test.eventTitle, language)
                    : test.subjectName}
              </h2>
              <p className="text-base text-zinc-700">
                {/* A test with no name of its own goes by its subject: not said twice. */}
                {(exam || test.eventTitle) && `${test.subjectName} · `}
                {test.blueprintTitle &&
                  `${t.shaped(test.blueprintTitle).replace(/^ · /, "")} · `}{" "}
                {formatDay(test.startedAt, new Date(), language)} {formatTime(test.startedAt)}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-brand-teal-dark font-(family-name:--font-display) text-4xl leading-tight font-bold sm:text-5xl">
              {test.completed
                ? checkedMarks(
                    language,
                    marks,
                    test.marksAwarded,
                    test.marksChecked,
                    waiting.length,
                  )
                : t.notFinished(r.answers.length, test.total)}
            </p>
            <p className="text-lg">
              <ResultCounts
                tally={tallyOf([...states.values()], test.total)}
                language={language}
                size={26}
              />
            </p>
          </div>
          {test.completed && waiting.length > 0 && (
            <p
              className="flex items-start gap-2 rounded-xl border px-3 py-2 text-base font-semibold"
              style={{
                background: LOOK.waiting.tint,
                borderColor: LOOK.waiting.line,
                color: LOOK.waiting.ink,
              }}
            >
              <ResultIcon state="waiting" />
              {t.waiting(
                waiting.length,
                waiting.reduce((s, a) => s + a.marks, 0),
              )}
            </p>
          )}
          <nav aria-labelledby="glance" className="flex flex-col gap-2" data-testid="glance">
            <h3 id="glance" className="text-base font-bold">
              {rw.glance}
            </h3>
            <ol className="-mx-1 flex flex-wrap gap-1">
              {all.map((state, i) => (
                <li key={i}>
                  {states.has(i) ? (
                    <a
                      href={filtered ? `${here}#answer-${i + 1}` : `#answer-${i + 1}`}
                      className="flex min-h-14 w-12 flex-col items-center justify-center gap-0.5 rounded-xl border border-transparent text-sm font-semibold text-zinc-700 hover:border-[#a9bdba] hover:bg-[#f2f7f5]"
                    >
                      <span className="sr-only">{rw.question(i + 1, rw.state[state])}</span>
                      <ResultIcon state={state} size={28} />
                      <span aria-hidden="true">{i + 1}</span>
                    </a>
                  ) : (
                    <span className="flex min-h-14 w-12 flex-col items-center justify-center gap-0.5 text-sm font-semibold text-zinc-600">
                      <span className="sr-only">{rw.question(i + 1, rw.state[state])}</span>
                      <ResultIcon state={state} size={28} />
                      <span aria-hidden="true">{i + 1}</span>
                    </span>
                  )}
                </li>
              ))}
            </ol>
            <p className="text-sm text-zinc-700">{rw.tapOne}</p>
            {/* A plain link to the same page, so it works without JavaScript too. */}
            {someMissed && (
              <Link
                href={filtered ? `${here}#answers` : `${here}?show=missed#answers`}
                className="border-brand-teal text-brand-teal flex min-h-12 items-center justify-center rounded-xl border bg-white px-4 py-2 text-center text-base font-semibold sm:self-start"
              >
                {filtered ? rw.showAll : rw.onlyMissed}
              </Link>
            )}
          </nav>
          <div className="flex flex-col gap-2 border-t border-zinc-200 pt-4 text-sm text-zinc-700">
            <p className="text-base">
              {test.minutesTaken !== null
                ? t.taken(test.minutesTaken, test.minutes)
                : t.suggested(test.minutes)}
            </p>
            <p>{t.guide}</p>
            {/* LE4.09, LE4.17: an honest word when the bank had too few new questions left. */}
            {intelligentHome && r.metBefore > 0 && (
              <p data-testid="met-before">{t.metBefore(r.metBefore, name)}</p>
            )}
            {r.corrected.length > 0 && (
              <p data-testid="corrected-later">{correctedLater(r.corrected.length, language)}</p>
            )}
          </div>
        </section>

        {exam && (
          <section
            className={`${card} flex flex-col gap-2 p-4 text-base`}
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
          <ul className="grid gap-3 md:grid-cols-2">
            {r.perTopic.map((p) => {
              const mine = r.answers.filter((a) => a.topicId === p.id).map(answerState);
              return (
                <li key={p.id} className={`${card} flex flex-col gap-2 p-4 text-base`}>
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="min-w-0 leading-snug font-bold wrap-break-word">
                      {displayTitle(p.title)}
                    </h3>
                    <strong className="text-brand-teal-dark shrink-0 text-lg leading-tight">
                      {checkedMarks(language, marks, p.marksAwarded, p.marksChecked, p.waiting)}
                    </strong>
                  </div>
                  <span aria-hidden="true" className="flex flex-wrap gap-1">
                    {mine.map((state, i) => (
                      <ResultIcon key={i} state={state} size={20} />
                    ))}
                  </span>
                  <ResultCounts
                    tally={tallyOf(mine, p.questions)}
                    language={language}
                    size={null}
                  />
                </li>
              );
            })}
          </ul>
        </section>

        {test.completed && waiting.length > 0 && (
          <section className={`${card} flex flex-col gap-2 p-4`} aria-labelledby="to-check">
            <h2 id="to-check" className="text-xl font-bold">
              {t.toCheck}
            </h2>
            <ul className="list-disc pl-5 text-base">
              {waiting.map((a) => (
                <li key={a.index}>
                  <a
                    href={`#answer-${a.index + 1}`}
                    className="inline-flex min-h-12 items-center text-blue-700 underline"
                  >
                    {t.question(a.index + 1)}
                  </a>
                  : {a.prompt}
                </li>
              ))}
            </ul>
          </section>
        )}

        {test.completed && r.workOnNext.length + r.notKnownYet.length > 0 && (
          <section className={`${card} flex flex-col gap-2 p-4`} aria-labelledby="work-on">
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
          <section className={`${card} flex flex-col gap-2 p-4`} aria-labelledby="mix-ups">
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
          <section className={`${card} flex flex-col gap-2 p-4`} aria-labelledby="not-in-test">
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

        <section className="flex flex-col gap-3" aria-labelledby="answers">
          <div className="flex flex-wrap items-center justify-between gap-x-6">
            <h2 id="answers" className="scroll-mt-4 text-xl font-bold">
              {t.every}
            </h2>
            {someMissed && (
              <Link
                href={filtered ? `${here}#answers` : `${here}?show=missed#answers`}
                className="flex min-h-12 items-center text-base font-semibold text-blue-700 underline underline-offset-4"
              >
                {filtered ? rw.showAll : rw.onlyMissed}
              </Link>
            )}
          </div>
          {filtered && <p className="text-base">{rw.onlyMissedOn}</p>}
          {other && (
            <p className="text-base text-zinc-700" data-testid="question-language">
              {rw.questionsIn(name, /^(ENG|AFR)/.test(r.subjectCode))}
            </p>
          )}
          <ol className="flex flex-col gap-3">
            {shownAnswers.map((a) => {
              const state = answerState(a);
              const own = { a, state, name, language, lang };
              return (
                <li
                  key={a.index}
                  id={`answer-${a.index + 1}`}
                  data-result={a.markedBy === "waiting" ? "waiting" : a.correct ? "right" : "wrong"}
                  data-state={state}
                  className={`${card} flex scroll-mt-4 flex-col gap-3 border-l-8 p-4 text-base sm:px-5`}
                  style={{ borderLeftColor: LOOK[state].ink }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-zinc-700">
                      {t.question(a.index + 1)}
                    </h3>
                    <ResultBadge state={state} language={language} />
                  </div>
                  <p lang={lang} className="text-lg leading-snug font-semibold">
                    {a.prompt}
                  </p>
                  {a.written && test.completed ? (
                    <WrittenCheck {...own} childId={child.id} testId={test.id} />
                  ) : (
                    <TappedAnswer {...own} />
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        <form action={deleteTestAction.bind(null, child.id, test.id)}>
          <SecondaryButton type="submit">{t.delete}</SecondaryButton>
        </form>
      </ParentBody>
    </InLanguage>
  );
}

export default function TestReportPage({
  params,
  searchParams,
}: PageProps<"/account/children/[childId]/tests/[testId]">) {
  return (
    <ParentPage>
      <Suspense fallback={<ParentLoading />}>
        <Report params={params} searchParams={searchParams} />
      </Suspense>
    </ParentPage>
  );
}
