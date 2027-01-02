import { ParentLoading } from "@/components/parent/ParentPage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { InLanguage, ParentText, parentTitle } from "@/components/ParentLanguage";
import { Page, SecondaryButton } from "@/components/ui";
import { getDb } from "@/db/client";
import { parentWords } from "@/i18n/parent";
import { DONE_KINDS, EventNotFoundError, eventFormChoices, getEvent } from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { suggestedScopes } from "@/lib/test-scope";
import { deleteEventAction, setDoneAction, updateEventAction } from "../../actions";
import { EventForm } from "../../EventForm";

export const generateMetadata = () => parentTitle((w) => w.event.changeTitle);

async function EditEvent({ params }: { params: Promise<{ eventId: string }> }) {
  const parent = await requireParent();
  const { eventId } = await params;
  const language = await parentLanguage();
  const t = parentWords(language).event;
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
    language,
  );
  return (
    <InLanguage language={language}>
      {data.showsDraft && <PrototypeBanner language={language} />}
      <p className="text-base">
        {t.for} <strong>{data.child.nickname}</strong>
      </p>
      {DONE_KINDS.includes(event.kind) && (
        <form action={setDoneAction.bind(null, event.id, !event.done)}>
          <SecondaryButton type="submit">{event.done ? t.notDone : t.markDone}</SecondaryButton>
        </form>
      )}
      <EventForm
        language={language}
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
          scope: event.scope ?? "",
          parts: event.topics.flatMap((t) => t.parts.map((id) => ({ topicId: t.id, id }))),
          works: event.works.map((w) => ({
            kind: w.kind,
            title: w.title,
            range: w.range,
            from: w.from === null ? "" : String(w.from),
            to: w.to === null ? "" : String(w.to),
          })),
          reminderDaysBefore: event.reminderDaysBefore ? String(event.reminderDaysBefore) : "",
        }}
        subjects={data.subjects}
        coverFor={getConfig().intelligentHome ? event.childId : undefined}
        suggested={getConfig().intelligentHome ? await suggestedScopes(getDb(), data) : undefined}
        submitLabel={t.save}
      />
      {(event.kind === "test" || event.kind === "exam") && (
        <Link
          href={`/account/calendar/event/${event.id}/ready`}
          className="flex min-h-12 items-center justify-center rounded-lg bg-blue-700 px-4 text-lg font-semibold text-white"
        >
          {t.ready}
        </Link>
      )}
      {(event.kind === "test" || event.kind === "exam") && (
        <Link
          href={`/account/calendar/plan/${event.childId}`}
          className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
        >
          {t.plan}
        </Link>
      )}
      <form action={deleteEventAction.bind(null, event.id)} className="flex flex-col gap-2">
        <p className="text-sm text-zinc-700">
          {event.repeatsWeeklyUntil ? t.deleteEvery : t.deleteOne}
        </p>
        <SecondaryButton type="submit">{t.delete}</SecondaryButton>
      </form>
    </InLanguage>
  );
}

export default function EditEventPage({ params }: PageProps<"/account/calendar/event/[eventId]">) {
  return (
    <Page title={<ParentText of={(w) => w.event.changeTitle} />}>
      <Suspense fallback={<ParentLoading />}>
        <EditEvent params={params} />
      </Suspense>
      <Link href="/account/calendar" className="min-h-12 text-blue-700 underline">
        <ParentText of={(w) => w.backToCalendar} />
      </Link>
    </Page>
  );
}
