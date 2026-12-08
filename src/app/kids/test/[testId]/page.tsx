import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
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
import { getDb } from "@/db/client";
import { testResult, testView } from "@/exams/practice-test";
import { messagesFor, type Messages } from "@/i18n";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { requireChild } from "@/lib/child-session";
import { XP_DAILY_CAP } from "@/practice/xp";
import { KidsPage } from "../../KidsPage";
import { startTestAction } from "../actions";
import { GentleClock } from "./GentleClock";
import { TestQuestion } from "./TestQuestion";

export const metadata: Metadata = { title: "Practice test - Learners" };

type Result = NonNullable<Awaited<ReturnType<typeof testResult>>>;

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
  if (r.xpEarned === 0) lines.push(m.kids.dailyCapReached(XP_DAILY_CAP));
  return lines;
}

function Review({ r, m }: { r: Result; m: Messages }) {
  return (
    <section className="flex w-full flex-col gap-3 text-left" aria-labelledby="your-answers">
      <h2 id="your-answers" className="text-2xl font-extrabold text-[#1b2540]">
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
              className={`rounded-[24px] bg-white p-4 text-xl text-zinc-900 ring-2 ${SOFT_SHADOW} ${ring}`}
            >
              <p className="flex items-start gap-2 font-extrabold">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white ${dot}`}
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
                  <p className="mt-2 text-lg text-zinc-700">{a.workedStep}</p>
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
  const { learner } = await requireChild();
  const { testId } = await params;
  const db = getDb();
  // Only this child's own tests; anything else is "not found".
  const view = await testView(db, learner.id, testId);
  if (!view) notFound();
  const m = messagesFor(learner.language);
  const language = toLanguage(learner.language);
  const header = (
    <>
      <ActivityHeader
        subject={view.title ?? m.test.title}
        subjectCode={view.subjectCode}
        closeHref="/kids/calendar"
        closeLabel={m.kids.close}
      />
      {/* Every practice test: the test shape and questions are not teacher-reviewed yet. */}
      <PrototypeBanner language={language} />
    </>
  );

  if (!view.completed && view.current) {
    return (
      <div lang={htmlLang(learner.language)} className="contents">
        {header}
        <h1 className="sr-only">{m.test.title}</h1>
        {view.index === 0 && (
          <HelperBubble>{view.kind === "check" ? m.test.checkIntro : m.test.noHints}</HelperBubble>
        )}
        {/* Stage 47: the "Where are we?" check has no clock. */}
        {view.kind !== "check" && (
          <GentleClock
            startedAt={view.startedAt.toISOString()}
            minutes={view.minutes}
            language={learner.language}
          />
        )}
        <TestQuestion
          key={view.index}
          testId={view.id}
          index={view.index}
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
      </div>
    );
  }

  const r = await testResult(db, learner.id, testId);
  if (!r) notFound();
  const buddy = {
    avatarKey: learner.avatarKey,
    hat: learner.outfitHat,
    background: learner.outfitBackground,
  };
  if (r.kind === "check") {
    // Stage 47: no score for the "Where are we?" check; it only shapes the study plan.
    return (
      <div lang={htmlLang(learner.language)} className="contents">
        {header}
        <FinishCard
          title={m.test.checkTitle}
          heading={m.test.checkDone}
          lines={[
            m.test.checkNext,
            ...(r.xpEarned === 0 ? [m.kids.dailyCapReached(XP_DAILY_CAP)] : []),
          ]}
          earnedLabel={m.kids.youEarned}
          xpEarned={r.xpEarned}
          buddy={<Buddy {...buddy} mood="happy" size="md" />}
        >
          {null}
        </FinishCard>
        <Link href="/kids/study" className={BTN_PRIMARY}>
          {m.study.title}
        </Link>
        <Link href="/kids/calendar" className={BTN_QUIET}>
          {m.calendar.open}
        </Link>
      </div>
    );
  }
  return (
    <div lang={htmlLang(learner.language)} className="contents">
      {header}
      <FinishCard
        title={m.test.done}
        heading={
          r.marksTotal > waitingMarks(r)
            ? m.test.outOf(r.marksAwarded, r.marksTotal - waitingMarks(r))
            : m.test.done
        }
        lines={ResultLines({ r, m })}
        earnedLabel={m.kids.youEarned}
        xpEarned={r.xpEarned}
        buddy={<Buddy {...buddy} mood="happy" size="md" />}
      >
        {r.onPaper.length > 0 && (
          <div className="w-full text-left text-lg text-zinc-700">
            <p className="font-bold">{m.test.onPaper}</p>
            <ul className="list-disc pl-6">
              {r.onPaper.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        )}
      </FinishCard>
      <Review r={r} m={m} />
      {r.eventId && (
        <form action={startTestAction.bind(null, r.eventId)} className="w-full">
          <button type="submit" className={BTN_PRIMARY}>
            {m.test.again}
          </button>
        </form>
      )}
      <Link href="/kids/calendar" className={BTN_QUIET}>
        {m.calendar.open}
      </Link>
    </div>
  );
}

export default function TestPage({ params }: PageProps<"/kids/test/[testId]">) {
  return (
    <KidsPage compact>
      <Suspense fallback={<p className="text-xl">...</p>}>
        <Test params={params} />
      </Suspense>
    </KidsPage>
  );
}
