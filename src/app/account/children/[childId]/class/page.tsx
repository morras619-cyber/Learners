import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { classTopicChoices } from "@/lib/class-topics";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { requireParent } from "@/lib/session";
import { saveClassTopicsAction } from "./actions";
import { ClassTopicsForm } from "./ClassTopicsForm";

export const metadata: Metadata = { title: "In class now - Learners" };

async function ClassTopics({ params }: { params: Promise<{ childId: string }> }) {
  const parent = await requireParent();
  const { childId } = await params;
  // Only this parent's own children; anything else is "not found".
  const data = await classTopicChoices(
    getDb(),
    parent.userId,
    childId,
    getConfig().allowDraftContent,
  ).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  return (
    <>
      {data.showsDraft && <PrototypeBanner />}
      <p className="text-base">
        Choose the topic {data.child.nickname}&apos;s class is busy with in each subject. It is
        shown first on {data.child.nickname}&apos;s screens. Classes are often ahead of or behind
        the plan&apos;s weeks, so choose what the class is really doing. {data.child.nickname} can
        also choose it on the topic&apos;s screen.
      </p>
      <ClassTopicsForm
        action={saveClassTopicsAction.bind(null, data.child.id)}
        subjects={data.subjects}
      />
      <Link
        href={`/account/children/${data.child.id}`}
        className="min-h-12 text-blue-700 underline"
      >
        Back to progress
      </Link>
    </>
  );
}

export default function ClassTopicsPage({ params }: { params: Promise<{ childId: string }> }) {
  return (
    <Page title="In class now">
      <Suspense fallback={<p>Loading...</p>}>
        <ClassTopics params={params} />
      </Suspense>
    </Page>
  );
}
