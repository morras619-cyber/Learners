import { ParentLoading } from "@/components/parent/ParentPage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment, Suspense } from "react";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { InLanguage, ParentText, parentTitle } from "@/components/ParentLanguage";
import { Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { parentWords } from "@/i18n/parent";
import { readyForTest, ReadyNotFoundError } from "@/exams/ready";
import { ChildNotFoundError } from "@/lib/learners";
import { getConfig } from "@/lib/config";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { HelpTonight } from "../../../HelpTonight";
import { ReadyCard } from "../../../ReadyCard";

export const generateMetadata = () => parentTitle((w) => w.ready.title);

async function Ready({ params }: { params: Promise<{ eventId: string }> }) {
  const parent = await requireParent();
  const { eventId } = await params;
  const language = await parentLanguage();
  const w = parentWords(language);
  const t = w.ready;
  // Only tests of this parent's own children; anything else is "not found".
  const data = await readyForTest(getDb(), parent.userId, eventId, {
    allowDraftContent: getConfig().allowDraftContent,
    language,
  }).catch((e) => {
    if (e instanceof ReadyNotFoundError || e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  return (
    <InLanguage language={language}>
      {data.showsDraft && <PrototypeBanner language={language} />}
      {data.card ? (
        <ReadyCard
          card={data.card}
          today={data.today}
          language={language}
          brief={data.brief}
          full
        />
      ) : (
        <p className="text-base">{data.event.day < data.today ? t.over : t.tick}</p>
      )}
      {data.help && (
        <HelpTonight help={data.help} nickname={data.child.nickname} language={language} />
      )}
      <section className="flex flex-col gap-1 text-sm text-zinc-700">
        <h2 className="text-base font-bold text-zinc-900">{t.meaning}</h2>
        <p>
          {(["ready", "nearly", "needs_work", "too_early"] as const).map((r) => (
            <Fragment key={r}>
              <strong>{t.words[r]}</strong>
              {r === "too_early" && getConfig().intelligentHome ? t.tooEarlyHome : t.means[r]}{" "}
            </Fragment>
          ))}
        </p>
      </section>
      <Link
        href={`/account/calendar/plan/${data.child.id}`}
        className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
      >
        {w.event.plan}
      </Link>
      <Link
        href={`/account/calendar/event/${data.event.id}`}
        className="flex min-h-12 items-center justify-center rounded-lg border-2 border-zinc-400 px-4 text-lg font-semibold"
      >
        {t.change}
      </Link>
    </InLanguage>
  );
}

export default function ReadyPage({
  params,
}: PageProps<"/account/calendar/event/[eventId]/ready">) {
  return (
    <Page title={<ParentText of={(w) => w.ready.title} />}>
      <Suspense fallback={<ParentLoading />}>
        <Ready params={params} />
      </Suspense>
      <Link href="/account" className="min-h-12 text-blue-700 underline">
        <ParentText of={(w) => w.backToAccount} />
      </Link>
    </Page>
  );
}
