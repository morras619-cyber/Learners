import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Buddy } from "@/components/kids/Buddy";
import { Visual } from "@/components/kids/Visual";
import { getLearnerDb } from "@/db/learner-db";
import { requireChild } from "@/lib/child-session";
import { buddyOf, rewardsHidden } from "@/lib/calm-rewards";
import { getConfig } from "@/lib/config";
import { formatStoredDay } from "@/lib/calendar";
import { messagesFor } from "@/i18n";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { journeyMessagesFor } from "@/i18n/journey";
import { questionCalmFor } from "@/i18n/question-calm";
import { gradeGroup } from "@/lib/grade-group";
import { sittingNotYet, sittingWithEnd } from "@/learning/went";
import { learnerOptions, topicForLearner } from "@/curriculum/browse";
import { totalXp } from "@/practice/session";
import { KidsPage } from "../../KidsPage";
import { DxCard } from "../../checkup/[sessionId]/DxCard";
import { journeyAnswerAction, journeyHelpAction, stopJourneyAction } from "../actions";
import { PreviewDayButton } from "../PreviewDayButton";
import {
  ActivityHeader,
  BTN_PRIMARY,
  FinishCard,
  FractionText,
  SOFT_SHADOW,
} from "@/components/kids/ui";
import { BulbIcon } from "@/components/kids/icons";
import { workedSteps } from "@/components/kids/worked-steps";
import { SayOnce, Visit } from "@/components/sketch/Visit";
import { ExampleAgain, ExampleFirst } from "./ExampleFirst";
import { CalmSketchLook } from "@/components/sketch/QuestionLook";
import { SketchPage } from "@/components/sketch/SketchPage";
import {
  ModeTag,
  SketchActivityTop,
  SketchFinish,
  type StepTone,
} from "@/components/sketch/Teaching";
import mint from "@/components/kids/mint.module.css";
import sk from "@/components/sketch/sketch.module.css";
import type { SittingMode } from "@/learning/engine/sitting";

/**
 * The tag each step carries in the calm Sketchbook look, from the words the child already
 * sees: steps with an example or a hint are "with help"; checks, memory checks and the check
 * after a lesson ("on your own", "no hints") are "on my own"; extra practice is its own kind.
 * Looks only: the engine decides the step and what it counts as.
 */
const TONE: Record<SittingMode, StepTone> = {
  example: "help",
  hint: "help",
  "try-first": "help",
  "lesson-check": "alone",
  alone: "alone",
  memory: "alone",
  extra: "extra",
};

export const metadata: Metadata = { title: "Learning - Wraggies" };

/** A teaching sitting (I3): the lesson, practice and checks the shared teaching engine asks for. */
async function Sitting({ params }: { params: Promise<{ sessionId: string }> }) {
  const { learner } = await requireChild();
  if (!getConfig().teachingEngine) notFound();
  const { sessionId } = await params;
  // Only this child's own sittings; anything else is "not found".
  const view = await sittingWithEnd(getLearnerDb(), learner.id, sessionId);
  if (!view) notFound();
  // The lesson's own skill: the journey's, or the earlier skill of a v4.4 step back.
  if (view.lesson && view.lessonSkillId)
    redirect(`/kids/lesson/${view.lessonSkillId}?journey=${view.sessionId}`);

  const m = messagesFor(learner.language);
  const j = journeyMessagesFor(learner.language);
  const language = toLanguage(learner.language);
  const buddy = buddyOf(learner);
  const topic = await topicForLearner(
    getLearnerDb(),
    view.topicId,
    learnerOptions(learner, getConfig().allowDraftContent),
  );
  // LE1.09: no XP beside the questions in the new experience.
  const xp = rewardsHidden() ? null : await totalXp(getLearnerDb(), learner.id);
  const topicHref = `/kids/topics/${view.topicId}`;
  // A-B51-3 (G7): a sitting the child stopped today: back to the topic, nothing to answer.
  if (view.stopped) redirect(topicHref);
  // A-B51-3 (G7, "v4.3-b51" journeys only): closing stops the sitting for today, in both looks.
  const closeAction = view.canStop
    ? stopJourneyAction.bind(null, view.topicId, view.sessionId)
    : undefined;
  const day = (d: Date) => formatStoredDay(d, language);
  const end = view.end;
  // A day that did not go well yet: "Good try!", no confetti (review B6).
  const notYet = sittingNotYet(end);

  const finishLines = [
    end?.finished === "alone"
      ? j.finishedAlone
      : end?.finished === "grown-up"
        ? j.finishedGrownUp
        : end?.finished === "not-yet"
          ? j.finishedNotYet
          : view.extra
            ? notYet
              ? j.notYetDone
              : j.extraDone
            : end?.again
              ? // v4.5: more can happen today, after a break; never "done for today".
                end.howItWent === "another-way"
                ? j.anotherWayToday
                : j.carryOnToday
              : end?.howItWent === "alone" && end.nextOn
                ? // The engine recorded "did it without help": say so, never "mastered".
                  j.improvedAlone(day(end.nextOn))
                : notYet
                  ? j.notYetDone
                  : j.sittingDone,
    // Progress, never a mark: how many the child answered in this sitting.
    ...(view.answered > 0 ? [j.answered(view.answered)] : []),
    ...(end && !end.finished && !end.again && end.nextOn && end.howItWent !== "alone"
      ? [
          end.howItWent === "another-way"
            ? j.anotherWayOn(day(end.nextOn))
            : end.memoryCheck
              ? j.memoryOn(day(end.nextOn))
              : j.waitOn(day(end.nextOn)),
        ]
      : []),
  ];
  const question = (aside?: ReactNode) =>
    view.current && (
      <DxCard
        key={`${view.index}-${view.help?.step ?? ""}`}
        sessionId={view.sessionId}
        kind="journey"
        index={view.index}
        total={null}
        question={view.current}
        language={learner.language}
        grade={learner.gradeNumber}
        xp={xp}
        help={view.help}
        showFeedback={view.feedback}
        answerAction={journeyAnswerAction}
        helpAction={journeyHelpAction}
        aside={aside}
      />
    );
  const card = question();

  // The calm Sketchbook look with the intelligent homepage switch (founder, 24 December 2026).
  if (getConfig().intelligentHome) {
    const calm = questionCalmFor(learner.language);
    const tone = view.mode ? TONE[view.mode] : undefined;
    // The whole sentence ("with no hints, so we can see what you know") once for each kind of
    // step; after that the short tag beside the progress says which kind it is.
    const kind = tone && (
      <SayOnce>
        <p
          data-testid="journey-mode"
          data-mode={view.mode}
          data-tone={tone}
          className={`text-lg font-semibold ${mint.words}`}
        >
          {j.mode[view.mode!]}
        </p>
      </SayOnce>
    );
    const example = view.example && (
      <section
        data-testid="worked-example"
        aria-label={j.exampleTitle}
        className={`${sk.example} ${mint.words} text-xl`}
      >
        <p className="flex items-center gap-2 text-2xl font-extrabold">
          <BulbIcon className="h-7 w-7 shrink-0" /> {j.exampleTitle}
        </p>
        <p className="mt-2 font-semibold">
          <FractionText text={view.example.prompt} />
        </p>
        {view.example.visual && (
          <div className={`${sk.board} mt-2`}>
            <Visual visual={view.example.visual} language={learner.language} />
          </div>
        )}
        <p className="mt-2 font-bold">
          <FractionText text={j.exampleAnswer(view.example.answer)} />
        </p>
        {workedSteps(view.example.workedStep, view.example.answer).map((s, i) => (
          <p key={i} className="mt-2">
            <FractionText text={s} />
          </p>
        ))}
      </section>
    );
    return (
      <SketchPage calm grades={gradeGroup(learner.gradeNumber)}>
        <CalmSketchLook
          teacher={<Buddy {...buddy} size="xs" />}
          tone={tone}
          grades={gradeGroup(learner.gradeNumber)}
        >
          <div lang={htmlLang(learner.language)} className="contents">
            {view.showsDraft && (
              <div className={mint.notice}>
                <PrototypeBanner language={language} />
              </div>
            )}
            <SketchActivityTop
              closeHref={topicHref}
              closeLabel={m.kids.close}
              closeAction={closeAction}
              subjectName={topic?.subject.name}
              subjectCode={topic?.subject.code}
              progress={view.current ? calm.question(view.index + 1) : undefined}
            >
              {view.current && tone && (
                <ModeTag tone={tone} testId="step-kind" mode={view.mode ?? undefined}>
                  {calm.tag[tone]}
                </ModeTag>
              )}
            </SketchActivityTop>
            <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4">
              {/* While answering only the question speaks; the lesson's name is for a grown-up
                  or a screen reader. */}
              <h1 className={view.current ? "sr-only" : `w-full text-xl leading-snug ${mint.name}`}>
                {j.title}
                {view.skillName && <span className="font-semibold"> · {view.skillName}</span>}
              </h1>
              {card ? (
                <Visit index={view.index} kind={view.mode ?? ""}>
                  {example ? (
                    <ExampleFirst
                      key={view.index}
                      language={learner.language}
                      started={!!view.help}
                      example={
                        <>
                          {kind}
                          {example}
                        </>
                      }
                    >
                      {question(<ExampleAgain example={example} language={learner.language} />)}
                    </ExampleFirst>
                  ) : (
                    <>
                      {kind}
                      {card}
                    </>
                  )}
                </Visit>
              ) : (
                <>
                  <div className={mint.finish}>
                    <SketchFinish
                      title={notYet ? j.goodTry : m.kids.greatWork}
                      lines={finishLines}
                      buddy={<Buddy {...buddy} mood={notYet ? "idle" : "happy"} size="md" />}
                    >
                      <Link href={topicHref} className={sk.go}>
                        {j.backToTopic}
                      </Link>
                    </SketchFinish>
                  </div>
                  {/* A grown-up's test control, kept out of the child's reward card. */}
                  {end && !end.finished && (
                    <PreviewDayButton returnTo={topicHref} language={language} />
                  )}
                </>
              )}
            </div>
          </div>
        </CalmSketchLook>
      </SketchPage>
    );
  }

  return (
    <KidsPage compact>
      <div lang={htmlLang(learner.language)} className="contents">
        <ActivityHeader
          subject={topic?.subject.name}
          subjectCode={topic?.subject.code}
          closeHref={topicHref}
          closeLabel={m.kids.close}
          closeAction={closeAction}
        />
        {view.showsDraft && <PrototypeBanner language={language} />}
        <h1 className="text-brand-teal w-full text-left text-lg leading-snug font-extrabold">
          {j.title}
          {view.skillName && <span className="font-semibold"> · {view.skillName}</span>}
        </h1>
        {view.current ? (
          <>
            {view.mode && (
              <p
                data-testid="journey-mode"
                data-mode={view.mode}
                className="w-full rounded-2xl bg-[#fff6df] px-3 py-2 text-left text-lg font-semibold text-[#1b2540]"
              >
                {j.mode[view.mode]}
              </p>
            )}
            {view.example && (
              <section
                data-testid="worked-example"
                aria-label={j.exampleTitle}
                className={`w-full rounded-[24px] bg-white p-4 text-left text-xl text-zinc-900 ring-2 ring-[#8b80e8]/60 ${SOFT_SHADOW}`}
              >
                <p className="flex items-center gap-2 text-2xl font-extrabold text-[#2d2670]">
                  <BulbIcon className="h-7 w-7 shrink-0" /> {j.exampleTitle}
                </p>
                <p className="mt-2 font-semibold">
                  <FractionText text={view.example.prompt} />
                </p>
                {view.example.visual && (
                  <Visual visual={view.example.visual} language={learner.language} />
                )}
                <p className="mt-2 font-bold">
                  <FractionText text={j.exampleAnswer(view.example.answer)} />
                </p>
                <p className="mt-2">
                  <FractionText text={view.example.workedStep} />
                </p>
              </section>
            )}
            {card}
          </>
        ) : (
          <>
            <FinishCard
              title={notYet ? j.goodTry : m.kids.greatWork}
              confetti={!notYet}
              lines={finishLines}
              earnedLabel={m.kids.youEarned}
              xpEarned={view.xpEarned}
              buddy={<Buddy {...buddy} mood={notYet ? "idle" : "happy"} size="md" />}
            >
              <Link href={topicHref} className={BTN_PRIMARY}>
                {j.backToTopic}
              </Link>
            </FinishCard>
            {/* A grown-up's test control, kept out of the child's reward card (review N2). */}
            {end && !end.finished && <PreviewDayButton returnTo={topicHref} language={language} />}
          </>
        )}
      </div>
    </KidsPage>
  );
}

export default function JourneyPage({ params }: PageProps<"/kids/journey/[sessionId]">) {
  // The frame (calm Sketchbook or the old one) is chosen per request, inside the stream.
  return (
    <Suspense fallback={<p className="p-6 text-xl">Loading...</p>}>
      <Sitting params={params} />
    </Suspense>
  );
}
