import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { eventFormChoices, todayInSA } from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { requireParent } from "@/lib/session";
import { suggestedScopes } from "@/lib/test-scope";
import { createEventAction } from "../../actions";
import { EventForm } from "../../EventForm";

export const metadata: Metadata = { title: "Add to the calendar - Wraggies" };

async function AddEvent({ params }: { params: Promise<{ childId: string }> }) {
  const parent = await requireParent();
  const { childId } = await params;
  // Only this parent's own children; anything else is "not found".
  const data = await eventFormChoices(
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
        For <strong>{data.child.nickname}</strong>
      </p>
      <EventForm
        idPrefix={`add-${data.child.id.slice(0, 8)}`}
        action={createEventAction.bind(null, data.child.id)}
        initial={{
          kind: "test",
          title: "",
          date: todayInSA(),
          startTime: "",
          endTime: "",
          repeatsWeeklyUntil: "",
          subjectCode: "",
          topicIds: [],
          reminderDaysBefore: "2",
        }}
        subjects={data.subjects}
        suggested={getConfig().intelligentHome ? await suggestedScopes(getDb(), data) : undefined}
        others={data.others}
        submitLabel="Add to the calendar"
      />
    </>
  );
}

export default function AddEventPage({ params }: PageProps<"/account/calendar/add/[childId]">) {
  return (
    <Page title="Add to the calendar">
      <Suspense fallback={<p>Loading...</p>}>
        <AddEvent params={params} />
      </Suspense>
      <Link href="/account/calendar" className="min-h-12 text-blue-700 underline">
        Back to the calendar
      </Link>
    </Page>
  );
}
