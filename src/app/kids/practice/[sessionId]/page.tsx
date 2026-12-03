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

export const metadata: Metadata = { title: "Practice - Learners" };

async function Practice({ params }: { params: Promise<{ sessionId: string }> }) {
  const { learner } = await requireChild();
  const { sessionId } = await params;
  // Only this child's own sessions; anything else is "not found".
  const view = await practiceView(getDb(), learner.id, sessionId);
  if (!view) notFound();
  const buddy = {
    avatarKey: learner.avatarKey,
    hat: learner.outfitHat,
    background: learner.outfitBackground,
  };

  return (
    <>
      {view.showsDraft && <PrototypeBanner />}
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
          startWithTutor={view.startWithTutor}
        />
      ) : (
        <>
          <Buddy {...buddy} mood="happy" size="lg" />
          <h1 className="text-3xl font-bold">
            You got {view.correctCount} out of {view.total}!
          </h1>
          {view.xpEarned > 0 ? (
            <p className="text-2xl font-semibold">⭐ +{view.xpEarned} XP</p>
          ) : (
            <p className="text-xl">
              You have earned all {XP_DAILY_CAP} XP for today. You can still keep practising!
            </p>
          )}
          <Unlocks learnerId={learner.id} earned={view.xpEarned} />
          <form action={startPracticeAction.bind(null, view.topic.id)} className="w-full">
            <button
              type="submit"
              className="min-h-16 w-full rounded-2xl bg-blue-700 text-2xl font-bold text-white"
            >
              Practise again
            </button>
          </form>
          <Link
            href={`/kids/subjects/${view.topic.subject.code}`}
            className="flex min-h-14 w-full items-center justify-center rounded-2xl border-4 border-zinc-300 text-xl font-bold"
          >
            Choose another topic
          </Link>
          <SoundToggle />
        </>
      )}
    </>
  );
}

/** "New!" for anything this session's XP unlocked, or how far the next item is. */
async function Unlocks({ learnerId, earned }: { learnerId: string; earned: number }) {
  const xp = await totalXp(getDb(), learnerId);
  const unlocked = newlyUnlocked(xp - earned, xp);
  const next = nextUnlock(xp);
  if (unlocked.length > 0) {
    return (
      <Link
        href="/kids/dress-up"
        className="flex min-h-16 w-full flex-col items-center justify-center rounded-2xl bg-violet-100 p-3 text-xl font-bold text-violet-950"
      >
        <span>🎁 New! You unlocked: {unlocked.map((u) => u.label).join(", ")}</span>
        <span className="text-lg underline">Dress up your animal</span>
      </Link>
    );
  }
  if (!next) return null;
  return (
    <p className="text-lg text-zinc-700">
      {next.xp - xp} more XP to unlock the {next.label.toLowerCase()}.
    </p>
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
