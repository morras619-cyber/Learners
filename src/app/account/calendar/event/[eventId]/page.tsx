import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { Page, SecondaryButton } from "@/components/ui";
import { getDb } from "@/db/client";
import { DONE_KINDS, EventNotFoundError, eventFormChoices, getEvent } from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import { requireParent } from "@/lib/session";
import { suggestedScopes } from "@/lib/test-scope";
import { deleteEventAction, setDoneAction, updateEventAction } from "../../actions";
import { EventForm } from "../../EventForm";

export const metadata: Metadata = { title: "Change an event - Wraggies" };

async function EditEvent({ params }: { params: Promise<{ eventId: string }> }) {
  const parent = await requireParent();
  const { eventId } = await params;
  const db = getDb();
  // Only events of this parent's own children; anything else is "not found".
  const event = await getEvent(db, parent.userId, eventId).catch((e) => {
    if (e instanceof EventNotFoundError) notFound();
    throw e;
  });
  const data = await eventFormChoices(
    db,
    parent.userId,
    event.childId,
    getConfig().allowDraftContent,
  );
  return (
    <>
      {data.showsDraft && <PrototypeBanner />}
      <p className="text-base">
        For <strong>{data.child.nickname}</strong>
      </p>
      {DONE_KINDS.includes(event.kind) && (
        <form action={setDoneAction.bind(null, event.id, !event.done)}>
          <SecondaryButton type="submit">
            {event.done ? "Not done yet" : "Mark as done"}
          </SecondaryButton>
        </form>
      )}
      <EventForm
        idPrefix={`edit-${event.id.slice(0, 8)}`}
        action={updateEventAction.bind(null, event.id)}
        initial={{
          kind: event.kind,
          title: event.title,
          date: event.date,
          startTime: event.startTime ?? "",
          endTime: event.endTime ?? "",
          repeatsWeeklyUntil: event.repeatsWeeklyUntil ?? "",
          subjectCode: event.subject?.code ?? "",
          topicIds: event.topics.map((t) => t.id),
          reminderDaysBefore: event.reminderDaysBefore ? String(event.reminderDaysBefore) : "",
        }}
        subjects={data.subjects}
        suggested={getConfig().intelligentHome ? await suggestedScopes(getDb(), data) : undefined}
        submitLabel="Save changes"
      />
      {(event.kind === "test" || event.kind === "exam") && (
        <Link
          href={`/account/calendar/event/${event.id}/ready`}
          className="flex min-h-12 items-center justify-center rounded-lg bg-blue-700 px-4 text-lg font-semibold text-white"
        >
          Ready for the test? How to help tonight
        </Link>
      )}
      {(event.kind === "test" || event.kind === "exam") && (
        <Link
          href={`/account/calendar/plan/${event.childId}`}
          className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
        >
          See the study plan
        </Link>
      )}
      <form action={deleteEventAction.bind(null, event.id)} className="flex flex-col gap-2">
        <p className="text-sm text-zinc-700">
          {event.repeatsWeeklyUntil
            ? "Deleting removes every week of this event."
            : "Deleting removes it from the calendar."}
        </p>
        <SecondaryButton type="submit">Delete this event</SecondaryButton>
      </form>
    </>
  );
}

export default function EditEventPage({ params }: PageProps<"/account/calendar/event/[eventId]">) {
  return (
    <Page title="Change an event">
      <Suspense fallback={<p>Loading...</p>}>
        <EditEvent params={params} />
      </Suspense>
      <Link href="/account/calendar" className="min-h-12 text-blue-700 underline">
        Back to the calendar
      </Link>
    </Page>
  );
}
