import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Buddy } from "@/components/kids/Buddy";
import { getDb } from "@/db/client";
import { requireChild } from "@/lib/child-session";
import { dxView } from "@/diagnosis/checkup";
import { topicDiagnosis } from "@/diagnosis/report";
import { messagesFor } from "@/i18n";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { KidsPage } from "../../KidsPage";
import { DxCard } from "./DxCard";
import { ActivityHeader, BTN_PRIMARY, FinishCard } from "@/components/kids/ui";
import { learnerOptions, topicForLearner } from "@/curriculum/browse";
import { buddyOf, rewardsHidden } from "@/lib/calm-rewards";
import { getConfig } from "@/lib/config";
import { gradeGroup } from "@/lib/grade-group";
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
import sk from "@/components/sketch/sketch.module.css";

export const metadata: Metadata = { title: "Check-up - Wraggies" };

async function Checkup({ params }: { params: Promise<{ sessionId: string }> }) {
  const { learner } = await requireChild();
  const { sessionId } = await params;
  // Only this child's own sessions; anything else is "not found".
  const view = await dxView(getDb(), learner.id, sessionId);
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
  const topic = await topicForLearner(getDb(), view.topic.id, opts);
  // LE1.09: no XP beside the questions in the new experience.
  const xp = rewardsHidden() ? null : await totalXp(getDb(), learner.id);
  const topicHref = `/kids/topics/${view.topic.id}`;

  // After "show what you learnt": what happens next for this skill (Stage 24d). Kind words
  // only; the child never sees a score or a label.
  let retestLine: string | null = null;
  let notYet = false;
  if (!view.current && view.kind === "retest" && view.skillId) {
    const d = await topicDiagnosis(getDb(), learner, view.topic.id, {
      allowDraftContent: getConfig().allowDraftContent,
    });
    const skill = d?.skills.find((s) => s.id === view.skillId);
    const loop = skill?.loop;
    notYet = !!loop && loop.phase !== "learnt";
    retestLine = !loop
      ? null
      : loop.phase === "learnt"
        ? dx.retestLearnt
        : loop.phase === "paused"
          ? dx.retestBreak
          : loop.phase === "go_back"
            ? dx.retestGoBack
            : loop.why === "once_more"
              ? dx.retestNearly
              : dx.retestAnotherWay;
  }

  // Stage 49b: the "Never gave up" sticker this session earned, if any (THIS child's only).
  const sticker = view.current
    ? null
    : await getDb().sticker.findFirst({
        where: { practiceSessionId: view.sessionId, learnerProfileId: learner.id },
        select: { reason: true },
      });
  const stickers = sticker
    ? await getDb().sticker.count({ where: { learnerProfileId: learner.id } })
    : 0;

  const card = view.current ? (
    <DxCard
      key={`${view.index}-${view.help?.step ?? ""}`}
      sessionId={view.sessionId}
      kind={view.kind}
      index={view.index}
      total={view.total}
      question={view.current}
      language={learner.language}
      grade={learner.gradeNumber}
      xp={xp}
      help={view.help}
    />
  ) : null;
  const finishLines = [
    retestLine ?? dx.checkupFinished,
    ...(view.rightWithHelp > 0 ? [m.help.rightWithHelp(view.rightWithHelp)] : []),
    ...(view.kind === "checkup" ? [dx.checkupThanks] : []),
  ];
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
            {view.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
            <SketchActivityTop
              closeHref={topicHref}
              closeLabel={m.kids.close}
              subjectName={topic?.subject.name}
              subjectCode={view.topic.subject.code}
              progress={view.current ? m.kids.questionOf(view.index + 1, view.total) : undefined}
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
              {card ?? (
                <SketchFinish
                  title={notYet ? dx.retestTitleNotYet : m.kids.greatWork}
                  lines={finishLines}
                  buddy={<Buddy {...buddy} mood="happy" size="md" />}
                >
                  {stickerNote}
                  <Link href={topicHref} className={sk.go}>
                    {dx.nextSteps}
                  </Link>
                </SketchFinish>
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
        {card ?? (
          <FinishCard
            title={notYet ? dx.retestTitleNotYet : m.kids.greatWork}
            lines={finishLines}
            earnedLabel={m.kids.youEarned}
            xpEarned={view.xpEarned}
            buddy={<Buddy {...buddy} mood="happy" size="md" />}
          >
            {stickerNote}
            <Link href={topicHref} className={BTN_PRIMARY}>
              {dx.nextSteps}
            </Link>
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
