import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense, type ComponentProps, type ReactNode } from "react";
import { eventTitle } from "@/i18n/event-title";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Buddy } from "@/components/kids/Buddy";
import { Check } from "@/components/kids/icons";
import {
  ActivityHeader,
  BTN_PRIMARY,
  BTN_QUIET,
  FinishCard,
  FractionText,
  HelperBubble,
  SOFT_SHADOW,
} from "@/components/kids/ui";
import { CalmSketchLook } from "@/components/sketch/QuestionLook";
import { SketchPage } from "@/components/sketch/SketchPage";
import { ModeTag, SketchActivityTop, SketchFinish } from "@/components/sketch/Teaching";
import mint from "@/components/kids/mint.module.css";
import sk from "@/components/sketch/sketch.module.css";
import { childTopicName } from "@/lib/topic-name";
import { learnerOptions, topicTitles } from "@/curriculum/browse";
import { getLearnerDb } from "@/db/learner-db";
import { canChooseTest } from "@/exams/centre";
import { topicsAfterTest } from "@/exams/after-test";
import { repeatedInTests } from "@/exams/own-work";
import { checkedTestResult } from "@/exams/checked-answers";
import { testView } from "@/exams/practice-test";
import { checkSkips, openTestToday, testScreen } from "@/exams/where-are-we";
import { restingMessagesFor } from "@/i18n/resting";
import { messagesFor, type Messages } from "@/i18n";
import { afterTestMessagesFor } from "@/i18n/after-test";
import { examCentreMessagesFor } from "@/i18n/exam-centre";
import { practiceExamMessagesFor } from "@/i18n/practice-exam";
import { homeMessagesFor } from "@/i18n/home";
import { subjectInvitation } from "@/learning/planner/home";
import { underHalf } from "@/learning/went";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { testLengthLine } from "@/i18n/test-length";
import { freshTest } from "@/practice/no-repeats";
import { requireChild } from "@/lib/child-session";
import { buddyOf, rewardsHidden } from "@/lib/calm-rewards";
import { getConfig } from "@/lib/config";
import { gradeGroup } from "@/lib/grade-group";
import { XP_DAILY_CAP } from "@/practice/xp";
import { KidsPage } from "../../KidsPage";
import { anotherChosenTestAction } from "../../exams/actions";
import { startTestAction } from "../actions";
import { GentleClock } from "./GentleClock";
import { TestQuestion } from "./TestQuestion";

export const metadata: Metadata = { title: "Practice test - Wraggies" };

type Result = NonNullable<Awaited<ReturnType<typeof checkedTestResult>>>;

/** Marks still waiting for a grown-up to check (Stage 46). */
const waitingMarks = (r: Result) =>
  r.answers.reduce((s, a) => s + (a.markedBy === "waiting" ? a.marks : 0), 0);

/**
 * "31 out of 40" in marks, and last time's mark said gently (never "down", never a percentage).
 * Marks still waiting for a grown-up are said separately, not counted as wrong.
 */
function ResultLines({ r, m }: { r: Result; m: Messages }) {
  const lines: string[] = [];
  const waiting = waitingMarks(r);
  if (waiting > 0) lines.push(m.test.waitingMarks(waiting));
  if (r.previous && waiting === 0) {
    lines.push(
      r.previous.marksTotal === r.marksTotal && r.marksAwarded > r.previous.marksAwarded
        ? m.test.upFrom(r.previous.marksAwarded)
        : m.test.lastTime(r.previous.marksAwarded, r.previous.marksTotal),
    );
  }
  if (r.xpEarned === 0 && !rewardsHidden()) lines.push(m.kids.dailyCapReached(XP_DAILY_CAP));
  return lines;
}

/** The end card in either look. The new experience shows no XP (LE1.09). */
function Finish({
  sketch,
  earnedLabel,
  xpEarned,
  ...card
}: ComponentProps<typeof FinishCard> & { sketch: boolean }) {
  return sketch ? (
    <div className={mint.finish}>
      <SketchFinish {...card} />
    </div>
  ) : (
    <FinishCard {...card} earnedLabel={earnedLabel} xpEarned={xpEarned} />
  );
}

/** One small mark per question, then every answer behind one tap (walk 3: 605 words at once). */
function FoldedReview({ r, m, open }: { r: Result; m: Messages; open: string }) {
  return (
    <details className="w-full text-left" data-testid="answers-folded">
      <summary className={`${sk.other} w-full cursor-pointer list-none flex-col`}>
        <span>{open}</span>
        <span className="flex flex-wrap justify-center gap-1.5 py-1" aria-hidden>
          {r.answers.map((a) => {
            const waiting = a.markedBy === "waiting";
            return (
              <span
                key={a.index}
                className={`flex h-6 w-6 items-center justify-center rounded-full border-2 text-sm font-extrabold ${mint.mark}`}
                data-sign={waiting ? "waiting" : a.correct ? "right" : "wrong"}
              >
                {waiting ? "?" : a.correct ? <Check className="h-4 w-4" /> : a.index + 1}
              </span>
            );
          })}
        </span>
      </summary>
      <div className="mt-4">
        <Review r={r} m={m} sketch />
      </div>
    </details>
  );
}

function Review({ r, m, sketch = false }: { r: Result; m: Messages; sketch?: boolean }) {
  return (
    <section className="flex w-full flex-col gap-3 text-left" aria-labelledby="your-answers">
      <h2
        id="your-answers"
        className={`text-2xl ${sketch ? mint.name : "font-extrabold text-[#1b2540]"}`}
      >
        {m.test.yourAnswers}
      </h2>
      <ol className="flex flex-col gap-3">
        {r.answers.map((a) => {
          const waiting = a.markedBy === "waiting";
          const state = waiting ? "waiting" : a.correct ? "right" : "wrong";
          const ring = waiting
            ? "ring-amber-400"
            : a.correct
              ? "ring-green-500"
              : "ring-brand-coral";
          const dot = waiting ? "bg-amber-500" : a.correct ? "bg-green-500" : "bg-brand-coral";
          return (
            <li
              key={a.index}
              data-result={state}
              className={`p-4 text-xl ${sketch ? mint.result : `rounded-[24px] bg-white text-zinc-900 ring-2 ${SOFT_SHADOW} ${ring}`}`}
            >
              <p className="flex items-start gap-2 font-extrabold">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center ${sketch ? mint.sign : `rounded-full text-white ${dot}`}`}
                  data-sign={state}
                  aria-hidden
                >
                  {waiting ? "?" : a.correct ? <Check className="h-5 w-5" /> : "!"}
                </span>
                <span>
                  {a.index + 1}. <FractionText text={a.prompt} />
                </span>
              </p>
              {a.written ? (
                <>
                  {a.written.format === "on_paper" ? (
                    <p className="mt-2">{m.test.writtenOnPaper}</p>
                  ) : (
                    <p className="mt-2 whitespace-pre-line">
                      {m.test.youWrote} <strong>{a.given}</strong>
                    </p>
                  )}
                  <p className="mt-1 font-semibold">
                    {waiting
                      ? m.test.waiting
                      : m.test.marksGot(a.marksAwarded ?? 0, a.marks) +
                        (a.markedBy === "parent" ? ` (${m.test.checkedByGrownUp})` : "")}
                  </p>
                  {(!a.correct || waiting) && (
                    <p className="mt-1 whitespace-pre-line">
                      {m.test.goodAnswer} <strong>{a.right}</strong>
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p className="mt-2">
                    {m.test.youSaid} <strong>{a.given}</strong>
                  </p>
                  {!a.correct && (
                    <p className="mt-1">
                      {m.test.rightAnswer} <strong>{a.right}</strong>
                    </p>
                  )}
                  <p className={`mt-2 text-lg ${sketch ? "" : "text-zinc-700"}`}>{a.workedStep}</p>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

async function Test({ params }: { params: Promise<{ testId: string }> }) {
  const { learner, deviceId } = await requireChild();
  const { testId } = await params;
  const db = getLearnerDb();
  // #95: a "Where are we?" check begun before never asks a skill that rests or was stopped today.
  const { allowDraftContent } = getConfig();
  const taken = await openTestToday(db, learner, testId, { allowDraftContent });
  // No question twice in one test.
  await freshTest(db, learner.id, testId);
  // The screen number before the question: if a question is taken out in between, the answer comes
  // with the old number and is refused, never marked against another question.
  const screen = await testScreen(db, learner.id, testId);
  // Only this child's own tests; anything else is "not found".
  const view = await testView(db, learner.id, testId);
  // Nothing answered and nothing left to ask in it: it was taken away, so back to the calendar.
  if (!view && taken === "ended") redirect("/kids/calendar");
  if (!view) notFound();
  const m = messagesFor(learner.language);
  const language = toLanguage(learner.language);
  const buddy = buddyOf(learner);
  // The calm Sketchbook look with the intelligent homepage switch (FD-0077, LE4.19): a formal
  // sitting stays calm and structured, the buddy still and neutral beside each question, with
  // no hints and nothing that changes with the answer. Looks only: the questions, the gentle
  // clock, what is sent and how it is marked are the same.
  const sketch = getConfig().intelligentHome;
  // A test chosen in the Exam Centre goes back there; every other test to the calendar.
  const centre = sketch && !view.onCalendar;
  // LE4.02: a practice exam says so, and which part of the paper this question stands in.
  const x = practiceExamMessagesFor(learner.language);
  const name = view.exam
    ? x.name(view.exam)
    : ((view.title && eventTitle(view.title, language)) ?? m.test.title);
  const backHref = centre ? "/kids/exams" : "/kids/calendar";
  const primary = sketch ? sk.go : BTN_PRIMARY;
  const quiet = sketch ? `${sk.other} w-full` : BTN_QUIET;
  const frame = (children: ReactNode) =>
    sketch ? (
      <SketchPage calm grades={gradeGroup(learner.gradeNumber)}>
        <CalmSketchLook teacher={<Buddy {...buddy} size="xs" />} tone="alone">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">{children}</div>
        </CalmSketchLook>
      </SketchPage>
    ) : (
      <KidsPage compact>{children}</KidsPage>
    );
  const asking = !view.completed && !!view.current;
  // Every practice test: the test shape and questions are not teacher-reviewed yet.
  const banner = (
    <div className={sketch ? mint.notice : "contents"}>
      <PrototypeBanner language={language} />
    </div>
  );
  const header = (
    <>
      {sketch && banner}
      {sketch ? (
        <SketchActivityTop
          closeHref={backHref}
          closeLabel={m.kids.close}
          subjectName={name}
          subjectCode={view.subjectCode ?? undefined}
          progress={asking ? m.kids.questionOf(view.index + 1, view.total) : undefined}
        >
          {asking && (
            <ModeTag tone="alone" testId="step-kind" mode={view.kind}>
              {view.kind === "check" ? m.test.checkTitle : view.exam ? x.heading : m.test.title}
            </ModeTag>
          )}
        </SketchActivityTop>
      ) : (
        <ActivityHeader
          subject={name}
          subjectCode={view.subjectCode}
          closeHref="/kids/calendar"
          closeLabel={m.kids.close}
        />
      )}
      {!sketch && banner}
    </>
  );

  if (!view.completed && view.current) {
    const intro =
      view.kind === "check" ? m.test.checkIntro : view.exam ? x.noHints : m.test.noHints;
    // The true number, before the first answer (a check is not called a test).
    const length = view.kind === "check" ? "" : testLengthLine(learner.language, view.total);
    // Stage 47: the "Where are we?" check has no clock.
    const clock = view.kind !== "check" && (
      <GentleClock
        startedAt={view.startedAt.toISOString()}
        minutes={view.minutes}
        language={learner.language}
        quiet={sketch}
      />
    );
    return frame(
      <div lang={htmlLang(learner.language)} className="contents">
        {header}
        <h1 className="sr-only">{sketch ? name : m.test.title}</h1>
        {sketch ? (
          <>
            {view.index === 0 && (
              <p className="text-lg font-bold">{length ? `${length} ${intro}` : intro}</p>
            )}
            {view.exam?.section && view.exam.marks !== null && (
              <p className="text-lg font-bold" data-testid="exam-section">
                {/* A written question says its own marks, beside the answer. */}
                {view.exam.section}
                {!view.current.written && ` · ${x.marks(view.exam.marks)}`}
              </p>
            )}
          </>
        ) : (
          view.index === 0 && <HelperBubble>{length ? `${length} ${intro}` : intro}</HelperBubble>
        )}
        {!sketch && clock}
        <TestQuestion
          key={`${view.index}-${screen}`}
          testId={view.id}
          index={view.index}
          screen={screen}
          total={view.total}
          type={view.current.type}
          prompt={view.current.prompt}
          tap={view.current.tap}
          written={view.current.written}
          choices={view.current.choices}
          visual={view.current.visual}
          language={learner.language}
          grade={learner.gradeNumber}
        />
        {/* Calm: the time is there for who looks for it, after the answers. */}
        {sketch && clock}
      </div>,
    );
  }

  const r = await checkedTestResult(db, learner.id, testId);
  if (!r) notFound();
  if (r.kind === "check") {
    // Stage 47: no score for the "Where are we?" check; it only shapes the study plan.
    return frame(
      <div lang={htmlLang(learner.language)} className="contents">
        {header}
        <Finish
          sketch={sketch}
          title={m.test.checkTitle}
          heading={m.test.checkDone}
          lines={[
            m.test.checkNext,
            ...((await checkSkips(db, learner, testId, { allowDraftContent }))
              ? [restingMessagesFor(learner.language).skipped]
              : []),
            ...(r.xpEarned === 0 && !sketch ? [m.kids.dailyCapReached(XP_DAILY_CAP)] : []),
          ]}
          earnedLabel={m.kids.youEarned}
          xpEarned={r.xpEarned}
          buddy={<Buddy {...buddy} mood="happy" size="md" />}
        >
          {null}
        </Finish>
        {/* LE5.02: with the switch on, today's session is in My Calendar, so one way there. */}
        {!sketch && (
          <Link href="/kids/study" className={primary}>
            {m.study.title}
          </Link>
        )}
        <Link href="/kids/calendar" className={sketch ? primary : quiet}>
          {m.calendar.open}
        </Link>
      </div>,
    );
  }
  // LE4, one Brain: what the planner says may come next in this subject, as an offer: first on a
  // topic where not every answer was right yet, if the planner offers one (never on a rest).
  // Nothing here says what the child can or cannot do.
  const e = examCentreMessagesFor(learner.language);
  const w = afterTestMessagesFor(learner.language);
  const went = topicsAfterTest(r.answers);
  const next = sketch
    ? await subjectInvitation(
        db,
        deviceId,
        learner,
        r.subjectCode,
        homeMessagesFor(learner.language),
        { allowDraftContent, topicIds: r.topicIds, notYetIds: went.notYet },
      )
    : null;
  const [titles, met] = sketch
    ? await Promise.all([
        topicTitles(db, r.topicIds, learnerOptions(learner, allowDraftContent)),
        repeatedInTests(db, learner.id, [r.id]).then((x) => x.get(r.id)!.size),
      ])
    : [new Map<string, string>(), 0];
  const names = (ids: string[]) =>
    ids.flatMap((id) => childTopicName(learner)(titles.get(id) ?? "") || []);
  const good = names(went.allRight.length > 0 ? went.allRight : went.someRight);
  const notAsked = [...names(r.missingTopicIds), ...r.partsNotAsked];
  const nextOn = went.notYet.find((id) => next?.target === `/kids/topics/${id}`);
  // #105: a Grade 1 to 3 child is not offered another marked test, also after an older one.
  const again = !canChooseTest(learner)
    ? null
    : r.eventId
      ? startTestAction.bind(null, r.eventId)
      : centre && !r.exam && r.topicIds.length > 0
        ? anotherChosenTestAction.bind(null, r.id)
        : null;
  // Fewer than half of the marks: the same honest result, with no celebration around it.
  const short = underHalf(r.marksAwarded, r.marksTotal - waitingMarks(r));
  return frame(
    <div lang={htmlLang(learner.language)} className="contents">
      {header}
      <Finish
        sketch={sketch}
        title={m.test.done}
        heading={
          r.marksTotal > waitingMarks(r)
            ? m.test.outOf(r.marksAwarded, r.marksTotal - waitingMarks(r))
            : m.test.done
        }
        lines={ResultLines({ r, m })}
        confetti={!short}
        earnedLabel={m.kids.youEarned}
        xpEarned={r.xpEarned}
        buddy={<Buddy {...buddy} mood={short ? "idle" : "happy"} size="md" />}
      >
        {sketch && (
          <div
            className={`w-full text-left text-lg ${sketch ? mint.words : "text-zinc-700"}`}
            data-testid="went-well"
          >
            {good.length === 0 ? (
              w.finished
            ) : (
              <>
                <span className="font-bold">
                  {went.allRight.length > 0 ? w.allRight : w.someRight}
                </span>{" "}
                {good.join("; ")}
              </>
            )}
          </div>
        )}
        {met > 0 && (
          <p
            className={`w-full text-left text-lg ${sketch ? mint.words : "text-zinc-700"}`}
            data-testid="met-before"
          >
            {w.metBefore(met)}
          </p>
        )}
        {notAsked.length > 0 && (
          <p
            className={`w-full text-left text-lg ${sketch ? mint.words : "text-zinc-700"}`}
            data-testid="not-asked"
          >
            <span className="font-bold">{w.notAsked}</span> {notAsked.join("; ")}. {w.useBook}
          </p>
        )}
        {r.onPaper.length > 0 && (
          <div className={`w-full text-left text-lg ${sketch ? mint.words : "text-zinc-700"}`}>
            <p className="font-bold">{r.exam ? x.onPaper : m.test.onPaper}</p>
            <ul className="list-disc pl-6">
              {r.onPaper.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        )}
      </Finish>
      {!sketch && <Review r={r} m={m} />}
      {nextOn && (
        <p className={`w-full text-left text-xl ${mint.words}`} data-testid="not-yet">
          {w.notYet(childTopicName(learner)(titles.get(nextOn) ?? ""))}
        </p>
      )}
      {next && (
        <section
          className={`${sk.taped} w-full text-left`}
          aria-labelledby="next-step"
          data-testid="next-step"
        >
          <h2 id="next-step" className={sk.kicker}>
            {e.next}
          </h2>
          <p className={sk.tapedLine}>{next.mission}</p>
          <p className={sk.choices}>
            <Link href={next.target} className={sk.go}>
              {next.action}
            </Link>
            <Link href="/kids/home" className={sk.other}>
              {e.orChoose}
            </Link>
          </p>
        </section>
      )}
      {sketch && <FoldedReview r={r} m={m} open={w.seeAnswers} />}
      {/* Another practice exam goes to its calm start page first: how long, how many marks. */}
      {r.exam && centre && (
        <Link href={`/kids/exams/${r.subjectCode}/${r.exam.term}`} className={sk.other}>
          {x.another}
        </Link>
      )}
      {again && (
        <form action={again} className="w-full">
          <button type="submit" className={next ? quiet : primary}>
            {m.test.again}
          </button>
        </form>
      )}
      <Link href={backHref} className={quiet}>
        {centre ? e.back : m.calendar.open}
      </Link>
    </div>,
  );
}

export default function TestPage({ params }: PageProps<"/kids/test/[testId]">) {
  // The frame (the Sketchbook look or the old one) is chosen per request, inside the streamed
  // part, so the prebuilt page shell never depends on the switch.
  return (
    <Suspense fallback={<p className="p-6 text-xl">...</p>}>
      <Test params={params} />
    </Suspense>
  );
}
