import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { adminTopic } from "@/curriculum/browse";
import { requireAdmin } from "@/lib/session";
import { StatusBadge } from "../../StatusBadge";
import { StatusButtons } from "../../StatusButtons";
import { QuestionReview } from "./QuestionReview";

export const metadata: Metadata = { title: "Admin: topic - Learners" };

const formatDate = (d: Date) =>
  d.toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" });

function Reviewed({ by, at }: { by?: { email: string } | null; at: Date | null }) {
  if (!at) return null;
  return (
    <p className="text-xs text-zinc-600">
      Last status change by {by?.email ?? "a removed account"} on {formatDate(at)}
    </p>
  );
}

async function TopicReview({ params }: { params: Promise<{ topicId: string }> }) {
  await requireAdmin();
  const { topicId } = await params;
  const topic = await adminTopic(getDb(), topicId);
  if (!topic) notFound();

  return (
    <>
      <section id={`topic-${topic.id}`} className="flex flex-col gap-2">
        <p className="text-sm text-zinc-600">
          {topic.code} · {topic.curriculumVersion.name} · Grade {topic.grade.number} · Term{" "}
          {topic.term.number} · {topic.subject.name} · {topic.kind}
        </p>
        <h2 className="text-2xl font-bold">{topic.title}</h2>
        {topic.note && <p className="text-base italic">{topic.note}</p>}
        <p className="text-sm">
          Weeks {topic.weeks} · Hours {topic.hours} · Source: {topic.sourceDocument.title} (
          {topic.sourceDocument.versionLabel}), page(s) {topic.sourcePages}
        </p>
        {topic.references.map((r) => (
          <p key={r.id} className="text-sm text-zinc-700">
            Cross-reference: {r.sourceDocument.title}, &quot;{r.label}&quot;, p. {r.pages} (CAPS
            places it in term {r.placedInTerms.join(", ")})
          </p>
        ))}
        <div className="flex items-center gap-2">
          Topic status: <StatusBadge status={topic.status} />
        </div>
        <Reviewed by={topic.reviewedBy} at={topic.reviewedAt} />
        <StatusButtons
          type="topic"
          id={topic.id}
          status={topic.status}
          label={`topic ${topic.code}`}
        />
      </section>

      {topic.priorKnowledge.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-lg font-bold">Prerequisite skills / pre-knowledge (from the ATP)</h3>
          <ul className="list-disc pl-6 text-sm">
            {topic.priorKnowledge.map((p) => (
              <li key={p.id}>
                {p.text} <span className="text-zinc-600">(p. {p.sourcePage})</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h3 className="text-lg font-bold">Objectives ({topic.objectives.length})</h3>
        {topic.objectives.length === 0 && <p className="text-sm">None for this row.</p>}
        <ol className="flex flex-col gap-3">
          {topic.objectives.map((o) => (
            <li
              key={o.id}
              id={`objective-${o.id}`}
              className="flex flex-col gap-2 rounded border border-zinc-300 p-3"
            >
              <p className="text-xs text-zinc-600">
                {o.code} · {o.concept} · ATP p. {o.sourcePage}
              </p>
              <p className="text-base">{o.text}</p>
              {o.transcriberNote && (
                <p className="text-xs text-amber-800">Transcriber note: {o.transcriberNote}</p>
              )}
              <div className="flex items-center gap-2 text-sm">
                <StatusBadge status={o.status} />
              </div>
              <Reviewed by={o.reviewedBy} at={o.reviewedAt} />
              <StatusButtons
                type="objective"
                id={o.id}
                status={o.status}
                label={`objective ${o.code}`}
              />
              {o.questions.map((q) => (
                <QuestionReview key={q.id} question={q} objectiveCode={o.code} />
              ))}
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

export default function AdminTopicPage({ params }: PageProps<"/admin/topics/[topicId]">) {
  return (
    <Page title="Review topic">
      <Link href="/admin" className="text-blue-700 underline">
        Back to all topics
      </Link>
      <Suspense fallback={<p>Loading...</p>}>
        <TopicReview params={params} />
      </Suspense>
    </Page>
  );
}
