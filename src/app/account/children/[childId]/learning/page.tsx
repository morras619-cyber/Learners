import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ParentPage, ParentWaiting } from "@/components/parent/ParentPage";
import { Page } from "@/components/ui";
import { getDb } from "@/db/client";
import { htmlLang } from "@/i18n/languages";
import { previewDayShiftOn } from "@/learning/engine/preview-day";
import { todayInSA } from "@/lib/calendar";
import { getConfig } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { parentLanguage } from "@/lib/parent-language";
import { requireParent } from "@/lib/session";
import { parentPretendDayPassedAction } from "./actions";
import { learningPageData } from "./learning-data";
import { LearningView } from "./LearningView";
import { pageWords } from "./page-words";

type Props = PageProps<"/account/children/[childId]/learning">;

/** OQ346: `?lang=af` shows the page in Afrikaans; otherwise the parent's kept choice. */
const languageOf = async (searchParams: Props["searchParams"]) =>
  parentLanguage((await searchParams).lang);

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { title: `${pageWords(await languageOf(searchParams)).title} - Wraggies` };
}

async function Learning({ params, searchParams }: Props) {
  const parent = await requireParent();
  const { childId } = await params;
  const language = await languageOf(searchParams);
  const config = getConfig();
  // Only this parent's own children; anything else is "not found".
  const { hasJourneys, ...data } = await learningPageData(getDb(), parent.userId, childId, {
    language,
    today: todayInSA(),
    allowDraftContent: config.allowDraftContent,
    teachingEngine: config.teachingEngine,
  }).catch((e) => {
    if (e instanceof ChildNotFoundError) notFound();
    throw e;
  });
  const view = (
    <LearningView
      {...data}
      oneNextStep={config.intelligentHome}
      pretendDay={
        previewDayShiftOn() && hasJourneys
          ? parentPretendDayPassedAction.bind(null, data.child.id, language)
          : null
      }
    />
  );
  // The new frame brings its own header with the title (LearningView).
  return config.intelligentHome ? (
    <ParentPage lang={htmlLang(language)}>{view}</ParentPage>
  ) : (
    <Page title={pageWords(language).title} lang={htmlLang(language)}>
      {view}
    </Page>
  );
}

export default function LearningPage(props: Props) {
  if (getConfig().intelligentHome)
    return (
      <Suspense fallback={<ParentWaiting />}>
        <Learning {...props} />
      </Suspense>
    );
  return (
    // The language is only known once the request is read, so the waiting screen has both.
    <Suspense
      fallback={
        <Page title="Wraggies">
          <p>
            Loading... <span lang="af-ZA">Laai tans...</span>
          </p>
        </Page>
      }
    >
      <Learning {...props} />
    </Suspense>
  );
}
