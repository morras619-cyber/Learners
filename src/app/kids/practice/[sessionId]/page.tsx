import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { getDb } from "@/db/client";
import { requireChild } from "@/lib/child-session";
import { practiceView } from "@/practice/session";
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
        />
      ) : (
        <>
          <p className="text-6xl" aria-hidden>
            🎉
          </p>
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
        </>
      )}
    </>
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
