import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Page } from "@/components/ui";
import { parentWeek } from "@/dashboard/parent-week";
import { getDb } from "@/db/client";
import { htmlLang } from "@/i18n/languages";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { progressWords } from "../progress/progress-words";
import { WeekView } from "./WeekView";

type Props = PageProps<"/account/children/[childId]/week">;

const languageOf = async (searchParams: Props["searchParams"]) =>
  parentLanguage((await searchParams).lang);

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { title: `${progressWords(await languageOf(searchParams)).weekTitle} - Wraggies` };
}

/** LE8.14: the week, always here to read (no email, no reminder). Same switch as "progress". */
async function Week({ params, searchParams }: Props) {
  const parent = await requireParent();
  const { intelligentHome, allowDraftContent, teachingEngine } = getConfig();
  if (!intelligentHome) notFound();
  const { childId } = await params;
  const { week } = await searchParams;
  const language = await languageOf(searchParams);
  const data = await parentWeek(getDb(), parent.userId, childId, {
    language,
    allowDraftContent,
    teachingEngine,
    week: typeof week === "string" ? week : undefined,
  }).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  return (
    <Page title={progressWords(language).weekTitle} lang={htmlLang(language)}>
      <WeekView {...data} />
    </Page>
  );
}

export default function WeekPage(props: Props) {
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
      <Week {...props} />
    </Suspense>
  );
}
