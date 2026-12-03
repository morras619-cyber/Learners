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
import { XP_DAILY_CAP } from "@/practice/xp";
import { KidsPage } from "../../KidsPage";
import { startPracticeAction } from "../actions";
import { QuestionCard } from "./QuestionCard";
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

  return (
    <div lang={htmlLang(learner.language)} className="contents">
      {view.showsDraft && <PrototypeBanner language={toLanguage(learner.language)} />}
      {view.current ? (
        <QuestionCard
          key={view.index}
          sessionId={view.sessionId}
          index={view.index}
          total={view.total}
          type={view.current.type}
          prompt={view.current.prompt}
          choices={view.current.choices}
          visual={view.current.visual}
          level={view.current.level}
          buddy={buddy}
          language={learner.language}
          startWithTutor={view.startWithTutor}
        />
      ) : (
        <>
          <Buddy {...buddy} mood="happy" size="lg" />
          <h1 className="text-3xl font-bold">{t.youGot(view.correctCount, view.total)}</h1>
          {view.xpEarned > 0 ? (
            <p className="text-2xl font-semibold">⭐ +{view.xpEarned} XP</p>
          ) : (
            <p className="text-xl">{t.dailyCapReached(XP_DAILY_CAP)}</p>
          )}
          <Unlocks learnerId={learner.id} earned={view.xpEarned} m={m} />
          <form action={startPracticeAction.bind(null, view.topic.id)} className="w-full">
            <button
              type="submit"
              className="min-h-16 w-full rounded-2xl bg-blue-700 text-2xl font-bold text-white"
            >
              {t.practiseAgain}
            </button>
          </form>
          <Link
            href={`/kids/subjects/${view.topic.subject.code}`}
            className="flex min-h-14 w-full items-center justify-center rounded-2xl border-4 border-zinc-300 text-xl font-bold"
          >
            {t.chooseAnotherTopic}
          </Link>
          <SoundToggle language={learner.language} />
        </>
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
        className="flex min-h-16 w-full flex-col items-center justify-center rounded-2xl bg-violet-100 p-3 text-xl font-bold text-violet-950"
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
    <KidsPage>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <Practice params={params} />
      </Suspense>
    </KidsPage>
  );
}
