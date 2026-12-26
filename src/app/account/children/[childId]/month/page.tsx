import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ParentPage, ParentWaiting } from "@/components/parent/ParentPage";
import { parentMonth } from "@/dashboard/parent-week";
import { getDb } from "@/db/client";
import { htmlLang } from "@/i18n/languages";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { periodWords } from "../week/period-words";
import { WeekView } from "../week/WeekView";

type Props = PageProps<"/account/children/[childId]/month">;

const languageOf = async (searchParams: Props["searchParams"]) =>
  parentLanguage((await searchParams).lang);

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { title: `${periodWords(await languageOf(searchParams)).month.title} - Wraggies` };
}

/** LE8.15: the month, read the same way as the week. Same switch as "progress". */
async function Month({ params, searchParams }: Props) {
  const parent = await requireParent();
  const { intelligentHome, allowDraftContent, teachingEngine } = getConfig();
  if (!intelligentHome) notFound();
  const { childId } = await params;
  const { month } = await searchParams;
  const language = await languageOf(searchParams);
  const data = await parentMonth(getDb(), parent.userId, childId, {
    language,
    allowDraftContent,
    teachingEngine,
    month: typeof month === "string" ? month : undefined,
  }).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  return (
    <ParentPage lang={htmlLang(language)}>
      <WeekView {...data} />
    </ParentPage>
  );
}

export default function MonthPage(props: Props) {
  return (
    <Suspense fallback={<ParentWaiting />}>
      <Month {...props} />
    </Suspense>
  );
}
