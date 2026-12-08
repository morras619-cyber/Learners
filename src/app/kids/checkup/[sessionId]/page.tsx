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
import { getConfig } from "@/lib/config";
import { totalXp } from "@/practice/session";
import { NeverGaveUpSticker } from "@/components/kids/NeverGaveUpSticker";

export const metadata: Metadata = { title: "Check-up - Learners" };

async function Checkup({ params }: { params: Promise<{ sessionId: string }> }) {
  const { learner } = await requireChild();
  const { sessionId } = await params;
  // Only this child's own sessions; anything else is "not found".
  const view = await dxView(getDb(), learner.id, sessionId);
  if (!view) notFound();
  const m = messagesFor(learner.language);
  const dx = m.dx.ui;
  const buddy = {
    avatarKey: learner.avatarKey,
    hat: learner.outfitHat,
    background: learner.outfitBackground,
  };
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
  const xp = await totalXp(getDb(), learner.id);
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

  return (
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
      {view.current ? (
        <DxCard
          key={view.index}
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
      ) : (
        <FinishCard
          title={notYet ? dx.retestTitleNotYet : m.kids.greatWork}
          lines={[
            retestLine ?? dx.checkupFinished,
            ...(view.rightWithHelp > 0 ? [m.help.rightWithHelp(view.rightWithHelp)] : []),
            ...(view.kind === "checkup" ? [dx.checkupThanks] : []),
          ]}
          earnedLabel={m.kids.youEarned}
          xpEarned={view.xpEarned}
          buddy={<Buddy {...buddy} mood="happy" size="md" />}
        >
          {sticker && (
            <NeverGaveUpSticker
              name={m.sticker.name}
              earned={m.sticker.earned}
              why={m.sticker.why[sticker.reason]}
              count={m.sticker.count(stickers)}
            />
          )}
          <Link href={topicHref} className={BTN_PRIMARY}>
            {dx.nextSteps}
          </Link>
        </FinishCard>
      )}
    </div>
  );
}

export default function CheckupPage({ params }: PageProps<"/kids/checkup/[sessionId]">) {
  return (
    <KidsPage compact>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <Checkup params={params} />
      </Suspense>
    </KidsPage>
  );
}
