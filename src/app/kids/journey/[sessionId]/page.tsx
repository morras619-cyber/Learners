import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Buddy } from "@/components/kids/Buddy";
import { Visual } from "@/components/kids/Visual";
import { getDb } from "@/db/client";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { formatStoredDay } from "@/lib/calendar";
import { messagesFor } from "@/i18n";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { journeyMessagesFor } from "@/i18n/journey";
import { sittingView } from "@/learning/engine/sitting";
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

export const metadata: Metadata = { title: "Learning - Wraggies" };

/** A teaching sitting (I3): the lesson, practice and checks the shared teaching engine asks for. */
async function Sitting({ params }: { params: Promise<{ sessionId: string }> }) {
  const { learner } = await requireChild();
  if (!getConfig().teachingEngine) notFound();
  const { sessionId } = await params;
  // Only this child's own sittings; anything else is "not found".
  const view = await sittingView(getDb(), learner.id, sessionId);
  if (!view) notFound();
  // The lesson's own skill: the journey's, or the earlier skill of a v4.4 step back.
  if (view.lesson && view.lessonSkillId)
    redirect(`/kids/lesson/${view.lessonSkillId}?journey=${view.sessionId}`);

  const m = messagesFor(learner.language);
  const j = journeyMessagesFor(learner.language);
  const language = toLanguage(learner.language);
  const buddy = {
    avatarKey: learner.avatarKey,
    hat: learner.outfitHat,
    background: learner.outfitBackground,
  };
  const topic = await topicForLearner(
    getDb(),
    view.topicId,
    learnerOptions(learner, getConfig().allowDraftContent),
  );
  const xp = await totalXp(getDb(), learner.id);
  const topicHref = `/kids/topics/${view.topicId}`;
  // A-B51-3 (G7): a sitting the child stopped today: back to the topic, nothing to answer.
  if (view.stopped) redirect(topicHref);
  const day = (d: Date) => formatStoredDay(d, language);
  const end = view.end;
  // A day that did not go well yet: "Good try!", no confetti (review B6).
  const notYet =
    !!end && !end.finished && (end.howItWent === "another-way" || end.howItWent === "not-yet");

  return (
    <div lang={htmlLang(learner.language)} className="contents">
      <ActivityHeader
        subject={topic?.subject.name}
        subjectCode={topic?.subject.code}
        closeHref={topicHref}
        closeLabel={m.kids.close}
        // A-B51-3 (G7, "v4.3-b51" journeys only): closing stops the sitting for today.
        closeAction={
          view.canStop ? stopJourneyAction.bind(null, view.topicId, view.sessionId) : undefined
        }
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
          />
        </>
      ) : (
        <>
          <FinishCard
            title={notYet ? j.goodTry : m.kids.greatWork}
            confetti={!notYet}
            lines={[
              end?.finished === "alone"
                ? j.finishedAlone
                : end?.finished === "grown-up"
                  ? j.finishedGrownUp
                  : end?.finished === "not-yet"
                    ? j.finishedNotYet
                    : view.extra
                      ? j.extraDone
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
            ]}
            earnedLabel={m.kids.youEarned}
            xpEarned={view.xpEarned}
            buddy={<Buddy {...buddy} mood="happy" size="md" />}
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
  );
}

export default function JourneyPage({ params }: PageProps<"/kids/journey/[sessionId]">) {
  return (
    <KidsPage compact>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <Sitting params={params} />
      </Suspense>
    </KidsPage>
  );
}
