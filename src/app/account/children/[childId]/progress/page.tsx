import type { Metadata } from "next";
import { Suspense } from "react";
import { ParentPage, ParentWaiting } from "@/components/parent/ParentPage";
import { getDb } from "@/db/client";
import { upcomingReady } from "@/exams/ready";
import { htmlLang } from "@/i18n/languages";
import { parentLanguage } from "@/lib/parent-language";
import { progressPage } from "./progress-data";
import { ProgressView } from "./ProgressView";
import { progressWords } from "./progress-words";
import { logServerError } from "@/lib/server-log";

type Props = PageProps<"/account/children/[childId]/progress">;

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const language = await parentLanguage((await searchParams).lang);
  return { title: `${progressWords(language).title} - Wraggies` };
}

async function Progress({ params, searchParams }: Props) {
  const { parentId, language, allowDraftContent, view } = await progressPage(params, searchParams);
  // Without the coming tests the page still opens.
  const tests = await upcomingReady(getDb(), parentId, {
    allowDraftContent,
    language,
    childId: view.p.child.id,
  }).catch((error) => {
    logServerError(error, { event: "parent_progress_page" });
    return { cards: [], showsDraft: false };
  });
  const p = { ...view.p, showsDraft: view.p.showsDraft || tests.showsDraft };
  return (
    <ParentPage lang={htmlLang(language)}>
      <ProgressView {...view} p={p} tests={tests.cards} />
    </ParentPage>
  );
}

export default function ProgressPage(props: Props) {
  return (
    <Suspense fallback={<ParentWaiting />}>
      <Progress {...props} />
    </Suspense>
  );
}
