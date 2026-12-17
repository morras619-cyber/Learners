import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { readyForTest, ReadyNotFoundError } from "@/exams/ready";
import { ChildNotFoundError } from "@/lib/learners";
import { getConfig } from "@/lib/config";
import { requireParent } from "@/lib/session";
import { HelpTonight } from "../../../HelpTonight";
import { ReadyCard } from "../../../ReadyCard";

export const metadata: Metadata = { title: "Ready for the test? - Learners" };

async function Ready({ params }: { params: Promise<{ eventId: string }> }) {
  const parent = await requireParent();
  const { eventId } = await params;
  // Only tests of this parent's own children; anything else is "not found".
  const data = await readyForTest(getDb(), parent.userId, eventId, {
    allowDraftContent: getConfig().allowDraftContent,
  }).catch((e) => {
    if (e instanceof ReadyNotFoundError || e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  return (
    <>
      {data.showsDraft && <PrototypeBanner />}
      {data.card ? (
        <ReadyCard card={data.card} today={data.today} full />
      ) : (
        <p className="text-base">
          {data.event.day < data.today
            ? "This test is over. Good luck with the results!"
            : "Tick the test's topics to see how ready your child is."}
        </p>
      )}
      {data.help && <HelpTonight help={data.help} nickname={data.child.nickname} />}
      <section className="flex flex-col gap-1 text-sm text-zinc-700">
        <h2 className="text-base font-bold text-zinc-900">What the words mean</h2>
        <p>
          <strong>Ready</strong>: practised in at least two sessions and going well, or most marks
          right on this topic in the dress rehearsal. <strong>Nearly there</strong>: practised in at
          least two sessions and still building up. <strong>Needs more work</strong>: mistakes over
          at least two sessions, so the plan gives it more time. <strong>Too early to tell</strong>:
          only one session so far. We never judge a topic from one session.
        </p>
      </section>
      <Link
        href={`/account/calendar/plan/${data.child.id}`}
        className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
      >
        See the study plan
      </Link>
      <Link
        href={`/account/calendar/event/${data.event.id}`}
        className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
      >
        Change the test
      </Link>
    </>
  );
}

export default function ReadyPage({
  params,
}: PageProps<"/account/calendar/event/[eventId]/ready">) {
  return (
    <Page title="Ready for the test?">
      <Suspense fallback={<p>Loading...</p>}>
        <Ready params={params} />
      </Suspense>
      <Link href="/account" className="min-h-12 text-blue-700 underline">
        Back to your account
      </Link>
    </Page>
  );
}
