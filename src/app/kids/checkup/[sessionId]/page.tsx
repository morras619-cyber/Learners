import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Buddy } from "@/components/kids/Buddy";
import { getLearnerDb } from "@/db/learner-db";
import { requireChild } from "@/lib/child-session";
import { dxView } from "@/diagnosis/checkup";
import { openCheckupToday } from "@/diagnosis/checkup-today";
import { afterEnd, stepEnd } from "@/diagnosis/step-end";
import { messagesFor } from "@/i18n";
import { kindEndMessagesFor } from "@/i18n/kind-end";
import { sessionEndMessagesFor } from "@/i18n/session-end";
import { questionCalmFor } from "@/i18n/question-calm";
import { lookedTogether, togetherTopic } from "@/practice/look-together";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { KidsPage } from "../../KidsPage";
import { startJourneyAction } from "../../journey/actions";
import { practiseAfterCheckupAction, startStepAction } from "../actions";
import { DxCard } from "./DxCard";
import { LookTogether } from "./LookTogether";
import { ActivityHeader, BTN_PRIMARY, BTN_QUIET, FinishCard } from "@/components/kids/ui";
import { learnerOptions, topicForLearner } from "@/curriculum/browse";
import { buddyOf, rewardsHidden } from "@/lib/calm-rewards";
import { getConfig } from "@/lib/config";
import { gradeGroup } from "@/lib/grade-group";
import { childTopicName } from "@/lib/topic-name";
import { totalXp } from "@/practice/session";
import { NeverGaveUpSticker } from "@/components/kids/NeverGaveUpSticker";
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

export const metadata: Metadata = { title: "Check-up - Wraggies" };

async function Checkup({ params }: { params: Promise<{ sessionId: string }> }) {
  const { learner } = await requireChild();
  const { sessionId } = await params;
  // #95: a skill that rests or was stopped today is not asked, also in a check-up begun before.
  const today = await openCheckupToday(getLearnerDb(), learner, sessionId, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  if (today.waits) redirect(`/kids/topics/${today.waits}?resting=1`);
  // Only this child's own sessions; anything else is "not found".
  const view = await dxView(getLearnerDb(), learner.id, sessionId);
  if (!view) notFound();
  const m = messagesFor(learner.language);
  const dx = m.dx.ui;
  const buddy = buddyOf(learner);
  const heading =
    view.kind === "checkup"
      ? dx.checkupTitle
      : view.kind === "guided"
        ? dx.stepGuided
        : view.kind === "independent"
          ? dx.stepIndependent
          : dx.stepRetest;

  const opts = learnerOptions(learner, getConfig().allowDraftContent);
  const topic = await topicForLearner(getLearnerDb(), view.topic.id, opts);
  // LE1.09: no XP beside the questions in the new experience.
  const xp = rewardsHidden() ? null : await totalXp(getLearnerDb(), learner.id);
  const topicHref = `/kids/topics/${view.topic.id}`;

  // The end: calm and the same for every child after a check-up; kind words after a step. The
  // child never sees a score or a label.
  const { allowDraftContent } = getConfig();
  const after = view.current
    ? null
    : await afterEnd(getLearnerDb(), learner, view, { allowDraftContent });
  const end = after && (await stepEnd(getLearnerDb(), learner, view, { allowDraftContent }, after));
  const w = kindEndMessagesFor(learner.language);
  const together =
    view.kind === "checkup" &&
    (after?.kind === "topic" || after?.kind === "practise") &&
    (await togetherTopic(getLearnerDb(), learner, view.sessionId, {
      drafts: allowDraftContent,
    })) !== null &&
    !(await lookedTogether(getLearnerDb(), learner.id, view.topic.id));
  /** What to do now: only what is really there (walk review, H1). */
  const goOn = (look: { main: string; quiet: string }) =>
    after?.kind === "start" ? (
      <form
        action={
          after.now.kind === "journey"
            ? startJourneyAction.bind(null, view.topic.id, after.now.skillId)
            : startStepAction.bind(null, view.topic.id, after.now.skillId, after.now.step)
        }
      >
        <button type="submit" className={look.main}>
          {w.nextStep}
        </button>
      </form>
    ) : after?.kind === "list" ? (
      <Link href={topicHref} className={look.main}>
        {dx.nextSteps}
      </Link>
    ) : (
      afterCheckup(look)
    );
  /**
   * No step yet: first the lesson to look at together, if there is one and it was not opened; after
   * it (or without it) practice in the same topic, where "Show me how" teaches. Never a dead end.
   * Practice stands beside the lesson for every child, so a child who needs no lesson can go on; the
   * screen stays the same for all, because it never says how the check-up went (third walk).
   */
  const afterCheckup = (look: { main: string; quiet: string }) => {
    const name = childTopicName(learner)(topic?.title ?? view.topic.title);
    const practise = (className: string) =>
      after?.kind === "practise" && (
        <form action={practiseAfterCheckupAction.bind(null, view.sessionId)}>
          <button type="submit" className={className} data-testid="practise-after">
            {w.practise(name)}
          </button>
        </form>
      );
    // Nothing to practise today: the topic's own page is the way on.
    const on = practise(look.main) || (
      <Link href={topicHref} className={look.main}>
        {w.backTo(name)}
      </Link>
    );
    return (
      <>
        {together ? (
          <LookTogether
            sessionId={view.sessionId}
            language={learner.language}
            buddy={buddy}
            className={look.main}
            beside={practise(look.quiet)}
          >
            {on}
          </LookTogether>
        ) : (
          on
        )}
        <Link href="/kids/home" className={look.quiet}>
          {sessionEndMessagesFor(learner.language).stop}
        </Link>
      </>
    );
  };
  // How long a check-up is follows from the answers, so no total is shown (H2).
  const total = view.kind === "checkup" ? null : view.total;

  // Stage 49b: the "Never gave up" sticker this session earned, if any (THIS child's only).
  const sticker = view.current
    ? null
    : await getLearnerDb().sticker.findFirst({
        where: { practiceSessionId: view.sessionId, learnerProfileId: learner.id },
        select: { reason: true },
      });
  const stickers = sticker
    ? await getLearnerDb().sticker.count({ where: { learnerProfileId: learner.id } })
    : 0;

  const card = view.current ? (
    <DxCard
      key={`${view.index}-${view.help?.step ?? ""}`}
      sessionId={view.sessionId}
      kind={view.kind}
      index={view.index}
      total={total}
      question={view.current}
      language={learner.language}
      grade={learner.gradeNumber}
      xp={xp}
      help={view.help}
    />
  ) : null;
  const stickerNote = sticker && (
    <NeverGaveUpSticker
      name={m.sticker.name}
      earned={m.sticker.earned}
      why={m.sticker.why[sticker.reason]}
      count={m.sticker.count(stickers)}
    />
  );

  // The calm Sketchbook look with the intelligent homepage switch (founder, 24 December 2026).
  // Looks only: the questions, help and marking are the same. "Practise with hints" carries the
  // "with help" tag; the check-up, "on my own" and "show what you learnt" the "on my own" tag.
  if (getConfig().intelligentHome) {
    const tone: StepTone = view.kind === "guided" ? "help" : "alone";
    const tag = (
      <ModeTag tone={tone} testId="step-kind" mode={view.kind}>
        {heading}
        {!view.current && view.skillName && (
          <span className="font-semibold"> · {view.skillName}</span>
        )}
      </ModeTag>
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
                <PrototypeBanner language={toLanguage(learner.language)} />
              </div>
            )}
            <SketchActivityTop
              closeHref={topicHref}
              closeLabel={m.kids.close}
              subjectName={topic?.subject.name}
              subjectCode={view.topic.subject.code}
              progress={
                view.current
                  ? total === null
                    ? questionCalmFor(learner.language).question(view.index + 1)
                    : m.kids.questionOf(view.index + 1, total)
                  : undefined
              }
            >
              {view.current && tag}
            </SketchActivityTop>
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
              {view.current ? (
                // The skill's name is for a grown-up or a screen reader; the question speaks.
                <h1 className="sr-only">
                  {[heading, topic?.subject.name, view.skillName].filter(Boolean).join(", ")}
                </h1>
              ) : (
                tag
              )}
              {card}
              {end && (
                <div className={mint.finish}>
                  <SketchFinish
                    title={end.title}
                    lines={end.lines}
                    buddy={<Buddy {...buddy} mood={end.celebrate ? "happy" : "idle"} size="md" />}
                  >
                    {stickerNote}
                    {goOn({ main: sk.go, quiet: sk.other })}
                  </SketchFinish>
                </div>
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
          subjectCode={view.topic.subject.code}
          closeHref={topicHref}
          closeLabel={m.kids.close}
        />
        {view.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
        <h1 className="text-brand-teal w-full text-left text-lg leading-snug font-extrabold">
          {heading}
          {view.skillName && <span className="font-semibold"> · {view.skillName}</span>}
        </h1>
        {card}
        {end && (
          <FinishCard
            title={end.title}
            lines={end.lines}
            confetti={end.celebrate}
            earnedLabel={m.kids.youEarned}
            xpEarned={view.xpEarned}
            buddy={<Buddy {...buddy} mood={end.celebrate ? "happy" : "idle"} size="md" />}
          >
            {stickerNote}
            {goOn({ main: BTN_PRIMARY, quiet: BTN_QUIET })}
          </FinishCard>
        )}
      </div>
    </KidsPage>
  );
}

export default function CheckupPage({ params }: PageProps<"/kids/checkup/[sessionId]">) {
  // The frame (calm Sketchbook or the old one) is chosen per request, inside the stream.
  return (
    <Suspense fallback={<p className="p-6 text-xl">Loading...</p>}>
      <Checkup params={params} />
    </Suspense>
  );
}
