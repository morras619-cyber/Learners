import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { getDb } from "@/db/client";
import { topicForLearner } from "@/curriculum/browse";
import { requireChild } from "@/lib/child-session";
import { getConfig } from "@/lib/config";
import { KidsPage } from "../../KidsPage";

export const metadata: Metadata = { title: "Topic - Learners" };

async function Topic({ params }: { params: Promise<{ topicId: string }> }) {
  const { learner } = await requireChild();
  const { topicId } = await params;
  // Only topics for the child's own grade, in the active curriculum, with a visible status.
  const topic = await topicForLearner(getDb(), topicId, {
    gradeNumber: learner.gradeNumber,
    allowDraftContent: getConfig().allowDraftContent,
  });
  if (!topic) notFound();
  return (
    <>
      {topic.showsDraft && <PrototypeBanner />}
      <p className="text-lg text-zinc-700">
        {topic.subject.name} · Term {topic.term.number}
      </p>
      <h1 className="text-3xl font-bold">{topic.title}</h1>
      <p className="w-full rounded-2xl bg-amber-100 p-4 text-xl">Practice is coming soon.</p>
      <details className="w-full rounded-lg border border-zinc-300 p-3 text-left">
        <summary className="min-h-12 cursor-pointer py-3 text-base font-semibold">
          For grown-ups: what this topic covers
        </summary>
        <ul className="flex list-disc flex-col gap-1 pl-6 text-base">
          {topic.objectives.map((o) => (
            <li key={o.id}>{o.text}</li>
          ))}
        </ul>
      </details>
      <Link
        href={`/kids/subjects/${topic.subject.code}`}
        className="min-h-12 text-lg text-blue-700 underline"
      >
        Back
      </Link>
    </>
  );
}

export default function TopicPage({ params }: PageProps<"/kids/topics/[topicId]">) {
  return (
    <KidsPage>
      <Suspense fallback={<p className="text-xl">Loading...</p>}>
        <Topic params={params} />
      </Suspense>
    </KidsPage>
  );
}
