import { ParentLoading } from "@/components/parent/ParentPage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { InLanguage, ParentText, parentTitle } from "@/components/ParentLanguage";
import { Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { parentWords } from "@/i18n/parent";
import { eventFormChoices, todayInSA } from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { suggestedScopes } from "@/lib/test-scope";
import { createEventAction } from "../../actions";
import { EventForm } from "../../EventForm";

export const generateMetadata = () => parentTitle((w) => w.event.addTitle);

async function AddEvent({ params }: { params: Promise<{ childId: string }> }) {
  const parent = await requireParent();
  const { childId } = await params;
  const language = await parentLanguage();
  const t = parentWords(language).event;
  // Only this parent's own children; anything else is "not found".
  const data = await eventFormChoices(
    getDb(),
    parent.userId,
    childId,
    getConfig().allowDraftContent,
    language,
  ).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  return (
    <InLanguage language={language}>
      {data.showsDraft && <PrototypeBanner language={language} />}
      <p className="text-base">
        {t.for} <strong>{data.child.nickname}</strong>
      </p>
      <EventForm
        language={language}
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
        coverFor={getConfig().intelligentHome ? data.child.id : undefined}
        suggested={getConfig().intelligentHome ? await suggestedScopes(getDb(), data) : undefined}
        others={data.others}
        submitLabel={t.addTitle}
      />
    </InLanguage>
  );
}

export default function AddEventPage({ params }: PageProps<"/account/calendar/add/[childId]">) {
  return (
    <Page title={<ParentText of={(w) => w.event.addTitle} />}>
      <Suspense fallback={<ParentLoading />}>
        <AddEvent params={params} />
      </Suspense>
      <Link href="/account/calendar" className="min-h-12 text-blue-700 underline">
        <ParentText of={(w) => w.backToCalendar} />
      </Link>
    </Page>
  );
}
