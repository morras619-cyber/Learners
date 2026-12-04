import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Buddy } from "@/components/kids/Buddy";
import { getDb } from "@/db/client";
import { requireChild } from "@/lib/child-session";
import { dxView } from "@/diagnosis/checkup";
import { messagesFor } from "@/i18n";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { KidsPage } from "../../KidsPage";
import { DxCard } from "./DxCard";
import { BTN_PRIMARY } from "@/components/kids/ui";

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

  return (
    <div lang={htmlLang(learner.language)} className="contents">
      {view.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
      <h1 className="text-brand-teal w-full text-left text-xl leading-snug font-extrabold">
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
        />
      ) : (
        <>
          <Buddy {...buddy} mood="happy" size="lg" />
          <p className="text-3xl font-bold">{dx.checkupFinished}</p>
          {view.kind === "checkup" && <p className="text-xl">{dx.checkupThanks}</p>}
          {view.xpEarned > 0 && <p className="text-2xl font-semibold">⭐ +{view.xpEarned} XP</p>}
          <Link href={`/kids/topics/${view.topic.id}`} className={BTN_PRIMARY}>
            {dx.nextSteps}
          </Link>
        </>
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
