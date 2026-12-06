import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { getDb } from "@/db/client";
import { requireChild } from "@/lib/child-session";
import { Buddy } from "@/components/kids/Buddy";
import { SoundToggle } from "@/components/kids/SoundToggle";
import { newlyUnlocked, nextUnlock } from "@/lib/outfits";
import { practiceView, totalXp } from "@/practice/session";
import { roundInMission } from "@/missions/mission";
import { XP_DAILY_CAP } from "@/practice/xp";
import { KidsPage } from "../../KidsPage";
import { startPracticeAction } from "../actions";
import { QuestionCard } from "./QuestionCard";
import {
  ActivityHeader,
  BTN_PRIMARY,
  BTN_QUIET,
  cardClass,
  FinishCard,
} from "@/components/kids/ui";
import { learnerOptions, topicForLearner } from "@/curriculum/browse";
import { getConfig } from "@/lib/config";
import { htmlLang, toLanguage } from "@/i18n/languages";
import { messagesFor, type Messages } from "@/i18n";

export const metadata: Metadata = { title: "Practice - Learners" };

async function Practice({ params }: { params: Promise<{ sessionId: string }> }) {
  const { learner } = await requireChild();
  const { sessionId } = await params;
  // Only this child's own sessions; anything else is "not found".
  const view = await practiceView(getDb(), learner.id, sessionId);
  if (!view) notFound();
  const m = messagesFor(learner.language);
  const t = m.kids;
  const buddy = {
    avatarKey: learner.avatarKey,
    hat: learner.outfitHat,
    background: learner.outfitBackground,
  };

  const opts = learnerOptions(learner, getConfig().allowDraftContent);
  const topic = await topicForLearner(getDb(), view.topic.id, opts);
  // A finished round that did a step of today's adventure leads back to it.
  const inMission = !view.current && (await roundInMission(getDb(), learner.id, view.sessionId));

  return (
    <div lang={htmlLang(learner.language)} className="contents">
      <ActivityHeader
        subject={topic?.subject.name}
        subjectCode={view.topic.subject.code}
        closeHref={`/kids/topics/${view.topic.id}`}
        closeLabel={t.close}
      />
      {view.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
      {view.current ? (
        <QuestionCard
          key={view.index}
          sessionId={view.sessionId}
          index={view.index}
          total={view.total}
          type={view.current.type}
          prompt={view.current.prompt}
          tap={view.current.tap}
          choices={view.current.choices}
          visual={view.current.visual}
          level={view.current.level}
          buddy={buddy}
          language={learner.language}
          startWithTutor={view.startWithTutor}
          grade={learner.gradeNumber}
        />
      ) : (
        <FinishCard
          title={t.greatWork}
          heading={t.youGot(view.correctCount, view.total)}
          lines={view.xpEarned > 0 ? [] : [t.dailyCapReached(XP_DAILY_CAP)]}
          earnedLabel={t.youEarned}
          xpEarned={view.xpEarned}
          buddy={<Buddy {...buddy} mood="happy" size="md" />}
        >
          <Unlocks learnerId={learner.id} earned={view.xpEarned} m={m} />
          {inMission && (
            <Link href={`/kids/mission?after=${view.sessionId}`} className={BTN_PRIMARY}>
              {m.mission.backToAdventure}
            </Link>
          )}
          <form action={startPracticeAction.bind(null, view.topic.id)} className="w-full">
            <button type="submit" className={inMission ? BTN_QUIET : BTN_PRIMARY}>
              {t.practiseAgain}
            </button>
          </form>
          <Link href={`/kids/subjects/${view.topic.subject.code}`} className={BTN_QUIET}>
            {t.chooseAnotherTopic}
          </Link>
          <SoundToggle language={learner.language} />
        </FinishCard>
      )}
    </div>
  );
}

/** "New!" for anything this session's XP unlocked, or how far the next item is. */
async function Unlocks({
  learnerId,
  earned,
  m,
}: {
  learnerId: string;
  earned: number;
  m: Messages;
}) {
  const name = (key: string) => m.names[key] ?? key;
  const xp = await totalXp(getDb(), learnerId);
  const unlocked = newlyUnlocked(xp - earned, xp);
  const next = nextUnlock(xp);
  if (unlocked.length > 0) {
    return (
      <Link
        href="/kids/dress-up"
        className={`${cardClass("lavender")} flex-col justify-center text-center`}
      >
        <span>{m.kids.unlockedNew(unlocked.map((u) => name(u.key)).join(", "))}</span>
        <span className="text-lg underline">{m.kids.dressUpAnimal}</span>
      </Link>
    );
  }
  if (!next) return null;
  return (
    <p className="text-lg text-zinc-700">{m.kids.moreXpToUnlock(next.xp - xp, name(next.key))}</p>
  );
}

export default function PracticePage({ params }: PageProps<"/kids/practice/[sessionId]">) {
  return (
    <KidsPage compact>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <Practice params={params} />
      </Suspense>
    </KidsPage>
  );
}
