import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Page } from "@/components/ui";
import { parentProgress } from "@/dashboard/parent-progress";
import { readFilter } from "@/dashboard/progress-filter";
import { getDb } from "@/db/client";
import { htmlLang } from "@/i18n/languages";
import { todayInSA } from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { ProgressView } from "./ProgressView";
import { progressWords } from "./progress-words";

type Props = PageProps<"/account/children/[childId]/progress">;

/** `?lang=af` shows the page in Afrikaans, as on "What Wraggies knows" (OQ346); else the kept choice. */
const languageOf = async (searchParams: Props["searchParams"]) =>
  parentLanguage((await searchParams).lang);

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { title: `${progressWords(await languageOf(searchParams)).title} - Wraggies` };
}

/** LE8 (#67 gap 15): only with the INTELLIGENT_HOME switch, and only this parent's own child. */
async function Progress({ params, searchParams }: Props) {
  const parent = await requireParent();
  const { intelligentHome, allowDraftContent, teachingEngine } = getConfig();
  if (!intelligentHome) notFound();
  const { childId } = await params;
  const language = await languageOf(searchParams);
  const p = await parentProgress(getDb(), parent.userId, childId, {
    language,
    allowDraftContent,
    teachingEngine,
  }).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  return (
    <Page title={progressWords(language).title} lang={htmlLang(language)}>
      <ProgressView p={p} filter={readFilter(await searchParams, p)} today={todayInSA()} />
    </Page>
  );
}

export default function ProgressPage(props: Props) {
  return (
    <Suspense
      fallback={
        <Page title="Wraggies">
          <p>
            Loading... <span lang="af-ZA">Laai tans...</span>
          </p>
        </Page>
      }
    >
      <Progress {...props} />
    </Suspense>
  );
}
